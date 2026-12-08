// Builds _source/src/heroes.json for the landing page (index.html) from the theme files:
// each grade's hero picture + its CSS animations, its theme music, and a few sprites for the moving background.
// Run after changing a theme:   node _source/make_heroes.js && python3 _source/build.py
const fs = require('fs'), path = require('path');
const out = {};
const BG = { 6: ['player', 'pirate', 'shark'], 7: ['player', 'ufo', 'asteroid'], 8: ['player', 'slime', 'bat'], 9: ['player', 'virus', 'worm'], 10: ['player', 'drone', 'bug'] };
for (const g of [6, 7, 8, 9, 10]) {
  let css = '';
  global.window = { ActionGame: { svg: (vb, inner) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '">' + inner + '</svg>' } };
  global.document = { createElement: () => ({ set textContent(v) { css = v; } }), head: { append() {} } };
  eval(fs.readFileSync(path.join(__dirname, 'src', `theme-g${g}.js`), 'utf8'));
  const T = window.THEME;
  out[g] = {
    svg: T.hero(),
    css: css,
    music: T.music,
    sprites: BG[g].filter(k => T.action.sprites[k]).map(k => ({ svg: T.action.sprites[k].svg, w: T.action.sprites[k].w, h: T.action.sprites[k].h, flip: !!T.action.sprites[k].flip, dir: k === 'player' ? 1 : -1 }))
  };
}
fs.writeFileSync(path.join(__dirname, 'src', 'heroes.json'), JSON.stringify(out));
console.log('heroes.json updated');
