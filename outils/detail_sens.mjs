// Détail requête par requête du jeu « par le sens » : 3 premiers résultats en mots seuls et en hybride.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const DEPOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const require = createRequire(path.join(DEPOT, 'outils', 'package.json'));
const mod = await import(pathToFileURL(require.resolve('@huggingface/transformers')).href); const { pipeline, env } = mod.pipeline ? mod : mod.default;
env.cacheDir = path.join(DEPOT, 'outils', '.cache-modele'); globalThis.window = {};
for (const f of ['domaines','ia','linux','reseau','services','devops','supervision','peripheriques','windows','references','scenarios','vecteurs']) (0, eval)(fs.readFileSync(path.join(DEPOT,'data',f+'.js'),'utf8'));
const F = window.CMD.fiches, V = window.CMD.vecteurs, vec = new Int8Array(fs.readFileSync(path.join(DEPOT,'data','vecteurs.bin')).buffer.slice(0));
const R = require(path.join(DEPOT,'assets','recherche.js')), ix = new R.Index(F);
const emb = await pipeline('feature-extraction', V.modele, { dtype: 'q8' });
for (const [q, att] of require(path.join(DEPOT, 'tests', process.argv[2] || 'requetes-sens.js'))) {
  const v = (await emb(['query: ' + q], { pooling: 'mean', normalize: true })).tolist()[0];
  const m = ix.chercher(q), h = R.fusion(m, R.sens(v, vec, V.ids, V.dim), F);
  const ok = l => l.slice(0, 5).some(x => att.includes(x.f.id)) ? (att.includes(l[0] && l[0].f.id) ? '1er ' : 'top5') : ' ✗  ';
  console.log(`mots ${ok(m)} | hybride ${ok(h)} | ${q}  →  ${h.slice(0, 3).map(x => x.f.id).join(', ')}`);
}
