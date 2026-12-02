/* Domaine Linux : 31 cartes de l'ancienne page, réécrites en fiches (la carte GLPI est découpée en 9).
   c = commande ([[...]] = valeur à remplacer), q = ce qu'elle fait, o = options, r = risque de la ligne,
   w = mise en garde, fix = correction par rapport à l'ancienne page. Blocs : b = titre, code = contenu. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

/* ======================= RÉSEAU ======================= */
{ id: 'lx-routage', d: 'linux', g: 'Réseau', t: 'Routage', type: 'commande', r: 'moyen', du: '2 s', src: 'Routage sous Linux', plateforme: 'Debian / Ubuntu',
  comprendre: "La table de routage indique, pour chaque réseau de destination, à quel routeur envoyer les paquets. Sans route vers un sous-réseau, les paquets partent vers la passerelle par défaut… ou nulle part s'il n'y en a pas.",
  l: [
    { c: `ip route add [[192.168.20.0/24]] via [[192.168.60.5]]`, q: "Ajoute une route vers un réseau précis, en passant par un routeur directement joignable.", r: 'moyen',
      o: [['add', 'ajoute une route'], ['via', "adresse du routeur suivant, sur un réseau connecté à la machine"]],
      fix: "L'ancienne fiche écrivait « (IP address de destination)/(mask) via (IP local capable…) » : les valeurs sont maintenant des exemples à remplacer, en violet." },
    { c: `ip route add default via [[192.168.60.1]]`, q: "Définit la passerelle par défaut : la route utilisée pour toute destination sans route plus précise.", r: 'moyen' },
    { c: `ip route show`, q: "Affiche la table de routage. Sert de vérification après chaque ajout." },
    { b: "Rendre la route permanente : /etc/network/interfaces", code:
`auto [[eth0]]
iface [[eth0]] inet static
    address [[192.168.60.10/24]]
    gateway [[192.168.60.1]]
    up ip route add [[192.168.10.0/24]] via [[192.168.60.5]] dev [[eth0]]`,
      q: "La ligne `up` est exécutée à chaque activation de l'interface : la route survit au redémarrage. La ligne `address` rend aussi l'adresse IP permanente.",
      fix: "L'ancienne fiche ajoutait la route avec `echo … | tee -a /etc/network/interfaces`, ce qui écrit une ligne invalide à la fin du fichier, et mêlait du français au code (« sur l'interface concerné »)." }
  ],
  quand: "Une machine ne peut pas joindre un réseau spécifique.",
  attention: "Les routes ajoutées avec `ip route` sont temporaires : elles disparaissent au redémarrage.",
  verifier: "`ip route show` affiche la nouvelle route ; `ip route get 192.168.20.1` montre le chemin choisi.",
  scenario: "Machine ne pouvant pas accéder à un sous-réseau spécifique.",
  voir: ['lx-interface', 'lx-diag-reseau', 'lx-traceroute'] },

{ id: 'lx-interface', d: 'linux', g: 'Réseau', t: "Configurer une interface", type: 'commande', r: 'moyen', du: '5 s', src: "Configuration d'interface sous Linux",
  comprendre: "La commande `ip` (paquet iproute2) remplace l'ancien `ifconfig`. `ip link` agit sur l'interface elle-même (état, adresse MAC : couche 2), `ip address` sur ses adresses IP (couche 3). Les changements sont immédiats mais perdus au redémarrage.",
  l: [
    { c: `ip a`, q: "Abréviation de `ip address show` : toutes les interfaces et leurs adresses." },
    { c: `ip link show`, q: "État de chaque interface (UP/DOWN) et son adresse MAC, sur la ligne `link/ether`.",
      fix: "L'ancienne fiche écrivait « ip link show, ip a » sur une seule ligne : ce sont deux commandes distinctes." },
    { c: `ip link set [[enp0s3]] up`, q: "Active l'interface ; `down` la désactive.", r: 'moyen' },
    { c: `ip address add [[192.168.1.20/24]] dev [[enp0s3]]`, q: "Ajoute une adresse IP, avec son masque en notation CIDR (/24 = 255.255.255.0).", r: 'moyen',
      o: [['dev', 'interface concernée']] },
    { c: `ip address show [[enp0s3]]`, q: "Affiche l'adresse d'une seule interface." },
    { c: `cat /sys/class/net/[[eth0]]/address`, q: "Affiche uniquement l'adresse MAC : pratique dans un script ou pour une réservation DHCP.",
      fix: "Cette commande était rangée dans la fiche « utilisateurs et groupes »." }
  ],
  quand: "Configuration manuelle d'une interface réseau.",
  attention: "Les changements sont temporaires : pour les garder, passer par /etc/network/interfaces, NetworkManager ou Netplan.",
  verifier: "`ip a` montre l'interface UP avec la bonne adresse.",
  scenario: "Interface sans adresse IP ou configuration incorrecte.",
  voir: ['lx-routage', 'lx-networkmanager', 'lx-ifupdown'] },

{ id: 'lx-nat', d: 'linux', g: 'Réseau', t: 'NAT et routage IP', type: 'commande', r: 'moyen', du: '10 s', src: 'NAT sous Linux',
  comprendre: "Pour qu'un Linux serve de routeur, deux réglages sont nécessaires : autoriser le noyau à faire suivre les paquets d'une interface à l'autre (`ip_forward`), puis traduire l'adresse source des machines internes en celle de l'interface de sortie (NAT « masquerade »).",
  l: [
    { c: `sysctl -w net.ipv4.ip_forward=1`, q: "Autorise le routage entre interfaces, jusqu'au prochain redémarrage.", r: 'moyen', o: [['-w', 'écrit une valeur du noyau']] },
    { b: "Rendre le routage permanent : /etc/sysctl.conf", code: `net.ipv4.ip_forward=1`, q: "Ajouter cette ligne au fichier, puis l'appliquer avec `sysctl -p`." },
    { c: `sysctl -p`, q: "Recharge /etc/sysctl.conf sans redémarrer." },
    { c: `cat /proc/sys/net/ipv4/ip_forward`, q: "Vérifie : 1 = routage actif, 0 = inactif.",
      fix: "L'ancienne fiche l'appelait « vérifier le port forwarding » : il s'agit du routage IP, pas d'une redirection de port." },
    { c: `iptables -t nat -A POSTROUTING -s [[192.168.10.0/24]] -o [[eth0]] -j MASQUERADE`, q: "Active le NAT pour le réseau interne qui sort par l'interface indiquée.", r: 'moyen',
      o: [['-t nat', 'table de traduction d\'adresses'], ['-A POSTROUTING', 'ajoute la règle en fin de chaîne, après la décision de routage'], ['-s', 'réseau source'], ['-o', 'interface de sortie'], ['-j MASQUERADE', "remplace l'adresse source par celle de l'interface"]] },
    { c: `sudo iptables -t nat -L POSTROUTING -v -n --line-numbers`, q: "Liste les règles NAT avec leurs compteurs.",
      o: [['-L', 'liste'], ['-v', 'compteurs de paquets et d\'octets'], ['-n', 'pas de résolution DNS (plus rapide)'], ['--line-numbers', 'numéro de chaque règle, pour la supprimer avec -D']] },
    { c: `iptables -t nat -L -n -v`, q: "Toutes les chaînes de la table NAT." },
    { c: `watch -n 1 'sudo iptables -t nat -L POSTROUTING -v -n'`, q: "Rafraîchit l'affichage chaque seconde : si les compteurs montent, le trafic passe bien par le NAT.", o: [['-n 1', 'intervalle en secondes']] },
    { c: `iptables -t nat -F POSTROUTING`, q: "Vide la chaîne POSTROUTING : supprime tout le NAT.", r: 'eleve',
      w: "Les machines du réseau interne perdent l'accès Internet jusqu'à ce que les règles soient recréées." }
  ],
  quand: "Configuration d'un routeur Linux ou partage de connexion.",
  attention: "Le routage IP doit valoir 1. Les règles iptables sont perdues au redémarrage (le paquet iptables-persistent permet de les garder).",
  verifier: "Les machines du réseau interne accèdent à Internet ; les compteurs MASQUERADE augmentent.",
  scenario: "Mise en place d'un firewall/routeur Linux.",
  voir: ['lx-nat-protocoles', 'lx-firewall', 'lx-routage'] },

{ id: 'lx-nat-protocoles', d: 'linux', g: 'Réseau', t: 'NAT pour protocoles spécifiques', type: 'commande', r: 'moyen', du: '5 s', src: 'NAT pour protocoles spécifiques',
  comprendre: "Exemples de règles ciblées : laisser passer le protocole de routage RIP (UDP 520) sans le traduire, et autoriser le transit sur une interface du lab (`pnet0` est le nom des interfaces EVE-NG).",
  l: [
    { c: `iptables -t nat -A POSTROUTING -p udp --dport 520 -j ACCEPT`, q: "Les paquets RIP à destination du port 520 sortent sans traduction d'adresse.",
      o: [['-p udp', 'protocole'], ['--dport', 'port de destination'], ['-j ACCEPT', "dans la table nat : ne pas traduire, la règle s'arrête là"]] },
    { c: `iptables -t nat -A POSTROUTING -p udp --sport 520 -j ACCEPT`, q: "Même chose pour les paquets dont le port source est 520.", o: [['--sport', 'port source']] },
    { c: `iptables -A FORWARD -i pnet0 -j ACCEPT`, q: "Autorise le routage de tout ce qui entre par pnet0.", r: 'moyen', o: [['-A FORWARD', 'chaîne des paquets qui traversent la machine'], ['-i', "interface d'entrée"]] },
    { c: `iptables -A FORWARD -o pnet0 -j ACCEPT`, q: "Autorise le routage de tout ce qui sort par pnet0.", r: 'moyen',
      w: "Ces deux règles ouvrent tout le transit sur cette interface : acceptable dans un lab, pas en production." }
  ],
  quand: "Configuration avancée du NAT pour des protocoles spécifiques.",
  attention: "Bien préciser ports et protocoles.",
  verifier: "Les paquets RIP traversent le NAT : les routes apprises apparaissent sur les routeurs voisins.",
  scenario: "Routage dynamique RIP à travers un firewall Linux.",
  voir: ['lx-nat', 'lx-logs-rip'] },

{ id: 'lx-networkmanager', d: 'linux', g: 'Réseau', t: 'NetworkManager (nmcli)', type: 'commande', r: 'moyen', du: '15 s', src: 'Gestion NetworkManager',
  comprendre: "NetworkManager gère des « connexions » : des profils nommés (« Connexion Ethernet 1 ») appliqués à une interface (enp0s10). `nmcli` est son outil en ligne de commande. Une modification n'est appliquée qu'à la réactivation du profil.",
  l: [
    { c: `nmcli connection show`, q: "Liste les profils de connexion." },
    { c: `nmcli device status`, q: "État de chaque interface : connectée, déconnectée, non gérée." },
    { c: `nmcli connection show "[[Connexion Ethernet 1]]"`, q: "Détail d'un profil : adresse, passerelle, DNS." },
    { c: `nmcli connection show [[enp0s10]]`, q: "Même chose pour un profil qui porte le nom de son interface." },
    { c: `sudo nmcli connection modify "[[Connexion Ethernet 1]]" ipv4.dns "[[8.8.8.8,1.1.1.1]]"`, q: "Définit les serveurs DNS du profil.", r: 'moyen' },
    { c: `sudo nmcli connection modify "[[Connexion Ethernet 1]]" ipv4.ignore-auto-dns yes`, q: "Ignore les DNS fournis par le DHCP : seuls ceux du profil sont utilisés." },
    { c: `sudo nmcli connection modify "[[Connexion Ethernet 1]]" ipv4.dns-search ""`, q: "Vide le domaine de recherche DNS." },
    { c: `sudo nmcli connection modify [[enp0s10]] ipv4.method manual ipv4.addresses [[192.168.30.6/24]] ipv4.gateway [[192.168.30.1]] ipv4.dns "[[8.8.8.8,8.8.4.4]]"`, q: "Passe le profil en adresse fixe.", r: 'moyen',
      o: [['ipv4.method manual', 'pas de DHCP'], ['ipv4.addresses', 'adresse et masque'], ['ipv4.gateway', 'passerelle']],
      fix: "Cette commande était dans la fiche « Résolution de problèmes spécifiques »." },
    { c: `sudo nmcli connection down "[[Connexion Ethernet 1]]"`, q: "Désactive le profil…", r: 'moyen', w: "Coupe le réseau : depuis une session SSH, lancer `down` et `up` sur la même ligne avec `&&`." },
    { c: `sudo nmcli connection up "[[Connexion Ethernet 1]]"`, q: "…puis le réactive : les modifications sont appliquées." },
    { c: `sudo nmcli connection delete "[[Connexion Ethernet 1]]"`, q: "Supprime un profil corrompu.", r: 'moyen' },
    { b: "Recréer un profil propre", code:
`sudo nmcli connection add type ethernet ifname [[enp0s10]] con-name [[enp0s10]] \\
  ipv4.method auto \\
  ipv4.dns "8.8.8.8,1.1.1.1" \\
  ipv4.ignore-auto-dns yes \\
  ipv4.dns-search "" \\
  connection.autoconnect yes`,
      q: "Crée un profil en DHCP pour l'adresse, avec des DNS imposés, qui se connecte tout seul au démarrage. Le `\\` en fin de ligne poursuit la commande sur la ligne suivante." },
    { c: `sudo nmcli connection up [[enp0s10]]`, q: "Active le nouveau profil." },
    { c: `sudo nmcli device connect [[enp0s10]]`, q: "Force NetworkManager à prendre en charge l'interface." },
    { c: `sudo systemctl restart NetworkManager`, q: "Redémarre le service, si rien d'autre ne fonctionne.", r: 'moyen' }
  ],
  quand: "Problèmes de configuration réseau persistants.",
  verifier: "Connexion stable, `nmcli device status` indique « connecté », la résolution DNS fonctionne.",
  scenario: "Problèmes DNS récurrents ou connexion instable.",
  plus: [['Résolution', 'Supprimer et recréer la connexion corrompue.']],
  voir: ['lx-interface', 'lx-ifupdown', 'lx-reinit'] },

{ id: 'lx-ifupdown', d: 'linux', g: 'Réseau', t: 'Configurer le réseau sans NetworkManager (ifupdown)', type: 'procedure', r: 'moyen', du: '2 min', src: 'Configuration Manuelle Interfaces (sans NetworkManager)',
  comprendre: "Sur un serveur, on préfère souvent ifupdown : toute la configuration tient dans un fichier texte, /etc/network/interfaces, lu au démarrage par le service `networking`. C'est prévisible et facile à sauvegarder.",
  l: [
    { c: `sudo systemctl stop NetworkManager`, q: "1. Arrête NetworkManager.", r: 'moyen', w: "Coupe le réseau qu'il gère : à faire depuis la console, pas en SSH." },
    { c: `sudo systemctl disable NetworkManager`, q: "L'empêche de redémarrer au boot." },
    { c: `sudo apt update`, q: "2. Met à jour la liste des paquets…" },
    { c: `sudo apt install ifupdown`, q: "…et installe ifupdown." },
    { c: `sudo nano /etc/network/interfaces`, q: "3. Édite la configuration." },
    { b: "Contenu de /etc/network/interfaces (adresse par DHCP)", code:
`source /etc/network/interfaces.d/*

# Interface loopback
auto lo
iface lo inet loopback

# Interface ethernet en DHCP
auto [[enp0s10]]
iface [[enp0s10]] inet dhcp` },
    { b: "… ou adresse statique", code:
`auto [[enp0s10]]
iface [[enp0s10]] inet static
    address [[192.168.10.4/24]]
    gateway [[192.168.10.1]]
    dns-nameservers 8.8.8.8 1.1.1.1`,
      q: "`auto` active l'interface au démarrage ; `inet static` fixe l'adresse." },
    { c: `sudo nano /etc/resolv.conf`, q: "4. Configure les DNS." },
    { b: "Contenu de /etc/resolv.conf", code:
`nameserver 8.8.8.8
nameserver 1.1.1.1
options timeout:2 attempts:1`, q: "`timeout:2` : 2 secondes d'attente par serveur ; `attempts:1` : un seul essai avant de passer au suivant." },
    { c: `sudo chattr +i /etc/resolv.conf`, q: "Rend le fichier immuable : aucun service ne peut plus le réécrire.", r: 'moyen', o: [['+i', 'attribut immuable ; `chattr -i` pour le retirer']] },
    { c: `sudo systemctl enable networking`, q: "5. Active le service networking au démarrage…" },
    { c: `sudo systemctl restart networking`, q: "…et applique la configuration.", r: 'moyen' },
    { c: `sudo ifdown [[enp0s10]]`, q: "Désactive une interface…", r: 'moyen' },
    { c: `sudo ifup [[enp0s10]]`, q: "…puis la réactive avec la configuration du fichier." }
  ],
  quand: "Serveurs qui doivent avoir une configuration réseau statique et fiable.",
  attention: "NetworkManager ne gère plus le réseau : ses outils (nmcli, icône réseau) n'ont plus d'effet.",
  verifier: "Après un redémarrage, `ip a` montre l'adresse attendue et `ping` vers la passerelle répond.",
  scenario: "Serveur en production nécessitant une IP fixe stable.",
  plus: [['Avantage', 'Configuration stable et prévisible.']],
  voir: ['lx-networkmanager', 'lx-routage'] },

/* ======================= DIAGNOSTIC ET DÉPANNAGE ======================= */
{ id: 'lx-diag-reseau', d: 'linux', g: 'Diagnostic et dépannage', t: 'Diagnostic réseau : du câble au DNS', type: 'depannage', r: 'faible', du: '30 s', src: 'Diagnostic Réseau Linux',
  comprendre: "Tester dans l'ordre : interface → route → passerelle → Internet par adresse IP → Internet par nom. La première étape qui échoue désigne la couche en panne.",
  l: [
    { c: `ip -br addr show`, q: "1. Les interfaces sont-elles UP, avec une adresse ?", o: [['-br', 'sortie brève, une ligne par interface']] },
    { c: `ip a`, q: "Même chose, en détail." },
    { c: `ip route show`, q: "2. Existe-t-il une route par défaut ?" },
    { c: `ip route get 8.8.8.8`, q: "Par quelle interface et quelle passerelle partirait un paquet vers 8.8.8.8." },
    { c: `ping [[192.168.10.1]]`, q: "3. La passerelle répond-elle ?" },
    { c: `ping 8.8.8.8`, q: "4. Internet est-il joignable par adresse IP (sans DNS) ?" },
    { c: `ping google.com`, q: "5. Internet par nom : si l'étape 4 marche et pas celle-ci, c'est le DNS." },
    { c: `nslookup google.com`, q: "Interroge le DNS directement et montre quel serveur répond." },
    { c: `nslookup 0.debian.pool.ntp.org`, q: "Test DNS sur un serveur de temps : utile quand la synchronisation NTP échoue." },
    { c: `traceroute -n 8.8.8.8`, q: "Chemin jusqu'à la destination, routeur par routeur.", o: [['-n', 'adresses sans résolution de noms']] },
    { c: `ping -c 3 8.8.8.8`, q: "Mesure la latence sur 3 paquets.", o: [['-c 3', "envoie 3 paquets puis s'arrête"]] },
    { c: `ip -s link show`, q: "Compteurs par interface : erreurs et paquets perdus révèlent un câble ou un port défaillant.", o: [['-s', 'statistiques']] },
    { c: `ss -tulpn`, q: "Ports en écoute et programme associé.", o: [['-t / -u', 'TCP / UDP'], ['-l', 'en écoute'], ['-p', 'processus'], ['-n', 'numéros de ports']] },
    { c: `ip neigh show`, q: "Table ARP : correspondance adresse IP ↔ adresse MAC des voisins." },
    { c: `lshw -class network 2>/dev/null | head -20`, q: "Carte réseau, pilote, vitesse. `2>/dev/null` masque les messages d'erreur." },
    { c: `ethtool -i [[enp0s10]] 2>/dev/null`, q: "Pilote et firmware de la carte." },
    { c: `cat /proc/net/dev`, q: "Octets reçus et envoyés par interface depuis le démarrage.",
      fix: "L'ancienne fiche l'intitulait « Bandwidth » : ce sont des compteurs cumulés, pas un débit." },
    { c: `iwconfig 2>/dev/null | grep -i quality`, q: "Qualité du signal Wi-Fi, si la machine en a." },
    { b: "Script de diagnostic rapide", code:
`#!/bin/bash
echo "=== DIAGNOSTIC RÉSEAU RAPIDE ==="
ip -br addr show
ip route show
ping -c 2 8.8.8.8` }
  ],
  quand: "Premier diagnostic en cas de problème réseau.",
  verifier: "Identifier l'étape qui échoue en premier : c'est le point de rupture.",
  scenario: "« Le réseau ne marche plus » : diagnostic complet.",
  plus: [['Méthode', 'Suivre les commandes de haut en bas.']],
  voir: ['lx-traceroute', 'lx-firewall', 'lx-adressage', 'lx-diag-avance'] },

{ id: 'lx-traceroute', d: 'linux', g: 'Diagnostic et dépannage', t: 'Traceroute', type: 'commande', r: 'faible', du: '30 s', src: 'Traceroute',
  comprendre: "traceroute envoie des paquets dont la durée de vie (TTL) augmente d'un saut à chaque essai. Chaque routeur qui jette un paquet expiré répond : on obtient la liste des routeurs jusqu'à la destination.",
  l: [
    { c: `traceroute -q 3 8.8.8.8`, q: "Trace le chemin avec 3 sondes par saut (la valeur par défaut).", o: [['-q', 'nombre de sondes par saut']],
      fix: "L'ancienne fiche utilisait `traceroute 8.8.8.8 probe 3` et `show processes | include traceroute` : ce sont des commandes Cisco IOS, qui iront dans le domaine Réseau & Cisco." },
    { c: `traceroute -n 8.8.8.8`, q: "Même chose sans résoudre les noms : plus rapide.", o: [['-n', 'adresses numériques']] },
    { c: `pgrep -a traceroute`, q: "Trouve le numéro (PID) d'un traceroute qui tourne encore.", o: [['-a', 'affiche aussi la ligne de commande']] },
    { c: `kill [[PID]]`, q: "Arrête ce processus. Au premier plan, Ctrl+C suffit." }
  ],
  quand: "Identifier où se situe une panne réseau.",
  verifier: "Le chemin complet jusqu'à la destination s'affiche.",
  scenario: "« Je peux pinguer certaines IP mais pas d'autres. »",
  plus: [['Interprétation', "Le dernier saut qui répond indique où le chemin s'interrompt. Des `* * *` isolés sont normaux : certains routeurs ne répondent pas."]],
  voir: ['lx-diag-reseau'] },

{ id: 'lx-firewall', d: 'linux', g: 'Diagnostic et dépannage', t: 'Diagnostic du pare-feu local', type: 'depannage', r: 'eleve', du: '5 s', src: 'Diagnostic Firewall Local',
  comprendre: "Quand une connexion est bloquée sans raison apparente, on lit d'abord les règles, puis on désactive le pare-feu un instant pour voir si le problème disparaît. Debian récent utilise nftables ; iptables reste courant.",
  l: [
    { c: `sudo iptables -L -n -v`, q: "Règles iptables avec leurs compteurs." },
    { c: `sudo iptables -S`, q: "Les mêmes règles, écrites comme les commandes qui les ont créées : facile à relire ou à recopier." },
    { c: `sudo nft list ruleset`, q: "Règles nftables, le successeur d'iptables." },
    { c: `sudo ss -tulpn | grep LISTEN`, q: "Services qui attendent des connexions." },
    { c: `sudo netstat -tulpn 2>/dev/null | head -20`, q: "Ancienne commande équivalente à `ss` (paquet net-tools)." },
    { c: `sudo iptables -L 2>/dev/null | head -20`, q: "Aperçu rapide des premières règles." },
    { b: "Désactiver temporairement le pare-feu (test)", r: 'eleve', code:
`sudo iptables -F
sudo iptables -X
sudo iptables -t nat -F
sudo iptables -P INPUT ACCEPT
sudo iptables -P FORWARD ACCEPT
sudo iptables -P OUTPUT ACCEPT
sudo nft flush ruleset`,
      q: "`-F` vide les règles, `-X` supprime les chaînes personnalisées, `-P … ACCEPT` met la politique par défaut à « tout accepter », `nft flush ruleset` vide nftables.",
      w: "La machine n'est plus protégée : seulement en lab ou depuis la console, et remettre les règles juste après le test." },
    { c: `ping -c 3 8.8.8.8`, q: "Si la connexion fonctionne maintenant, c'est bien le pare-feu qui bloquait." }
  ],
  quand: "Une connexion réseau est bloquée inexplicablement.",
  attention: "Ne pas laisser le pare-feu désactivé en production !",
  scenario: "« Une application ne peut pas se connecter au réseau. »",
  plus: [['Méthode', 'Désactiver temporairement le pare-feu pour tester, puis le réactiver.']],
  voir: ['lx-nat', 'lx-securite'] },

{ id: 'lx-adressage', d: 'linux', g: 'Diagnostic et dépannage', t: "Résoudre les problèmes d'adressage", type: 'depannage', r: 'moyen', du: '30 s', src: 'Résolution Problèmes Spécifiques',
  comprendre: "Les cas classiques : une adresse APIPA 169.254.x.x (le DHCP n'a pas répondu), deux adresses sur la même interface, ou une configuration Netplan qui ne s'applique pas.",
  l: [
    { c: `sudo ip route del 169.254.0.0/16 dev [[enp0s10]]`, q: "Retire la route APIPA, créée automatiquement quand le DHCP ne répond pas." },
    { c: `sudo ip link set [[enp0s10]] down`, q: "Désactive l'interface avant de la nettoyer.", r: 'moyen', w: "Coupe la connexion : à faire depuis la console." },
    { c: `sudo ip addr flush dev [[enp0s10]]`, q: "Retire toutes les adresses de l'interface.", r: 'moyen' },
    { c: `sudo ip route flush dev [[enp0s10]]`, q: "Retire toutes les routes qui passent par elle.", r: 'moyen' },
    { c: `sudo dhclient -r [[enp0s10]]`, q: "Libère le bail DHCP…", o: [['-r', 'release : rendre l\'adresse']] },
    { c: `sudo dhclient [[enp0s10]]`, q: "…et en demande un nouveau." },
    { c: `sudo ip addr add [[192.168.10.20/24]] dev [[enp0s10]]`, q: "Pose une adresse temporaire pour dépanner." },
    { c: `sudo ip route add default via [[192.168.10.1]]`, q: "Ajoute la passerelle par défaut correspondante." },
    { c: `sudo ip addr del [[192.168.30.8/24]] dev [[enp0s10]]`, q: "Retire une adresse secondaire en trop." },
    { c: `sudo netplan generate && sudo netplan apply`, q: "Netplan (Ubuntu) : vérifie puis applique les fichiers /etc/netplan/*.yaml.", r: 'moyen' },
    { b: "IP fixe avec Netplan", code:
`sudo tee /etc/netplan/01-network.yaml > /dev/null << 'EOF'
network:
  version: 2
  renderer: networkd
  ethernets:
    enp0s10:
      dhcp4: false
      addresses: [192.168.30.6/24]
      routes:
        - to: default
          via: 192.168.30.1
      nameservers:
        addresses: [8.8.8.8, 8.8.4.4]
EOF`,
      q: "Écrit le fichier Netplan ; l'appliquer ensuite avec `sudo netplan apply`. Respecter l'indentation : YAML s'en sert pour la structure.",
      fix: "L'ancienne fiche utilisait `sudo cat > fichier`, qui échoue sans être root (la redirection est faite par le shell de l'utilisateur, pas par sudo) ; et `gateway4`, déprécié dans Netplan, remplacé par `routes: - to: default`." },
    { b: "Script de correction d'une IP en double", code:
`#!/bin/bash
INTERFACE=\${1:-enp0s10}
MAIN_IP=\${2:-192.168.30.6}
sudo ip addr flush dev $INTERFACE
sudo ip addr add $MAIN_IP/24 dev $INTERFACE
sudo systemctl restart systemd-networkd`,
      q: "`\${1:-enp0s10}` : premier argument du script, ou enp0s10 s'il est absent." }
  ],
  quand: "Problèmes réseau complexes ou configuration corrompue.",
  attention: "Certaines commandes coupent temporairement la connexion.",
  scenario: "« Interface avec plusieurs IP ou configuration réseau corrompue. »",
  plus: [['Diagnostic', "Commencer par `ip a` pour voir l'état actuel."]],
  voir: ['lx-networkmanager', 'lx-reinit', 'lx-diag-reseau'] },

{ id: 'lx-reinit', d: 'linux', g: 'Diagnostic et dépannage', t: 'Réinitialiser complètement le réseau', type: 'depannage', r: 'eleve', du: '2 min', src: 'Réinitialisation Complète',
  comprendre: "Dernier recours : arrêter tous les gestionnaires réseau, effacer l'état mémorisé par NetworkManager, nettoyer l'interface, puis laisser NetworkManager tout redétecter.",
  l: [
    { c: `sudo systemctl stop NetworkManager`, q: "1. Arrête les trois gestionnaires possibles…", r: 'moyen' },
    { c: `sudo systemctl stop networking`, q: "…" },
    { c: `sudo systemctl stop systemd-networkd`, q: "…pour qu'aucun ne reprenne la main pendant le nettoyage." },
    { c: `sudo rm -rf /var/lib/NetworkManager/*`, q: "2. Efface les baux et l'état mémorisés par NetworkManager.", r: 'eleve',
      w: "`rm -rf` est irréversible : relire le chemin avant de valider." },
    { c: `sudo ip link set [[enp0s10]] down`, q: "3. Nettoie l'interface…" },
    { c: `sudo ip addr flush dev [[enp0s10]]`, q: "…" },
    { c: `sudo ip route flush dev [[enp0s10]]`, q: "…adresses et routes." },
    { c: `sudo systemctl start NetworkManager`, q: "4. Relance NetworkManager…" },
    { c: `sudo systemctl enable NetworkManager`, q: "…et le garde au démarrage." },
    { c: `sudo nmcli device connect [[enp0s10]]`, q: "5. Le laisse détecter l'interface et la configurer." },
    { c: `echo "nameserver 8.8.8.8" | sudo tee /etc/resolv.conf`, q: "6. Remplace les DNS…", o: [['tee', 'sans -a : écrase le fichier']] },
    { c: `echo "nameserver 1.1.1.1" | sudo tee -a /etc/resolv.conf`, q: "…et ajoute un second serveur.", o: [['-a', 'ajoute à la fin']] },
    { c: `sudo chattr +i /etc/resolv.conf`, q: "Bloque le fichier pour qu'il ne soit plus réécrit." },
    { c: `sudo chattr -i /etc/resolv.conf`, q: "Pour le débloquer plus tard." }
  ],
  quand: "Quand rien d'autre ne fonctionne : dernier recours.",
  verifier: "`nmcli device status` indique « connecté » et `ping google.com` répond.",
  scenario: "Problèmes réseau persistants après toutes les tentatives.",
  plus: [['Impact', 'Perte temporaire de connectivité réseau.']],
  voir: ['lx-networkmanager', 'lx-adressage'] },

{ id: 'lx-diag-avance', d: 'linux', g: 'Diagnostic et dépannage', t: 'Diagnostic avancé', type: 'depannage', r: 'faible', du: '5 min', src: 'Diagnostic Avancé',
  comprendre: "Pour un problème intermittent ou complexe : analyser couche par couche, de la capture de paquets jusqu'au test HTTP, en passant par les journaux et les fichiers de configuration.",
  l: [
    { c: `sudo tcpdump -i [[enp0s10]] host [[192.168.10.4]]`, q: "Capture les paquets échangés avec une machine.", o: [['-i', 'interface'], ['host', 'filtre sur une adresse']] },
    { c: `ps aux | grep -E "(dhclient|NetworkManager)"`, q: "Les processus réseau tournent-ils ?" },
    { c: `sudo journalctl -u NetworkManager -f`, q: "Journal de NetworkManager, en direct.", o: [['-u', 'service'], ['-f', 'suit les nouvelles lignes']],
      fix: "Cette commande apparaissait deux fois dans l'ancienne fiche." },
    { c: `sudo journalctl -u networking -f`, q: "Journal du service networking (ifupdown)." },
    { c: `dmesg | grep -i network`, q: "Messages du noyau : pilote, lien qui monte ou tombe." },
    { c: `ls -la /etc/network/interfaces.d/`, q: "Fichiers de configuration complémentaires." },
    { c: `cat /etc/resolv.conf`, q: "Serveurs DNS utilisés." },
    { c: `cat /etc/netplan/*.yaml 2>/dev/null`, q: "Configuration Netplan, s'il y en a une." },
    { c: `resolvectl status`, q: "DNS utilisés par systemd-resolved, interface par interface.",
      fix: "L'ancienne fiche utilisait `systemd-resolve --status`, ancien nom retiré des versions récentes." },
    { c: `cat /var/lib/dhcp/dhclient.*.leases 2>/dev/null | grep "fixed-address" | head -5`, q: "Dernières adresses obtenues par DHCP." },
    { c: `traceroute -n 8.8.8.8`, q: "Où le chemin s'arrête-t-il ?" },
    { c: `ss -tuln`, q: "Ports en écoute." },
    { c: `curl -I http://google.com`, q: "Test HTTP : seulement les en-têtes de réponse.", o: [['-I', 'en-têtes uniquement']] },
    { c: `curl -I https://google.com`, q: "Test HTTPS : vérifie aussi le certificat." },
    { c: `ping [[192.168.10.1]]`, q: "Test du switch de niveau 3." },
    { c: `ping [[192.168.1.1]]`, q: "Test du pare-feu pfSense." },
    { c: `arp -n`, q: "Table ARP (ancienne commande, équivalente à `ip neigh`)." },
    { c: `nc -vz [[192.168.10.1]] 22`, q: "Le port SSH répond-il ?", o: [['-v', 'verbeux'], ['-z', 'teste le port sans envoyer de données']] },
    { c: `nc -vz [[192.168.1.1]] 443`, q: "Le port HTTPS répond-il ?" },
    { c: `ip link show type bridge 2>/dev/null`, q: "Ponts réseau (bridges) présents." },
    { c: `ip link show | grep "@"`, q: "Interfaces VLAN : elles s'affichent sous la forme `nom@parent`." },
    { b: "Sauvegarder la configuration réseau", code:
`mkdir -p ~/backup_network
sudo cp /etc/netplan/*.yaml ~/backup_network/ 2>/dev/null || true
sudo cp /etc/network/interfaces ~/backup_network/ 2>/dev/null || true
sudo nmcli connection show > ~/backup_network/nmcli_connections.txt 2>/dev/null || true`,
      q: "`|| true` : continue même si un fichier n'existe pas.",
      fix: "Ajout de `mkdir -p ~/backup_network` : sans ce dossier, les copies échouaient en silence." },
    { c: `docker network ls 2>/dev/null | head -10`, q: "Réseaux Docker : ils peuvent entrer en conflit avec les plages du réseau local." }
  ],
  quand: "Diagnostic approfondi de problèmes complexes.",
  verifier: "Identifier précisément l'origine du problème.",
  scenario: "Problème réseau intermittent ou complexe nécessitant une analyse approfondie.",
  plus: [['Méthode', 'Analyser couche par couche, du physique à l\'application.']],
  voir: ['lx-diag-reseau', 'lx-port'] },

{ id: 'lx-port', d: 'linux', g: 'Diagnostic et dépannage', t: 'Tester un port distant', type: 'commande', r: 'faible', du: '10 s', src: 'Vérification réseau sous Linux',
  comprendre: "`nc` (netcat) ouvre une connexion TCP vers un port : si elle réussit, le service écoute et aucun pare-feu ne bloque sur le chemin.",
  l: [
    { c: `nc -vz [[IP_DU_SERVEUR]] 631`, q: "Teste le port 631 (CUPS, le service d'impression).", o: [['-v', 'verbeux'], ['-z', 'sans envoyer de données']] },
    { c: `docker network connect bridge guacamole`, q: "Relie le conteneur Guacamole au réseau Docker « bridge »…" },
    { c: `docker network connect bridge guacamole_db`, q: "…ainsi que sa base de données…" },
    { c: `docker network connect bridge guacd`, q: "…et le démon guacd, pour qu'ils communiquent entre eux." }
  ],
  quand: "Vérifier la connectivité vers un service précis.",
  verifier: "nc affiche « succeeded » ou « open ».",
  scenario: "« Un service ne répond pas sur le réseau. »",
  voir: ['lx-diag-avance'] },

{ id: 'lx-logs-rip', d: 'linux', g: 'Diagnostic et dépannage', t: 'Journaux du routage RIP', type: 'commande', r: 'faible', du: '10 s', src: 'Analyse des logs sous Linux',
  comprendre: "Le démon `ripd` (suite Quagga ou FRR) écrit ses événements dans un journal : on y voit les routes apprises, les voisins et les erreurs.",
  l: [
    { c: `grep RIP /var/log/system.log`, q: "Affiche les lignes qui concernent RIP." },
    { c: `tail -f /var/log/system.log | grep ripd`, q: "Suit les messages de ripd en temps réel.", o: [['-f', 'suit les nouvelles lignes']] },
    { c: `ps aux | grep ripd`, q: "Le démon ripd tourne-t-il ?" }
  ],
  quand: "Diagnostic des services et protocoles réseau.",
  attention: "Le chemin du journal dépend du système : avec FRR sur Debian, `journalctl -u frr` remplace ce fichier.",
  scenario: "Problèmes avec le protocole RIP.",
  plus: [['Avantage', 'Debug précis des problèmes de services.']],
  voir: ['lx-nat-protocoles'] },

/* ======================= SYSTÈME ET MAINTENANCE ======================= */
{ id: 'lx-sed', d: 'linux', g: 'Système et maintenance', t: 'Modifier un fichier sans éditeur (sed, ed)', type: 'commande', r: 'moyen', du: '2 s', src: 'Traitement de fichiers sous Linux',
  comprendre: "`sed -i` modifie un fichier sur place. On lui indique où agir (numéro de ligne `2`, plage `2,4`, motif `/texte/`) et quoi faire : `i` insère avant la ligne, `d` la supprime.",
  l: [
    { c: `sed -i '1i # Commentaire' /etc/hosts`, q: "Insère une ligne de commentaire en tête du fichier.", r: 'moyen', o: [['-i', 'modifie le fichier sur place'], ['1i', 'insère avant la ligne 1']] },
    { c: `sed -i '1i[[Texte à insérer]]' /etc/hosts`, q: "Insère un texte en première ligne." },
    { c: `echo -e "Ligne 1\\nLigne 3" > fichier.txt`, q: "Crée un fichier de deux lignes.", o: [['-e', 'interprète `\\n` comme un retour à la ligne']] },
    { c: `sed -i '2iLigne 2 (ajoutée)' fichier.txt`, q: "Insère une ligne en position 2." },
    { c: `sed -i '2d' fichier.txt`, q: "Supprime la ligne 2.", r: 'moyen' },
    { c: `sed -i '/[[texte à supprimer]]/d' fichier.txt`, q: "Supprime toutes les lignes qui contiennent ce texte.", r: 'moyen' },
    { c: `sed -i '2,4d' fichier.txt`, q: "Supprime les lignes 2 à 4.", r: 'moyen' },
    { b: "Insérer une ligne avec ed", code:
`ed -s fichier.txt <<EOF
2i
Texte ajouté à la ligne 2
.
w
q
EOF`,
      q: "`2i` passe en insertion avant la ligne 2, `.` termine la saisie, `w` enregistre, `q` quitte.",
      fix: "Sur la page actuelle, ce bloc était tronqué à l'affichage : le navigateur prenait `<<EOF` pour une balise HTML." },
    { b: "Méthode manuelle avec head et tail", code:
`head -n 1 fichier.txt > tmp
echo "Nouvelle ligne 2" >> tmp
tail -n +2 fichier.txt >> tmp
mv tmp fichier.txt`,
      q: "`head -n 1` garde la première ligne, `tail -n +2` reprend tout à partir de la deuxième." }
  ],
  quand: "Modification rapide de fichiers de configuration.",
  attention: "Sauvegarder avant toute modification : `sed -i.bak` garde automatiquement une copie fichier.bak.",
  verifier: "Relire le fichier après modification (`cat`, `head`).",
  scenario: "Correction rapide de configuration sans éditeur.",
  voir: ['lx-script'] },

{ id: 'lx-maintenance', d: 'linux', g: 'Système et maintenance', t: 'Maintenance du système', type: 'commande', r: 'moyen', du: '5 min', src: 'Maintenance système sous Linux', plateforme: 'Debian / Ubuntu',
  comprendre: "Opérations de fond à lancer après des mises à jour ou en maintenance mensuelle : dépôts, démarrage (GRUB, initramfs), paquets orphelins et espace de /boot.",
  l: [
    { c: `apt modernize-sources`, q: "Convertit la liste des dépôts au nouveau format `.sources` (deb822), introduit avec APT 3 et Debian 13.", r: 'moyen' },
    { c: `sudo update-grub`, q: "Régénère le menu de démarrage GRUB, après l'ajout d'un noyau ou une modification de /etc/default/grub.", r: 'moyen' },
    { c: `sudo apt autoremove --purge`, q: "Supprime les paquets devenus inutiles.", o: [['--purge', 'supprime aussi leurs fichiers de configuration']] },
    { c: `sudo update-initramfs -u -k all`, q: "Régénère l'image de démarrage (initramfs) de chaque noyau.", r: 'moyen', o: [['-u', 'mettre à jour'], ['-k all', 'pour tous les noyaux installés']] },
    { c: `sudo apt install -f`, q: "Répare les dépendances cassées.", o: [['-f', '--fix-broken']] },
    { c: `df -h /boot`, q: "Espace libre sur /boot : plein, il empêche l'installation de nouveaux noyaux." }
  ],
  quand: "Maintenance périodique du système.",
  attention: "Certaines commandes demandent un redémarrage pour prendre effet.",
  verifier: "Système nettoyé ; `apt install -f` ne signale plus rien.",
  scenario: "Maintenance mensuelle ou après des mises à jour.",
  voir: ['lx-paquets'] },

{ id: 'lx-paquets', d: 'linux', g: 'Système et maintenance', t: 'Gérer les paquets', type: 'commande', r: 'moyen', du: '5 min', src: '3. Gestion des paquets',
  comprendre: "Debian et Ubuntu utilisent `apt`, Red Hat et ses dérivés `yum` (devenu `dnf` à partir de RHEL 8, où `yum` reste un alias). `update` rafraîchit la liste des paquets disponibles, `upgrade` installe les nouvelles versions.",
  l: [
    { c: `sudo apt update && sudo apt upgrade`, q: "Debian/Ubuntu : rafraîchit la liste, puis met tout à jour.", r: 'moyen', o: [['&&', "ne lance la seconde commande que si la première a réussi"]] },
    { c: `sudo apt install [[apache2]]`, q: "Installe un paquet." },
    { c: `sudo apt remove [[apache2]]`, q: "Désinstalle un paquet (en gardant sa configuration).", r: 'moyen' },
    { c: `sudo apt autoremove`, q: "Supprime les dépendances qui ne servent plus." },
    { c: `sudo yum update`, q: "RHEL/CentOS : met tout à jour.", r: 'moyen' },
    { c: `sudo yum install [[httpd]]`, q: "Installe un paquet." },
    { c: `sudo yum remove [[httpd]]`, q: "Désinstalle un paquet.", r: 'moyen' },
    { c: `sudo yum clean all`, q: "Vide le cache des paquets téléchargés." }
  ],
  quand: "Maintenance des paquets logiciels.",
  attention: "En production, tester les mises à jour sur un environnement de test d'abord.",
  scenario: "Mise à jour de sécurité mensuelle des serveurs.",
  plus: [['Routine', 'Mettre à jour régulièrement pour la sécurité.']],
  voir: ['lx-maintenance', 'lx-services'] },

{ id: 'lx-services', d: 'linux', g: 'Système et maintenance', t: 'Gérer les services', type: 'commande', r: 'moyen', du: '10 s', src: '4. Gestion des services',
  comprendre: "systemd est le gestionnaire de services des distributions actuelles (`systemctl`). `service` et `update-rc.d` viennent de l'ancien SysVinit et restent disponibles pour compatibilité.",
  l: [
    { c: `sudo systemctl start [[apache2]]`, q: "Démarre le service." },
    { c: `sudo systemctl stop [[apache2]]`, q: "L'arrête.", r: 'moyen' },
    { c: `sudo systemctl restart [[apache2]]`, q: "Le redémarre, par exemple après une modification de configuration.", r: 'moyen' },
    { c: `sudo systemctl enable [[apache2]]`, q: "Le lance automatiquement au démarrage." },
    { c: `sudo systemctl status [[apache2]]`, q: "État, PID et dernières lignes du journal : le premier réflexe en cas d'erreur." },
    { c: `sudo service [[apache2]] start`, q: "SysVinit : démarre." },
    { c: `sudo service [[apache2]] stop`, q: "SysVinit : arrête." },
    { c: `sudo service [[apache2]] restart`, q: "SysVinit : redémarre." },
    { c: `sudo update-rc.d [[apache2]] defaults`, q: "SysVinit : active au démarrage." }
  ],
  quand: "Gestion des services système.",
  verifier: "Tester le service après redémarrage (page web, port en écoute).",
  scenario: "Redémarrage d'un service après une modification de configuration.",
  plus: [['Diagnostic', '`systemctl status` montre les erreurs.']],
  voir: ['lx-surveillance'] },

{ id: 'lx-surveillance', d: 'linux', g: 'Système et maintenance', t: 'Surveiller le système', type: 'commande', r: 'faible', du: '30 s', src: '5. Surveillance et maintenance',
  comprendre: "Les quatre ressources à surveiller : disque, mémoire, processus, journaux.",
  l: [
    { c: `df -h`, q: "Espace disque par système de fichiers.", o: [['-h', 'tailles lisibles (Go, Mo)']] },
    { c: `du -sh [[/chemin]]`, q: "Taille d'un répertoire.", o: [['-s', 'total seulement'], ['-h', 'lisible']] },
    { c: `free -m`, q: "Mémoire utilisée et disponible, en Mo." },
    { c: `top`, q: "Moniteur d'activité (q pour quitter)." },
    { c: `htop`, q: "Version plus lisible de top (paquet htop)." },
    { c: `ps aux`, q: "Tous les processus." },
    { c: `pstree`, q: "Processus sous forme d'arbre : qui a lancé quoi." },
    { c: `kill -9 [[PID]]`, q: "Tue un processus immédiatement.", r: 'eleve', o: [['-9', 'SIGKILL : arrêt forcé, sans nettoyage']],
      w: "Essayer d'abord `kill PID`, qui laisse le programme se fermer proprement." },
    { c: `sudo journalctl -xe`, q: "Derniers messages de systemd, avec explications.", o: [['-x', 'ajoute des explications'], ['-e', 'va directement à la fin']] },
    { c: `sudo tail -f /var/log/syslog`, q: "Suit le journal système en temps réel." },
    { c: `sudo grep "error" /var/log/syslog`, q: "Filtre les erreurs du journal." }
  ],
  quand: "Surveillance quotidienne de l'état du système.",
  attention: "Sur Debian 12 et suivants, /var/log/syslog n'existe pas par défaut (rsyslog n'est plus installé) : utiliser `journalctl`.",
  scenario: "Investigation de problèmes de performance.",
  plus: [['Routine', 'Vérifier régulièrement espace disque et mémoire.'], ['Alertes', "Configurer des alertes pour l'espace disque critique."]],
  voir: ['lx-script', 'lx-services'] },

{ id: 'lx-script', d: 'linux', g: 'Système et maintenance', t: 'Script de surveillance disque et mémoire', type: 'procedure', r: 'moyen', du: '1 min', src: '8. Scripting avancé',
  comprendre: "Un script Bash simple qui compare l'occupation du disque et la mémoire libre à des seuils, et envoie un e-mail d'alerte. Lancé par cron, il devient une supervision minimale.",
  l: [
    { b: "surveillance.sh", code:
`#!/bin/bash
# Exemple de script de surveillance

# Variables
THRESHOLD=90
EMAIL="admin@example.com"

# Vérification espace disque
DISK_USAGE=$(df / | awk '{print $5}' | tail -1 | cut -d'%' -f1)

if [ $DISK_USAGE -gt $THRESHOLD ]; then
    echo "Alerte : Espace disque critique sur $(hostname)" | mail -s "Alerte disque" $EMAIL
fi

# Vérification mémoire
MEM_FREE=$(free -m | awk '/Mem:/ {print $4}')
if [ $MEM_FREE -lt 100 ]; then
    echo "Alerte : Mémoire faible sur $(hostname)" | mail -s "Alerte mémoire" $EMAIL
fi`,
      q: "`df / | awk '{print $5}'` extrait le pourcentage d'occupation ; `-gt` signifie « plus grand que », `-lt` « plus petit que ».",
      w: "La commande `mail` demande un paquet (mailutils) et un serveur d'envoi configuré." },
    { c: `chmod +x surveillance.sh`, q: "Rend le script exécutable." }
  ],
  quand: "Automatisation des tâches d'administration.",
  attention: "Tester les scripts en environnement de test d'abord.",
  scenario: "Création de scripts de monitoring personnalisés.",
  plus: [['Avantage', 'Gain de temps et moins d\'erreurs humaines.']],
  voir: ['lx-sauvegarde', 'lx-surveillance'] },

/* ======================= COMPTES, DROITS ET SÉCURITÉ ======================= */
{ id: 'lx-utilisateurs', d: 'linux', g: 'Comptes, droits et sécurité', t: 'Utilisateurs et groupes', type: 'commande', r: 'moyen', du: '2 min', src: '1. Gestion des utilisateurs et groupes',
  comprendre: "Chaque compte est une ligne de /etc/passwd, chaque groupe une ligne de /etc/group. Donner des droits à un groupe plutôt qu'à chaque utilisateur simplifie la gestion.",
  l: [
    { c: `sudo useradd -m -s /bin/bash [[jdupont]]`, q: "Crée un utilisateur.", o: [['-m', 'crée son dossier personnel'], ['-s', 'shell de connexion']] },
    { c: `sudo passwd [[jdupont]]`, q: "Lui définit un mot de passe." },
    { c: `sudo usermod -aG sudo [[jdupont]]`, q: "L'ajoute au groupe sudo : il peut administrer la machine.", r: 'moyen', o: [['-a', 'ajoute sans retirer les autres groupes'], ['-G', 'groupes secondaires']],
      w: "Sans `-a`, l'utilisateur est retiré de tous ses autres groupes." },
    { c: `sudo usermod -d [[/new/home/jdupont]] [[jdupont]]`, q: "Change son dossier personnel.", o: [['-d', 'nouveau dossier ; ajouter `-m` pour y déplacer le contenu']] },
    { c: `sudo groupadd [[admins_it]]`, q: "Crée un groupe." },
    { c: `sudo usermod -aG [[admins_it]] [[jdupont]]`, q: "Ajoute l'utilisateur au groupe." },
    { c: `cut -d: -f1 /etc/passwd`, q: "Liste tous les comptes.", o: [['-d:', 'séparateur « : »'], ['-f1', 'premier champ : le nom']] },
    { c: `sudo grep -Po '^sudo.+:\\K.*$' /etc/group`, q: "Liste les membres du groupe sudo.", o: [['-P', 'expressions régulières Perl'], ['-o', 'affiche seulement la partie trouvée'], ['\\K', "oublie ce qui précède dans le résultat"]] }
  ],
  quand: "Gestion des comptes utilisateurs sur un serveur Linux.",
  attention: "Vérifier les privilèges accordés aux utilisateurs.",
  verifier: "`id jdupont` liste ses groupes.",
  scenario: "Création de comptes pour une nouvelle équipe.",
  plus: [['Bonne pratique', 'Utiliser des groupes pour gérer les permissions.']],
  voir: ['lx-permissions', 'lx-ad'] },

{ id: 'lx-permissions', d: 'linux', g: 'Comptes, droits et sécurité', t: 'Permissions des fichiers', type: 'commande', r: 'moyen', du: '10 s', src: '2. Gestion des permissions',
  comprendre: "Trois catégories (propriétaire, groupe, autres) et trois droits : lecture r = 4, écriture w = 2, exécution x = 1. Chaque chiffre de `chmod 750` additionne les droits d'une catégorie.",
  l: [
    { c: `sudo chown [[jdupont]]:[[admins_it]] [[/chemin/du/fichier]]`, q: "Change le propriétaire et le groupe.", o: [['user:groupe', 'les deux à la fois']] },
    { c: `sudo chmod 750 [[/chemin/du/fichier]]`, q: "Droits en notation octale.", o: [['7', 'rwx pour le propriétaire'], ['5', 'r-x pour le groupe'], ['0', 'rien pour les autres']] },
    { c: `sudo chmod u=rwx,g=rx,o= [[/chemin/du/fichier]]`, q: "Le même réglage en notation symbolique.", o: [['u / g / o', 'propriétaire / groupe / autres']] },
    { c: `sudo chmod u+s [[/chemin/du/fichier]]`, q: "Bit SUID : le programme s'exécute avec les droits de son propriétaire.", r: 'eleve',
      w: "Sur un fichier appartenant à root, c'est une porte d'élévation de privilèges." },
    { c: `sudo chmod +t [[/chemin/du/repertoire]]`, q: "Sticky bit : dans ce dossier, chacun ne peut supprimer que ses propres fichiers (comme /tmp)." }
  ],
  quand: "Configuration des permissions de fichiers et répertoires.",
  attention: "SUID peut être dangereux s'il est mal utilisé.",
  verifier: "`ls -l` affiche les droits : `rwxr-x---` pour 750.",
  scenario: "Sécurisation d'un répertoire partagé entre utilisateurs.",
  plus: [['Bonne pratique', 'Principe du moindre privilège.']],
  voir: ['lx-utilisateurs'] },

{ id: 'lx-securite', d: 'linux', g: 'Comptes, droits et sécurité', t: 'Sécuriser un serveur', type: 'commande', r: 'moyen', du: '5 min', src: '6. Sécurité et réseau',
  comprendre: "Trois chantiers : un pare-feu qui n'ouvre que le nécessaire, un accès SSH par clés, et un audit régulier.",
  l: [
    { c: `sudo ufw allow 22/tcp`, q: "UFW (Ubuntu) : autorise SSH. À faire avant d'activer le pare-feu." },
    { c: `sudo ufw enable`, q: "Active le pare-feu.", r: 'eleve', w: "En SSH, sans la règle précédente, la connexion est coupée." },
    { c: `sudo ufw deny 23/tcp`, q: "Bloque Telnet." },
    { c: `sudo ufw status verbose`, q: "Règles et politique par défaut." },
    { c: `sudo firewall-cmd --permanent --add-port=80/tcp`, q: "firewalld (RHEL/CentOS) : ouvre le port 80.", o: [['--permanent', 'survit au redémarrage, mais demande un rechargement']] },
    { c: `sudo firewall-cmd --reload`, q: "Applique les règles permanentes." },
    { c: `ssh-keygen -t rsa -b 4096`, q: "Génère une paire de clés SSH pour l'utilisateur courant.", o: [['-t', 'algorithme'], ['-b', 'taille de la clé en bits']],
      fix: "L'ancienne fiche écrivait `sudo ssh-keygen`, qui crée la clé de root et non la vôtre." },
    { c: `sudo nano /etc/ssh/sshd_config`, q: "Configuration du serveur SSH (par exemple `PasswordAuthentication no`)." },
    { c: `sudo systemctl restart sshd`, q: "Applique la configuration.", r: 'moyen', w: "Garder une session ouverte jusqu'à avoir vérifié qu'une nouvelle connexion fonctionne." },
    { c: `sudo lynis audit system`, q: "Audit de sécurité complet, avec un score et des recommandations." },
    { c: `sudo chkrootkit`, q: "Recherche de rootkits connus." },
    { c: `sudo rkhunter --checkall`, q: "Seconde analyse anti-rootkit, plus large." }
  ],
  quand: "Renforcement de la sécurité du serveur.",
  attention: "Tester les règles du pare-feu avant de les déployer.",
  scenario: "Sécurisation d'un nouveau serveur exposé sur Internet.",
  plus: [['Bonne pratique', "Désactiver l'authentification SSH par mot de passe."]],
  voir: ['lx-ssh', 'lx-firewall'] },

{ id: 'lx-ssh', d: 'linux', g: 'Comptes, droits et sécurité', t: 'Clés SSH', type: 'commande', r: 'faible', du: '10 s', src: 'Gestion des clés SSH',
  comprendre: "Le fichier known_hosts mémorise l'empreinte de chaque serveur déjà contacté. Si un serveur est réinstallé, son empreinte change et SSH refuse la connexion pour vous protéger d'une usurpation.",
  l: [
    { c: `ssh-keygen -f '/root/.ssh/known_hosts' -R '[[IP_Host]]'`, q: "Retire l'ancienne empreinte d'un serveur.", o: [['-f', 'fichier known_hosts à modifier'], ['-R', "retire l'hôte indiqué"]] },
    { c: `ssh-keygen -t rsa -b 4096`, q: "Génère une nouvelle paire de clés RSA de 4096 bits." },
    { c: `ssh-keygen -t ed25519`, q: "Alternative recommandée aujourd'hui : clé plus courte, plus rapide, au moins aussi sûre." }
  ],
  quand: "Problèmes de connexion SSH dus à un changement d'hôte.",
  attention: "Ne retirer l'empreinte qu'après avoir vérifié que le changement est légitime (serveur réinstallé).",
  verifier: "L'erreur « Host key verification failed » disparaît.",
  scenario: "Erreur « Host key changed » lors de la connexion SSH.",
  voir: ['lx-securite'] },

{ id: 'lx-ad', d: 'linux', g: 'Comptes, droits et sécurité', t: 'Joindre un domaine Active Directory', type: 'procedure', r: 'moyen', du: '5 min', src: 'Intégration Active Directory',
  comprendre: "`realmd` détecte le domaine et configure tout ; `sssd` assure ensuite l'authentification des comptes du domaine ; Kerberos (krb5) fournit les tickets.",
  l: [
    { c: `sudo apt install realmd sssd adcli samba-common krb5-user packagekit`, q: "1. Installe les outils d'intégration." },
    { c: `sudo realm join --user=Administrateur [[MONDOMAINE.LOCAL]]`, q: "2. Joint la machine au domaine avec un compte autorisé (le mot de passe est demandé).", r: 'moyen' },
    { c: `realm list`, q: "3. Vérifie : affiche le domaine, sa configuration et les règles de connexion." },
    { c: `id [[utilisateur]]@[[mondomaine.local]]`, q: "Un compte du domaine est-il reconnu ?" },
    { c: `sudo realm leave --remove --user=Administrateur [[MONDOMAINE.LOCAL]]`, q: "Retire la machine du domaine et supprime son compte ordinateur dans l'AD.", r: 'moyen',
      fix: "L'ancienne fiche écrivait `realm leave --remove=/home/[username]` : `--remove` ne prend pas de chemin, il demande un compte autorisé (`--user`)." }
  ],
  quand: "Intégration d'un serveur Linux dans un domaine Windows.",
  attention: "Prérequis : accès réseau au contrôleur de domaine, et DNS qui résout le domaine.",
  verifier: "Connexion réussie avec un compte du domaine.",
  scenario: "Intégration d'un serveur Linux dans l'AD de l'entreprise.",
  voir: ['lx-utilisateurs'] },

/* ======================= PARTAGES ET TRANSFERTS ======================= */
{ id: 'lx-nfs', d: 'linux', g: 'Partages et transferts', t: 'Monter un partage NFS', type: 'procedure', r: 'moyen', du: '1 min', src: 'Montage de partage NFS',
  comprendre: "NFS est le partage de fichiers natif d'Unix. On monte le dossier distant sur un dossier local (point de montage) ; `/etc/fstab` ou `autofs` le rendent automatique.",
  l: [
    { c: `sudo apt install nfs-common`, q: "1. Installe le client NFS." },
    { c: `showmount -e [[192.168.100.10]]`, q: "2. Liste les partages proposés par le serveur.", o: [['-e', 'exports du serveur']] },
    { c: `mkdir -p /mnt/truenas_backup`, q: "3. Crée le point de montage.", o: [['-p', "crée les dossiers parents, sans erreur s'il existe"]] },
    { c: `mount -t nfs [[192.168.100.10]]:/mnt/tank/vmbackups /mnt/truenas_backup`, q: "4. Monte le partage (en root).", o: [['-t nfs', 'type de système de fichiers']] },
    { c: `df -h`, q: "5. Vérifie : le partage apparaît avec sa taille." },
    { c: `mount | grep nfs`, q: "Liste les montages NFS actifs." },
    { c: `ls /mnt/truenas_backup`, q: "Teste l'accès aux fichiers." },
    { c: `nano /etc/fstab`, q: "6. Pour un montage automatique au démarrage, ajoute la ligne ci-dessous." },
    { b: "Ligne à ajouter dans /etc/fstab", code: `192.168.100.10:/mnt/tank/vmbackups  /mnt/truenas_backup  nfs  rw,soft,nolock  0  0`,
      q: "`rw` lecture-écriture ; `soft` abandonne au lieu de bloquer si le serveur ne répond plus ; `nolock` désactive le verrouillage NFS ; `0 0` : pas de sauvegarde dump ni de vérification au boot." },
    { c: `umount /mnt/truenas_backup`, q: "Démonte le partage.", o: [['umount', "sans « n » : ce n'est pas une faute"]] },
    { c: `sudo apt install autofs`, q: "Alternative : autofs monte le partage au premier accès et le démonte après inactivité." },
    { b: "Ligne à ajouter dans /etc/auto.master", code: `/mnt/truenas  /etc/auto.truenas  --timeout=60`, q: "Dossier géré par autofs, fichier de description, démontage après 60 s d'inactivité." },
    { b: "Contenu de /etc/auto.truenas", code: `backup  -fstype=nfs,rw,soft,nolock  192.168.100.10:/mnt/tank/vmbackups`, q: "Le partage sera accessible dans /mnt/truenas/backup." },
    { c: `sudo systemctl restart autofs`, q: "Prend en compte la configuration." },
    { c: `ls /mnt/truenas/backup`, q: "Le premier accès déclenche le montage." }
  ],
  quand: "Accès à des partages NFS (TrueNAS, serveurs Linux).",
  attention: "Prérequis : serveur NFS joignable et partage autorisé pour cette machine.",
  verifier: "`df -h` montre le partage monté.",
  scenario: "Accès à un partage TrueNAS depuis un serveur Linux.",
  voir: ['lx-smb', 'lx-sauvegarde'] },

{ id: 'lx-smb', d: 'linux', g: 'Partages et transferts', t: 'Monter un partage SMB (Windows)', type: 'commande', r: 'moyen', du: '30 s', src: 'Montage de partage SMB',
  comprendre: "SMB (ou CIFS) est le protocole de partage de Windows. `smbclient` explore les partages, `mount -t cifs` en monte un comme un dossier local.",
  l: [
    { c: `smbclient -L [[IP_Serveur_SMB]] -U [[utilisateur]]`, q: "Liste les partages du serveur.", o: [['-L', 'liste'], ['-U', 'compte utilisé']] },
    { c: `sudo mount -t cifs -o username=[[utilisateur]],password=[[motdepasse]],vers=3.0,uid=$(id -u),gid=$(id -g),nosharesock //[[IP_Serveur_SMB]]/[[Nom_Partage]] /mnt/truenas_storage`, q: "Monte le partage.", r: 'moyen',
      o: [['vers=3.0', 'version du protocole SMB'], ['uid / gid', "les fichiers appartiennent à l'utilisateur courant"], ['nosharesock', 'une connexion réseau propre à ce montage']],
      w: "Le mot de passe en clair reste dans l'historique du shell : préférer le fichier d'identifiants ci-dessous." },
    { b: "Fichier d'identifiants /root/.smbcred (puis chmod 600)", code:
`username=utilisateur
password=motdepasse`, q: "`chmod 600` : lisible par root seulement." },
    { c: `sudo mount -t cifs -o credentials=/root/.smbcred,vers=3.0,uid=$(id -u),gid=$(id -g) //[[IP_Serveur_SMB]]/[[Nom_Partage]] /mnt/truenas_storage`, q: "Même montage, sans mot de passe sur la ligne de commande." }
  ],
  quand: "Accès à des partages Windows ou SMB.",
  attention: "Éviter de mettre le mot de passe en clair dans les scripts.",
  verifier: "Lecture et écriture possibles dans le dossier monté.",
  scenario: "Accès à un partage Windows depuis Linux.",
  voir: ['lx-nfs'] },

{ id: 'lx-ftp', d: 'linux', g: 'Partages et transferts', t: 'Serveur FTP avec vsftpd', type: 'procedure', r: 'moyen', du: '5 min', src: 'Serveur SFTP',
  comprendre: "vsftpd est un serveur FTP. Le `chroot` enferme chaque utilisateur dans son dossier : il ne peut pas remonter dans l'arborescence du serveur.",
  l: [
    { c: `sudo apt update`, q: "1. Met à jour la liste des paquets…" },
    { c: `sudo apt install vsftpd`, q: "…et installe vsftpd.",
      fix: "L'ancienne fiche s'intitulait « Serveur SFTP » : vsftpd sert le FTP (et le FTPS chiffré). Le SFTP, lui, passe par SSH (OpenSSH), sans vsftpd." },
    { c: `sudo systemctl enable vsftpd`, q: "Le lance au démarrage…" },
    { c: `sudo systemctl start vsftpd`, q: "…et le démarre." },
    { c: `sudo nano /etc/vsftpd.conf`, q: "2. Ajoute la configuration ci-dessous." },
    { b: "À ajouter dans /etc/vsftpd.conf", code:
`listen=YES
anonymous_enable=NO
local_enable=YES
write_enable=YES
chroot_local_user=YES
user_sub_token=$USER
local_root=/home/$USER/ftp
pasv_min_port=40000
pasv_max_port=50000`,
      q: "Pas d'accès anonyme, connexion des comptes locaux, écriture autorisée, chaque utilisateur enfermé dans /home/<lui>/ftp, et une plage de ports pour le mode passif (à ouvrir dans le pare-feu)." },
    { c: `sudo adduser ftpuser`, q: "3. Crée le compte FTP." },
    { c: `mkdir -p /home/ftpuser/ftp/files`, q: "Crée son dossier." },
    { c: `chmod 550 /home/ftpuser/ftp`, q: "La racine du chroot ne doit pas être modifiable, sinon vsftpd refuse la connexion.",
      w: "Pour écrire dans files, il doit appartenir à ftpuser : `sudo chown ftpuser: /home/ftpuser/ftp/files`." },
    { c: `sudo systemctl restart vsftpd`, q: "4. Applique la configuration." },
    { c: `ftp [[adresse_ip_serveur]]`, q: "5. Teste depuis un client." }
  ],
  quand: "Mise en place d'un serveur de transfert de fichiers.",
  attention: "FTP envoie identifiants et fichiers en clair : activer le FTPS (TLS) ou préférer le SFTP hors d'un lab.",
  verifier: "Connexion FTP réussie depuis un client, sans pouvoir sortir du dossier ftp.",
  scenario: "Mise en place d'un serveur de fichiers accessible par FTP.",
  plus: [['Sécurité', 'Configurer correctement les permissions et le chroot.']],
  voir: ['lx-securite'] },

/* ======================= SAUVEGARDE ======================= */
{ id: 'lx-sauvegarde', d: 'linux', g: 'Sauvegarde', t: 'Sauvegarder et planifier', type: 'commande', r: 'moyen', du: 'variable', src: '7. Sauvegarde et restauration',
  comprendre: "`tar` fait une archive complète, `rsync` copie seulement les différences, `mysqldump` et `pg_dumpall` exportent les bases de données, et `cron` lance tout cela automatiquement.",
  l: [
    { c: `sudo tar -czvf backup-$(date +%F).tar.gz [[/dossier/a/sauvegarder]]`, q: "Archive compressée, datée du jour.", o: [['-c', 'créer'], ['-z', 'compresser avec gzip'], ['-v', 'afficher les fichiers'], ['-f', "nom de l'archive"], ['$(date +%F)', 'date au format 2026-12-02']] },
    { c: `sudo rsync -av --delete --link-dest=[[/previous/backup]] [[/source]] [[/destination]]/backup-$(date +%F)`, q: "Sauvegarde incrémentielle : les fichiers inchangés sont des liens vers la sauvegarde précédente, donc ne prennent pas de place.", r: 'moyen',
      o: [['-a', 'archive : garde droits, dates, liens'], ['--delete', "supprime de la destination ce qui n'existe plus à la source"], ['--link-dest', 'sauvegarde de référence']] },
    { c: `sudo mysqldump -u root -p --all-databases > full_backup.sql`, q: "Exporte toutes les bases MySQL/MariaDB.", o: [['-p', 'demande le mot de passe']] },
    { c: `sudo pg_dumpall -U postgres > full_backup.sql`, q: "Exporte toutes les bases PostgreSQL." },
    { c: `(crontab -l 2>/dev/null; echo "0 2 * * * /chemin/vers/script_backup.sh") | crontab -`, q: "Ajoute une tâche quotidienne à 2 h du matin sans effacer les tâches existantes.",
      o: [['0 2 * * *', 'minute 0, heure 2, tous les jours'], ['crontab -', 'remplace la table par ce qui arrive sur l\'entrée']] }
  ],
  quand: "Mise en place d'une stratégie de sauvegarde.",
  attention: "Tester régulièrement la restauration des sauvegardes.",
  scenario: "Mise en place d'un plan de sauvegarde automatisé.",
  plus: [['Stratégie', 'Règle 3-2-1 : 3 copies, sur 2 supports différents, dont 1 hors site.']],
  voir: ['lx-nfs', 'lx-glpi-sauvegarde', 'lx-script'] },

/* ======================= GLPI ======================= */
{ id: 'lx-glpi-config', d: 'linux', g: 'GLPI', t: 'GLPI : lire la configuration de la base', type: 'commande', r: 'faible', du: '1 min', src: '9. Administration GLPI',
  comprendre: "GLPI stocke les paramètres de connexion à sa base de données dans config/config_db.php. Les lire est souvent la première étape d'un dépannage.",
  l: [
    { c: `cat /var/www/html/glpi/config/config_db.php`, q: "Affiche tout le fichier." },
    { c: `grep -E "(dbhost|dbuser|dbpassword|dbdefault)" /var/www/html/glpi/config/config_db.php`, q: "Seulement l'hôte, le compte, le mot de passe et le nom de la base.", o: [['-E', 'expression régulière étendue : (a|b) = a ou b']] },
    { b: "Version détaillée avec PHP", code:
`php -r '
    include "/var/www/html/glpi/config/config_db.php";
    echo "Hôte: " . $DB->dbhost . "\\n";
    echo "Base: " . $DB->dbdefault . "\\n";
    echo "Utilisateur: " . $DB->dbuser . "\\n";
    echo "Mot de passe: " . $DB->dbpassword . "\\n";
'`, q: "Charge le fichier de configuration et affiche chaque paramètre.", w: "Affiche le mot de passe de la base en clair à l'écran." },
    { c: `sudo find / -name "config_db.php" 2>/dev/null`, q: "Retrouve le fichier si GLPI n'est pas dans /var/www/html/glpi." }
  ],
  quand: "Administration et dépannage de GLPI.",
  scenario: "Problèmes d'accès à la base de GLPI.",
  voir: ['lx-glpi-mysql', 'lx-glpi-console'] },

{ id: 'lx-glpi-mysql', d: 'linux', g: 'GLPI', t: 'GLPI : explorer la base MySQL', type: 'commande', r: 'faible', du: '1 min', src: '9. Administration GLPI',
  comprendre: "`mysql -e` exécute une requête SQL directement depuis le terminal, sans ouvrir de session interactive.",
  l: [
    { c: `mysql -u root -p -e "SHOW DATABASES;"`, q: "Liste les bases.", o: [['-u', 'compte'], ['-p', 'demande le mot de passe'], ['-e', 'exécute la requête puis quitte']] },
    { c: `mysql -u root -p -e "USE glpi_db; SHOW TABLES;"`, q: "Liste les tables de GLPI." },
    { c: `mysql -u root -p -e "SELECT user, host FROM mysql.user;"`, q: "Comptes MySQL existants." },
    { c: `mysql -u root -p -e "SHOW GRANTS FOR 'glpi_admin'@'localhost';"`, q: "Droits du compte utilisé par GLPI." }
  ],
  quand: "Vérifier la base et les droits du compte GLPI.",
  voir: ['lx-glpi-config', 'lx-glpi-droits'] },

{ id: 'lx-glpi-console', d: 'linux', g: 'GLPI', t: "GLPI : console et vérifications", type: 'depannage', r: 'faible', du: '2 min', src: '9. Administration GLPI',
  comprendre: "GLPI fournit une console (`php bin/console`) pour vérifier l'installation sans passer par l'interface web. Ses services dépendants sont Apache, MySQL et, pour l'inventaire réseau, SNMP.",
  l: [
    { c: `cd /var/www/html/glpi`, q: "La console se lance depuis le dossier de GLPI." },
    { c: `php bin/console glpi:system:status`, q: "État général : base, cache, extensions PHP." },
    { c: `php bin/console glpi:database:check`, q: "Vérifie que la structure de la base correspond à la version de GLPI." },
    { c: `systemctl status apache2`, q: "Le serveur web tourne-t-il ?" },
    { c: `systemctl status mysql`, q: "La base de données ?" },
    { c: `systemctl status snmpd`, q: "Le service SNMP (inventaire réseau) ?" },
    { c: `curl -I http://localhost/glpi`, q: "GLPI répond-il en local ? (200 ou 302 = oui)" },
    { c: `tail -f /var/log/apache2/error.log`, q: "Erreurs PHP et Apache en direct." },
    { c: `tail -f /var/log/syslog | grep snmp`, q: "Messages SNMP en direct." }
  ],
  quand: "Problèmes d'accès ou de performance avec GLPI.",
  plus: [['Monitoring', "Vérifier régulièrement l'état des services."]],
  voir: ['lx-glpi-config'] },

{ id: 'lx-glpi-droits', d: 'linux', g: 'GLPI', t: 'GLPI : donner les droits super-admin', type: 'procedure', r: 'moyen', du: '2 min', src: '9. Administration GLPI',
  comprendre: "Les profils d'un utilisateur sont dans la table glpi_profiles_users. Dans une installation par défaut, le profil n°4 est « Super-Admin ».",
  l: [
    { b: "Donner le profil Super-Admin", r: 'moyen', code:
`mysql -u glpi_admin -p -h localhost glpi_db -e "
UPDATE glpi_profiles_users
SET profiles_id = 4
WHERE users_id = (SELECT id FROM glpi_users WHERE name = 'glpi_admin');"`,
      fix: "L'ancienne fiche écrivait le mot de passe dans la commande (`-p'VotreMotDePasse'`) : il restait visible dans l'historique et la liste des processus. `-p` seul le demande." },
    { b: "Si l'utilisateur n'a aucun profil : l'ajouter", code:
`mysql -u glpi_admin -p -h localhost glpi_db -e "
INSERT INTO glpi_profiles_users (users_id, profiles_id, entities_id, is_recursive, is_dynamic)
VALUES (
  (SELECT id FROM glpi_users WHERE name = 'glpi_admin'),
  4, 0, 1, 0
);"`, q: "Entité 0 (racine), récursif : le profil s'applique à toutes les sous-entités." },
    { b: "Vérifier", code:
`mysql -u glpi_admin -p -h localhost glpi_db -e "
SELECT u.name, p.name as profile
FROM glpi_users u
JOIN glpi_profiles_users pu ON u.id = pu.users_id
JOIN glpi_profiles p ON pu.profiles_id = p.id
WHERE u.name = 'glpi_admin';"`, q: "Doit afficher « Super-Admin » pour glpi_admin." }
  ],
  quand: "Un compte GLPI a perdu ses droits d'administration.",
  attention: "Sauvegarder la base avant toute modification directe en SQL.",
  voir: ['lx-glpi-sauvegarde', 'lx-glpi-mysql'] },

{ id: 'lx-glpi-versions', d: 'linux', g: 'GLPI', t: 'GLPI : vérification des nouvelles versions', type: 'commande', r: 'moyen', du: '1 min', src: '9. Administration GLPI',
  comprendre: "GLPI vérifie en ligne s'il existe une nouvelle version. Ce réglage se trouve dans la table glpi_configs (`checkversion`, `founded_new_version`).",
  l: [
    { b: "Désactiver, réactiver et vérifier", code:
`mysql -u root -p glpi_db << 'EOF'
-- Désactiver vérification versions
UPDATE glpi_configs SET value = '0' WHERE name = 'founded_new_version';
UPDATE glpi_configs SET value = '0' WHERE name = 'checkversion';

-- Réactiver vérification versions
UPDATE glpi_configs SET value = '1' WHERE name = 'checkversion';
UPDATE glpi_configs SET value = '' WHERE name = 'founded_new_version';

-- Vérification configuration
SELECT name, value FROM glpi_configs WHERE name IN ('founded_new_version', 'checkversion');

-- Créer configuration manquante
INSERT INTO glpi_configs (name, value, context)
VALUES ('checkversion', '1', 'core')
ON DUPLICATE KEY UPDATE value = '1';
EOF`,
      q: "Les lignes `--` sont des commentaires SQL. N'exécuter que le groupe voulu (désactiver OU réactiver) : enchaînés, le second annule le premier." }
  ],
  quand: "Bloquer ou rétablir la vérification des mises à jour de GLPI.",
  voir: ['lx-glpi-mysql'] },

{ id: 'lx-glpi-fuseaux', d: 'linux', g: 'GLPI', t: 'GLPI : activer les fuseaux horaires', type: 'procedure', r: 'faible', du: '2 min', src: '9. Administration GLPI',
  comprendre: "Pour gérer plusieurs fuseaux horaires, GLPI a besoin des tables de fuseaux de MySQL, remplies et lisibles par son compte.",
  l: [
    { c: `cd /var/www/html/glpi`, q: "1. Dossier de GLPI." },
    { c: `php bin/console database:enable_timezones`, q: "Active les fuseaux horaires dans GLPI." },
    { c: `php bin/console database:check_timezones`, q: "Vérifie que MySQL les fournit." },
    { b: "2. Autoriser le compte GLPI à lire les tables de fuseaux", code:
`mysql -u root -p << 'EOF'
GRANT SELECT ON mysql.time_zone_name TO 'glpi_admin'@'localhost';
GRANT SELECT ON mysql.time_zone TO 'glpi_admin'@'localhost';
GRANT SELECT ON mysql.time_zone_leap_second TO 'glpi_admin'@'localhost';
GRANT SELECT ON mysql.time_zone_transition TO 'glpi_admin'@'localhost';
GRANT SELECT ON mysql.time_zone_transition_type TO 'glpi_admin'@'localhost';
FLUSH PRIVILEGES;
EOF` },
    { c: `mysql_tzinfo_to_sql /usr/share/zoneinfo | mysql -u root -p mysql`, q: "3. Remplit les tables de fuseaux de MySQL à partir de ceux du système." }
  ],
  quand: "GLPI signale que les fuseaux horaires ne sont pas disponibles.",
  verifier: "`php bin/console database:check_timezones` ne signale plus d'erreur.",
  voir: ['lx-glpi-console'] },

{ id: 'lx-glpi-agent', d: 'linux', g: 'GLPI', t: "GLPI : agent d'inventaire Windows", type: 'procedure', r: 'moyen', du: '2 min', src: '9. Administration GLPI', plateforme: 'Windows (sur le poste)',
  comprendre: "L'agent GLPI tourne sur chaque poste et remonte son inventaire. Sa configuration se règle dans agent.cfg, sur le poste Windows lui-même.",
  l: [
    { c: `net stop "GLPI Agent"`, q: "Invite de commandes Windows en administrateur : arrête l'agent.",
      fix: "L'ancienne fiche affichait ces commandes avec `echo` depuis Linux : il faut les lancer sur le poste Windows." },
    { c: `timeout /t 30`, q: "Attend 30 secondes." },
    { c: `net start "GLPI Agent"`, q: "Redémarre l'agent." },
    { b: "Contenu de C:\\Program Files\\GLPI-Agent\\agent.cfg", code:
`# Désactiver scans réseau
modules = inventory,deploy,collect
no-task = netdiscovery,netinventory

[netdiscovery]
enabled = 0

[netinventory]
enabled = 0

[network]
delay = 0
no-task = 1`,
      q: "Garde l'inventaire, le déploiement et la collecte ; désactive la découverte et l'inventaire réseau.",
      fix: "L'ancienne fiche écrivait ce fichier avec `cat > \"C:\\Program Files\\…\"`, une commande Linux sur un chemin Windows : à éditer directement sur le poste." }
  ],
  quand: "L'agent GLPI provoque des scans réseau indésirables.",
  attention: "Redémarrer l'agent après toute modification de agent.cfg.",
  voir: ['lx-glpi-console'] },

{ id: 'lx-glpi-reinit', d: 'linux', g: 'GLPI', t: 'GLPI : reconfigurer ou réinstaller', type: 'procedure', r: 'eleve', du: '5 min', src: '9. Administration GLPI',
  comprendre: "La console peut vider le cache, reconfigurer l'accès à la base ou réinstaller le schéma. À ne faire qu'après une sauvegarde complète.",
  l: [
    { c: `cd /var/www/html/glpi`, q: "Dossier de GLPI." },
    { c: `php bin/console glpi:system:clear_cache`, q: "Vide le cache : sans risque, à essayer en premier." },
    { b: "Reconfigurer l'accès à la base", r: 'moyen', code:
`php bin/console glpi:database:configure \\
    --db-host=localhost \\
    --db-name=glpi_db \\
    --db-user=glpi_admin \\
    --db-password=VotreMotDePasse \\
    --reconfigure`, q: "Réécrit config_db.php avec ces paramètres.", w: "Le mot de passe reste dans l'historique du shell : le supprimer ensuite (`history -d`) ou omettre l'option pour qu'il soit demandé." },
    { b: "Réinstaller le schéma de la base", r: 'eleve', code:
`php bin/console glpi:database:install \\
    --db-host=localhost \\
    --db-name=glpi_db \\
    --db-user=glpi_admin \\
    --db-password=VotreMotDePasse \\
    --force`,
      w: "`--force` écrase la base existante : faire d'abord la sauvegarde complète.",
      fix: "L'ancienne fiche présentait cette commande comme « réinstallation sans perte de données » : avec `--force`, les données existantes sont remplacées." }
  ],
  quand: "GLPI ne démarre plus après une migration ou une corruption.",
  attention: "Sauvegarder la base et les fichiers avant toute réinstallation.",
  voir: ['lx-glpi-sauvegarde'] },

{ id: 'lx-glpi-sauvegarde', d: 'linux', g: 'GLPI', t: 'GLPI : sauvegarder base et fichiers', type: 'procedure', r: 'faible', du: '5 min', src: '9. Administration GLPI',
  comprendre: "Une sauvegarde GLPI complète comprend la base de données, les fichiers de configuration et le dossier files (pièces jointes, documents).",
  l: [
    { c: `BACKUP_DIR="/root/glpi_backup_$(date +%Y%m%d_%H%M%S)"`, q: "1. Nom du dossier de sauvegarde, daté à la seconde." },
    { c: `mkdir -p $BACKUP_DIR`, q: "Crée le dossier." },
    { c: `mysqldump -u root -p glpi_db > "$BACKUP_DIR/glpi_db_complete.sql"`, q: "2. Base complète : structure et données." },
    { c: `mysqldump -u root -p --no-create-info glpi_db > "$BACKUP_DIR/glpi_db_data_only.sql"`, q: "Données seules.", o: [['--no-create-info', 'sans les ordres de création des tables']] },
    { c: `mysqldump -u root -p --no-data glpi_db > "$BACKUP_DIR/glpi_db_structure_only.sql"`, q: "Structure seule.", o: [['--no-data', 'tables vides']] },
    { c: `cp /var/www/html/glpi/config/config_db.php "$BACKUP_DIR/"`, q: "3. Fichiers de configuration." },
    { c: `cp /var/www/html/glpi/config/local_define.php "$BACKUP_DIR/" 2>/dev/null || true`, q: "Fichier optionnel : pas d'erreur s'il n'existe pas." },
    { c: `tar -czf "$BACKUP_DIR/glpi_files.tar.gz" -C /var/www/html/glpi/files . 2>/dev/null || true`, q: "4. Documents et pièces jointes.", o: [['-C', "se place dans ce dossier avant d'archiver"]] }
  ],
  quand: "Avant toute mise à jour ou modification de GLPI.",
  attention: "Toujours sauvegarder avant les modifications.",
  verifier: "`ls -lh $BACKUP_DIR` : les fichiers .sql et .tar.gz ne sont pas vides.",
  voir: ['lx-sauvegarde', 'lx-glpi-reinit'] },

/* ======================= PÉRIPHÉRIQUES ======================= */
{ id: 'lx-scanner', d: 'linux', g: 'Périphériques', t: 'Scanner réseau (SANE)', type: 'commande', r: 'faible', du: '10 s', src: 'Scanner Virtuel sous Linux',
  comprendre: "SANE est la couche de numérisation de Linux. Son pilote « test » produit une fausse image : on vérifie toute la chaîne réseau sans avoir besoin d'un vrai scanner.",
  l: [
    { c: `scanimage -L`, q: "Liste les scanners détectés." },
    { c: `scanimage -d "net:[[IP_Scanner]]:test:0" --format=png > fake-scan.png`, q: "Numérise depuis le scanner virtuel d'une machine distante.", o: [['-d', 'périphérique : net:<hôte>:<pilote>:<numéro>'], ['--format', "format de l'image"]] }
  ],
  quand: "Tester la connectivité avec des scanners réseau.",
  verifier: "`scanimage -L` liste le scanner réseau et fake-scan.png n'est pas vide.",
  scenario: "« Le scanner réseau n'est pas détecté. »",
  plus: [['Utilisation', 'Vérifier que SANE détecte correctement le scanner.']] }

]);
