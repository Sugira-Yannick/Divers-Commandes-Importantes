/* Vectorise les fiches pour la recherche par le sens (même principe que l'indexation d'un RAG).
   1. Découpage (chunking) : un morceau d'en-tête par fiche + un morceau par ligne de commande ou par lien.
   2. Embedding : modèle multilingual-e5-small (384 dimensions), préfixe « passage: » exigé par e5.
   3. Quantification : chaque composante (entre -1 et 1) est stockée en entier 8 bits (×127) : 4 fois plus léger.
   Sortie : data/vecteurs.bin (Int8, morceaux × 384) et data/vecteurs.js (fiche propriétaire de chaque morceau).
   Usage : cd outils && npm install && node vectoriser.mjs        (à relancer après toute modification des fiches) */
import { pipeline, env } from '@huggingface/transformers';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

export const MODELE = 'Xenova/multilingual-e5-small';
const ICI = path.dirname(fileURLToPath(import.meta.url)), DEPOT = path.join(ICI, '..');
const DOMAINES = ['domaines', 'ia', 'linux', 'reseau', 'services', 'devops', 'supervision', 'peripheriques', 'windows', 'references', 'scenarios'];

export function charger() {
  globalThis.window = {};
  for (const f of DOMAINES) (0, eval)(fs.readFileSync(path.join(DEPOT, 'data', f + '.js'), 'utf8'));
  return window.CMD.fiches;
}
const brut = s => String(s || '').replace(/\[\[([\s\S]+?)\]\]/g, '$1');
export function decouper(F) {
  const textes = [], proprio = [];
  F.forEach((f, i) => {
    textes.push([f.t, f.comprendre, f.quand, f.scenario].filter(Boolean).join('. ')); proprio.push(i);
    (f.l || []).forEach(x => { textes.push(f.t + ' : ' + [x.q, x.b, brut(x.c || '').slice(0, 200)].filter(Boolean).join(' — ')); proprio.push(i); });
    (f.liens || []).forEach(x => { textes.push(f.t + ' : ' + x.d); proprio.push(i); });
  });
  return { textes, proprio };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  env.cacheDir = path.join(ICI, '.cache-modele');
  const F = charger(), { textes, proprio } = decouper(F);
  const emb = await pipeline('feature-extraction', MODELE, { dtype: 'q8' });
  const DIM = 384, out = new Int8Array(textes.length * DIM);
  const t0 = Date.now();
  for (let i = 0; i < textes.length; i += 32) {
    const lot = textes.slice(i, i + 32).map(t => 'passage: ' + t);
    const v = (await emb(lot, { pooling: 'mean', normalize: true })).tolist();
    v.forEach((vec, j) => vec.forEach((x, d) => { out[(i + j) * DIM + d] = Math.max(-127, Math.min(127, Math.round(x * 127))); }));
  }
  fs.writeFileSync(path.join(DEPOT, 'data', 'vecteurs.bin'), Buffer.from(out.buffer));
  fs.writeFileSync(path.join(DEPOT, 'data', 'vecteurs.js'),
    '/* Généré par outils/vectoriser.mjs : fiche propriétaire de chaque morceau de data/vecteurs.bin. Ne pas modifier à la main. */\n' +
    'window.CMD = window.CMD || { domaines: [], fiches: [] };\n' +
    'window.CMD.vecteurs = ' + JSON.stringify({ modele: MODELE, dim: DIM, morceaux: textes.length, ids: proprio.map(i => F[i].id) }) + ';\n');
  console.log(`${textes.length} morceaux de ${F.length} fiches vectorisés en ${Math.round((Date.now() - t0) / 1000)} s → data/vecteurs.bin (${out.length} octets)`);
}
