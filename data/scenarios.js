/* Scénarios d'urgence et workflows du haut de l'ancienne page, rangés dans leurs domaines. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

{ id: 'lx-urgence-reseau', d: 'linux', g: 'Urgences', t: 'Urgence : réseau complètement HS', type: 'depannage', r: 'faible', du: '5-15 min', src: "Scénarios d'Urgence · Flux de Diagnostic Réseau · Workflows de Diagnostic Rapide",
  comprendre: "Symptômes : pas d'accès Internet, la passerelle ne répond pas au ping. Causes probables : carte réseau, câble, configuration IP, pare-feu. On remonte les couches dans l'ordre ; la première étape qui échoue désigne la panne.",
  l: [
    { c: `ip a`, q: "1. Les interfaces sont-elles UP, avec une adresse ? Non → vérifier câbles et cartes (`ip link show`, `dmesg`)." },
    { c: `ping 8.8.8.8`, q: "2. Internet répond-il par adresse IP ? Non → vérifier la route par défaut." },
    { c: `ip route show`, q: "Y a-t-il une ligne `default via …` ? Sinon, ajouter la passerelle." },
    { c: `nslookup google.com`, q: "3. Le DNS répond-il ? Non → vérifier les serveurs DNS." },
    { c: `cat /etc/resolv.conf`, q: "Serveurs DNS configurés." },
    { c: `systemctl --failed`, q: "4. Un service est-il en échec ? (étape « vérifier les services » du workflow)" },
    { c: `df -h`, q: "5. Un disque plein peut bloquer des services réseau (étape « vérifier l'espace disque »)." },
    { b: "Flux de diagnostic réseau (ancienne page)", code:
`[Problème réseau]
↓
[ip a] → Interfaces OK ? → Non → [Vérifier câbles/cartes]
↓ Oui
[ping 8.8.8.8] → Internet OK ? → Non → [ip route show]
↓ Oui
[nslookup] → DNS OK ? → Non → [cat /etc/resolv.conf]
↓ Oui
[Problème applicatif]`, q: "Si toutes les étapes passent, le problème vient de l'application, pas du réseau." }
  ],
  quand: "Plus d'accès Internet ni à la passerelle.",
  attention: "Causes probables : carte réseau, câble, configuration IP, pare-feu.",
  verifier: "Chaque étape du flux répond.",
  scenario: "Réseau complètement HS.",
  plus: [['Workflow rapide', 'Vérifier les interfaces → tester Internet → vérifier le DNS → vérifier les services → vérifier l\'espace disque.']],
  voir: ['lx-diag-reseau', 'lx-firewall', 'lx-adressage', 'lx-reinit'] },

{ id: 'lx-urgence-ssh', d: 'linux', g: 'Urgences', t: 'Urgence : SSH bloqué ou refusé', type: 'depannage', r: 'moyen', du: '3-10 min', src: "Scénarios d'Urgence",
  comprendre: "Symptômes : « Connection refused » ou délai dépassé sur le port 22. « Refused » signifie que la machine répond mais que rien n'écoute (service arrêté, mauvais port) ; un délai dépassé signale plutôt un pare-feu ou un problème réseau. Les commandes ci-dessous complètent l'ancien scénario, qui ne renvoyait qu'à un filtre.",
  l: [
    { c: `nc -vz [[IP_SERVEUR]] 22`, q: "1. Depuis le client : le port 22 répond-il ? « refused » ou « timed out » oriente la suite." },
    { c: `sudo systemctl status ssh`, q: "2. Sur le serveur (console) : le service tourne-t-il ? (`sshd` sur Red Hat)" },
    { c: `sudo ss -tlnp | grep ssh`, q: "Sur quel port écoute-t-il réellement ?" },
    { c: `grep -i '^Port' /etc/ssh/sshd_config`, q: "Le port a-t-il été changé dans la configuration ?" },
    { c: `sudo sshd -t`, q: "3. La configuration est-elle valide ? Aucune sortie = OK.", o: [['-t', 'teste la configuration sans démarrer']] },
    { c: `sudo ufw status`, q: "4. Le pare-feu laisse-t-il passer le port ?" },
    { c: `sudo iptables -L INPUT -n --line-numbers`, q: "Même question pour iptables." },
    { c: `sudo journalctl -u ssh -n 50`, q: "5. Dernières lignes du journal SSH : refus d'authentification, erreurs de clé.", o: [['-n 50', '50 dernières lignes']] },
    { c: `sudo systemctl restart ssh`, q: "Redémarre le service après correction.", r: 'moyen', w: "Garder la session console ouverte jusqu'à ce qu'une nouvelle connexion SSH réussisse." }
  ],
  quand: "Impossible de se connecter en SSH à un serveur.",
  attention: "Causes probables : service SSH arrêté, pare-feu, changement de port.",
  verifier: "`ssh utilisateur@serveur` aboutit.",
  scenario: "SSH bloqué ou refusé.",
  voir: ['lx-ssh', 'lx-securite', 'lx-firewall'] },

{ id: 'sv-workflow-sauvegarde', d: 'services', g: 'Sauvegarde', t: 'Workflow de sauvegarde recommandé', type: 'procedure', r: 'faible', du: 'planification', src: 'Workflow de Sauvegarde Recommandé',
  comprendre: "Ordre recommandé : 1. sauvegarder les bases de données critiques ; 2. archiver les configurations système ; 3. synchroniser les données utilisateurs ; 4. automatiser les sauvegardes récurrentes ; 5. appliquer la stratégie 3-2-1. Chaque étape renvoie à sa fiche ci-dessous.",
  l: [
    { c: `mysqldump -u root -p --all-databases | gzip > backup_$(date +%Y%m%d).sql.gz`, q: "1. Bases de données critiques." },
    { c: `sudo tar -czvf backup-$(date +%F).tar.gz /etc`, q: "2. Configurations système." },
    { c: `rsync -av -e ssh [[/home/]] [[utilisateur@serveur]]:[[/dossier/backup/]]`, q: "3. Données utilisateurs, vers une autre machine." },
    { c: `(crontab -l 2>/dev/null; echo "0 2 * * * /chemin/vers/script_backup.sh") | crontab -`, q: "4. Automatisation quotidienne." }
  ],
  quand: "Mise en place d'une politique de sauvegarde.",
  attention: "ATTENTION CRITIQUE : stocker les sauvegardes dans un emplacement sécurisé et chiffré, et tester régulièrement les restaurations.",
  plus: [['5. Stratégie 3-2-1', '3 copies, sur 2 supports différents, dont 1 hors site.']],
  voir: ['sv-sauvegarde-bdd', 'sv-tar', 'sv-rsync', 'sv-sauvegarde-auto', 'sv-strategie'] },

{ id: 'rf-workflow-labo', d: 'references', g: 'Logiciels du labo', t: 'Workflow : monter le laboratoire', type: 'procedure', r: 'faible', du: 'plusieurs heures', src: 'Workflow de Mise en Place du Laboratoire',
  comprendre: "Ordre recommandé : 1. l'émulation réseau (EVE-NG ou GNS3) ; 2. l'hyperviseur (Proxmox ou ESXi) ; 3. la supervision (Grafana, Prometheus) ; 4. les outils de sécurité (Suricata, Wazuh) ; 5. la gestion de parc (GLPI). Chaque étape a sa fiche, dans « Voir aussi ».",
  l: [],
  quand: "Construction d'un nouveau laboratoire.",
  voir: ['rf-eveng', 'rf-gns3', 'rf-proxmox', 'rf-esxi', 'rf-grafana', 'rf-prometheus', 'rf-suricata', 'rf-wazuh', 'rf-glpi', 'rf-deploiement'] }

]);
