/* Explique un classement : quels termes de la requête rapportent combien de points à chaque fiche.
   Usage : node tests/expliquer.js "requête" [nombre de fiches] */
const fs = require('fs'), path = require('path');
global.window = {};
for (const f of fs.readdirSync(path.join(__dirname, '..', 'data')).filter(f => f.endsWith('.js'))) eval(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
const R = require('../assets/recherche.js'), ix = new R.Index(window.CMD.fiches), N = ix.docs.length;
const q = process.argv[2], n = +(process.argv[3] || 4);
const res = ix.chercher(q).slice(0, n);
const mots = R.mots(q).map(m => [m, R.racine(m)]);
console.log('requête :', q, '→ racines', mots.map(m => m[1]).join(' '));
for (const r of res) {
  const d = ix.docs.find(x => x.f === r.f);
  const parts = Object.keys(d.tf).filter(t => mots.some(m => t === m[1] || t.indexOf(m[1]) === 0 || m[1].indexOf(t) === 0)).map(t => t + '×' + d.tf[t].toFixed(1) + '(df ' + ix.df[t] + ')');
  console.log(`  ${r.s.toFixed(2)}  ${r.f.id.padEnd(22)} ${parts.join('  ')}`);
}
