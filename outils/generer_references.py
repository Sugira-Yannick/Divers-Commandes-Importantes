"""Génère data/references.js : logiciels du labo (14 cartes) et sites de référence (10 cartes).
État des liens testé le 2 décembre 2026 (curl, 75 adresses)."""
import json, sys

def C(c, q=None, o=None, r=None, w=None, fix=None):
    x = {'c': c}
    for k, v in (('q', q), ('o', o), ('r', r), ('w', w), ('fix', fix)):
        if v: x[k] = v
    return x
def B(b, code, q=None, r=None, w=None, fix=None):
    x = {'b': b, 'code': code.strip('\n')}
    for k, v in (('q', q), ('r', r), ('w', w), ('fix', fix)):
        if v: x[k] = v
    return x
F = []
def fiche(id, g, t, type, r, du, src, l=None, **k):
    d = {'id': id, 'd': 'references', 'g': g, 't': t, 'type': type, 'r': r, 'du': du, 'src': src}
    d.update({kk: vv for kk, vv in k.items() if vv})
    d['l'] = l or []
    F.append(d)
def L(u, d, etat=None):
    x = {'u': u, 'd': d}
    if etat: x['etat'] = etat
    return x

# ============================ LOGICIELS DU LABO ============================
fiche('rf-eveng', 'Logiciels du labo', 'EVE-NG (émulation réseau)', 'procedure', 'moyen', '15 min', '1. Émulation & Virtualisation Réseau',
  comprendre="EVE-NG émule des équipements réels (Cisco, Juniper, Fortinet, Linux…) dans des topologies pilotées depuis un navigateur. Les images des équipements se déposent dans /opt/unetlab/addons/qemu/, un dossier par image.",
  l=[
    C('wget -O - http://www.eve-ng.net/keys/eve-ng.gpg.key | sudo apt-key add -', "1. Ajoute la clé du dépôt EVE-NG.",
      fix="`apt-key` est obsolète et le dépôt « xenial » vise Ubuntu 16.04 : les versions actuelles d'EVE-NG s'installent sur Ubuntu 20.04 ou 22.04 avec le script d'installation de leur documentation."),
    C('echo "deb http://www.eve-ng.net/repo xenial main" | sudo tee /etc/apt/sources.list.d/eve-ng.list', "Déclare le dépôt."),
    C('sudo apt update && sudo apt install eve-ng', "Installe EVE-NG."),
    C('chown -R root:root /opt/unetlab/addons/qemu/', "2. Après dépôt d'une image dans /opt/unetlab/addons/qemu/ : remet le bon propriétaire…"),
    C('/opt/unetlab/wrappers/unl_wrapper -a fixpermissions', "…et corrige les permissions (obligatoire après chaque ajout d'image)."),
    C('/opt/unetlab/wrappers/unl_wrapper -a restart', "Redémarre les services d'EVE-NG."),
  ],
  quand="Simulation de réseaux complexes multi-fournisseurs.",
  attention="Prérequis : processeur avec virtualisation activée, 8 Go de RAM au minimum. Identifiants par défaut de l'interface https://[IP-EVE-NG] : admin / eve, à changer tout de suite.",
  scenario="Préparation de labos pour une certification CCNP.",
  plus=[['Avantages', 'Cisco, Juniper et autres ; communauté active.']],
  voir=['rf-gns3', 'lx-nat-protocoles'])

fiche('rf-gns3', 'Logiciels du labo', 'GNS3', 'procedure', 'moyen', '10 min', '1. Émulation & Virtualisation Réseau',
  l=[
    C('sudo add-apt-repository ppa:gns3/ppa', "1. Ajoute le dépôt officiel de GNS3 (Ubuntu)."),
    C('sudo apt update', "Rafraîchit la liste des paquets."),
    C('sudo apt install gns3-gui gns3-server', "Installe l'interface et le serveur."),
    C('gns3server', "2. Lance le serveur ; il écoute sur http://localhost:3080."),
  ],
  quand="Prototypage de topologies réseau, avec intégration Docker.",
  attention="Peut être gourmand en ressources. Sous Windows : version All-in-One sur gns3.com ; intégration VMware/VirtualBox dans Edit → Preferences.",
  scenario="Test de configuration réseau avant déploiement réel.",
  plus=[['Avantages', 'Interface intuitive, multi-plateforme.']],
  voir=['rf-eveng'])

fiche('rf-esxi', 'Logiciels du labo', 'VMware ESXi : réseau et stockage', 'commande', 'moyen', '30 min', '2. Hyperviseurs & Virtualisation', plateforme='VMware ESXi',
  l=[
    C('esxcli system version get', "Version d'ESXi."),
    C('esxcli network ip interface list', "Interfaces VMkernel (vmk0 = gestion)."),
    C('vim-cmd vmsvc/getallvms', "Machines virtuelles."),
    C('vim-cmd vmsvc/power.on 1', "Démarre la VM n°1."),
    C('esxcli network ip interface ipv4 set -i vmk0 -t static -g 192.168.1.1 -I 192.168.1.10 -N 255.255.255.0', "Adresse fixe pour l'interface de gestion.", r='moyen',
      o=[['-i', 'interface'], ['-t static', 'adresse fixe'], ['-I', 'adresse'], ['-N', 'masque'], ['-g', 'passerelle']], w="Modifier vmk0 à distance coupe la session si l'adresse change."),
    C('esxcli storage filesystem list', "Datastores."),
    C('esxcli storage nfs list', "Datastores NFS montés."),
  ],
  quand="Virtualisation d'entreprise pour infrastructures critiques.",
  attention="La version gratuite est limitée (pas de vCenter, API en lecture seule). ISO sur le portail de téléchargement de Broadcom/VMware.",
  scenario="Virtualisation de serveurs de production.",
  voir=['do-esxi'])

fiche('rf-proxmox', 'Logiciels du labo', 'Proxmox VE', 'commande', 'moyen', '20 min', '2. Hyperviseurs & Virtualisation', plateforme='Proxmox VE',
  comprendre="Proxmox VE est un hyperviseur libre basé sur Debian (KVM pour les VM, LXC pour les conteneurs), avec interface web, sauvegardes et cluster intégrés. `qm` gère les VM, `pct` les conteneurs, `pvecm` le cluster.",
  l=[
    C('pvesh get /nodes', "Nœuds du cluster via l'API."),
    C('qm list', "Machines virtuelles."),
    C('qm start 100', "Démarre la VM 100."),
    C('vzdump 100 --storage backup-storage --mode snapshot', "Sauvegarde la VM 100 sans l'arrêter.", o=[['--mode snapshot', 'sauvegarde à chaud']]),
    C('qm create 200 --name "ubuntu-server" --memory 2048 --cores 2 --net0 virtio,bridge=vmbr0', "Crée une VM (2 Go, 2 cœurs, carte réseau sur le pont vmbr0)."),
    C('pvecm create [[CLUSTER_NAME]]', "Crée un cluster (sur le premier nœud)."),
    C('pvecm add [[NODE_IP]]', "Sur un nouveau nœud : rejoint le cluster dont un membre a cette adresse."),
  ],
  quand="Alternative libre à VMware, laboratoires.",
  attention="Le réseau du cluster est critique : latence faible, idéalement un lien dédié.",
  scenario="Mise en place d'un environnement de test virtualisé.",
  plus=[['Avantages', 'Gratuit, interface web, sauvegardes intégrées.']],
  voir=['do-kvm'])

fiche('rf-guacamole', 'Logiciels du labo', 'Apache Guacamole (accès distant web)', 'procedure', 'moyen', '15 min', '3. Accès Distant & Bureau',
  comprendre="Guacamole donne accès en RDP, SSH ou VNC à toutes les machines du labo depuis un simple navigateur. `guacd` fait la traduction des protocoles ; l'application web et sa base MySQL gèrent comptes et connexions.",
  l=[
    B("docker-compose.yml", r'''
version: '3'
services:
  guacamole:
    image: guacamole/guacamole
    ports: ["8080:8080"]
    environment:
      - GUACD_HOSTNAME=guacd
      - MYSQL_HOSTNAME=mysql
  guacd:
    image: guacamole/guacd
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: guacamole_db
      MYSQL_USER: guacamole_user
      MYSQL_PASSWORD: guacamole_password''', w="Mots de passe d'exemple : les remplacer avant toute utilisation."),
    C('docker run --rm guacamole/guacamole /opt/guacamole/bin/initdb.sh --mysql > initdb.sql', "Génère le script de création des tables."),
    C('docker exec -i mysql mysql -u root -prootpassword guacamole_db < initdb.sql', "Crée les tables dans la base.",
      fix="Avec Compose, le conteneur ne s'appelle pas forcément « mysql » (souvent <dossier>-mysql-1) : vérifier avec `docker ps`, ou écrire `docker compose exec -T mysql …`."),
  ],
  quand="Centraliser les accès RDP, SSH et VNC.",
  attention="Configurer TLS et une authentification forte ; identifiants par défaut guacadmin / guacadmin, à changer immédiatement.",
  scenario="Accès unifié à tous les serveurs du labo.",
  plus=[['Avantages', 'Sans client à installer, authentification centralisée, MFA.']],
  voir=['lx-port', 'do-compose'])

fiche('rf-neko', 'Logiciels du labo', 'Neko (navigateur partagé)', 'commande', 'faible', '5 min', '3. Accès Distant & Bureau',
  l=[
    B("Firefox partagé", r'''
docker run -d \
  --name=neko \
  --restart=unless-stopped \
  -e NEKO_PASSWORD=monMotDePasse \
  -e NEKO_PASSWORD_ADMIN=monMotDePasseAdmin \
  -p 8080:8080 \
  -p 52000-52100:52000-52100/udp \
  --shm-size=2gb \
  m1k1o/neko:firefox''', q="Accès sur http://localhost:8080 ; utilisateur neko / monMotDePasse, administrateur admin / monMotDePasseAdmin."),
    B("Version Chromium", r'''
docker run -d \
  --name=neko-chrome \
  -e NEKO_PASSWORD=password \
  -p 8081:8080 \
  m1k1o/neko:chromium''', fix="Sans la plage UDP 52000-52100 ni `--shm-size`, le flux vidéo ne passe pas et Chromium plante souvent : reprendre ces options de la version Firefox."),
  ],
  quand="Navigateur distant partagé pour des démonstrations.",
  attention="Demande une bonne connexion pour le flux vidéo.",
  scenario="Démonstration d'applications web en temps réel.",
  voir=['do-docker'])

fiche('rf-grafana', 'Logiciels du labo', 'Grafana', 'procedure', 'faible', '10 min', '4. Monitoring & Observabilité',
  l=[
    C('docker run -d -p 3000:3000 --name grafana grafana/grafana', "Installation la plus rapide : conteneur Docker."),
    C('sudo apt-get install -y adduser libfontconfig1', "Installation native : dépendances…"),
    C('wget https://dl.grafana.com/oss/release/grafana_10.0.0_amd64.deb', "…paquet Grafana…", fix="Version 10.0.0 de 2023 : prendre la dernière sur grafana.com/grafana/download."),
    C('sudo dpkg -i grafana_10.0.0_amd64.deb', "…installation…"),
    C('sudo systemctl enable grafana-server', "…démarrage automatique…"),
    C('sudo systemctl start grafana-server', "…et lancement."),
    B("Source de données Prometheus (provisioning)", r'''
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    url: http://prometheus:9090
    access: proxy''', q="À placer dans /etc/grafana/provisioning/datasources/ : Grafana crée la source au démarrage."),
  ],
  quand="Visualisation de métriques et tableaux de bord.",
  attention="Accès http://localhost:3000, identifiants par défaut admin / admin : changer le mot de passe immédiatement.",
  scenario="Tableaux de bord de supervision d'infrastructure.",
  plus=[['Avantages', 'Multi-sources, communauté, extensions.']],
  voir=['ss-prometheus', 'rf-prometheus'])

fiche('rf-prometheus', 'Logiciels du labo', 'Prometheus et Node Exporter', 'procedure', 'moyen', '15 min', '4. Monitoring & Observabilité',
  l=[
    C('wget https://github.com/prometheus/prometheus/releases/download/v2.45.0/prometheus-2.45.0.linux-amd64.tar.gz', "1. Télécharge Prometheus.", fix="Prendre la dernière version sur prometheus.io/download."),
    C('tar xvfz prometheus-*.tar.gz', "Décompresse."),
    C('cd prometheus-*', "Entre dans le dossier."),
    C('./prometheus --config.file=prometheus.yml', "Lance Prometheus."),
    B("prometheus.yml minimal", r'''
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']
  - job_name: 'node_exporter'
    static_configs:
      - targets: ['localhost:9100']''', q="Toutes les 15 secondes, Prometheus interroge lui-même (9090) et le Node Exporter (9100)."),
    C('docker run -d -p 9100:9100 --name node-exporter prom/node-exporter', "2. Node Exporter : métriques système (processeur, mémoire, disques).",
      w="Dans un conteneur, il voit surtout le conteneur : pour l'hôte, ajouter `--net=host --pid=host -v /:/host:ro,rslave` et `--path.rootfs=/host`, ou l'installer directement."),
  ],
  quand="Collecte de métriques dans le temps.",
  attention="Prévoir assez d'espace disque pour l'historique des métriques.",
  scenario="Supervision d'environnements conteneurisés.",
  plus=[['Avantages', 'Modèle pull, requêtes PromQL, intégration Kubernetes.']],
  voir=['ss-prometheus', 'rf-grafana'])

fiche('rf-zabbix', 'Logiciels du labo', 'Zabbix avec Docker', 'procedure', 'moyen', '20 min', '4. Monitoring & Observabilité',
  l=[
    B("docker-compose.yml", r'''
version: '3.5'
services:
  zabbix-server:
    image: zabbix/zabbix-server-mysql:latest
    ports: ["10051:10051"]
    environment:
      DB_SERVER_HOST: zabbix-mysql
      MYSQL_USER: zabbix
      MYSQL_PASSWORD: zabbix-password

  zabbix-web:
    image: zabbix/zabbix-web-nginx-mysql:latest
    ports: ["80:8080", "443:8443"]
    environment:
      DB_SERVER_HOST: zabbix-mysql
      MYSQL_USER: zabbix
      MYSQL_PASSWORD: zabbix-password

  zabbix-mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_USER: zabbix
      MYSQL_PASSWORD: zabbix-password''',
      q="Serveur Zabbix (port 10051 pour les agents), interface web nginx, base MySQL.",
      fix="Exemple incomplet : il manque `MYSQL_DATABASE: zabbix` côté base et `ZBX_SERVER_HOST: zabbix-server` côté web. Partir du dépôt officiel zabbix-docker pour une installation qui démarre."),
  ],
  quand="Supervision d'infrastructure traditionnelle.",
  attention="Gourmand côté base de données. Interface web : Admin / zabbix par défaut, à changer.",
  scenario="Supervision d'un parc de serveurs et d'équipements réseau.",
  plus=[['Avantages', 'Évolutif, modèles, découverte automatique.']],
  voir=['rf-prometheus'])

fiche('rf-3cx', 'Logiciels du labo', '3CX (téléphonie IP)', 'procedure', 'moyen', '30 min', '5. Téléphonie & VoIP',
  l=[
    C('wget http://downloads.3cx.com/downloads/misc/debian10/3cxpbx.deb', "1. Télécharge 3CX.", fix="Paquet prévu pour Debian 10 : les versions actuelles de 3CX s'installent sur Debian 12 avec la procédure de leur site."),
    C('dpkg -i 3cxpbx.deb', "L'installe ; l'assistant web est ensuite sur https://ip-serveur:5001."),
    C('tcpdump -i any -n port 5060', "2. Diagnostic : trafic SIP (signalisation des appels)."),
    C('tail -f /var/lib/3cxpbx/Data/Logs/*.log', "Journaux de 3CX en direct."),
    C('systemctl status nginx', "Serveur web de l'interface."),
    C('systemctl status 3CXPhoneSystemMC01', "Service principal du standard."),
    C('systemctl status 3CXHttpServer', "Serveur HTTP de 3CX."),
  ],
  quand="Mise en place d'un standard téléphonique IP.",
  attention="Configurer correctement le pare-feu : SIP (5060) et la plage RTP des flux audio.",
  scenario="Installation d'une centrale téléphonique IP.")

fiche('rf-suricata', 'Logiciels du labo', 'Suricata (détection d\'intrusion)', 'procedure', 'moyen', '15 min', '6. Sécurité & Analyse',
  comprendre="Suricata analyse le trafic réseau et le compare à des milliers de signatures d'attaques. En IDS, il alerte ; en IPS, placé en coupure, il bloque.",
  l=[
    C('apt install suricata', "1. Installe Suricata."),
    C('suricata-update', "Télécharge les règles (Emerging Threats Open par défaut)."),
    C('suricata -c /etc/suricata/suricata.yaml -i eth0', "Lance l'analyse sur eth0, au premier plan (test)."),
    B("Extrait de /etc/suricata/suricata.yaml", r'''
vars:
  address-groups:
    HOME_NET: "[192.168.0.0/16,10.0.0.0/8]"
    EXTERNAL_NET: "any"''', q="HOME_NET : vos réseaux à protéger ; les règles s'en servent pour distinguer interne et externe."),
    C('tail -f /var/log/suricata/fast.log', "2. Alertes, une par ligne."),
    C("jq '.' /var/log/suricata/eve.json | head -20", "Événements détaillés au format JSON."),
    C('systemctl restart suricata', "Recharge après une mise à jour des règles."),
  ],
  quand="Détection d'intrusions réseau (IDS/IPS).",
  attention="Peut peser sur les performances réseau.",
  scenario="Surveillance du trafic pour détecter les intrusions.",
  plus=[['Avantages', 'Performances, règles communautaires.']],
  voir=['rf-wazuh', 'rx-tshark'])

fiche('rf-wazuh', 'Logiciels du labo', 'Wazuh (SIEM et HIDS)', 'procedure', 'moyen', '25 min', '6. Sécurité & Analyse',
  comprendre="Wazuh centralise les journaux de sécurité (SIEM) et surveille chaque machine grâce à un agent (HIDS) : intégrité des fichiers, vulnérabilités, conformité CIS ou PCI-DSS.",
  l=[
    C('curl -sO https://packages.wazuh.com/4.5/wazuh-install.sh', "Installation tout-en-un : récupère le script…", fix="Version 4.5 : prendre l'URL de la version actuelle dans la documentation Wazuh."),
    C('sudo bash wazuh-install.sh --all-in-one', "…et installe indexeur, serveur et tableau de bord sur une seule machine."),
    C('curl -s https://packages.wazuh.com/key/GPG-KEY-WAZUH | apt-key add -', "Installation manuelle : clé du dépôt…", fix="`apt-key` est obsolète : enregistrer la clé dans /usr/share/keyrings et la référencer avec `signed-by`."),
    C('echo "deb https://packages.wazuh.com/4.x/apt/ stable main" | tee /etc/apt/sources.list.d/wazuh.list', "…déclaration du dépôt…"),
    C('apt update', "…rafraîchissement…"),
    C('apt install wazuh-manager', "…puis le serveur."),
    C('apt install wazuh-agent', "Sur chaque machine surveillée (avec le même dépôt) : l'agent.", fix="L'agent doit connaître son serveur : `WAZUH_MANAGER=\"ip_du_serveur\" apt install wazuh-agent`."),
  ],
  quand="SIEM libre et détection d'intrusion sur les hôtes.",
  attention="Gourmand : l'indexeur (fork d'OpenSearch) demande de la mémoire.",
  scenario="Centralisation des journaux de sécurité et conformité.",
  plus=[['Avantages', 'CIS, PCI-DSS, intégration avec les outils de recherche.']],
  voir=['rf-suricata'])

fiche('rf-glpi', 'Logiciels du labo', 'Installer GLPI', 'procedure', 'moyen', '20 min', '7. Gestion de Parc & Services',
  l=[
    C('apt install glpi', "Paquet GLPI des dépôts.", fix="Le paquet glpi a quitté les dépôts Debian récents : passer par l'archive officielle (installation manuelle ci-dessous)."),
    C('mysql -u root -p -e "CREATE DATABASE glpi;"', "Crée la base."),
    C('mysql -u root -p -e "GRANT ALL ON glpi.* TO \'glpi\'@\'localhost\';"', "Donne les droits au compte glpi.",
      fix="Avec MySQL 8 et MariaDB récents, GRANT ne crée plus le compte : d'abord `CREATE USER 'glpi'@'localhost' IDENTIFIED BY 'motdepasse';`."),
    C('wget https://github.com/glpi-project/glpi/releases/download/10.0.0/glpi-10.0.0.tgz', "Installation manuelle : archive…", fix="Prendre la dernière version 10.x sur la page des releases de GLPI."),
    C('tar -xzf glpi-10.0.0.tgz', "…décompression…"),
    C('mv glpi /var/www/html/', "…dépôt dans le dossier web…"),
    C('chown -R www-data:www-data /var/www/html/glpi', "…et droits pour Apache."),
    C('apt install fusioninventory-agent', "Agent d'inventaire FusionInventory.", fix="FusionInventory n'est plus maintenu : GLPI 10 intègre l'inventaire natif avec l'agent GLPI Agent."),
    C('fusioninventory-agent --server http://glpi-server/glpi/plugins/fusioninventory/', "Envoie l'inventaire au serveur."),
  ],
  quand="Gestion de parc informatique et ticketing.",
  attention="Configurer correctement la base de données.",
  scenario="Inventaire automatique du parc informatique.",
  voir=['lx-glpi-config', 'lx-glpi-agent'])

fiche('rf-deploiement', 'Logiciels du labo', 'Script : déployer les outils du labo', 'procedure', 'moyen', '10 min', '7. Gestion de Parc & Services',
  l=[
    B("deploy-lab.sh", r'''
#!/bin/bash
# Script de déploiement automatique des outils du labo

LAB_TOOLS=("docker" "grafana" "prometheus" "zabbix")

deploy_tool() {
    case $1 in
        "docker")
            curl -fsSL https://get.docker.com -o get-docker.sh
            sh get-docker.sh
            usermod -aG docker $USER
            ;;
        "grafana")
            docker run -d -p 3000:3000 --name grafana grafana/grafana
            ;;
        "prometheus")
            docker run -d -p 9090:9090 --name prometheus prom/prometheus
            ;;
        "zabbix")
            docker-compose -f zabbix-docker-compose.yml up -d
            ;;
    esac
}

for tool in "${LAB_TOOLS[@]}"; do
    echo "Déploiement de $tool..."
    deploy_tool $tool
done

echo "Déploiement terminé !"''',
      q="`case` choisit l'action selon l'outil ; `\"${LAB_TOOLS[@]}\"` parcourt la liste.",
      w="Lancé avec sudo, `$USER` vaut root : c'est root qui est ajouté au groupe docker. Utiliser `$SUDO_USER`. Le groupe docker donne l'équivalent des droits root."),
  ],
  quand="Automatiser l'installation des outils.",
  attention="Toujours tester en environnement de test d'abord.",
  scenario="Déploiement rapide d'un nouvel environnement de labo.",
  plus=[['Avantages', 'Gain de temps, reproductibilité.']],
  voir=['rf-grafana', 'rf-prometheus', 'rf-zabbix'])

# ============================ SITES DE RÉFÉRENCE ============================
FERME = "fermé : renvoie vers l'accueil de Microsoft Learn (test du 2 décembre 2026)"
MUET = "ne répond plus (test du 2 décembre 2026)"
fiche('rf-sites-commandes', 'Sites de référence', 'Commandes et aide-mémoires', 'reference', 'faible', '', 'Commandes et Cheat Sheets', liens=[
  L('https://linuxize.com/', "Blog Linux, administration et DevOps : tutoriels, opérations serveur, sécurité."),
  L('https://cheat.sh/', "Aide-mémoire de toutes les commandes, aussi dans le terminal : `curl cht.sh/tar`."),
  L('https://tldr.sh/', "Pages de manuel simplifiées, avec des exemples concrets."),
  L('https://ss64.com/', "Référence complète des commandes Windows et Linux."),
  L('https://explainshell.com/', "Colle une commande : chaque option est expliquée."),
  L('https://phoenixnap.com/kb/', "Base de connaissances : tutoriels et commandes."),
  L('https://devhints.io/', "Aide-mémoires pour développeurs et administrateurs."),
  L('https://github.com/chubin/cheat.sh', "Dépôt officiel de cheat.sh."),
  L('https://www.commandlinefu.com/', "Commandes shell partagées par la communauté.", MUET),
], quand="Recherche rapide de commandes et de syntaxe.", attention="Toujours tester une commande inconnue avant de l'utiliser en production.", scenario="Oubli de la syntaxe d'une commande complexe.")

fiche('rf-sites-linux', 'Sites de référence', 'Linux et logiciel libre', 'reference', 'faible', '', 'Linux et Open Source', liens=[
  L('https://linux.die.net/', "Pages de manuel Linux en ligne."),
  L('https://tldp.org/', "The Linux Documentation Project : guides et HOWTO."),
  L('https://www.cyberciti.biz/', "nixCraft : tutoriels et astuces Linux/Unix."),
  L('https://www.debian.org/doc/', "Documentation officielle Debian."),
  L('https://wiki.archlinux.org/', "ArchWiki : documentation très complète, utile bien au-delà d'Arch."),
  L('https://help.ubuntu.com/', "Documentation officielle Ubuntu.", "indisponible lors du test (erreur 503, 2 décembre 2026)"),
  L('https://docs.redhat.com/', "Documentation Red Hat Enterprise Linux (ancienne adresse access.redhat.com/documentation)."),
  L('https://docs.fedoraproject.org/', "Documentation Fedora."),
], quand="Documentation et apprentissage Linux.", attention="Certains sites sont propres à une distribution.", scenario="Recherche de documentation technique Linux.")

fiche('rf-sites-windows', 'Sites de référence', 'Windows et Microsoft', 'reference', 'faible', '', 'Windows et Microsoft', liens=[
  L('https://learn.microsoft.com/powershell/', "Documentation officielle PowerShell (ancienne adresse docs.microsoft.com)."),
  L('https://learn.microsoft.com/windows-server/', "Documentation Windows Server."),
  L('https://learn.microsoft.com/sysinternals/', "Sysinternals : outils et documentation système."),
  L('https://techcommunity.microsoft.com/', "Microsoft Tech Community."),
  L('https://learn.microsoft.com/windows/', "Documentation Windows (postes clients)."),
  L('https://social.technet.microsoft.com/', "Forums TechNet.", FERME),
  L('https://gallery.technet.microsoft.com/', "Script Center.", FERME),
], quand="Documentation Microsoft et Windows.", attention="La documentation Microsoft évolue vite ; les anciens forums et le Script Center ont fermé (remplacés par Microsoft Q&A et la PowerShell Gallery).", scenario="Résolution de problèmes Windows Server.")

fiche('rf-sites-reseau', 'Sites de référence', 'Réseau et Cisco', 'reference', 'faible', '', 'Réseau et Cisco', liens=[
  L('https://www.cisco.com/c/en/us/support/index.html', "Documentation officielle Cisco."),
  L('https://www.routeralley.com/guides.html', "RouterAlley : guides réseau et certifications."),
  L('https://www.packettracernetwork.com/', "Ressources Packet Tracer.", "ne répond plus (test du 2 décembre 2026) ; l'ancienne fiche le présentait à tort comme « PacketLife Cheat Sheets », qui est packetlife.net (lui non plus ne répondait pas lors du test)"),
  L('https://networklessons.com/', "Network Lessons : cours réseau en ligne."),
  L('https://www.firewall.cx/', "Firewall.cx : réseau et sécurité."),
  L('https://www.juniper.net/documentation/', "Documentation Juniper."),
  L('https://www.arubanetworks.com/techdocs/', "Documentation Aruba Networks."),
], quand="Apprentissage et référence réseau.", attention="Documentation propre à chaque fabricant.", scenario="Préparation à la certification CCNA.")

fiche('rf-sites-bdd', 'Sites de référence', 'Bases de données', 'reference', 'faible', '', 'Bases de Données', liens=[
  L('https://dev.mysql.com/doc/', "Documentation officielle MySQL."),
  L('https://www.postgresql.org/docs/', "Documentation PostgreSQL."),
  L('https://www.mongodb.com/docs/', "Documentation MongoDB (ancienne adresse docs.mongodb.com)."),
  L('https://docs.oracle.com/en/database/', "Documentation Oracle Database."),
  L('https://mariadb.com/kb/', "MariaDB Knowledge Base."),
  L('https://redis.io/docs/latest/', "Documentation Redis (ancienne adresse redis.io/documentation)."),
  L('https://www.sqlite.org/docs.html', "Documentation SQLite."),
], quand="Documentation des SGBD.", attention="Vérifier la version de la documentation consultée.", scenario="Optimisation des performances d'une base MySQL.")

fiche('rf-sites-conteneurs', 'Sites de référence', 'Conteneurs et virtualisation', 'reference', 'faible', '', 'Containers et Virtualisation', liens=[
  L('https://docs.docker.com/reference/', "Référence Docker."),
  L('https://kubernetes.io/docs/home/', "Documentation officielle Kubernetes."),
  L('https://docs.vmware.com/en/VMware-vSphere/index.html', "Documentation vSphere."),
  L('https://pve.proxmox.com/wiki/', "Wiki Proxmox VE."),
  L('https://docs.ansible.com/', "Documentation Ansible."),
  L('https://developer.hashicorp.com/vagrant/docs', "Documentation Vagrant (ancienne adresse vagrantup.com/docs)."),
  L('https://developer.hashicorp.com/packer/docs', "Documentation Packer (ancienne adresse packer.io/docs)."),
], quand="Documentation des conteneurs et de la virtualisation.", attention="Technologies en évolution rapide.", scenario="Déploiement d'une application avec Kubernetes.")

fiche('rf-sites-securite', 'Sites de référence', 'Sécurité', 'reference', 'faible', '', 'Sécurité', liens=[
  L('https://owasp.org/projects/cheat-sheet-series', "Projet OWASP Cheat Sheets (sécurité applicative)."),
  L('https://cheatsheetseries.owasp.org/', "OWASP Cheat Sheet Series : sécurité web."),
  L('https://www.sans.org/blog/the-ultimate-list-of-sans-cheat-sheets/', "Aide-mémoires SANS."),
  L('https://www.ncsc.gov.uk/section/advice-guidance/all-topics', "Recommandations du NCSC britannique."),
  L('https://csrc.nist.gov/publications', "Publications du NIST."),
  L('https://www.cisecurity.org/cis-benchmarks/', "Benchmarks CIS."),
  L('https://www.securityfocus.com/', "SecurityFocus.", "ne répond plus : le site a fermé"),
], quand="Références en sécurité informatique.", attention="Pour la France, ajouter les guides de l'ANSSI (cyber.gouv.fr).", scenario="Mise en conformité avec les standards de sécurité.")

fiche('rf-sites-outils', 'Sites de référence', 'Outils en ligne', 'reference', 'faible', '', 'Outils en Ligne', liens=[
  L('https://regex101.com/', "Testeur d'expressions régulières."),
  L('https://jsonformatter.org/', "Validation et mise en forme de JSON."),
  L('https://www.base64decode.org/', "Encodeur et décodeur Base64."),
  L('https://crontab.guru/', "Traduit une ligne cron en français courant (« à 2 h tous les jours »)."),
  L('https://www.url-encode-decode.com/', "Encodage et décodage d'URL."),
  L('https://www.sqlformat.org/', "Mise en forme de requêtes SQL."),
  L('https://www.diffchecker.com/', "Comparaison de deux textes."),
  L('https://www.online-convert.com/', "Conversion de fichiers."),
], quand="Outils rapides pour des tâches courantes.", attention="Ne jamais coller de données sensibles (mots de passe, configurations, journaux) dans un outil en ligne.", scenario="Test rapide d'une expression régulière.")

fiche('rf-sites-forums', 'Sites de référence', 'Forums et communautés', 'reference', 'faible', '', 'Forums et Communautés', liens=[
  L('https://stackoverflow.com/', "Questions et réponses sur la programmation."),
  L('https://serverfault.com/', "Questions et réponses sur l'administration système."),
  L('https://superuser.com/', "Questions d'utilisateurs avancés."),
  L('https://www.reddit.com/r/sysadmin/', "Communauté des administrateurs système."),
  L('https://www.reddit.com/r/networking/', "Communauté réseau."),
  L('https://community.spiceworks.com/', "Communauté Spiceworks."),
  L('https://discourse.ubuntu.com/', "Forum Ubuntu."),
  L('https://forums.centos.org/', "Forums CentOS.", "fermé : renvoie vers le forum de Fedora (CentOS Linux est en fin de vie)"),
], quand="Recherche de solutions à des problèmes précis.", attention="Vérifier la qualité et la date des réponses.", scenario="Problème technique sans solution documentée.")

fiche('rf-sites-tutos', 'Sites de référence', 'Tutoriels et formations', 'reference', 'faible', '', 'Tutoriels et Formations', liens=[
  L('https://www.digitalocean.com/community/tutorials', "Tutoriels DigitalOcean, très clairs pour Linux."),
  L('https://linuxconfig.org/', "LinuxConfig : tutoriels Linux."),
  L('https://www.howtoforge.com/', "HowtoForge : guides Linux."),
  L('https://www.tecmint.com/', "Tecmint : tutoriels Linux."),
  L('https://www.2daygeek.com/', "2DayGeek : articles techniques.", "serveur indisponible lors du test (erreur 521, 2 décembre 2026)"),
  L('https://www.guru99.com/', "Guru99 : tutoriels informatiques."),
  L('https://www.tutorialspoint.com/index.htm', "TutorialsPoint."),
], quand="Apprentissage de nouvelles technologies.", attention="Vérifier la date des tutoriels : les commandes changent d'une version à l'autre.", scenario="Apprentissage d'une nouvelle technologie.",
  plus=[['Doublon', "nixCraft (cyberciti.biz), listé ici dans l'ancienne fiche, est dans « Linux et logiciel libre »."]])

out = sys.argv[1]
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    f.write("/* Domaine Références : logiciels du labo et sites de référence. Liens testés le 2 décembre 2026.\n"
            "   Fichier généré depuis un script Python. */\n")
    f.write("window.CMD = window.CMD || { domaines: [], fiches: [] };\nwindow.CMD.fiches = window.CMD.fiches.concat(")
    f.write(json.dumps(F, ensure_ascii=False, indent=1))
    f.write(");\n")
print(len(F), 'fiches,', sum(len(x.get('liens', [])) for x in F), 'liens écrits dans', out)
