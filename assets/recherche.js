/* Recherche « avec ses mots » pour la base de commandes. Sans dépendance, dans le navigateur ou sous Node.
   1. Normalisation : minuscules, sans accents, mots vides retirés (« je », « comment », « the »…).
   2. Racines : « supprimer », « suppression », « supprime » se retrouvent par leur début commun.
   3. Lexique métier : « pare-feu » cherche aussi iptables, ufw, nftables ; « ram » cherche free… (FR et EN).
   4. Tolérance aux fautes : « netwokmanager » retrouve networkmanager (distance d'édition).
   5. Classement BM25 pondéré par zone (titre > commande > explication), avec un bonus de couverture
      quand la fiche répond à toute la question et pas à un seul mot. */
(function (portee) {
  'use strict';
  var VIDES = ('a au aux avec c ca ce ces cet cette combien comment d dans de des du elle en est et faire fait il ils j je l la le les leur lui m ma me mes mettre moi mon n ne on ou par pas pour plus qu quand que quel quelle quels quelles qui sa se ses si son sur t ta te tes ton tu un une va veux voudrais y ' +
    'the a an to how do i my is in on of for with what which can').split(' ');
  var VIDE = {}; VIDES.forEach(function (m) { VIDE[m] = 1; });

  /* Lexique : chaque ligne = un concept. Un mot de la requête qui touche un concept ajoute tous les autres mots du concept. */
  var LEXIQUE = [
    'internet connectivite connexion reseau ping passerelle',
    'route routage routes routeur gateway passerelle',
    'passerelle gateway default',
    'adresse ip addr address adresses',
    'fixe statique static manual manuelle',
    'mac link/ether ether materielle',
    'partager partage nat masquerade',
    'nat masquerade postrouting traduction',
    'activer enable up active allow',
    'desactiver disable down stop flush',
    'pare-feu parefeu firewall iptables nftables nft ufw firewalld',
    'ouvrir autoriser allow accept add-port',
    'bloquer interdire deny drop',
    'port ports ss netstat nc ecoute listen',
    'ouverts ecoute listen ecoutent',
    'capturer capture tcpdump paquets sniffer wireshark',
    'utilisateur utilisateurs compte comptes user users useradd adduser',
    'admin administrateur sudo sudoers root super-admin privileges',
    'droits droit permissions permission chmod acces',
    'proprietaire owner chown appartient',
    'groupe groupes group groupadd',
    'disque disk df du espace stockage',
    'plein espace df',
    'ram memoire memory free mem',
    'processus process ps pid top htop kill',
    'tuer arreter kill terminer',
    'redemarrer relancer restart reload reboot',
    'demarrer lancer start',
    'boot demarrage enable autoconnect fstab',
    'service services systemctl daemon demon',
    'logs log journaux journal journalctl syslog tail dmesg',
    'jour update upgrade mise',
    'installer installation install apt yum',
    'logiciel paquet paquets package apt yum dnf',
    'base bdd database mysql sql mariadb postgresql',
    'sauvegarder sauvegarde backup tar rsync mysqldump archive',
    'planifier tache taches automatique cron crontab quotidien',
    'windows smb cifs samba',
    'nas truenas nfs partage',
    'monter montage mount umount fstab autofs',
    'cle cles ssh-keygen key keys',
    'ssh sshd known_hosts',
    'domaine active directory ad realm kerberos sssd',
    'ligne lignes sed ed',
    'fichier fichiers sed nano editer modifier',
    'modifier editer changer modify set',
    'ftp vsftpd sftp transfert',
    'mot passe password passwd dbpassword credentials',
    'rootkit chkrootkit rkhunter',
    'audit lynis securite',
    'carte interface lshw ethtool pilote',
    'wifi wi-fi iwconfig signal sans-fil',
    'dns resolv.conf nslookup nameserver resolvectl',
    'dhcp dhclient bail lease',
    'reinitialiser reinitialisation reset flush nettoyer',
    'scanner scanimage sane numeriser',
    'ajouter add creer',
    'supprimer delete del remove retirer effacer',
    'voir afficher lister show list status',
    'erreur probleme panne bloque marche',
    'script bash automatiser',
    'executable chmod +x',
    'cache clear_cache vider',
    'incrementielle rsync link-dest differentielle',
    'apache apache2 httpd web',
    'temps fuseau timezone horaire',
    'glpi inventaire agent',
    'telnet 23',
    'dependances fix-broken install -f',
    'libre disponible free',
    'chercher recherche rechercher trouver find search grep',
    'wifi wi-fi qualite quality signal',
    'linux debian ubuntu',
    'windows powershell'
  ].map(function (l) { return l.split(' '); });

  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function mots(s) { return norm(s).replace(/[«»"'’(),;:!?]/g, ' ').split(/[\s]+/).map(function (m) { return m.replace(/^[.\-\/]+|[.\-\/]+$/g, ''); }).filter(Boolean); }
  /* racine : on coupe les terminaisons fréquentes, puis on garde 10 lettres au plus
     (assez court pour réunir les formes d'un mot, assez long pour distinguer network et networkmanager) */
  function racine(m) {
    if (m.length <= 3 || /[0-9_.\/+]/.test(m)) return m;
    var r = m.replace(/(ements|ement|ations|ation|ateurs|ateur|issions|ission|eurs|eur|ions|ees|ee|ers|er|ez|es|e|s|x)$/, '');
    if (r.length < 3) r = m;
    return r.slice(0, 10);
  }
  function distance(a, b) { /* Damerau-Levenshtein restreinte */
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      var c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  /* B = force de la pénalité de longueur de BM25 (0 = aucune, 1 = totale). 0,6 a été choisi par la mesure
     (tests/evaluer.js, 15 combinaisons testées le 2 décembre 2026) ; une pondération des verbes génériques
     a été testée et abandonnée, faute de gain mesuré. */
  var REGLAGES = { B: 0.6 };

  var ZONES = [['t', 4], ['c', 2.2], ['comprendre', 1.6], ['quand', 1.6], ['scenario', 1.6], ['q', 1.3], ['g', 1.2], ['autre', 0.8]];
  var POIDS = {}; ZONES.forEach(function (z) { POIDS[z[0]] = z[1]; });

  function Index(fiches) {
    var self = this; this.fiches = fiches; this.docs = []; this.df = {}; this.vocab = {};
    fiches.forEach(function (f) {
      var tf = {}, long = 0;
      function ajoute(txt, zone) {
        mots(txt).forEach(function (m) {
          if (VIDE[m]) return;
          var r = racine(m); tf[r] = (tf[r] || 0) + POIDS[zone]; long += 1; self.vocab[m] = r;
          if (m.indexOf('-') > 0) m.split('-').forEach(function (p) { if (p.length > 2) { var rp = racine(p); tf[rp] = (tf[rp] || 0) + POIDS[zone] * 0.7; } });
        });
      }
      var dom = (typeof window !== 'undefined' && window.CMD && window.CMD.domaines || []).filter(function (x) { return x.id === f.d; })[0];
      ajoute((dom ? dom.nom : '') + ' ' + (f.plateforme || ''), 'g');
      ajoute(f.t, 't'); ajoute(f.g, 'g'); ajoute(f.comprendre, 'comprendre'); ajoute(f.quand, 'quand'); ajoute(f.scenario, 'scenario');
      ajoute([f.src, f.attention, f.verifier].concat((f.plus || []).map(function (p) { return p.join(' '); })).join(' '), 'autre');
      (f.liens || []).forEach(function (x) { ajoute(x.u.replace(/[\/.:#-]+/g, ' '), 'autre'); ajoute(x.d, 'q'); });
      (f.l || []).forEach(function (x) {
        ajoute(x.c, 'c'); ajoute(x.b, 'c'); ajoute(x.code, 'autre'); ajoute(x.q, 'q'); ajoute(x.w, 'q');
        (x.o || []).forEach(function (o) { ajoute(o[0], 'c'); ajoute(o[1], 'q'); });
      });
      Object.keys(tf).forEach(function (r) { self.df[r] = (self.df[r] || 0) + 1; });
      self.docs.push({ f: f, tf: tf, long: long });
    });
    this.moy = this.docs.reduce(function (a, d) { return a + d.long; }, 0) / Math.max(1, this.docs.length);
    this.racines = Object.keys(this.df);
    this.lex = LEXIQUE.map(function (l) { return l.map(function (m) { return racine(norm(m)); }); });
  }

  /* racines de l'index qui correspondent à une racine de requête (préfixe commun ou faute de frappe) */
  Index.prototype.proches = function (r, brut) {
    var out = {};
    if (this.df[r]) out[r] = 1;
    var self = this;
    this.racines.forEach(function (x) {
      if (x === r) return;
      var n = Math.min(r.length, x.length);
      /* saisie partielle : le mot tapé est le début d'un mot indexé ; l'inverse seulement pour une terminaison (2 lettres max) */
      if (n >= 4 && (x.indexOf(r) === 0 || (r.indexOf(x) === 0 && r.length - x.length <= 2))) out[x] = Math.max(out[x] || 0, 0.8);
    });
    /* fautes de frappe : seulement sur les mots d'au moins 7 lettres (1 faute), 10 lettres (2 fautes) ;
       plus court, on rapprochait des mots sans rapport (« demain » → « domain », « crêpes » → « créer ») */
    if (!Object.keys(out).length && brut.length >= 7) {
      var max = brut.length >= 10 ? 2 : 1;
      Object.keys(this.vocab).forEach(function (m) {
        if (Math.abs(m.length - brut.length) <= max && distance(m, brut) <= max) out[self.vocab[m]] = Math.max(out[self.vocab[m]] || 0, 0.75);
      });
    }
    return out;
  };

  Index.prototype.chercher = function (requete, liste) {
    var self = this, N = this.docs.length;
    var bruts = mots(requete).filter(function (m) { return !VIDE[m]; });
    if (!bruts.length) bruts = mots(requete);
    /* concepts de la requête : chaque mot + ses synonymes du lexique */
    var concepts = bruts.map(function (m) {
      var r = racine(m), termes = {}, p = self.proches(r, m);
      Object.keys(p).forEach(function (x) { termes[x] = p[x]; });
      self.lex.forEach(function (l) {
        var touche = l.some(function (x) { return x === r || (x.length >= 4 && r.length >= 4 && (x.indexOf(r) === 0 || r.indexOf(x) === 0)); });
        if (touche) l.forEach(function (x) { if (!termes[x]) termes[x] = 0.55; });
      });
      return termes;
    });
    var ids = liste ? liste.map(function (f) { return f.id; }) : null;
    var res = [];
    this.docs.forEach(function (d) {
      if (ids && ids.indexOf(d.f.id) < 0) return;
      var score = 0, couverts = 0;
      concepts.forEach(function (termes) {
        var best = 0;
        Object.keys(termes).forEach(function (x) {
          var tf = d.tf[x]; if (!tf) return;
          var idf = Math.log(1 + (N - self.df[x] + 0.5) / (self.df[x] + 0.5));
          var bm = idf * (tf * 2.2) / (tf + 1.2 * (1 - REGLAGES.B + REGLAGES.B * d.long / self.moy));
          best = Math.max(best, bm * termes[x]);
        });
        if (best > 0) couverts++;
        score += best;
      });
      if (!score) return;
      var couv = couverts / concepts.length;
      res.push({ f: d.f, s: score * (0.35 + couv * couv) });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    /* seuil relatif : on écarte les fiches qui ne touchent la requête que de très loin */
    var seuil = res.length ? res[0].s * 0.2 : 0;
    return res.filter(function (x) { return x.s >= seuil; });
  };

  /* ---------- recherche par le sens (vecteurs) et fusion hybride ----------
     vecteurs : Int8Array (morceaux × dim, composantes ×127) ; ids : fiche propriétaire de chaque morceau.
     q : vecteur de la requête, normalisé. Une fiche prend le score de son meilleur morceau (comme un RAG). */
  function sens(q, vecteurs, ids, dim) {
    var best = {}, n = ids.length;
    for (var m = 0; m < n; m++) {
      var s = 0, o = m * dim;
      for (var d = 0; d < dim; d++) s += q[d] * vecteurs[o + d];
      s /= 127;
      if (!(ids[m] in best) || s > best[ids[m]]) best[ids[m]] = s;
    }
    return Object.keys(best).map(function (id) { return { id: id, s: best[id] }; }).sort(function (a, b) { return b.s - a.s; });
  }
  /* Reciprocal Rank Fusion : chaque liste donne 1/(k + rang) à ses fiches. k = 10 et plancher = 0,84 (cosinus
     minimal pour qu'une fiche apportée par le sens compte) ont été choisis par la mesure (tests/evaluer-sens.mjs). */
  function fusion(motsRes, sensRes, fiches, k, plancher) {
    k = k || 10; plancher = plancher == null ? 0.84 : plancher;
    var par = {}, total = {}, origine = {};
    fiches.forEach(function (f) { par[f.id] = f; });
    motsRes.forEach(function (x, r) { total[x.f.id] = (total[x.f.id] || 0) + 1 / (k + r); origine[x.f.id] = 'mots'; });
    sensRes.filter(function (x) { return x.s >= plancher; }).slice(0, 40).forEach(function (x, r) {
      total[x.id] = (total[x.id] || 0) + 1 / (k + r); origine[x.id] = origine[x.id] ? 'mots+sens' : 'sens';
    });
    return Object.keys(total).filter(function (id) { return par[id]; }).map(function (id) { return { f: par[id], s: total[id], par: origine[id] }; })
      .sort(function (a, b) { return b.s - a.s; });
  }

  var api = {
    sens: sens, fusion: fusion,
    Index: Index, mots: mots, racine: racine, norm: norm, reglages: REGLAGES,
    /* signature compatible avec tests/evaluer.js */
    chercher: function (q, fiches) { var ix = api._ix && api._ix.fiches === fiches ? api._ix : (api._ix = new Index(fiches)); return ix.chercher(q); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else portee.Recherche = api;
})(typeof window !== 'undefined' ? window : this);
