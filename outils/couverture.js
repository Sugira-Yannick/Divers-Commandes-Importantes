// Couverture d'un domaine : node couverture.js <data/x.js> <cartes.json> "<h2>|<h2>…"   (h2 = sections d'origine ; '*' = toutes)
const fs = require('fs');
global.window = {};
eval(fs.readFileSync('data/domaines.js', 'utf8'));
for (const f of fs.readdirSync('data')) if (f !== 'domaines.js') eval(fs.readFileSync('data/' + f, 'utf8'));
const TOUTES = window.CMD.fiches, ids = new Set(); let pb = 0;
for (const f of TOUTES) { if (ids.has(f.id)) { console.log('ID EN DOUBLE', f.id); pb++; } ids.add(f.id);
  for (const k of ['id','d','g','t','type','l']) if (!f[k]) { console.log('CHAMP MANQUANT', f.id, k); pb++; }
  if (!window.CMD.domaines.some(d => d.id === f.d)) { console.log('DOMAINE INCONNU', f.id, f.d); pb++; } }
for (const f of TOUTES) for (const v of (f.voir || [])) if (!ids.has(v) && !/[|.]/.test(v)) { console.log('VOIR AUSSI CASSÉ', f.id, '->', v); pb++; }
global.window = {}; eval(fs.readFileSync(process.argv[2], 'utf8'));
const F = window.CMD.fiches;
const brut = s => s.replace(/\[\[([\s\S]+?)\]\]/g, '$1');
const norm = s => s.replace(/\s+#\s.*$/, '').replace(/^sudo /, '').replace(/\s+/g, ' ').trim();
const nouveau = new Set();
for (const f of TOUTES) for (const x of f.l) (x.code != null ? brut(x.code).split('\n') : [brut(x.c)]).forEach(l => nouveau.add(norm(l)));
const H2 = process.argv[4].split('|');
const cartes = JSON.parse(fs.readFileSync(process.argv[3], 'utf8')).filter(c => H2[0] === '*' || H2.includes(c.h2));
const manq = []; let total = 0;
for (const c of cartes) for (const l of c.code.split('\n')) { const t = l.trim(); if (!t || (t.startsWith('#') && !t.startsWith('#!'))) continue; total++; if (!nouveau.has(norm(t))) manq.push(`[${c.h3}] ${t}`); }
console.log(`${process.argv[2]} : fiches=${F.length} commandes=${F.reduce((a,f)=>a+f.l.filter(x=>x.c).length,0)} blocs=${F.reduce((a,f)=>a+f.l.filter(x=>x.code!=null).length,0)} corrections=${F.reduce((a,f)=>a+f.l.filter(x=>x.fix).length,0)} | problèmes globaux=${pb}`);
console.log(`lignes d'origine=${total} retrouvées=${total - manq.length} modifiées=${manq.length}`);
manq.forEach(m => console.log('  -', m));
