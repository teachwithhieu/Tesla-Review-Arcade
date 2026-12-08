window.THEME = (function () {
var C = { sea1: '#1d8fc4', sea2: '#14709e', sea3: '#0d5578', sand: '#f3d38b', sand2: '#e0b45e', wood: '#8a5a2b', wood2: '#6b4220', gold: '#ffc61a' };
function ship(x, y, s) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<path d="M-70 0 L70 0 L52 34 L-54 34 Z" fill="' + C.wood + '" stroke="' + C.wood2 + '" stroke-width="4"/>' +
    '<rect x="-60" y="8" width="120" height="6" fill="' + C.wood2 + '"/>' +
    '<circle cx="-30" cy="22" r="4" fill="#3b2410"/><circle cx="0" cy="22" r="4" fill="#3b2410"/><circle cx="30" cy="22" r="4" fill="#3b2410"/>' +
    '<rect x="-4" y="-96" width="8" height="98" fill="' + C.wood2 + '"/>' +
    '<path d="M6 -88 Q52 -64 6 -34 Z" fill="#fffaf0" stroke="#e8dcc0" stroke-width="2"/>' +
    '<path d="M-6 -80 Q-56 -52 -6 -18 Z" fill="#fffaf0" stroke="#e8dcc0" stroke-width="2"/>' +
    '<path d="M4 -96 L34 -104 L4 -112 Z" fill="#d7263d"/>' +
    '<circle cx="-30" cy="-50" r="9" fill="#2b2b2b" opacity=".85"/><circle cx="-33" cy="-52" r="2" fill="#fff"/><circle cx="-27" cy="-52" r="2" fill="#fff"/>' +
    '</g>';
}
function palm(x, y, s) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<path d="M0 0 Q6 -40 -4 -80" stroke="#8a5a2b" stroke-width="9" fill="none" stroke-linecap="round"/>' +
    '<g fill="#2fa84f"><path d="M-4 -80 Q-40 -96 -62 -70 Q-34 -80 -4 -78Z"/><path d="M-4 -80 Q30 -104 58 -78 Q28 -86 -4 -78Z"/><path d="M-4 -80 Q-24 -112 -6 -124 Q-8 -100 -2 -80Z"/><path d="M-4 -80 Q16 -110 36 -112 Q14 -98 -2 -80Z"/></g>' +
    '<circle cx="-8" cy="-76" r="5" fill="#6b4220"/><circle cx="2" cy="-74" r="5" fill="#6b4220"/></g>';
}
function chest(x, y, s, open) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
    '<rect x="-24" y="-18" width="48" height="26" rx="3" fill="' + C.wood + '" stroke="#4a2c10" stroke-width="3"/>' +
    '<g class="lid" style="transform-origin:-24px -18px;transition:transform .6s cubic-bezier(.3,1.6,.5,1)' + (open ? ';transform:rotate(-38deg)' : '') + '">' +
    '<path d="M-24 -18 Q0 -38 24 -18 Z" fill="#a8702f" stroke="#4a2c10" stroke-width="3"/></g>' +
    '<rect x="-4" y="-14" width="8" height="10" fill="' + C.gold + '" stroke="#8a6200" stroke-width="1.5"/>' +
    '<g class="loot" opacity="' + (open ? 1 : 0) + '" style="transition:opacity .4s .3s"><circle cx="-10" cy="-22" r="6" fill="' + C.gold + '"/><circle cx="4" cy="-26" r="6" fill="#ffd84d"/><circle cx="14" cy="-20" r="5" fill="' + C.gold + '"/><path d="M-2 -36 l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#fff6b0"/></g></g>';
}
function waves(w, y, cls) {
  var d = 'M0 ' + y; for (var x = 0; x <= w * 2; x += 60) d += ' q15 -10 30 0 t30 0';
  var fill = { 'g6-wave1': C.sea1, 'g6-wave2': C.sea2, 'g6-wave3': C.sea3 }[cls];
  return '<path class="' + cls + '" fill="' + fill + '" d="' + d + ' V' + (y + 400) + ' H0 Z"/>';
}
var css = '' +
  '.g6-wave1{fill:' + C.sea1 + ';animation:g6w 7s linear infinite}.g6-wave2{fill:' + C.sea2 + ';animation:g6w 11s linear infinite reverse}.g6-wave3{fill:' + C.sea3 + ';animation:g6w 9s linear infinite}' +
  '@keyframes g6w{from{transform:translateX(0)}to{transform:translateX(-60px)}}' +
  '.g6-bob{animation:g6bob 3s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes g6bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(6px) rotate(2deg)}}' +
  '.g6-cloud{animation:g6cl 40s linear infinite}@keyframes g6cl{from{transform:translateX(-200px)}to{transform:translateX(1300px)}}' +
  '.g6-gull{animation:g6g 6s ease-in-out infinite}@keyframes g6g{0%,100%{transform:translate(0,0)}50%{transform:translate(30px,-12px)}}' +
  '#g6ship{transition:transform 1s cubic-bezier(.4,1.4,.5,1)}' +
  '.g6-storm .g6-dark{opacity:.55}.g6-dark{opacity:0;transition:opacity .25s}.g6-bolt{opacity:0}.g6-storm .g6-bolt{animation:g6bolt .6s}' +
  '@keyframes g6bolt{0%,40%,100%{opacity:0}10%,30%,60%{opacity:1}}' +
  '.g6-storm #g6shipin{animation:g6rock .6s}@keyframes g6rock{0%,100%{transform:rotate(0)}25%{transform:rotate(-9deg)}75%{transform:rotate(7deg)}}' +
  '.g6-coin{position:fixed;font-size:26px;pointer-events:none;z-index:57;animation:g6coin 1s ease-out forwards}@keyframes g6coin{from{transform:translateY(0) scale(.6);opacity:1}to{transform:translateY(-90px) scale(1.2);opacity:0}}';

var T = {
  id: 'g6', title: 'Treasure Island Quest', tagline: 'Sail the seven islands of ICT & Technology. Answer right to fill your chest with gold!',
  startLabel: 'Set Sail!', mapTitle: '🗺 The Treasure Map', mapHint: 'Tip: every island gives up to 3 stars. Boss islands use the written questions.',
  currency: 'Gold', currencyIcon: '🪙', stageWord: 'Island', comboWord: 'in a row, matey', lives: 3, livesIcon: '\u2764\uFE0F', koTitle: 'Ship sunk!', koText: 'Your ship took 3 hits. Patch the hull and sail on?', reviveLabel: '\u2693 Repair ship',
  lifeline: { name: 'Parrot Hint', icon: '🦜' },
  stageNames: ['Coral Cove', 'Parrot Point', 'Kraken Reef', 'Monkey Bay', 'Lighthouse Rock', 'Skull Rock', 'Treasure Vault'],
  bossIntro: 'BOSS ISLAND! These come from the written questions. Pick the answer that would earn full marks.',
  howto: 'Choose an island on the map. Each correct answer sails your ship closer to the treasure.',
  confetti: ['#ffc61a', '#ff6b35', '#2ec4b6', '#ffffff', '#e71d36'],
  sfx: { wave: 'triangle' },
  mapPath: { color: '#7a2e12', width: 4, dash: '2 12' },
  say: {
    good: ['Arr, spot on!', 'Shiver me timbers — correct!', 'Gold for ye, matey!', 'Treasure found!', 'A true navigator!'],
    bad: ['Blimey! Not this time.', 'Wrong course, sailor!', 'A wave hit us — read why!', 'Arr… check the map below.'],
    clear: ['Island conquered!', 'Treasure claimed!', 'Ahoy, champion!'],
    fail: ['The storm won this time!', 'Back to the harbour, matey!']
  },
  hero: function () {
    var clouds = '<g class="g6-cloud" opacity=".9"><g fill="#fff"><ellipse cx="0" cy="70" rx="60" ry="22"/><ellipse cx="40" cy="58" rx="40" ry="24"/><ellipse cx="-36" cy="62" rx="30" ry="18"/></g></g>' +
      '<g class="g6-cloud" style="animation-duration:60s;animation-delay:-25s" opacity=".8"><g fill="#fff"><ellipse cx="0" cy="120" rx="70" ry="20"/><ellipse cx="44" cy="108" rx="38" ry="22"/></g></g>';
    return '<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<linearGradient id="g6sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc8f5"/><stop offset="1" stop-color="#d8f6ff"/></linearGradient>' +
      '<radialGradient id="g6sun"><stop offset="0" stop-color="#fff7c2"/><stop offset=".5" stop-color="#ffd84d"/><stop offset="1" stop-color="#ffd84d" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="1200" height="460" fill="url(#g6sky)"/><circle cx="980" cy="90" r="120" fill="url(#g6sun)"/><circle cx="980" cy="90" r="44" fill="#ffe066"/>' + clouds +
      '<g class="g6-gull" stroke="#33475b" stroke-width="3" fill="none"><path d="M300 90 q10 -10 20 0 q10 -10 20 0"/><path d="M350 120 q8 -8 16 0 q8 -8 16 0"/></g>' +
      '<g transform="translate(900 300)"><ellipse cx="0" cy="40" rx="230" ry="60" fill="' + C.sand2 + '"/><ellipse cx="0" cy="30" rx="200" ry="50" fill="' + C.sand + '"/>' + palm(-60, 30, 1.4) + palm(60, 36, 1.1) + chest(10, 40, 1.6, true) + '</g>' +
      waves(1200, 330, 'g6-wave1') +
      '<g class="g6-bob" style="transform-origin:420px 330px">' + ship(420, 320, 1.6) + '</g>' +
      waves(1200, 370, 'g6-wave2') + waves(1200, 410, 'g6-wave3') +
      '<g transform="translate(140 410)">' + '<g transform="scale(1.4)">' + parrot('happy') + '</g></g>' +
      '</svg>';
  },
  avatar: function (mood) { return '<svg viewBox="-60 -60 120 120" aria-hidden="true">' + parrot(mood) + '</svg>'; },
  nodeIcon: function (st, i, stars) {
    var boss = st.k === 'boss';
    var top = boss ? '<path d="M-26 -6 Q-28 -48 0 -52 Q28 -48 26 -6 Z" fill="#9aa5ad" stroke="#5c666e" stroke-width="3"/><circle cx="-10" cy="-30" r="7" fill="#2b2b2b"/><circle cx="10" cy="-30" r="7" fill="#2b2b2b"/><path d="M-8 -14 h16" stroke="#2b2b2b" stroke-width="4"/>' : palm(-6, 0, .55);
    var flag = stars ? '<rect x="20" y="-46" width="3" height="40" fill="#4a2c10"/><path d="M23 -46 l22 7 -22 7z" fill="#e71d36"/>' : '';
    return '<svg viewBox="-60 -60 120 120"><ellipse cx="0" cy="14" rx="56" ry="24" fill="#5fd0f0" opacity=".6"/><ellipse cx="0" cy="8" rx="44" ry="18" fill="' + C.sand2 + '"/><ellipse cx="0" cy="4" rx="38" ry="14" fill="' + C.sand + '"/>' + top + (i === 6 ? chest(0, 4, .9, stars > 0) : '') + flag + '</svg>';
  },
  action: (function () {
    var S = window.ActionGame.svg;
    var pir = ship(0, 0, 1).replace(/#fffaf0/g, '#3b3b46').replace(/#e8dcc0/g, '#22222a').replace('#d7263d', '#111').replace('fill="#2b2b2b"', 'fill="#f1f1f1"').replace(/fill="#fff"\/>/g, 'fill="#111"/>');
    var kraken = '<g fill="#9b59b6" stroke="#4a1a5e" stroke-width="5">' +
      '<path d="M-62 4 Q-130 -30 -108 -118 Q-100 -150 -72 -142 Q-96 -112 -86 -62 Q-74 -20 -40 6Z"/><path d="M62 4 Q130 -30 108 -118 Q100 -150 72 -142 Q96 -112 86 -62 Q74 -20 40 6Z"/>' +
      '<path d="M-30 8 Q-70 -40 -40 -70 Q-48 -40 -14 8Z"/><path d="M30 8 Q70 -40 40 -70 Q48 -40 14 8Z"/></g>' +
      '<g fill="#d7a8e8"><circle cx="-100" cy="-96" r="5"/><circle cx="-94" cy="-70" r="5"/><circle cx="100" cy="-96" r="5"/><circle cx="94" cy="-70" r="5"/></g>' +
      '<path d="M-64 10 Q-74 -118 0 -140 Q74 -118 64 10Z" fill="#8e44ad" stroke="#4a1a5e" stroke-width="6"/>' +
      '<g fill="#b57edc"><circle cx="-28" cy="-108" r="9"/><circle cx="30" cy="-116" r="6"/><circle cx="10" cy="-88" r="5"/></g>' +
      '<ellipse cx="-24" cy="-52" rx="17" ry="20" fill="#fff"/><ellipse cx="24" cy="-52" rx="17" ry="20" fill="#fff"/><circle cx="-20" cy="-48" r="9" fill="#111"/><circle cx="20" cy="-48" r="9" fill="#111"/>' +
      '<path d="M-44 -78 L-8 -66 M44 -78 L8 -66" stroke="#2b0b3a" stroke-width="7" stroke-linecap="round"/><path d="M-22 -14 Q0 -2 22 -14" stroke="#2b0b3a" stroke-width="5" fill="none"/>';
    var shark = '<path d="M-60 6 Q-20 -22 40 -6 Q66 2 70 6Z" fill="#8a9aa8" stroke="#4f5b66" stroke-width="3"/><path d="M0 -10 L18 -56 L34 -8Z" fill="#7d8a96" stroke="#4f5b66" stroke-width="3"/>' +
      '<path d="M-60 6 L-44 -4 L-40 8Z" fill="#fff"/><path d="M-56 4 l4 -5 4 5 4 -5 4 5" stroke="#fff" stroke-width="2" fill="none"/><circle cx="-36" cy="-4" r="3" fill="#111"/>';
    var rock = '<path d="M-55 20 L-40 -30 L-15 -50 L5 -35 L25 -58 L48 -20 L58 20Z" fill="#7d8a96" stroke="#4f5b66" stroke-width="4"/><path d="M-30 -20 L-12 -40 L0 -20Z" fill="#9aa8b4"/><path d="M15 -30 L28 -48 L36 -18Z" fill="#9aa8b4"/><ellipse cx="0" cy="18" rx="66" ry="8" fill="#e8f7ff" opacity=".8"/>';
    var mine = '<path d="M0 14 V40" stroke="#555" stroke-width="4" stroke-dasharray="4 3"/>' + (function () { var s = ''; for (var a = 0; a < 8; a++) { var r = a * Math.PI / 4; s += '<path d="M' + (Math.cos(r) * 24).toFixed(1) + ' ' + (-20 + Math.sin(r) * 24).toFixed(1) + ' L' + (Math.cos(r) * 36).toFixed(1) + ' ' + (-20 + Math.sin(r) * 36).toFixed(1) + '" stroke="#333" stroke-width="7" stroke-linecap="round"/>'; } return s; })() +
      '<circle cx="0" cy="-20" r="27" fill="#2b2b2b" stroke="#111" stroke-width="3"/><circle cx="-9" cy="-29" r="7" fill="#fff" opacity=".25"/><circle cx="0" cy="-20" r="7" fill="#e63946"/>';
    return {
      playerY: 238, trail: 'wake', muzzle: [52, -34], attack: 'cannon', enemyAtk: 'cannon', bossAtk: 'lunge', death: 'sink', dodge: 'jump',
      aura: '#ffd34d', auraRGBA: 'rgba(255,211,77,', shotCol: '#1b1b1b', bossRight: 150,
      verbs: { obstacle: 'Answer right to leap over it!', enemy: 'Answer right to fire the cannons!', boss: 'Answer right to blast the boss!' },
      dodgeWords: ['WHOOSH!', 'NICE JUMP!', 'SMOOTH SAILING!'],
      sprites: {
        player: { svg: S('-78 -116 156 156', ship(0, 0, 1)), w: 122, h: 122, ay: .885 },
        pirate: { svg: S('-78 -116 156 156', pir), w: 122, h: 122, ay: .885, flip: true, float: true, debris: '#6b4220', death: 'sink' },
        flagship: { svg: S('-78 -116 156 156', pir), w: 200, h: 200, ay: .885, flip: true, float: true, debris: '#6b4220', atk: 'cannon' },
        shark: { svg: S('-72 -62 144 76', shark), w: 118, h: 62, ay: .9, atk: 'lunge', debris: '#9aa5ad' },
        rock: { svg: S('-70 -64 140 92', rock), w: 100, h: 66, ay: .85, debris: '#7d8a96' },
        mine: { svg: S('-45 -62 90 106', mine), w: 64, h: 75, ay: .75, float: true, debris: '#333' },
        kraken: { svg: S('-120 -150 240 172', kraken), w: 230, h: 165, ay: .9, debris: '#8e44ad', atk: 'lunge' }
      },
      obstacles: ['rock', 'mine'], enemies: ['pirate', 'shark', 'pirate'],
      boss: function (st) { return st != null && st >= 5 ? 'kraken' : 'flagship'; },
      bossName: function (st) { return st != null && st >= 5 ? 'THE KRAKEN' : 'CAPTAIN REDBEARD'; },
      bg: [{ t: 'sky', c: ['#58c4f2', '#bfeeff'] }, { t: 'sun', x: .8, y: 58, r: 24, c: '#ffe066' }, { t: 'clouds', speed: .05, y: 28, n: 5, c: 'rgba(255,255,255,.95)' },
        { t: 'hills', speed: .15, base: 224, amp: 60, c: '#2f8f5b', island: true, seed: 3 }, { t: 'waves', y: 224, c: '#3bb0e0', amp: 2, speed: .3 }],
      fg: [{ t: 'waves', y: 240, c: 'rgba(29,143,196,.93)', amp: 5, speed: 1, foam: true }, { t: 'waves', y: 262, c: '#14709e', amp: 6, speed: 1.3 }, { t: 'waves', y: 284, c: '#0d5578', amp: 7, speed: 1.6 }]
    };
  })(),
  music: (function () {
    var mel = 'D4 - - F4 - A4 | D5 - C5 A4 - F4 | G4 - - Bb4 - G4 | A4 - - - - . | D4 - - F4 - A4 | C5 - A4 G4 - E4 | E4 - F4 E4 - C#4 | D4 - - - - . ' +
              'A4 - - A4 - Bb4 | A4 - G4 F4 - D4 | G4 - - G4 - A4 | G4 - F4 E4 - . | F4 - - G4 - A4 | Bb4 - A4 G4 - F4 | E4 - D4 C#4 - E4 | D4 - - - - .';
    var up = mel.replace(/([A-G][#b]?)(\d)/g, function (m, n, o) { return n + (+o + 1); });
    var ch = ['D3+F3+A3', 'D3+F3+A3', 'G3+Bb3+D4', 'A3+C#4+E4', 'D3+F3+A3', 'F3+A3+C4', 'A3+C#4+E4', 'D3+F3+A3',
              'F3+A3+C4', 'D3+F3+A3', 'G3+Bb3+D4', 'C3+E3+G3', 'F3+A3+C4', 'G3+Bb3+D4', 'A3+C#4+E4', 'D3+F3+A3'];
    var rt = [['D3', 'A2'], ['D3', 'A2'], ['G2', 'D3'], ['A2', 'E3'], ['D3', 'A2'], ['F2', 'C3'], ['A2', 'E3'], ['D3', 'A2'],
              ['F2', 'C3'], ['D3', 'A2'], ['G2', 'D3'], ['C3', 'G2'], ['F2', 'C3'], ['G2', 'D3'], ['A2', 'E3'], ['D3', 'A2']];
    function rep(s) { return Array(17).join(s + ' '); }
    return {
      step: .2, vol: .5, dvol: .32,
      tracks: [
        { seq: mel, wave: 'triangle', vol: .14, s: .55, d: .25, r: .12 },
        { seq: rt.map(function (r) { return r[0] + ' . . ' + r[1] + ' . .'; }).join(' '), wave: 'triangle', vol: .17, s: .4, d: .18 },
        { lvl: 1, seq: ch.map(function (c) { return '. ' + c + ' ' + c + ' . ' + c + ' ' + c; }).join(' '), wave: 'square', vol: .022, cut: 1300, s: .25, d: .07, r: .04 },
        { lvl: 2, seq: mel, wave: 'square', vol: .02, s: .5, d: .2, r: .1, cut: 1800 },
        { lvl: 3, seq: up, wave: 'sine', vol: .045, s: .4, d: .15, r: .1, echo: true },
        { lvl: 3, seq: rt.map(function (r) { return r[0] + ' ' + r[0] + ' ' + r[0] + ' ' + r[1] + ' ' + r[1] + ' ' + r[1]; }).join(' '), wave: 'square', vol: .02, cut: 700, s: .4, d: .06 }
      ],
      drums: ['', rep('k . . h . .'), rep('k . h s . h'), rep('k h h s h o')]
    };
  })(),
  css: css
};
function parrot(mood) {
  var happy = mood !== 'sad';
  return '<g><path d="M-30 40 Q-40 0 -10 -24 Q20 -40 34 -10 Q44 20 20 44 Z" fill="#2fbf4a" stroke="#1d7a30" stroke-width="3"/>' +
    '<path d="M-30 40 Q-10 30 10 48 L-20 58Z" fill="#1d7a30"/>' +
    '<path d="M-6 -22 Q10 -32 28 -18 Q30 -4 18 0 Q4 -2 -6 -22Z" fill="#e63946"/>' +
    '<circle cx="10" cy="-12" r="10" fill="#fff" stroke="#1b1b1b" stroke-width="2"/>' +
    (happy ? '<circle cx="12" cy="-12" r="5" fill="#1b1b1b"/><circle cx="14" cy="-14" r="1.6" fill="#fff"/>' : '<path d="M4 -12 q6 4 12 0" stroke="#1b1b1b" stroke-width="3" fill="none"/><path d="M22 -2 q3 6 0 9 q-3 -3 0 -9" fill="#5ec8ff"/>') +
    '<path d="M26 -10 Q44 -8 40 8 Q34 2 24 2Z" fill="#ffb703" stroke="#8a5a00" stroke-width="2"/>' +
    (happy ? '<path d="M26 2 Q34 8 38 6" stroke="#8a5a00" stroke-width="2" fill="none"/>' : '') +
    '<path d="M-22 -26 L22 -26 L14 -46 Q0 -54 -14 -46 Z" fill="#1b1b1b"/><rect x="-26" y="-30" width="52" height="7" rx="3" fill="#1b1b1b"/>' +
    '<circle cx="0" cy="-38" r="5" fill="#fff"/><path d="M-4 -34 h8" stroke="#1b1b1b" stroke-width="2"/></g>';
}
var st = document.createElement('style'); st.textContent = T.css; document.head.append(st);
return T;
})();
