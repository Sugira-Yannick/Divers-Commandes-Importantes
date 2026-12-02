/* Mesure la recherche hybride (mots + sens) exactement comme le site : vecteurs quantifiés de data/vecteurs.bin,
   fonctions sens() et fusion() d'assets/recherche.js. Les requêtes sont vectorisées avec le même modèle.
   Usage : node tests/evaluer-sens.mjs [plancher]      (nécessite cd outils && npm install) */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), DEPOT = path.join(ICI, '..');
const require = createRequire(path.join(DEPOT, 'outils', 'package.json'));
const mod = await import(pathToFileURL(require.resolve('@huggingface/transformers')).href);
const { pipeline, env } = mod.pipeline ? mod : mod.default;
env.cacheDir = path.join(DEPOT, 'outils', '.cache-modele');
globalThis.window = {};
for (const f of ['domaines', 'ia', 'linux', 'reseau', 'services', 'devops', 'supervision', 'peripheriques', 'windows', 'references', 'scenarios', 'vecteurs'])
  (0, eval)(fs.readFileSync(path.join(DEPOT, 'data', f + '.js'), 'utf8'));
const F = window.CMD.fiches, V = window.CMD.vecteurs;
const vecteurs = new Int8Array(fs.readFileSync(path.join(DEPOT, 'data', 'vecteurs.bin')).buffer.slice(0));
const R = require(path.join(DEPOT, 'assets', 'recherche.js')), ix = new R.Index(F);
const emb = await pipeline('feature-extraction', V.modele, { dtype: 'q8' });
const vec = async q => (await emb(['query: ' + q], { pooling: 'mean', normalize: true })).tolist()[0];
const planchers = process.argv[2] ? [+process.argv[2]] : [0.78, 0.80, 0.82, 0.84, 0.86];
const HORS = ['pizza margherita', 'météo demain', 'recette de crêpes', 'résultat du match de foot', 'acheter des chaussures'];
const jeux = {};
for (const jeu of ['requetes', 'requetes-controle', 'requetes-sens']) {
  const REQ = require(path.join(DEPOT, 'tests', jeu + '.js'));
  jeux[jeu] = await Promise.all(REQ.map(async ([q, att]) => ({ q, att, mots: ix.chercher(q), sens: R.sens(await vec(q), vecteurs, V.ids, V.dim) })));
}
const hors = await Promise.all(HORS.map(async q => ({ q, mots: ix.chercher(q), sens: R.sens(await vec(q), vecteurs, V.ids, V.dim) })));
for (const p of planchers) {
  const ligne = [];
  for (const [jeu, L] of Object.entries(jeux)) {
    let a = 0, b = 0;
    for (const x of L) { const top = R.fusion(x.mots, x.sens, F, 10, p).slice(0, 5).map(r => r.f.id); if (x.att.includes(top[0])) a++; if (top.some(id => x.att.includes(id))) b++; }
    ligne.push(`${jeu} ${Math.round(a / L.length * 100)}%/${Math.round(b / L.length * 100)}%`);
  }
  const bruit = hors.map(x => R.fusion(x.mots, x.sens, F, 10, p).length);
  console.log(`plancher ${p.toFixed(2)} | ${ligne.join(' · ')} | hors sujet : ${bruit.join(', ')} résultat(s)`);
}
console.log('meilleur cosinus des requêtes hors sujet :', hors.map(x => x.sens[0].s.toFixed(3)).join(', '));
