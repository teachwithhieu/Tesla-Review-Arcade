/* Action arena: every question is an encounter. Correct answers move / attack, wrong answers get you hit.
   Power of moves scales with the points of the answer (streak bonus).  Shared by all grades; worlds come from THEME.action. */
window.ActionGame = (function () {
'use strict';
var TAU = Math.PI * 2;
var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function mkImg(svg) { var i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return i; }
function rng(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function need(x) { return Math.max(1, Math.ceil(x - 1e-9)); }

/* ---------- sprites ---------- */
function Sprite(d) { this.d = d; this.img = mkImg(d.svg); this.tints = {}; }
Sprite.prototype.ready = function () { return this.img.complete && this.img.naturalWidth > 0; };
Sprite.prototype.tint = function (col) {
  if (this.tints[col]) return this.tints[col];
  if (!this.ready()) return null;
  var cv = document.createElement('canvas'); cv.width = Math.ceil(this.d.w * 2); cv.height = Math.ceil(this.d.h * 2);
  var c = cv.getContext('2d'); c.drawImage(this.img, 0, 0, cv.width, cv.height);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
  return (this.tints[col] = cv);
};
Sprite.prototype.draw = function (c, x, y, o) {
  if (!this.ready()) return;
  o = o || {};
  var s = o.s || 1, w = this.d.w * s, h = this.d.h * s, ax = this.d.ax == null ? .5 : this.d.ax, ay = this.d.ay == null ? 1 : this.d.ay;
  c.save(); c.translate(x, y);
  if (o.rot) c.rotate(o.rot);
  if (o.flip) c.scale(-1, 1);
  if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1);
  if (o.a != null) c.globalAlpha *= clamp(o.a, 0, 1);
  c.drawImage(this.img, -w * ax, -h * ay, w, h);
  if (o.tint && o.tintA > 0) { var t = this.tint(o.tint); if (t) { c.globalAlpha *= clamp(o.tintA, 0, 1); c.drawImage(t, -w * ax, -h * ay, w, h); } }
  c.restore();
};

/* ---------- background / foreground layers ---------- */
function noise(x, seed) { return Math.sin(x * .011 + seed) * .5 + Math.sin(x * .027 + seed * 2.3) * .3 + Math.sin(x * .0053 + seed * .7) * .2; }
var L = {
  sky: function (g, o) { var c = g.c, gr = c.createLinearGradient(0, 0, 0, g.H); o.c.forEach(function (col, i) { gr.addColorStop(i / (o.c.length - 1), col); }); c.fillStyle = gr; c.fillRect(-20, -20, g.W + 40, g.H + 40); },
  glow: function (g, o) { var c = g.c, x = o.x * g.W, r = c.createRadialGradient(x, o.y, 0, x, o.y, o.r); r.addColorStop(0, o.c); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(0, 0, g.W, g.H); },
  sun: function (g, o) { var c = g.c, x = o.x * g.W; L.glow(g, { x: o.x, y: o.y, r: o.r * 3, c: o.halo || 'rgba(255,230,120,.35)' }); c.fillStyle = o.c; c.beginPath(); c.arc(x, o.y, o.r, 0, TAU); c.fill(); },
  stars: function (g, o) {
    var c = g.c, tile = 640, off = (g.scroll * o.speed + g.t * (o.drift || 0)) % tile;
    if (!o._p) { var R = rng(o.seed || 7); o._p = []; for (var i = 0; i < o.n; i++) o._p.push([R() * tile, R() * (o.h || g.H), R() * 1.8 + .5, R() * TAU]); }
    c.fillStyle = o.c || '#fff';
    for (var k = -1; k <= Math.ceil(g.W / tile); k++) o._p.forEach(function (p) {
      var x = p[0] + k * tile - off; if (x < -4 || x > g.W + 4) return;
      c.globalAlpha = .4 + .6 * Math.abs(Math.sin(g.t * 1.3 + p[3]));
      if (o.streak && g.speed > 0) c.fillRect(x, p[1], p[2] + g.speed * .03 * o.speed, p[2] * .7); else c.fillRect(x, p[1], p[2], p[2]);
    });
    c.globalAlpha = 1;
  },
  clouds: function (g, o) {
    var c = g.c, tile = 820, off = (g.scroll * o.speed + g.t * 6) % tile, R = rng(o.seed || 3);
    if (!o._p) { o._p = []; for (var i = 0; i < (o.n || 5); i++) o._p.push([R() * tile, (o.y || 40) + R() * 50, 30 + R() * 30]); }
    c.fillStyle = o.c || '#fff';
    for (var k = -1; k <= Math.ceil(g.W / tile); k++) o._p.forEach(function (p) {
      var x = p[0] + k * tile - off; if (x < -120 || x > g.W + 120) return;
      c.beginPath(); c.ellipse(x, p[1], p[2] * 1.6, p[2] * .5, 0, 0, TAU); c.ellipse(x + p[2] * .5, p[1] - p[2] * .3, p[2] * .9, p[2] * .55, 0, 0, TAU); c.ellipse(x - p[2] * .6, p[1] - p[2] * .1, p[2] * .7, p[2] * .4, 0, 0, TAU); c.fill();
    });
  },
  hills: function (g, o) {
    var c = g.c, off = g.scroll * o.speed; c.fillStyle = o.c; c.beginPath(); c.moveTo(-10, g.H);
    for (var x = -10; x <= g.W + 10; x += 8) {
      var v = noise(x + off, o.seed || 1);
      if (o.island) v = Math.max(0, v - .15) * 1.8;
      c.lineTo(x, o.base - v * o.amp);
    }
    c.lineTo(g.W + 10, g.H); c.closePath(); c.fill();
  },
  waves: function (g, o) {
    var c = g.c, off = g.scroll * o.speed + g.t * 30 * (o.speed || 1); c.fillStyle = o.c; c.beginPath(); c.moveTo(-10, g.H + 10);
    for (var x = -10; x <= g.W + 10; x += 8) c.lineTo(x, o.y + Math.sin((x + off) * .045) * o.amp + Math.sin((x + off) * .013) * o.amp * .6);
    c.lineTo(g.W + 10, g.H + 10); c.closePath(); c.fill();
    if (o.foam) { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); for (x = -10; x <= g.W + 10; x += 8) { var y = o.y + Math.sin((x + off) * .045) * o.amp + Math.sin((x + off) * .013) * o.amp * .6; if (x === -10) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); }
  },
  skyline: function (g, o) {
    var c = g.c, tile = 1400, off = (g.scroll * o.speed) % tile;
    if (!o._b) { var R = rng(o.seed || 11), x = 0; o._b = []; while (x < tile) { var w = 40 + R() * 70, h = o.min + R() * (o.max - o.min); o._b.push([x, w, h, Math.floor(R() * 99)]); x += w + (o.gap || 4); } }
    for (var k = -1; k <= Math.ceil(g.W / tile); k++) o._b.forEach(function (b) {
      var x = b[0] + k * tile - off; if (x > g.W + 10 || x + b[1] < -10) return;
      c.fillStyle = Array.isArray(o.c) ? o.c[b[3] % o.c.length] : o.c; c.fillRect(x, o.base - b[2], b[1], b[2] + 2);
      if (o.win) { c.fillStyle = o.win; for (var yy = o.base - b[2] + 8; yy < o.base - 8; yy += 13) for (var xx = x + 6; xx < x + b[1] - 8; xx += 11) if ((xx * 7 + yy * 3 + b[3]) % 5 > 1) c.fillRect(xx, yy, 5, 6); }
      if (o.leds) { c.fillStyle = (b[3] % 3 && Math.sin(g.t * 4 + b[3]) > 0) ? o.leds[0] : o.leds[1]; for (yy = o.base - b[2] + 10; yy < o.base - 6; yy += 16) c.fillRect(x + b[1] - 10, yy, 4, 4); }
    });
  },
  bricks: function (g, o) {
    var c = g.c, off = (g.scroll * o.speed) % 64; c.fillStyle = o.c; c.fillRect(0, 0, g.W, o.h);
    c.strokeStyle = o.line; c.lineWidth = 3;
    for (var y = 0, r = 0; y < o.h; y += 28, r++) { c.beginPath(); c.moveTo(0, y); c.lineTo(g.W, y); c.stroke(); for (var x = -64 - off + (r % 2) * 32; x < g.W + 64; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 28); c.stroke(); } }
  },
  torches: function (g, o) {
    var c = g.c, sp = o.every || 380, off = (g.scroll * o.speed) % sp;
    for (var x = -off + 120; x < g.W + 60; x += sp) {
      var r = c.createRadialGradient(x, o.y - 18, 0, x, o.y - 18, 80); r.addColorStop(0, 'rgba(255,170,60,.35)'); r.addColorStop(1, 'rgba(255,170,60,0)'); c.fillStyle = r; c.fillRect(x - 80, o.y - 98, 160, 160);
      c.fillStyle = '#5a3a1a'; c.fillRect(x - 4, o.y, 8, 26); c.fillStyle = '#4a4a4a'; c.fillRect(x - 10, o.y - 2, 20, 6);
      var f = 1 + Math.sin(g.t * 18 + x) * .12; c.fillStyle = '#ff8c1a'; c.beginPath(); c.ellipse(x, o.y - 12 * f, 8, 15 * f, 0, 0, TAU); c.fill(); c.fillStyle = '#ffe14d'; c.beginPath(); c.ellipse(x, o.y - 8, 4, 8 * f, 0, 0, TAU); c.fill();
    }
  },
  floor: function (g, o) {
    var c = g.c; c.fillStyle = o.c; c.fillRect(-20, o.y, g.W + 40, g.H - o.y + 20);
    if (o.top) { c.fillStyle = o.top; c.fillRect(-20, o.y, g.W + 40, 5); }
    if (o.dash) { var sp = o.every || 70, off = (g.scroll * (o.speed || 1)) % sp; c.fillStyle = o.dash; for (var x = -off; x < g.W + sp; x += sp) c.fillRect(x, o.dy || (o.y + 22), o.dw || 34, o.dh || 4); }
    if (o.tiles) { var t = o.tiles, off2 = (g.scroll * (o.speed || 1)) % 56; c.strokeStyle = t; c.lineWidth = 2; for (var x2 = -off2; x2 < g.W + 56; x2 += 56) { c.beginPath(); c.moveTo(x2, o.y + 5); c.lineTo(x2 - 14, g.H); c.stroke(); } }
  },
  grid: function (g, o) {
    var c = g.c; c.fillStyle = o.bg; c.fillRect(-20, o.y, g.W + 40, g.H - o.y + 20); c.strokeStyle = o.c; c.lineWidth = 1.5;
    var off = (g.scroll * .5) % 40;
    for (var i = 0; i < 9; i++) { var p = ((i * 40 + off) % 360) / 360, y = o.y + Math.pow(p, 1.8) * (g.H - o.y); c.globalAlpha = .25 + p * .6; c.beginPath(); c.moveTo(0, y); c.lineTo(g.W, y); c.stroke(); }
    c.globalAlpha = .45; var vx = g.W * .5, sp2 = 70, off2 = (g.scroll * 1.6) % sp2;
    for (var x = -g.W - off2; x < g.W * 2; x += sp2) { c.beginPath(); c.moveTo(vx + (x - vx) * .25, o.y); c.lineTo(x, g.H); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = o.edge; c.fillRect(-20, o.y - 2, g.W + 40, 3);
  },
  binary: function (g, o) {
    var c = g.c; if (!o._p) { var R = rng(5); o._p = []; for (var i = 0; i < o.n; i++) o._p.push([R() * 900, R() * 400, 20 + R() * 40, R() < .5 ? '1' : '0']); }
    c.font = 'bold 14px monospace'; c.fillStyle = o.c;
    var off = (g.scroll * o.speed) % 900;
    for (var k = -1; k <= Math.ceil(g.W / 900); k++) o._p.forEach(function (p, i) {
      var x = p[0] + k * 900 - off; if (x < -10 || x > g.W + 10) return;
      for (var j = 0; j < 5; j++) { var y = (p[1] + g.t * p[2] + j * 16) % (o.h + 80) - 40; c.globalAlpha = (.12 + j * .06) * (o.a || 1); c.fillText((i + j) % 3 ? p[3] : (p[3] === '1' ? '0' : '1'), x, y); }
    });
    c.globalAlpha = 1;
  },
  planets: function (g, o) {
    var c = g.c, tile = 1500, off = (g.scroll * o.speed) % tile;
    o.list.forEach(function (p) {
      for (var k = -1; k <= Math.ceil(g.W / tile); k++) {
        var x = p[0] + k * tile - off; if (x < -p[2] * 2 || x > g.W + p[2] * 2) continue;
        c.fillStyle = p[3]; c.beginPath(); c.arc(x, p[1], p[2], 0, TAU); c.fill();
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(x + p[2] * .35, p[1] + p[2] * .25, p[2] * .85, 0, TAU); c.fill();
        if (p[4]) { c.strokeStyle = p[4]; c.lineWidth = p[2] * .14; c.beginPath(); c.ellipse(x, p[1], p[2] * 1.7, p[2] * .4, -.3, 0, TAU); c.stroke(); }
      }
    });
  },
  pillars: function (g, o) {
    var c = g.c, sp = o.every || 520, off = (g.scroll * o.speed) % sp; c.fillStyle = o.c;
    for (var x = -off + 200; x < g.W + 80; x += sp) { c.fillRect(x, 0, o.w || 46, g.H); c.fillRect(x - 8, 0, (o.w || 46) + 16, 16); }
  }
};

/* ---------- game ---------- */
function Game(canvas, cfg, opt) {
  var self = this;
  this.cv = canvas; this.c = canvas.getContext('2d'); this.cfg = cfg; this.opt = opt;
  this.H = 300; this.t = 0; this.scroll = 0; this.speed = 0; this.alive = true; this.streak = 0;
  this.S = {}; for (var k in cfg.sprites) this.S[k] = new Sprite(cfg.sprites[k]);
  this.ents = []; this.shots = []; this.parts = []; this.texts = []; this.fxs = []; this.tasks = [];
  this.shake = 0; this.stopT = 0; this.flashA = 0; this.flashC = '#fff'; this.banner = null; this.emitT = 0;
  this.n = opt.n; this.need = [need(.4 * this.n), need(.7 * this.n), need(.9 * this.n)];
  this.hits = 0; this.bossHits = 0; this.boss = null; this.cur = null; this.pending = null; this.awaiting = false;
  this.player = { ox: 0, oy: 0, rot: 0, flash: 0, ghost: 0, sx: 1 };
  this.plan = this.makePlan();
  this.resize();
  this._rs = function () { self.resize(); }; addEventListener('resize', this._rs);
  this.last = performance.now();
  var loop = function (now) { if (!self.alive) return; self.frame(now); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
var P = Game.prototype;
P.resize = function () {
  var r = this.cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  if (!r.width || !r.height) return;
  this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
  this.k = r.height / this.H; this.W = r.width / this.k; this.dpr = dpr;
  this.px = clamp(this.W * .17, 80, 200);
  this.py = this.cfg.playerY;
  if (this.boss && this.boss.engaged) this.boss.x = this.bossX();
};
P.bossX = function () { return Math.max(this.px + 300, this.W - (this.cfg.bossRight || 130)); };
P.makePlan = function () {
  var a = [], R = rng((this.opt.seed || 1) * 97 + 13);
  for (var i = 0; i < this.n; i++) {
    if (this.opt.mode === 'boss') { a.push('boss'); continue; }
    var ob = i > 0 && R() < .42 && !(a[i - 1] === 'obstacle' && a[i - 2] === 'obstacle');
    a.push(ob ? 'obstacle' : 'enemy');
  }
  return a;
};
P.runSpeed = function () { return 250 * (this.opt.pace || 1) * (1 + .14 * Math.min(this.streak, 5)); };
P.destroy = function () { this.alive = false; removeEventListener('resize', this._rs); };

/* tasks */
P.tween = function (dur, fn, done, delay) { this.tasks.push({ t: -(delay || 0), dur: Math.max(dur, .0001), fn: fn, done: done }); };
P.wait = function (delay, fn) { this.tween(.0001, null, fn, delay); };
P.flush = function () {
  for (var guard = 0; guard < 60 && this.tasks.length; guard++) {
    var ts = this.tasks; this.tasks = [];
    ts.forEach(function (k) { if (k.fn) k.fn(1); if (k.done) k.done(); });
  }
  var self = this;
  this.shots.forEach(function (s) { if (s.cb) s.cb(); }); this.shots = [];
  this.ents = this.ents.filter(function (e) { return !e.dying && !e.dead && (e.kind === 'boss' || e.x > self.px - 60 || !e.passed); });
  this.player.ox = 0; this.player.oy = 0; this.player.rot = 0; this.player.ghost = 0;
};

/* ---------- public API ---------- */
P.question = function (i) {
  this.flush(); this.pending = null; this.i = i;
  var self = this;
  this.ents.forEach(function (e) {
    if (e.kind === 'boss' || e.dead) return;
    if (e.passed && e.x < self.px) return;               // already behind the player: let it scroll away
    if (e.x > -60 && e.x < self.W + 40) for (var k = 0; k < 8; k++) self.part(e.x + rnd(-25, 25), e.y - e.d.h * .5 + rnd(-20, 20), { vx: rnd(-50, 50), vy: rnd(-70, -10), life: .5, size: rnd(6, 12), col: 'rgba(210,210,220,.6)', shape: 'smoke' });
    e.dead = true;
  });
  if (this.opt.mode === 'boss') {
    if (!this.boss) this.spawnBoss(); else this.awaiting = true;
    this.cur = this.boss; return;
  }
  var kind = this.plan[i] || 'enemy', cfg = this.cfg, key;
  if (kind === 'obstacle') key = cfg.obstacles[(i * 7 + (this.opt.seed || 0)) % cfg.obstacles.length];
  else key = cfg.pickEnemy ? cfg.pickEnemy(this.opt.stage, i) : cfg.enemies[(i * 5 + (this.opt.seed || 0)) % cfg.enemies.length];
  var d = cfg.sprites[key];
  var e = { kind: kind, key: key, sp: this.S[key], d: d, x: this.W + 70, y: this.py + (d.dy || 0), s: 1, a: 1, ox: 0, oy: 0, rot: 0, flash: 0, bob: Math.random() * 6,
    engageX: this.px + (kind === 'obstacle' ? 175 : clamp(this.W * .45, 240, 430)) };
  this.ents.push(e); this.cur = e; this.awaiting = false; this.speed = Math.max(this.runSpeed(), (e.x - e.engageX) / 1.2);
};
P.resolve = function (ok, pts, streak) {
  this.streak = ok ? streak : 0; this.awaiting = false;
  if (!this.cur) return;
  if (!this.cur.engaged) { this.pending = [ok, pts]; this.speed = Math.max(this.speed, this.runSpeed() * 2.6); return; }
  this.act(ok, pts);
};
P.act = function (ok, pts) {
  var e = this.cur, self = this;
  if (ok) this.hits++;
  if (e.kind === 'obstacle') { if (ok) this.dodge(e, pts); else this.crash(e); }
  else if (e.kind === 'enemy') { if (ok) this.attack(e, pts, function () { self.kill(e); }); else this.enemyAtk(e, function () { self.flee(e); }); }
  else { if (ok) this.attack(e, pts, function () { self.bossHit(); }); else this.enemyAtk(e, null, true); }
};
P.finale = function (correct, n, stars, done) {
  var self = this, called = false;
  function fin() { if (!called) { called = true; done && done(); } }
  this.flush(); this.pending = null; this.awaiting = false; this.cur = null;
  if (this.opt.mode === 'boss') { this.wait(.35, function () { self.outcome(stars, fin); }); return; }
  this.speed = this.runSpeed();
  this.wait(.5, function () {
    self.speed = 0; self.spawnBoss(true, function () {
      var k = 0, gap = clamp(1.6 / Math.max(1, correct), .07, .26);
      self.text(self.px, self.py - (self.cfg.fly ? 70 : 150), correct ? correct + ' HIT COMBO!' : 'NO POWER…', 26, correct ? '#ffd34d' : '#ff4d6d', 1.2);
      (function hit() {
        if (k >= correct) { self.wait(.35, function () { self.outcome(stars, fin); }); return; }
        k++; self.quickShot(self.boss, function () { self.bossHits = k; self.phaseCheck(k); });
        self.wait(gap, hit);
      })();
    });
  });
  setTimeout(fin, 9000);
};

/* ---------- encounters ---------- */
P.spawnBoss = function (finale, cb) {
  var self = this, key = this.cfg.boss(this.opt.stage), d = this.cfg.sprites[key];
  var b = { kind: 'boss', key: key, sp: this.S[key], d: d, x: this.W + 220, y: this.py + (d.dy || 0), s: 1, a: 1, ox: 0, oy: 0, rot: 0, flash: 0, bob: 0, engaged: false, rage: 0 };
  this.boss = b; this.ents.push(b); this.bossHits = 0;
  this.setBanner((this.cfg.bossName(this.opt.stage) || 'BOSS') + '!', '#ff4d6d');
  var x0 = b.x, x1 = this.bossX();
  this.tween(1.3, function (t) { b.x = lerp(x0, x1, easeOut(t)); }, function () {
    b.engaged = true; self.shake = 10; self.roar(b);
    if (!finale) { self.awaiting = true; if (self.pending) { var p = self.pending; self.pending = null; self.act(p[0], p[1]); } }
    if (cb) self.wait(.5, cb);
  });
};
P.roar = function (b) { for (var i = 0; i < 3; i++) this.fx({ type: 'ring', x: b.x, y: b.y - b.d.h * .5, r0: 20, r1: 160 + i * 40, dur: .7, delay: i * .12, col: 'rgba(255,255,255,.5)', w: 4 }); };
P.dodge = function (e, pts) {
  var self = this, p = this.player, mv = this.cfg.dodge || 'jump', dur = .8, dist = e.x - (this.px - 150);
  this.speed = dist / dur; e.passed = true;
  this.text(this.px, this.py - (this.cfg.fly ? 80 : 150), pick(this.cfg.dodgeWords || ['NICE!', 'CLEAN!', 'SMOOTH!']), 22, '#fff', .9);
  this.tween(dur, function (t) {
    var a = Math.sin(t * Math.PI);
    if (mv === 'jump') { p.oy = -a * 105; p.rot = (t - .5) * .35; }
    else if (mv === 'roll') { p.oy = -a * 85; p.rot = t * TAU; }
    else if (mv === 'phase') { p.ghost = a; p.oy = -a * 30; if (Math.random() < .5) self.part(self.px + rnd(-30, 30), self.py - rnd(10, 90), { vx: -80, vy: 0, life: .4, size: 4, col: self.cfg.aura, shape: 'r' }); }
  }, function () { p.oy = 0; p.rot = 0; p.ghost = 0; self.speed = 0; self.text(self.px + 40, self.py - (self.cfg.fly ? 60 : 120), '+' + pts, 20, '#ffd34d', 1); self.sparkle(self.px, self.py - 60, 12); });
};
P.crash = function (e) {
  var self = this, dur = .38, dist = e.x - (this.px + (e.d.hitDx || 45));
  this.speed = dist / dur;
  this.wait(dur, function () {
    self.speed = 0; e.dead = true; e.passed = true;
    self.debris(e.x, e.y - e.d.h * .4, e.d.debris || '#888', 22); self.hurt();
    self.text(self.px, self.py - (self.cfg.fly ? 70 : 140), 'CRASH!  −1 ❤', 22, '#ff4d6d', 1.1);
  });
};
P.hurt = function () {
  var p = this.player, self = this;
  p.flash = 1; this.shake = 14; this.stopT = .07; this.flashA = .35; this.flashC = '#ff2b2b'; this.snd('boom');
  this.tween(.45, function (t) { p.ox = -38 * Math.sin(t * Math.PI) * (1 - t * .3); p.rot = -.18 * Math.sin(t * Math.PI); }, function () { p.ox = 0; p.rot = 0; });
  for (var i = 0; i < 10; i++) this.part(this.px + rnd(-20, 20), this.py - rnd(20, 90), { vx: rnd(-160, 40), vy: rnd(-200, -40), g: 500, life: .6, size: rnd(2, 5), col: '#ff4d6d', shape: 'c' });
  void self;
};
P.muzzle = function () { var m = this.cfg.muzzle || [50, -50]; return [this.px + this.player.ox + m[0], this.py + this.player.oy + m[1]]; };
P.target = function (e) { return [e.x + e.ox, e.y + e.oy - e.d.h * ((e.d.ay == null ? 1 : e.d.ay) - .5) + (e.d.hy || 0)]; };
P.attack = function (e, pts, onHit) {
  var self = this, power = 1 + clamp((pts - 100) / 100, 0, 1), count = pts >= 180 ? 3 : pts >= 140 ? 2 : 1, style = this.cfg.attack, done = 0;
  var tg = this.target(e);
  function landed(j) {
    var big = j === count - 1;
    e.flash = 1; self.stopT = .05; self.shake = Math.max(self.shake, 4 + 3 * power); self.snd('hit');
    self.boom(tg[0] + rnd(-14, 14), tg[1] + rnd(-14, 14), power * (big ? 1.2 : .8));
    if (big) {
      self.text(tg[0], tg[1] - 40, '−' + pts, 22 + 10 * (power - 1), '#ffd34d', 1.1);
      if (count > 1) self.text(tg[0], tg[1] - 70, count + 'x COMBO!', 16, '#fff', 1);
      onHit && onHit();
    }
  }
  if (style === 'slash') {
    var p = this.player, reach = Math.max(0, e.x - this.px - 70);
    this.tween(.18, function (t) { p.ox = reach * easeOut(t); p.rot = .1 * t; }, function () {
      for (var j = 0; j < count; j++) (function (j) {
        self.wait(j * .14, function () {
          self.fx({ type: 'slash', x: e.x - 10, y: tg[1], r: 55 + 10 * power, a0: j % 2 ? 2.2 : -1.0, a1: j % 2 ? -.6 : 1.6, dur: .16, col: self.cfg.slashCol || '#fff', w: 7 + 3 * power });
          landed(j);
        });
      })(j);
      self.wait(count * .14 + .1, function () { self.tween(.22, function (t) { p.ox = reach * (1 - easeOut(t)); p.rot = .1 * (1 - t); }, function () { p.ox = 0; p.rot = 0; }); });
    });
    return;
  }
  for (var j = 0; j < count; j++) (function (j) {
    self.wait(j * .16, function () {
      var m = self.muzzle();
      if (style === 'cannon') {
        for (var s = 0; s < 6; s++) self.part(m[0], m[1], { vx: rnd(20, 120), vy: rnd(-60, 20), life: .6, size: rnd(5, 10), col: 'rgba(230,230,230,.8)', shape: 'smoke' });
        self.shot({ x0: m[0], y0: m[1], x1: tg[0], y1: tg[1], dur: .45, arc: 70, r: 6 + 2 * power, col: self.cfg.shotCol || '#222', trail: 'smoke', cb: function () { landed(j); } });
      } else if (style === 'throw') {
        self.shot({ x0: m[0], y0: m[1], x1: tg[0], y1: tg[1], dur: .5, arc: 90, r: 9 + 2 * power, col: self.cfg.shotCol || '#ffd34d', spin: true, trail: 'spark', cb: function () { landed(j); } });
      } else {
        var zig = style === 'zap';
        self.fx({ type: 'beam', x0: m[0], y0: m[1], x1: tg[0], y1: tg[1] + rnd(-10, 10), w: (zig ? 4 : 5) * power, col: self.cfg.beamCol || '#4cf0ff', dur: .18, zig: zig });
        self.wait(.06, function () { landed(j); });
      }
    });
  })(j);
};
P.quickShot = function (e, cb) {
  var self = this, tg = this.target(e), m = this.muzzle(), style = this.cfg.attack;
  function land() { e.flash = 1; self.shake = Math.max(self.shake, 5); self.snd('hit'); self.boom(tg[0] + rnd(-30, 30), tg[1] + rnd(-30, 30), .7); self.text(tg[0] + rnd(-40, 40), tg[1] - 30 + rnd(-20, 20), '−' + (100 + Math.round(Math.random() * 80)), 16, '#ffd34d', .7); cb && cb(); }
  if (style === 'slash') { this.fx({ type: 'slash', x: e.x - 10, y: tg[1] + rnd(-30, 30), r: 70, a0: Math.random() < .5 ? -1 : 2.2, a1: Math.random() < .5 ? 1.6 : -.6, dur: .12, col: this.cfg.slashCol || '#fff', w: 8 }); land(); }
  else if (style === 'cannon' || style === 'throw') this.shot({ x0: m[0], y0: m[1], x1: tg[0] + rnd(-20, 20), y1: tg[1] + rnd(-20, 20), dur: .22, arc: 30, r: 7, col: this.cfg.shotCol || '#222', spin: style === 'throw', cb: land });
  else { this.fx({ type: 'beam', x0: m[0], y0: m[1], x1: tg[0] + rnd(-20, 20), y1: tg[1] + rnd(-25, 25), w: 4, col: this.cfg.beamCol || '#4cf0ff', dur: .12, zig: style === 'zap' }); land(); }
};
P.kill = function (e) {
  var self = this, how = e.d.death || this.cfg.death || 'poof', tg = this.target(e);
  e.dying = true; this.coins(tg[0], tg[1], 7);
  if (how === 'sink') { this.tween(1.1, function (t) { e.rot = -.6 * t; e.oy = 70 * t; e.a = 1 - t; if (Math.random() < .3) self.part(e.x + rnd(-40, 40), self.py, { vx: rnd(-40, 40), vy: rnd(-160, -60), g: 400, life: .5, size: rnd(2, 4), col: '#e8f7ff', shape: 'c' }); }, function () { e.dead = true; }); }
  else if (how === 'explode') { this.boom(tg[0], tg[1], 1.8); this.fx({ type: 'ring', x: tg[0], y: tg[1], r0: 10, r1: 120, dur: .45, col: this.cfg.aura || '#fff', w: 5 }); this.debris(tg[0], tg[1], e.d.debris || '#999', 26); e.dead = true; }
  else if (how === 'tumble') { this.tween(.9, function (t) { e.ox = 260 * t; e.oy = -160 * t + 260 * t * t; e.rot = 7 * t; e.a = 1 - t * t; }, function () { e.dead = true; }); }
  else { for (var i = 0; i < 16; i++) this.part(tg[0] + rnd(-30, 30), tg[1] + rnd(-30, 30), { vx: rnd(-60, 60), vy: rnd(-90, -10), life: .8, size: rnd(8, 16), col: 'rgba(200,200,210,.7)', shape: 'smoke' }); this.tween(.45, function (t) { e.a = 1 - t; e.sy = 1 - .5 * t; }, function () { e.dead = true; }); }
};
P.flee = function (e) {
  var self = this; e.dying = true;
  this.text(e.x, e.y - e.d.h, 'ESCAPED', 14, '#ddd', .8);
  this.tween(.7, function (t) { e.ox = 340 * t * t; e.a = 1 - t; }, function () { e.dead = true; void self; });
};
P.enemyAtk = function (e, after, isBoss) {
  var self = this, style = e.d.atk || (isBoss ? this.cfg.bossAtk : this.cfg.enemyAtk) || 'lunge', tg = this.target(e);
  var me = [this.px + 10, this.py - (this.cfg.fly ? 0 : 55)];
  function hit() { self.hurt(); self.text(self.px, self.py - (self.cfg.fly ? 70 : 140), '−1 ❤', 24, '#ff4d6d', 1); if (after) self.wait(.35, after); }
  if (style === 'cannon') {
    this.shot({ x0: tg[0] - 40, y0: tg[1], x1: me[0], y1: me[1], dur: .5, arc: 70, r: 7, col: e.d.shotCol || '#222', trail: 'smoke', cb: function () { self.boom(me[0], me[1], 1); hit(); } });
  } else if (style === 'beam') {
    this.fx({ type: 'beam', x0: tg[0] - 20, y0: tg[1], x1: me[0], y1: me[1], w: 2, col: 'rgba(255,255,255,.5)', dur: .3 });
    this.wait(.3, function () { self.fx({ type: 'beam', x0: tg[0] - 20, y0: tg[1], x1: me[0], y1: me[1], w: isBoss ? 16 : 8, col: e.d.beamCol || self.cfg.enemyBeam || '#ff2bd6', dur: .3 }); self.boom(me[0], me[1], 1); hit(); });
  } else if (style === 'fire') {
    this.tween(.65, function (t) { for (var k = 0; k < 3; k++) self.part(tg[0] - e.d.w * .3, tg[1] + 10, { vx: rnd(-520, -380), vy: rnd(-60, 60), life: .55, size: rnd(6, 14), col: Math.random() < .5 ? '#ff8c1a' : '#ffd34d', shape: 'c', grow: 2 }); }, null);
    this.wait(.4, hit);
  } else if (style === 'swarm') {
    for (var i = 0; i < 16; i++) (function (i) { self.wait(i * .025, function () { self.shot({ x0: tg[0] + rnd(-20, 20), y0: tg[1] + rnd(-20, 20), x1: me[0] + rnd(-15, 15), y1: me[1] + rnd(-25, 25), dur: .45, arc: rnd(-60, 60), r: 4, col: e.d.swarmCol || self.cfg.enemyBeam || '#ff2bd6', cb: i === 15 ? hit : null }); }); })(i);
  } else {
    var reach = (e.x - this.px) - 80;
    this.tween(.42, function (t) { e.ox = -reach * Math.sin(t * Math.PI); if (e.d.fly) e.oy = 40 * Math.sin(t * Math.PI); }, function () { e.ox = 0; e.oy = 0; });
    this.wait(.21, function () { self.fx({ type: 'slash', x: self.px + 20, y: self.py - 60, r: 45, a0: -2.4, a1: -.6, dur: .15, col: '#ff4d6d', w: 6 }); hit(); });
  }
};
P.bossHit = function () { this.bossHits = this.hits; this.phaseCheck(this.hits); this.boss.flash = 1; };
P.phaseCheck = function (h) {
  var st = this.need.filter(function (x) { return h >= x; }).length, b = this.boss;
  if (!b) return;
  if (st > (b.rage || 0)) {
    b.rage = st; this.shake = 16; this.stopT = .1; this.flashA = .4; this.flashC = '#fff'; this.snd('boom');
    var tg = this.target(b); this.boom(tg[0], tg[1], 2.2); this.debris(tg[0], tg[1], b.d.debris || '#999', 20);
    this.setBanner(Array(st + 1).join('★') + (st >= 3 ? '  FINAL PHASE BROKEN!' : '  PHASE BROKEN!'), '#ffd34d');
  }
};
P.outcome = function (stars, done) {
  var self = this, b = this.boss;
  if (!b) { done(); return; }
  var tg = this.target(b);
  if (stars >= 3) {
    this.setBanner('PERFECT VICTORY! ★★★', '#ffd34d', 2.2);
    for (var i = 0; i < 6; i++) (function (i) { self.wait(i * .15, function () { self.boom(tg[0] + rnd(-60, 60), tg[1] + rnd(-60, 60), 1.8); self.shake = 12; }); })(i);
    this.wait(.9, function () { self.debris(tg[0], tg[1], b.d.debris || '#999', 40); self.coins(tg[0], tg[1], 20); b.dead = true; });
    this.wait(2, done);
  } else if (stars >= 1) {
    this.setBanner('VICTORY! ' + Array(stars + 1).join('★') + ' — boss fled', '#ffd34d', 2.2);
    this.boom(tg[0], tg[1], 1.4); b.dying = true;
    this.tween(1, function (t) { b.ox = 360 * t * t; b.oy = b.d.fly ? -80 * t : 0; b.a = 1 - t; }, function () { b.dead = true; });
    this.wait(2, done);
  } else {
    this.setBanner('DEFEATED… try again!', '#ff4d6d', 2.2);
    this.enemyAtk(b, null, true);
    this.wait(2, done);
  }
};
P.snd = function (k) { if (this.opt.sfx) try { this.opt.sfx(k); } catch (e) { } };
P.overtime = function () {
  var e = this.cur; this.awaiting = true; this.setBanner('TIME UP!', '#ff4d6d', 1.1);
  if (!e || e.dying || e.dead || e.kind === 'obstacle' || !e.engaged) { this.hurt(); this.text(this.px, this.py - (this.cfg.fly ? 70 : 140), '\u22121 \u2764', 24, '#ff4d6d', 1); return; }
  this.enemyAtk(e, null, e.kind === 'boss');
};
P.setBanner = function (text, col, dur) { this.banner = { text: text, col: col, t: 0, dur: dur || 1.5 }; };

/* ---------- effects ---------- */
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
P.part = function (x, y, o) { if (REDUCED && this.parts.length > 40) return; o.x = x; o.y = y; o.t = 0; o.vx = o.vx || 0; o.vy = o.vy || 0; o.rot = Math.random() * TAU; this.parts.push(o); };
P.text = function (x, y, txt, size, col, dur) { this.texts.push({ x: x, y: y, txt: txt, size: size, col: col, t: 0, dur: dur || 1 }); };
P.fx = function (o) { o.t = -(o.delay || 0); this.fxs.push(o); };
P.shot = function (o) { o.t = 0; this.shots.push(o); };
P.boom = function (x, y, p) {
  p = p || 1; var cols = this.cfg.boomCols || ['#fff3b0', '#ffb703', '#fb5607', '#ffffff'];
  for (var i = 0; i < 14 * p; i++) { var a = Math.random() * TAU, v = rnd(80, 300) * p; this.part(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.25, .5), size: rnd(2, 5) * p, col: pick(cols), shape: 'spark', drag: 3 }); }
  for (i = 0; i < 5 * p; i++) this.part(x + rnd(-10, 10), y + rnd(-10, 10), { vx: rnd(-40, 40), vy: rnd(-60, 0), life: rnd(.4, .8), size: rnd(8, 16) * p, col: 'rgba(120,120,130,.55)', shape: 'smoke' });
  this.fx({ type: 'ring', x: x, y: y, r0: 4, r1: 40 * p, dur: .25, col: 'rgba(255,255,255,.9)', w: 4 });
};
P.debris = function (x, y, col, n) { for (var i = 0; i < n; i++) this.part(x, y, { vx: rnd(-260, 260), vy: rnd(-320, -60), g: 700, life: rnd(.6, 1.1), size: rnd(3, 8), col: col, shape: 'r', vr: rnd(-10, 10) }); };
P.coins = function (x, y, n) { for (var i = 0; i < n; i++) this.part(x, y, { vx: rnd(-160, 160), vy: rnd(-380, -180), g: 650, life: 1.1, size: 6, col: '#ffc61a', shape: 'coin' }); };
P.sparkle = function (x, y, n) { for (var i = 0; i < n; i++) this.part(x + rnd(-40, 40), y + rnd(-40, 40), { vx: 0, vy: rnd(-60, -20), life: .7, size: rnd(2, 4), col: this.cfg.aura || '#fff', shape: 'star' }); };

/* ---------- loop ---------- */
P.frame = function (now) {
  var dt = Math.min(.05, (now - this.last) / 1000); this.last = now;
  if (!this.W) { this.resize(); if (!this.W) return; }
  if (this.stopT > 0) { this.stopT -= dt; this.draw(); return; }
  this.update(dt); this.draw();
};
P.update = function (dt) {
  var self = this; this.t += dt;
  var ts = this.tasks.slice();
  ts.forEach(function (k) {
    k.t += dt; if (k.t < 0) return;
    var p = Math.min(1, k.t / k.dur); if (k.fn) k.fn(p);
    if (p >= 1) { var i = self.tasks.indexOf(k); if (i >= 0) self.tasks.splice(i, 1); if (k.done) k.done(); }
  });
  var mv = this.speed * dt; this.scroll += mv;
  this.ents.forEach(function (e) {
    if (e.kind !== 'boss' || !e.engaged) { if (!(e.kind === 'boss' && !e.engaged)) e.x -= mv; }
    if (e.flash > 0) e.flash = Math.max(0, e.flash - dt * 4);
  });
  var c = this.cur;
  if (c && c.kind !== 'boss' && !c.engaged && !c.passed && c.x <= c.engageX) {
    c.x = c.engageX; c.engaged = true; this.speed = 0;
    if (this.pending) { var p = this.pending; this.pending = null; this.act(p[0], p[1]); } else this.awaiting = true;
  }
  this.ents = this.ents.filter(function (e) { return !e.dead && e.x > -260; });
  this.shots = this.shots.filter(function (s) {
    s.t += dt; var p = Math.min(1, s.t / s.dur);
    s.x = lerp(s.x0, s.x1, p); s.y = lerp(s.y0, s.y1, p) - Math.sin(p * Math.PI) * (s.arc || 0);
    if (s.trail === 'smoke' && Math.random() < .5) self.part(s.x, s.y, { vx: 0, vy: -10, life: .35, size: 4, col: 'rgba(220,220,220,.6)', shape: 'smoke' });
    if (s.trail === 'spark' && Math.random() < .7) self.part(s.x, s.y, { vx: rnd(-30, 30), vy: rnd(-30, 30), life: .3, size: 2, col: self.cfg.aura || '#fff', shape: 'star' });
    if (p >= 1) { if (s.cb) s.cb(); return false; } return true;
  });
  this.parts = this.parts.filter(function (q) {
    q.t += dt; if (q.t >= q.life) return false;
    if (q.drag) { q.vx *= 1 - q.drag * dt; q.vy *= 1 - q.drag * dt; }
    q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += (q.vr || 0) * dt; return true;
  });
  this.texts = this.texts.filter(function (x) { x.t += dt; x.y -= 30 * dt; return x.t < x.dur; });
  this.fxs = this.fxs.filter(function (f) { f.t += dt; return f.t < f.dur; });
  if (this.banner) { this.banner.t += dt; if (this.banner.t > this.banner.dur) this.banner = null; }
  this.shake = Math.max(0, this.shake - dt * 40); this.flashA = Math.max(0, this.flashA - dt * 1.6);
  var pl = this.player; if (pl.flash > 0) pl.flash = Math.max(0, pl.flash - dt * 2.5);
  // ambient emitters
  this.emitT -= dt;
  if (this.emitT <= 0) {
    this.emitT = .05;
    var ex = this.px + pl.ox, ey = this.py + pl.oy, cf = this.cfg;
    if (cf.trail === 'flame') { this.part(ex + (cf.flameX || -62), ey + (cf.flameY || 0) + rnd(-4, 4), { vx: rnd(-260, -160) - this.speed * .3, vy: rnd(-20, 20), life: .35, size: rnd(4, 8), col: pick(['#ffb703', '#fb8500', '#ffd60a']), shape: 'c', grow: -1 }); }
    else if (cf.trail === 'wake' && this.speed > 0) { this.part(ex - 50, this.py - 4, { vx: -this.speed * .6, vy: rnd(-40, -10), g: 200, life: .5, size: rnd(2, 4), col: '#ffffff', shape: 'c' }); }
    else if (cf.trail === 'dust' && this.speed > 0 && pl.oy > -5) { this.part(ex - 20, this.py - 2, { vx: -this.speed * .4, vy: rnd(-50, -10), life: .4, size: rnd(4, 8), col: cf.dustCol || 'rgba(200,200,200,.5)', shape: 'smoke' }); }
    if (this.streak >= 3 && this.speed > 0) this.part(this.W + 10, rnd(20, this.H - 40), { vx: -this.speed * 3, vy: 0, life: .5, size: 2, col: 'rgba(255,255,255,.6)', shape: 'line' });
  }
};
P.draw = function () {
  var c = this.c, g = this, cf = this.cfg, self = this;
  c.setTransform(this.k * this.dpr, 0, 0, this.k * this.dpr, 0, 0);
  c.save();
  if (this.shake > 0 && !REDUCED) c.translate(rnd(-1, 1) * this.shake * .6, rnd(-1, 1) * this.shake * .6);
  cf.bg.forEach(function (o) { L[o.t](g, o); });
  // entities (back to front by x)
  var t = this.t;
  this.ents.forEach(function (e) {
    if (!e.sp) return;
    var bob = e.d.float ? Math.sin(t * 2.4 + e.bob) * 4 : (e.d.fly ? Math.sin(t * 3 + e.bob) * 7 : 0);
    var rage = e.kind === 'boss' ? (e.rage || 0) : 0;
    e.sp.draw(c, e.x + e.ox, e.y + e.oy + bob, { s: e.s, rot: e.rot + (e.d.float ? Math.sin(t * 1.7 + e.bob) * .05 : 0), a: e.a, flip: e.d.flip, sy: e.sy,
      tint: e.flash > 0 ? '#ffffff' : '#ff2020', tintA: e.flash > 0 ? e.flash * .85 : rage * .12 });
  });
  // player
  var pl = this.player, ps = this.S.player, run = cf.trail === 'dust' && this.speed > 0 && pl.oy > -5;
  var pbob = cf.fly ? Math.sin(t * 2.6) * 6 : cf.trail === 'wake' ? Math.sin(t * 2.2) * 3 : (run ? -Math.abs(Math.sin(t * 14)) * 7 : Math.sin(t * 3) * 1.5);
  var prot = pl.rot + (cf.trail === 'wake' ? Math.sin(t * 1.6) * .05 : run ? Math.sin(t * 14) * .05 : 0);
  if (this.streak >= 3) { var ax = this.px + pl.ox, ay = this.py + pl.oy + pbob - (cf.fly ? 0 : ps.d.h * .45), rg = c.createRadialGradient(ax, ay, 0, ax, ay, 90); rg.addColorStop(0, (cf.auraRGBA || 'rgba(255,211,77,') + (.35 + .15 * Math.sin(t * 8)) + ')'); rg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = rg; c.fillRect(ax - 90, ay - 90, 180, 180); }
  ps.draw(c, this.px + pl.ox, this.py + pl.oy + pbob, { rot: prot, a: 1 - pl.ghost * .6, tint: '#ff2020', tintA: pl.flash * .7 });
  if (pl.ghost > .1) ps.draw(c, this.px + pl.ox - 26, this.py + pl.oy + pbob, { rot: prot, a: pl.ghost * .35, tint: cf.aura, tintA: 1 });
  // shots
  this.shots.forEach(function (s) {
    c.save(); c.translate(s.x, s.y); if (s.spin) c.rotate(t * 14);
    if (s.spin) { c.fillStyle = s.col; star(c, 0, 0, s.r, s.r * .45); c.fill(); }
    else { c.fillStyle = s.col; c.beginPath(); c.arc(0, 0, s.r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(-s.r * .3, -s.r * .3, s.r * .35, 0, TAU); c.fill(); }
    c.restore();
  });
  // fx
  this.fxs.forEach(function (f) {
    if (f.t < 0) return; var p = f.t / f.dur;
    c.save(); c.globalAlpha = 1 - p; c.strokeStyle = f.col; c.lineCap = 'round';
    if (f.type === 'ring') { c.lineWidth = f.w * (1 - p) + 1; c.beginPath(); c.arc(f.x, f.y, lerp(f.r0, f.r1, easeOut(p)), 0, TAU); c.stroke(); }
    else if (f.type === 'slash') { c.lineWidth = f.w * (1 - p * .5); c.shadowColor = f.col; c.shadowBlur = 12; c.beginPath(); var a1 = lerp(f.a0, f.a1, Math.min(1, p * 2)); c.arc(f.x, f.y, f.r, Math.min(f.a0, a1), Math.max(f.a0, a1)); c.stroke(); }
    else if (f.type === 'beam') {
      c.globalAlpha = 1 - p * .7; c.shadowColor = f.col; c.shadowBlur = 16; c.lineWidth = f.w; c.beginPath(); c.moveTo(f.x0, f.y0);
      if (f.zig) { var n = 7; for (var i = 1; i < n; i++) c.lineTo(lerp(f.x0, f.x1, i / n) + rnd(-6, 6), lerp(f.y0, f.y1, i / n) + rnd(-16, 16)); }
      c.lineTo(f.x1, f.y1); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = Math.max(1, f.w * .35); c.stroke();
    }
    c.restore();
  });
  // particles
  this.parts.forEach(function (q) {
    var p = q.t / q.life, s = q.size * (q.shape === 'smoke' ? 1 + p * 1.5 : q.grow ? Math.max(.1, 1 + q.grow * p) : 1);
    c.globalAlpha = q.shape === 'coin' ? 1 - p * p : 1 - p; c.fillStyle = q.col;
    if (q.shape === 'r') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillRect(-s / 2, -s / 2, s, s * .7); c.restore(); }
    else if (q.shape === 'spark' || q.shape === 'line') { c.strokeStyle = q.col; c.lineWidth = q.shape === 'line' ? 1.5 : s * .6; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .04, q.y - q.vy * .04); c.stroke(); }
    else if (q.shape === 'coin') { c.save(); c.translate(q.x, q.y); c.scale(Math.abs(Math.cos(q.t * 9)) + .15, 1); c.beginPath(); c.arc(0, 0, s, 0, TAU); c.fill(); c.fillStyle = '#fff2a8'; c.fillRect(-1.5, -s * .5, 3, s); c.restore(); }
    else if (q.shape === 'star') { star(c, q.x, q.y, s * 1.6, s * .6); c.fill(); }
    else { c.beginPath(); c.arc(q.x, q.y, s, 0, TAU); c.fill(); }
  });
  c.globalAlpha = 1;
  (cf.fg || []).forEach(function (o) { L[o.t](g, o); });
  // floating texts
  this.texts.forEach(function (x) {
    var p = x.t / x.dur, sc = p < .15 ? .6 + p / .15 * .6 : 1.2 - Math.min(.2, (p - .15)); c.save(); c.globalAlpha = p > .7 ? (1 - p) / .3 : 1;
    c.translate(x.x, x.y); c.scale(sc, sc); c.font = '900 ' + x.size + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center';
    c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.65)'; c.strokeText(x.txt, 0, 0); c.fillStyle = x.col; c.fillText(x.txt, 0, 0); c.restore();
  });
  c.restore();
  // HUD inside arena: power / boss bar, prompt bubble, banner, flash
  this.drawBar(); this.drawBubble();
  if (this.banner) {
    var b = this.banner, p = b.t / b.dur, s = p < .12 ? .5 + p / .12 * .5 : 1; c.save(); c.globalAlpha = p > .8 ? (1 - p) / .2 : 1;
    c.translate(this.W / 2, this.H * .42); c.scale(s, s); c.font = '900 ' + Math.min(34, this.W / 18) + 'px Nunito, system-ui, sans-serif'; c.textAlign = 'center';
    c.lineWidth = 7; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(b.text, 0, 0); c.fillStyle = b.col; c.fillText(b.text, 0, 0); c.restore();
  }
  if (this.flashA > 0) { c.globalAlpha = this.flashA; c.fillStyle = this.flashC; c.fillRect(0, 0, this.W, this.H); c.globalAlpha = 1; }
  void self;
};
P.drawBar = function () {
  var c = this.c, bossBar = !!this.boss && this.ents.indexOf(this.boss) >= 0, h = bossBar ? this.bossHits : this.hits, full = this.need[2];
  var w = Math.min(280, this.W * .42), x = this.W - w - 14, y = 12;
  c.save(); c.fillStyle = 'rgba(0,0,0,.55)'; roundRect(c, x - 8, y - 4, w + 16, 34, 10); c.fill();
  c.font = '900 11px Nunito, system-ui, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'left';
  c.fillText(bossBar ? (this.cfg.bossName(this.opt.stage) || 'BOSS') : '⚡ POWER — charges the boss combo', x, y + 9);
  var fr = clamp(h / full, 0, 1), by = y + 14;
  c.fillStyle = 'rgba(255,255,255,.18)'; roundRect(c, x, by, w, 10, 5); c.fill();
  c.fillStyle = bossBar ? '#ff3b5c' : (this.cfg.powerCol || '#ffd34d');
  if (bossBar) { roundRect(c, x + w * fr, by, w * (1 - fr), 10, 5); } else roundRect(c, x, by, Math.max(0.01, w * fr), 10, 5);
  c.fill();
  var self = this;
  this.need.forEach(function (n, i) {
    var tx = x + w * (n / full), lit = h >= n; c.font = '900 14px system-ui, sans-serif'; c.textAlign = 'center';
    c.fillStyle = lit ? '#ffd34d' : 'rgba(255,255,255,.45)'; c.fillText('★', Math.min(tx, x + w - 4), by + 23 > y + 30 ? by + 9 : by + 9);
    void i; void self;
  });
  c.restore();
};
P.drawBubble = function () {
  if (!this.awaiting || !this.cur || this.cur.dying) return;
  var e = this.cur, c = this.c, verb = (this.cfg.verbs || {})[e.kind] || 'Answer to act!', tg = this.target(e);
  var y = Math.max(66, tg[1] - (e.d.h * .55) - 18), x = clamp(e.x, 90, this.W - 90), pulse = 1 + Math.sin(this.t * 6) * .04;
  c.save(); c.translate(x, y); c.scale(pulse, pulse); c.font = '900 13px Nunito, system-ui, sans-serif'; c.textAlign = 'center';
  var w = c.measureText(verb).width + 20; c.fillStyle = 'rgba(255,255,255,.95)'; roundRect(c, -w / 2, -14, w, 26, 13); c.fill();
  c.beginPath(); c.moveTo(-6, 12); c.lineTo(6, 12); c.lineTo(0, 20); c.fill(); c.fillStyle = '#1b1f3b'; c.fillText(verb, 0, 4); c.restore();
};
function roundRect(c, x, y, w, h, r) { r = Math.min(r, h / 2, w / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function star(c, x, y, r1, r2) { c.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }

Game.svg = function (vb, inner) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + inner + '</svg>'; };
return Game;
})();
