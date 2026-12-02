/* Recherche par le sens (même principe que la recherche d'un RAG), activée à la demande.
   - Les fiches sont déjà vectorisées : data/vecteurs.bin (préparé par outils/vectoriser.mjs).
   - À l'activation, le navigateur télécharge le modèle multilingual-e5-small (~118 Mo, une seule fois, puis cache)
     et la bibliothèque transformers.js ; tout tourne ensuite sur cette machine, aucune requête ne part vers un serveur d'IA.
   - Pour chaque recherche, la question devient un vecteur (préfixe « query: » exigé par e5) ; les fiches les plus
     proches sont fusionnées avec la recherche par mots (Recherche.fusion, RRF). */
(function () {
  'use strict';
  var D = document, CLE = 'commandes-sens', LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1';
  var V = (window.CMD || {}).vecteurs, etat = 'eteint', vecteurs = null, extracteur = null, attente = [], abonnes = [];
  /* cochée par défaut : seul un « 0 » enregistré (le visiteur l'a décochée) la désactive */
  function lire() { try { return localStorage.getItem(CLE) !== '0'; } catch (e) { return true; } }
  function ecrire(v) { try { localStorage.setItem(CLE, v ? '1' : '0'); } catch (e) {} }

  var boites = [];
  function afficher(txt) { boites.forEach(function (b) { b.querySelector('.sens-etat').textContent = txt; b.classList.toggle('pret', etat === 'pret'); }); }

  function charger() {
    if (etat === 'pret' || etat === 'charge') return;
    if (!V) { afficher('indisponible : vecteurs absents'); return; }
    etat = 'charge'; afficher('préparation…');
    var parts = {};
    Promise.all([
      fetch('data/vecteurs.bin').then(function (r) { if (!r.ok) throw new Error('vecteurs ' + r.status); return r.arrayBuffer(); }),
      import(LIB)
    ]).then(function (res) {
      vecteurs = new Int8Array(res[0]);
      var T = res[1];
      return T.pipeline('feature-extraction', V.modele, {
        dtype: 'q8',
        progress_callback: function (p) {
          if (p.status === 'progress' && p.total) {
            parts[p.file] = [p.loaded, p.total];
            var l = 0, t = 0; Object.keys(parts).forEach(function (k) { l += parts[k][0]; t += parts[k][1]; });
            afficher('téléchargement du modèle : ' + Math.round(l / 1048576) + ' / ' + Math.round(t / 1048576) + ' Mo');
          }
        }
      });
    }).then(function (p) {
      extracteur = p; etat = 'pret'; afficher('actif : mots + sens');
      attente.splice(0).forEach(function (f) { f(); });
      abonnes.forEach(function (f) { f(); });
    }).catch(function (e) {
      etat = 'erreur'; afficher('échec du chargement (' + (e && e.message || e) + ') : recherche par mots seule');
    });
  }

  function scores(q) {
    return new Promise(function (ok, ko) {
      function go() {
        extracteur(['query: ' + q], { pooling: 'mean', normalize: true }).then(function (t) {
          ok(window.Recherche.sens(t.data, vecteurs, V.ids, V.dim));
        }, ko);
      }
      if (etat === 'pret') go(); else attente.push(go);
    });
  }

  /* case à cocher sous chaque champ de recherche */
  function installer() {
    D.querySelectorAll('.search').forEach(function (s) {
      if (s.nextElementSibling && s.nextElementSibling.classList.contains('sens')) return;
      var b = D.createElement('div'); b.className = 'sens';
      b.innerHTML = '<label><input type="checkbox"> Recherche par le sens (IA)</label><span class="sens-etat"></span>' +
        '<span class="sens-aide">Comprend une question sans ses mots techniques (« ma machine est coupée du monde »). ' +
        'Télécharge une fois un modèle d\'IA de 118 Mo, qui tourne ensuite sur cet appareil.</span>';
      s.after(b); boites.push(b);
      var c = b.querySelector('input'); c.checked = lire();
      c.onchange = function () {
        ecrire(c.checked); boites.forEach(function (x) { x.querySelector('input').checked = c.checked; });
        if (c.checked) charger(); else { afficher(''); abonnes.forEach(function (f) { f(); }); }
      };
    });
    if (lire()) charger();
  }

  window.Sens = {
    actif: function () { return lire() && etat !== 'erreur'; },
    pret: function () { return etat === 'pret'; },
    scores: scores,
    surChangement: function (f) { abonnes.push(f); },
    installer: installer
  };
})();
