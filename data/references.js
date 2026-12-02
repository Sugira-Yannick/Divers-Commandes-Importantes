/* Domaine Références : logiciels du labo et sites de référence. Liens testés le 2 décembre 2026.
   Fichier généré depuis un script Python. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([
 {
  "id": "rf-eveng",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "EVE-NG (émulation réseau)",
  "type": "procedure",
  "r": "moyen",
  "du": "15 min",
  "src": "1. Émulation & Virtualisation Réseau",
  "comprendre": "EVE-NG émule des équipements réels (Cisco, Juniper, Fortinet, Linux…) dans des topologies pilotées depuis un navigateur. Les images des équipements se déposent dans /opt/unetlab/addons/qemu/, un dossier par image.",
  "quand": "Simulation de réseaux complexes multi-fournisseurs.",
  "attention": "Prérequis : processeur avec virtualisation activée, 8 Go de RAM au minimum. Identifiants par défaut de l'interface https://[IP-EVE-NG] : admin / eve, à changer tout de suite.",
  "scenario": "Préparation de labos pour une certification CCNP.",
  "plus": [
   [
    "Avantages",
    "Cisco, Juniper et autres ; communauté active."
   ]
  ],
  "voir": [
   "rf-gns3",
   "lx-nat-protocoles"
  ],
  "l": [
   {
    "c": "wget -O - http://www.eve-ng.net/keys/eve-ng.gpg.key | sudo apt-key add -",
    "q": "1. Ajoute la clé du dépôt EVE-NG.",
    "fix": "`apt-key` est obsolète et le dépôt « xenial » vise Ubuntu 16.04 : les versions actuelles d'EVE-NG s'installent sur Ubuntu 20.04 ou 22.04 avec le script d'installation de leur documentation."
   },
   {
    "c": "echo \"deb http://www.eve-ng.net/repo xenial main\" | sudo tee /etc/apt/sources.list.d/eve-ng.list",
    "q": "Déclare le dépôt."
   },
   {
    "c": "sudo apt update && sudo apt install eve-ng",
    "q": "Installe EVE-NG."
   },
   {
    "c": "chown -R root:root /opt/unetlab/addons/qemu/",
    "q": "2. Après dépôt d'une image dans /opt/unetlab/addons/qemu/ : remet le bon propriétaire…"
   },
   {
    "c": "/opt/unetlab/wrappers/unl_wrapper -a fixpermissions",
    "q": "…et corrige les permissions (obligatoire après chaque ajout d'image)."
   },
   {
    "c": "/opt/unetlab/wrappers/unl_wrapper -a restart",
    "q": "Redémarre les services d'EVE-NG."
   }
  ]
 },
 {
  "id": "rf-gns3",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "GNS3",
  "type": "procedure",
  "r": "moyen",
  "du": "10 min",
  "src": "1. Émulation & Virtualisation Réseau",
  "quand": "Prototypage de topologies réseau, avec intégration Docker.",
  "attention": "Peut être gourmand en ressources. Sous Windows : version All-in-One sur gns3.com ; intégration VMware/VirtualBox dans Edit → Preferences.",
  "scenario": "Test de configuration réseau avant déploiement réel.",
  "plus": [
   [
    "Avantages",
    "Interface intuitive, multi-plateforme."
   ]
  ],
  "voir": [
   "rf-eveng"
  ],
  "l": [
   {
    "c": "sudo add-apt-repository ppa:gns3/ppa",
    "q": "1. Ajoute le dépôt officiel de GNS3 (Ubuntu)."
   },
   {
    "c": "sudo apt update",
    "q": "Rafraîchit la liste des paquets."
   },
   {
    "c": "sudo apt install gns3-gui gns3-server",
    "q": "Installe l'interface et le serveur."
   },
   {
    "c": "gns3server",
    "q": "2. Lance le serveur ; il écoute sur http://localhost:3080."
   }
  ]
 },
 {
  "id": "rf-esxi",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "VMware ESXi : réseau et stockage",
  "type": "commande",
  "r": "moyen",
  "du": "30 min",
  "src": "2. Hyperviseurs & Virtualisation",
  "plateforme": "VMware ESXi",
  "quand": "Virtualisation d'entreprise pour infrastructures critiques.",
  "attention": "La version gratuite est limitée (pas de vCenter, API en lecture seule). ISO sur le portail de téléchargement de Broadcom/VMware.",
  "scenario": "Virtualisation de serveurs de production.",
  "voir": [
   "do-esxi"
  ],
  "l": [
   {
    "c": "esxcli system version get",
    "q": "Version d'ESXi."
   },
   {
    "c": "esxcli network ip interface list",
    "q": "Interfaces VMkernel (vmk0 = gestion)."
   },
   {
    "c": "vim-cmd vmsvc/getallvms",
    "q": "Machines virtuelles."
   },
   {
    "c": "vim-cmd vmsvc/power.on 1",
    "q": "Démarre la VM n°1."
   },
   {
    "c": "esxcli network ip interface ipv4 set -i vmk0 -t static -g 192.168.1.1 -I 192.168.1.10 -N 255.255.255.0",
    "q": "Adresse fixe pour l'interface de gestion.",
    "o": [
     [
      "-i",
      "interface"
     ],
     [
      "-t static",
      "adresse fixe"
     ],
     [
      "-I",
      "adresse"
     ],
     [
      "-N",
      "masque"
     ],
     [
      "-g",
      "passerelle"
     ]
    ],
    "r": "moyen",
    "w": "Modifier vmk0 à distance coupe la session si l'adresse change."
   },
   {
    "c": "esxcli storage filesystem list",
    "q": "Datastores."
   },
   {
    "c": "esxcli storage nfs list",
    "q": "Datastores NFS montés."
   }
  ]
 },
 {
  "id": "rf-proxmox",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Proxmox VE",
  "type": "commande",
  "r": "moyen",
  "du": "20 min",
  "src": "2. Hyperviseurs & Virtualisation",
  "plateforme": "Proxmox VE",
  "comprendre": "Proxmox VE est un hyperviseur libre basé sur Debian (KVM pour les VM, LXC pour les conteneurs), avec interface web, sauvegardes et cluster intégrés. `qm` gère les VM, `pct` les conteneurs, `pvecm` le cluster.",
  "quand": "Alternative libre à VMware, laboratoires.",
  "attention": "Le réseau du cluster est critique : latence faible, idéalement un lien dédié.",
  "scenario": "Mise en place d'un environnement de test virtualisé.",
  "plus": [
   [
    "Avantages",
    "Gratuit, interface web, sauvegardes intégrées."
   ]
  ],
  "voir": [
   "do-kvm"
  ],
  "l": [
   {
    "c": "pvesh get /nodes",
    "q": "Nœuds du cluster via l'API."
   },
   {
    "c": "qm list",
    "q": "Machines virtuelles."
   },
   {
    "c": "qm start 100",
    "q": "Démarre la VM 100."
   },
   {
    "c": "vzdump 100 --storage backup-storage --mode snapshot",
    "q": "Sauvegarde la VM 100 sans l'arrêter.",
    "o": [
     [
      "--mode snapshot",
      "sauvegarde à chaud"
     ]
    ]
   },
   {
    "c": "qm create 200 --name \"ubuntu-server\" --memory 2048 --cores 2 --net0 virtio,bridge=vmbr0",
    "q": "Crée une VM (2 Go, 2 cœurs, carte réseau sur le pont vmbr0)."
   },
   {
    "c": "pvecm create [[CLUSTER_NAME]]",
    "q": "Crée un cluster (sur le premier nœud)."
   },
   {
    "c": "pvecm add [[NODE_IP]]",
    "q": "Sur un nouveau nœud : rejoint le cluster dont un membre a cette adresse."
   }
  ]
 },
 {
  "id": "rf-guacamole",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Apache Guacamole (accès distant web)",
  "type": "procedure",
  "r": "moyen",
  "du": "15 min",
  "src": "3. Accès Distant & Bureau",
  "comprendre": "Guacamole donne accès en RDP, SSH ou VNC à toutes les machines du labo depuis un simple navigateur. `guacd` fait la traduction des protocoles ; l'application web et sa base MySQL gèrent comptes et connexions.",
  "quand": "Centraliser les accès RDP, SSH et VNC.",
  "attention": "Configurer TLS et une authentification forte ; identifiants par défaut guacadmin / guacadmin, à changer immédiatement.",
  "scenario": "Accès unifié à tous les serveurs du labo.",
  "plus": [
   [
    "Avantages",
    "Sans client à installer, authentification centralisée, MFA."
   ]
  ],
  "voir": [
   "lx-port",
   "do-compose"
  ],
  "l": [
   {
    "b": "docker-compose.yml",
    "code": "version: '3'\nservices:\n  guacamole:\n    image: guacamole/guacamole\n    ports: [\"8080:8080\"]\n    environment:\n      - GUACD_HOSTNAME=guacd\n      - MYSQL_HOSTNAME=mysql\n  guacd:\n    image: guacamole/guacd\n  mysql:\n    image: mysql:8.0\n    environment:\n      MYSQL_ROOT_PASSWORD: rootpassword\n      MYSQL_DATABASE: guacamole_db\n      MYSQL_USER: guacamole_user\n      MYSQL_PASSWORD: guacamole_password",
    "w": "Mots de passe d'exemple : les remplacer avant toute utilisation."
   },
   {
    "c": "docker run --rm guacamole/guacamole /opt/guacamole/bin/initdb.sh --mysql > initdb.sql",
    "q": "Génère le script de création des tables."
   },
   {
    "c": "docker exec -i mysql mysql -u root -prootpassword guacamole_db < initdb.sql",
    "q": "Crée les tables dans la base.",
    "fix": "Avec Compose, le conteneur ne s'appelle pas forcément « mysql » (souvent <dossier>-mysql-1) : vérifier avec `docker ps`, ou écrire `docker compose exec -T mysql …`."
   }
  ]
 },
 {
  "id": "rf-neko",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Neko (navigateur partagé)",
  "type": "commande",
  "r": "faible",
  "du": "5 min",
  "src": "3. Accès Distant & Bureau",
  "quand": "Navigateur distant partagé pour des démonstrations.",
  "attention": "Demande une bonne connexion pour le flux vidéo.",
  "scenario": "Démonstration d'applications web en temps réel.",
  "voir": [
   "do-docker"
  ],
  "l": [
   {
    "b": "Firefox partagé",
    "code": "docker run -d \\\n  --name=neko \\\n  --restart=unless-stopped \\\n  -e NEKO_PASSWORD=monMotDePasse \\\n  -e NEKO_PASSWORD_ADMIN=monMotDePasseAdmin \\\n  -p 8080:8080 \\\n  -p 52000-52100:52000-52100/udp \\\n  --shm-size=2gb \\\n  m1k1o/neko:firefox",
    "q": "Accès sur http://localhost:8080 ; utilisateur neko / monMotDePasse, administrateur admin / monMotDePasseAdmin."
   },
   {
    "b": "Version Chromium",
    "code": "docker run -d \\\n  --name=neko-chrome \\\n  -e NEKO_PASSWORD=password \\\n  -p 8081:8080 \\\n  m1k1o/neko:chromium",
    "fix": "Sans la plage UDP 52000-52100 ni `--shm-size`, le flux vidéo ne passe pas et Chromium plante souvent : reprendre ces options de la version Firefox."
   }
  ]
 },
 {
  "id": "rf-grafana",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Grafana",
  "type": "procedure",
  "r": "faible",
  "du": "10 min",
  "src": "4. Monitoring & Observabilité",
  "quand": "Visualisation de métriques et tableaux de bord.",
  "attention": "Accès http://localhost:3000, identifiants par défaut admin / admin : changer le mot de passe immédiatement.",
  "scenario": "Tableaux de bord de supervision d'infrastructure.",
  "plus": [
   [
    "Avantages",
    "Multi-sources, communauté, extensions."
   ]
  ],
  "voir": [
   "ss-prometheus",
   "rf-prometheus"
  ],
  "l": [
   {
    "c": "docker run -d -p 3000:3000 --name grafana grafana/grafana",
    "q": "Installation la plus rapide : conteneur Docker."
   },
   {
    "c": "sudo apt-get install -y adduser libfontconfig1",
    "q": "Installation native : dépendances…"
   },
   {
    "c": "wget https://dl.grafana.com/oss/release/grafana_10.0.0_amd64.deb",
    "q": "…paquet Grafana…",
    "fix": "Version 10.0.0 de 2023 : prendre la dernière sur grafana.com/grafana/download."
   },
   {
    "c": "sudo dpkg -i grafana_10.0.0_amd64.deb",
    "q": "…installation…"
   },
   {
    "c": "sudo systemctl enable grafana-server",
    "q": "…démarrage automatique…"
   },
   {
    "c": "sudo systemctl start grafana-server",
    "q": "…et lancement."
   },
   {
    "b": "Source de données Prometheus (provisioning)",
    "code": "apiVersion: 1\ndatasources:\n  - name: Prometheus\n    type: prometheus\n    url: http://prometheus:9090\n    access: proxy",
    "q": "À placer dans /etc/grafana/provisioning/datasources/ : Grafana crée la source au démarrage."
   }
  ]
 },
 {
  "id": "rf-prometheus",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Prometheus et Node Exporter",
  "type": "procedure",
  "r": "moyen",
  "du": "15 min",
  "src": "4. Monitoring & Observabilité",
  "quand": "Collecte de métriques dans le temps.",
  "attention": "Prévoir assez d'espace disque pour l'historique des métriques.",
  "scenario": "Supervision d'environnements conteneurisés.",
  "plus": [
   [
    "Avantages",
    "Modèle pull, requêtes PromQL, intégration Kubernetes."
   ]
  ],
  "voir": [
   "ss-prometheus",
   "rf-grafana"
  ],
  "l": [
   {
    "c": "wget https://github.com/prometheus/prometheus/releases/download/v2.45.0/prometheus-2.45.0.linux-amd64.tar.gz",
    "q": "1. Télécharge Prometheus.",
    "fix": "Prendre la dernière version sur prometheus.io/download."
   },
   {
    "c": "tar xvfz prometheus-*.tar.gz",
    "q": "Décompresse."
   },
   {
    "c": "cd prometheus-*",
    "q": "Entre dans le dossier."
   },
   {
    "c": "./prometheus --config.file=prometheus.yml",
    "q": "Lance Prometheus."
   },
   {
    "b": "prometheus.yml minimal",
    "code": "global:\n  scrape_interval: 15s\n\nscrape_configs:\n  - job_name: 'prometheus'\n    static_configs:\n      - targets: ['localhost:9090']\n  - job_name: 'node_exporter'\n    static_configs:\n      - targets: ['localhost:9100']",
    "q": "Toutes les 15 secondes, Prometheus interroge lui-même (9090) et le Node Exporter (9100)."
   },
   {
    "c": "docker run -d -p 9100:9100 --name node-exporter prom/node-exporter",
    "q": "2. Node Exporter : métriques système (processeur, mémoire, disques).",
    "w": "Dans un conteneur, il voit surtout le conteneur : pour l'hôte, ajouter `--net=host --pid=host -v /:/host:ro,rslave` et `--path.rootfs=/host`, ou l'installer directement."
   }
  ]
 },
 {
  "id": "rf-zabbix",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Zabbix avec Docker",
  "type": "procedure",
  "r": "moyen",
  "du": "20 min",
  "src": "4. Monitoring & Observabilité",
  "quand": "Supervision d'infrastructure traditionnelle.",
  "attention": "Gourmand côté base de données. Interface web : Admin / zabbix par défaut, à changer.",
  "scenario": "Supervision d'un parc de serveurs et d'équipements réseau.",
  "plus": [
   [
    "Avantages",
    "Évolutif, modèles, découverte automatique."
   ]
  ],
  "voir": [
   "rf-prometheus"
  ],
  "l": [
   {
    "b": "docker-compose.yml",
    "code": "version: '3.5'\nservices:\n  zabbix-server:\n    image: zabbix/zabbix-server-mysql:latest\n    ports: [\"10051:10051\"]\n    environment:\n      DB_SERVER_HOST: zabbix-mysql\n      MYSQL_USER: zabbix\n      MYSQL_PASSWORD: zabbix-password\n\n  zabbix-web:\n    image: zabbix/zabbix-web-nginx-mysql:latest\n    ports: [\"80:8080\", \"443:8443\"]\n    environment:\n      DB_SERVER_HOST: zabbix-mysql\n      MYSQL_USER: zabbix\n      MYSQL_PASSWORD: zabbix-password\n\n  zabbix-mysql:\n    image: mysql:8.0\n    environment:\n      MYSQL_ROOT_PASSWORD: rootpassword\n      MYSQL_USER: zabbix\n      MYSQL_PASSWORD: zabbix-password",
    "q": "Serveur Zabbix (port 10051 pour les agents), interface web nginx, base MySQL.",
    "fix": "Exemple incomplet : il manque `MYSQL_DATABASE: zabbix` côté base et `ZBX_SERVER_HOST: zabbix-server` côté web. Partir du dépôt officiel zabbix-docker pour une installation qui démarre."
   }
  ]
 },
 {
  "id": "rf-3cx",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "3CX (téléphonie IP)",
  "type": "procedure",
  "r": "moyen",
  "du": "30 min",
  "src": "5. Téléphonie & VoIP",
  "quand": "Mise en place d'un standard téléphonique IP.",
  "attention": "Configurer correctement le pare-feu : SIP (5060) et la plage RTP des flux audio.",
  "scenario": "Installation d'une centrale téléphonique IP.",
  "l": [
   {
    "c": "wget http://downloads.3cx.com/downloads/misc/debian10/3cxpbx.deb",
    "q": "1. Télécharge 3CX.",
    "fix": "Paquet prévu pour Debian 10 : les versions actuelles de 3CX s'installent sur Debian 12 avec la procédure de leur site."
   },
   {
    "c": "dpkg -i 3cxpbx.deb",
    "q": "L'installe ; l'assistant web est ensuite sur https://ip-serveur:5001."
   },
   {
    "c": "tcpdump -i any -n port 5060",
    "q": "2. Diagnostic : trafic SIP (signalisation des appels)."
   },
   {
    "c": "tail -f /var/lib/3cxpbx/Data/Logs/*.log",
    "q": "Journaux de 3CX en direct."
   },
   {
    "c": "systemctl status nginx",
    "q": "Serveur web de l'interface."
   },
   {
    "c": "systemctl status 3CXPhoneSystemMC01",
    "q": "Service principal du standard."
   },
   {
    "c": "systemctl status 3CXHttpServer",
    "q": "Serveur HTTP de 3CX."
   }
  ]
 },
 {
  "id": "rf-suricata",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Suricata (détection d'intrusion)",
  "type": "procedure",
  "r": "moyen",
  "du": "15 min",
  "src": "6. Sécurité & Analyse",
  "comprendre": "Suricata analyse le trafic réseau et le compare à des milliers de signatures d'attaques. En IDS, il alerte ; en IPS, placé en coupure, il bloque.",
  "quand": "Détection d'intrusions réseau (IDS/IPS).",
  "attention": "Peut peser sur les performances réseau.",
  "scenario": "Surveillance du trafic pour détecter les intrusions.",
  "plus": [
   [
    "Avantages",
    "Performances, règles communautaires."
   ]
  ],
  "voir": [
   "rf-wazuh",
   "rx-tshark"
  ],
  "l": [
   {
    "c": "apt install suricata",
    "q": "1. Installe Suricata."
   },
   {
    "c": "suricata-update",
    "q": "Télécharge les règles (Emerging Threats Open par défaut)."
   },
   {
    "c": "suricata -c /etc/suricata/suricata.yaml -i eth0",
    "q": "Lance l'analyse sur eth0, au premier plan (test)."
   },
   {
    "b": "Extrait de /etc/suricata/suricata.yaml",
    "code": "vars:\n  address-groups:\n    HOME_NET: \"[192.168.0.0/16,10.0.0.0/8]\"\n    EXTERNAL_NET: \"any\"",
    "q": "HOME_NET : vos réseaux à protéger ; les règles s'en servent pour distinguer interne et externe."
   },
   {
    "c": "tail -f /var/log/suricata/fast.log",
    "q": "2. Alertes, une par ligne."
   },
   {
    "c": "jq '.' /var/log/suricata/eve.json | head -20",
    "q": "Événements détaillés au format JSON."
   },
   {
    "c": "systemctl restart suricata",
    "q": "Recharge après une mise à jour des règles."
   }
  ]
 },
 {
  "id": "rf-wazuh",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Wazuh (SIEM et HIDS)",
  "type": "procedure",
  "r": "moyen",
  "du": "25 min",
  "src": "6. Sécurité & Analyse",
  "comprendre": "Wazuh centralise les journaux de sécurité (SIEM) et surveille chaque machine grâce à un agent (HIDS) : intégrité des fichiers, vulnérabilités, conformité CIS ou PCI-DSS.",
  "quand": "SIEM libre et détection d'intrusion sur les hôtes.",
  "attention": "Gourmand : l'indexeur (fork d'OpenSearch) demande de la mémoire.",
  "scenario": "Centralisation des journaux de sécurité et conformité.",
  "plus": [
   [
    "Avantages",
    "CIS, PCI-DSS, intégration avec les outils de recherche."
   ]
  ],
  "voir": [
   "rf-suricata"
  ],
  "l": [
   {
    "c": "curl -sO https://packages.wazuh.com/4.5/wazuh-install.sh",
    "q": "Installation tout-en-un : récupère le script…",
    "fix": "Version 4.5 : prendre l'URL de la version actuelle dans la documentation Wazuh."
   },
   {
    "c": "sudo bash wazuh-install.sh --all-in-one",
    "q": "…et installe indexeur, serveur et tableau de bord sur une seule machine."
   },
   {
    "c": "curl -s https://packages.wazuh.com/key/GPG-KEY-WAZUH | apt-key add -",
    "q": "Installation manuelle : clé du dépôt…",
    "fix": "`apt-key` est obsolète : enregistrer la clé dans /usr/share/keyrings et la référencer avec `signed-by`."
   },
   {
    "c": "echo \"deb https://packages.wazuh.com/4.x/apt/ stable main\" | tee /etc/apt/sources.list.d/wazuh.list",
    "q": "…déclaration du dépôt…"
   },
   {
    "c": "apt update",
    "q": "…rafraîchissement…"
   },
   {
    "c": "apt install wazuh-manager",
    "q": "…puis le serveur."
   },
   {
    "c": "apt install wazuh-agent",
    "q": "Sur chaque machine surveillée (avec le même dépôt) : l'agent.",
    "fix": "L'agent doit connaître son serveur : `WAZUH_MANAGER=\"ip_du_serveur\" apt install wazuh-agent`."
   }
  ]
 },
 {
  "id": "rf-glpi",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Installer GLPI",
  "type": "procedure",
  "r": "moyen",
  "du": "20 min",
  "src": "7. Gestion de Parc & Services",
  "quand": "Gestion de parc informatique et ticketing.",
  "attention": "Configurer correctement la base de données.",
  "scenario": "Inventaire automatique du parc informatique.",
  "voir": [
   "lx-glpi-config",
   "lx-glpi-agent"
  ],
  "l": [
   {
    "c": "apt install glpi",
    "q": "Paquet GLPI des dépôts.",
    "fix": "Le paquet glpi a quitté les dépôts Debian récents : passer par l'archive officielle (installation manuelle ci-dessous)."
   },
   {
    "c": "mysql -u root -p -e \"CREATE DATABASE glpi;\"",
    "q": "Crée la base."
   },
   {
    "c": "mysql -u root -p -e \"GRANT ALL ON glpi.* TO 'glpi'@'localhost';\"",
    "q": "Donne les droits au compte glpi.",
    "fix": "Avec MySQL 8 et MariaDB récents, GRANT ne crée plus le compte : d'abord `CREATE USER 'glpi'@'localhost' IDENTIFIED BY 'motdepasse';`."
   },
   {
    "c": "wget https://github.com/glpi-project/glpi/releases/download/10.0.0/glpi-10.0.0.tgz",
    "q": "Installation manuelle : archive…",
    "fix": "Prendre la dernière version 10.x sur la page des releases de GLPI."
   },
   {
    "c": "tar -xzf glpi-10.0.0.tgz",
    "q": "…décompression…"
   },
   {
    "c": "mv glpi /var/www/html/",
    "q": "…dépôt dans le dossier web…"
   },
   {
    "c": "chown -R www-data:www-data /var/www/html/glpi",
    "q": "…et droits pour Apache."
   },
   {
    "c": "apt install fusioninventory-agent",
    "q": "Agent d'inventaire FusionInventory.",
    "fix": "FusionInventory n'est plus maintenu : GLPI 10 intègre l'inventaire natif avec l'agent GLPI Agent."
   },
   {
    "c": "fusioninventory-agent --server http://glpi-server/glpi/plugins/fusioninventory/",
    "q": "Envoie l'inventaire au serveur."
   }
  ]
 },
 {
  "id": "rf-deploiement",
  "d": "references",
  "g": "Logiciels du labo",
  "t": "Script : déployer les outils du labo",
  "type": "procedure",
  "r": "moyen",
  "du": "10 min",
  "src": "7. Gestion de Parc & Services",
  "quand": "Automatiser l'installation des outils.",
  "attention": "Toujours tester en environnement de test d'abord.",
  "scenario": "Déploiement rapide d'un nouvel environnement de labo.",
  "plus": [
   [
    "Avantages",
    "Gain de temps, reproductibilité."
   ]
  ],
  "voir": [
   "rf-grafana",
   "rf-prometheus",
   "rf-zabbix"
  ],
  "l": [
   {
    "b": "deploy-lab.sh",
    "code": "#!/bin/bash\n# Script de déploiement automatique des outils du labo\n\nLAB_TOOLS=(\"docker\" \"grafana\" \"prometheus\" \"zabbix\")\n\ndeploy_tool() {\n    case $1 in\n        \"docker\")\n            curl -fsSL https://get.docker.com -o get-docker.sh\n            sh get-docker.sh\n            usermod -aG docker $USER\n            ;;\n        \"grafana\")\n            docker run -d -p 3000:3000 --name grafana grafana/grafana\n            ;;\n        \"prometheus\")\n            docker run -d -p 9090:9090 --name prometheus prom/prometheus\n            ;;\n        \"zabbix\")\n            docker-compose -f zabbix-docker-compose.yml up -d\n            ;;\n    esac\n}\n\nfor tool in \"${LAB_TOOLS[@]}\"; do\n    echo \"Déploiement de $tool...\"\n    deploy_tool $tool\ndone\n\necho \"Déploiement terminé !\"",
    "q": "`case` choisit l'action selon l'outil ; `\"${LAB_TOOLS[@]}\"` parcourt la liste.",
    "w": "Lancé avec sudo, `$USER` vaut root : c'est root qui est ajouté au groupe docker. Utiliser `$SUDO_USER`. Le groupe docker donne l'équivalent des droits root."
   }
  ]
 },
 {
  "id": "rf-sites-commandes",
  "d": "references",
  "g": "Sites de référence",
  "t": "Commandes et aide-mémoires",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Commandes et Cheat Sheets",
  "liens": [
   {
    "u": "https://linuxize.com/",
    "d": "Blog Linux, administration et DevOps : tutoriels, opérations serveur, sécurité."
   },
   {
    "u": "https://cheat.sh/",
    "d": "Aide-mémoire de toutes les commandes, aussi dans le terminal : `curl cht.sh/tar`."
   },
   {
    "u": "https://tldr.sh/",
    "d": "Pages de manuel simplifiées, avec des exemples concrets."
   },
   {
    "u": "https://ss64.com/",
    "d": "Référence complète des commandes Windows et Linux."
   },
   {
    "u": "https://explainshell.com/",
    "d": "Colle une commande : chaque option est expliquée."
   },
   {
    "u": "https://phoenixnap.com/kb/",
    "d": "Base de connaissances : tutoriels et commandes."
   },
   {
    "u": "https://devhints.io/",
    "d": "Aide-mémoires pour développeurs et administrateurs."
   },
   {
    "u": "https://github.com/chubin/cheat.sh",
    "d": "Dépôt officiel de cheat.sh."
   },
   {
    "u": "https://www.commandlinefu.com/",
    "d": "Commandes shell partagées par la communauté.",
    "etat": "ne répond plus (test du 2 décembre 2026)"
   }
  ],
  "quand": "Recherche rapide de commandes et de syntaxe.",
  "attention": "Toujours tester une commande inconnue avant de l'utiliser en production.",
  "scenario": "Oubli de la syntaxe d'une commande complexe.",
  "l": []
 },
 {
  "id": "rf-sites-linux",
  "d": "references",
  "g": "Sites de référence",
  "t": "Linux et logiciel libre",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Linux et Open Source",
  "liens": [
   {
    "u": "https://linux.die.net/",
    "d": "Pages de manuel Linux en ligne."
   },
   {
    "u": "https://tldp.org/",
    "d": "The Linux Documentation Project : guides et HOWTO."
   },
   {
    "u": "https://www.cyberciti.biz/",
    "d": "nixCraft : tutoriels et astuces Linux/Unix."
   },
   {
    "u": "https://www.debian.org/doc/",
    "d": "Documentation officielle Debian."
   },
   {
    "u": "https://wiki.archlinux.org/",
    "d": "ArchWiki : documentation très complète, utile bien au-delà d'Arch."
   },
   {
    "u": "https://help.ubuntu.com/",
    "d": "Documentation officielle Ubuntu.",
    "etat": "indisponible lors du test (erreur 503, 2 décembre 2026)"
   },
   {
    "u": "https://docs.redhat.com/",
    "d": "Documentation Red Hat Enterprise Linux (ancienne adresse access.redhat.com/documentation)."
   },
   {
    "u": "https://docs.fedoraproject.org/",
    "d": "Documentation Fedora."
   }
  ],
  "quand": "Documentation et apprentissage Linux.",
  "attention": "Certains sites sont propres à une distribution.",
  "scenario": "Recherche de documentation technique Linux.",
  "l": []
 },
 {
  "id": "rf-sites-windows",
  "d": "references",
  "g": "Sites de référence",
  "t": "Windows et Microsoft",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Windows et Microsoft",
  "liens": [
   {
    "u": "https://learn.microsoft.com/powershell/",
    "d": "Documentation officielle PowerShell (ancienne adresse docs.microsoft.com)."
   },
   {
    "u": "https://learn.microsoft.com/windows-server/",
    "d": "Documentation Windows Server."
   },
   {
    "u": "https://learn.microsoft.com/sysinternals/",
    "d": "Sysinternals : outils et documentation système."
   },
   {
    "u": "https://techcommunity.microsoft.com/",
    "d": "Microsoft Tech Community."
   },
   {
    "u": "https://learn.microsoft.com/windows/",
    "d": "Documentation Windows (postes clients)."
   },
   {
    "u": "https://social.technet.microsoft.com/",
    "d": "Forums TechNet.",
    "etat": "fermé : renvoie vers l'accueil de Microsoft Learn (test du 2 décembre 2026)"
   },
   {
    "u": "https://gallery.technet.microsoft.com/",
    "d": "Script Center.",
    "etat": "fermé : renvoie vers l'accueil de Microsoft Learn (test du 2 décembre 2026)"
   }
  ],
  "quand": "Documentation Microsoft et Windows.",
  "attention": "La documentation Microsoft évolue vite ; les anciens forums et le Script Center ont fermé (remplacés par Microsoft Q&A et la PowerShell Gallery).",
  "scenario": "Résolution de problèmes Windows Server.",
  "l": []
 },
 {
  "id": "rf-sites-reseau",
  "d": "references",
  "g": "Sites de référence",
  "t": "Réseau et Cisco",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Réseau et Cisco",
  "liens": [
   {
    "u": "https://www.cisco.com/c/en/us/support/index.html",
    "d": "Documentation officielle Cisco."
   },
   {
    "u": "https://www.routeralley.com/guides.html",
    "d": "RouterAlley : guides réseau et certifications."
   },
   {
    "u": "https://www.packettracernetwork.com/",
    "d": "Ressources Packet Tracer.",
    "etat": "ne répond plus (test du 2 décembre 2026) ; l'ancienne fiche le présentait à tort comme « PacketLife Cheat Sheets », qui est packetlife.net (lui non plus ne répondait pas lors du test)"
   },
   {
    "u": "https://networklessons.com/",
    "d": "Network Lessons : cours réseau en ligne."
   },
   {
    "u": "https://www.firewall.cx/",
    "d": "Firewall.cx : réseau et sécurité."
   },
   {
    "u": "https://www.juniper.net/documentation/",
    "d": "Documentation Juniper."
   },
   {
    "u": "https://www.arubanetworks.com/techdocs/",
    "d": "Documentation Aruba Networks."
   }
  ],
  "quand": "Apprentissage et référence réseau.",
  "attention": "Documentation propre à chaque fabricant.",
  "scenario": "Préparation à la certification CCNA.",
  "l": []
 },
 {
  "id": "rf-sites-bdd",
  "d": "references",
  "g": "Sites de référence",
  "t": "Bases de données",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Bases de Données",
  "liens": [
   {
    "u": "https://dev.mysql.com/doc/",
    "d": "Documentation officielle MySQL."
   },
   {
    "u": "https://www.postgresql.org/docs/",
    "d": "Documentation PostgreSQL."
   },
   {
    "u": "https://www.mongodb.com/docs/",
    "d": "Documentation MongoDB (ancienne adresse docs.mongodb.com)."
   },
   {
    "u": "https://docs.oracle.com/en/database/",
    "d": "Documentation Oracle Database."
   },
   {
    "u": "https://mariadb.com/kb/",
    "d": "MariaDB Knowledge Base."
   },
   {
    "u": "https://redis.io/docs/latest/",
    "d": "Documentation Redis (ancienne adresse redis.io/documentation)."
   },
   {
    "u": "https://www.sqlite.org/docs.html",
    "d": "Documentation SQLite."
   }
  ],
  "quand": "Documentation des SGBD.",
  "attention": "Vérifier la version de la documentation consultée.",
  "scenario": "Optimisation des performances d'une base MySQL.",
  "l": []
 },
 {
  "id": "rf-sites-conteneurs",
  "d": "references",
  "g": "Sites de référence",
  "t": "Conteneurs et virtualisation",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Containers et Virtualisation",
  "liens": [
   {
    "u": "https://docs.docker.com/reference/",
    "d": "Référence Docker."
   },
   {
    "u": "https://kubernetes.io/docs/home/",
    "d": "Documentation officielle Kubernetes."
   },
   {
    "u": "https://docs.vmware.com/en/VMware-vSphere/index.html",
    "d": "Documentation vSphere."
   },
   {
    "u": "https://pve.proxmox.com/wiki/",
    "d": "Wiki Proxmox VE."
   },
   {
    "u": "https://docs.ansible.com/",
    "d": "Documentation Ansible."
   },
   {
    "u": "https://developer.hashicorp.com/vagrant/docs",
    "d": "Documentation Vagrant (ancienne adresse vagrantup.com/docs)."
   },
   {
    "u": "https://developer.hashicorp.com/packer/docs",
    "d": "Documentation Packer (ancienne adresse packer.io/docs)."
   }
  ],
  "quand": "Documentation des conteneurs et de la virtualisation.",
  "attention": "Technologies en évolution rapide.",
  "scenario": "Déploiement d'une application avec Kubernetes.",
  "l": []
 },
 {
  "id": "rf-sites-securite",
  "d": "references",
  "g": "Sites de référence",
  "t": "Sécurité",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Sécurité",
  "liens": [
   {
    "u": "https://owasp.org/projects/cheat-sheet-series",
    "d": "Projet OWASP Cheat Sheets (sécurité applicative)."
   },
   {
    "u": "https://cheatsheetseries.owasp.org/",
    "d": "OWASP Cheat Sheet Series : sécurité web."
   },
   {
    "u": "https://www.sans.org/blog/the-ultimate-list-of-sans-cheat-sheets/",
    "d": "Aide-mémoires SANS."
   },
   {
    "u": "https://www.ncsc.gov.uk/section/advice-guidance/all-topics",
    "d": "Recommandations du NCSC britannique."
   },
   {
    "u": "https://csrc.nist.gov/publications",
    "d": "Publications du NIST."
   },
   {
    "u": "https://www.cisecurity.org/cis-benchmarks/",
    "d": "Benchmarks CIS."
   },
   {
    "u": "https://www.securityfocus.com/",
    "d": "SecurityFocus.",
    "etat": "ne répond plus : le site a fermé"
   }
  ],
  "quand": "Références en sécurité informatique.",
  "attention": "Pour la France, ajouter les guides de l'ANSSI (cyber.gouv.fr).",
  "scenario": "Mise en conformité avec les standards de sécurité.",
  "l": []
 },
 {
  "id": "rf-sites-outils",
  "d": "references",
  "g": "Sites de référence",
  "t": "Outils en ligne",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Outils en Ligne",
  "liens": [
   {
    "u": "https://regex101.com/",
    "d": "Testeur d'expressions régulières."
   },
   {
    "u": "https://jsonformatter.org/",
    "d": "Validation et mise en forme de JSON."
   },
   {
    "u": "https://www.base64decode.org/",
    "d": "Encodeur et décodeur Base64."
   },
   {
    "u": "https://crontab.guru/",
    "d": "Traduit une ligne cron en français courant (« à 2 h tous les jours »)."
   },
   {
    "u": "https://www.url-encode-decode.com/",
    "d": "Encodage et décodage d'URL."
   },
   {
    "u": "https://www.sqlformat.org/",
    "d": "Mise en forme de requêtes SQL."
   },
   {
    "u": "https://www.diffchecker.com/",
    "d": "Comparaison de deux textes."
   },
   {
    "u": "https://www.online-convert.com/",
    "d": "Conversion de fichiers."
   }
  ],
  "quand": "Outils rapides pour des tâches courantes.",
  "attention": "Ne jamais coller de données sensibles (mots de passe, configurations, journaux) dans un outil en ligne.",
  "scenario": "Test rapide d'une expression régulière.",
  "l": []
 },
 {
  "id": "rf-sites-forums",
  "d": "references",
  "g": "Sites de référence",
  "t": "Forums et communautés",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Forums et Communautés",
  "liens": [
   {
    "u": "https://stackoverflow.com/",
    "d": "Questions et réponses sur la programmation."
   },
   {
    "u": "https://serverfault.com/",
    "d": "Questions et réponses sur l'administration système."
   },
   {
    "u": "https://superuser.com/",
    "d": "Questions d'utilisateurs avancés."
   },
   {
    "u": "https://www.reddit.com/r/sysadmin/",
    "d": "Communauté des administrateurs système."
   },
   {
    "u": "https://www.reddit.com/r/networking/",
    "d": "Communauté réseau."
   },
   {
    "u": "https://community.spiceworks.com/",
    "d": "Communauté Spiceworks."
   },
   {
    "u": "https://discourse.ubuntu.com/",
    "d": "Forum Ubuntu."
   },
   {
    "u": "https://forums.centos.org/",
    "d": "Forums CentOS.",
    "etat": "fermé : renvoie vers le forum de Fedora (CentOS Linux est en fin de vie)"
   }
  ],
  "quand": "Recherche de solutions à des problèmes précis.",
  "attention": "Vérifier la qualité et la date des réponses.",
  "scenario": "Problème technique sans solution documentée.",
  "l": []
 },
 {
  "id": "rf-sites-tutos",
  "d": "references",
  "g": "Sites de référence",
  "t": "Tutoriels et formations",
  "type": "reference",
  "r": "faible",
  "du": "",
  "src": "Tutoriels et Formations",
  "liens": [
   {
    "u": "https://www.digitalocean.com/community/tutorials",
    "d": "Tutoriels DigitalOcean, très clairs pour Linux."
   },
   {
    "u": "https://linuxconfig.org/",
    "d": "LinuxConfig : tutoriels Linux."
   },
   {
    "u": "https://www.howtoforge.com/",
    "d": "HowtoForge : guides Linux."
   },
   {
    "u": "https://www.tecmint.com/",
    "d": "Tecmint : tutoriels Linux."
   },
   {
    "u": "https://www.2daygeek.com/",
    "d": "2DayGeek : articles techniques.",
    "etat": "serveur indisponible lors du test (erreur 521, 2 décembre 2026)"
   },
   {
    "u": "https://www.guru99.com/",
    "d": "Guru99 : tutoriels informatiques."
   },
   {
    "u": "https://www.tutorialspoint.com/index.htm",
    "d": "TutorialsPoint."
   }
  ],
  "quand": "Apprentissage de nouvelles technologies.",
  "attention": "Vérifier la date des tutoriels : les commandes changent d'une version à l'autre.",
  "scenario": "Apprentissage d'une nouvelle technologie.",
  "plus": [
   [
    "Doublon",
    "nixCraft (cyberciti.biz), listé ici dans l'ancienne fiche, est dans « Linux et logiciel libre »."
   ]
  ],
  "l": []
 }
]);
