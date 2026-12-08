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
  currency: 'Stardust', currencyIcon: '✨', stageWord: 'Planet', comboWord: 'WARP COMBO', lives: 3, livesIcon: '\u2764\uFE0F', koTitle: 'Shields down!', koText: 'Your rocket took 3 hits. Recharge shields and keep flying?', reviveLabel: '\uD83D\uDEE1 Recharge',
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
  action: (function () {
    var S = window.ActionGame.svg;
    var ast = function (c1, c2) { return '<path d="M-38 -10 L-22 -36 L6 -40 L32 -24 L40 4 L26 32 L-4 40 L-30 28 L-42 8Z" fill="' + c1 + '" stroke="' + c2 + '" stroke-width="4"/><circle cx="-10" cy="-14" r="8" fill="' + c2 + '" opacity=".6"/><circle cx="14" cy="12" r="6" fill="' + c2 + '" opacity=".6"/><circle cx="-14" cy="18" r="4" fill="' + c2 + '" opacity=".6"/>'; };
    var ufo = '<ellipse cx="0" cy="-12" rx="26" ry="24" fill="#9ad1ff" opacity=".85"/><circle cx="0" cy="-14" r="11" fill="#5bd16b"/><circle cx="-4" cy="-16" r="3" fill="#111"/><circle cx="5" cy="-16" r="3" fill="#111"/>' +
      '<ellipse cx="0" cy="4" rx="62" ry="18" fill="#b8c2d6" stroke="#5c6680" stroke-width="4"/><ellipse cx="0" cy="0" rx="40" ry="6" fill="#dfe6f3"/>' +
      '<circle cx="-40" cy="8" r="4" fill="#ffd60a"/><circle cx="-14" cy="12" r="4" fill="#ff2bd6"/><circle cx="14" cy="12" r="4" fill="#4cf0ff"/><circle cx="40" cy="8" r="4" fill="#ffd60a"/>';
    var fighter = '<path d="M-56 0 L10 -30 L50 -24 L36 0 L50 24 L10 30Z" fill="#7209b7" stroke="#3c096c" stroke-width="4"/><path d="M-30 0 L14 -12 L30 0 L14 12Z" fill="#f72585"/><circle cx="-8" cy="0" r="6" fill="#4cf0ff"/><path d="M50 -24 L60 -34 M50 24 L60 34" stroke="#3c096c" stroke-width="4"/>';
    var mother = '<ellipse cx="0" cy="-30" rx="60" ry="44" fill="#9ad1ff" opacity=".8"/><circle cx="0" cy="-34" r="26" fill="#3c096c"/><circle cx="0" cy="-34" r="12" fill="#ff2bd6"/><circle cx="0" cy="-34" r="5" fill="#fff"/>' +
      '<ellipse cx="0" cy="8" rx="140" ry="38" fill="#7a86b8" stroke="#3a4270" stroke-width="5"/><ellipse cx="0" cy="0" rx="100" ry="12" fill="#b8c2d6"/>' +
      (function () { var s = ''; for (var i = -5; i <= 5; i++) s += '<circle cx="' + i * 22 + '" cy="' + (22 - Math.abs(i) * 2) + '" r="6" fill="' + (i % 2 ? '#ffd60a' : '#4cf0ff') + '"/>'; return s; })() +
      '<path d="M-60 40 L-80 76 M0 46 L0 82 M60 40 L80 76" stroke="#3a4270" stroke-width="6"/>';
    return {
      fly: true, playerY: 150, trail: 'flame', flameX: -66, flameY: 0, muzzle: [42, 0], attack: 'laser', beamCol: '#4cf0ff',
      enemyAtk: 'beam', enemyBeam: '#ff2bd6', bossAtk: 'beam', death: 'explode', dodge: 'roll', bossRight: 170,
      aura: '#4cf0ff', auraRGBA: 'rgba(76,240,255,', boomCols: ['#ffffff', '#9ad1ff', '#ff8a00', '#ffd60a'], powerCol: '#4cf0ff',
      verbs: { obstacle: 'Answer right to dodge it!', enemy: 'Answer right to fire lasers!', boss: 'Answer right to hit the boss!' },
      dodgeWords: ['BARREL ROLL!', 'DODGED!', 'TOO EASY!'],
      sprites: {
        player: { svg: S('-100 -44 166 88', '<g transform="rotate(90)">' + rocket(1) + '</g>'), w: 124, h: 66, ax: .6, ay: .5 },
        asteroid: { svg: S('-46 -46 92 92', ast('#8d6e63', '#5d4037')), w: 84, h: 84, ay: .5, debris: '#8d6e63' },
        asteroid2: { svg: S('-46 -46 92 92', ast('#9e9e9e', '#616161')), w: 66, h: 66, ay: .5, dy: -24, debris: '#9e9e9e' },
        ufo: { svg: S('-68 -40 136 66', ufo), w: 112, h: 54, ay: .5, fly: true, dy: -10, debris: '#b8c2d6' },
        fighter: { svg: S('-62 -38 128 76', fighter), w: 96, h: 57, ay: .5, fly: true, dy: 16, debris: '#7209b7' },
        commander: { svg: S('-68 -40 136 66', ufo), w: 210, h: 102, ay: .5, fly: true, debris: '#b8c2d6' },
        mother: { svg: S('-150 -82 300 170', mother), w: 270, h: 153, ay: .5, fly: true, debris: '#7a86b8' }
      },
      obstacles: ['asteroid', 'asteroid2'], enemies: ['ufo', 'fighter', 'ufo'],
      boss: function (st) { return st != null && st >= 5 ? 'mother' : 'commander'; },
      bossName: function (st) { return st != null && st >= 5 ? 'ALIEN MOTHERSHIP' : 'UFO COMMANDER'; },
      bg: [{ t: 'sky', c: ['#05081f', '#160a35', '#0b1030'] }, { t: 'glow', x: .75, y: 70, r: 260, c: 'rgba(114,9,183,.45)' }, { t: 'glow', x: .2, y: 250, r: 240, c: 'rgba(0,119,182,.35)' },
        { t: 'stars', speed: .04, n: 70, seed: 7 }, { t: 'planets', speed: .08, list: [[300, 66, 40, '#f4a261', '#ffd9a8'], [1000, 236, 26, '#06d6a0', null], [1340, 52, 18, '#e4572e', null]] }, { t: 'stars', speed: .25, n: 35, seed: 9 }],
      fg: [{ t: 'stars', speed: 1.2, n: 10, seed: 4, streak: true }]
    };
  })(),
  music: (function () {
    var C = [['A3', 'E4', 'B4', 'C5', 'E5'], ['F3', 'C4', 'E4', 'A4', 'C5'], ['C4', 'G4', 'D5', 'E5', 'G5'], ['G3', 'D4', 'A4', 'B4', 'D5']];
    var P = [0, 1, 2, 3, 4, 3, 2, 1], arp = [], pad = [], bass = [], drive = [], hi = [];
    for (var b = 0; b < 8; b++) {
      var c = C[b % 4], low = c[0].replace(/\d/, function (d) { return d - 1; }), lower = c[0].replace(/\d/, function (d) { return d - 2; });
      P.forEach(function (i) { arp.push(c[i]); });
      [4, 3, 2, 3, 4, 3, 2, 1].forEach(function (i) { hi.push(c[i].replace(/\d/, function (d) { return +d + 1; })); });
      pad.push(c[1] + '+' + c[2] + '+' + c[3] + ' - - - - - - -');
      bass.push(low + ' - - - - - - -');
      for (var k = 0; k < 8; k++) drive.push(k % 2 ? low : lower);
    }
    var bells = 'E6 . . . . B5 . . | . . C6 . . . . . | G5 . . . D6 . . . | . . . . B5 . A5 . | E6 . . . . . G6 . | . . E6 . C6 . . . | D6 . . . G5 . . . | . . . . . . . .';
    function rep(s) { return Array(9).join(s + ' '); }
    return {
      step: .21, vol: .55, echo: .42, dvol: .36,
      tracks: [
        { seq: arp.join(' '), wave: 'sine', vol: .07, s: .3, d: .25, r: .2, echo: true },
        { seq: pad.join(' '), wave: 'triangle', vol: .03, a: .6, s: .9, d: .3, r: 1, det: 7, cut: 1600 },
        { seq: bass.join(' '), wave: 'sine', vol: .12, a: .05, s: .8, r: .6 },
        { seq: bells, wave: 'sine', vol: .045, s: .2, d: .4, r: .8, echo: true },
        { lvl: 2, seq: drive.join(' '), wave: 'sawtooth', vol: .05, s: .5, d: .08, cut: 600 },
        { lvl: 3, seq: hi.join(' '), wave: 'square', vol: .016, s: .3, d: .06, cut: 2800, echo: true }
      ],
      drums: ['', rep('k . . . k . h .'), rep('k . h . s . h h'), rep('k h h k s h o h')]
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
