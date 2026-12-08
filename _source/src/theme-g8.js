window.THEME = (function () {
function knight(mood) {
  var sad = mood === 'sad';
  return '<g><path d="M-30 50 L-24 10 Q0 0 24 10 L30 50Z" fill="#5b6b8c" stroke="#2c3550" stroke-width="3"/>' +
    '<path d="M-6 12 h12 v36 h-12z" fill="#c0392b"/>' +
    '<path d="M-28 -36 Q0 -62 28 -36 L28 6 Q0 18 -28 6Z" fill="#b8c2d6" stroke="#2c3550" stroke-width="3"/>' +
    '<rect x="-22" y="-20" width="44" height="10" rx="3" fill="#1b2030"/>' +
    (sad ? '<path d="M-14 -16 l8 3 M14 -16 l-8 3" stroke="#ff6b6b" stroke-width="3" stroke-linecap="round"/><path d="M-12 -8 q-2 8 0 10" stroke="#5ec8ff" stroke-width="3" fill="none"/>'
      : '<path d="M-16 -13 q5 -6 10 0 M6 -13 q5 -6 10 0" stroke="#ffd34d" stroke-width="3" fill="none" stroke-linecap="round"/>') +
    '<path d="M0 -58 Q-18 -78 -4 -92 Q6 -74 10 -60Z" fill="#e63946"/>' +
    '<path d="M-2 -6 v14" stroke="#2c3550" stroke-width="2"/></g>';
}
function knightFull() {
  return '<g><g transform="translate(0 -58) scale(.62)">' + knight('happy') + '</g>' +
    '<path d="M-20 -12 L-24 40 L-10 40 L-8 8 L8 8 L10 40 L24 40 L20 -12Z" fill="#5b6b8c" stroke="#2c3550" stroke-width="3"/>' +
    '<g class="g8-sword"><rect x="22" y="-70" width="7" height="62" rx="2" fill="#dfe6f3" stroke="#6b7a99" stroke-width="2"/><rect x="14" y="-10" width="23" height="6" rx="2" fill="#c9a227"/><rect x="23" y="-4" width="5" height="14" fill="#6b4220"/></g>' +
    '<path d="M-44 -24 Q-44 10 -26 22 Q-8 10 -8 -24Z" fill="#2a6fdb" stroke="#173c7a" stroke-width="3"/><path d="M-26 -16 v28 M-38 -4 h24" stroke="#ffd34d" stroke-width="4"/></g>';
}
var M = {
  slime: '<g><path d="M-48 40 Q-56 -10 -20 -30 Q0 -44 22 -30 Q56 -10 48 40Z" fill="#5bd16b" stroke="#2a7a37" stroke-width="4"/><ellipse cx="-14" cy="-6" rx="9" ry="12" fill="#fff"/><ellipse cx="16" cy="-6" rx="9" ry="12" fill="#fff"/><circle cx="-12" cy="-4" r="5" fill="#111"/><circle cx="18" cy="-4" r="5" fill="#111"/><path d="M-12 18 q14 10 28 0" stroke="#1b4d23" stroke-width="4" fill="none"/><circle cx="-30" cy="-12" r="5" fill="#fff" opacity=".5"/></g>',
  bat: '<g><path d="M-10 -8 Q-40 -40 -70 -20 Q-56 -10 -60 6 Q-44 -2 -34 12 Q-24 0 -12 10Z" fill="#6a3fb5" stroke="#311a5e" stroke-width="3"/><path d="M10 -8 Q40 -40 70 -20 Q56 -10 60 6 Q44 -2 34 12 Q24 0 12 10Z" fill="#6a3fb5" stroke="#311a5e" stroke-width="3"/><ellipse cx="0" cy="2" rx="22" ry="26" fill="#4b2a85" stroke="#311a5e" stroke-width="3"/><path d="M-16 -20 l-4 -16 10 10z M16 -20 l4 -16 -10 10z" fill="#4b2a85"/><circle cx="-8" cy="-4" r="5" fill="#ff4d4d"/><circle cx="8" cy="-4" r="5" fill="#ff4d4d"/><path d="M-6 10 l3 6 3 -6 3 6 3 -6" stroke="#fff" stroke-width="2" fill="none"/></g>',
  skeleton: '<g><path d="M-26 -16 Q-30 -54 0 -56 Q30 -54 26 -16 Q20 -4 14 -2 L14 6 L-14 6 L-14 -2 Q-20 -4 -26 -16Z" fill="#f1ede0" stroke="#8c8577" stroke-width="3"/><circle cx="-10" cy="-26" r="8" fill="#222"/><circle cx="10" cy="-26" r="8" fill="#222"/><circle cx="-10" cy="-26" r="3" fill="#ff4d4d"/><circle cx="10" cy="-26" r="3" fill="#ff4d4d"/><path d="M-3 -14 l3 -6 3 6z" fill="#222"/><path d="M-8 6 v-6 M0 6 v-6 M8 6 v-6" stroke="#8c8577" stroke-width="2"/><rect x="-3" y="8" width="6" height="40" fill="#f1ede0"/><path d="M-22 16 q22 8 44 0 M-20 26 q20 8 40 0 M-16 36 q16 6 32 0" stroke="#f1ede0" stroke-width="5" fill="none"/></g>',
  goblin: '<g><path d="M-30 -20 L-62 -34 L-36 -2Z M30 -20 L62 -34 L36 -2Z" fill="#7fb347" stroke="#3f6b1d" stroke-width="3"/><ellipse cx="0" cy="-6" rx="34" ry="38" fill="#8cc152" stroke="#3f6b1d" stroke-width="4"/><path d="M-20 -18 l14 6 M20 -18 l-14 6" stroke="#2d4a13" stroke-width="4"/><circle cx="-12" cy="-6" r="5" fill="#ffde59"/><circle cx="12" cy="-6" r="5" fill="#ffde59"/><path d="M-16 16 q16 -8 32 0 v4 h-32z" fill="#3b1f0e"/><path d="M-10 16 l3 7 3 -7 M4 16 l3 7 3 -7" fill="#fff"/><rect x="34" y="-6" width="10" height="56" rx="4" fill="#7b4b23" transform="rotate(20 40 20)"/></g>',
  golem: '<g><rect x="-40" y="-40" width="80" height="80" rx="10" fill="#8e9aa6" stroke="#4a5560" stroke-width="4"/><path d="M-40 -6 h30 v-34 M10 40 v-26 h30 M-10 -6 v20 h20" stroke="#4a5560" stroke-width="3" fill="none"/><rect x="-26" y="-24" width="16" height="10" fill="#33e6ff"/><rect x="10" y="-24" width="16" height="10" fill="#33e6ff"/><rect x="-18" y="10" width="36" height="8" fill="#2f3a44"/><circle cx="-30" cy="26" r="4" fill="#4a5560"/><circle cx="28" cy="-32" r="3" fill="#4a5560"/></g>',
  dragon: '<g><path d="M-10 -30 L-60 -62 L-40 -20Z M10 -30 L60 -62 L40 -20Z" fill="#7b1e1e"/><path d="M-36 -36 l-6 -26 16 18z M36 -36 l6 -26 -16 18z" fill="#f2e3c6"/><path d="M-40 -30 Q0 -60 40 -30 Q52 0 34 26 L20 44 L-20 44 L-34 26 Q-52 0 -40 -30Z" fill="#d7263d" stroke="#6b0f1a" stroke-width="4"/><path d="M-22 -14 l14 6 M22 -14 l-14 6" stroke="#3b0a0f" stroke-width="5"/><ellipse cx="-14" cy="-2" rx="7" ry="5" fill="#ffd60a"/><ellipse cx="14" cy="-2" rx="7" ry="5" fill="#ffd60a"/><rect x="-16" y="-4" width="3" height="5" fill="#111"/><rect x="13" y="-4" width="3" height="5" fill="#111"/><path d="M-20 24 h40 l-6 8 h-28z" fill="#6b0f1a"/><path d="M-14 24 l4 8 4 -8 M6 24 l4 8 4 -8" fill="#fff"/><circle cx="-8" cy="16" r="3" fill="#3b0a0f"/><circle cx="8" cy="16" r="3" fill="#3b0a0f"/></g>',
  lich: '<g><path d="M-44 50 Q-40 -20 0 -50 Q40 -20 44 50Z" fill="#3c1f6e" stroke="#1d0d3a" stroke-width="4"/><path d="M-24 -10 Q0 -40 24 -10 Q24 20 0 30 Q-24 20 -24 -10Z" fill="#120822"/><circle cx="-9" cy="-2" r="5" fill="#6dffb3"/><circle cx="9" cy="-2" r="5" fill="#6dffb3"/><path d="M-22 -40 l6 -16 8 10 8 -14 8 14 8 -10 6 16z" fill="#ffd34d" stroke="#a87a00" stroke-width="2"/><circle cx="0" cy="-48" r="3" fill="#e63946"/><path d="M-6 12 q6 4 12 0" stroke="#6dffb3" stroke-width="2" fill="none"/></g>'
};
var ORDER = ['slime', 'bat', 'skeleton', 'goblin', 'golem', 'dragon', 'lich'];
function torch(x, y) {
  return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-4" y="0" width="8" height="26" fill="#6b4220"/><path d="M-10 0 h20 l-4 6 h-12z" fill="#4a4a4a"/>' +
    '<g class="g8-fire"><path d="M0 -28 Q12 -12 8 -2 Q0 4 -8 -2 Q-12 -12 0 -28Z" fill="#ff8c1a"/><path d="M0 -18 Q6 -8 4 -2 Q0 2 -4 -2 Q-6 -8 0 -18Z" fill="#ffe14d"/></g>' +
    '<circle cy="-10" r="40" fill="#ffb347" opacity=".12"/></g>';
}
var bricks = '<pattern id="g8br" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#3b3346"/><path d="M0 0 H60 M0 15 H60 M30 0 V15 M0 15 V30 M60 15 V30" stroke="#2a2433" stroke-width="3"/></pattern>';
var css = '' +
  '.g8-fire{animation:g8f .25s ease-in-out infinite alternate;transform-origin:0 0}@keyframes g8f{from{transform:scale(.9,1)}to{transform:scale(1.1,1.15)}}' +
  '.g8-idle{animation:g8idle 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}@keyframes g8idle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,.96)}}' +
  '#g8hero,#g8mon{transition:transform .25s}' +
  '.g8-slash{opacity:0}.g8-atk .g8-slash{animation:g8slash .5s .15s}@keyframes g8slash{0%{opacity:0;stroke-dashoffset:160}30%{opacity:1}100%{opacity:0;stroke-dashoffset:0}}' +
  '.g8-atk #g8monin{animation:g8hurt .5s .2s}@keyframes g8hurt{0%,100%{transform:translate(0,0);filter:none}30%{transform:translate(16px,0);filter:brightness(2.2)}60%{transform:translate(-6px,0)}}' +
  '.g8-def #g8heroin{animation:g8hhurt .5s .2s}@keyframes g8hhurt{0%,100%{transform:none;filter:none}30%{transform:translate(-14px,0) rotate(-8deg);filter:sepia(1) saturate(6) hue-rotate(-30deg)}}' +
  '.g8-redflash{opacity:0}.g8-def .g8-redflash{animation:g8rf .5s .2s}@keyframes g8rf{0%,100%{opacity:0}30%{opacity:.35}}' +
  '.g8-dead #g8monin{transition:transform 1s,opacity 1s;transform:rotate(80deg) translate(10px,30px);opacity:0}' +
  '.g8-win{opacity:0;transition:opacity .5s .6s}.g8-dead .g8-win{opacity:1}';
var T = {
  id: 'g8', title: 'Dungeon Quest', tagline: 'Climb the Tower of Trials. Every right answer is a sword strike — defeat 7 monsters!',
  startLabel: 'Enter the Tower', mapTitle: '🏰 The Tower of Trials', mapHint: 'Start at the bottom and climb! The top two floors are Boss fights (written questions).',
  currency: 'Gems', currencyIcon: '💎', stageWord: 'Floor', comboWord: 'HIT COMBO', lives: 3, livesIcon: '❤️', mapUp: true,
  koTitle: 'Knocked out!', koText: 'You lost all 3 hearts. Drink a revive potion and keep fighting?', reviveLabel: '🧪 Revive',
  lifeline: { name: 'Potion', icon: '🧪' },
  stageNames: ['Slime Cellar', 'Bat Cavern', 'Skeleton Crypt', 'Goblin Forge', 'Golem Hall', 'Dragon’s Lair', 'Lich Throne'],
  bossIntro: 'BOSS FIGHT! These come from the written questions. Choose the answer that would earn full marks.',
  howto: 'Pick a floor. Correct answer = your knight strikes. Wrong answer = the monster hits you (3 hearts per fight).',
  confetti: ['#ffd34d', '#e63946', '#6dffb3', '#ffffff', '#a66cff'],
  sfx: { wave: 'square' },
  mapPath: { color: '#c9a227', width: 4, dash: '10 8' },
  say: {
    good: ['Critical hit!', 'Slash! Correct!', 'The monster staggers!', 'Heroic answer!', 'Bullseye, brave knight!'],
    bad: ['Ouch! The monster hits back.', 'Blocked! Read the scroll below.', 'You took damage…', 'Missed! Learn the spell below.'],
    clear: ['Monster defeated!', 'Victory!', 'Floor cleared!'],
    fail: ['The monster escaped!', 'Retreat and train!']
  },
  hero: function () {
    return '<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + bricks +
      '<radialGradient id="g8glow" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#ff9f1a" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="1200" height="460" fill="url(#g8br)"/><rect width="1200" height="460" fill="url(#g8glow)"/>' +
      '<path d="M480 380 V170 Q600 60 720 170 V380Z" fill="#120d18" stroke="#6b5c7a" stroke-width="10"/>' +
      '<g fill="#7b1e1e"><path d="M300 40 h70 v140 l-35 -20 -35 20z"/><path d="M830 40 h70 v140 l-35 -20 -35 20z"/></g><g fill="#ffd34d"><circle cx="335" cy="90" r="14"/><circle cx="865" cy="90" r="14"/></g>' +
      torch(420, 200) + torch(780, 200) +
      '<rect y="380" width="1200" height="80" fill="#1f1a26"/><path d="M0 380 H1200" stroke="#4d4459" stroke-width="6"/>' +
      '<g transform="translate(330 360) scale(1.9)">' + knightFull() + '</g>' +
      '<g class="g8-idle"><g transform="translate(880 270) scale(2.6)">' + M.dragon + '</g></g>' +
      '<g transform="translate(600 300) scale(1.1)">' + M.slime + '</g></svg>';
  },
  avatar: function (mood) { return '<svg viewBox="-60 -100 120 160" aria-hidden="true">' + knight(mood) + '</svg>'; },
  nodeIcon: function (st, i, s) {
    var m = M[ORDER[i % ORDER.length]], boss = st.k === 'boss';
    return '<svg viewBox="-60 -60 120 120"><path d="M-44 56 V-20 Q0 -66 44 -20 V56Z" fill="' + (s ? '#3d5a3d' : '#2a2433') + '" stroke="' + (boss ? '#ffd34d' : '#6b5c7a') + '" stroke-width="6"/>' +
      '<g transform="translate(0 10) scale(.55)"' + (s ? ' opacity=".45"' : '') + '>' + m + '</g>' +
      (s ? '<path d="M-18 16 l12 12 24 -28" stroke="#6dffb3" stroke-width="9" fill="none" stroke-linecap="round"/>' : '') +
      (boss ? '<path d="M-20 -46 l6 -14 8 8 6 -12 6 12 8 -8 6 14z" fill="#ffd34d" stroke="#a87a00" stroke-width="2"/>' : '') + '</svg>';
  },
  action: (function () {
    var S = window.ActionGame.svg;
    var crown = '<path d="M-26 -82 l8 -20 10 12 8 -18 8 18 10 -12 8 20z" fill="#ffd34d" stroke="#a87a00" stroke-width="3"/><circle cx="0" cy="-92" r="4" fill="#e63946"/>';
    var spikes = '<rect x="-56" y="-6" width="112" height="10" rx="3" fill="#4a4152"/>' + (function () { var s = ''; for (var x = -48; x <= 48; x += 16) s += '<path d="M' + (x - 7) + ' -6 L' + x + ' -40 L' + (x + 7) + ' -6Z" fill="#c9d1dc" stroke="#6b7a99" stroke-width="2"/>'; return s; })();
    var boulder = '<path d="M-34 30 Q-44 -6 -20 -30 Q6 -44 30 -24 Q46 -2 36 30Z" fill="#7a7080" stroke="#3f3846" stroke-width="4"/><path d="M-14 -16 l10 6 M10 4 l12 4 M-20 10 l8 -4" stroke="#3f3846" stroke-width="3"/>';
    var VB = '-72 -110 144 170', key = ['slime', 'bat', 'skeleton', 'goblin', 'golem', 'dragon', 'lich'];
    var names = ['KING SLIME', 'BAT LORD', 'SKELETON KING', 'GOBLIN CHIEF', 'STONE GOLEM', 'RED DRAGON', 'THE LICH'];
    var foot = { slime: 40, bat: 12, skeleton: 48, goblin: 50, golem: 40, dragon: 44, lich: 50 };
    var spr = {
      player: { svg: S('-50 -122 94 166', knightFull()), w: 74, h: 130, ay: .975 },
      spikes: { svg: S('-60 -44 120 50', spikes), w: 100, h: 42, ay: .9, debris: '#9aa5ad', hitDx: 30 },
      boulder: { svg: S('-48 -48 96 82', boulder), w: 72, h: 62, ay: .95, debris: '#7a7080' }
    };
    key.forEach(function (k) {
      var ay = (foot[k] + 110) / 170;
      spr[k] = { svg: S(VB, M[k]), w: 112, h: 132, ay: ay, debris: { slime: '#5bd16b', bat: '#6a3fb5', skeleton: '#f1ede0', goblin: '#8cc152', golem: '#8e9aa6', dragon: '#d7263d', lich: '#3c1f6e' }[k] };
      spr['king_' + k] = { svg: S(VB, M[k] + (k === 'lich' ? '' : crown)), w: 190, h: 224, ay: ay, debris: spr[k].debris };
    });
    spr.bat.fly = true; spr.bat.dy = -70; spr.king_bat.fly = true; spr.king_bat.dy = -40;
    spr.king_dragon.atk = 'fire'; spr.king_dragon.w = 230; spr.king_dragon.h = 271;
    spr.king_lich.atk = 'beam'; spr.king_lich.beamCol = '#6dffb3';
    return {
      playerY: 254, trail: 'dust', dustCol: 'rgba(160,140,120,.5)', attack: 'slash', slashCol: '#ffffff', enemyAtk: 'lunge', bossAtk: 'lunge',
      death: 'poof', dodge: 'jump', muzzle: [40, -70], aura: '#ffd34d', bossRight: 150,
      verbs: { obstacle: 'Answer right to jump the trap!', enemy: 'Answer right to strike!', boss: 'Answer right to hit the boss!' },
      dodgeWords: ['NICE JUMP!', 'AGILE!', 'HOP!'],
      sprites: spr, obstacles: ['spikes', 'boulder'],
      pickEnemy: function (st, i) { var m = key[st == null ? 3 : Math.min(st, 4)]; return i % 3 === 2 ? ['bat', 'slime', 'skeleton'][i % 3 === 2 ? (i >> 1) % 3 : 0] : m; },
      boss: function (st) { return 'king_' + key[st == null ? 3 : st]; },
      bossName: function (st) { return names[st == null ? 3 : st]; },
      bg: [{ t: 'bricks', c: '#3b3346', line: '#2a2433', h: 254, speed: .45 }, { t: 'torches', y: 110, speed: .45, every: 380 },
        { t: 'floor', y: 254, c: '#241d2c', top: '#4d4459', tiles: 'rgba(255,255,255,.07)' }]
    };
  })(),
  music: (function () {
    var mel = 'D4 - - A4 - - G4 F4 | E4 - - C#4 - - D4 E4 | F4 - - E4 - - D4 C4 | D4 - - - A3 - - - | D4 - - A4 - - Bb4 A4 | G4 - - F4 - - E4 F4 | G4 - F4 E4 - D4 C#4 - | D4 - - - - - . .';
    var ch = ['D3+F3+A3', 'C#3+E3+A3', 'D3+F3+Bb3', 'D3+F3+A3', 'D3+F3+A3', 'D3+G3+Bb3', 'C#3+E3+A3', 'D3+F3+A3'];
    var rt = ['D2', 'A1', 'Bb1', 'D2', 'D2', 'G1', 'A1', 'D2'];
    function oct(s, k) { return s.replace(/([A-G][#b]?)(\d)/g, function (m, n, o) { return n + (+o + k); }); }
    return {
      step: .23, vol: .5, dvol: .42,
      tracks: [
        { seq: mel, wave: 'square', vol: .06, s: .6, d: .15, r: .1, cut: 2200 },
        { seq: ch.map(function (c) { return c + ' - - - - - - -'; }).join(' '), wave: 'triangle', vol: .035, a: .08, s: .8, r: .3 },
        { seq: rt.map(function (r) { return r + ' . ' + r + ' . ' + r + ' . ' + r + ' .'; }).join(' '), wave: 'triangle', vol: .16, s: .3, d: .12 },
        { lvl: 2, seq: oct(mel, -1), wave: 'triangle', vol: .05, s: .6, d: .15, r: .1 },
        { lvl: 3, seq: oct(mel, 1), wave: 'sine', vol: .04, s: .5, d: .12, r: .1, echo: true },
        { lvl: 3, seq: rt.map(function (r) { return Array(9).join(r + ' ').trim(); }).join(' '), wave: 'sawtooth', vol: .03, cut: 500, s: .5, d: .05 }
      ],
      drums: ['', Array(9).join('k . . . k . . . '), Array(8).join('k . s . k k s . ') + 'k . s s s s s s', Array(8).join('k . s k k k s s ') + 's s s s s s s s']
    };
  })(),
  css: css
};
var st = document.createElement('style'); st.textContent = T.css; document.head.append(st);
return T;
})();
