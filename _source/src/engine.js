(function () {
'use strict';
var G = window.GAME, T = window.THEME;
var byId = {}; G.items.forEach(function (it) { byId[it.id] = it; });
var SKEY = 'tesla-review-g' + G.grade + '-v1';
var S = {};
try { S = JSON.parse(localStorage.getItem(SKEY) || '{}') || {}; } catch (e) { S = {}; }
S.stars = S.stars || {}; S.best = S.best || {}; S.missed = S.missed || []; S.pts = S.pts || 0; S.done = S.done || 0;
S.missed = S.missed.filter(function (id) { return byId[id]; });
function persist() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) { } }
var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function $(s, r) { return (r || document).querySelector(s); }
function h(tag, props) {
  var e = document.createElement(tag);
  if (props) for (var k in props) {
    var v = props[k]; if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (var i = 2; i < arguments.length; i++) add(e, arguments[i]);
  return e;
}
function add(e, c) {
  if (c == null || c === false) return;
  if (Array.isArray(c)) { c.forEach(function (x) { add(e, x); }); return; }
  e.append(c.nodeType ? c : document.createTextNode(String(c)));
}
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function fmt(n) { return n.toLocaleString('en-US'); }
var SUBJ = { ICT: 'ICT', TECH: 'Technology' };
var KIND = { mcq: 'Multiple choice', tf: 'True / False', boss: 'Boss · Written' };

/* ---------------- sound ---------------- */
var SFX = {
  ctx: null,
  ensure: function () {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone: function (f, t0, d, type, vol) {
    var c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || (T.sfx && T.sfx.wave) || 'triangle';
    o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.05);
  },
  play: function (name) {
    if (S.muted) return; var c = this.ensure(); if (!c) return;
    var self = this, w = T.sfx && T.sfx.wave;
    var seq = {
      good: [[660, 0, .12], [880, .09, .2]],
      bad: [[220, 0, .2, 'sawtooth', .09], [150, .13, .3, 'sawtooth', .08]],
      combo: [[523, 0, .14], [659, .07, .14], [784, .14, .14], [1047, .21, .25]],
      clear: [[523, 0, .18], [659, .12, .18], [784, .24, .18], [659, .36, .14], [784, .46, .18], [1047, .58, .45]],
      fail: [[392, 0, .25], [349, .16, .25], [311, .32, .25], [262, .5, .5]],
      click: [[520, 0, .05, 'square', .05]],
      hit: [[170, 0, .07, 'square', .05], [85, .02, .12, 'sawtooth', .05]],
      boom: [[110, 0, .2, 'sawtooth', .07], [60, .05, .3, 'square', .05]],
      hint: [[880, 0, .08], [1175, .06, .12]],
      tick: [[1800, 0, .03, 'square', .06]],
      warn: [[220, 0, .25, 'sawtooth', .1], [165, .12, .35, 'sawtooth', .1]]
    }[name] || [];
    seq.forEach(function (s) { self.tone(s[0], s[1], s[2], s[3] || w, s[4]); });
  }
};
function wake() {
  if (S.muted && S.musicOff) return;
  var c = SFX.ensure(); MUSIC.start();
  function hide() { document.querySelectorAll('.muhint').forEach(function (x) { x.remove(); }); }
  if (c && c.state === 'running') hide(); else if (c && c.resume) c.resume().then(hide, function () { });
}
['pointerdown', 'keydown', 'touchend'].forEach(function (ev) { document.addEventListener(ev, wake, { passive: true }); });

/* ---------------- background music (synthesised, no audio files) ---------------- */
var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function noteFreq(n) {
  var m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return 0;
  var midi = 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
}
var MUSIC = {
  playing: false, timer: null, bus: null, song: null, step: 0, next: 0, noise: null,
  level: 0, base: 1, boost: 1, hurry: 1,   // intensity layers 0-3 and tempo factors (grade, stage, streak/fever, timer hurry)
  compile: function (spec) {
    var by = [], L = 0;
    function toks(s) { return s.split(/\s+/).filter(function (t) { return t && t !== '|'; }); }
    spec.tracks.forEach(function (tr, ti) {
      var tk = toks(tr.seq), last = null;
      tk.forEach(function (t, i) {
        if (t === '-') { if (last) last.len++; return; }
        if (t === '.') { last = null; return; }
        last = { at: i, len: 1, tr: ti, f: t.split('+').map(noteFreq) }; (by[i] = by[i] || []).push(last);
      });
      L = Math.max(L, tk.length);
    });
    var dr = Array.isArray(spec.drums) ? spec.drums : [spec.drums || ''], dby = [];
    dr.forEach(function (s, lv) { dby[lv] = []; toks(s || '').forEach(function (t, i) { if (t !== '.') (dby[lv][i] = dby[lv][i] || []).push(t); L = Math.max(L, i + 1); }); });
    for (var i = 0; i < L; i++) by[i] = by[i] || [];
    return { L: L, by: by, dby: dby, spec: spec };
  },
  build: function (c) {
    if (this.bus) return;
    this.bus = c.createGain(); this.bus.gain.value = 0.0001;
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000;
    var comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    this.bus.connect(this.lp); this.lp.connect(comp); comp.connect(c.destination);
    var d = c.createDelay(1); d.delayTime.value = (T.music.echo || .33); var fb = c.createGain(); fb.gain.value = .35;
    var wet = c.createGain(); wet.gain.value = .45; d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(this.bus);
    this.echoIn = d;
    var len = c.sampleRate * .5, buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    this.noise = buf;
    this.song = this.gameSong = this.compile(T.music);
  },
  vol: function () { return (this.song && this.song.spec.vol) || T.music.vol || .5; },
  voice: function (c, tr, f, t, dur) {
    var g = c.createGain(), out = g, vol = tr.vol || .08, a = tr.a || .01, s = tr.s == null ? .7 : tr.s, dc = tr.d || .15, r = tr.r || .08;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(vol * s, .0002), t + a + dc);
    g.gain.setValueAtTime(Math.max(vol * s, .0002), t + Math.max(a + dc, dur));
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + dc, dur) + r);
    var dets = tr.det ? [-tr.det, tr.det] : [0];
    dets.forEach(function (dt) {
      var o = c.createOscillator(); o.type = tr.wave || 'triangle'; o.frequency.setValueAtTime(f, t); o.detune.value = dt;
      o.connect(g); o.start(t); o.stop(t + Math.max(a + dc, dur) + r + .05);
    });
    if (tr.cut) { var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = tr.cut; g.connect(lp); out = lp; }
    out.connect(this.bus);
    if (tr.echo) out.connect(this.echoIn);
  },
  drum: function (c, k, t) {
    var v = (this.song && this.song.spec.dvol) || T.music.dvol || .4, g = c.createGain(); g.connect(this.bus);
    if (k === 'k') {
      var o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
      g.gain.setValueAtTime(v * .9, t); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g); o.start(t); o.stop(t + .3); return;
    }
    var n = c.createBufferSource(); n.buffer = this.noise; var hp = c.createBiquadFilter(); hp.type = 'highpass';
    hp.frequency.value = k === 's' ? 1200 : 7000; n.connect(hp); hp.connect(g);
    var dec = k === 's' ? .14 : k === 'o' ? .22 : .045, lv = k === 's' ? v * .45 : v * .22;
    g.gain.setValueAtTime(lv, t); g.gain.exponentialRampToValueAtTime(.0001, t + dec); n.start(t); n.stop(t + dec + .02);
    if (k === 's') { var o2 = c.createOscillator(), g2 = c.createGain(); o2.type = 'triangle'; o2.frequency.value = 190; g2.gain.setValueAtTime(v * .3, t); g2.gain.exponentialRampToValueAtTime(.0001, t + .08); o2.connect(g2); g2.connect(this.bus); o2.start(t); o2.stop(t + .1); }
  },
  rate: function () { return Math.min(1.45, this.base * this.boost * this.hurry); },
  tick: function () {
    var c = SFX.ctx, self = this, song = this.song, sd = song.spec.step / this.rate(), lv = this.level;
    var dl = lv; while (dl > 0 && !(song.dby[dl] && song.dby[dl].length)) dl--;
    while (this.next < c.currentTime + .15) {
      song.by[this.step].forEach(function (e) {
        var tr = song.spec.tracks[e.tr]; if ((tr.lvl || 0) > lv) return;
        e.f.forEach(function (f) { if (f) self.voice(c, tr, f, self.next, e.len * sd * .95); });
      });
      var ds = song.dby[dl] && song.dby[dl][this.step]; if (ds) ds.forEach(function (k) { self.drum(c, k, self.next); });
      this.next += sd; this.step = (this.step + 1) % song.L;
    }
  },
  start: function () {
    if (!T.music || (this.lsn ? S.lmOff : S.musicOff) || this.playing || document.hidden) return;
    var c = SFX.ensure(); if (!c) return;
    this.build(c); this.playing = true; this.step = 0; this.next = c.currentTime + .1;
    this.bus.gain.cancelScheduledValues(c.currentTime); this.bus.gain.setValueAtTime(.0001, c.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(Math.max(.0001, this.vol() * (this.lsn ? this.lgain : this.ducked ? .12 : 1)), c.currentTime + 1.5);
    var self = this; this.timer = setInterval(function () { self.tick(); }, 30); this.tick();
  },
  stop: function () {
    if (!this.playing) return; var c = SFX.ctx; this.playing = false; clearInterval(this.timer);
    this.bus.gain.cancelScheduledValues(c.currentTime); this.bus.gain.setValueAtTime(this.bus.gain.value, c.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .3);
  },
  /* level 0-3 = how many instrument layers play; base = tempo factor for this grade + stage */
  set: function (level, base) { this.level = Math.max(0, Math.min(3, level)); this.base = base; this.boost = 1; this.hurry = 1; },
  setBoost: function (b) { this.boost = b; },
  setHurry: function (h) { this.hurry = h; },
  /* review lessons swap in a calm "lesson bed" of this grade's theme, which dips under the narration */
  lgain: .6,
  lessonOn: function () {
    if (!T.music) return; var c = SFX.ensure(); if (!c) return; this.build(c);
    if (!this.lsn) {
      this.saved = { level: this.level, base: this.base, boost: this.boost, hurry: this.hurry };
      this.stop(); this.lsn = true; this.lsong = this.lsong || this.compile(lessonSong()); this.song = this.lsong;
      this.level = 1; this.base = 1; this.boost = 1; this.hurry = 1; this.echoIn.delayTime.value = this.lsong.spec.echo || .35; this.muffle(false);
    }
    this.start();
  },
  lessonOff: function () {
    if (!this.lsn) return; this.stop(); this.lsn = false; this.ducked = false; this.song = this.gameSong;
    var sv = this.saved || {}; this.level = sv.level || 0; this.base = sv.base || 1; this.boost = sv.boost || 1; this.hurry = sv.hurry || 1;
    if (this.echoIn) this.echoIn.delayTime.value = T.music.echo || .33;
    this.start();
  },
  lessonLevel: function (f, tc) {
    this.lgain = f; if (!this.lsn || !this.playing || !this.bus) return;
    var t = SFX.ctx.currentTime, g = this.bus.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(Math.max(.0001, g.value), t); g.setTargetAtTime(Math.max(.0001, this.vol() * f), t, tc || .2);
  },
  duck: function (on) {
    this.ducked = on; if (!this.bus || !SFX.ctx || !this.playing || this.lsn) return;
    var t = SFX.ctx.currentTime, g = this.bus.gain, v = this.vol();
    g.cancelScheduledValues(t); g.setValueAtTime(Math.max(.0001, g.value), t); g.exponentialRampToValueAtTime(on ? v * .12 : v, t + .4);
  },
  muffle: function (on) { if (!this.lp || !SFX.ctx) return; var t = SFX.ctx.currentTime; this.lp.frequency.cancelScheduledValues(t); this.lp.frequency.setTargetAtTime(on ? 650 : 18000, t, .08); }
};
/* ---------------- review-lesson music bed + sound effects ---------------- */
function upOct(n) { return n.replace(/(-?\d)$/, function (d) { return +d + 1; }); }
function lessonSong() {
  var P = {
    6: { step: .27, ch: ['D3+F3+A3', 'Bb2+D3+F3', 'F3+A3+C4', 'C3+E3+G3'], bass: ['D2', 'Bb1', 'F2', 'C2'], pad: 'triangle', arp: 'triangle', bell: 'sine', echo: .4 },
    7: { step: .3, ch: ['A2+C3+E3', 'F2+A2+C3', 'C3+E3+G3', 'G2+B2+D3'], bass: ['A1', 'F1', 'C2', 'G1'], pad: 'sine', arp: 'square', acut: 1300, bell: 'sine', echo: .45 },
    8: { step: .25, ch: ['E3+G3+B3', 'C3+E3+G3', 'G3+B3+D4', 'D3+F#3+A3'], bass: ['E2', 'C2', 'G2', 'D2'], pad: 'triangle', arp: 'triangle', bell: 'triangle', echo: .3 },
    9: { step: .23, ch: ['C3+Eb3+G3', 'Ab2+C3+Eb3', 'Eb3+G3+Bb3', 'Bb2+D3+F3'], bass: ['C2', 'Ab1', 'Eb2', 'Bb1'], pad: 'sawtooth', pcut: 900, arp: 'sawtooth', acut: 1500, bell: 'square', bcut: 2200, echo: .35 },
    10: { step: .26, ch: ['F3+A3+C4', 'D3+F3+A3', 'Bb2+D3+F3', 'C3+E3+G3'], bass: ['F2', 'D2', 'Bb1', 'C2'], pad: 'triangle', arp: 'sine', bell: 'sine', echo: .38 }
  }, p = P[G.grade] || P[6], pad = [], bass = [], arp = [], bell = [], dr = [];
  var A = [0, 1, 2, 3, 1, 2, 3, 2], B = [3, 2, 1, 0, 2, 1, 0, 1];
  for (var bar = 0; bar < 8; bar++) {
    var ch = p.ch[bar % 4], tn = ch.split('+'); tn.push(upOct(tn[0]));
    pad.push(ch, '- - - - - - -'); bass.push(p.bass[bar % 4], '- - - . ', p.bass[bar % 4], '- .');
    (bar < 4 ? A : B).forEach(function (k) { arp.push(bar < 4 ? tn[k] : upOct(tn[k])); });
    if (bar < 4) bell.push('. . . . . . . .'); else bell.push(upOct(upOct(tn[2])), '- - .', upOct(tn[1]), '- - .');
    dr.push(bar % 2 ? 'k . . . . . h .' : 'k . . . h . . .');
  }
  return {
    step: p.step, vol: .7, dvol: .16, echo: p.echo, first: p.ch[0],
    tracks: [
      { seq: pad.join(' '), wave: p.pad, vol: .045, a: .5, d: .3, s: .85, r: .6, det: 6, cut: p.pcut || 1800 },
      { seq: bass.join(' '), wave: 'sine', vol: .075, a: .02, d: .25, s: .6, r: .2 },
      { seq: arp.join(' '), wave: p.arp, vol: .03, a: .005, d: .18, s: .3, r: .15, cut: p.acut || 0, echo: true },
      { seq: bell.join(' '), wave: p.bell, vol: .022, a: .005, d: .5, s: .2, r: .6, cut: p.bcut || 0, echo: true }
    ],
    drums: ['', dr.join(' ')]
  };
}
var LSFX = {
  noise: null,
  tone: function (c, f, t, d, type, vol, f2) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + .05);
  },
  play: function (name, at) {
    if (S.lmOff) return; var c = SFX.ensure(); if (!c) return;
    var t = (at != null ? at : c.currentTime) + .01, self = this, i;
    LSFX.last = name;
    if (name === 'whoosh') {
      if (!this.noise) { var len = c.sampleRate * .6, buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0); for (i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1; this.noise = buf; }
      var n = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.noise;
      bp.type = 'bandpass'; bp.Q.value = 1.1; bp.frequency.setValueAtTime(320, t); bp.frequency.exponentialRampToValueAtTime(2600, t + .32);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .12); g.gain.exponentialRampToValueAtTime(.0001, t + .45);
      n.connect(bp); bp.connect(g); g.connect(c.destination); n.start(t); n.stop(t + .5);
    } else if (name === 'pop') this.tone(c, 480, t, .13, 'sine', .07, 920);
    else if (name === 'tick') this.tone(c, 1320, t, .07, 'sine', .035);
    else if (name === 'ding') { this.tone(c, 1046.5, t, .7, 'sine', .06); this.tone(c, 1568, t + .08, .8, 'sine', .05); }
    else if (name === 'chime') [784, 988, 1175].forEach(function (f, k) { self.tone(c, f, t + k * .09, .38, 'triangle', .045); });
    else if (name === 'intro' || name === 'outro') {
      var tn = lessonSong().first.split('+').map(function (x) { return noteFreq(upOct(x)); }); tn.push(tn[0] * 2, tn[1] * 2);
      if (name === 'outro') tn.push(tn[2] * 2, tn[0] * 4);
      tn.forEach(function (f, k) { self.tone(c, f, t + k * .085, .55, 'triangle', .05); });
      var e = t + tn.length * .085; tn.slice(0, 3).forEach(function (f) { self.tone(c, f * 2, e, 1.1, 'sine', .035); });
    }
  }
};
/* the "rush" curve: higher grades start faster, deeper stages add speed and layers (like PIXORA's rounds) */
var RUSH = {
  grade: 1 + (G.grade - 6) * .04,
  time: 1.15 - (G.grade - 6) * .07,
  menu: function () { MUSIC.set(0, RUSH.grade); },
  forRun: function (cfg) {
    var n = G.stages.length, st = cfg.stage;
    if (cfg.kind === 'boss') return { level: 3, base: RUSH.grade * (1 + .035 * (st == null ? n : st)) * 1.05, time: RUSH.time * (1 - .035 * (st == null ? n : st)) };
    if (st == null) return cfg.kind === 'mix' ? { level: 2, base: RUSH.grade * 1.1, time: RUSH.time * .9 } : { level: 1, base: RUSH.grade, time: RUSH.time };
    return { level: st <= 1 ? 1 : 2, base: RUSH.grade * (1 + .035 * st), time: RUSH.time * (1 - .035 * st) };
  }
};
document.addEventListener('visibilitychange', function () { if (document.hidden) MUSIC.stop(); else MUSIC.start(); });

/* ---------------- confetti ---------------- */
var FX = {
  cv: null, c: null, parts: [], run: false,
  init: function () {
    this.cv = h('canvas', { id: 'fx' }); document.body.append(this.cv); this.c = this.cv.getContext('2d');
    var self = this; function rs() { self.cv.width = innerWidth * devicePixelRatio; self.cv.height = innerHeight * devicePixelRatio; }
    rs(); addEventListener('resize', rs);
  },
  burst: function (x, y, n, colors) {
    if (REDUCED) return; var d = devicePixelRatio; colors = colors || T.confetti;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
      this.parts.push({ x: x * d, y: y * d, vx: Math.cos(a) * sp * d, vy: (Math.sin(a) * sp - 5) * d, r: (3 + Math.random() * 5) * d, col: colors[i % colors.length], life: 55 + Math.random() * 45, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, sq: Math.random() < .55 });
    }
    if (!this.run) { this.run = true; var self = this; requestAnimationFrame(function () { self.step(); }); }
  },
  step: function () {
    var c = this.c, d = devicePixelRatio, self = this; c.clearRect(0, 0, this.cv.width, this.cv.height);
    this.parts = this.parts.filter(function (p) { return p.life > 0; });
    this.parts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += .25 * d; p.vx *= .99; p.rot += p.vr; p.life--;
      c.save(); c.globalAlpha = Math.min(1, p.life / 30); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
      if (p.sq) c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { c.beginPath(); c.arc(0, 0, p.r, 0, 7); c.fill(); }
      c.restore();
    });
    if (this.parts.length) requestAnimationFrame(function () { self.step(); }); else this.run = false;
  },
  rain: function () { var self = this; for (var i = 0; i < 6; i++) setTimeout(function () { self.burst(Math.random() * innerWidth, innerHeight * .22, 45); }, i * 170); }
};
function floater(text, x, y, color) {
  var f = h('div', { class: 'floater' }, text); f.style.left = (x - 30) + 'px'; f.style.top = (y - 20) + 'px';
  if (color) f.style.color = color; document.body.append(f); setTimeout(function () { f.remove(); }, 1200);
}
function combo(text) {
  if (REDUCED) return; var c = h('div', { class: 'combo' }, text); document.body.append(c); setTimeout(function () { c.remove(); }, 1150);
}

/* ---------------- screens ---------------- */
function show(id) {
  document.querySelectorAll('.screen').forEach(function (s) { s.classList.toggle('on', s.id === id); });
  document.body.classList.toggle('playing', id === 'play'); if (id !== 'play') closeFull();
  if (id === 'title' || id === 'map' || id === 'book') RUSH.menu();
  window.scrollTo(0, 0);
}
function soundBtn() {
  var b = h('button', { class: 'iconbtn sndbtn', 'aria-label': 'Sound effects on/off', title: 'Sound effects on/off' }, S.muted ? '\uD83D\uDD07' : '\uD83D\uDD0A');
  b.addEventListener('click', function () { S.muted = !S.muted; persist(); document.querySelectorAll('.sndbtn').forEach(function (x) { x.textContent = S.muted ? '\uD83D\uDD07' : '\uD83D\uDD0A'; }); if (!S.muted) SFX.play('click'); });
  var m = h('button', { class: 'iconbtn musbtn' + (S.musicOff ? ' off' : ''), 'aria-label': 'Music on/off', title: 'Music on/off' }, '\uD83C\uDFB5');
  m.addEventListener('click', function (ev) {
    ev.stopPropagation(); S.musicOff = !S.musicOff; persist();
    document.querySelectorAll('.musbtn').forEach(function (x) { x.classList.toggle('off', !!S.musicOff); });
    if (S.musicOff) MUSIC.stop(); else MUSIC.start();
  });
  return [m, b];
}
function stageName(i) { return T.stageNames[i] || (T.stageWord + ' ' + (i + 1)); }
function stageSub(st) {
  return SUBJ[st.s] + ' · ' + (st.k === 'boss' ? 'Boss: written questions' : KIND[st.k]) + ' · ' + st.items.length + ' Qs';
}
function totalStars() { var t = 0; for (var k in S.stars) t += S.stars[k]; return t; }
function starStr(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆'; return s; }

/* ---------------- title ---------------- */
function renderTitle() {
  var sc = $('#title'); sc.innerHTML = '';
  sc.append(
    h('div', { class: 'hero', html: T.hero() }),
    h('a', { class: 'backlink', href: '../index.html' }, '← All grades'),
    h('div', { class: 'topright' }, soundBtn()),
    h('div', { class: 'title-card' },
      h('span', { class: 'grade' }, 'Grade ' + G.grade + ' · ICT + Technology'),
      h('h1', null, T.title),
      h('p', { class: 'tag' }, T.tagline),
      h('div', { class: 'menu' },
        h('button', { class: 'btn', onclick: function () { SFX.play('click'); openMap(); } }, '▶  ' + T.startLabel),
        lessonFor('ov') ? h('button', { class: 'btn alt lsnbtn', onclick: function () { SFX.play('click'); LESSON.open('ov', { autoplay: true }); } }, '\uD83C\uDFAC Watch the intro review (' + lessonMins(lessonFor('ov')) + ' min)', S.lw.ov ? null : h('span', { class: 'newpill' }, 'NEW')) : null,
        h('div', { class: 'row' },
          h('button', { class: 'btn alt', onclick: quickMix }, '⚡ Quick Mix (15)'),
          h('button', { class: 'btn alt', onclick: mistakes, disabled: S.missed.length ? null : 'disabled' }, '🔁 Fix Mistakes (' + S.missed.length + ')')),
        h('button', { class: 'btn alt', onclick: function () { renderBook(); show('book'); } }, '📖 Answer Book — all questions & answers'),
        h('button', { class: 'btn ghost rushbtn', onclick: function () { S.relaxed = !S.relaxed; persist(); this.textContent = rushLabel(); SFX.play('click'); } }, rushLabel()),
        h('button', { class: 'btn ghost rushbtn', id: 'ctlbtn', onclick: function () { S.classic = !S.classic; persist(); this.textContent = ctlLabel(); SFX.play('click'); } }, ctlLabel())),
      h('div', { class: 'stats' },
        h('span', null, '⭐ ', h('b', null, totalStars() + '/' + G.stages.length * 3)),
        h('span', null, T.currencyIcon + ' ', h('b', null, fmt(S.pts)), ' ' + T.currency),
        h('span', null, '✅ ', h('b', null, fmt(S.done)), ' answered')),
      S.musicOff || (SFX.ctx && SFX.ctx.state === 'running') ? null : h('div', { class: 'muhint' }, '🎵 Tap anywhere to start the music'),
      h('details', { style: 'margin-top:14px;text-align:left;color:var(--panel-muted)' },
        h('summary', { style: 'cursor:pointer;font-weight:800' }, 'How to play'),
        h('ul', { style: 'line-height:1.6;margin:8px 0 0;padding-left:20px' },
          h('li', null, T.howto),
          h('li', null, 'Game moves: \uD83D\uDEAA doors = walk to the door with the right answer and go in · \uD83C\uDFAF targets = aim and fire at the right answer · \uD83E\uDD98 gate = ' + JUMP + ' for TRUE, ' + DUCK + ' for FALSE · \uD83D\uDEE0 Boss build = put code lines in order, sort items or type the formula yourself.'),
          h('li', null, 'Phone / tablet: tap or swipe in the arena, or use the big buttons under it. Computer: arrow keys + Enter / Space (A\u2013D jumps to an answer). Prefer plain A\u2013D buttons? Switch Controls to classic.'),
          h('li', null, 'Rush timer: every question has a countdown that gets shorter in higher stages and grades. Answer in the first half for FAST bonus points (+20/+40) and stronger attacks. If time runs out the enemy strikes first (\u22121 heart), but you can still answer. Turn it off for relaxed mode.'),
          h('li', null, 'Every question comes from your Semester 1 ICT and Technology papers. Written questions are turned into "Boss" multiple-choice questions.'),
          h('li', null, 'After each answer you see the correct answer and WHY. Read it — that is how you learn!'),
          h('li', null, 'Streaks give bonus ' + T.currency + '. Use ' + T.lifeline.icon + ' ' + T.lifeline.name + ' (2 per round) to remove two wrong answers.'),
          h('li', null, 'Wrong answers go to "Fix Mistakes" so you can practise them again. Enter or the NEXT button goes to the next question.')))),
    h('footer', { class: 'credit' }, 'Tesla Education · Semester 1 review · progress is saved on this device only'));
}

/* ---------------- map ---------------- */
function renderMap() {
  var sc = $('#map'); sc.innerHTML = '';
  var n = G.stages.length, gap = 165, top = 110, H = top * 2 + (n - 1) * gap;
  var xs = [50, 26, 72, 30, 70, 28, 66, 40, 60];
  var pts = G.stages.map(function (_, i) {
    var row = T.mapUp ? (n - 1 - i) : i;
    return { x: xs[i % xs.length], y: top + row * gap };
  });
  var next = -1; for (var i = 0; i < n; i++) if (!S.stars[i]) { next = i; break; }
  var board = h('div', { class: 'mapboard' }); board.style.height = H + 'px';
  var d = 'M' + pts[0].x + ' ' + pts[0].y;
  for (i = 1; i < n; i++) { var a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2; d += ' C' + a.x + ' ' + my + ' ' + b.x + ' ' + my + ' ' + b.x + ' ' + b.y; }
  board.innerHTML = '<svg class="mapsvg" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="' + T.mapPath.color + '" stroke-width="' + T.mapPath.width + '" stroke-dasharray="' + T.mapPath.dash + '" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  G.stages.forEach(function (st, i) {
    var stars = S.stars[i] || 0;
    var starsEl = h('div', { class: 'stars' });
    for (var k = 0; k < 3; k++) starsEl.append(h('span', { class: k < stars ? '' : 'off' }, '★'));
    var les = lessonFor(i);
    var node = h('button', { class: 'node' + (i === next ? ' next' : ''), 'aria-label': stageName(i) + ', ' + stageSub(st) + ', ' + stars + ' stars' + (les ? ', has a review lesson' : ''), onclick: function () {
        if (les && !S.ls[i]) { SFX.play('click'); LESSON.open(i, { autoplay: true, after: function () { stageModal(i); } }); } else stageModal(i); } },
      h('div', { class: 'ico', html: T.nodeIcon(st, i, stars) }),
      les ? h('span', { class: 'lbadge' + (S.lw[i] ? ' done' : ''), title: S.lw[i] ? 'Review watched' : 'Review lesson' }, S.lw[i] ? '\uD83C\uDFAC\u2713' : '\uD83C\uDFAC') : null,
      h('div', { class: 'lbl' }, (i + 1) + '. ' + stageName(i), h('small', null, stageSub(st))),
      starsEl);
    node.style.left = pts[i].x + '%'; node.style.top = pts[i].y + 'px';
    board.append(node);
  });
  sc.append(
    h('div', { class: 'maphead' },
      h('button', { class: 'iconbtn', 'aria-label': 'Game menu', title: 'Game menu', onclick: function () { renderTitle(); show('title'); } }, '←'),
      h('h2', null, T.mapTitle),
      lessonFor('ov') ? h('button', { class: 'iconbtn', 'aria-label': 'Review lesson: the big picture', title: 'Review lesson: the big picture', onclick: function () { LESSON.open('ov', { autoplay: true }); } }, '\uD83C\uDFAC') : null,
      h('a', { class: 'iconbtn', href: '../index.html', 'aria-label': 'All grades', title: 'All grades' }, '🏠'),
      h('span', { class: 'chip' }, '⭐ ' + totalStars() + '/' + n * 3), soundBtn()),
    h('div', { class: 'legend' },
      h('span', { class: 'chip ict' }, 'ICT'), h('span', { class: 'chip tech' }, 'Technology'),
      h('span', { class: 'chip tf' }, 'True/False'), h('span', { class: 'chip boss' }, 'Boss = written questions')),
    board,
    h('footer', { class: 'credit' }, T.mapHint));
}
function openMap() {
  renderMap(); show('map');
  var nx = $('#map .node.next') || (T.mapUp ? $('#map .node') : null);
  if (nx) setTimeout(function () { var r = nx.getBoundingClientRect(); window.scrollTo(0, Math.max(0, r.top + window.scrollY - innerHeight / 2)); }, 30);
}
function stageModal(i) {
  SFX.play('click');
  var st = G.stages[i], m = $('#modal'), box = $('.box', m); box.innerHTML = '';
  box.append(
    h('div', { style: 'width:110px;height:110px;margin:0 auto', html: T.nodeIcon(st, i, S.stars[i] || 0) }),
    h('h3', null, stageName(i)),
    h('div', null, h('span', { class: 'chip ' + (st.s === 'ICT' ? 'ict' : 'tech') }, SUBJ[st.s]), ' ',
      h('span', { class: 'chip ' + (st.k === 'boss' ? 'boss' : st.k === 'tf' ? 'tf' : '') }, st.k === 'boss' ? 'Boss · written questions' : KIND[st.k])),
    h('p', null, st.items.length + ' questions · best: ' + starStr(S.stars[i] || 0) + (S.best[i] ? ' · ' + fmt(S.best[i]) + ' ' + T.currency : '')),
    h('p', { style: 'font-size:14px' }, st.k === 'boss' ? T.bossIntro : st.k === 'tf' ? 'Decide if each statement is TRUE or FALSE. Read the situation carefully!' : 'Choose the ONE correct answer.'),
    S.lb[i] ? h('p', { style: 'font-size:14px;font-weight:800' }, '\uD83C\uDF81 Review bonus: +1 ' + T.lifeline.name + ' in this round') : null,
    h('div', { class: 'acts' },
      h('button', { class: 'btn alt', onclick: closeModal }, 'Back'),
      lessonFor(i) ? h('button', { class: 'btn alt', onclick: function () { closeModal(); LESSON.open(i, { autoplay: true, after: function () { stageModal(i); } }); } }, '\uD83C\uDFAC Review (' + lessonMins(lessonFor(i)) + ' min)') : null,
      h('button', { class: 'btn', onclick: function () { closeModal(); startStage(i); } }, '▶ Play')));
  m.classList.add('on');
}
function closeModal() { $('#modal').classList.remove('on'); }


/* ---------------- review lessons: narrated slides with captions (EN voice, EN/VI captions) ---------------- */
var LES = G.lessons || null;
S.ls = S.ls || {}; S.lw = S.lw || {}; S.lb = S.lb || {};
if (G.lessonsVersion && S.lver !== G.lessonsVersion) { S.ls = {}; S.lskip = 0; S.lver = G.lessonsVersion; persist(); }   // lessons changed: show them again once
var SPEEDS = [1, 1.25, 1.5, .75];
function lessonFor(key) { return !LES ? null : key === 'ov' ? LES.overview || null : (LES.stages || {})[key] || null; }
function lessonWords(L, only) { var w = 0; L.chapters.forEach(function (c, ci) { if (only == null || only === ci) c.slides.forEach(function (sl) { sl.lines.forEach(function (l) { w += l.en.split(/\s+/).length; }); }); }); return w; }
function lessonMins(L) { return Math.max(1, Math.round(lessonWords(L) / 150)); }
var TTS = {
  ok: typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined', voice: null,
  pick: function () {
    if (!this.ok) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^en([-_]|$)/i.test(v.lang); });
    function sc(v) { return (/natural|neural|online/i.test(v.name) ? 50 : 0) + (/google/i.test(v.name) ? 30 : 0) + (/samantha|daniel|karen|serena|aria|jenny|guy|libby|sonia|ava|allison|moira|tessa/i.test(v.name) ? 25 : 0) + (/en[-_]us/i.test(v.lang) ? 6 : /en[-_]gb/i.test(v.lang) ? 5 : 0) - (/compact|espeak|zarvox|whisper|novelty/i.test(v.name) ? 60 : 0); }
    vs.sort(function (a, b) { return sc(b) - sc(a); }); this.voice = vs[0] || null;
  }
};
if (TTS.ok) { try { TTS.pick(); speechSynthesis.onvoiceschanged = function () { TTS.pick(); }; } catch (e) { TTS.ok = false; } }
function speakable(t) { return String(t).replace(/[☀-➿\uD83C-􏰀-\uDFFF️]/g, '').replace(/\s+/g, ' ').trim(); }
function lsSlide(sl) {
  var el = h('div', { class: 'ls ls-' + (sl.k === 'code' ? 'codeslide' : sl.k) });
  if (sl.k === 'title') { add(el, [h('div', { class: 'ls-ico' }, sl.icon || ''), h('h2', null, sl.h), sl.sub ? h('p', { class: 'ls-sub' }, sl.sub) : null]); return el; }
  el.append(h('h3', { class: 'ls-h' }, (sl.icon ? sl.icon + ' ' : '') + sl.h));
  if (sl.k === 'points' || sl.k === 'flow') {
    var box = h('div', { class: 'ls-items' + (sl.k === 'flow' ? ' flow' : sl.items.length >= 4 ? ' many' : '') });
    sl.items.forEach(function (it, i) {
      if (sl.k === 'flow' && i) box.append(h('div', { class: 'ls-arrow ls-it', 'data-i': i, 'aria-hidden': 'true' }, '➜'));
      box.append(h('div', { class: 'ls-it ls-card', 'data-i': i }, h('span', { class: 'ls-i', 'aria-hidden': 'true' }, it.i || '•'), h('div', null, h('b', null, it.t), it.s ? h('small', null, it.s) : null)));
    });
    el.append(box);
  } else if (sl.k === 'code') {
    var pre = h('div', { class: 'ls-code' });
    sl.code.split('\n').forEach(function (ln, i) { pre.append(h('div', { class: 'ls-ln', 'data-l': i }, ln || ' ')); });
    el.append(pre);
  } else if (sl.k === 'compare') {
    add(el, [h('div', { class: 'ls-cmp' },
      h('div', { class: 'ls-col bad ls-it', 'data-i': 0 }, h('b', null, sl.left.t), h('p', null, sl.left.s)),
      h('div', { class: 'ls-col good ls-it', 'data-i': 1 }, h('b', null, sl.right.t), h('p', null, sl.right.s))),
      sl.note ? h('p', { class: 'ls-note ls-it', 'data-i': 2 }, sl.note) : null]);
  } else if (sl.k === 'example') {
    var ops = h('div', { class: 'ls-ops' });
    sl.opts.forEach(function (o, i) { ops.append(h('div', { class: 'ls-op' + (i === sl.ans ? ' ans' : '') }, h('span', null, 'ABCD'[i]), ' ' + o)); });
    if (sl.code) { var cb = h('div', { class: 'ls-code' }); sl.code.split('\n').forEach(function (ln) { cb.append(h('div', { class: 'ls-ln hl0' }, ln || ' ')); }); el.append(cb); }
    add(el, [h('p', { class: 'ls-q' }, sl.q), ops]);
  }
  return el;
}
function lsFit(el, box) {
  if (!el || !box) return;
  el.classList.remove('fit1', 'fit2');
  if (el.scrollHeight > box.clientHeight + 1) { el.classList.add('fit1'); if (el.scrollHeight > box.clientHeight + 1) el.classList.add('fit2'); }
  var scr = box.parentNode, host = scr && scr.querySelector('.lp-host'), hide = el.classList.contains('fit1');
  if (scr && host && !hide) {
    scr.classList.remove('fit');
    var hr = host.getBoundingClientRect();
    el.querySelectorAll('.ls-card,.ls-code,.ls-op,.ls-col,.ls-note,.ls-q').forEach(function (x) {
      var r = x.getBoundingClientRect(), bot = r.bottom - 14;
      if (r.width && r.right > hr.left + 6 && r.left < hr.right && bot > hr.top + 6 && r.top < hr.bottom) hide = true;
    });
  }
  if (scr) scr.classList.toggle('fit', hide);
}
function lsState(el, sl, li) {
  var line = sl.lines[li], r = line.r != null ? line.r : li + 1, rev = false;
  for (var k = 0; k <= li; k++) if (sl.lines[k].reveal) rev = true;
  el.querySelectorAll('.ls-it').forEach(function (x) { x.classList.toggle('on', +x.dataset.i < r || (sl.k === 'flow' && r >= 99)); });
  var hl = line.hl || [];
  el.querySelectorAll('.ls-ln').forEach(function (x) { x.classList.toggle('hl', hl.indexOf(+x.dataset.l) >= 0); });
  el.classList.toggle('rev', rev);
}
var LESSON = {
  el: null, playing: false, tok: 0,
  open: function (key, o) {
    var L = lessonFor(key); o = o || {};
    if (!L) { if (o.after) o.after(); return; }
    this.close(true);
    var self = this; this.key = key; this.L = L; this.o = o; this.flat = []; this.chStart = []; this.played = {}; this.done = false;
    L.chapters.forEach(function (c, ci) {
      self.chStart.push(self.flat.length);
      c.slides.forEach(function (sl, si) { sl.lines.forEach(function (l, li) { self.flat.push({ c: ci, s: sl, sk: ci + '.' + si, li: li, l: l }); }); });
    });
    this.from = o.chapter != null ? this.chStart[o.chapter] : 0;
    this.to = o.only && o.chapter != null ? (this.chStart[o.chapter + 1] || this.flat.length) : this.flat.length;
    this.idx = this.from; this.slideKey = null;
    var mins = o.only ? Math.max(1, Math.round(lessonWords(L, o.chapter) / 150 * 60)) + ' s' : lessonMins(L) + ' min';
    var title = '🎬 ' + (o.only ? (key === 'ov' ? '' : stageName(+key) + ' · ') + L.chapters[o.chapter].t : L.t);
    this.screen = h('div', { class: 'lp-screen' }, h('div', { class: 'lp-slide' }),
      h('div', { class: 'lp-host', 'aria-hidden': 'true', html: T.avatar('happy') }));
    this.cc = h('div', { class: 'lp-cc', 'aria-live': 'polite' });
    this.bar = h('div', { class: 'lp-bar', role: 'slider', 'aria-label': 'Lesson progress', tabindex: '0' }, h('i'));
    this.btnPlay = h('button', { class: 'lp-b lp-play', 'aria-label': 'Play or pause', onclick: function () { self.toggle(); } }, '▶');
    this.btnSpeed = h('button', { class: 'lp-b', 'aria-label': 'Speed', onclick: function () { self.cycleSpeed(); } });
    this.btnCC = h('button', { class: 'lp-b', 'aria-label': 'Captions: English, Vietnamese or off', onclick: function () { self.cycleCC(); } });
    this.btnVoice = h('button', { class: 'lp-b', 'aria-label': 'Voice on or off', onclick: function () { self.toggleVoice(); } });
    this.btnMus = h('button', { class: 'lp-b lp-mus', 'aria-label': 'Music and sound effects on or off', title: 'Music and sound effects (B)', onclick: function () { self.toggleMusic(); } }, '🎵');
    this.chips = h('div', { class: 'lp-chaps' });
    L.chapters.forEach(function (c, ci) { if (!o.only || ci === o.chapter) self.chips.append(h('button', { class: 'lp-chip', 'data-c': ci, onclick: function () { self.seek(self.chStart[ci], true); } }, (ci + 1) + '. ' + c.t)); });
    this.endBox = h('div', { class: 'lp-end' });
    this.poster = h('div', { class: 'lp-poster' },
      h('button', { class: 'btn lp-go', onclick: function () { self.play(); } }, '▶ Watch (' + mins + ')'),
      h('button', { class: 'btn alt lp-skip2', onclick: function () { self.skip(); } }, 'Skip ⏭'),
      h('small', null, TTS.ok ? 'Voice in English · captions in English or Vietnamese' : 'Captions only on this device'));
    this.screen.append(this.poster, this.endBox);
    this.el = h('div', { class: 'lesson', id: 'lesson', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Review lesson' },
      h('div', { class: 'lp' },
        h('div', { class: 'lp-top' }, h('b', { class: 'lp-title' }, title), h('button', { class: 'btn alt lp-skip', onclick: function () { self.skip(); } }, 'Skip ⏭')),
        this.screen, this.cc, this.bar,
        h('div', { class: 'lp-ctl' },
          h('button', { class: 'lp-b', 'aria-label': 'Previous part', onclick: function () { self.jumpCh(-1); } }, '⏮'),
          this.btnPlay,
          h('button', { class: 'lp-b', 'aria-label': 'Next part', onclick: function () { self.jumpCh(1); } }, '⏭'),
          h('span', { class: 'lp-sp' }), this.btnSpeed, this.btnCC, this.btnVoice, this.btnMus),
        this.chips));
    this.bar.addEventListener('pointerdown', function (e) { var r = self.bar.getBoundingClientRect(); self.seekFrac((e.clientX - r.left) / r.width); });
    document.body.append(this.el); document.body.classList.add('lessoning');
    if (!this.onRz) { this.onRz = function () { if (self.el && self.slideEl) lsFit(self.slideEl, $('.lp-slide', self.el)); }; window.addEventListener('resize', this.onRz); }
    this.calc(); this.labels(); this.show(this.idx);
    MUSIC.duck(true);
    S.ls[key] = 1; persist();
    if (o.autoplay) this.play(); else { var g = $('.lp-go', this.el); if (g) g.focus({ preventScroll: true }); }
    this.loop();
  },
  calc: function () {
    var sp = SPEEDS[S.lspd || 0], self = this; this.dur = []; this.total = 0;
    for (var i = this.from; i < this.to; i++) { var d = (this.flat[i].l.en.split(/\s+/).length / 2.5 + .6) / sp; this.dur[i] = d; self.total += d; }
  },
  labels: function () {
    this.btnSpeed.textContent = SPEEDS[S.lspd || 0] + '×';
    var cc = S.lcc || 'en'; this.btnCC.textContent = cc === 'off' ? 'CC off' : 'CC ' + cc.toUpperCase();
    this.btnVoice.textContent = (S.lvoff || !TTS.ok || TTS.broken) ? '🔇' : '🔊';
    this.btnMus.classList.toggle('off', !!S.lmOff); this.btnMus.setAttribute('aria-pressed', S.lmOff ? 'false' : 'true');
    this.btnPlay.textContent = this.playing ? '\u275A\u275A' : '\u25B6';
    this.el.classList.toggle('noCC', cc === 'off');
  },
  show: function (i) {
    var f = this.flat[i]; if (!f) return;
    var slot = $('.lp-slide', this.el);
    if (this.slideKey !== f.sk) { slot.innerHTML = ''; this.slideEl = lsSlide(f.s); slot.append(this.slideEl); this.slideKey = f.sk; lsFit(this.slideEl, slot); }
    lsState(this.slideEl, f.s, f.li);
    var cc = S.lcc || 'en'; this.cc.textContent = cc === 'off' ? '' : (cc === 'vi' ? f.l.vi : f.l.en);
    this.chips.querySelectorAll('.lp-chip').forEach(function (b) { b.classList.toggle('on', +b.dataset.c === f.c); });
  },
  loop: function () {
    var self = this;
    if (!this.el) return;
    var pos = 0; for (var i = this.from; i < this.idx; i++) pos += this.dur[i];
    if (this.playing) pos += Math.min(this.dur[this.idx] || 0, (performance.now() - this.t0) / 1000);
    if (this.done) pos = this.total;
    $('i', this.bar).style.width = (100 * pos / (this.total || 1)) + '%';
    requestAnimationFrame(function () { self.loop(); });
  },
  play: function () {
    if (!this.el) return;
    if (this.done) { this.done = false; this.endBox.classList.remove('on'); this.idx = this.from; }
    this.poster.classList.add('gone'); this.playing = true; this.labels();
    MUSIC.lessonOn(); MUSIC.lessonLevel(this.voiceOn() ? .6 : .55, .15);
    this.say(this.idx);
  },
  pause: function () {
    this.playing = false; this.tok++; clearTimeout(this.tm); clearTimeout(this.wd);
    if (TTS.ok) try { speechSynthesis.cancel(); } catch (e) { }
    MUSIC.lessonLevel(.002, .12);
    this.screen.classList.remove('talk'); if (this.el) this.labels();
  },
  toggle: function () { if (this.playing) this.pause(); else this.play(); },
  voiceOn: function () { return TTS.ok && !TTS.broken && !S.lvoff; },
  cue: function (i) {   // which sound effect goes with this line: new slide, new part, items appearing, code line, answer reveal
    var f = this.flat[i], prev = this.flat[i - 1], k;
    if (!prev || prev.sk !== f.sk) return f.s.k === 'title' ? 'intro' : (!prev || prev.c !== f.c) ? 'chime' : 'whoosh';
    if (f.l.reveal) { for (k = i - 1; k >= 0 && this.flat[k].sk === f.sk; k--) if (this.flat[k].l.reveal) break; if (k < 0 || this.flat[k].sk !== f.sk) return 'ding'; }
    if (f.s.k === 'code' && (f.l.hl || []).join() !== (prev.l.hl || []).join()) return 'tick';
    var r0 = prev.l.r != null ? prev.l.r : prev.li + 1, r1 = f.l.r != null ? f.l.r : f.li + 1;
    if (r1 > r0 && (f.s.items || f.s.k === 'compare')) return 'pop';
    return null;
  },
  toggleMusic: function () {
    S.lmOff = !S.lmOff; persist(); this.labels();
    if (S.lmOff) MUSIC.stop(); else if (this.playing) { MUSIC.lessonOn(); MUSIC.lessonLevel(.6, .2); }
  },
  say: function (i) {
    var self = this, f = this.flat[i], my = ++this.tok, sp = SPEEDS[S.lspd || 0];
    clearTimeout(this.tm); clearTimeout(this.wd);
    this.idx = i; this.show(i); this.t0 = performance.now(); this.played[i] = 1;
    var est = this.dur[i], cue = this.cue(i), wait = { intro: .75, chime: .4, whoosh: .25 }[cue] || 0;
    if (cue) LSFX.play(cue);
    function next() { if (my !== self.tok || !self.playing) return; clearTimeout(self.wd); self.screen.classList.remove('talk'); MUSIC.lessonLevel(self.voiceOn() ? .62 : .55, .3); self.tm = setTimeout(function () { if (my === self.tok) self.adv(); }, 280); }
    function settle() {   // a voice that ends far too early (or errors) is not really speaking: keep the caption up for its normal time
      if (my !== self.tok) return;
      var el = (performance.now() - self.t0) / 1000;
      if (el < est * .3) { TTS.short = (TTS.short || 0) + 1; if (TTS.short >= 2) { TTS.broken = true; self.labels(); } clearTimeout(self.wd); self.tm = setTimeout(next, (est - el) * 1000); return; }
      TTS.short = 0; next();
    }
    function go() {
      if (my !== self.tok || !self.playing) return;
      self.t0 = performance.now();
      if (self.voiceOn()) {
        try {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(speakable(f.l.en));
          u.lang = (TTS.voice && TTS.voice.lang) || 'en-US'; if (TTS.voice) u.voice = TTS.voice;
          u.rate = .95 * sp; u.onend = settle; u.onerror = settle;
          self.screen.classList.add('talk'); MUSIC.lessonLevel(.36, .15); speechSynthesis.speak(u);
          self.wd = setTimeout(next, self.dur[i] * 2000 + 2500);
          return;
        } catch (e) { }
      }
      self.screen.classList.add('talk');
      self.tm = setTimeout(next, self.dur[i] * 1000);
    }
    if (wait) this.tm = setTimeout(go, wait * 1000 / sp); else go();
  },
  adv: function () { if (!this.playing) return; if (this.idx + 1 >= this.to) this.finish(); else this.say(this.idx + 1); },
  seek: function (i, keepPlaying) {
    var was = this.playing || keepPlaying; this.pause();
    this.idx = Math.max(this.from, Math.min(this.to - 1, i)); this.done = false; this.endBox.classList.remove('on'); this.poster.classList.add('gone');
    this.show(this.idx); if (was) this.play();
  },
  seekFrac: function (fr) {
    var t = Math.max(0, Math.min(1, fr)) * this.total, acc = 0;
    for (var i = this.from; i < this.to; i++) { if (acc + this.dur[i] > t) break; acc += this.dur[i]; }
    this.seek(Math.min(i, this.to - 1), this.playing);
  },
  jumpCh: function (d) {
    var c = this.flat[this.idx].c, tgt;
    if (d < 0) tgt = (this.idx > this.chStart[c] + 1 || c === 0) ? this.chStart[c] : this.chStart[c - 1];
    else tgt = this.chStart[c + 1];
    if (tgt == null || tgt >= this.to) { if (d > 0) { this.pause(); this.finish(); } return; }
    this.seek(Math.max(this.from, tgt), true);
  },
  cycleSpeed: function () { var was = this.playing; S.lspd = ((S.lspd || 0) + 1) % SPEEDS.length; persist(); this.calc(); this.labels(); if (was) { this.pause(); this.play(); } },
  cycleCC: function () { var o = ['en', 'vi', 'off'], c = S.lcc || 'en'; S.lcc = o[(o.indexOf(c) + 1) % 3]; persist(); this.labels(); this.show(this.idx); },
  toggleVoice: function () { if (!TTS.ok) return; var was = this.playing; S.lvoff = !S.lvoff; persist(); if (was) { this.pause(); this.play(); } else this.labels(); },
  finish: function () {
    var self = this, key = this.key, o = this.o, n = 0, full = !o.only;
    this.playing = false; this.done = true; this.tok++; this.screen.classList.remove('talk'); this.labels();
    for (var i = this.from; i < this.to; i++) if (this.played[i]) n++;
    var watched = full && n >= .6 * (this.to - this.from), bonus = false;
    if (watched) { S.lw[key] = 1; if (key !== 'ov') { S.lb[key] = 1; bonus = true; } persist(); }
    var stage = key === 'ov' ? null : +key;
    this.endBox.innerHTML = '';
    add(this.endBox, [h('div', { class: 'lp-done' }, '✔ Review done!'),
      bonus ? h('p', null, '🎁 +1 ' + T.lifeline.name + ' in your next round of this ' + T.stageWord.toLowerCase()) : null,
      h('div', { class: 'acts' },
        h('button', { class: 'btn alt', onclick: function () { self.play(); } }, '↺ Watch again'),
        stage != null ? h('button', { class: 'btn', onclick: function () { self.close(true); startStage(stage); } }, '▶ Play ' + stageName(stage)) :
          h('button', { class: 'btn', onclick: function () { self.close(true); openMap(); } }, '🗺 Open the map'))]);
    this.endBox.classList.add('on'); LSFX.play('outro'); MUSIC.lessonLevel(.5, .4);
    var b = $('.lp-end .btn:not(.alt)', this.el); if (b) b.focus({ preventScroll: true });
  },
  skip: function () { if (this.key === 'ov' && !S.lw.ov) { S.lskip = (S.lskip || 0) + 1; persist(); } this.close(false); },
  close: function (silent) {
    if (!this.el) return;
    this.pause(); this.el.remove(); this.el = null; document.body.classList.remove('lessoning'); MUSIC.ducked = false; MUSIC.lessonOff(); MUSIC.duck(false);
    var after = this.o && this.o.after; this.o = null;
    if (!silent && after) after();
  },
  onKey: function (e) {
    var k = e.key;
    if (k === 'Escape') { e.preventDefault(); this.skip(); return; }
    if (e.target && e.target.tagName === 'BUTTON' && (k === 'Enter' || k === ' ')) return;
    if (k === ' ' || k === 'k' || k === 'Enter') { e.preventDefault(); this.toggle(); }
    else if (k === 'ArrowRight') { e.preventDefault(); this.seek(this.idx + 1, this.playing); }
    else if (k === 'ArrowLeft') { e.preventDefault(); this.seek(this.idx - 1, this.playing); }
    else if (k === 'c' || k === 'C') this.cycleCC();
    else if (k === 'm' || k === 'M') this.toggleVoice();
    else if (k === 'b' || k === 'B') this.toggleMusic();
  }
};
document.addEventListener('visibilitychange', function () { if (document.hidden && LESSON.el && LESSON.playing) LESSON.pause(); });

/* ---------------- runs ---------------- */
var R = null, GAMEX = null;
function orderItems(ids, kind) {
  if (kind === 'tf') {
    var groups = [], seen = {};
    ids.forEach(function (id) { var g = byId[id].grp; if (!seen[g]) { seen[g] = []; groups.push(seen[g]); } seen[g].push(id); });
    return [].concat.apply([], shuffle(groups));
  }
  if (kind === 'boss') return ids.slice();
  return shuffle(ids);
}
function startStage(i) {
  var st = G.stages[i];
  startRun({ stage: i, title: stageName(i), ids: orderItems(st.items, st.k), kind: st.k });
}
function quickMix() {
  SFX.play('click');
  startRun({ stage: null, title: 'Quick Mix', ids: shuffle(G.items.map(function (x) { return x.id; })).slice(0, 15), kind: 'mix' });
}
function mistakes() {
  if (!S.missed.length) return; SFX.play('click');
  startRun({ stage: null, title: 'Fix My Mistakes', ids: shuffle(S.missed).slice(0, 20), kind: 'mistakes' });
}
function startRun(cfg) {
  if (LESSON.el) LESSON.close(true);
  R = { cfg: cfg, q: cfg.ids.map(function (id) { return byId[id]; }), i: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: [],
    lives: T.lives || 0, ll: 2, locked: false, used: false, sel: -1, dis: [], choiceFor: -1, mode: 'classic' };
  R.rush = RUSH.forRun(cfg); MUSIC.set(R.rush.level, R.rush.base);
  show('play'); buildPlay();
  if (GAMEX) GAMEX.destroy();
  GAMEX = new window.ActionGame($('#arena'), T.action, { n: R.q.length, mode: cfg.kind === 'boss' ? 'boss' : 'run', stage: cfg.stage, seed: cfg.stage == null ? 7 : cfg.stage + 1, pace: R.rush.base, sfx: function (k) { SFX.play(k); }, onInput: onArena, bubble: $('#abubble') });
  renderQ();
  if (cfg.stage != null && S.lb[cfg.stage]) { delete S.lb[cfg.stage]; persist(); R.ll += 1; var llb = $('#ll'); if (llb) llb.textContent = T.lifeline.icon + ' ' + T.lifeline.name + ' \u00D7' + R.ll; setTimeout(function () { combo('\uD83C\uDF81 +1 ' + T.lifeline.name + '!'); }, 400); }
}
function buildPlay() {
  var sc = $('#play'); sc.innerHTML = '';
  sc.append(
    h('div', { class: 'playtop' }, h('div', { class: 'hud' },
      h('button', { class: 'iconbtn', 'aria-label': 'Quit to map', title: 'Quit', onclick: function () { quitRun(false); } }, '✕'),
      h('div', { class: 'sname' }, R.cfg.title),
      h('span', { class: 'pill', id: 'hcount' }, ''),
      T.lives ? h('span', { class: 'pill hearts', id: 'hlives' }, '') : null,
      h('span', { class: 'pill streak', id: 'hstreak', title: 'Streak' }, ''),
      h('span', { class: 'pill', id: 'hscore' }, ''),
      soundBtn(),
      h('div', { class: 'progress' }, h('i', { id: 'hprog' }))),
      h('button', { class: 'qstrip', id: 'qstrip', type: 'button', 'aria-label': 'Question. Press to see the full question.', onclick: openFull }),
      h('div', { class: 'arena' }, h('canvas', { id: 'arena', role: 'img', 'aria-label': 'Battle arena: correct answers attack or dodge, wrong answers take a hit' }), h('div', { class: 'abubble', id: 'abubble', 'aria-hidden': 'true' })),
      h('div', { class: 'tbar', id: 'tbar', 'aria-live': 'off' }, h('i'), h('span', { id: 'tsec' })),
      buildPad()),
    h('div', { class: 'qcard', id: 'qcard', 'aria-live': 'polite' }));
  updHud();
}
function updHud() {
  $('#hcount').textContent = 'Q ' + Math.min(R.i + 1, R.q.length) + '/' + R.q.length;
  $('#hscore').textContent = T.currencyIcon + ' ' + fmt(R.score);
  var s = $('#hstreak'); s.textContent = '🔥 ' + R.streak; s.classList.toggle('hot', R.streak >= 3);
  if (T.lives) { var l = ''; for (var k = 0; k < T.lives; k++) l += k < R.lives ? T.livesIcon : '🖤'; $('#hlives').textContent = l; }
  $('#hprog').style.width = (100 * R.i / R.q.length) + '%';
}
function renderBlocks(blocks) {
  var d = h('div', { class: 'qbody' });
  blocks.forEach(function (b) {
    var t = b[0], c = b[1];
    if (t === 'p') d.append(h('p', null, c));
    else if (t === 'code') d.append(h('pre', null, h('code', null, c)));
    else if (t === 'img') d.append(h('img', { src: c, alt: 'Diagram from the exam paper', loading: 'lazy' }));
    else if (t === 'table') {
      var tb = h('table'); c.forEach(function (r) { var tr = h('tr'); r.forEach(function (cell) { tr.append(h('td', { style: 'white-space:pre-line' }, cell)); }); tb.append(tr); });
      d.append(tb);
    }
  });
  return d;
}
function subjChip(it) { return h('span', { class: 'chip ' + (it.s === 'ICT' ? 'ict' : 'tech') }, SUBJ[it.s]); }
function kindChip(it) { return h('span', { class: 'chip ' + (it.k === 'boss' ? 'boss' : it.k === 'tf' ? 'tf' : '') }, KIND[it.k]); }
function promptEl(it, build) {
  if (it.k === 'tf') return h('div', { class: 'prompt' }, h('span', { class: 'lbl' }, 'Statement ' + it.src.split(' ')[1] + ' — True or False?'), it.prompt);
  if (build && it.task) return h('div', { class: 'prompt' }, h('span', { class: 'lbl' }, '\uD83D\uDEE0 Boss build · from written ' + it.src), it.task.prompt);
  if (it.k === 'boss') return h('div', { class: 'prompt' }, h('span', { class: 'lbl' }, '👑 Boss question · from written ' + it.src), it.prompt);
  return null;
}
function optContent(it, text) { return it.code ? h('pre', null, text) : text; }
function renderQ() {
  var it = R.q[R.i];
  R.locked = false; R.used = false; R.sel = -1; R.dis = []; R.task = null;
  R.order = it.k === 'tf' ? [0, 1] : shuffle(it.opts.map(function (_, i) { return i; }));
  R.mode = modeFor(it);
  if (GAMEX) GAMEX.question(R.i, { mode: R.mode, n: R.order.length });
  var ar = $('.arena'); if (ar) ar.classList.toggle('ctl', R.mode !== 'classic');
  closeFull(); drawCard(); fillStrip(it); updHud(); updPad();
  var card = $('#qcard'); card.scrollTop = 0; card.style.animation = 'none'; void card.offsetWidth; card.style.animation = 'pop .3s ease';
  startTimer();
}
function drawCard() {
  var it = R.q[R.i], card = $('#qcard'), m = R.mode, help = MODE_HELP[m], opts;
  card.innerHTML = '';
  if (m === 'build') opts = taskUI(it);
  else {
    opts = h('div', { class: 'opts' + (it.k === 'tf' ? ' tf' : '') + (m === 'doors' || m === 'aim' ? ' legend' : '') });
    R.order.forEach(function (oi, di) {
      var txt = it.k === 'tf' ? (oi === 0 ? '✔ TRUE' + (m === 'tf' ? '  ▲ ' + JUMP : '') : '✖ FALSE' + (m === 'tf' ? '  ▼ ' + DUCK : '')) : optContent(it, it.opts[oi]);
      var b = h('button', { class: 'opt', 'data-oi': oi, 'data-di': di, onclick: function () { if (m === 'doors' || m === 'aim') pickRow(di); else answer(oi, b); } },
        h('span', { class: 'k' }, it.k === 'tf' ? '' : 'ABCD'[di]), h('span', { class: 't' }, txt),
        m === 'doors' || m === 'aim' ? h('span', { class: 'go', 'aria-hidden': 'true' }, m === 'doors' ? 'GO IN \u25B2' : 'FIRE \u2726') : null);
      opts.append(b);
    });
  }
  var tools = h('div', { class: 'tools' });
  if (m === 'build') tools.append(h('button', { class: 'btn alt', style: 'padding:8px 14px;font-size:15px', onclick: showChoices }, '🔀 Too hard? Show A–D choices (half points)'));
  else if (it.k !== 'tf') tools.append(h('button', { class: 'btn alt', id: 'll', style: 'padding:8px 14px;font-size:15px', disabled: R.ll > 0 && !R.used ? null : 'disabled', onclick: lifeline }, T.lifeline.icon + ' ' + T.lifeline.name + ' ×' + R.ll));
  if (m === 'classic') tools.append(h('span', { class: 'hint' }, it.k === 'tf' ? 'Keys: T / F' : 'Keys: 1–4 or A–D'));
  var how = m === 'classic' ? null : h('div', { class: 'howbar' }, h('b', null, help.title), ' ', FINE ? help.keys : help.touch);
  var pr = promptEl(it, m === 'build'); if (pr) pr.classList.add('qfull-only');
  var bd = renderBlocks(it.body); bd.classList.add('qfull-only');
  add(card, [
    h('div', { class: 'qmeta qfull-only' }, subjChip(it), kindChip(it), h('span', { class: 'qno' }, 'Exam ' + it.src)),
    bd, pr, h('div', { class: 'feedback', id: 'fb' }), opts, tools, how]);
}

/* ---------------- question strip + full-question overlay (tall screens) ---------------- */
function fillStrip(it) {
  var s = $('#qstrip'); if (!s) return;
  var m = R.mode, kinds = {}, text, ctx;
  it.body.forEach(function (b) { kinds[b[0]] = 1; });
  if (m === 'build') { text = it.task.prompt; ctx = it.body.length > 0; }
  else if (it.prompt) { text = it.prompt; ctx = it.body.length > 0; }
  else { text = it.body.filter(function (b) { return b[0] === 'p'; }).map(function (b) { return b[1]; }).join(' '); ctx = !!(kinds.table || kinds.code || kinds.img); }
  var lab = kinds.table ? 'Table' : kinds.code ? 'Code' : kinds.img ? 'Picture' : (it.prompt || m === 'build') ? 'Situation' : 'Full question';
  s.innerHTML = '';
  var more = h('span', { class: 'qs-more' + (ctx ? ' on' : '') }, '\uD83D\uDCC4 ' + lab);
  var tx = h('span', { class: 'qs-t' }, it.k === 'tf' ? h('b', { class: 'qs-l' }, 'True or false? ') : m === 'build' ? h('b', { class: 'qs-l' }, '\uD83D\uDEE0 ') : null, text);
  add(s, [tx, more]);
  requestAnimationFrame(function () { if (tx.scrollHeight > tx.clientHeight + 2) { more.classList.add('on'); if (!ctx) more.textContent = '\uD83D\uDCC4 Full question'; } });
}
function openFull() {
  if (!R || $('#qfull')) return;
  var it = R.q[R.i], ov;
  ov = h('div', { class: 'qfull', id: 'qfull', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Full question', onclick: function (e) { if (e.target === ov) closeFull(); } },
    h('div', { class: 'qcard qfbox' },
      h('div', { class: 'qmeta' }, subjChip(it), kindChip(it), h('span', { class: 'qno' }, 'Exam ' + it.src)),
      renderBlocks(it.body), promptEl(it, R.mode === 'build'),
      h('button', { class: 'btn qfclose', onclick: closeFull }, '\u2694 Back to the battle')));
  document.body.append(ov); SFX.play('click');
  var c = $('.qfclose', ov); if (c) c.focus({ preventScroll: true });
}
function closeFull() { var o = $('#qfull'); if (o) o.remove(); }

/* ---------------- game controls: doors / aim / jump-duck / build ---------------- */
var FINE = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
var JUMP = T.action && T.action.fly ? 'climb' : 'jump', DUCK = T.action && T.action.fly ? 'dive' : 'duck';
var MODE_HELP = {
  doors: { title: '🚪 Each door is one answer (A–D below).', keys: '← → walk · ↑ or Enter go in · A–D picks a door (press twice to go in) · or click a door twice', touch: 'Tap a door to walk there, tap it again to go in — or swipe ◀ ▶ and ▲.' },
  aim: { title: '🎯 Each target is one answer (A–D below).', keys: '← → aim · Space or Enter fire · A–D aims (press twice to fire) · or click a target twice', touch: 'Tap a target to aim, tap it again to fire — or swipe ◀ ▶ and ▲.' },
  tf: { title: '🦘 ' + JUMP.charAt(0).toUpperCase() + JUMP.slice(1) + ' for TRUE, ' + DUCK + ' for FALSE.', keys: '↑ or T = TRUE · ↓ or F = FALSE · or click the gate', touch: 'Tap TRUE or FALSE on the gate, use the buttons, or swipe ▲ / ▼.' },
  build: { title: '🛠 Boss build: make the answer yourself.', keys: 'Click or Tab + Enter to place pieces · Enter in the box checks your answer.', touch: 'Build your answer below, then press CHECK.' },
  classic: { title: '', keys: '', touch: '' }
};
function isShort(it) { return it.k === 'mcq' && it.opts.every(function (o) { return o.length <= 30 && o.indexOf('\n') < 0; }); }
function modeFor(it) {
  if (S.classic) return 'classic';
  if (it.k === 'tf') return 'tf';
  if (it.task && R.choiceFor !== R.i) return 'build';
  if (it.k === 'boss' || isShort(it)) return 'aim';
  return 'doors';
}
function ctlLabel() { return S.classic ? '🖱 Controls: classic A–D buttons' : '🎮 Controls: game moves (doors, aim, jump, build)'; }
function plain(x, n) { n = n || 70; x = String(x).replace(/\s+/g, ' ').trim(); return x.length > n ? x.slice(0, n - 3) + '\u2026' : x; }
function blurFocus() { var a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); }
function pickRow(di) {
  if (!R || R.locked || R.dis.indexOf(di) >= 0) return;
  if (R.sel === di) commit(); else selectDi(di);
}
function selectDi(di) {
  R.sel = di; if (GAMEX) { GAMEX.select(di); GAMEX.setBubble(di >= 0 ? 'ABCD'[di] + ' \u00B7 ' + plain(R.q[R.i].opts[R.order[di]], 160) : ''); }
  document.querySelectorAll('#qcard .opts .opt').forEach(function (b) { b.classList.toggle('sel', +b.dataset.di === di); });
  SFX.play('click'); updPad();
}
function selMove(d) {
  if (!R || R.locked || (R.mode !== 'doors' && R.mode !== 'aim')) return;
  var n = R.order.length, s0 = R.sel < 0 ? (d > 0 ? -1 : n) : R.sel;
  for (var j = s0 + d; j >= 0 && j < n; j += d) if (R.dis.indexOf(j) < 0) { selectDi(j); return; }
}
function commit() {
  if (!R || R.locked) return;
  if (R.mode === 'build') { submitTask(); return; }
  if (R.mode !== 'doors' && R.mode !== 'aim') return;
  if (R.sel < 0) { nudge(); return; }
  answer(R.order[R.sel], $('#qcard .opt[data-di="' + R.sel + '"]'));
}
function nudge() { var i = $('#pinfo'); if (i) { i.classList.remove('nudge'); void i.offsetWidth; i.classList.add('nudge'); } SFX.play('tick'); }
function tfPick(oi) { if (!R || R.locked) return; answer(oi, $('#qcard .opt[data-oi="' + oi + '"]')); }
function onArena(ev) {
  if (!R || R.locked || $('#modal').classList.contains('on')) return;
  var m = R.mode;
  if (m === 'tf') { var z = ev.zone || (ev.swipe === 'up' ? 'up' : ev.swipe === 'down' ? 'down' : null); if (z) tfPick(z === 'up' ? 0 : 1); return; }
  if (m !== 'doors' && m !== 'aim') return;
  if (ev.swipe === 'left') selMove(-1); else if (ev.swipe === 'right') selMove(1); else if (ev.swipe === 'up') commit();
  else if (ev.tap >= 0) pickRow(ev.tap);
}
function showChoices() {
  if (!R || R.locked) return;
  R.choiceFor = R.i; R.used = true; R.task = null; R.sel = -1; R.dis = [];
  R.mode = modeFor(R.q[R.i]);
  if (GAMEX) GAMEX.choices({ mode: R.mode, n: R.order.length });
  SFX.play('hint'); drawCard(); updPad();
}
function buildPad() {
  function keep(e) { e.preventDefault(); }   // a mouse click must not steal keyboard focus
  return h('div', { class: 'pad', id: 'pad' },
    h('button', { class: 'pb mv', id: 'pL', 'aria-label': 'Move left', onmousedown: keep, onclick: function () { selMove(-1); } }, '◀'),
    h('button', { class: 'pb mv', id: 'pR', 'aria-label': 'Move right', onmousedown: keep, onclick: function () { selMove(1); } }, '▶'),
    h('button', { class: 'pb t', id: 'pT', onmousedown: keep, onclick: function () { tfPick(0); } }, '▲ TRUE'),
    h('div', { class: 'pinfo', id: 'pinfo', onclick: function () { var c = $('#qcard'); if (c) c.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); } }),
    h('button', { class: 'pb f', id: 'pF', onmousedown: keep, onclick: function () { tfPick(1); } }, '▼ FALSE'),
    h('button', { class: 'pb go', id: 'pGo', onmousedown: keep, onclick: padGo }, 'GO'));
}
function padGo() {
  if (!R) return;
  if (R.locked) { if (Date.now() - (R.lockAt || 0) > 650) next(); return; }
  commit();
}
function updPad() {
  var pad = $('#pad'); if (!pad || !R) return;
  var m = R.mode, it = R.q[R.i], L = R.locked, info = $('#pinfo'), go = $('#pGo');
  function vis(id, on) { $('#' + id).hidden = !on; }
  pad.hidden = m === 'classic'; pad.className = 'pad m-' + (L ? 'done' : m);
  vis('pL', !L && (m === 'doors' || m === 'aim')); vis('pR', !L && (m === 'doors' || m === 'aim'));
  vis('pT', !L && m === 'tf'); vis('pF', !L && m === 'tf');
  vis('pGo', L || m === 'doors' || m === 'aim' || m === 'build');
  info.innerHTML = ''; go.className = 'pb go';
  if (L) {
    go.className = 'pb go next'; go.textContent = R.i === R.q.length - 1 ? '🏁 FINISH' : 'NEXT ▶';
    add(info, [h('b', null, R.lastOk ? '✔ Correct!' : '✖ Not this time'), h('small', null, 'Read WHY below ↓')]); return;
  }
  if (m === 'doors' || m === 'aim') {
    var door = m === 'doors';
    go.textContent = door ? 'GO IN ▲' : 'FIRE ✦'; go.classList.toggle('dim', R.sel < 0);
    if (R.sel < 0) add(info, [h('b', null, door ? '🚪 Choose a door' : '🎯 Choose a target'), h('small', null, FINE ? (door ? '← → then ↑ / Enter' : '← → then Space / Enter') : 'tap it, then tap again')]);
    else add(info, [h('b', null, 'ABCD'[R.sel] + ' · ' + plain(it.opts[R.order[R.sel]])), h('small', null, FINE ? (door ? '↑ / Enter to go in' : 'Space / Enter to fire') : 'tap again or press ' + (door ? 'GO IN' : 'FIRE'))]);
  } else if (m === 'tf') add(info, [h('b', null, 'True or false?'), h('small', null, FINE ? '↑ / T · ↓ / F' : 'or swipe ▲ / ▼')]);
  else if (m === 'build') { go.textContent = 'CHECK ✔'; go.classList.toggle('dim', !(R.task && R.task.ready())); add(info, [h('b', null, '🛠 Build your answer'), h('small', null, 'in the card below ↓')]); }
}

/* ---------------- boss build tasks ---------------- */
function normAns(x) { return String(x).toLowerCase().replace(/[‘’“”']/g, '"').replace(/\s+/g, ''); }
function taskUI(it) {
  var t = it.task, box = h('div', { class: 'task' + (t.code ? ' code' : '') });
  var api = { ready: function () { return false; }, check: function () { return false; }, yours: function () { return ''; }, lock: function () { } };
  var chk = h('button', { class: 'btn', id: 'tcheck', onclick: function () { submitTask(); } }, '✔ Check my answer');
  function upd() { chk.classList.toggle('dim', !api.ready()); updPad(); }
  if (t.type === 'order') {
    var pieces = shuffle(t.lines.concat(t.distract || [])), picked = [], stack = h('ol', { class: 'stack' }), pool = h('div', { class: 'pool' }), cnt = h('span');
    var draw = function () {
      stack.innerHTML = ''; pool.innerHTML = '';
      if (!picked.length) stack.append(h('li', { class: 'ph' }, 'Your answer builds here — tap the pieces below in order.'));
      picked.forEach(function (pi, k) { stack.append(h('li', null, h('button', { class: 'piece in', 'aria-label': 'Line ' + (k + 1) + ': ' + pieces[pi] + '. Press to take it back.', onclick: function () { if (R.locked) return; picked.splice(k, 1); SFX.play('click'); draw(); } }, pieces[pi]))); });
      pieces.forEach(function (pc, pi) { if (picked.indexOf(pi) < 0) pool.append(h('button', { class: 'piece', onclick: function () { if (R.locked) return; if (picked.length >= t.lines.length) { nudge(); return; } picked.push(pi); SFX.play('click'); draw(); } }, pc)); });
      cnt.textContent = picked.length + ' / ' + t.lines.length + ' placed';
      upd();
    };
    api.ready = function () { return picked.length === t.lines.length; };
    api.check = function () { var seq = picked.map(function (pi) { return pieces[pi]; }); return [t.lines].concat(t.alts || []).some(function (Ls) { return Ls.length === seq.length && Ls.every(function (x, j) { return x === seq[j]; }); }); };
    api.yours = function () { return picked.map(function (pi) { return pieces[pi]; }).join('\n'); };
    api.lock = function (ok) { box.querySelectorAll('button').forEach(function (b) { b.disabled = true; }); stack.querySelectorAll('.piece').forEach(function (b, k) { b.classList.add(ok || pieces[picked[k]] === t.lines[k] ? 'ok' : 'no'); }); };
    add(box, [h('p', { class: 'thint' }, 'Tap the pieces in the right order. ' + (t.distract && t.distract.length ? '⚠️ ' + t.distract.length + ' pieces are traps — leave them out. ' : '') + 'Tap a placed piece to take it back.'), stack,
      h('div', { class: 'trow' }, cnt, h('button', { class: 'btn ghost sm', onclick: function () { if (!R.locked) { picked = []; SFX.play('click'); draw(); } } }, '↺ Reset')), pool]);
    draw();
  } else if (t.type === 'sort') {
    var asg = t.items.map(function () { return -1; }), rows = [], list = h('div', { class: 'sortl' });
    t.items.forEach(function (x, k) {
      var seg = h('div', { class: 'seg', role: 'group', 'aria-label': x[0] });
      t.bins.forEach(function (bn, bi) {
        seg.append(h('button', { class: 'sb', 'aria-pressed': 'false', onclick: function () {
          if (R.locked) return; asg[k] = bi;
          seg.querySelectorAll('.sb').forEach(function (z, j) { z.classList.toggle('on', j === bi); z.setAttribute('aria-pressed', j === bi ? 'true' : 'false'); });
          SFX.play('click'); upd(); } }, bn));
      });
      var row = h('div', { class: 'srow' }, h('div', { class: 'stxt' }, x[0]), seg); rows.push(row); list.append(row);
    });
    api.ready = function () { return asg.every(function (a) { return a >= 0; }); };
    api.check = function () { return asg.every(function (a, k) { return a === t.items[k][1]; }); };
    api.yours = function () { return t.items.map(function (x, k) { return x[0] + ' → ' + (t.bins[asg[k]] || '?'); }).join('\n'); };
    api.lock = function () {
      box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      rows.forEach(function (r, k) { var right = asg[k] === t.items[k][1]; r.classList.add(right ? 'ok' : 'no'); if (!right) r.querySelectorAll('.sb')[t.items[k][1]].classList.add('right'); });
    };
    add(box, [h('p', { class: 'thint' }, 'Choose a group for every item.'), list]);
  } else {
    var inp = h('input', { type: 'text', class: 'tin' + (t.code ? ' code' : ''), placeholder: t.ph || 'Type your answer', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Your answer' });
    inp.addEventListener('input', upd);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submitTask(); } });
    inp.addEventListener('focus', function () { clearTimeout(R.tyT); document.body.classList.add('typing'); setTimeout(function () { inp.scrollIntoView({ block: 'center' }); }, 320); });
    inp.addEventListener('blur', function () { R.tyT = setTimeout(function () { document.body.classList.remove('typing'); }, 300); });
    api.ready = function () { return inp.value.trim().length > 0; };
    api.check = function () { var v = normAns(inp.value); return t.accept.some(function (pt) { try { return new RegExp(pt).test(v); } catch (e) { return false; } }); };
    api.yours = function () { return inp.value; };
    api.lock = function (ok) { inp.disabled = true; inp.classList.add(ok ? 'ok' : 'no'); };
    add(box, [h('p', { class: 'thint' }, t.code ? 'Spaces and capital letters do not matter.' : 'Type the number or the word. Spaces do not matter.'), inp]);
  }
  add(box, h('div', { class: 'tacts' }, chk));
  R.task = api;
  return box;
}
function submitTask() {
  if (!R || R.locked || !R.task) return;
  if (!R.task.ready()) { nudge(); return; }
  var it = R.q[R.i], t = it.task, ok = R.task.check();
  R.task.lock(ok);
  settle(ok, $('#tcheck'), -1, -1);
  var codey = t.code || t.type === 'order';
  feedback(ok, h('div', null,
    !ok && t.type === 'type' ? h('p', { class: 'ans' }, 'You typed: ', h('code', null, R.task.yours())) : null,
    h('p', { class: 'ans' }, ok ? 'Model answer: ' : 'Correct answer: ', codey ? h('pre', { style: 'margin:6px 0;white-space:pre-wrap' }, t.show) : t.show)));
}
/* ---------------- rush timer ---------------- */
function rushLabel() { return S.relaxed ? '⏱ Rush timer: OFF (relaxed mode)' : '⏱ Rush timer: ON — answer fast for bonus power'; }
function qWords(it) {
  var w = 0;
  function cnt(s, k) { w += (String(s).match(/\S+/g) || []).length * (k || 1); }
  it.body.forEach(function (b) {
    if (b[0] === 'p') cnt(b[1]); else if (b[0] === 'code') cnt(b[1], .6);
    else if (b[0] === 'table') b[1].forEach(function (r) { r.forEach(function (c) { cnt(c, .7); }); });
    else if (b[0] === 'img') w += 12;
  });
  if (it.prompt) cnt(it.prompt);
  if (it.k !== 'tf') it.opts.forEach(function (o) { cnt(o, it.code ? .6 : 1); });
  if (it.task && R && R.mode === 'build') { cnt(it.task.prompt); (it.task.lines || []).concat(it.task.distract || []).forEach(function (l) { cnt(l, .6); }); (it.task.items || []).forEach(function (x) { cnt(x[0]); }); }
  return w;
}
function startTimer() {
  stopTimer(); R.over = false; R.tMax = 0;
  if (S.relaxed) { paintTimer(); return; }
  var m = R.mode, base = (9 + qWords(R.q[R.i]) * .33) * R.rush.time;
  if (m === 'build') base = base * 1.6 + 8; else if (m === 'doors' || m === 'aim') base += 4; else if (m === 'tf') base += 2;
  R.tMax = Math.round(Math.max(12, Math.min(m === 'build' ? 120 : 80, base)));
  R.tLeft = R.tMax; R.lastSec = R.tMax; paintTimer();
  R.tH = setInterval(function () {
    if (!R || R.locked || document.hidden || $('#modal').classList.contains('on')) return;
    R.tLeft = Math.max(0, R.tLeft - .1); paintTimer();
    var s = Math.ceil(R.tLeft);
    if (s !== R.lastSec) { R.lastSec = s; if (s <= 5 && s > 0) { SFX.play('tick'); MUSIC.setHurry(1.1); } }
    if (R.tLeft <= 0) overtime();
  }, 100);
}
function stopTimer() { if (R && R.tH) { clearInterval(R.tH); R.tH = null; } }
function paintTimer() {
  var bar = $('#tbar'); if (!bar || !R) return;
  if (S.relaxed || !R.tMax) { bar.style.display = 'none'; return; }
  bar.style.display = '';
  var fr = R.tLeft / R.tMax;
  bar.firstChild.style.width = (Math.max(0, fr) * 100) + '%';
  bar.classList.toggle('warn', fr <= .5 && fr > .25); bar.classList.toggle('danger', fr <= .25);
  $('#tsec').textContent = R.over ? '⏱ TIME UP — you got hit first! You can still answer.' : '⏱ ' + Math.ceil(R.tLeft) + 's' + (fr > .75 ? '  ·  answer now: FAST +40' : fr > .5 ? '  ·  FAST +20' : '');
}
function overtime() {
  stopTimer(); R.over = true; R.tLeft = 0; paintTimer();
  if (T.lives) R.lives = Math.max(0, R.lives - 1);
  SFX.play('warn'); MUSIC.setHurry(T.lives && R.lives === 1 ? 1.05 : 1); updHud();
  if (GAMEX) GAMEX.overtime();
}
function lifeline() {
  if (R.locked || R.ll <= 0) return;
  var it = R.q[R.i]; var wrong = shuffle(it.opts.map(function (_, i) { return i; }).filter(function (i) { return i !== it.ans; })).slice(0, 2);
  document.querySelectorAll('#qcard .opt').forEach(function (b) { if (wrong.indexOf(+b.dataset.oi) >= 0) { b.classList.add('gone'); b.classList.remove('sel'); b.disabled = true; } });
  R.dis = wrong.map(function (oi) { return R.order.indexOf(oi); });
  if (R.dis.indexOf(R.sel) >= 0) { R.sel = -1; if (GAMEX) GAMEX.select(-1); }
  if (GAMEX) GAMEX.disable(R.dis);
  R.ll--; R.used = true; SFX.play('hint'); updPad();
  var l = $('#ll'); l.disabled = true; l.textContent = T.lifeline.icon + ' ' + T.lifeline.name + ' ×' + R.ll;
}
function answer(oi, el) {
  if (!R || R.locked) return;
  var it = R.q[R.i], ok = oi === it.ans;
  document.querySelectorAll('#qcard .opts .opt').forEach(function (b) {
    b.disabled = true; b.classList.remove('sel'); var o = +b.dataset.oi;
    if (o === it.ans) b.classList.add('good'); else if (o === oi) b.classList.add('bad');
  });
  settle(ok, el, R.order.indexOf(oi), R.order.indexOf(it.ans));
  var correctText = it.k === 'tf' ? (it.ans === 0 ? 'TRUE' : 'FALSE') : 'ABCD'[R.order.indexOf(it.ans)] + '. ' + it.opts[it.ans];
  feedback(ok, ok ? null : h('p', { class: 'ans' }, 'Correct answer: ', it.code && it.k !== 'tf' ? h('pre', { style: 'margin:6px 0' }, correctText) : correctText));
}
function fxPos(el) {
  var r = el && el.getBoundingClientRect();
  if (r && r.width && r.bottom > 0 && r.top < innerHeight) return [r.left + r.width / 2, r.top + r.height / 2];
  var a = $('.arena'), q = a ? a.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: 200 };
  return [q.left + q.width / 2, q.top + q.height * .45];
}
function settle(ok, el, pk, ans) {
  R.locked = true; R.lockAt = Date.now(); R.lastOk = ok; stopTimer(); closeFull();
  var ts = $('#tsec'); if (ts && R.tMax) ts.textContent = '⏱ answered with ' + Math.ceil(Math.max(0, R.tLeft)) + 's left' + (!R.over && R.tLeft / R.tMax > .75 ? '  ·  FAST +40' : !R.over && R.tLeft / R.tMax > .5 ? '  ·  FAST +20' : '');
  var it = R.q[R.i];
  var tf = (!S.relaxed && !R.over && R.tMax) ? R.tLeft / R.tMax : 0, fast = tf > .75 ? 40 : tf > .5 ? 20 : 0, pts = 0;
  S.done++;
  var xy = fxPos(el);
  if ($('#ll')) $('#ll').disabled = true;
  if (ok) {
    R.correct++; R.streak++; R.bestStreak = Math.max(R.bestStreak, R.streak);
    pts = (R.used ? 50 : 100) + Math.min(R.streak - 1, 5) * 20 + fast + (R.mode === 'build' ? 30 : 0); R.score += pts;
    floater('+' + pts + (fast ? ' ⚡FAST' : '') + (R.mode === 'build' ? ' 🛠' : ''), xy[0], xy[1]); FX.burst(xy[0], xy[1], 26);
    if (R.streak >= 5) { MUSIC.level = Math.min(3, R.rush.level + 1); MUSIC.setBoost(1.04); }
    if ([3, 5, 8, 12, 15, 20].indexOf(R.streak) >= 0) { combo(R.streak + ' ' + T.comboWord + '!'); SFX.play('combo'); } else SFX.play('good');
    var mi = S.missed.indexOf(it.id); if (mi >= 0) S.missed.splice(mi, 1);
  } else {
    R.streak = 0; R.wrong.push(it.id); if (S.missed.indexOf(it.id) < 0) S.missed.push(it.id);
    if (T.lives) R.lives = Math.max(0, R.lives - 1);
    SFX.play('bad'); MUSIC.level = R.rush.level; MUSIC.setBoost(1);
  }
  MUSIC.setHurry(T.lives && R.lives === 1 ? 1.05 : 1);
  persist();
  if (GAMEX) GAMEX.resolve(ok, pts, R.streak, pk, ans);
  updHud(); $('#hprog').style.width = (100 * (R.i + 1) / R.q.length) + '%'; updPad();
  return pts;
}
function feedback(ok, extra) {
  var it = R.q[R.i], last = R.i === R.q.length - 1, fb = $('#fb');
  fb.className = 'feedback on ' + (ok ? 'good' : 'bad'); fb.innerHTML = '';
  fb.append(
    h('div', { class: 'av', html: T.avatar(ok ? 'happy' : 'sad') }),
    h('div', { class: 'fb' },
      h('h4', null, ok ? pick(T.say.good) : pick(T.say.bad)), extra,
      h('p', { class: 'why' }, h('b', null, 'Why?'), it.exp),
      h('button', { class: 'btn next', id: 'nextbtn', onclick: next }, last ? '🏁 Finish' : 'Next ▶')));
  setTimeout(function () { var n = $('#nextbtn'); if (n) { n.focus({ preventScroll: true }); fb.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); } }, 60);
}
function next() {
  if (!R || !R.locked) return;
  SFX.play('click');
  if (T.lives && R.lives <= 0) { knockedOut(); return; }
  if (R.i >= R.q.length - 1) { finishRun(); return; }
  R.i++; renderQ();
}
function knockedOut() {
  var m = $('#modal'), box = $('.box', m); box.innerHTML = ''; MUSIC.muffle(true);
  box.append(h('div', { style: 'width:110px;height:110px;margin:0 auto', html: T.avatar('sad') }),
    h('h3', null, T.koTitle || 'Out of hearts!'), h('p', null, T.koText || 'You lost all 3 hearts. Revive and keep going?'),
    h('div', { class: 'acts' },
      h('button', { class: 'btn alt', onclick: function () { closeModal(); MUSIC.muffle(false); quitRun(true); } }, 'Quit'),
      h('button', { class: 'btn', onclick: function () { closeModal(); MUSIC.muffle(false); R.lives = T.lives; MUSIC.setHurry(1); R.score = Math.max(0, R.score - 300); updHud(); next(); } }, (T.reviveLabel || '❤️ Revive') + ' (−300)')));
  m.classList.add('on');
}
function quitRun(force) {
  if (!force && R && R.i > 0 && !confirmQuit()) return;
  stopTimer(); R = null; if (GAMEX) { GAMEX.destroy(); GAMEX = null; } openMap();
}
function confirmQuit() { return window.confirm('Leave this round? Your progress in this round will be lost.'); }
function finishRun() {
  if (R.finishing) return; R.finishing = true; stopTimer();
  var nb = $('#nextbtn'); if (nb) nb.disabled = true;
  var n = R.q.length, acc = R.correct / n;
  var stars = acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0;
  var st = R.cfg.stage, isNewBest = false;
  if (st != null) {
    if (stars > (S.stars[st] || 0)) S.stars[st] = stars;
    if (R.score > (S.best[st] || 0)) { S.best[st] = R.score; isNewBest = true; }
  }
  S.pts += R.score; persist();
  var run = R, shown = false;
  function showRes() {
    if (shown) return; shown = true;
    if (GAMEX) { GAMEX.destroy(); GAMEX = null; }
    SFX.play(stars >= 1 ? 'clear' : 'fail');
    renderResult(run, stars, isNewBest); show('result'); MUSIC.set(stars >= 1 ? 1 : 0, RUSH.grade); if (stars >= 2) FX.rain();
  }
  window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
  if (GAMEX) GAMEX.finale(run.correct, n, stars, function () { setTimeout(showRes, 300); }); else setTimeout(showRes, 1100);
}
function renderResult(run, stars, isNewBest) {
  var sc = $('#result'); sc.innerHTML = '';
  var bs = h('div', { class: 'bigstars', 'aria-label': stars + ' stars' }, h('span', null, '★'), h('span', null, '★'), h('span', null, '★'));
  var missed = h('div', { class: 'missed' });
  if (run.wrong.length) {
    missed.append(h('h3', null, '📝 Review what you missed (' + run.wrong.length + ')'));
    run.wrong.forEach(function (id) {
      var it = byId[id];
      missed.append(h('details', null,
        h('summary', null, '[' + SUBJ[it.s] + ' ' + it.src + '] ' + shortQ(it)),
        renderBlocks(it.body), promptEl(it),
        h('div', { class: 'ca' }, '✔ ', it.k === 'tf' ? (it.ans === 0 ? 'TRUE' : 'FALSE') : optContent(it, it.opts[it.ans])),
        h('div', { style: 'color:var(--panel-muted);line-height:1.45' }, it.exp)));
    });
  }
  var st = run.cfg.stage, hasNext = st != null && st < G.stages.length - 1, rw = null;
  if (st != null && lessonFor(st) && run.wrong.length >= 2) {
    var LS = lessonFor(st), cnt = LS.chapters.map(function (c) { return run.wrong.filter(function (id) { return (c.qs || []).indexOf(byId[id].src) >= 0; }).length; });
    var bc = cnt.indexOf(Math.max.apply(null, cnt)), ch = cnt[bc] > 0 ? bc : null;
    rw = h('button', { class: 'btn rewatch', onclick: function () { LESSON.open(st, { autoplay: true, chapter: ch, only: ch != null }); } },
      '\uD83C\uDFAC Rewatch: ' + (ch != null ? LS.chapters[ch].t + ' (~' + Math.max(20, Math.round(lessonWords(LS, ch) / 150 * 60 / 10) * 10) + ' s)' : 'the review (' + lessonMins(LS) + ' min)'));
  }
  sc.append(h('div', { class: 'wrap' }, h('div', { class: 'result' },
    h('div', { style: 'width:120px;height:120px;margin:0 auto', html: T.avatar(stars >= 1 ? 'happy' : 'sad') }),
    h('h2', null, stars >= 1 ? pick(T.say.clear) : pick(T.say.fail)),
    h('div', null, run.cfg.title + (isNewBest ? ' · 🏆 New best!' : '')),
    bs,
    h('div', { class: 'rgrid' },
      h('div', null, h('b', null, run.correct + '/' + run.q.length), h('small', null, 'correct')),
      h('div', null, h('b', null, fmt(run.score)), h('small', null, T.currency)),
      h('div', null, h('b', null, '🔥 ' + run.bestStreak), h('small', null, 'best streak'))),
    stars < 3 ? h('p', { style: 'color:var(--panel-muted);margin:4px 0' }, stars === 0 ? 'Read the explanations below, then try again — you need 40% for 1 star.' : 'Get 90% or more for 3 stars!') : null,
    rw,
    missed,
    h('div', { class: 'acts' },
      h('button', { class: 'btn alt', onclick: function () { openMap(); } }, '🗺 Map'),
      st != null ? h('button', { class: 'btn alt', onclick: function () { startStage(st); } }, '🔁 Retry') :
        h('button', { class: 'btn alt', onclick: function () { run.cfg.kind === 'mistakes' ? mistakes() : quickMix(); } }, '🔁 Again'),
      hasNext ? h('button', { class: 'btn', onclick: function () { startStage(st + 1); } }, 'Next: ' + stageName(st + 1) + ' ▶') :
        h('button', { class: 'btn', onclick: function () { renderTitle(); show('title'); } }, '☰ Menu')))));
  setTimeout(function () { var sp = bs.querySelectorAll('span'); for (var k = 0; k < stars; k++) (function (k) { setTimeout(function () { sp[k].classList.add('lit'); SFX.play('hint'); }, k * 330); })(k); }, 250);
}
function shortQ(it) {
  var t = it.prompt || (it.body[0] && it.body[0][1]) || '';
  return t.length > 110 ? t.slice(0, 107) + '…' : t;
}

/* ---------------- answer book ---------------- */
var bookFilter = 'all', bookQuery = '';
function renderBook() {
  var sc = $('#book'); sc.innerHTML = '';
  var list = h('div');
  var input = h('input', { type: 'search', placeholder: 'Search a word, e.g. "binary", "CSS", "flowchart"…', value: bookQuery });
  input.addEventListener('input', function () { bookQuery = input.value; fill(); });
  var fbtns = h('div', { class: 'filters' });
  [['all', 'All'], ['ICT', 'ICT'], ['TECH', 'Technology'], ['boss', 'Boss (written)'], ['missed', 'My mistakes']].forEach(function (f) {
    fbtns.append(h('button', { class: 'fbtn' + (bookFilter === f[0] ? ' on' : ''), onclick: function () { bookFilter = f[0]; renderBook(); } }, f[1]));
  });
  function fill() {
    list.innerHTML = ''; var q = bookQuery.trim().toLowerCase(), count = 0;
    G.stages.forEach(function (st, si) {
      var items = st.items.map(function (id) { return byId[id]; }).filter(function (it) {
        if (bookFilter === 'ICT' || bookFilter === 'TECH') { if (it.s !== bookFilter) return false; }
        if (bookFilter === 'boss' && it.k !== 'boss') return false;
        if (bookFilter === 'missed' && S.missed.indexOf(it.id) < 0) return false;
        if (q) { var txt = JSON.stringify([it.body, it.prompt, it.opts, it.exp]).toLowerCase(); if (txt.indexOf(q) < 0) return false; }
        return true;
      });
      if (!items.length) return;
      list.append(h('div', { class: 'bstage' }, (si + 1) + '. ' + stageName(si) + ' — ' + stageSub(st)));
      var lastBody = null;
      items.forEach(function (it) {
        count++;
        var bodyKey = JSON.stringify(it.body);
        var showBody = !(it.k !== 'mcq' && bodyKey === lastBody); lastBody = bodyKey;
        list.append(h('div', { class: 'bitem' },
          h('div', { class: 'qmeta' }, subjChip(it), kindChip(it), h('span', { class: 'qno' }, 'Exam ' + it.src)),
          showBody ? renderBlocks(it.body) : h('p', { style: 'color:var(--card-muted);margin:0 0 6px;font-size:14px' }, '(same situation as above)'),
          promptEl(it),
          it.k === 'tf' ? null : h('ol', { type: 'A', style: 'margin:8px 0 0;padding-left:26px;line-height:1.5' }, it.opts.map(function (o, oi) {
            return h('li', { style: oi === it.ans ? 'font-weight:800;color:var(--good)' : 'color:var(--card-muted)' }, optContent(it, o));
          })),
          h('div', { class: 'bans' }, h('b', null, '✔ Answer: '), it.k === 'tf' ? (it.ans === 0 ? 'TRUE' : 'FALSE') : optContent(it, it.opts[it.ans]),
            h('p', { class: 'bexp' }, it.exp)),
          it.task ? h('div', { class: 'btask' }, h('b', null, '\uD83D\uDEE0 Build task: '), it.task.prompt, h('pre', null, it.task.show)) : null));
      });
    });
    if (!count) list.append(h('div', { class: 'empty' }, 'No questions match.'));
  }
  fill();
  sc.append(
    h('div', { class: 'maphead' },
      h('button', { class: 'iconbtn', 'aria-label': 'Game menu', title: 'Game menu', onclick: function () { renderTitle(); show('title'); } }, '←'),
      h('h2', null, '📖 Answer Book'), soundBtn()),
    h('div', { class: 'book' },
      h('p', { style: 'color:var(--page-ink,#fff);opacity:.85;margin:4px 0 12px' }, 'Every question with its correct answer and the reason. In the exam, Boss questions are written answers — learn the key points in the explanation.'),
      h('div', { class: 'filters' }, input), fbtns, list));
}

/* ---------------- keys ---------------- */
document.addEventListener('keydown', function (e) {
  if (LESSON.el) { LESSON.onKey(e); return; }
  if ($('#modal').classList.contains('on')) { if (e.key === 'Escape') closeModal(); return; }
  if (!$('#play').classList.contains('on') || !R) return;
  if (e.key === 'Escape' && $('#qfull')) { closeFull(); return; }
  var tg = e.target, tag = tg && tg.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
  var k = e.key, kl = k.length === 1 ? k.toLowerCase() : k, it = R.q[R.i], m = R.mode, act = k === 'Enter' || k === ' ', onBtn = tag === 'BUTTON' && !tg.disabled;
  if (R.locked) {
    if (act && !e.repeat && !onBtn && Date.now() - (R.lockAt || 0) > 350) { e.preventDefault(); next(); }
    return;
  }
  if (it.k === 'tf') {
    var t = (k === 'ArrowUp' || kl === 'w' || kl === 't' || k === '1') ? 0 : (k === 'ArrowDown' || kl === 's' || kl === 'f' || k === '2') ? 1 : -1;
    if (t >= 0) { e.preventDefault(); if (!e.repeat) tfPick(t); }
    return;
  }
  if (m === 'classic') {
    var idx = '1234'.indexOf(kl); if (idx < 0) idx = 'abcd'.indexOf(kl);
    if (idx >= 0) { var b = document.querySelectorAll('#qcard .opt')[idx]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
    return;
  }
  if (m === 'build') return;
  if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); blurFocus(); selMove(k === 'ArrowLeft' ? -1 : 1); }
  else if (k === 'ArrowUp' || (act && !onBtn)) { e.preventDefault(); if (!e.repeat) commit(); }
  else { var d = '1234'.indexOf(kl); if (d < 0) d = 'abcd'.indexOf(kl); if (d >= 0 && d < R.order.length) { e.preventDefault(); if (!e.repeat) { blurFocus(); pickRow(d); } } }
});

/* ---------------- boot ---------------- */
document.title = T.title + ' · Grade ' + G.grade + ' Review';
FX.init();
var modal = h('div', { class: 'modal', id: 'modal', role: 'dialog', 'aria-modal': 'true', onclick: function (e) { if (e.target === modal) closeModal(); } }, h('div', { class: 'box' }));
document.body.append(modal);
renderTitle(); show('title');
if (lessonFor('ov') && (!S.ls.ov || (!S.lw.ov && (S.lskip || 0) < 3))) LESSON.open('ov', { autoplay: false });   // intro poster until watched (or skipped 3 times)
if (!S.musicOff) { MUSIC.start(); setTimeout(function () { if (SFX.ctx && SFX.ctx.state === 'running') document.querySelectorAll('.muhint').forEach(function (x) { x.remove(); }); }, 400); }
window.__game = { X: function () { return GAMEX; }, MUSIC: MUSIC, SFX: SFX, S: S, G: G, startStage: startStage, answer: function (oi) {
    if (!R || R.locked) return;
    if (R.mode === 'build') showChoices();
    if (R.mode === 'doors' || R.mode === 'aim') { selectDi(R.order.indexOf(oi)); commit(); return; }
    var b = document.querySelector('#qcard .opt[data-oi="' + oi + '"]'); if (b) b.click(); },
  LESSON: LESSON, TTS: TTS, commit: commit, pickRow: pickRow, selMove: selMove, input: onArena, submitTask: submitTask, showChoices: showChoices, next: next, R: function () { return R; } };
})();
