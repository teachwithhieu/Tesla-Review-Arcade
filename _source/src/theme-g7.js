window.THEME = (function () {
function rnd(seed) { return function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }
function stars(w, h, n, seed, cls) {
  var r = rnd(seed), s = '';
  for (var i = 0; i < n; i++) s += '<circle class="' + (cls || '') + '" cx="' + (r() * w).toFixed(1) + '" cy="' + (r() * h).toFixed(1) + '" r="' + (r() * 1.6 + .4).toFixed(2) + '" fill="#fff" style="animation-delay:' + (r() * 3).toFixed(2) + 's" opacity="' + (r() * .6 + .4).toFixed(2) + '"/>';
  return s;
}
function rocket(s, flameId) {
  return '<g transform="scale(' + s + ')">' +
    '<g class="g7-flame" id="' + (flameId || '') + '"><path d="M-14 46 Q0 96 14 46 Z" fill="#ff8a00"/><path d="M-8 46 Q0 78 8 46 Z" fill="#ffe14d"/></g>' +
    '<path d="M0 -60 Q26 -30 22 30 L-22 30 Q-26 -30 0 -60Z" fill="#f1f3ff" stroke="#9aa4d6" stroke-width="3"/>' +
    '<path d="M0 -60 Q14 -44 18 -26 L-18 -26 Q-14 -44 0 -60Z" fill="#ff4d6d"/>' +
    '<circle cx="0" cy="-6" r="11" fill="#4cc9f0" stroke="#3a56b0" stroke-width="4"/><circle cx="-3" cy="-9" r="3" fill="#fff" opacity=".8"/>' +
    '<path d="M-22 14 L-40 44 L-20 38Z" fill="#7c4dff"/><path d="M22 14 L40 44 L20 38Z" fill="#7c4dff"/>' +
    '<rect x="-16" y="30" width="32" height="14" rx="3" fill="#6b7280"/></g>';
}
function planet(r, c1, c2, ring) {
  return '<g><circle r="' + r + '" fill="' + c1 + '"/><path d="M' + (-r) + ' 0 A' + r + ' ' + r + ' 0 0 0 ' + r + ' 0 Q0 ' + (r * .35) + ' ' + (-r) + ' 0Z" fill="' + c2 + '" opacity=".55"/>' +
    '<circle cx="' + (-r * .35) + '" cy="' + (-r * .3) + '" r="' + (r * .16) + '" fill="#fff" opacity=".18"/><circle cx="' + (r * .3) + '" cy="' + (r * .25) + '" r="' + (r * .1) + '" fill="#000" opacity=".12"/>' +
    (ring ? '<ellipse rx="' + (r * 1.7) + '" ry="' + (r * .42) + '" fill="none" stroke="' + ring + '" stroke-width="' + (r * .16) + '" opacity=".9" transform="rotate(-18)"/>' : '') + '</g>';
}
var PC = [['#c9ccd6', '#8d93a5'], ['#e4572e', '#a8321a'], ['#8d6e63', '#5d4037'], ['#f4a261', '#c86b2a', '#ffd9a8'], ['#e9c46a', '#b08b2e', '#fff1c1'], ['#4361ee', '#2337a8'], ['#7209b7', '#3c096c', '#f72585'], ['#06d6a0', '#048a68']];
var css = '' +
  '.g7-tw{animation:g7tw 2.6s ease-in-out infinite}@keyframes g7tw{0%,100%{opacity:.25}50%{opacity:1}}' +
  '.g7-flame{animation:g7fl .12s ease-in-out infinite alternate;transform-origin:0 46px}@keyframes g7fl{from{transform:scaleY(.85)}to{transform:scaleY(1.12)}}' +
  '.g7-float{animation:g7float 4s ease-in-out infinite}@keyframes g7float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}' +
  '.g7-spin{animation:g7spin 60s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes g7spin{to{transform:rotate(360deg)}}' +
  '#g7rk{transition:transform 1s cubic-bezier(.4,1.3,.5,1)}' +
  '.g7-boost .g7-flame{animation:g7boost .5s}@keyframes g7boost{0%{transform:scaleY(1)}40%{transform:scaleY(2.2)}100%{transform:scaleY(1)}}' +
  '.g7-lines{opacity:0}.g7-boost .g7-lines{animation:g7lines .6s}@keyframes g7lines{0%{opacity:0;transform:translateX(40px)}30%{opacity:.8}100%{opacity:0;transform:translateX(-80px)}}' +
  '.g7-ast{opacity:0}.g7-hit .g7-ast{animation:g7ast .7s ease-in}@keyframes g7ast{0%{opacity:1;transform:translate(260px,-90px) rotate(0)}100%{opacity:1;transform:translate(0,0) rotate(220deg)}}' +
  '.g7-hit #g7rkin{animation:g7shake .5s .45s}@keyframes g7shake{0%,100%{transform:rotate(90deg)}20%{transform:rotate(70deg) translate(4px,0)}40%{transform:rotate(110deg)}60%{transform:rotate(80deg)}80%{transform:rotate(100deg)}}' +
  '.g7-boom{opacity:0}.g7-hit .g7-boom{animation:g7boom .5s .55s}@keyframes g7boom{0%{opacity:1;transform:scale(.2)}100%{opacity:0;transform:scale(1.6)}}';
var T = {
  id: 'g7', title: 'Galaxy Mission', tagline: 'Fuel your rocket with right answers and explore 7 planets of ICT & Technology!',
  startLabel: 'Launch Mission', mapTitle: '🚀 Star Chart', mapHint: 'Each planet = one round. Boss planets use the written questions.',
  currency: 'Stardust', currencyIcon: '✨', stageWord: 'Planet', comboWord: 'WARP COMBO', lives: 0,
  lifeline: { name: 'Scanner', icon: '📡' },
  stageNames: ['Moon Base', 'Mars Outpost', 'Asteroid Belt', 'Jupiter Storm', 'Saturn Rings', 'Neptune Deep', 'Black Hole'],
  bossIntro: 'BOSS PLANET! Built from the written questions. Choose the answer that would get full marks.',
  howto: 'Pick a planet on the star chart. Every correct answer is fuel that pushes your rocket forward.',
  confetti: ['#4cc9f0', '#f72585', '#ffd60a', '#7c4dff', '#ffffff'],
  sfx: { wave: 'sine' },
  mapPath: { color: '#8fb3ff', width: 3, dash: '1 10' },
  say: {
    good: ['Houston, that’s correct!', 'Full thrust!', 'Out of this world!', 'Mission success!', 'Stellar answer!'],
    bad: ['Asteroid hit! Read why.', 'Houston, we have a problem…', 'Off course — check the data.', 'Engines stalled!'],
    clear: ['Planet explored!', 'Mission accomplished!', 'Touchdown!'],
    fail: ['Mission aborted!', 'Back to base, cadet!']
  },
  hero: function () {
    return '<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<radialGradient id="g7neb" cx=".7" cy=".3" r=".8"><stop offset="0" stop-color="#5a189a"/><stop offset=".5" stop-color="#240046"/><stop offset="1" stop-color="#070b24"/></radialGradient>' +
      '<radialGradient id="g7neb2" cx=".2" cy=".8" r=".5"><stop offset="0" stop-color="#0077b6" stop-opacity=".7"/><stop offset="1" stop-color="#0077b6" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="1200" height="460" fill="url(#g7neb)"/><rect width="1200" height="460" fill="url(#g7neb2)"/>' + stars(1200, 460, 160, 7, 'g7-tw') +
      '<g transform="translate(960 150)"><g class="g7-spin">' + planet(90, '#f4a261', '#c86b2a', '#ffd9a8') + '</g></g>' +
      '<g transform="translate(200 120)">' + planet(36, '#4361ee', '#2337a8') + '</g>' +
      '<g transform="translate(1080 390)">' + planet(26, '#06d6a0', '#048a68') + '</g>' +
      '<g transform="translate(140 470)">' + planet(170, '#3a86ff', '#1b4fbf') + '<path d="M-120 -80 q40 -30 70 0 t60 20 q-30 40 -80 20z" fill="#38b000" opacity=".8"/></g>' +
      '<g class="g7-float"><g transform="translate(600 230) rotate(30)">' + rocket(1.7) + '</g></g>' +
      '<g class="g7-float" style="animation-delay:-2s"><g transform="translate(800 330) scale(.9)">' + astro('happy') + '</g></g>' +
      '</svg>';
  },
  avatar: function (mood) { return '<svg viewBox="-60 -60 120 120" aria-hidden="true">' + astro(mood) + '</svg>'; },
  nodeIcon: function (st, i, s) {
    var p = PC[i % PC.length], boss = st.k === 'boss';
    var core = boss ? '<circle r="30" fill="#000"/><circle r="30" fill="none" stroke="#f72585" stroke-width="5" stroke-dasharray="6 6" class="g7-spin"/><ellipse rx="52" ry="14" fill="none" stroke="#ffb703" stroke-width="5" transform="rotate(-20)"/><circle r="12" fill="#3c096c"/>' : planet(32, p[0], p[1], p[2]);
    var flag = s ? '<rect x="18" y="-48" width="3" height="26" fill="#ddd"/><path d="M21 -48 l18 6 -18 6z" fill="#ffd60a"/>' : '';
    return '<svg viewBox="-60 -60 120 120"><circle r="50" fill="' + (boss ? '#f72585' : p[0]) + '" opacity=".18"/>' + core + flag + '</svg>';
  },
  scene: (function () {
    var root, n, W, rk, colors;
    function rx(c) { return 110 + (W - 290) * c / n; }
    return {
      init: function (el, ctx) {
        root = el; n = ctx.n; W = ctx.W || 800; colors = PC[(ctx.stage == null ? 5 : ctx.stage) % PC.length];
        el.innerHTML = '<svg viewBox="0 0 ' + W + ' 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
          '<rect width="' + W + '" height="170" fill="#0b1030"/>' + stars(W, 170, Math.round(W / 11), 3, 'g7-tw') +
          '<g transform="translate(30 150)">' + planet(70, '#3a86ff', '#1b4fbf') + '</g>' +
          '<g transform="translate(' + (W - 70) + ' 92)">' + planet(44, colors[0], colors[1], colors[2]) + '</g>' +
          '<g id="g7flag" opacity="0" transform="translate(' + (W - 84) + ' 28)"><rect x="0" y="0" width="3" height="24" fill="#ddd"/><path d="M3 0 l18 6 -18 6z" fill="#ffd60a"/></g>' +
          '<g id="g7rk" style="transform:translate(' + rx(0) + 'px,92px)"><g class="g7-lines" stroke="#9ad1ff" stroke-width="3"><path d="M-70 -14 h-50"/><path d="M-70 0 h-80"/><path d="M-70 14 h-50"/></g>' +
          '<g id="g7rkin" style="transform:rotate(90deg)">' + rocket(.62) + '</g>' +
          '<g class="g7-boom"><circle r="26" fill="#ff8a00"/><circle r="14" fill="#ffe14d"/></g></g>' +
          '<g id="g7astpos" transform="translate(' + rx(0) + ' 92)"><g class="g7-ast"><path d="M0 -14 L12 -6 L14 8 L2 14 L-12 10 L-14 -4Z" fill="#8d6e63" stroke="#5d4037" stroke-width="3"/></g></g>' +
          '<rect x="16" y="14" width="160" height="14" rx="7" fill="#1e2a5a"/><rect id="g7fuel" x="16" y="14" width="0" height="14" rx="7" fill="#4cc9f0"/>' +
          '<text x="186" y="26" font-size="13" font-weight="800" fill="#cfe3ff" id="g7txt">FUEL 0%</text></svg>';
        rk = el.querySelector('#g7rk');
      },
      answer: function (ok, i, ctx) {
        var cls = ok ? 'g7-boost' : 'g7-hit';
        if (ok) rk.style.transform = 'translate(' + rx(ctx.correct) + 'px,92px)';
        else root.querySelector('#g7astpos').setAttribute('transform', 'translate(' + rx(ctx.correct) + ' 92)');
        root.classList.remove('g7-boost', 'g7-hit'); void root.offsetWidth; root.classList.add(cls);
        setTimeout(function () { root.classList.remove(cls); }, 1100);
        var pct = Math.round(100 * ctx.correct / n);
        root.querySelector('#g7fuel').setAttribute('width', 160 * ctx.correct / n);
        root.querySelector('#g7txt').textContent = ok ? 'FUEL ' + pct + '% — thrusters on!' : 'ASTEROID HIT! Fuel ' + pct + '%';
      },
      finish: function (ctx, s) {
        if (s >= 1) { rk.style.transform = 'translate(' + (W - 150) + 'px,92px)'; setTimeout(function () { root.querySelector('#g7flag').setAttribute('opacity', 1); }, 800); root.querySelector('#g7txt').textContent = 'TOUCHDOWN! Planet explored.'; }
        else root.querySelector('#g7txt').textContent = 'Not enough fuel to land… try again!';
      }
    };
  })(),
  music: (function () {
    var C = [['A3', 'E4', 'B4', 'C5', 'E5'], ['F3', 'C4', 'E4', 'A4', 'C5'], ['C4', 'G4', 'D5', 'E5', 'G5'], ['G3', 'D4', 'A4', 'B4', 'D5']];
    var P = [0, 1, 2, 3, 4, 3, 2, 1], arp = [], pad = [], bass = [];
    for (var b = 0; b < 8; b++) {
      var c = C[b % 4];
      P.forEach(function (i) { arp.push(c[i]); });
      pad.push(c[1] + '+' + c[2] + '+' + c[3] + ' - - - - - - -');
      bass.push(c[0].replace(/\d/, function (d) { return d - 1; }) + ' - - - - - - -');
    }
    var bells = 'E6 . . . . B5 . . | . . C6 . . . . . | G5 . . . D6 . . . | . . . . B5 . A5 . | E6 . . . . . G6 . | . . E6 . C6 . . . | D6 . . . G5 . . . | . . . . . . . .';
    return {
      step: .22, vol: .55, echo: .44,
      tracks: [
        { seq: arp.join(' '), wave: 'sine', vol: .07, s: .3, d: .25, r: .2, echo: true },
        { seq: pad.join(' '), wave: 'triangle', vol: .03, a: .6, s: .9, d: .3, r: 1, det: 7, cut: 1600 },
        { seq: bass.join(' '), wave: 'sine', vol: .12, a: .05, s: .8, r: .6 },
        { seq: bells, wave: 'sine', vol: .045, s: .2, d: .4, r: .8, echo: true }
      ]
    };
  })(),
  css: css
};
function astro(mood) {
  var happy = mood !== 'sad';
  return '<g><circle r="44" fill="#eef1ff" stroke="#9aa4d6" stroke-width="4"/><rect x="-34" y="-26" width="68" height="44" rx="20" fill="#1b2559"/>' +
    '<path d="M-26 -16 q10 -8 22 -6" stroke="#7ad3ff" stroke-width="4" fill="none" opacity=".7"/>' +
    (happy ? '<circle cx="-12" cy="-4" r="5" fill="#7ad3ff"/><circle cx="12" cy="-4" r="5" fill="#7ad3ff"/><path d="M-12 8 q12 10 24 0" stroke="#7ad3ff" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<path d="M-17 -6 l10 4 M17 -6 l-10 4" stroke="#7ad3ff" stroke-width="4" stroke-linecap="round"/><path d="M-12 12 q12 -8 24 0" stroke="#7ad3ff" stroke-width="4" fill="none" stroke-linecap="round"/>') +
    '<rect x="-6" y="-58" width="12" height="16" rx="4" fill="#9aa4d6"/><circle cy="-60" r="6" fill="#f72585"/>' +
    '<rect x="-48" y="-6" width="10" height="20" rx="4" fill="#9aa4d6"/><rect x="38" y="-6" width="10" height="20" rx="4" fill="#9aa4d6"/></g>';
}
var st = document.createElement('style'); st.textContent = T.css; document.head.append(st);
return T;
})();
