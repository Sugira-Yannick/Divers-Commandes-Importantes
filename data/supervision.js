/* Domaine Supervision & sécurité : monitoring, alerting, audit, durcissement, investigation. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

{ id: 'ss-outils', d: 'supervision', g: 'Supervision', t: 'Surveiller un système en direct', type: 'commande', r: 'faible', du: '30 s', src: '1. Outils de base',
  comprendre: "Les moniteurs en direct répondent à « qu'est-ce qui charge la machine maintenant ? » : processeur et mémoire (top, htop, glances), disques (iotop), réseau (iftop). NetData ajoute une interface web avec des centaines de graphiques.",
  l: [
    { c: `top`, q: "Processus triés par consommation de processeur." },
    { c: `htop`, q: "Version plus lisible, navigable au clavier." },
    { c: `glances`, q: "Vue d'ensemble : processeur, mémoire, disques, réseau, capteurs." },
    { c: `iotop -o`, q: "Processus qui lisent ou écrivent sur disque en ce moment.", o: [['-o', 'seulement ceux qui font des entrées/sorties']] },
    { c: `iftop`, q: "Connexions réseau qui consomment le plus de débit." },
    { c: `bash <(curl -Ss https://my-netdata.io/kickstart.sh)`, q: "Installe NetData avec son script officiel.", r: 'moyen',
      w: "Exécuter un script téléchargé, c'est lui donner la main sur la machine : le lire d'abord, et vérifier l'adresse sur le site officiel de NetData." }
  ],
  quand: "Diagnostic rapide de performance.",
  scenario: "Diagnostic rapide de performance système.",
  plus: [['Visuel', 'NetData offre une interface web complète.']],
  voir: ['lx-surveillance', 'ss-prometheus'] },

{ id: 'ss-prometheus', d: 'supervision', g: 'Supervision', t: 'Prometheus et Grafana', type: 'procedure', r: 'moyen', du: '15 min', src: '2. Solutions professionnelles',
  comprendre: "Prometheus interroge régulièrement des « exporters » et stocke les métriques dans le temps ; Grafana les met en tableaux de bord. C'est le duo standard de la supervision moderne.",
  l: [
    { c: `wget https://github.com/prometheus/prometheus/releases/download/v2.30.3/prometheus-2.30.3.linux-amd64.tar.gz`, q: "1. Télécharge Prometheus.",
      fix: "La version 2.30.3 date de 2021 : prendre la dernière version sur la page de téléchargement de prometheus.io et adapter le nom du fichier." },
    { c: `tar xvfz prometheus-*.tar.gz`, q: "Décompresse l'archive." },
    { c: `cd prometheus-*`, q: "Entre dans le dossier." },
    { c: `./prometheus --config.file=prometheus.yml`, q: "2. Lance Prometheus avec sa configuration ; l'interface est sur le port 9090." },
    { c: `sudo apt-get install -y grafana`, q: "3. Installe Grafana.", w: "Le paquet n'est pas dans les dépôts Debian : ajouter d'abord le dépôt APT de Grafana (voir sa documentation)." },
    { c: `sudo systemctl start grafana-server`, q: "Démarre Grafana (port 3000)." },
    { c: `sudo systemctl enable grafana-server`, q: "Le lance au démarrage." }
  ],
  quand: "Supervision d'une infrastructure complète.",
  attention: "Solution avancée qui demande de la configuration (cibles, exporters, tableaux de bord).",
  verifier: "http://serveur:9090/targets : les cibles sont UP ; Grafana affiche la source Prometheus.",
  scenario: "Supervision d'une infrastructure complète.",
  plus: [['Puissance', 'Supervision évolutive et personnalisable.']],
  voir: ['ss-alertmanager'] },

{ id: 'ss-alertmanager', d: 'supervision', g: 'Supervision', t: 'Alertes par e-mail (Alertmanager)', type: 'procedure', r: 'moyen', du: '5 min', src: '3. Alerting',
  comprendre: "Prometheus détecte une condition d'alerte ; Alertmanager reçoit l'alerte, regroupe les doublons et la distribue (e-mail, Slack…). `route` dit à qui envoyer, `receivers` comment.",
  l: [
    { b: "alertmanager.yml", code:
`global:
  resolve_timeout: 5m
route:
  group_by: ['alertname']
  receiver: 'email-notifications'
receivers:
- name: 'email-notifications'
  email_configs:
  - to: 'admin@example.com'
    from: 'alertmanager@example.com'
    smarthost: 'smtp.example.com:587'
    auth_username: 'user'
    auth_password: 'password'`,
      q: "`resolve_timeout` : délai avant de considérer une alerte comme résolue ; `group_by` : une seule notification par type d'alerte ; `smarthost` : serveur d'envoi.",
      w: "Le mot de passe SMTP est en clair : protéger le fichier (chmod 600) ou utiliser `auth_password_file`." }
  ],
  quand: "Configuration d'alertes de supervision.",
  attention: "Tester les alertes avant le déploiement.",
  verifier: "`amtool check-config alertmanager.yml` valide le fichier ; une alerte de test arrive par e-mail.",
  scenario: "Mise en place d'alertes pour les services critiques.",
  voir: ['ss-prometheus'] },

{ id: 'ss-audit', d: 'supervision', g: 'Sécurité', t: 'Audit de vulnérabilités', type: 'commande', r: 'moyen', du: '10 min', src: '1. Audit et analyse',
  comprendre: "OpenVAS (Greenbone, GVM) recherche des vulnérabilités connues sur les machines du réseau ; Lynis audite la configuration du système local ; nmap inventorie les ports ouverts.",
  l: [
    { c: `sudo apt install openvas`, q: "1. Installe OpenVAS (nom du paquet sur Kali ; ailleurs, paquet gvm)." },
    { c: `sudo gvm-setup`, q: "Initialise la base de vulnérabilités (long : téléchargement des flux)." },
    { c: `sudo gvm-start`, q: "Démarre les services ; l'interface web s'ouvre ensuite." },
    { c: `sudo lynis audit system`, q: "2. Audit de configuration avec un indice de durcissement et des recommandations." },
    { c: `nmap -sS -p- -T4 [[192.168.1.1]]`, q: "3. Tous les ports TCP.", o: [['-sS', 'scan SYN'], ['-p-', 'les 65 535 ports'], ['-T4', 'rythme rapide']] },
    { c: `nmap -sU -p- -T4 [[192.168.1.1]]`, q: "Tous les ports UDP.", w: "Un scan UDP complet peut durer des heures : commencer par `--top-ports 100`." }
  ],
  quand: "Audit de sécurité périodique.",
  attention: "S'assurer d'avoir l'autorisation de scanner.",
  scenario: "Audit de sécurité périodique.",
  plus: [['Complet', 'Analyse approfondie des vulnérabilités.']],
  voir: ['lx-securite', 'ss-durcissement'] },

{ id: 'ss-durcissement', d: 'supervision', g: 'Sécurité', t: 'Durcissement (hardening)', type: 'commande', r: 'moyen', du: '15 min', src: '2. Hardening',
  comprendre: "Durcir, c'est réduire la surface d'attaque : désactiver ce qui ne sert pas et appliquer un référentiel (benchmarks CIS, recommandations de l'ANSSI).",
  l: [
    { c: `Install-Module -Name CISBenchmark -Force`, q: "Windows : module présenté comme appliquant le référentiel CIS.",
      fix: "Ce module n'existe pas dans la PowerShell Gallery (vérifié le 2 décembre 2026 : 0 version publiée) : la commande échoue. Outils réels : CIS-CAT Lite (audit CIS) et le Microsoft Security Compliance Toolkit (baselines et LGPO)." },
    { c: `Get-CISBenchmark -Level 1 | Invoke-CISBenchmark`, q: "Commande associée à ce module, donc indisponible elle aussi." },
    { c: `sudo apt install bastille`, q: "Linux : Bastille, outil de durcissement interactif.",
      fix: "Bastille Linux n'est plus maintenu depuis longtemps et a quitté les dépôts des distributions récentes : préférer Lynis et les guides CIS ou ANSSI." },
    { c: `sudo bastille -c`, q: "Mode console de Bastille." },
    { c: `sudo systemctl list-unit-files --state=enabled`, q: "Services lancés au démarrage : chacun doit avoir une raison d'être là." },
    { c: `sudo systemctl disable [[service_name]]`, q: "Désactive un service inutile.", r: 'moyen' }
  ],
  quand: "Renforcement de la sécurité des systèmes.",
  attention: "Tester en environnement de test d'abord.",
  scenario: "Sécurisation d'un serveur exposé sur Internet.",
  plus: [['Conformité', 'Respect des standards de sécurité.']],
  voir: ['lx-securite', 'ss-audit'] },

{ id: 'ss-forensic', d: 'supervision', g: 'Sécurité', t: "Investigation d'intrusion (premiers gestes)", type: 'depannage', r: 'faible', du: '5 min', src: '3. Forensic',
  comprendre: "Face à une intrusion possible : repérer les processus suspects, les fichiers modifiés récemment et le trafic inhabituel, en touchant le moins possible au système pour préserver les preuves.",
  l: [
    { c: `ps aux | grep -E '(crypt|miner|attack)'`, q: "Processus dont le nom évoque un mineur de cryptomonnaie ou un outil d'attaque." },
    { c: `find / -type f -mtime -1 -print`, q: "Fichiers modifiés depuis moins de 24 heures.", o: [['-mtime -1', 'moins de 1 jour']] },
    { c: `tcpdump -i eth0 -w capture.pcap 'port not 22 and port not 80 and port not 443'`, q: "Enregistre tout le trafic hors SSH et web, pour une analyse ultérieure dans Wireshark.", o: [['-w', 'écrit dans un fichier']] }
  ],
  quand: "Investigation d'un incident de sécurité.",
  attention: "Conserver la chaîne de preuve : copier les fichiers et calculer leurs empreintes avant toute analyse.",
  scenario: "Investigation d'une possible intrusion.",
  plus: [['Analyse', "Méthodologie d'investigation."]],
  voir: ['rx-tshark', 'ss-audit'] }

]);
