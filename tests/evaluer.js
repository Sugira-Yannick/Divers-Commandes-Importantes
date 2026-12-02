/* Mesure la qualité de la recherche sur tests/requetes.js.
   Usage : node tests/evaluer.js [moteur]   (moteur = chemin d'un module exportant chercher(q, fiches)) */
const fs = require('fs'), path = require('path');
global.window = {};
for (const f of fs.readdirSync(path.join(__dirname, '..', 'data')).filter(f => f.endsWith('.js'))) eval(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));
const FICHES = window.CMD.fiches, REQ = require(process.argv.includes('--controle') ? './requetes-controle.js' : './requetes.js');
let chercher;
const moteur = process.argv.slice(2).find(a => !a.startsWith('-'));
if (moteur) chercher = require(path.resolve(moteur)).chercher;
else {
  // copie fidèle de la recherche actuelle d'assets/commandes.js
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const txt = f => norm([f.t, f.g, f.src, f.comprendre, f.quand, f.attention, f.verifier, f.scenario].concat(
    (f.l || []).map(x => [x.c, x.q, x.b, x.code, x.w, (x.o || []).map(o => o.join(' ')).join(' ')].join(' '))).join(' '));
  FICHES.forEach(f => f._txt = txt(f));
  chercher = (q, liste) => {
    const mots = norm(q).split(/\s+/).filter(Boolean);
    return liste.map(f => {
      if (!mots.every(m => f._txt.includes(m))) return null;
      const s = mots.reduce((a, m) => a + (norm(f.t).includes(m) ? 5 : 0) + (norm(f.g).includes(m) ? 2 : 0), 0);
      return { f, s: s + 1 };
    }).filter(Boolean).sort((a, b) => b.s - a.s);
  };
}
let ok1 = 0, ok5 = 0; const rates = [];
for (const [q, attendu] of REQ) {
  const r = chercher(q, FICHES).slice(0, 5).map(x => x.f.id);
  const rang = r.findIndex(id => attendu.includes(id));
  if (rang === 0) ok1++;
  if (rang >= 0) ok5++; else rates.push(`  ✗ « ${q} » → ${r.length ? r.slice(0, 3).join(', ') : 'aucun résultat'}`);
}
console.log(`${REQ.length} requêtes · trouvée en 1re position : ${ok1} (${Math.round(ok1 / REQ.length * 100)} %) · dans le top 5 : ${ok5} (${Math.round(ok5 / REQ.length * 100)} %)`);
if (process.argv.includes('-v') || !moteur) console.log(rates.join('\n'));
