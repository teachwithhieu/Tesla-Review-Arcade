/* Landing page: moving arcade background + lobby music (hover a card to preview that grade's theme). */
(function () {
'use strict';
var H = window.HOME, KEY = 'tesla-review-home-music-off';
var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var off = false; try { off = localStorage.getItem(KEY) === '1'; } catch (e) { }

/* ---------------- music (same note format as the games) ---------------- */
var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function freq(n) { var m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return 0; var midi = 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); return 440 * Math.pow(2, (midi - 69) / 12); }
function compile(spec, lvl) {
  var by = [], L = 0;
  spec.tracks.forEach(function (tr, ti) {
    if ((tr.lvl || 0) > lvl) return;
    var toks = tr.seq.split(/\s+/).filter(function (t) { return t && t !== '|'; }), last = null;
    toks.forEach(function (t, i) {
      if (t === '-') { if (last) last.len++; return; } if (t === '.') { last = null; return; }
      last = { at: i, len: 1, tr: ti, f: t.split('+').map(freq) }; (by[i] = by[i] || []).push(last);
    });
    L = Math.max(L, toks.length);
  });
  var dr = spec.drums; if (Array.isArray(dr)) { var k = Math.min(lvl, dr.length - 1); while (k > 0 && !dr[k]) k--; dr = dr[k]; }
  if (dr) dr.split(/\s+/).filter(function (t) { return t && t !== '|'; }).forEach(function (t, i) { if (t !== '.') (by[i] = by[i] || []).push({ k: t }); L = Math.max(L, i + 1); });
  for (var i = 0; i < L; i++) by[i] = by[i] || [];
  return { L: L, by: by, spec: spec };
}
var M = {
  c: null, bus: null, echo: null, noise: null, song: null, step: 0, next: 0, timer: null, playing: false, cur: 'lobby',
  ctx: function () {
    if (!this.c) {
      try { this.c = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      var c = this.c; this.bus = c.createGain(); this.bus.gain.value = .0001; this.bus.connect(c.destination);
      var d = c.createDelay(1); d.delayTime.value = .33; var fb = c.createGain(); fb.gain.value = .33; var wet = c.createGain(); wet.gain.value = .4;
      d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(this.bus); this.echo = d;
      var len = c.sampleRate * .5, buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0); for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1; this.noise = buf;
    }
    if (this.c.state === 'suspended') this.c.resume();
    return this.c;
  },
  voice: function (tr, f, t, dur) {
    var c = this.c, g = c.createGain(), out = g, vol = tr.vol || .08, a = tr.a || .01, s = tr.s == null ? .7 : tr.s, dc = tr.d || .15, r = tr.r || .08, end = t + Math.max(a + dc, dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(Math.max(vol * s, .0002), t + a + dc);
    g.gain.setValueAtTime(Math.max(vol * s, .0002), end); g.gain.exponentialRampToValueAtTime(.0001, end + r);
    (tr.det ? [-tr.det, tr.det] : [0]).forEach(function (dt) { var o = c.createOscillator(); o.type = tr.wave || 'triangle'; o.frequency.setValueAtTime(f, t); o.detune.value = dt; o.connect(g); o.start(t); o.stop(end + r + .05); });
    if (tr.cut) { var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = tr.cut; g.connect(lp); out = lp; }
    out.connect(this.bus); if (tr.echo) out.connect(this.echo);
  },
  drum: function (k, t, v) {
    var c = this.c, g = c.createGain(); g.connect(this.bus);
    if (k === 'k') { var o = c.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); g.gain.setValueAtTime(v * .9, t); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g); o.start(t); o.stop(t + .3); return; }
    var n = c.createBufferSource(); n.buffer = this.noise; var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = k === 's' ? 1200 : 7000; n.connect(hp); hp.connect(g);
    var dec = k === 's' ? .14 : k === 'o' ? .22 : .045; g.gain.setValueAtTime(k === 's' ? v * .45 : v * .22, t); g.gain.exponentialRampToValueAtTime(.0001, t + dec); n.start(t); n.stop(t + dec + .02);
  },
  tick: function () {
    var c = this.c, self = this, sp = this.song.spec, sd = sp.step / (this.rate || 1);
    while (this.next < c.currentTime + .15) {
      this.song.by[this.step].forEach(function (e) {
        if (e.k) self.drum(e.k, self.next, sp.dvol || .4);
        else e.f.forEach(function (f) { if (f) self.voice(sp.tracks[e.tr], f, self.next, e.len * sd * .95); });
      });
      this.next += sd; this.step = (this.step + 1) % this.song.L;
    }
  },
  start: function (which) {
    if (off) return; var c = this.ctx(); if (!c) return;
    which = which || this.cur; this.cur = which;
    var spec = which === 'lobby' ? H.lobby : H.themes[which];
    if (this.playing && this.song && this.song.spec === spec) return;
    var self = this, wasPlaying = this.playing;
    function go() {
      self.song = compile(spec, which === 'lobby' ? 3 : 2); self.rate = which === 'lobby' ? 1 : 1.05 + (which - 6) * .04; self.step = 0; self.next = c.currentTime + .08; self.playing = true;
      self.bus.gain.cancelScheduledValues(c.currentTime); self.bus.gain.setValueAtTime(Math.max(self.bus.gain.value, .0001), c.currentTime);
      self.bus.gain.exponentialRampToValueAtTime(spec.vol || .5, c.currentTime + (wasPlaying ? .5 : 1.2));
      clearInterval(self.timer); self.timer = setInterval(function () { self.tick(); }, 30); self.tick();
    }
    if (wasPlaying) { this.fade(.25); clearInterval(this.timer); this.playing = false; setTimeout(go, 260); } else go();
    label(which);
  },
  fade: function (s) { var c = this.c; this.bus.gain.cancelScheduledValues(c.currentTime); this.bus.gain.setValueAtTime(Math.max(this.bus.gain.value, .0001), c.currentTime); this.bus.gain.exponentialRampToValueAtTime(.0001, c.currentTime + s); },
  stop: function () { if (!this.c || !this.playing) return; this.fade(.3); clearInterval(this.timer); this.playing = false; }
};

/* ---------------- UI: music button, hint, hover previews ---------------- */
var btn = document.getElementById('musbtn'), hint = document.getElementById('muhint'), now = document.getElementById('nowplaying');
function label(which) { if (now) now.textContent = off ? '' : '♪ ' + (which === 'lobby' ? 'Arcade Lobby theme' : H.names[which] + ' theme'); }
function syncBtn() { btn.classList.toggle('off', off); btn.setAttribute('aria-pressed', off ? 'false' : 'true'); label(M.cur); if (off && hint) hint.style.display = 'none'; }
btn.addEventListener('click', function (e) {
  e.stopPropagation(); off = !off; try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (x) { }
  syncBtn(); if (off) M.stop(); else M.start();
});
function wake() {
  if (off) return; M.start();
  if (M.c && M.c.state !== 'running') M.c.resume().then(hideHint, function () { }); else hideHint();
}
function hideHint() { if (hint) hint.style.display = 'none'; }
['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.addEventListener(ev, wake, { passive: true }); });
document.addEventListener('visibilitychange', function () { if (document.hidden) M.stop(); else if (!off && M.c) M.start(); });
var backT = null;
document.querySelectorAll('.card').forEach(function (card) {
  var g = card.getAttribute('data-g');
  function enter(e) { if (e && e.pointerType && e.pointerType !== 'mouse') return; clearTimeout(backT); if (M.playing) M.start(g); }
  function leave(e) { if (e && e.pointerType && e.pointerType !== 'mouse') return; clearTimeout(backT); backT = setTimeout(function () { if (M.playing) M.start('lobby'); }, 350); }
  card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
  card.addEventListener('focus', function () { enter(); }); card.addEventListener('blur', function () { leave(); });
});
syncBtn();
if (!off) { M.start('lobby'); setTimeout(function () { if (M.c && M.c.state === 'running') hideHint(); }, 400); } else hideHint();

/* ---------------- moving background ---------------- */
var cv = document.getElementById('bg'), c = cv.getContext('2d'), W = 0, Hh = 0, dpr = 1, t0 = performance.now();
function rs() { dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; Hh = innerHeight; cv.width = W * dpr; cv.height = Hh * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
rs(); addEventListener('resize', rs);
function img(svg) { var i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; }
var stars = []; for (var i = 0; i < 140; i++) stars.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + .3, p: Math.random() * 6.3, d: Math.random() * .6 + .2 });
var blobs = [['255,198,26', .0, .2], ['76,201,240', 2.1, .3], ['230,57,70', 4.2, .25], ['25,255,140', 1.2, .22], ['255,90,95', 3.3, .28]];
var floaters = [];
H.sprites.forEach(function (s, i) {
  var depth = .45 + (i % 3) * .25, w = Math.min(s.w, 130) * depth * .9, h = w * s.h / s.w;
  floaters.push({ im: img(s.svg), w: w, h: h, flip: s.flip, x: Math.random(), y: .06 + Math.random() * .88, v: (14 + 24 * depth) * (s.dir || 1), a: (innerWidth < 640 ? .12 : .18) + depth * .26, bob: Math.random() * 6.3, rot: (Math.random() - .5) * .2 });
});
var shoot = null, nextShoot = 2;
function frame(now) {
  var t = (now - t0) / 1000;
  c.clearRect(0, 0, W, Hh);
  blobs.forEach(function (b, k) {
    var x = W * (.5 + .42 * Math.sin(t * .05 * (k + 1) + b[1])), y = Hh * (.5 + .38 * Math.cos(t * .04 * (k + 2) + b[1])), r = Math.max(W, Hh) * .38;
    var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + b[0] + ',' + b[2] + ')'); g.addColorStop(1, 'rgba(' + b[0] + ',0)'); c.fillStyle = g; c.fillRect(0, 0, W, Hh);
  });
  c.fillStyle = '#fff';
  stars.forEach(function (s) { c.globalAlpha = .25 + .75 * Math.abs(Math.sin(t * s.d * 2 + s.p)); var x = ((s.x * W - t * s.d * 8) % W + W) % W; c.fillRect(x, s.y * Hh, s.r, s.r); });
  c.globalAlpha = 1;
  if (t > nextShoot && !shoot) { shoot = { x: Math.random() * W * .7 + W * .3, y: Math.random() * Hh * .4, t: 0 }; nextShoot = t + 3 + Math.random() * 4; }
  if (shoot) {
    shoot.t += 1 / 60; var p = shoot.t / .9, sx = shoot.x - p * 420, sy = shoot.y + p * 200;
    var g2 = c.createLinearGradient(sx, sy, sx + 120, sy - 57); g2.addColorStop(0, 'rgba(255,255,255,' + (1 - p) + ')'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    c.strokeStyle = g2; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 120, sy - 57); c.stroke(); if (p >= 1) shoot = null;
  }
  floaters.forEach(function (f) {
    if (!f.im.complete || !f.im.naturalWidth) return;
    var span = W + 300, x = (((f.x * span + t * f.v) % span) + span) % span - 150, y = f.y * Hh + Math.sin(t * 1.4 + f.bob) * 10;
    c.save(); c.globalAlpha = f.a; c.translate(x, y); c.rotate(f.rot + Math.sin(t * .9 + f.bob) * .06); if (f.flip) c.scale(-1, 1);
    c.drawImage(f.im, -f.w / 2, -f.h / 2, f.w, f.h); c.restore();
  });
  if (!REDUCED) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
