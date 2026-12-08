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
      hint: [[880, 0, .08], [1175, .06, .12]]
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
  playing: false, timer: null, bus: null, song: null, step: 0, next: 0, rate: 1, noise: null,
  compile: function (spec) {
    var events = [], L = 0;
    spec.tracks.forEach(function (tr, ti) {
      var toks = tr.seq.split(/\s+/).filter(function (t) { return t && t !== '|'; }), last = null;
      toks.forEach(function (t, i) {
        if (t === '-') { if (last) last.len++; return; }
        if (t === '.') { last = null; return; }
        last = { at: i, len: 1, tr: ti, f: t.split('+').map(noteFreq) }; events.push(last);
      });
      L = Math.max(L, toks.length);
    });
    var drums = [];
    if (spec.drums) spec.drums.split(/\s+/).filter(function (t) { return t && t !== '|'; }).forEach(function (t, i) { if (t !== '.') drums.push({ at: i, k: t }); L = Math.max(L, i + 1); });
    var by = []; for (var i = 0; i < L; i++) by.push([]);
    events.forEach(function (e) { by[e.at].push(e); });
    drums.forEach(function (d) { by[d.at].push(d); });
    return { L: L, by: by, spec: spec };
  },
  build: function (c) {
    if (this.bus) return;
    this.bus = c.createGain(); this.bus.gain.value = 0.0001; this.bus.connect(c.destination);
    var d = c.createDelay(1); d.delayTime.value = (T.music.echo || .33); var fb = c.createGain(); fb.gain.value = .35;
    var wet = c.createGain(); wet.gain.value = .45; d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(this.bus);
    this.echoIn = d;
    var len = c.sampleRate * .5, buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    this.noise = buf;
    this.song = this.compile(T.music);
  },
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
    var v = (T.music.dvol || .4), g = c.createGain(); g.connect(this.bus);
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
  tick: function () {
    var c = SFX.ctx, self = this, sd = this.song.spec.step / this.rate;
    while (this.next < c.currentTime + .15) {
      this.song.by[this.step].forEach(function (e) {
        if (e.k) self.drum(c, e.k, self.next);
        else { var tr = self.song.spec.tracks[e.tr]; e.f.forEach(function (f) { if (f) self.voice(c, tr, f, self.next, e.len * sd * .95); }); }
      });
      this.next += sd; this.step = (this.step + 1) % this.song.L;
    }
  },
  start: function () {
    if (!T.music || S.musicOff || this.playing || document.hidden) return;
    var c = SFX.ensure(); if (!c) return;
    this.build(c); this.playing = true; this.step = 0; this.next = c.currentTime + .1;
    this.bus.gain.cancelScheduledValues(c.currentTime); this.bus.gain.setValueAtTime(.0001, c.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(T.music.vol || .5, c.currentTime + 1.5);
    var self = this; this.timer = setInterval(function () { self.tick(); }, 30); this.tick();
  },
  stop: function () {
    if (!this.playing) return; var c = SFX.ctx; this.playing = false; clearInterval(this.timer);
    this.bus.gain.cancelScheduledValues(c.currentTime); this.bus.gain.setValueAtTime(this.bus.gain.value, c.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(.0001, c.currentTime + .3);
  },
  setRate: function (r) { this.rate = r; }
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
        h('div', { class: 'row' },
          h('button', { class: 'btn alt', onclick: quickMix }, '⚡ Quick Mix (15)'),
          h('button', { class: 'btn alt', onclick: mistakes, disabled: S.missed.length ? null : 'disabled' }, '🔁 Fix Mistakes (' + S.missed.length + ')')),
        h('button', { class: 'btn alt', onclick: function () { renderBook(); show('book'); } }, '📖 Answer Book — all questions & answers')),
      h('div', { class: 'stats' },
        h('span', null, '⭐ ', h('b', null, totalStars() + '/' + G.stages.length * 3)),
        h('span', null, T.currencyIcon + ' ', h('b', null, fmt(S.pts)), ' ' + T.currency),
        h('span', null, '✅ ', h('b', null, fmt(S.done)), ' answered')),
      S.musicOff || (SFX.ctx && SFX.ctx.state === 'running') ? null : h('div', { class: 'muhint' }, '🎵 Tap anywhere to start the music'),
      h('details', { style: 'margin-top:14px;text-align:left;color:var(--panel-muted)' },
        h('summary', { style: 'cursor:pointer;font-weight:800' }, 'How to play'),
        h('ul', { style: 'line-height:1.6;margin:8px 0 0;padding-left:20px' },
          h('li', null, T.howto),
          h('li', null, 'Every question comes from your Semester 1 ICT and Technology papers. Written questions are turned into "Boss" multiple-choice questions.'),
          h('li', null, 'After each answer you see the correct answer and WHY. Read it — that is how you learn!'),
          h('li', null, 'Streaks give bonus ' + T.currency + '. Use ' + T.lifeline.icon + ' ' + T.lifeline.name + ' (2 per round) to remove two wrong answers.'),
          h('li', null, 'Wrong answers go to "Fix Mistakes" so you can practise them again. Keys: 1–4 or A–D to answer, Enter for next.')))),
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
    var node = h('button', { class: 'node' + (i === next ? ' next' : ''), 'aria-label': stageName(i) + ', ' + stageSub(st) + ', ' + stars + ' stars', onclick: function () { stageModal(i); } },
      h('div', { class: 'ico', html: T.nodeIcon(st, i, stars) }),
      h('div', { class: 'lbl' }, (i + 1) + '. ' + stageName(i), h('small', null, stageSub(st))),
      starsEl);
    node.style.left = pts[i].x + '%'; node.style.top = pts[i].y + 'px';
    board.append(node);
  });
  sc.append(
    h('div', { class: 'maphead' },
      h('button', { class: 'iconbtn', 'aria-label': 'Game menu', title: 'Game menu', onclick: function () { renderTitle(); show('title'); } }, '←'),
      h('h2', null, T.mapTitle),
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
    h('div', { class: 'acts' },
      h('button', { class: 'btn alt', onclick: closeModal }, 'Back'),
      h('button', { class: 'btn', onclick: function () { closeModal(); startStage(i); } }, '▶ Play')));
  m.classList.add('on');
}
function closeModal() { $('#modal').classList.remove('on'); }

/* ---------------- runs ---------------- */
var R = null;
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
  R = { cfg: cfg, q: cfg.ids.map(function (id) { return byId[id]; }), i: 0, score: 0, streak: 0, bestStreak: 0, correct: 0, wrong: [],
    lives: T.lives || 0, ll: 2, locked: false, used: false };
  MUSIC.setRate(cfg.kind === 'boss' ? 1.12 : 1);
  show('play'); buildPlay(); R.W = sceneW(); T.scene.init($('#scene'), sctx()); renderQ();
}
function sceneW() { var s = $('#scene'); if (!s || !s.clientHeight) return 800; return Math.max(400, Math.min(1000, Math.round(170 * s.clientWidth / s.clientHeight))); }
function sctx() { return { W: R.W, n: R.q.length, i: R.i, correct: R.correct, stage: R.cfg.stage, title: R.cfg.title, lives: R.lives, score: R.score, kind: R.cfg.kind }; }
function buildPlay() {
  var sc = $('#play'); sc.innerHTML = '';
  sc.append(
    h('div', { class: 'hud' },
      h('button', { class: 'iconbtn', 'aria-label': 'Quit to map', title: 'Quit', onclick: function () { quitRun(false); } }, '✕'),
      h('div', { class: 'sname' }, R.cfg.title),
      h('span', { class: 'pill', id: 'hcount' }, ''),
      T.lives ? h('span', { class: 'pill hearts', id: 'hlives' }, '') : null,
      h('span', { class: 'pill streak', id: 'hstreak', title: 'Streak' }, ''),
      h('span', { class: 'pill', id: 'hscore' }, ''),
      soundBtn(),
      h('div', { class: 'progress' }, h('i', { id: 'hprog' }))),
    h('div', { class: 'scene', id: 'scene' }),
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
function promptEl(it) {
  if (it.k === 'tf') return h('div', { class: 'prompt' }, h('span', { class: 'lbl' }, 'Statement ' + it.src.split(' ')[1] + ' — True or False?'), it.prompt);
  if (it.k === 'boss') return h('div', { class: 'prompt' }, h('span', { class: 'lbl' }, '👑 Boss question · from written ' + it.src), it.prompt);
  return null;
}
function optContent(it, text) { return it.code ? h('pre', null, text) : text; }
function renderQ() {
  var it = R.q[R.i], card = $('#qcard'); card.innerHTML = '';
  R.locked = false; R.used = false;
  R.order = it.k === 'tf' ? [0, 1] : shuffle(it.opts.map(function (_, i) { return i; }));
  var opts = h('div', { class: 'opts' + (it.k === 'tf' ? ' tf' : '') });
  R.order.forEach(function (oi, di) {
    var label = it.k === 'tf' ? '' : 'ABCD'[di];
    var b = h('button', { class: 'opt', 'data-oi': oi, onclick: function () { answer(oi, b); } },
      h('span', { class: 'k' }, label), h('span', { class: 't' }, it.k === 'tf' ? (oi === 0 ? '✔ TRUE' : '✖ FALSE') : optContent(it, it.opts[oi])));
    opts.append(b);
  });
  var tools = h('div', { class: 'tools' });
  if (it.k !== 'tf') tools.append(h('button', { class: 'btn alt', id: 'll', style: 'padding:8px 14px;font-size:15px', disabled: R.ll > 0 ? null : 'disabled', onclick: lifeline }, T.lifeline.icon + ' ' + T.lifeline.name + ' ×' + R.ll));
  tools.append(h('span', { class: 'hint' }, it.k === 'tf' ? 'Keys: T / F' : 'Keys: 1–4 or A–D'));
  add(card, [
    h('div', { class: 'qmeta' }, subjChip(it), kindChip(it), h('span', { class: 'qno' }, 'Exam ' + it.src)),
    renderBlocks(it.body), promptEl(it), opts, tools,
    h('div', { class: 'feedback', id: 'fb' })]);
  updHud();
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = 'pop .3s ease';
}
function lifeline() {
  if (R.locked || R.ll <= 0) return;
  var it = R.q[R.i]; var wrong = shuffle(it.opts.map(function (_, i) { return i; }).filter(function (i) { return i !== it.ans; })).slice(0, 2);
  document.querySelectorAll('#qcard .opt').forEach(function (b) { if (wrong.indexOf(+b.dataset.oi) >= 0) { b.classList.add('gone'); b.disabled = true; } });
  R.ll--; R.used = true; SFX.play('hint');
  var l = $('#ll'); l.disabled = true; l.textContent = T.lifeline.icon + ' ' + T.lifeline.name + ' ×' + R.ll;
}
function answer(oi, btn) {
  if (R.locked) return; R.locked = true;
  var it = R.q[R.i], ok = oi === it.ans;
  S.done++;
  var rect = btn.getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  document.querySelectorAll('#qcard .opt').forEach(function (b) {
    b.disabled = true; var o = +b.dataset.oi;
    if (o === it.ans) b.classList.add('good'); else if (o === oi) b.classList.add('bad');
  });
  if ($('#ll')) $('#ll').disabled = true;
  if (ok) {
    R.correct++; R.streak++; R.bestStreak = Math.max(R.bestStreak, R.streak);
    var pts = (R.used ? 50 : 100) + Math.min(R.streak - 1, 5) * 20; R.score += pts;
    floater('+' + pts, cx, cy); FX.burst(cx, cy, 26);
    if ([3, 5, 8, 12, 15, 20].indexOf(R.streak) >= 0) { combo(R.streak + ' ' + T.comboWord + '!'); SFX.play('combo'); } else SFX.play('good');
    var mi = S.missed.indexOf(it.id); if (mi >= 0) S.missed.splice(mi, 1);
  } else {
    R.streak = 0; R.wrong.push(it.id); if (S.missed.indexOf(it.id) < 0) S.missed.push(it.id);
    if (T.lives) R.lives = Math.max(0, R.lives - 1);
    SFX.play('bad');
  }
  persist();
  T.scene.answer(ok, R.i, sctx());
  var correctText = it.k === 'tf' ? (it.ans === 0 ? 'TRUE' : 'FALSE') : 'ABCD'[R.order.indexOf(it.ans)] + '. ' + it.opts[it.ans];
  var last = R.i === R.q.length - 1;
  var fb = $('#fb'); fb.className = 'feedback on ' + (ok ? 'good' : 'bad'); fb.innerHTML = '';
  fb.append(
    h('div', { class: 'av', html: T.avatar(ok ? 'happy' : 'sad') }),
    h('div', { class: 'fb' },
      h('h4', null, ok ? pick(T.say.good) : pick(T.say.bad)),
      ok ? null : h('p', { class: 'ans' }, 'Correct answer: ', it.code && it.k !== 'tf' ? h('pre', { style: 'margin:6px 0' }, correctText) : correctText),
      h('p', { class: 'why' }, h('b', null, 'Why?'), it.exp),
      h('button', { class: 'btn next', id: 'nextbtn', onclick: next }, last ? '🏁 Finish' : 'Next ▶')));
  updHud();
  $('#hprog').style.width = (100 * (R.i + 1) / R.q.length) + '%';
  setTimeout(function () { var n = $('#nextbtn'); if (n) { n.focus({ preventScroll: true }); fb.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' }); } }, 60);
}
function next() {
  if (!R || !R.locked) return;
  SFX.play('click');
  if (T.lives && R.lives <= 0) { knockedOut(); return; }
  if (R.i >= R.q.length - 1) { finishRun(); return; }
  R.i++; renderQ(); window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
}
function knockedOut() {
  var m = $('#modal'), box = $('.box', m); box.innerHTML = '';
  box.append(h('div', { style: 'width:110px;height:110px;margin:0 auto', html: T.avatar('sad') }),
    h('h3', null, T.koTitle), h('p', null, T.koText),
    h('div', { class: 'acts' },
      h('button', { class: 'btn alt', onclick: function () { closeModal(); quitRun(true); } }, 'Quit'),
      h('button', { class: 'btn', onclick: function () { closeModal(); R.lives = T.lives; R.score = Math.max(0, R.score - 300); updHud(); next(); } }, T.reviveLabel + ' (−300)')));
  m.classList.add('on');
}
function quitRun(force) {
  if (!force && R && R.i > 0 && !confirmQuit()) return;
  R = null; openMap();
}
function confirmQuit() { return window.confirm('Leave this round? Your progress in this round will be lost.'); }
function finishRun() {
  var n = R.q.length, acc = R.correct / n;
  var stars = acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0;
  var st = R.cfg.stage, isNewBest = false;
  if (st != null) {
    if (stars > (S.stars[st] || 0)) S.stars[st] = stars;
    if (R.score > (S.best[st] || 0)) { S.best[st] = R.score; isNewBest = true; }
  }
  S.pts += R.score; persist();
  T.scene.finish(sctx(), stars);
  SFX.play(stars >= 1 ? 'clear' : 'fail');
  var run = R;
  setTimeout(function () { renderResult(run, stars, isNewBest); show('result'); if (stars >= 2) FX.rain(); }, 1100);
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
  var st = run.cfg.stage, hasNext = st != null && st < G.stages.length - 1;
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
            h('p', { class: 'bexp' }, it.exp))));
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
  if ($('#modal').classList.contains('on')) { if (e.key === 'Escape') closeModal(); return; }
  if (!$('#play').classList.contains('on') || !R) return;
  if (e.target && e.target.tagName === 'INPUT') return;
  var k = e.key.toLowerCase(), it = R.q[R.i];
  if (!R.locked) {
    var idx = -1;
    if (it.k === 'tf') { if (k === 't' || k === '1') idx = 0; if (k === 'f' || k === '2') idx = 1; }
    else { idx = '1234'.indexOf(k); if (idx < 0) idx = 'abcd'.indexOf(k); }
    if (idx >= 0) { var b = document.querySelectorAll('#qcard .opt')[idx]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  } else if ((k === 'enter' || k === ' ') && document.activeElement && document.activeElement.id !== 'nextbtn') { e.preventDefault(); next(); }
});

/* ---------------- boot ---------------- */
document.title = T.title + ' · Grade ' + G.grade + ' Review';
FX.init();
var modal = h('div', { class: 'modal', id: 'modal', role: 'dialog', 'aria-modal': 'true', onclick: function (e) { if (e.target === modal) closeModal(); } }, h('div', { class: 'box' }));
document.body.append(modal);
renderTitle(); show('title');
if (!S.musicOff) { MUSIC.start(); setTimeout(function () { if (SFX.ctx && SFX.ctx.state === 'running') document.querySelectorAll('.muhint').forEach(function (x) { x.remove(); }); }, 400); }
window.__game = { MUSIC: MUSIC, SFX: SFX, S: S, G: G, startStage: startStage, answer: function (oi) { var b = document.querySelector('#qcard .opt[data-oi="' + oi + '"]'); if (b) b.click(); }, next: next, R: function () { return R; } };
})();
