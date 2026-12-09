window.THEME = (function () {
var NEON = '#19ff8c', CY = '#00e5ff', MG = '#ff2bd6', RED = '#ff4d6d';
function robot(mood) {
  var sad = mood === 'sad';
  return '<g><rect x="-4" y="-62" width="8" height="16" fill="#5b6b8c"/><circle cy="-64" r="7" fill="' + (sad ? RED : NEON) + '"/>' +
    '<rect x="-46" y="-46" width="92" height="78" rx="18" fill="#1d2a44" stroke="' + CY + '" stroke-width="4"/>' +
    '<rect x="-36" y="-36" width="72" height="50" rx="10" fill="#08111f"/>' +
    (sad ? '<path d="M-24 -22 l12 12 M-12 -22 l-12 12 M12 -22 l12 12 M24 -22 l-12 12" stroke="' + RED + '" stroke-width="5" stroke-linecap="round"/><path d="M-14 6 q14 -10 28 0" stroke="' + RED + '" stroke-width="4" fill="none"/>'
      : '<rect x="-24" y="-24" width="12" height="14" rx="3" fill="' + NEON + '"/><rect x="12" y="-24" width="12" height="14" rx="3" fill="' + NEON + '"/><path d="M-16 0 q16 12 32 0" stroke="' + NEON + '" stroke-width="5" fill="none" stroke-linecap="round"/>') +
    '<rect x="-56" y="-20" width="10" height="26" rx="4" fill="#5b6b8c"/><rect x="46" y="-20" width="10" height="26" rx="4" fill="#5b6b8c"/>' +
    '<rect x="-28" y="34" width="56" height="16" rx="6" fill="#1d2a44" stroke="' + CY + '" stroke-width="3"/><circle cx="-12" cy="42" r="3" fill="' + MG + '"/><circle cy="42" r="3" fill="' + NEON + '"/><circle cx="12" cy="42" r="3" fill="' + CY + '"/></g>';
}
function rack(x, y, w, h, on) {
  var s = '<g transform="translate(' + x + ' ' + y + ')"><rect width="' + w + '" height="' + h + '" rx="6" fill="#0d1a2e" stroke="#2a4a6e" stroke-width="2"/>';
  for (var k = 8; k < h - 8; k += 14) s += '<rect x="6" y="' + k + '" width="' + (w - 12) + '" height="9" rx="2" fill="#13243d"/><circle class="g9-led" cx="' + (w - 12) + '" cy="' + (k + 4.5) + '" r="2.4" fill="' + (on ? NEON : RED) + '" style="animation-delay:' + ((k * 37) % 100) / 100 + 's"/>';
  return s + '</g>';
}
function virus(s) {
  var legs = ''; for (var a = 0; a < 8; a++) { var r = a * Math.PI / 4; legs += '<path d="M' + (Math.cos(r) * 26).toFixed(1) + ' ' + (Math.sin(r) * 26).toFixed(1) + ' L' + (Math.cos(r) * 40).toFixed(1) + ' ' + (Math.sin(r) * 40).toFixed(1) + '" stroke="' + MG + '" stroke-width="5" stroke-linecap="round"/><circle cx="' + (Math.cos(r) * 42).toFixed(1) + '" cy="' + (Math.sin(r) * 42).toFixed(1) + '" r="5" fill="' + MG + '"/>'; }
  return '<g transform="scale(' + s + ')">' + legs + '<circle r="28" fill="#3a0a3a" stroke="' + MG + '" stroke-width="5"/><path d="M-12 -6 l8 4 M12 -6 l-8 4" stroke="' + MG + '" stroke-width="4"/><circle cx="-9" cy="4" r="4" fill="' + MG + '"/><circle cx="9" cy="4" r="4" fill="' + MG + '"/><path d="M-10 14 l4 -3 4 3 4 -3 4 3 4 -3" stroke="' + MG + '" stroke-width="3" fill="none"/></g>';
}
function grid(w, h, y0) {
  var s = '<g stroke="' + CY + '" stroke-opacity=".22" stroke-width="1.5">';
  for (var i = 0; i < 14; i++) { var y = y0 + Math.pow(i / 13, 1.8) * (h - y0); s += '<path d="M0 ' + y.toFixed(1) + ' H' + w + '"/>'; }
  for (var x = -w; x <= 2 * w; x += 80) s += '<path d="M' + (w / 2) + ' ' + y0 + ' L' + x + ' ' + h + '"/>';
  return s + '</g>';
}
function binRain(w, h, n) {
  var s = '', seed = 5;
  function r() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  for (var i = 0; i < n; i++) {
    var x = (r() * w).toFixed(0), txt = ''; for (var k = 0; k < 8; k++) txt += r() < .5 ? '0' : '1';
    s += '<text class="g9-rain" x="' + x + '" y="0" font-family="monospace" font-size="16" fill="' + NEON + '" opacity="' + (r() * .35 + .15).toFixed(2) + '" writing-mode="tb" style="animation-duration:' + (4 + r() * 6).toFixed(1) + 's;animation-delay:-' + (r() * 8).toFixed(1) + 's">' + txt + '</text>';
  }
  return s;
}
var css = '' +
  '.g9-led{animation:g9blink 1.2s steps(2) infinite}@keyframes g9blink{50%{opacity:.25}}' +
  '.g9-rain{animation:g9rain linear infinite}@keyframes g9rain{from{transform:translateY(-160px)}to{transform:translateY(520px)}}' +
  '.g9-pulse{animation:g9pulse 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes g9pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}' +
  '.g9-node rect.b{transition:fill .3s,stroke .3s}' +
  '.g9-scan{opacity:0}.g9-ok .g9-scan{animation:g9scan .6s}@keyframes g9scan{0%{opacity:.9;transform:translateY(0)}100%{opacity:0;transform:translateY(90px)}}' +
  '.g9-glitch svg{animation:g9gl .45s steps(3)}@keyframes g9gl{0%{transform:translate(0)}25%{transform:translate(-6px,2px);filter:hue-rotate(90deg)}50%{transform:translate(5px,-2px)}75%{transform:translate(-3px,1px);filter:invert(.15)}100%{transform:none}}' +
  '#g9virus{transition:transform .6s cubic-bezier(.4,1.6,.5,1)}' +
  '.g9-cursor{animation:g9cur .8s steps(2) infinite}@keyframes g9cur{50%{opacity:0}}' +
  '.g9-win{opacity:0;transition:opacity .4s .3s}.g9-done .g9-win{opacity:1}';
var T = {
  id: 'g9', title: 'Cyber Defender', tagline: 'A virus has locked the school mainframe. Answer correctly to reboot every server!',
  startLabel: 'Boot Up', mapTitle: '🖥 Network Map', mapHint: 'Restore every server. The last two cores are Boss servers (written questions).',
  currency: 'Power', currencyIcon: '⚡', stageWord: 'Server', comboWord: 'x CHAIN', lives: 3, livesIcon: '\u2764\uFE0F', koTitle: 'System crash!', koText: '3 errors hit your system. Reboot and keep going?', reviveLabel: '\uD83D\uDD04 Reboot',
  lifeline: { name: 'Debugger', icon: '🔍' },
  stageNames: ['Login Gate', 'Proxy Node', 'Data Vault', 'Kernel Core', 'Firewall Hub', 'Virus Nest', 'Mainframe Core'],
  bossIntro: 'BOSS SERVER! Built from the written questions. Pick the answer that would get full marks.',
  howto: 'Choose a server on the network map. Each correct answer unlocks one block of the server and shrinks the virus.',
  confetti: [NEON, CY, MG, '#ffffff', '#ffe14d'],
  sfx: { wave: 'square' },
  mapPath: { color: CY, width: 3, dash: '8 6' },
  say: {
    good: ['ACCESS GRANTED', 'Block decrypted ✔', 'Clean code!', 'Exploit patched!', 'System stable.'],
    bad: ['ACCESS DENIED', 'Error 404: answer not found', 'Bug detected — read the log.', 'Firewall breach!'],
    clear: ['SERVER RESTORED', 'System rebooted!', 'Virus deleted!'],
    fail: ['VIRUS PERSISTS', 'Reboot failed — retry!']
  },
  hero: function () {
    return '<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<linearGradient id="g9sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#05080f"/><stop offset="1" stop-color="#0b1a33"/></linearGradient>' +
      '<radialGradient id="g9glow"><stop offset="0" stop-color="' + NEON + '" stop-opacity=".35"/><stop offset="1" stop-color="' + NEON + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="1200" height="460" fill="url(#g9sky)"/>' + binRain(1200, 460, 46) + grid(1200, 460, 300) +
      rack(120, 120, 90, 200, true) + rack(230, 160, 70, 160, false) + rack(900, 130, 90, 190, false) + rack(1010, 170, 70, 150, true) +
      '<circle cx="600" cy="200" r="190" fill="url(#g9glow)"/>' +
      '<g class="g9-pulse"><path d="M600 70 L700 110 V200 Q700 280 600 330 Q500 280 500 200 V110Z" fill="#0d1a2e" stroke="' + NEON + '" stroke-width="8"/>' +
      '<rect x="565" y="190" width="70" height="60" rx="8" fill="' + NEON + '"/><path d="M578 190 V170 Q600 140 622 170 V190" stroke="' + NEON + '" stroke-width="10" fill="none"/><circle cx="600" cy="215" r="8" fill="#05080f"/><rect x="596" y="218" width="8" height="18" fill="#05080f"/></g>' +
      '<g transform="translate(820 360)">' + virus(.9) + '</g><g transform="translate(360 370)"><g transform="scale(1.2)">' + robot('happy') + '</g></g>' +
      '<text x="600" y="420" text-anchor="middle" font-family="monospace" font-size="20" fill="' + NEON + '">&gt; mainframe.lock = TRUE <tspan class="g9-cursor">_</tspan></text></svg>';
  },
  avatar: function (mood) { return '<svg viewBox="-60 -76 120 134" aria-hidden="true">' + robot(mood) + '</svg>'; },
  nodeIcon: function (st, i, s) {
    var boss = st.k === 'boss', col = s ? NEON : (boss ? MG : CY);
    var inner = boss && !s ? virus(.6) : '<rect x="-20" y="-12" width="40" height="30" rx="6" fill="' + col + '"/><path d="M-12 -12 V-24 Q0 -40 12 -24 V-12" stroke="' + col + '" stroke-width="7" fill="none"' + (s ? ' transform="rotate(-25 12 -12)"' : '') + '/><circle cy="0" r="4" fill="#05080f"/>';
    var pins = ''; for (var k = -30; k <= 30; k += 15) pins += '<rect x="' + (k - 3) + '" y="-56" width="6" height="12" fill="#6b7a99"/><rect x="' + (k - 3) + '" y="44" width="6" height="12" fill="#6b7a99"/><rect x="-56" y="' + (k - 3) + '" width="12" height="6" fill="#6b7a99"/><rect x="44" y="' + (k - 3) + '" width="12" height="6" fill="#6b7a99"/>';
    return '<svg viewBox="-60 -60 120 120">' + pins + '<rect x="-46" y="-46" width="92" height="92" rx="12" fill="#0d1a2e" stroke="' + col + '" stroke-width="4"/>' + inner + '</svg>';
  },
  action: (function () {
    var S = window.ActionGame.svg;
    var legs = '<rect x="-22" y="50" width="12" height="20" rx="4" fill="#5b6b8c"/><rect x="10" y="50" width="12" height="20" rx="4" fill="#5b6b8c"/>';
    var fw = '<rect x="-36" y="-108" width="10" height="108" rx="3" fill="#2a4a6e"/><rect x="26" y="-108" width="10" height="108" rx="3" fill="#2a4a6e"/>' +
      (function () { var s = ''; for (var y = -96; y < -4; y += 14) s += '<rect x="-26" y="' + y + '" width="52" height="5" fill="' + RED + '"/>'; return s; })() + '<rect x="-30" y="-116" width="60" height="10" rx="3" fill="' + RED + '"/>';
    var glitch = '<rect x="-34" y="-66" width="68" height="66" rx="4" fill="#120822" stroke="' + MG + '" stroke-width="4"/><rect x="-26" y="-56" width="16" height="16" fill="' + MG + '"/><rect x="6" y="-40" width="20" height="12" fill="' + CY + '"/><rect x="-14" y="-22" width="26" height="10" fill="' + MG + '" opacity=".7"/>';
    var crown = '<path d="M-30 -48 l8 -22 12 14 10 -20 10 20 12 -14 8 22z" fill="#ffe14d" stroke="#a87a00" stroke-width="3"/>';
    var worm = virus(1).split(MG).join('#ffb020');
    return {
      doorCol: '#123a52', doorFrame: '#0b7a45', gateCol: '#13223b', playerY: 250, trail: 'dust', dustCol: 'rgba(25,255,140,.35)', attack: 'zap', beamCol: NEON, enemyAtk: 'swarm', enemyBeam: MG, bossAtk: 'swarm',
      death: 'explode', dodge: 'phase', muzzle: [30, -64], aura: NEON, auraRGBA: 'rgba(25,255,140,', powerCol: NEON, bossRight: 150,
      boomCols: [NEON, CY, '#ffffff', MG],
      verbs: { obstacle: 'Answer right to phase through!', enemy: 'Answer right to zap the virus!', boss: 'Answer right to hack the boss!' },
      dodgeWords: ['PHASED!', 'BYPASS OK', 'NO CLIP!'],
      sprites: {
        player: { svg: S('-60 -74 120 146', robot('happy') + legs), w: 84, h: 102, ay: .98 },
        firewall: { svg: S('-40 -120 80 122', fw), w: 62, h: 95, ay: .98, debris: RED, hitDx: 30 },
        glitch: { svg: S('-40 -72 80 76', glitch), w: 60, h: 57, ay: .95, debris: MG },
        virus: { svg: S('-50 -50 100 100', virus(1)), w: 74, h: 74, ay: .5, dy: -50, fly: true, debris: MG },
        worm: { svg: S('-50 -50 100 100', worm), w: 74, h: 74, ay: .5, dy: -90, fly: true, debris: '#ffb020', swarmCol: '#ffb020' },
        wormBig: { svg: S('-50 -76 100 126', worm + crown.split('#ffe14d').join('#ffb020')), w: 170, h: 214, ay: .6, dy: -80, fly: true, debris: '#ffb020', swarmCol: '#ffb020' },
        core: { svg: S('-50 -76 100 126', virus(1) + crown), w: 190, h: 239, ay: .6, dy: -80, fly: true, debris: MG }
      },
      obstacles: ['firewall', 'glitch'], enemies: ['virus', 'worm', 'virus'],
      boss: function (st) { return st != null && st >= 5 ? 'core' : 'wormBig'; },
      bossName: function (st) { return st != null && st >= 5 ? 'VIRUS CORE' : 'TROJAN WORM'; },
      bg: [{ t: 'sky', c: ['#03060d', '#0b1a33'] }, { t: 'binary', n: 40, speed: .15, c: NEON, h: 250 }, { t: 'skyline', speed: .25, base: 250, min: 50, max: 130, c: ['#0d1a2e', '#102240'], leds: [NEON, RED], seed: 4 },
        { t: 'grid', y: 250, bg: '#050a14', c: CY, edge: CY }]
    };
  })(),
  music: (function () {
    var C = [['A', 'C', 'E'], ['F', 'A', 'C'], ['C', 'E', 'G'], ['G', 'B', 'D']], ARP = [['A4', 'C5', 'E5', 'A5'], ['F4', 'A4', 'C5', 'F5'], ['C5', 'E5', 'G5', 'C6'], ['G4', 'B4', 'D5', 'G5']];
    var I = [0, 1, 2, 3, 2, 1, 0, 1, 0, 1, 2, 3, 2, 1, 2, 3], bass = [], arp = [];
    for (var b = 0; b < 8; b++) {
      var r = C[b % 4][0];
      for (var k = 0; k < 16; k++) bass.push(r + (k % 2 ? 2 : 1));
      I.forEach(function (i) { arp.push(ARP[b % 4][i]); });
    }
    var tune = 'E5 - - - D5 - C5 - B4 - C5 - - - A4 - | A4 - - - C5 - D5 - C5 - - - A4 - G4 - | G4 - - - E5 - - - D5 - C5 - D5 - E5 - | D5 - - - - - B4 - G4 - - - . . . .';
    var lead = Array(65).join('. ') + tune, lead2 = tune + ' ' + tune;
    function rep(s, n) { return Array(n + 1).join(s + ' '); }
    return {
      step: .121, vol: .62, dvol: .4, echo: .363,
      tracks: [
        { seq: bass.join(' '), wave: 'sawtooth', vol: .07, s: .5, d: .08, r: .03, cut: 650 },
        { seq: arp.join(' '), wave: 'square', vol: .022, s: .3, d: .06, r: .03, cut: 2600, echo: true },
        { lvl: 2, seq: lead, wave: 'sawtooth', vol: .04, s: .75, d: .1, r: .12, det: 9, cut: 3200, echo: true },
        { lvl: 3, seq: lead2, wave: 'square', vol: .03, s: .7, d: .1, r: .1, cut: 4000 }
      ],
      drums: ['', rep('k . h . . . h . k . h . . . h .', 8), rep('k . h . . . h . k . h . . . h h', 2) + rep('k . h . s . h . k . h k s . h h', 6), rep('k . h o s . h . k . h k s . o h', 8)]
    };
  })(),
  css: css
};
var st = document.createElement('style'); st.textContent = T.css; document.head.append(st);
return T;
})();
