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
  currency: 'Valuation', currencyIcon: '💰', stageWord: 'Milestone', comboWord: 'DEAL STREAK', lives: 0, mapUp: true,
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
  scene: (function () {
    var root, n, W, slotW, users;
    return {
      init: function (el, ctx) {
        root = el; n = ctx.n; W = ctx.W || 800; slotW = Math.min(44, (W - 230) / n); users = 0;
        el.innerHTML = '<svg viewBox="0 0 ' + W + ' 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="g10ss" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#a5c8ff"/><stop offset="1" stop-color="#ffe0c2"/></linearGradient></defs>' +
          '<rect width="' + W + '" height="170" fill="url(#g10ss)"/><g id="g10sun" style="transform:translate(40px,40px)"><circle r="18" fill="#ffd34d"/></g>' +
          '<g id="g10city"></g><rect y="150" width="' + W + '" height="20" fill="#2d3436"/><path d="M0 160 H' + W + '" stroke="#fdcb6e" stroke-width="2" stroke-dasharray="14 10"/>' +
          '<rect x="' + (W - 196) + '" y="16" width="180" height="64" rx="12" fill="#fff" opacity=".92"/><text x="' + (W - 182) + '" y="38" font-size="12" font-weight="800" fill="#636e72">ACTIVE USERS</text>' +
          '<text id="g10users" x="' + (W - 182) + '" y="68" font-size="26" font-weight="900" fill="#2d6cdf" font-family="Sora,sans-serif">0</text>' +
          '<g class="g10-fw"><g transform="translate(' + (W * .3) + ' 50)"><circle r="30" fill="none" stroke="#ff5a5f" stroke-width="4" stroke-dasharray="4 8"/></g></g>' +
          '<g class="g10-fw" style="animation-delay:.4s"><g transform="translate(' + (W * .55) + ' 40)"><circle r="26" fill="none" stroke="#00b894" stroke-width="4" stroke-dasharray="4 8"/></g></g>' +
          '<text class="g10-banner" id="g10ban" x="' + (W / 2) + '" y="110" text-anchor="middle" font-size="34" font-weight="900" fill="#fff" stroke="#2d3436" stroke-width="6" paint-order="stroke" font-family="Sora,sans-serif"></text></svg>';
      },
      answer: function (ok, i, ctx) {
        var city = root.querySelector('#g10city'), x = 16 + i * slotW, w = slotW - 6;
        var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        if (ok) { var hgt = 46 + ((i * 47 + 13) % 70); g.innerHTML = building(x, 150, w, hgt, PAL[i % PAL.length], i, 'g10-rise'); users += 1000 + ((i * 731) % 900); }
        else { g.innerHTML = '<g class="g10-cone"><path d="M' + (x + w / 2) + ' 118 L' + (x + w / 2 + 10) + ' 150 L' + (x + w / 2 - 10) + ' 150Z" fill="#ff7f11"/><rect x="' + (x + w / 2 - 7) + '" y="134" width="14" height="4" fill="#fff"/></g>'; root.classList.remove('g10-shake'); void root.offsetWidth; root.classList.add('g10-shake'); }
        city.append(g);
        root.querySelector('#g10users').textContent = users.toLocaleString('en-US');
        var f = (i + 1) / n; root.querySelector('#g10sun').style.transform = 'translate(' + (40 + f * (W - 280)) + 'px,' + (40 - Math.sin(f * Math.PI) * 22) + 'px)';
      },
      finish: function (ctx, s) {
        var b = root.querySelector('#g10ban');
        if (s >= 1) { b.textContent = s === 3 ? '🔔 IPO! UNICORN!' : 'FUNDED! 🚀'; root.classList.add('g10-ipo'); }
        else { b.textContent = 'PIVOT TIME…'; root.classList.add('g10-pivot'); }
      }
    };
  })(),
  music: (function () {
    var C = ['C4+E4+G4', 'B3+D4+G4', 'A3+C4+E4', 'A3+C4+F4'], R = [['C3', 'C4'], ['G2', 'G3'], ['A2', 'A3'], ['F2', 'F3']], comp = [], bass = [];
    for (var b = 0; b < 8; b++) { var c = C[b % 4], r = R[b % 4]; comp.push(c + ' . . ' + c + ' . . ' + c + ' .'); bass.push(r[0] + ' . . ' + r[0] + ' . . ' + r[1] + ' .'); }
    var mel = 'E5 - G5 - E5 D5 C5 - | D5 - - B4 - D5 G5 - | C5 - E5 - A5 - G5 E5 | F5 - - E5 - D5 C5 - | E5 - G5 - C6 - B5 G5 | A5 - G5 - D5 - - - | E5 - C5 - A4 - C5 E5 | D5 - - C5 - - . .';
    return {
      step: .28, vol: .5, dvol: .35,
      tracks: [
        { seq: mel, wave: 'sine', vol: .1, s: .75, d: .1, r: .15 },
        { seq: mel, wave: 'triangle', vol: .025, s: .6, d: .1, r: .1 },
        { seq: comp.join(' '), wave: 'triangle', vol: .045, s: .25, d: .25, r: .1, cut: 2400 },
        { seq: bass.join(' '), wave: 'triangle', vol: .16, s: .5, d: .2 }
      ],
      drums: Array(9).join('k . h . s . h k ')
    };
  })(),
  css: css
};
var st = document.createElement('style'); st.textContent = T.css; document.head.append(st);
return T;
})();
