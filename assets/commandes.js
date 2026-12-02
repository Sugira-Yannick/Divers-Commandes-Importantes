/* Base de commandes : moteur commun.
   Données : data/domaines.js (liste des domaines) et data/<domaine>.js (fiches), chargés avant ce fichier.
   Une fiche : { id, d, g, t, type, r, du, src, comprendre, l:[ {c,q,o,r,w,fix} | {b,code,q,r,w} ], quand, attention, verifier, scenario, plus, voir }
   Dans une commande, [[valeur]] marque ce qu'il faut remplacer : affiché en violet, copié sans les crochets. */
(function () {
  'use strict';
  var D = document, CMD = window.CMD || { domaines: [], fiches: [] };
  var DOM = {}; CMD.domaines.forEach(function (d) { DOM[d.id] = d; });
  var FICHES = CMD.fiches;
  var BYID = {}; FICHES.forEach(function (f) { BYID[f.id] = f; });
  var RISQUE = { faible: 'risque faible', moyen: 'risque moyen', eleve: 'risque élevé' };
  var TYPES = { commande: 'Commandes', depannage: 'Dépannage', procedure: 'Procédure', reference: 'Références' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function vars(s) { return esc(s).replace(/\[\[([\s\S]+?)\]\]/g, '<var>$1</var>'); }
  function brut(s) { return String(s).replace(/\[\[([\s\S]+?)\]\]/g, '$1'); }
  function inline(s) { return esc(s).replace(/`([^`]+)`/g, '<code>$1</code>'); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function el(tag, cls, html) { var e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function lien(f) { return (f.d === PAGE_D ? '' : (DOM[f.d] ? DOM[f.d].page : '')) + '#' + f.id; }
  function texte(f) {
    return norm([f.t, f.g, f.src, f.comprendre, f.quand, f.attention, f.verifier, f.scenario].concat(
      (f.liens || []).map(function (x) { return x.u + ' ' + x.d; }),
      (f.l || []).map(function (x) { return [x.c, x.q, x.b, x.code, x.w, (x.o || []).map(function (o) { return o.join(' '); }).join(' ')].join(' '); })).join(' '));
  }
  FICHES.forEach(function (f) { f._txt = texte(f); });

  /* ---------- copie ---------- */
  var toast = el('div', 'toast'); D.body.appendChild(toast);
  function copier(txt, btn) {
    function ok() { btn.textContent = 'copié'; btn.classList.add('ok'); toast.textContent = 'Copié dans le presse-papiers'; toast.classList.add('on');
      setTimeout(function () { btn.textContent = 'copier'; btn.classList.remove('ok'); toast.classList.remove('on'); }, 1400); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, secours); else secours();
    function secours() { var t = el('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(t); t.select();
      try { D.execCommand('copy'); ok(); } catch (e) {} t.remove(); }
  }
  D.addEventListener('click', function (e) {
    var b = e.target.closest('.cp'); if (!b) return;
    copier(b._txt, b);
  });

  /* ---------- rendu d'une fiche ---------- */
  function fiche(f, n) {
    var dom = DOM[f.d] || {}, c = dom.c || '#4af2c8';
    var a = el('article', 'fiche'); a.id = f.id; a.style.setProperty('--c', c);
    var h = '<div class="sign"><div class="n">' + esc(dom.code || '') + '</div><div class="t"><small>' + esc([dom.nom, f.g, TYPES[f.type] || ''].filter(Boolean).join(' · ').toUpperCase()) + '</small>' + esc(f.t) + '</div>' +
      (f.du ? '<div class="m">≈ ' + esc(f.du) + '</div>' : '') + '<a class="lien" href="#' + f.id + '" title="Lien direct vers cette fiche">#</a></div><div class="body">';
    h += '<div class="tags">' + (f.r && f.type !== 'reference' ? '<span class="tag ' + f.r + '">' + RISQUE[f.r] + '</span>' : '') + (f.plateforme ? '<span class="tag">' + esc(f.plateforme) + '</span>' : '') + '</div>';
    if (f.comprendre) h += '<div class="why"><b>Comprendre</b>' + inline(f.comprendre) + '</div>';
    a.innerHTML = h + '</div>';
    var body = a.querySelector('.body');
    (f.l || []).forEach(function (x) {
      var d;
      if (x.code != null) {
        d = el('div', 'blk', '<div class="bh"><span>' + esc(x.b || 'Script') + '</span><button class="cp" type="button">copier</button></div><pre>' + vars(x.code) + '</pre>');
        d.querySelector('.cp')._txt = brut(x.code);
      } else {
        d = el('div', 'cmd', '<div class="row"><code>' + vars(x.c) + '</code><button class="cp" type="button">copier</button></div>');
        d.querySelector('.cp')._txt = brut(x.c);
      }
      var extra = '';
      if (x.q) extra += '<p class="what">' + inline(x.q) + (x.r && x.r !== 'faible' ? '<span class="tag ' + x.r + '">' + RISQUE[x.r] + '</span>' : '') + '</p>';
      if (x.o && x.o.length) extra += '<div class="opts">' + x.o.map(function (o) { return '<span class="opt"><b>' + esc(o[0]) + '</b>' + inline(o[1]) + '</span>'; }).join('') + '</div>';
      if (x.w) extra += '<p class="warn">' + inline(x.w) + '</p>';
      if (x.fix) extra += '<p class="fix">' + inline(x.fix) + '</p>';
      d.insertAdjacentHTML('beforeend', extra);
      body.appendChild(d);
    });
    if (f.liens && f.liens.length) {
      body.appendChild(el('ul', 'liens', f.liens.map(function (x) {
        return '<li><a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</a>' +
          '<span>' + inline(x.d) + '</span>' + (x.etat ? '<em class="etat">' + esc(x.etat) + '</em>' : '') + '</li>';
      }).join('')));
    }
    var ctx = [['Quand', f.quand], ['Attention', f.attention], ['Vérifier', f.verifier], ['Scénario', f.scenario]].concat(f.plus || []).filter(function (x) { return x[1]; });
    if (ctx.length) body.appendChild(el('div', 'ctx', ctx.map(function (x) { return '<b>' + esc(x[0]) + '</b><span>' + inline(x[1]) + '</span>'; }).join('')));
    var voir = (f.voir || []).filter(function (id) { return BYID[id] || /^https?:/.test(id) || /\.html/.test(id); });
    if (voir.length) body.appendChild(el('div', 'also', 'Voir aussi : ' + voir.map(function (id) {
      if (BYID[id]) return '<a href="' + lien(BYID[id]) + '">' + esc(BYID[id].t) + '</a>';
      var p = id.split('|'); return '<a href="' + esc(p[0]) + '">' + esc(p[1] || p[0]) + '</a>';
    }).join('')));
    return a;
  }

  /* ---------- recherche ---------- */
  var INDEX = window.Recherche ? new window.Recherche.Index(FICHES) : null;
  function ligneDe(f, q) {
    var mots = window.Recherche ? window.Recherche.mots(q).map(window.Recherche.racine) : norm(q).split(/\s+/);
    var cmds = (f.l || []).filter(function (x) { return x.c; });
    function touche(t) { var r = window.Recherche ? window.Recherche.mots(t).map(window.Recherche.racine) : norm(t).split(/\s+/); return mots.some(function (m) { return m.length > 1 && r.some(function (x) { return x.indexOf(m) === 0 || m.indexOf(x) === 0 && x.length > 3; }); }); }
    return cmds.filter(function (x) { return touche(x.c); })[0] || cmds.filter(function (x) { return touche(x.q); })[0];
  }
  /* résultats de la recherche par le sens, par requête (remplis en arrière-plan par assets/sens.js) */
  var SENS = {};
  function sensActif() { return window.Sens && window.Sens.actif() && window.Sens.pret() && CMD.vecteurs; }
  function chercher(q, liste) {
    if (INDEX) {
      var r = INDEX.chercher(q);
      if (sensActif() && SENS[q]) r = window.Recherche.fusion(r, SENS[q], FICHES);
      return r.filter(function (x) { return liste.indexOf(x.f) >= 0; }).map(function (x) { return { f: x.f, s: x.s, par: x.par, ligne: ligneDe(x.f, q) }; });
    }
    var mots = norm(q).split(/\s+/).filter(Boolean);
    if (!mots.length) return [];
    return liste.map(function (f) {
      if (!mots.every(function (m) { return f._txt.indexOf(m) >= 0; })) return null;
      var s = mots.reduce(function (a, m) { return a + (norm(f.t).indexOf(m) >= 0 ? 5 : 0) + (norm(f.g).indexOf(m) >= 0 ? 2 : 0); }, 0);
      var cmds = (f.l || []).filter(function (x) { return x.c; });
      var ligne = cmds.filter(function (x) { return mots.some(function (m) { return norm(x.c).indexOf(m) >= 0; }); })[0] ||
        cmds.filter(function (x) { return mots.some(function (m) { return norm(x.q).indexOf(m) >= 0; }); })[0];
      return { f: f, s: s + 1, ligne: ligne };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
  }
  /* lance la recherche par le sens en arrière-plan, puis rappelle l'affichage si la requête n'a pas changé */
  function avecSens(q, rappel) {
    if (!q || !window.Sens || !window.Sens.actif() || SENS[q]) return;
    window.Sens.scores(q).then(function (s) { SENS[q] = s; rappel(q); }, function () {});
  }
  function surligne(html, q) {
    /* seulement les mots d'au moins 4 lettres : « de », « le », « ne » surlignaient des fragments au milieu des mots */
    var mots = norm(q).split(/[\s'’]+/).filter(function (m) { return m.length > 3; });
    if (!mots.length) return html;
    return html.replace(/(^|>)([^<]+)/g, function (all, a, t) {
      var nt = norm(t), out = '', i = 0;
      while (i < t.length) {
        var best = -1, len = 0;
        mots.forEach(function (m) { var j = nt.indexOf(m, i); if (j >= 0 && (best < 0 || j < best)) { best = j; len = m.length; } });
        if (best < 0) { out += t.slice(i); break; }
        out += t.slice(i, best) + '<mark>' + t.slice(best, best + len) + '</mark>'; i = best + len;
      }
      return a + out;
    });
  }
  D.addEventListener('keydown', function (e) {
    if (e.key === '/' && !/INPUT|TEXTAREA/.test((e.target || {}).tagName)) { var s = D.querySelector('.search input'); if (s) { e.preventDefault(); s.focus(); } }
  });

  var app = D.getElementById('app'), PAGE = D.body.dataset.page, PAGE_D = D.body.dataset.d;

  /* ---------- accueil ---------- */
  if (PAGE === 'accueil') {
    var total = CMD.domaines.reduce(function (a, d) { return a + (d.fiches || 0); }, 0);
    app.innerHTML =
      '<p class="k">BASE DE COMMANDES · ADMINISTRATEUR SYSTÈMES &amp; RÉSEAUX</p><h1>Commandes importantes</h1>' +
      '<p class="lead">La bonne commande, ce qu\'elle fait, son niveau de risque, et comment vérifier qu\'elle a marché.</p>' +
      '<div class="search"><input type="search" placeholder="Rechercher : une commande, un symptôme, un outil… (ex. « route », « DNS », « chmod »)" aria-label="Rechercher"><kbd>/</kbd></div>' +
      '<div class="results" hidden></div>' +
      '<div class="doors">' +
      '<button class="door" data-type="commande" style="--c:#ef4444"><small>01 · JE CHERCHE</small><b>Une commande</b><p>Par domaine, une commande par ligne, expliquée, avec son bouton copier.</p></button>' +
      '<button class="door" data-type="depannage" style="--c:#f97316"><small>02 · J\'AI UN PROBLÈME</small><b>Dépannage</b><p>Du symptôme aux commandes de diagnostic, dans l\'ordre.</p></button>' +
      '<button class="door" data-type="procedure" style="--c:#06b6d4"><small>03 · JE DÉPLOIE</small><b>Procédures</b><p>Mise en place pas à pas : services, partages, scripts complets.</p></button>' +
      '<a class="door" href="references.html" style="--c:#a855f7"><small>04 · J\'AI BESOIN D\'UN OUTIL</small><b>Références</b><p>Logiciels du labo, sites de référence, aide-mémoires.</p></a>' +
      '</div><h2>Domaines</h2><div class="doms"></div>' +
      '<p class="foot">' + FICHES.length + ' fiches dans ' + CMD.domaines.length + ' domaines · l\'<a href="ancien.html">ancienne page</a> reste consultable.<br>' +
      '<a href="https://github.com/Sugira-Yannick/Divers-Commandes-Importantes">Source</a> · <a href="https://sugira-yannick.github.io/Portail/">Portail</a></p>';
    var doms = app.querySelector('.doms');
    CMD.domaines.forEach(function (d) {
      var n = FICHES.filter(function (f) { return f.d === d.id; }).length, pret = n > 0;
      var a = el('a', 'dom' + (d.id === 'ia' ? ' ia' : ''), '<small>' + esc(d.code) + ' · ' + (pret ? n + ' fiches' : (d.fiches || '') + ' fiches à convertir') + '</small><b>' + esc(d.nom) + '</b><p>' + esc(d.desc) + '</p>' +
        '<span class="st' + (pret ? ' new' : '') + '">' + (pret ? 'nouvelle version' : 'ancienne page') + '</span>');
      a.href = pret ? d.page : d.ancien; a.style.setProperty('--c', d.c); doms.appendChild(a);
    });
    var input = app.querySelector('.search input'), box = app.querySelector('.results'), filtreType = null;
    function maj() {
      var q = input.value.trim(), liste = filtreType ? FICHES.filter(function (f) { return f.type === filtreType; }) : FICHES;
      var r = q ? chercher(q, liste) : (filtreType ? liste.map(function (f) { return { f: f }; }) : []);
      box.hidden = !q && !filtreType;
      box.innerHTML = r.length ? r.slice(0, 60).map(function (x) {
        var d = DOM[x.f.d] || {};
        return '<a class="res" style="--c:' + d.c + '" href="' + lien(x.f) + '"><small>' + esc((d.nom || '') + ' · ' + x.f.g + ' · ' + (TYPES[x.f.type] || '')) + '</small>' +
          (x.par === 'sens' ? '<span class="parsens" title="Trouvée par la recherche par le sens, sans mot commun avec la requête">par le sens</span>' : '') + '<b>' + surligne(esc(x.f.t), q) + '</b>' +
          (x.ligne ? '<code>' + surligne(esc(brut(x.ligne.c)), q) + '</code>' : '') + '</a>';
      }).join('') : (box.hidden ? '' : '<p class="empty">Aucune fiche ne correspond.' + (window.Sens && !window.Sens.actif() ? ' Essayez la recherche par le sens, sous le champ.' : '') + '</p>');
      avecSens(q, function (qq) { if (input.value.trim() === qq) maj(); });
    }
    input.addEventListener('input', maj);
    if (window.Sens) { window.Sens.installer(); window.Sens.surChangement(maj); }
    app.querySelectorAll('button.door').forEach(function (b) {
      b.onclick = function () { filtreType = filtreType === b.dataset.type ? null : b.dataset.type; app.querySelectorAll('button.door').forEach(function (x) { x.style.borderColor = x.dataset.type === filtreType ? 'var(--ink)' : ''; }); maj(); box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    });
    return;
  }

  /* ---------- page d'un domaine ---------- */
  if (PAGE === 'domaine') {
    var d = DOM[PAGE_D], fs = FICHES.filter(function (f) { return f.d === PAGE_D; });
    var groupes = []; fs.forEach(function (f) { if (groupes.indexOf(f.g) < 0) groupes.push(f.g); });
    D.title = d.nom + ' · Commandes importantes';
    app.innerHTML = '<p class="k"><a href="index.html">BASE DE COMMANDES</a> · ' + esc(d.code) + ' · ' + fs.length + ' FICHES</p><h1>' + esc(d.nom) + '</h1><p class="lead">' + esc(d.lead || d.desc) + '</p>' +
      '<div class="search"><input type="search" placeholder="Filtrer les fiches de ce domaine…" aria-label="Filtrer"><kbd>/</kbd></div>' +
      '<div class="chips"></div><div class="layout"><nav class="side"></nav><div class="liste"></div></div>' +
      '<p class="foot"><a href="index.html">Accueil de la base</a> · <a href="ancien.html">Ancienne page</a> · <a href="https://github.com/Sugira-Yannick/Divers-Commandes-Importantes">Source</a></p>';
    app.style.setProperty('--c', d.c);
    var chips = app.querySelector('.chips'), side = app.querySelector('.side'), liste = app.querySelector('.liste'), inp = app.querySelector('.search input');
    var etat = { g: null, r: null, type: null };
    function chip(label, n, key, val, color) {
      var b = el('button', 'chip', (color ? '<i style="--c:' + color + '"></i>' : '') + esc(label) + (n != null ? ' <em>' + n + '</em>' : ''));
      b.type = 'button'; b.onclick = function () { etat[key] = etat[key] === val ? null : val; rendre(); }; b._k = key; b._v = val; chips.appendChild(b);
    }
    groupes.forEach(function (g) { chip(g, fs.filter(function (f) { return f.g === g; }).length, 'g', g); });
    [['faible', '#15803d'], ['moyen', '#b45309'], ['eleve', '#b91c1c']].forEach(function (r) { chip(RISQUE[r[0]], null, 'r', r[0], r[1]); });
    Object.keys(TYPES).forEach(function (t) { if (fs.some(function (f) { return f.type === t; })) chip(TYPES[t], null, 'type', t); });
    function rendre() {
      var q = inp.value.trim();
      var vis = fs.filter(function (f) {
        return (!etat.g || f.g === etat.g) && (!etat.type || f.type === etat.type) &&
          (!etat.r || f.r === etat.r || (f.l || []).some(function (x) { return x.r === etat.r; }));
      });
      if (q) { var ok = chercher(q, vis).map(function (x) { return x.f; }); vis = vis.filter(function (f) { return ok.indexOf(f) >= 0; }); }
      Array.prototype.forEach.call(chips.children, function (b) { b.classList.toggle('on', etat[b._k] === b._v); });
      liste.innerHTML = ''; side.innerHTML = '';
      groupes.forEach(function (g) {
        var dans = vis.filter(function (f) { return f.g === g; });
        if (!dans.length) return;
        liste.appendChild(el('p', 'groupe-t', esc(g)));
        side.appendChild(el('h3', null, esc(g)));
        dans.forEach(function (f) {
          var a = fiche(f); if (q) a.innerHTML = surligne(a.innerHTML, q);
          liste.appendChild(a);
          var s = el('a', null, esc(f.t)); s.href = '#' + f.id; s.style.setProperty('--c', d.c); side.appendChild(s);
        });
      });
      var back = el('a', 'back', '← Accueil de la base'); back.href = 'index.html'; side.appendChild(back);
      // les boutons copier perdent leur texte quand on surligne : on le remet
      liste.querySelectorAll('.cmd, .blk').forEach(function (bloc) {
        var f = BYID[bloc.closest('.fiche').id], i = Array.prototype.indexOf.call(bloc.parentNode.querySelectorAll('.cmd, .blk'), bloc), x = f.l[i];
        bloc.querySelector('.cp')._txt = brut(x.c != null ? x.c : x.code);
      });
      if (!vis.length) liste.innerHTML = '<p class="empty">Aucune fiche ne correspond à ce filtre.</p>';
      suivre();
      avecSens(q, function (qq) { if (inp.value.trim() === qq) rendre(); });
    }
    inp.addEventListener('input', rendre);
    if (window.Sens) { window.Sens.installer(); window.Sens.surChangement(rendre); }
    var obs;
    function suivre() {
      if (obs) obs.disconnect();
      if (!('IntersectionObserver' in window)) return;
      obs = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          side.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); });
          var on = side.querySelector('a.on'); if (on && side.scrollWidth > side.clientWidth) side.scrollLeft = on.offsetLeft - 10;
        });
      }, { rootMargin: '-10% 0px -80% 0px' });
      liste.querySelectorAll('.fiche').forEach(function (a) { obs.observe(a); });
    }
    rendre();
    function cible() {
      var id = decodeURIComponent(location.hash.slice(1)), t = id && D.getElementById(id);
      if (!t) return;
      t.scrollIntoView(); t.classList.add('flash'); setTimeout(function () { t.classList.remove('flash'); }, 1600);
    }
    addEventListener('hashchange', cible); setTimeout(cible, 0);
  }
})();
