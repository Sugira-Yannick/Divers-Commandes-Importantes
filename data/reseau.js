/* Domaine Réseau & Cisco : cartes Cisco, pfSense, outils réseau Linux (capture, SNMP, tunnels, performance).
   Les cartes « Commandes Réseau PowerShell » vont dans le domaine Windows. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

/* ======================= CISCO ======================= */
{ id: 'rx-rip', d: 'reseau', g: 'Cisco IOS', t: 'RIP sur Cisco', type: 'commande', r: 'moyen', du: '2 s', src: 'RIP Cisco', plateforme: 'Cisco IOS',
  comprendre: "RIP est un protocole de routage dynamique à vecteur de distance : chaque routeur annonce ses routes à ses voisins toutes les 30 secondes, avec un nombre de sauts comme métrique (16 = injoignable). Les commandes `show` se tapent en mode privilégié, les autres dans `router rip` ou dans une interface.",
  l: [
    { c: `show ip route rip`, q: "Routes apprises par RIP (repérées par un R dans la table)." },
    { c: `show ip rip neighbors`, q: "Voisins RIP connus." },
    { c: `show ip rip database`, q: "Base RIP : tous les réseaux annoncés et reçus." },
    { c: `show run | section router rip`, q: "Configuration RIP actuelle.", o: [['| section', 'filtre un bloc de la configuration']] },
    { c: `passive-interface default`, q: "Dans `router rip` : n'envoie plus d'annonces sur aucune interface…", r: 'moyen' },
    { b: "…sauf sur celles qui en ont besoin", code: `int [[GigabitEthernet0/0]]\n no passive-interface`, q: "Interface où RIP doit continuer à annoncer.",
      fix: "L'ancienne fiche plaçait `no passive-interface` sous `int` : sur IOS, cette commande se tape dans `router rip` (`no passive-interface GigabitEthernet0/0`). Les deux formes sont montrées." },
    { c: `no passive-interface [[GigabitEthernet0/0]]`, q: "Forme correcte, à taper dans `router rip`." },
    { b: "Modifier la métrique reçue sur une interface", code: `int [[GigabitEthernet0/0]]\n ip rip metric 1`, q: "Ajuste le coût des routes RIP passant par cette interface (selon la plateforme)." },
    { b: "Ne plus envoyer de RIP sur une interface", code: `int [[GigabitEthernet0/0]]\n no ip rip send`, q: "L'interface reçoit encore les annonces mais n'en envoie plus." },
    { b: "Forcer les broadcasts RIP v2", code: `int [[GigabitEthernet0/0]]\n ip rip v2-broadcast`, q: "RIPv2 envoie normalement en multicast (224.0.0.9) ; utile face à un voisin qui n'écoute que le broadcast." },
    { c: `debug ip rip`, q: "Affiche en direct les annonces envoyées et reçues.", r: 'moyen', w: "Peut saturer la console et le processeur d'un équipement chargé." },
    { c: `undebug all`, q: "Arrête tous les débogages." },
    { c: `clear ip route *`, q: "Vide la table de routage : elle se reconstruit avec les annonces suivantes.", r: 'eleve', w: "Coupe brièvement le routage de tout l'équipement." }
  ],
  quand: "Diagnostic et configuration du protocole RIP.",
  attention: "Le debug RIP peut générer beaucoup de messages en production.",
  verifier: "`show ip route rip` montre les routes apprises.",
  scenario: "Les routes RIP ne sont pas propagées correctement.",
  voir: ['rx-tunnel-cisco', 'lx-nat-protocoles', 'lx-logs-rip', 'rx-tcpdump'] },

{ id: 'rx-multicast', d: 'reseau', g: 'Cisco IOS', t: 'Multicast sur Cisco (PIM, IGMP)', type: 'commande', r: 'moyen', du: '10 s', src: 'Multicast Cisco', plateforme: 'Cisco IOS',
  comprendre: "Le multicast envoie un même flux à un groupe de récepteurs (adresses 224.0.0.0/4). IGMP permet aux machines de s'abonner à un groupe ; PIM construit l'arbre de diffusion entre routeurs ; le contrôle RPF vérifie qu'un flux arrive bien par l'interface qui mène à sa source.",
  l: [
    { c: `configure terminal`, q: "Mode configuration…" },
    { c: `ip multicast-routing`, q: "…puis active le routage multicast sur l'équipement.", r: 'moyen',
      fix: "L'ancienne fiche écrivait « configure terminal => ip multicast-routing » sur une ligne : ce sont deux commandes successives." },
    { b: "Activer PIM et IGMPv2 sur une interface", code: `int [[GigabitEthernet0/1]]\n ip pim sparse-mode\n ip igmp version 2`, q: "PIM en mode sparse (les routeurs ne reçoivent un flux que s'ils l'ont demandé) et IGMP version 2 pour les machines." },
    { c: `show ip mroute`, q: "Table multicast : quelles sources envoient vers quels groupes, par quelles interfaces." },
    { c: `show ip igmp groups`, q: "Groupes auxquels des machines se sont abonnées." },
    { c: `show ip pim interface`, q: "Interfaces où PIM est actif." },
    { c: `show ip rpf [[224.0.0.9]]`, q: "Contrôle RPF : par quelle interface le routeur attend le trafic de cette adresse." },
    { c: `debug ip igmp`, q: "Messages IGMP en direct (abonnements, départs).", r: 'moyen' },
    { c: `redistribute connected`, q: "Dans le processus de routage (par exemple `router rip`) : annonce aussi les réseaux directement connectés." }
  ],
  quand: "Diffusion vidéo ou audio en multicast.",
  attention: "Protocole avancé : bien comprendre PIM et IGMP avant de modifier la production.",
  verifier: "`show ip mroute` affiche des entrées (S,G) pour le flux.",
  scenario: "Mise en place d'une diffusion vidéo multicast.",
  voir: ['rx-rip'] },

{ id: 'rx-ssh-cisco', d: 'reseau', g: 'Cisco IOS', t: 'SSH et SFTP sur Cisco', type: 'procedure', r: 'moyen', du: '2 min', src: 'Configuration SFTP Cisco', plateforme: 'Cisco IOS',
  comprendre: "Pour sauvegarder une configuration de façon sûre, on remplace TFTP (sans chiffrement ni mot de passe) par SFTP ou SCP, qui passent par SSH. On limite aussi les lignes d'administration (vty) aux adresses autorisées.",
  l: [
    { b: "1. Limiter l'accès SSH à une adresse", code: `access-list 10 permit [[192.168.1.100]]\nline vty 0 4\n access-class 10 in\nexit`, q: "La liste d'accès 10 n'autorise que cette adresse ; `access-class 10 in` l'applique aux lignes vty 0 à 4 (les sessions distantes).", r: 'moyen',
      w: "Depuis une session SSH, vérifier que votre propre adresse est autorisée avant d'appliquer." },
    { c: `ip ssh server algorithm sftp`, q: "2. Autorise le sous-système SFTP du serveur SSH." },
    { c: `ip scp server enable`, q: "Active aussi le serveur SCP." },
    { c: `dir flash:`, q: "3. Contenu de la mémoire flash (images IOS, fichiers)." },
    { c: `dir usbflash0:`, q: "Contenu d'une clé USB branchée." },
    { c: `dir nvram:`, q: "Contenu de la NVRAM (startup-config)." },
    { c: `sftp admin@[[IP_EQUIPEMENT]]`, q: "4. Depuis un PC : ouvre une session SFTP vers l'équipement." },
    { b: "Commandes dans la session SFTP", code: `sftp> ls\nsftp> cd flash:\nsftp> get running-config\nsftp> put mon_fichier.txt`, q: "`get` récupère un fichier vers le PC, `put` en envoie un." }
  ],
  quand: "Transfert sécurisé de fichiers vers ou depuis un équipement Cisco.",
  attention: "Restreindre l'accès SSH aux adresses autorisées.",
  verifier: "`get running-config` télécharge la configuration sur le PC.",
  scenario: "Sauvegarde sécurisée de la configuration d'un switch Cisco.",
  plus: [['Avantage', 'Alternative sécurisée à TFTP.']] },

{ id: 'rx-dhcp-cisco', d: 'reseau', g: 'Cisco IOS', t: 'Serveur DHCP sur Cisco', type: 'procedure', r: 'moyen', du: '3 min', src: 'Configuration DHCP Cisco', plateforme: 'Cisco IOS',
  comprendre: "Un routeur Cisco peut distribuer les adresses. Une réservation lie une adresse à une machine, identifiée soit par son client-identifier (« 01 » + adresse MAC, pour les clients Windows), soit directement par son adresse MAC.",
  l: [
    { c: `ip dhcp excluded-address [[192.168.10.1]] [[192.168.10.20]]`, q: "Exclut une plage : ces adresses ne seront jamais distribuées (passerelle, serveurs)." },
    { b: "Réserver une adresse (par client-identifier)", code:
`ip dhcp pool HOST-PC1
host 192.168.10.50 255.255.255.0
client-identifier 0100.1A2B.3C4D.5E
client-name PC-SERVEUR
default-router 192.168.10.1
dns-server 8.8.8.8 10.10.1.2
domain-name home.lab`, q: "`client-identifier` = 01 (type Ethernet) suivi de l'adresse MAC 00:1A:2B:3C:4D:5E, regroupée par 4 chiffres." },
    { b: "Réserver une adresse (par adresse MAC)", code:
`ip dhcp pool HOST-PC2
hardware-address aaaa.bbbb.cccc
client-name PC-SERVEUR
default-router 192.168.1.1
dns-server 8.8.8.8 8.8.4.4`, q: "`hardware-address` : adresse MAC au format Cisco (3 groupes de 4)." },
    { c: `show ip dhcp binding`, q: "Adresses attribuées et à qui.",
      fix: "L'ancienne fiche indiquait `show ip dhcp pool` pour « afficher les adresses attribuées » : cette commande montre l'état des pools (taille, utilisation) ; la liste des baux, c'est `show ip dhcp binding`." },
    { c: `show ip dhcp pool`, q: "État des pools : plage, adresses utilisées, prochaine adresse." },
    { c: `clear ip dhcp binding [[192.168.10.50]]`, q: "Libère un bail précis.", r: 'moyen' },
    { c: `show ip source binding`, q: "Table de liaison de DHCP Snooping / IP Source Guard : adresses autorisées par port.",
      fix: "L'ancienne fiche la présentait comme « bindings statiques » du serveur DHCP : elle concerne la sécurité de couche 2 (DHCP Snooping)." }
  ],
  quand: "Configuration d'un serveur DHCP sur un routeur Cisco.",
  attention: "`client-identifier` exige « 01 » devant l'adresse MAC, en hexadécimal.",
  verifier: "Le client reçoit l'adresse réservée ; `show ip dhcp binding` la liste.",
  scenario: "Réservation d'adresses pour des serveurs.",
  voir: ['lx-adressage'] },

{ id: 'rx-snmp-cisco', d: 'reseau', g: 'Cisco IOS', t: 'SNMP sur Cisco', type: 'procedure', r: 'moyen', du: '1 min', src: 'Configuration SNMP Cisco', plateforme: 'Cisco IOS',
  comprendre: "SNMP permet à un outil de supervision (GLPI, Zabbix) de lire l'état de l'équipement. Une « communauté » joue le rôle de mot de passe : RO = lecture seule, RW = lecture et écriture. Les « traps » sont des alertes envoyées spontanément par l'équipement.",
  l: [
    { b: "Activer SNMP v2c", code:
`enable
configure terminal
snmp-server community public RO
snmp-server community private RW
snmp-server host [[IP-du-manager]] traps version 2c public
snmp-server enable traps
exit
write memory`, r: 'eleve',
      q: "Communauté de lecture, communauté d'écriture, serveur qui reçoit les traps, activation des traps, puis sauvegarde de la configuration.",
      w: "Une communauté RW nommée « private » permet à n'importe qui de modifier l'équipement : en production, changer les noms, supprimer la RW si elle ne sert pas, et limiter par liste d'accès." }
  ],
  quand: "Supervision SNMP pour GLPI ou Zabbix.",
  attention: "Changer les communautés public/private en production.",
  verifier: "Depuis le serveur de supervision : `snmpwalk -v2c -c public [[IP_SWITCH]] system`.",
  scenario: "Intégration d'un switch Cisco dans GLPI.",
  voir: ['rx-snmp-linux'] },

{ id: 'rx-mac-arp', d: 'reseau', g: 'Cisco IOS', t: 'Tables MAC et ARP (trouver un port)', type: 'depannage', r: 'faible', du: '5 s', src: 'Tables MAC et ARP Cisco', plateforme: 'Cisco IOS',
  comprendre: "La table ARP relie une adresse IP à une adresse MAC ; la table MAC du switch relie une adresse MAC à un port. En combinant les deux, on trouve sur quel port est branchée une machine.",
  l: [
    { c: `show ip arp`, q: "Table ARP complète." },
    { c: `show ip arp interface vlan 10`, q: "Filtrée sur une interface." },
    { c: `show ip arp [[192.168.10.25]]`, q: "1. Quelle est l'adresse MAC de cette IP ?" },
    { c: `show mac address-table`, q: "Toutes les adresses MAC apprises par le switch." },
    { c: `show mac address-table dynamic`, q: "Seulement celles apprises dynamiquement (pas les statiques)." },
    { c: `show mac address-table address [[aaaa.bbbb.cccc]]`, q: "2. Sur quel port est cette adresse MAC ?" },
    { c: `show mac address-table interface gigabitethernet 1/0/5`, q: "Adresses vues sur un port." },
    { c: `show mac address-table vlan 10`, q: "Adresses d'un VLAN." },
    { c: `clear mac address-table dynamic interface gigabitethernet 1/0/5`, q: "Oublie les adresses apprises sur ce port (elles seront réapprises).", r: 'moyen' },
    { c: `show interfaces counters`, q: "Compteurs de trafic par port." },
    { c: `show mac address-table dynamic | include Gi1/0/5`, q: "Adresses d'un port, filtrées par son nom court.", o: [['| include', 'ne garde que les lignes contenant ce texte']] }
  ],
  quand: "Diagnostic de connectivité au niveau du switch.",
  verifier: "Le port trouvé correspond au câblage (étiquette, prise murale).",
  scenario: "Trouver sur quel port est connectée une machine.",
  plus: [['Résultat', 'Localisation précise des équipements sur le réseau.']],
  voir: ['rx-divers-cisco'] },

{ id: 'rx-divers-cisco', d: 'reseau', g: 'Cisco IOS', t: 'Commandes Cisco de diagnostic', type: 'commande', r: 'faible', du: '10 s', src: 'Commandes Cisco diverses', plateforme: 'Cisco IOS',
  comprendre: "Les commandes `show` à connaître pour faire l'état des lieux d'un switch ou d'un routeur : interfaces, VLAN, voisins, listes d'accès, spanning-tree.",
  l: [
    { c: `show ip int bri | include vlan`, q: "État et adresse des interfaces VLAN.", o: [['bri', 'brief : une ligne par interface']] },
    { c: `show vlan brief`, q: "VLAN existants et ports affectés." },
    { c: `show arp`, q: "Table ARP." },
    { c: `show arp | include [[192.168.10.25]]`, q: "Une adresse précise dans la table ARP.", fix: "L'ancienne fiche écrivait `inculde`." },
    { c: `show access-lists`, q: "Listes d'accès et nombre de correspondances par règle." },
    { c: `show cdp neighbors`, q: "Équipements Cisco voisins, sur quel port local et distant : vérifie le câblage." },
    { c: `show spanning-tree root`, q: "Quel switch est la racine spanning-tree, pour chaque VLAN." },
    { c: `show ip route 224.0.0.0/24`, q: "Détail de la route vers un réseau précis." },
    { c: `traceroute 8.8.8.8 probe 3`, q: "Traceroute IOS avec 3 sondes par saut.", fix: "Ces deux commandes étaient dans la fiche Linux « Traceroute » : ce sont des commandes Cisco IOS." },
    { c: `show processes | include traceroute`, q: "Retrouve un traceroute en cours sur l'équipement." }
  ],
  quand: "Diagnostic et vérification rapide d'un équipement Cisco.",
  verifier: "Vue d'ensemble de l'état du switch ou du routeur.",
  scenario: "Diagnostic général d'un équipement Cisco.",
  voir: ['rx-mac-arp', 'rx-tunnel-cisco'] },

{ id: 'rx-tunnel-cisco', d: 'reseau', g: 'Cisco IOS', t: 'Tunnel GRE avec RIP sur Cisco', type: 'procedure', r: 'moyen', du: '2 min', src: 'Commandes Cisco diverses', plateforme: 'Cisco IOS',
  comprendre: "Un tunnel GRE encapsule le trafic entre deux routeurs, comme un câble virtuel par-dessus un autre réseau. On peut y faire passer un protocole de routage comme RIP.",
  l: [
    { b: "Interface Tunnel0", code:
`int Tunnel0
tunnel source [[GigabitEthernet0/0]]
tunnel destination [[IP de l'autre extrémité]]
keepalive
ip address [[10.0.0.1]] [[255.255.255.252]]
no ip split-horizon
ip rip advertise [[30]]
no shut`, r: 'moyen',
      q: "`tunnel source` / `destination` : extrémités réelles ; `keepalive` détecte la coupure du tunnel ; `no ip split-horizon` autorise RIP à réannoncer une route par l'interface où il l'a apprise ; `ip rip advertise` règle l'intervalle d'annonce en secondes (selon la plateforme).",
      fix: "L'ancienne fiche écrivait `ip rip advertise <Network>` : la valeur attendue est un intervalle en secondes, pas un réseau." }
  ],
  quand: "Relier deux sites ou deux labs à travers un réseau intermédiaire.",
  verifier: "`show interface Tunnel0` : up/up ; `ping` de l'autre extrémité du tunnel.",
  voir: ['rx-rip', 'rx-tunnels-linux'] },

/* ======================= PFSENSE ======================= */
{ id: 'rx-pfsense', d: 'reseau', g: 'pfSense', t: 'pfSense en ligne de commande', type: 'commande', r: 'moyen', du: '30 s', src: 'Gestion du firewall pfSense', plateforme: 'pfSense (FreeBSD)',
  comprendre: "pfSense est un pare-feu basé sur FreeBSD : son moteur est `pf`, piloté par `pfctl`. Le shell est `sh` (historique dans ~/.history).",
  l: [
    { c: `pfctl -d && pfctl -e`, q: "Désactive puis réactive le pare-feu (recharge rapide).", r: 'eleve', o: [['-d', 'désactiver'], ['-e', 'activer']],
      fix: "L'ancienne fiche écrivait `pftcl -d` : faute de frappe, la commande n'existe pas.", w: "Entre les deux, plus aucun filtrage." },
    { c: `pfctl -sr | grep 520`, q: "Règles actives qui concernent le port RIP 520.", o: [['-sr', 'show rules']] },
    { c: `/etc/rc.d/ripd restart`, q: "Redémarre le démon RIP." },
    { c: `history`, q: "Historique des commandes." },
    { c: `fc -l`, q: "Même historique, avec numéros (commande intégrée au shell)." },
    { c: `history | grep rip`, q: "Retrouve les commandes contenant « rip »." },
    { c: `cat ~/.history`, q: "Fichier d'historique." },
    { b: "Historique persistant", code: `echo 'export HISTFILE=~/.persistent_history' >> ~/.shrc\necho 'export HISTSIZE=10000' >> ~/.shrc\ntouch ~/.persistent_history`, q: "Garde 10 000 commandes dans un fichier dédié, à chaque connexion." },
    { c: `!!`, q: "Relance la dernière commande." },
    { c: `!ssh`, q: "Relance la dernière commande qui commençait par « ssh »." },
    { c: `nano /etc/pf.conf`, q: "Édite les règles pf…" },
    { b: "Règle à ajouter avant les règles de blocage", code: `pass in quick proto udp from any to any port = 520`, q: "Autorise RIP ; `quick` arrête l'évaluation à cette règle." },
    { c: `pfctl -f /etc/pf.conf`, q: "…et les recharge.", r: 'moyen' }
  ],
  quand: "Administration avancée de pfSense en ligne de commande.",
  attention: "pfSense régénère ses règles depuis sa configuration web : une modification directe de pf.conf est perdue au prochain enregistrement dans l'interface. À réserver au dépannage ; les règles durables se créent dans l'interface web.",
  scenario: "Debug de règles de pare-feu complexes.",
  voir: ['rx-rip', 'rx-ping-source'] },

/* ======================= CAPTURE ET ANALYSE ======================= */
{ id: 'rx-tcpdump', d: 'reseau', g: 'Capture et analyse', t: 'Capturer avec tcpdump', type: 'commande', r: 'faible', du: '30 s', src: 'Tcpdump - Capture de paquets',
  comprendre: "tcpdump affiche les paquets qui passent sur une interface. Un filtre (host, port, udp…) limite la capture à ce qui intéresse.",
  l: [
    { c: `tcpdump -i any -vv -n udp port 520`, q: "Capture les annonces RIP sur toutes les interfaces.", o: [['-i any', 'toutes les interfaces'], ['-vv', 'très détaillé'], ['-n', 'sans résolution de noms']],
      fix: "L'ancienne fiche écrivait `tcpdump -i any or <Interface> port 250(ou autres…)` : syntaxe invalide, et RIP utilise le port 520, pas 250." },
    { c: `tcpdump -i eth0 -nn 'host 224.0.0.9'`, q: "Paquets vers l'adresse multicast de RIPv2.", o: [['-nn', 'ni noms, ni noms de ports']] },
    { c: `sudo tcpdump -i [[interface_host_local]] host [[IP_WINDOWS]]`, q: "Trafic échangé avec une machine, par exemple pour vérifier qu'il passe bien par le NAT.",
      fix: "L'ancienne fiche écrivait `host NAT <IP_WINDOWS>` : « NAT » n'est pas un mot-clé de filtre." },
    { c: `sudo tcpdump -i eth0 -n 'port 80'`, q: "Trafic HTTP sur eth0." }
  ],
  quand: "Analyse du trafic réseau en temps réel.",
  attention: "Prérequis : droits root ou sudo.",
  scenario: "Debug de problèmes réseau complexes.",
  voir: ['rx-tshark', 'lx-diag-avance'] },

{ id: 'rx-tshark', d: 'reseau', g: 'Capture et analyse', t: 'Analyser avec tshark (Wireshark en ligne de commande)', type: 'commande', r: 'faible', du: '3 min', src: 'Commandes Réseau Linux (CLI)',
  comprendre: "tshark est la version ligne de commande de Wireshark : il comprend les protocoles et accepte deux sortes de filtres. `-f` (filtre de capture, syntaxe tcpdump) agit avant la capture ; `-Y` (filtre d'affichage, syntaxe Wireshark) agit sur ce qui est déjà capturé.",
  l: [
    { c: `sudo apt install tshark`, q: "Installe tshark (Debian/Ubuntu)." },
    { c: `tshark -D`, q: "Liste les interfaces disponibles." },
    { c: `tshark -i eth0`, q: "Capture sur une interface." },
    { c: `tshark -i eth0 -w capture.pcap`, q: "Enregistre la capture dans un fichier, lisible ensuite par Wireshark.", o: [['-w', 'écrit dans un fichier']] },
    { c: `tshark -i eth0 -Y "http"`, q: "N'affiche que le HTTP.", o: [['-Y', "filtre d'affichage"]] },
    { c: `tshark -i eth0 -c 100`, q: "S'arrête après 100 paquets.", o: [['-c', 'nombre de paquets']] },
    { c: `tshark -i eth0 -f "port 80" -Y "http.request"`, q: "Ne capture que le port 80 et n'affiche que les requêtes HTTP.", o: [['-f', 'filtre de capture']] },
    { c: `sudo tshark -i eth0 -f "tcp port 22"`, q: "Trafic SSH." },
    { c: `tshark -r capture.pcap`, q: "Relit un fichier de capture.", o: [['-r', 'lit un fichier']] },
    { c: `tshark -r capture.pcap -Y "dns"`, q: "Seulement le DNS du fichier." },
    { c: `tshark -r capture.pcap -qz io,phs`, q: "Statistiques par protocole (hiérarchie).", o: [['-q', 'sans afficher les paquets'], ['-z io,phs', 'protocol hierarchy statistics']] }
  ],
  quand: "Analyse approfondie du trafic réseau.",
  scenario: "Debug de problèmes de communication réseau.",
  plus: [['Scriptable', "Parfait pour l'automatisation."]],
  voir: ['rx-tcpdump'] },

{ id: 'rx-outils-diag', d: 'reseau', g: 'Capture et analyse', t: 'Outils de diagnostic et de performance', type: 'commande', r: 'faible', du: '2 min', src: 'Commandes Réseau Linux (CLI)',
  comprendre: "Chaque outil a sa spécialité : mtr combine ping et traceroute, nload et iftop montrent le débit en direct, nmap découvre machines et ports, httperf charge un serveur web, speedtest-cli mesure l'accès Internet.",
  l: [
    { c: `ping -c 4 google.com`, q: "4 pings puis s'arrête." },
    { c: `ping6 -c 4 ipv6.google.com`, q: "Ping en IPv6 (`ping -6` sur les versions récentes)." },
    { c: `traceroute -n google.com`, q: "Chemin réseau (paquet traceroute : `sudo apt install traceroute`)." },
    { c: `mtr -n --report google.com`, q: "Rapport de 10 cycles : perte et latence à chaque saut.", o: [['--report', 'mode rapport non interactif']] },
    { c: `ss -tulnp`, q: "Ports en écoute." },
    { c: `netstat -tulnp`, q: "Équivalent plus ancien." },
    { c: `ss -tulpn`, q: "Même chose (ordre des options indifférent)." },
    { c: `netstat -tulpn`, q: "Même chose avec netstat." },
    { c: `sudo nload eth0`, q: "Débit entrant et sortant en direct." },
    { c: `sudo iftop -i eth0`, q: "Connexions qui consomment le plus de débit." },
    { c: `sudo nmap -sS -p 1-1024 [[192.168.1.0/24]]`, q: "Découvre les machines du réseau et leurs ports ouverts de 1 à 1024.", r: 'moyen', o: [['-sS', 'scan SYN (demi-connexion)'], ['-p', 'plage de ports']],
      w: "Ne scanner que des réseaux dont vous avez la responsabilité ou l'autorisation." },
    { c: `httperf --server example.com --port 80 --uri / --num-conn 100`, q: "Ouvre 100 connexions vers un serveur web et mesure ses temps de réponse.", r: 'moyen' },
    { c: `speedtest-cli --bytes`, q: "Débit Internet, affiché en octets par seconde." }
  ],
  quand: "Diagnostic réseau avancé et performance.",
  scenario: "Investigation de problèmes de performance réseau.",
  voir: ['lx-diag-reseau', 'rx-tshark'] },

{ id: 'rx-ping-source', d: 'reseau', g: 'Capture et analyse', t: 'Ping depuis une adresse source', type: 'commande', r: 'faible', du: '5 s', src: 'Ping Avancé',
  comprendre: "Sur un routeur ou un pare-feu qui a plusieurs adresses, choisir l'adresse source d'un ping vérifie que le réseau de cette adresse sait revenir : c'est un test de routage dans les deux sens.",
  l: [
    { c: `ping -S [[IP source]] -c 3 [[IP Destination]]`, q: "pfSense / FreeBSD : ping depuis une adresse source choisie.", o: [['-S', 'adresse source'], ['-c', 'nombre de paquets']] },
    { c: `ping -I [[IP source]] -c 3 [[IP Destination]]`, q: "Équivalent sous Linux.", fix: "L'ancienne fiche ne donnait que `-S` : sous Linux, l'adresse source se choisit avec `-I`." },
    { c: `ping -S [[IP source]] -n 3 [[IP Destination]]`, q: "Équivalent sous Windows (`-n` = nombre de paquets)." }
  ],
  quand: "Tester la connectivité depuis une adresse précise.",
  attention: "L'adresse source doit être configurée sur une interface de la machine.",
  scenario: "Vérification du routage depuis un sous-réseau spécifique.",
  voir: ['rx-pfsense'] },

{ id: 'rx-netstat-rn', d: 'reseau', g: 'Capture et analyse', t: 'Table de routage (netstat -rn)', type: 'commande', r: 'faible', du: '2 s', src: 'Table de routage',
  comprendre: "`netstat -rn` existe sur Linux, Windows, BSD et macOS : pratique quand on ne sait pas sur quel système on est.",
  l: [
    { c: `netstat -rn`, q: "Table de routage, adresses numériques.", o: [['-r', 'routes'], ['-n', 'sans résolution de noms']] },
    { c: `route -n`, q: "Ancienne commande Linux équivalente." }
  ],
  quand: "Consultation rapide de la table de routage.",
  attention: "Sur Linux moderne, préférer `ip route`.",
  scenario: "Vérification rapide des routes sur n'importe quel système.",
  voir: ['lx-routage'] },

/* ======================= OUTILS RÉSEAU LINUX ======================= */
{ id: 'rx-memo-linux', d: 'reseau', g: 'Réseau Linux', t: 'Configuration réseau Linux : mémo', type: 'commande', r: 'moyen', du: '2 min', src: 'Commandes Réseau Linux (CLI)', plateforme: 'Linux',
  comprendre: "Résumé des commandes de configuration réseau Linux. Les fiches détaillées sont dans le domaine Linux.",
  l: [
    { c: `ip link show`, q: "Interfaces et état." },
    { c: `nmcli device status`, q: "Vue NetworkManager." },
    { c: `sudo ip link set eth0 up`, q: "Active eth0." },
    { c: `sudo ip link set eth0 down`, q: "Désactive eth0.", r: 'moyen' },
    { c: `sudo ip addr add 192.168.1.100/24 dev eth0`, q: "Adresse temporaire." },
    { c: `sudo nano /etc/netplan/01-netcfg.yaml`, q: "Adresse permanente avec Netplan (Ubuntu)." },
    { b: "Exemple de /etc/netplan/01-netcfg.yaml", code:
`network:
  version: 2
  ethernets:
    eth0:
      addresses: [192.168.1.100/24]
      routes:
        - to: default
          via: 192.168.1.1
      nameservers:
        addresses: [8.8.8.8, 8.8.4.4]`,
      fix: "`gateway4: 192.168.1.1` est remplacé par `routes: - to: default via …` : gateway4 est déprécié dans Netplan." },
    { c: `sudo netplan apply`, q: "Applique la configuration Netplan." },
    { c: `ip a`, q: "Vérifie les adresses." },
    { c: `ip -br addr show`, q: "Version courte." },
    { c: `ip route show`, q: "Routes." },
    { c: `ip route get 8.8.8.8`, q: "Route utilisée vers une destination." },
    { c: `sudo ip route add 10.0.0.0/24 via 192.168.1.1 dev eth0`, q: "Route statique." },
    { c: `sudo iptables -t nat -A POSTROUTING -o eth0 -j MASQUERADE`, q: "NAT sortant par eth0." },
    { c: `sudo sysctl -w net.ipv4.ip_forward=1`, q: "Active le routage." },
    { c: `echo "net.ipv4.ip_forward=1" | sudo tee -a /etc/sysctl.conf`, q: "Le rend permanent…" },
    { c: `sudo sysctl -p`, q: "…et recharge la configuration." },
    { c: `nmcli connection show`, q: "Profils NetworkManager." },
    { c: `nmcli connection show "Connexion Ethernet 1"`, q: "Détail d'un profil." },
    { c: `nmcli connection show enp0s10`, q: "Détail d'un profil nommé comme son interface." },
    { c: `sudo nmcli connection modify "Connexion Ethernet 1" ipv4.dns "8.8.8.8,1.1.1.1"`, q: "DNS du profil." },
    { c: `sudo nmcli connection modify "Connexion Ethernet 1" ipv4.ignore-auto-dns yes`, q: "Ignore les DNS du DHCP." },
    { c: `sudo nmcli connection down "Connexion Ethernet 1"`, q: "Désactive le profil…" },
    { c: `sudo nmcli connection up "Connexion Ethernet 1"`, q: "…et le réactive." },
    { c: `sudo nmcli connection delete "Connexion Ethernet 1"`, q: "Supprime le profil.", r: 'moyen' },
    { b: "Recréer le profil", code:
`sudo nmcli connection add type ethernet ifname enp0s10 con-name enp0s10 \\
    ipv4.method auto \\
    ipv4.ignore-auto-dns yes \\
    ipv4.dns "8.8.8.8,1.1.1.1"` }
  ],
  quand: "Configuration réseau sous Linux.",
  verifier: "`ip a` et `ip route` montrent la configuration attendue.",
  scenario: "Configuration d'un serveur Linux avec IP fixe.",
  voir: ['lx-interface', 'lx-routage', 'lx-nat', 'lx-networkmanager'] },

{ id: 'rx-firewall-linux', d: 'reseau', g: 'Réseau Linux', t: 'Règles de pare-feu Linux (iptables, nftables)', type: 'commande', r: 'moyen', du: '3 min', src: 'Commandes Réseau Linux (CLI)', plateforme: 'Linux',
  comprendre: "iptables organise les règles en chaînes (INPUT : vers la machine, OUTPUT : depuis la machine, FORWARD : à travers). La première règle qui correspond décide. nftables le remplace sur les distributions récentes, avec une syntaxe unifiée.",
  l: [
    { c: `sudo iptables -L -v -n --line-numbers`, q: "Règles avec compteurs et numéros." },
    { c: `sudo iptables -S`, q: "Règles au format commande." },
    { c: `sudo iptables -A INPUT -p tcp --dport 80 -j ACCEPT`, q: "Autorise le HTTP entrant.", o: [['-A INPUT', 'ajoute en fin de chaîne INPUT'], ['--dport', 'port de destination']] },
    { c: `sudo iptables -A INPUT -p tcp --dport 443 -j ACCEPT`, q: "Autorise le HTTPS entrant." },
    { c: `sudo iptables -A INPUT -s [[192.168.100.23]] -j DROP`, q: "Bloque une adresse.", o: [['-j DROP', 'jette sans répondre']] },
    { c: `sudo iptables-save > /etc/iptables.rules`, q: "Sauvegarde les règles dans un fichier.",
      w: "`sudo` ne s'applique pas à la redirection `>` : en utilisateur normal, écrire `sudo iptables-save | sudo tee /etc/iptables.rules`." },
    { b: "Désactivation temporaire (test)", code: `sudo iptables -F\nsudo iptables -X\nsudo iptables -t nat -F\nsudo iptables -P INPUT ACCEPT\nsudo iptables -P FORWARD ACCEPT\nsudo iptables -P OUTPUT ACCEPT\nsudo nft flush ruleset`, r: 'eleve',
      w: "Plus aucune protection : seulement en lab ou depuis la console." },
    { c: `sudo nft add table inet filter`, q: "nftables : crée une table pour IPv4 et IPv6 (`inet`)." },
    { c: `sudo nft add chain inet filter input { type filter hook input priority 0 \\; }`, q: "Crée une chaîne accrochée au trafic entrant. Le `\\;` protège le point-virgule du shell." },
    { c: `sudo nft add rule inet filter input tcp dport 22 accept`, q: "Autorise SSH." },
    { c: `sudo nft list ruleset`, q: "Vérifie l'ensemble des règles nftables." }
  ],
  quand: "Configuration du pare-feu d'un serveur Linux.",
  attention: "Toujours tester les règles avant de les sauvegarder.",
  scenario: "Sécurisation d'un serveur exposé sur Internet.",
  plus: [['Transition', "nftables est le successeur d'iptables."]],
  voir: ['lx-firewall', 'lx-securite'] },

{ id: 'rx-tunnels-linux', d: 'reseau', g: 'Réseau Linux', t: 'Tunnels et VPN sous Linux', type: 'commande', r: 'moyen', du: '5 min', src: 'Commandes Réseau Linux (CLI)', plateforme: 'Linux',
  comprendre: "Trois familles : les VPN (OpenVPN, WireGuard) chiffrent tout le trafic entre deux points ; les tunnels SSH redirigent un port précis ; GRE crée un lien virtuel non chiffré entre deux routeurs.",
  l: [
    { c: `sudo openvpn --config client.ovpn`, q: "Se connecte avec un profil OpenVPN." },
    { c: `sudo wg-quick up wg0`, q: "Active l'interface WireGuard décrite dans /etc/wireguard/wg0.conf." },
    { c: `ssh -N -L 8080:localhost:80 [[user@remote-server]]`, q: "Tunnel local : http://localhost:8080 sur votre poste ouvre le port 80 du serveur distant.", o: [['-N', "pas de shell, juste le tunnel"], ['-L', 'port local:destination:port']] },
    { c: `ssh -N -R 2222:localhost:22 [[user@remote-server]]`, q: "Tunnel inverse : le port 2222 du serveur distant mène au SSH de votre poste.", r: 'moyen', o: [['-R', 'ouvre le port côté serveur']] },
    { c: `sudo ip tunnel add gre1 mode gre remote [[203.0.113.2]] local [[198.51.100.1]] ttl 255`, q: "Crée un tunnel GRE entre deux adresses publiques." },
    { c: `sudo ip link set gre1 up`, q: "Active le tunnel." },
    { c: `sudo ip addr add 10.0.0.1/30 dev gre1`, q: "Lui donne une adresse (l'autre extrémité prend 10.0.0.2)." }
  ],
  quand: "Relier deux sites ou accéder à un service distant de façon sécurisée.",
  attention: "GRE ne chiffre rien : le combiner avec IPsec ou préférer WireGuard sur Internet.",
  scenario: "Connexion sécurisée entre deux sites.",
  voir: ['rx-tunnel-cisco'] },

{ id: 'rx-snmp-linux', d: 'reseau', g: 'Réseau Linux', t: 'SNMP sous Linux (agent snmpd)', type: 'procedure', r: 'moyen', du: '5 min', src: 'Commandes Réseau Linux (CLI)', plateforme: 'Debian / Ubuntu',
  comprendre: "snmpd est l'agent SNMP de Linux : il répond aux questions d'un outil de supervision (GLPI, Zabbix) sur le port UDP 161. Les communautés font office de mot de passe, limitées ici à des réseaux précis.",
  l: [
    { c: `sudo apt-get update`, q: "1. Met à jour la liste des paquets…" },
    { c: `sudo apt-get install snmpd snmp`, q: "…installe l'agent (snmpd) et les outils de test (snmp)." },
    { b: "2. Configuration minimale (labo)", r: 'eleve', code:
`sudo tee /etc/snmp/snmpd.conf > /dev/null << 'EOF'
agentAddress udp:161
rocommunity public 0.0.0.0/0
rwcommunity private 0.0.0.0/0
sysLocation "EVE-NG Lab"
sysContact "admin@eve-ng.net"
EOF`,
      w: "`0.0.0.0/0` ouvre la lecture et l'ÉCRITURE à n'importe quelle adresse. Préférer la configuration restreinte ci-dessous.",
      fix: "L'ancienne fiche utilisait `sudo cat > fichier`, qui échoue sans être root : remplacé par `sudo tee`." },
    { b: "… ou configuration restreinte pour GLPI (recommandée)", code:
`sudo tee /etc/snmp/snmpd.conf > /dev/null << 'EOF'
# EVE-NG SNMP Minimal Config
agentAddress udp:161

# Communities avec restrictions réseau
rocommunity public 127.0.0.1
rocommunity public 192.168.0.0/16
rocommunity public 10.0.0.0/8

# Informations système
sysLocation "EVE-NG Lab"
sysContact "admin@eve-ng.net"
sysName "eve-ng"

# Options de sécurité
com2sec notConfigUser  default       public
group   notConfigGroup v1           notConfigUser
group   notConfigGroup v2c           notConfigUser
view    systemview    included   .1.3.6.1.2.1.1
view    systemview    included   .1.3.6.1.2.1.25.1.1
access  notConfigGroup ""      any       noauth    exact  systemview none none
EOF`, q: "Lecture seule, depuis le poste et les réseaux privés ; la vue `systemview` limite les informations exposées." },
    { c: `sudo systemctl restart snmpd`, q: "3. Applique la configuration…" },
    { c: `sudo systemctl enable snmpd`, q: "…et lance l'agent au démarrage." },
    { c: `snmpwalk -v2c -c public localhost system`, q: "4. Test local : doit renvoyer le nom, la description et l'emplacement.", o: [['-v2c', 'version du protocole'], ['-c', 'communauté']] },
    { c: `snmpwalk -v2c -c public [[IP-EVE-NG]] system`, q: "Test depuis une autre machine." },
    { b: "Repartir de zéro (purge)", r: 'moyen', code:
`sudo systemctl stop snmpd
sudo rm -f /etc/snmp/snmpd.conf
sudo tee /etc/snmp/snmpd.conf > /dev/null << 'EOF'
# SNMPd minimal configuration for EVE-NG
rocommunity public 127.0.0.1
rocommunity public 192.168.0.0/16
sysLocation "EVE-NG Laboratory"
sysContact "admin@eve-ng.net"
EOF
sudo systemctl start snmpd` },
    { c: `ping -c 3 [[192.168.30.6]]`, q: "5. Diagnostic : la machine répond-elle ?" },
    { c: `nc -vzu [[192.168.30.6]] 161`, q: "Le port UDP 161 répond-il ?", o: [['-u', 'UDP']],
      fix: "L'ancienne fiche testait avec `telnet 192.168.30.6 161` : telnet n'essaie que le TCP, alors que SNMP utilise l'UDP. Le test le plus fiable reste `snmpwalk`." },
    { c: `netstat -tulpn | grep 161`, q: "snmpd écoute-t-il ?" },
    { c: `ss -tulpn | grep 161`, q: "Même vérification avec ss." },
    { c: `sudo ufw status`, q: "Le pare-feu laisse-t-il passer ?" },
    { c: `sudo ufw allow from [[192.168.30.0/24]] to any port 161`, q: "Autorise SNMP depuis le réseau de supervision uniquement." }
  ],
  quand: "Supervision SNMP d'un serveur Linux.",
  attention: "Restreindre les communautés par réseau, et éviter toute communauté en écriture.",
  verifier: "`snmpwalk` renvoie les informations système depuis le serveur de supervision.",
  scenario: "Mise en place de la supervision SNMP pour GLPI.",
  plus: [['Intégration', 'Compatible GLPI, Zabbix, etc.']],
  voir: ['rx-snmp-cisco', 'lx-glpi-console'] },

{ id: 'rx-script-debit', d: 'reseau', g: 'Réseau Linux', t: "Script d'alerte sur le débit réseau", type: 'procedure', r: 'faible', du: '1 min', src: 'Commandes Réseau Linux (CLI)', plateforme: 'Linux',
  comprendre: "Le script relève les octets reçus et envoyés, attend une seconde, les relève à nouveau : la différence donne le débit. Au-delà du seuil, il envoie un e-mail.",
  l: [
    { b: "surveillance-reseau.sh", code:
`#!/bin/bash
# Script de surveillance réseau
INTERFACE="eth0"
MAX_UTIL=90

# Vérifier l'utilisation de la bande passante
CURRENT_RX=$(ifconfig $INTERFACE | grep "RX packets" | awk '{print $5}')
CURRENT_TX=$(ifconfig $INTERFACE | grep "TX packets" | awk '{print $5}')
sleep 1
NEW_RX=$(ifconfig $INTERFACE | grep "RX packets" | awk '{print $5}')
NEW_TX=$(ifconfig $INTERFACE | grep "TX packets" | awk '{print $5}')

RX_UTIL=$(( ($NEW_RX - $CURRENT_RX) / 1024 ))
TX_UTIL=$(( ($NEW_TX - $CURRENT_TX) / 1024 ))

if [ $RX_UTIL -gt $MAX_UTIL ] || [ $TX_UTIL -gt $MAX_UTIL ]; then
    echo "Alerte: Utilisation élevée du réseau - RX: \${RX_UTIL}KB/s TX: \${TX_UTIL}KB/s" | mail -s "Alerte réseau" admin@example.com
fi`,
      q: "Le 5e champ de la ligne « RX packets » d'ifconfig est le nombre d'octets ; divisé par 1024, on obtient des Ko/s. Le seuil de 90 Ko/s est bas : l'adapter à la liaison.",
      w: "`ifconfig` vient du paquet net-tools (absent par défaut des distributions récentes) ; `mail` demande mailutils et un serveur d'envoi." }
  ],
  quand: "Surveillance automatisée du réseau d'un serveur.",
  scenario: "Monitoring de l'utilisation réseau d'un serveur critique.",
  plus: [['Proactif', 'Détection précoce des problèmes.']],
  voir: ['lx-script'] }

]);
