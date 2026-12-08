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
  currency: 'Power', currencyIcon: '⚡', stageWord: 'Server', comboWord: 'x CHAIN', lives: 0,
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
  scene: (function () {
    var root, n, W, logEl, lines = [];
    function log(t) { lines.push(t); lines = lines.slice(-2); logEl.innerHTML = ''; lines.forEach(function (l, k) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'text'); e.setAttribute('x', 20); e.setAttribute('y', 130 + k * 17); e.setAttribute('font-family', 'monospace'); e.setAttribute('font-size', 13); e.setAttribute('fill', l.indexOf('DENIED') >= 0 || l.indexOf('FAILED') >= 0 ? RED : NEON); e.textContent = l; logEl.append(e); }); }
    return {
      init: function (el, ctx) {
        root = el; n = ctx.n; W = ctx.W || 800; lines = [];
        var area = W - 230, w = Math.min(30, area / n - 4), s = '';
        for (var k = 0; k < n; k++) s += '<g class="g9-node" id="g9n' + k + '" transform="translate(' + (20 + k * (w + 4)) + ' 44)"><rect class="b" width="' + w + '" height="56" rx="4" fill="#2a0f1e" stroke="' + RED + '" stroke-width="2"/><rect x="' + (w / 2 - 3) + '" y="8" width="6" height="6" fill="' + RED + '"/>' + (w > 16 ? '<text x="' + (w / 2) + '" y="46" text-anchor="middle" font-family="monospace" font-size="10" fill="#cfe3ff">' + (k + 1) + '</text>' : '') + '</g>';
        el.innerHTML = '<svg viewBox="0 0 ' + W + ' 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="' + W + '" height="170" fill="#060b16"/>' + grid(W, 170, 110) +
          '<text x="20" y="30" font-family="monospace" font-size="13" fill="' + CY + '">// ' + ctx.title.toUpperCase() + ' — decrypt all blocks</text>' + s +
          '<rect class="g9-scan" x="10" y="40" width="' + area + '" height="4" fill="' + NEON + '"/>' +
          '<g id="g9log"></g>' +
          '<g id="g9virus" style="transform:translate(' + (W - 110) + 'px,82px)"><g class="g9-pulse">' + virus(1) + '</g></g>' +
          '<text class="g9-win" x="' + (W - 110) + '" y="156" text-anchor="middle" font-family="monospace" font-size="14" font-weight="900" fill="' + NEON + '">VIRUS DELETED</text></svg>';
        logEl = el.querySelector('#g9log'); log('> boot sequence started_');
      },
      answer: function (ok, i, ctx) {
        var nd = root.querySelector('#g9n' + i);
        if (nd) { var b = nd.querySelector('rect.b'); b.setAttribute('fill', ok ? '#0c3324' : '#3a0a16'); b.setAttribute('stroke', ok ? NEON : RED); nd.querySelectorAll('rect')[1].setAttribute('fill', ok ? NEON : MG); }
        var sc = Math.max(.25, 1 - .75 * ctx.correct / n);
        root.querySelector('#g9virus').style.transform = 'translate(' + (W - 110) + 'px,82px) scale(' + sc + ')';
        var cls = ok ? 'g9-ok' : 'g9-glitch';
        root.classList.remove('g9-ok', 'g9-glitch'); void root.offsetWidth; root.classList.add(cls);
        setTimeout(function () { root.classList.remove(cls); }, 700);
        log(ok ? '> block ' + (i + 1) + ' decrypted ........ [OK]' : '> block ' + (i + 1) + ' ACCESS DENIED ... retry later');
      },
      finish: function (ctx, s) {
        if (s >= 1) { root.querySelector('#g9virus').style.transform = 'translate(' + (W - 110) + 'px,82px) scale(0)'; root.classList.add('g9-done'); log('> SYSTEM RESTORED. ' + ctx.correct + '/' + n + ' blocks clean.'); }
        else log('> REBOOT FAILED — try again.');
      }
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
    var rest = Array(65).join('. ');
    var lead = rest + 'E5 - - - D5 - C5 - B4 - C5 - - - A4 - | A4 - - - C5 - D5 - C5 - - - A4 - G4 - | G4 - - - E5 - - - D5 - C5 - D5 - E5 - | D5 - - - - - B4 - G4 - - - . . . .';
    return {
      step: .121, vol: .62, dvol: .4, echo: .363,
      tracks: [
        { seq: bass.join(' '), wave: 'sawtooth', vol: .07, s: .5, d: .08, r: .03, cut: 650 },
        { seq: arp.join(' '), wave: 'square', vol: .022, s: .3, d: .06, r: .03, cut: 2600, echo: true },
        { seq: lead, wave: 'sawtooth', vol: .04, s: .75, d: .1, r: .12, det: 9, cut: 3200, echo: true }
      ],
      drums: 'k . h . . . h . k . h . . . h . | k . h . . . h . k . h . . . h h | ' + Array(7).join('k . h . s . h . k . h k s . h h ')
    };
  })(),
  css: css
};
var st = document.createElement('style'); st.textContent = T.css; document.head.append(st);
return T;
})();
