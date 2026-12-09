window.THEME = (function () {
var PAL = ['#2d6cdf', '#ff5a5f', '#00b894', '#fdcb6e', '#6c5ce7', '#00cec9', '#e17055', '#0984e3'];
function bulb(mood) {
  var sad = mood === 'sad';
  return '<g>' + (sad ? '' : '<g stroke="#ffcf33" stroke-width="5" stroke-linecap="round"><path d="M0 -62 v-12"/><path d="M-40 -46 l-8 -8"/><path d="M40 -46 l8 -8"/><path d="M-52 -10 h-12"/><path d="M52 -10 h12"/></g>') +
    '<path d="M-40 -12 Q-40 -54 0 -54 Q40 -54 40 -12 Q40 10 22 26 L20 38 H-20 L-22 26 Q-40 10 -40 -12Z" fill="' + (sad ? '#d6dbe6' : '#ffe066') + '" stroke="#c99a00" stroke-width="4"/>' +
    '<rect x="-20" y="38" width="40" height="8" rx="3" fill="#8395a7"/><rect x="-16" y="46" width="32" height="8" rx="3" fill="#576574"/>' +
    (sad ? '<path d="M-18 -18 l10 4 M18 -18 l-10 4" stroke="#2d3436" stroke-width="4" stroke-linecap="round"/><path d="M-12 8 q12 -8 24 0" stroke="#2d3436" stroke-width="4" fill="none" stroke-linecap="round"/>'
      : '<circle cx="-13" cy="-16" r="6" fill="#2d3436"/><circle cx="13" cy="-16" r="6" fill="#2d3436"/><circle cx="-11" cy="-18" r="2" fill="#fff"/><circle cx="15" cy="-18" r="2" fill="#fff"/><path d="M-14 2 q14 14 28 0" stroke="#2d3436" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="-26" cy="-2" r="5" fill="#ff7675" opacity=".6"/><circle cx="26" cy="-2" r="5" fill="#ff7675" opacity=".6"/>') + '</g>';
}
function building(x, base, w, hgt, col, seed, cls) {
  var s = '<g class="' + (cls || '') + '"><rect x="' + x + '" y="' + (base - hgt) + '" width="' + w + '" height="' + hgt + '" rx="3" fill="' + col + '"/>';
  for (var yy = base - hgt + 8; yy < base - 10; yy += 14) for (var xx = x + 5; xx < x + w - 8; xx += 10) s += '<rect x="' + xx + '" y="' + yy + '" width="6" height="7" rx="1" fill="#fff" opacity="' + (((xx * 7 + yy * 3 + seed) % 5) > 1 ? .85 : .35) + '"/>';
  return s + '</g>';
}
function appIcon(x, y, col, glyph, d) {
  return '<g class="g10-float" style="animation-delay:' + d + 's"><g transform="translate(' + x + ' ' + y + ')"><rect x="-26" y="-26" width="52" height="52" rx="14" fill="' + col + '"/><text y="10" text-anchor="middle" font-size="28">' + glyph + '</text></g></g>';
}
var css = '' +
  '.g10-float{animation:g10f 4s ease-in-out infinite}@keyframes g10f{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}' +
  '.g10-rise{transform-box:fill-box;transform-origin:center bottom;animation:g10rise .7s cubic-bezier(.3,1.6,.5,1)}@keyframes g10rise{from{transform:scaleY(0)}to{transform:scaleY(1)}}' +
  '.g10-cone{transform-box:fill-box;transform-origin:center bottom;animation:g10cone .5s}@keyframes g10cone{0%{transform:translateY(-40px);opacity:0}60%{transform:translateY(4px);opacity:1}100%{transform:none}}' +
  '#g10sun{transition:transform 1s}' +
  '.g10-fw{opacity:0}.g10-ipo .g10-fw{animation:g10fw 1.2s ease-out infinite}@keyframes g10fw{0%{opacity:1;transform:scale(.1)}100%{opacity:0;transform:scale(1.4)}}' +
  '.g10-banner{opacity:0;transition:opacity .4s .4s}.g10-ipo .g10-banner,.g10-pivot .g10-banner{opacity:1}' +
  '.g10-shake{animation:g10sh .4s}@keyframes g10sh{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}';
var T = {
  id: 'g10', title: 'Startup Tycoon', tagline: 'Grow your tech startup from a garage idea to IPO. Every right answer builds your city!',
  startLabel: 'Launch Startup', mapTitle: '📈 Growth Roadmap', mapHint: 'Climb the roadmap from Garage to IPO. The last two milestones are Boss pitches (written questions).',
  currency: 'Valuation', currencyIcon: '💰', stageWord: 'Milestone', comboWord: 'DEAL STREAK', lives: 3, livesIcon: '\u2764\uFE0F', koTitle: 'Out of runway!', koText: '3 setbacks in a row. Raise new funding and keep going?', reviveLabel: '\uD83D\uDCB8 New funding', mapUp: true,
  lifeline: { name: 'Mentor Tip', icon: '💡' },
  stageNames: ['Garage Idea', 'First Prototype', 'Seed Round', 'Beta Launch', 'Series A', 'Global Expansion', 'Investor Pitch', 'IPO Day'],
  bossIntro: 'BOSS PITCH! Built from the written questions. Choose the answer that would earn full marks.',
  howto: 'Pick a milestone. Each correct answer builds a new office tower in your startup city.',
  confetti: ['#ff5a5f', '#2d6cdf', '#00b894', '#fdcb6e', '#6c5ce7'],
  sfx: { wave: 'sine' },
  mapPath: { color: '#2d6cdf', width: 4, dash: '1 0' },
  say: {
    good: ['Deal closed!', 'Investors love it!', 'Growth hack!', 'Users +1,000!', 'Ship it!'],
    bad: ['Bug in production…', 'Pivot needed — read why.', 'Investors are not convinced.', 'Back to the whiteboard!'],
    clear: ['Milestone reached!', 'Funding secured!', 'To the moon!'],
    fail: ['Time to pivot!', 'Runway ended — try again!']
  },
  hero: function () {
    var bs = '', x = 0, k = 0;
    while (x < 1200) { var w = 50 + (k * 37 % 50), hh = 90 + (k * 53 % 140); if (x > 480 && x < 700) { x = 700; continue; } bs += building(x, 420, w, hh, ['#3d4a8a', '#4b5aa8', '#33407a', '#5a68b8'][k % 4], k, ''); x += w + 6; k++; }
    return '<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<linearGradient id="g10sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#6a89cc"/><stop offset=".55" stop-color="#f8a5c2"/><stop offset="1" stop-color="#ffd8a8"/></linearGradient></defs>' +
      '<rect width="1200" height="460" fill="url(#g10sky)"/><circle cx="600" cy="300" r="120" fill="#ffe08a" opacity=".85"/>' + bs +
      '<g><rect x="520" y="120" width="160" height="300" rx="8" fill="#ff5a5f"/><rect x="540" y="100" width="120" height="30" rx="6" fill="#d63031"/>' +
      '<circle cx="600" cy="180" r="38" fill="#fff"/><text x="600" y="196" text-anchor="middle" font-size="46" font-weight="900" fill="#ff5a5f" font-family="Sora,sans-serif">T</text>' +
      (function () { var s = ''; for (var yy = 240; yy < 400; yy += 26) for (var xx = 540; xx < 670; xx += 26) s += '<rect x="' + xx + '" y="' + yy + '" width="16" height="16" rx="3" fill="#fff" opacity=".85"/>'; return s; })() + '</g>' +
      '<rect y="420" width="1200" height="40" fill="#2d3436"/><path d="M0 440 H1200" stroke="#fdcb6e" stroke-width="4" stroke-dasharray="30 20"/>' +
      '<path d="M120 300 L260 250 L360 270 L470 160 L520 175" stroke="#00b894" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M500 150 L540 170 L506 196Z" fill="#00b894"/>' +
      appIcon(820, 120, '#2d6cdf', '📱', 0) + appIcon(930, 190, '#00b894', '📊', -1.3) + appIcon(1050, 110, '#6c5ce7', '🎨', -2.6) + appIcon(300, 110, '#fdcb6e', '💻', -2) +
      '<g transform="translate(860 330) scale(1.1)"><g class="g10-float" style="animation-delay:-1s">' + bulb('happy') + '</g></g></svg>';
  },
  avatar: function (mood) { return '<svg viewBox="-70 -80 140 140" aria-hidden="true">' + bulb(mood) + '</svg>'; },
  nodeIcon: function (st, i, s) {
    var col = s ? '#00b894' : PAL[i % PAL.length], inner;
    if (st.k === 'boss') inner = i % 2 ? '<path d="M-22 20 Q-22 -26 0 -34 Q22 -26 22 20Z" fill="#ffd34d" stroke="#a87a00" stroke-width="4"/><rect x="-30" y="18" width="60" height="10" rx="4" fill="#a87a00"/><circle cy="34" r="6" fill="#a87a00"/>'
      : '<path d="M0 -40 Q18 -20 16 16 L-16 16 Q-18 -20 0 -40Z" fill="#fff"/><circle cy="-10" r="7" fill="' + col + '"/><path d="M-16 6 L-28 26 L-14 20Z M16 6 L28 26 L14 20Z" fill="#fff"/><path d="M-8 18 Q0 40 8 18Z" fill="#ffb703"/>';
    else {
      var hgt = 20 + i * 8; inner = '<rect x="-24" y="' + (30 - hgt) + '" width="48" height="' + hgt + '" rx="4" fill="#fff"/>';
      for (var yy = 36 - hgt; yy < 24; yy += 10) inner += '<rect x="-16" y="' + yy + '" width="8" height="6" fill="' + col + '"/><rect x="-4" y="' + yy + '" width="8" height="6" fill="' + col + '"/><rect x="8" y="' + yy + '" width="8" height="6" fill="' + col + '"/>';
    }
    return '<svg viewBox="-60 -60 120 120"><circle r="50" fill="' + col + '" stroke="#fff" stroke-width="6"/>' + inner + (s ? '<circle cx="34" cy="-34" r="14" fill="#fff"/><path d="M27 -34 l5 5 9 -10" stroke="#00b894" stroke-width="4" fill="none" stroke-linecap="round"/>' : '') + '</svg>';
  },
  action: (function () {
    var S = window.ActionGame.svg;
    var board = '<rect x="-50" y="58" width="100" height="9" rx="4" fill="#2d3436"/><circle cx="-30" cy="72" r="7" fill="#ff5a5f"/><circle cx="30" cy="72" r="7" fill="#ff5a5f"/>';
    var cone = '<rect x="-26" y="-6" width="52" height="8" rx="2" fill="#2d3436"/><path d="M-20 -6 L-6 -60 L6 -60 L20 -6Z" fill="#ff7f11"/><path d="M-14 -26 h28 l-3 -10 h-22z M-9 -46 h18 l-2 -7 h-14z" fill="#fff"/>';
    var barrier = '<rect x="-46" y="-4" width="10" height="6" fill="#2d3436"/><rect x="36" y="-4" width="10" height="6" fill="#2d3436"/><rect x="-42" y="-40" width="6" height="38" fill="#636e72"/><rect x="36" y="-40" width="6" height="38" fill="#636e72"/>' +
      '<rect x="-52" y="-56" width="104" height="20" rx="3" fill="#fdcb6e" stroke="#2d3436" stroke-width="3"/><path d="M-40 -56 l12 20 M-16 -56 l12 20 M8 -56 l12 20 M32 -56 l12 20" stroke="#2d3436" stroke-width="7"/>';
    var bug = '<path d="M-20 -30 Q-30 -52 -40 -50 M20 -30 Q30 -52 40 -50" stroke="#2d3436" stroke-width="4" fill="none"/>' +
      '<g stroke="#2d3436" stroke-width="5" stroke-linecap="round"><path d="M-30 0 L-50 -10 M-30 14 L-52 18 M-26 26 L-44 40 M30 0 L50 -10 M30 14 L52 18 M26 26 L44 40"/></g>' +
      '<ellipse cx="0" cy="8" rx="34" ry="30" fill="#00b894" stroke="#006b56" stroke-width="4"/><path d="M0 -22 V38" stroke="#006b56" stroke-width="3"/><circle cx="0" cy="-26" r="16" fill="#2d3436"/>' +
      '<circle cx="-6" cy="-28" r="4" fill="#ff5a5f"/><circle cx="7" cy="-28" r="4" fill="#ff5a5f"/><text x="-16" y="16" font-size="16" font-weight="900" fill="#fff" font-family="monospace">{}</text>';
    var drone = '<rect x="-56" y="-28" width="40" height="6" rx="3" fill="#636e72"/><rect x="16" y="-28" width="40" height="6" rx="3" fill="#636e72"/><path d="M-36 -22 V-8 M36 -22 V-8" stroke="#2d3436" stroke-width="4"/>' +
      '<rect x="-34" y="-10" width="68" height="34" rx="12" fill="#b2bec3" stroke="#2d3436" stroke-width="4"/><circle cx="0" cy="7" r="10" fill="#2d3436"/><circle cx="0" cy="7" r="5" fill="#ff5a5f"/>';
    var bear = '<circle cx="-46" cy="-112" r="16" fill="#7a4a2c"/><circle cx="46" cy="-112" r="16" fill="#7a4a2c"/><circle cx="-46" cy="-112" r="7" fill="#c08457"/><circle cx="46" cy="-112" r="7" fill="#c08457"/>' +
      '<path d="M-62 40 Q-74 -40 -50 -70 L50 -70 Q74 -40 62 40Z" fill="#8d5a3b" stroke="#4a2c18" stroke-width="5"/>' +
      '<path d="M-36 -10 h72 v42 h-72z" fill="#fff" stroke="#4a2c18" stroke-width="3"/><path d="M-30 -2 L-12 12 L2 4 L22 24" stroke="#e84343" stroke-width="5" fill="none"/><path d="M14 26 L26 26 L24 14Z" fill="#e84343"/>' +
      '<ellipse cx="0" cy="-98" rx="50" ry="42" fill="#8d5a3b" stroke="#4a2c18" stroke-width="5"/><ellipse cx="0" cy="-82" rx="22" ry="15" fill="#c08457"/><ellipse cx="0" cy="-88" rx="9" ry="6" fill="#2d3436"/>' +
      '<path d="M-30 -118 l16 7 M30 -118 l-16 7" stroke="#2d3436" stroke-width="6" stroke-linecap="round"/><circle cx="-19" cy="-104" r="6" fill="#2d3436"/><circle cx="19" cy="-104" r="6" fill="#2d3436"/>' +
      '<path d="M-10 -74 q10 -6 20 0" stroke="#2d3436" stroke-width="3" fill="none"/><path d="M-62 -40 Q-98 -20 -88 10 M62 -40 Q98 -20 88 10" stroke="#8d5a3b" stroke-width="20" stroke-linecap="round" fill="none"/>' +
      '<path d="M-96 6 l-6 10 M-88 10 l-2 12 M-80 8 l2 12" stroke="#f5f6fa" stroke-width="3"/>';
    var bot = '<rect x="-6" y="-120" width="12" height="20" fill="#636e72"/><circle cx="0" cy="-124" r="8" fill="#ff5a5f"/><rect x="-56" y="-104" width="112" height="76" rx="14" fill="#636e72" stroke="#2d3436" stroke-width="5"/>' +
      '<rect x="-42" y="-90" width="84" height="44" rx="8" fill="#2d3436"/><text x="-30" y="-58" font-size="30" font-weight="900" fill="#ffd34d" font-family="monospace">$ $</text>' +
      '<rect x="-46" y="-24" width="92" height="64" rx="10" fill="#b2bec3" stroke="#2d3436" stroke-width="5"/><text x="-34" y="16" font-size="20" font-weight="900" fill="#2d3436" font-family="sans-serif">CORP</text>' +
      '<rect x="-80" y="-20" width="26" height="50" rx="10" fill="#636e72"/><rect x="54" y="-20" width="26" height="50" rx="10" fill="#636e72"/>';
    return {
      doorCol: '#3b4cb8', doorFrame: '#1d2b64', playerY: 254, trail: 'dust', dustCol: 'rgba(120,120,120,.45)', attack: 'throw', shotCol: '#ffd34d', enemyAtk: 'lunge', bossAtk: 'lunge',
      death: 'tumble', dodge: 'jump', muzzle: [30, -62], aura: '#ffd34d', bossRight: 160, powerCol: '#00b894',
      boomCols: ['#ffd34d', '#ff5a5f', '#2d6cdf', '#00b894', '#ffffff'],
      verbs: { obstacle: 'Answer right to ollie over it!', enemy: 'Answer right to launch an idea!', boss: 'Answer right to win the pitch!' },
      dodgeWords: ['OLLIE!', 'KICKFLIP!', 'SMOOTH!'],
      sprites: {
        player: { svg: S('-68 -78 136 160', bulb('happy') + board), w: 86, h: 101, ay: .98 },
        cone: { svg: S('-30 -64 60 68', cone), w: 46, h: 52, ay: .97, debris: '#ff7f11' },
        barrier: { svg: S('-56 -60 112 64', barrier), w: 92, h: 53, ay: .97, debris: '#fdcb6e', hitDx: 35 },
        bug: { svg: S('-58 -56 116 100', bug), w: 92, h: 79, ay: .82, debris: '#00b894' },
        drone: { svg: S('-60 -34 120 62', drone), w: 98, h: 51, ay: .5, dy: -80, fly: true, atk: 'beam', beamCol: '#ff5a5f', debris: '#b2bec3' },
        megabot: { svg: S('-84 -134 168 178', bot), w: 175, h: 185, ay: .99, debris: '#636e72' },
        bear: { svg: S('-104 -150 208 196', bear), w: 200, h: 188, ay: .97, debris: '#8d5a3b' }
      },
      obstacles: ['cone', 'barrier'], enemies: ['bug', 'drone', 'bug'],
      boss: function (st) { return st != null && st >= 6 ? 'bear' : 'megabot'; },
      bossName: function (st) { return st != null && st >= 6 ? 'BEAR MARKET' : 'MEGACORP BOT'; },
      bg: [{ t: 'sky', c: ['#a5c8ff', '#ffe0c2'] }, { t: 'sun', x: .8, y: 52, r: 22, c: '#ffd34d' }, { t: 'clouds', speed: .05, y: 30, n: 4, c: 'rgba(255,255,255,.9)' },
        { t: 'skyline', speed: .12, base: 254, min: 70, max: 160, c: '#b8c6ea', seed: 21 },
        { t: 'skyline', speed: .4, base: 254, min: 40, max: 120, c: ['#2d6cdf', '#6c5ce7', '#00b894', '#ff5a5f', '#e17055'], win: 'rgba(255,255,255,.85)', gap: 16, seed: 8 },
        { t: 'floor', y: 254, c: '#2d3436', top: '#636e72', dash: '#fdcb6e', every: 70, dy: 274 }]
    };
  })(),
  music: (function () {
    var C = ['C4+E4+G4', 'B3+D4+G4', 'A3+C4+E4', 'A3+C4+F4'], R = [['C3', 'C4'], ['G2', 'G3'], ['A2', 'A3'], ['F2', 'F3']], T3 = [['C5', 'E5', 'G5'], ['B4', 'D5', 'G5'], ['A4', 'C5', 'E5'], ['A4', 'C5', 'F5']], comp = [], bass = [], hi = [];
    for (var b = 0; b < 8; b++) {
      var c = C[b % 4], r = R[b % 4], t = T3[b % 4];
      comp.push(c + ' . . ' + c + ' . . ' + c + ' .'); bass.push(r[0] + ' . . ' + r[0] + ' . . ' + r[1] + ' .');
      [0, 1, 2, 1, 0, 1, 2, 1].forEach(function (i) { hi.push(t[i].replace(/\d/, function (d) { return +d + 1; })); });
    }
    var mel = 'E5 - G5 - E5 D5 C5 - | D5 - - B4 - D5 G5 - | C5 - E5 - A5 - G5 E5 | F5 - - E5 - D5 C5 - | E5 - G5 - C6 - B5 G5 | A5 - G5 - D5 - - - | E5 - C5 - A4 - C5 E5 | D5 - - C5 - - . .';
    function rep(s) { return Array(9).join(s + ' '); }
    return {
      step: .22, vol: .5, dvol: .36,
      tracks: [
        { seq: mel, wave: 'sine', vol: .1, s: .75, d: .1, r: .15 },
        { seq: comp.join(' '), wave: 'triangle', vol: .045, s: .25, d: .25, r: .1, cut: 2400 },
        { seq: bass.join(' '), wave: 'triangle', vol: .16, s: .5, d: .2 },
        { lvl: 2, seq: mel, wave: 'triangle', vol: .03, s: .6, d: .1, r: .1 },
        { lvl: 3, seq: hi.join(' '), wave: 'square', vol: .016, s: .3, d: .05, cut: 3000, echo: true }
      ],
      drums: ['', rep('k . h . k . h .'), rep('k . h . s . h k'), rep('k h h h s h o k')]
    };
  })(),
  css: css
};
var st = document.createElement('style'); st.textContent = T.css; document.head.append(st);
return T;
})();
