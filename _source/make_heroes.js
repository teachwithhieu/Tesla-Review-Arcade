// Regenerates the pictures used on the landing page (index.html) from the theme files.
// Only needed if you change a theme's hero() drawing.  Usage:  node _source/make_heroes.js && python3 _source/build.py
const fs = require('fs'), path = require('path');
const out = {};
for (const g of [6, 7, 8, 9, 10]) {
  global.window = {}; global.document = { createElement: () => ({}), head: { append() {} } };
  eval(fs.readFileSync(path.join(__dirname, 'src', `theme-g${g}.js`), 'utf8'));
  out[g] = window.THEME.hero();
}
fs.writeFileSync(path.join(__dirname, 'src', 'heroes.json'), JSON.stringify(out));
console.log('heroes.json updated');
