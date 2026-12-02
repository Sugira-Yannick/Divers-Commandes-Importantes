# Corrections apportées pendant la refonte

Relevées en convertissant les 138 cartes de l'ancienne page et les 45 blocs de l'ancienne page Windows. Chaque correction est aussi signalée dans sa fiche, sous la mention « Corrigé ».

## IA & LLM

### AIChat : sessions, rôles, agents, RAG

- L'ancienne fiche écrivait `aichat -s, --session [SESSION]` : c'est la ligne de l'aide, pas une commande exécutable.

## Linux

### Routage

- L'ancienne fiche écrivait « (IP address de destination)/(mask) via (IP local capable…) » : les valeurs sont maintenant des exemples à remplacer, en violet.
- L'ancienne fiche ajoutait la route avec `echo … | tee -a /etc/network/interfaces`, ce qui écrit une ligne invalide à la fin du fichier, et mêlait du français au code (« sur l'interface concerné »).

### Configurer une interface

- L'ancienne fiche écrivait « ip link show, ip a » sur une seule ligne : ce sont deux commandes distinctes.
- Cette commande était rangée dans la fiche « utilisateurs et groupes ».

### NAT et routage IP

- L'ancienne fiche l'appelait « vérifier le port forwarding » : il s'agit du routage IP, pas d'une redirection de port.

### NetworkManager (nmcli)

- Cette commande était dans la fiche « Résolution de problèmes spécifiques ».

### Diagnostic réseau : du câble au DNS

- L'ancienne fiche l'intitulait « Bandwidth » : ce sont des compteurs cumulés, pas un débit.

### Traceroute

- L'ancienne fiche utilisait `traceroute 8.8.8.8 probe 3` et `show processes | include traceroute` : ce sont des commandes Cisco IOS, qui iront dans le domaine Réseau & Cisco.

### Résoudre les problèmes d'adressage

- L'ancienne fiche utilisait `sudo cat > fichier`, qui échoue sans être root (la redirection est faite par le shell de l'utilisateur, pas par sudo) ; et `gateway4`, déprécié dans Netplan, remplacé par `routes: - to: default`.

### Diagnostic avancé

- Cette commande apparaissait deux fois dans l'ancienne fiche.
- L'ancienne fiche utilisait `systemd-resolve --status`, ancien nom retiré des versions récentes.
- Ajout de `mkdir -p ~/backup_network` : sans ce dossier, les copies échouaient en silence.

### Modifier un fichier sans éditeur (sed, ed)

- Sur la page actuelle, ce bloc était tronqué à l'affichage : le navigateur prenait `<<EOF` pour une balise HTML.

### Sécuriser un serveur

- L'ancienne fiche écrivait `sudo ssh-keygen`, qui crée la clé de root et non la vôtre.

### Joindre un domaine Active Directory

- L'ancienne fiche écrivait `realm leave --remove=/home/[username]` : `--remove` ne prend pas de chemin, il demande un compte autorisé (`--user`).

### Serveur FTP avec vsftpd

- L'ancienne fiche s'intitulait « Serveur SFTP » : vsftpd sert le FTP (et le FTPS chiffré). Le SFTP, lui, passe par SSH (OpenSSH), sans vsftpd.

### GLPI : donner les droits super-admin

- L'ancienne fiche écrivait le mot de passe dans la commande (`-p'VotreMotDePasse'`) : il restait visible dans l'historique et la liste des processus. `-p` seul le demande.

### GLPI : agent d'inventaire Windows

- L'ancienne fiche affichait ces commandes avec `echo` depuis Linux : il faut les lancer sur le poste Windows.
- L'ancienne fiche écrivait ce fichier avec `cat > "C:\Program Files\…"`, une commande Linux sur un chemin Windows : à éditer directement sur le poste.

### GLPI : reconfigurer ou réinstaller

- L'ancienne fiche présentait cette commande comme « réinstallation sans perte de données » : avec `--force`, les données existantes sont remplacées.

## Windows & PowerShell

### Routes et routage IP

- L'ancienne fiche écrivait « route add -p (IP addres de destination) MASK (ex:255.255.255.0) (IP local…) » : les valeurs sont maintenant des exemples à remplacer.

### NAT sous Windows

- L'ancienne fiche contenait une ligne corrompue, « get-NetNatStaticMappingetFirewallRule … » : deux commandes collées. Elles sont séparées ici.

### Diagnostic réseau en PowerShell

- L'ancienne fiche disait « nécessite Npcap (choco install npcap) » : ces commandes utilisent le capteur intégré à Windows, Npcap n'est pas nécessaire.

### Pare-feu Windows

- Sur un Windows en français, le nom affiché du groupe est « Partage de fichiers et d'imprimantes ».

### Nom, services et redémarrage

- `-Delay` ne s'utilise qu'avec `-Wait` (attente du retour d'une machine distante) : pour différer un redémarrage local, `shutdown /r /t 30`.

### Disques, partitions et quotas

- Ce quota s'applique au dossier entier, pas « par utilisateur » : pour une limite par utilisateur, utiliser un modèle de quota automatique sur le dossier parent.

### Surveillance et tâches planifiées

- `Get-EventLog` n'existe que dans Windows PowerShell 5.1 ; dans PowerShell 7, utiliser `Get-WinEvent -LogName System -MaxEvents 50`.

### Structure AD : unités d'organisation

- Le diagramme nomme les groupes locaux `DL_FS_…` (underscore), alors que le script de création les nomme `LD-FS-…` (tiret) : choisir une seule convention.

### Utilisateurs et groupes AD

- L'ancienne fiche écrivait le mot de passe en clair (`ConvertTo-SecureString "[MDP]" -AsPlainText -Force`) ; `Read-Host -AsSecureString` le demande sans l'afficher ni l'enregistrer.

### Joindre un poste au domaine

- `Add-Computer -NewName "PC_Admin"` fait les deux en une commande.

### Serveur DHCP Windows

- Le nom se termine par afci.local alors que le domaine du lab est afci.lab : utiliser le nom complet réel du serveur.

### Maintenance et migration DHCP

- `Import-DhcpServer` exige aussi `-BackupPath` (dossier de sauvegarde de la configuration existante).

### Zones et enregistrements DNS

- Une zone stockée dans un fichier (`-ZoneFile`) n'accepte pas `-DynamicUpdate Secure`, réservé aux zones intégrées à l'AD : écrire `-ReplicationScope "Domain"` à la place de `-ZoneFile …`, ou garder le fichier avec `-DynamicUpdate NonsecureAndSecure`.

### Maintenance DNS : nettoyage, redirecteurs, sauvegarde

- L'ancienne fiche l'intitulait « Configurer le transfert de zone » : c'est un redirecteur. Le transfert de zone (copie vers un DNS secondaire) se règle avec `Set-DnsServerPrimaryZone -SecureSecondaries`.
- Le fichier est écrit dans %windir%\System32\dns : `-FileName` attend un simple nom de fichier, sans chemin.
- Cette commande n'existe pas dans le module DnsServer : une zone se recharge en recréant la zone avec `Add-DnsServerPrimaryZone -ZoneFile` (fichier placé dans System32\dns).

### Sécuriser DHCP et DNS

- Cette commande n'existe pas dans le module DnsServer : signer une zone se fait avec `Invoke-DnsServerZoneSign -ZoneName "corp.example.com" -SignWithDefault`.

### Créer, lier et régler une GPO

- DisableTaskMgr est un réglage utilisateur : il se place sous HKCU (`HKCU\Software\Microsoft\Windows\CurrentVersion\Policies\System`). Sous HKLM, il n'a pas d'effet.

### Windows LAPS : mots de passe administrateur local

- Sur Windows Server 2019 et suivants à jour (avril 2023), le module LAPS est intégré : cette étape peut ne rien trouver, ce qui est normal.
- Pour LAPS, BackupDirectory = 1 sauvegarde dans Entra ID (Azure AD) et 2 dans l'Active Directory : pour un domaine local, mettre `-Value 2`.

### Serveur de fichiers : dossiers, NTFS et SMB

- Deux groupes s'appellent ici `DL-FS-…` alors qu'ils sont créés sous le nom `LD-FS-…` : icacls échoue sur des groupes inexistants. Écrire `AFCI\LD-FS-Commun-RW` et `AFCI\LD-FS-Commun-R`.

### Monter un partage NFS sous Windows

- Le client NFS de Windows ne connaît pas `-o user=…,password=…` : la syntaxe est `mount -u:mon_user -p:* 192.168.100.10:/mnt/tank/vmbackups Z:` (`*` demande le mot de passe).

### Activer le Bureau à distance

- L'ancienne page doublait les barres obliques inverses du chemin (`HKLM:\\System\\…`), un reste d'échappement : le chemin correct n'en a qu'une.
- Sur un Windows en français : `-DisplayGroup "Bureau à distance"`.
- Sur un Windows en français : `-Group "Utilisateurs du Bureau à distance"`.

### Installer RRAS (routage)

- `Add-NetNatStaticMapping` vise un NAT WinNAT créé par `New-NetNat -Name "CorpNAT"`, pas le NAT de RRAS.

### Script : serveur routeur RRAS

- Malgré son titre « RRAS avec NAT », le script ne configure pas de NAT : pour cela, ajouter l'interface WAN au NAT de RRAS (console Routage et accès distant, ou `netsh routing ip nat add interface "Ethernet" full`).

### Script : déploiement Windows LAPS complet

- BackupDirectory = 1 envoie les mots de passe vers Entra ID (Azure AD) : pour l'Active Directory, mettre 2. AdminAccountName ne sert qu'à gérer un compte personnalisé : pour le compte Administrateur intégré, ne pas le définir (sur un Windows en français, il s'appelle d'ailleurs « Administrateur »).

## Réseau & Cisco

### RIP sur Cisco

- L'ancienne fiche plaçait `no passive-interface` sous `int` : sur IOS, cette commande se tape dans `router rip` (`no passive-interface GigabitEthernet0/0`). Les deux formes sont montrées.

### Multicast sur Cisco (PIM, IGMP)

- L'ancienne fiche écrivait « configure terminal => ip multicast-routing » sur une ligne : ce sont deux commandes successives.

### Serveur DHCP sur Cisco

- L'ancienne fiche indiquait `show ip dhcp pool` pour « afficher les adresses attribuées » : cette commande montre l'état des pools (taille, utilisation) ; la liste des baux, c'est `show ip dhcp binding`.
- L'ancienne fiche la présentait comme « bindings statiques » du serveur DHCP : elle concerne la sécurité de couche 2 (DHCP Snooping).

### Commandes Cisco de diagnostic

- L'ancienne fiche écrivait `inculde`.
- Ces deux commandes étaient dans la fiche Linux « Traceroute » : ce sont des commandes Cisco IOS.

### Tunnel GRE avec RIP sur Cisco

- L'ancienne fiche écrivait `ip rip advertise <Network>` : la valeur attendue est un intervalle en secondes, pas un réseau.

### pfSense en ligne de commande

- L'ancienne fiche écrivait `pftcl -d` : faute de frappe, la commande n'existe pas.

### Capturer avec tcpdump

- L'ancienne fiche écrivait `tcpdump -i any or <Interface> port 250(ou autres…)` : syntaxe invalide, et RIP utilise le port 520, pas 250.
- L'ancienne fiche écrivait `host NAT <IP_WINDOWS>` : « NAT » n'est pas un mot-clé de filtre.

### Ping depuis une adresse source

- L'ancienne fiche ne donnait que `-S` : sous Linux, l'adresse source se choisit avec `-I`.

### Configuration réseau Linux : mémo

- `gateway4: 192.168.1.1` est remplacé par `routes: - to: default via …` : gateway4 est déprécié dans Netplan.

### SNMP sous Linux (agent snmpd)

- L'ancienne fiche utilisait `sudo cat > fichier`, qui échoue sans être root : remplacé par `sudo tee`.
- L'ancienne fiche testait avec `telnet 192.168.30.6 161` : telnet n'essaie que le TCP, alors que SNMP utilise l'UDP. Le test le plus fiable reste `snmpwalk`.

## Services & données

### Héberger un site (VirtualHost)

- L'ancienne fiche ne précisait pas où enregistrer ce bloc : /etc/apache2/sites-available/monsite.conf.

### Sécuriser Apache (ModSecurity, HTTPS)

- L'ancienne fiche activait le module sans l'installer : `a2enmod security2` échoue tant que ce paquet est absent.
- L'ancienne fiche utilisait monsite.local : Let's Encrypt ne délivre pas de certificat pour un domaine .local. Il faut un vrai nom de domaine qui pointe vers ce serveur, port 80 ouvert.

### PostgreSQL avancé

- Dans pg_stat_all_tables, la colonne s'appelle `relname` et non `tablename` : écrire `SELECT schemaname, relname, n_dead_tup …`.

### MySQL / MariaDB avancé

- mysqlpump est retiré de MySQL 8.4 : utiliser mysqldump ou MySQL Shell (`util.dumpInstance`).
- Renommée `SHOW BINARY LOG STATUS` dans MySQL 8.4.
- Renommée `SHOW REPLICA STATUS` dans MySQL 8.0.22 et suivantes.
- Renommée `CHANGE REPLICATION SOURCE TO` dans MySQL 8.0.23 et suivantes.

### Archiver et restaurer avec tar

- L'ancienne fiche l'appelait « sauvegarde incrémentielle » : c'est une archive complète. L'incrémentiel avec tar passe par `--listed-incremental`, ou par `-N` (voir la fiche Stratégies).

### Synchroniser avec rsync

- L'ancienne fiche l'appelait « synchronisation bidirectionnelle » : rsync copie dans un seul sens. Pour du bidirectionnel, il faut un outil comme unison.

## DevOps & cloud

### Installer KVM / QEMU

- L'ancienne fiche utilisait kvm-ok sans indiquer son paquet.

### VMware ESXi en SSH

- L'ancienne fiche écrivait la destination « /Volumes-Reprtoire_Destionation_Machine-ESXI » : les datastores sont sous /vmfs/volumes/<nom>/.

### Docker

- L'ancienne fiche mettait des commentaires (`# Nom du projet…`) après les `\` de fin de ligne : le shell arrête alors la commande au premier commentaire. Les explications sont passées sous le bloc.

### Docker Compose

- `docker-compose` (version 1) n'est plus maintenu : avec Docker récent, écrire `docker compose` (sans tiret). Les options sont les mêmes.

### Azure CLI

- L'alias d'image `UbuntuLTS` a été retiré d'Azure CLI : utiliser par exemple `--image Ubuntu2404`.

## Supervision & sécurité

### Prometheus et Grafana

- La version 2.30.3 date de 2021 : prendre la dernière version sur la page de téléchargement de prometheus.io et adapter le nom du fichier.

### Durcissement (hardening)

- Ce module n'existe pas dans la PowerShell Gallery (vérifié le 2 décembre 2026 : 0 version publiée) : la commande échoue. Outils réels : CIS-CAT Lite (audit CIS) et le Microsoft Security Compliance Toolkit (baselines et LGPO).
- Bastille Linux n'est plus maintenu depuis longtemps et a quitté les dépôts des distributions récentes : préférer Lynis et les guides CIS ou ANSSI.

## Périphériques

### Imprimantes sous Windows (PowerShell)

- Ancienne syntaxe, encore acceptée ; la forme actuelle est `pnputil /add-driver C:\Drivers\HP\*.inf /install`.

### USB, écrans et son sous Windows

- L'ancienne fiche disait DisplaySwitch.exe fourni par le Windows SDK : il est intégré à Windows (C:\Windows\System32, vérifié).

### USB, écrans et son sous Linux

- L'ancienne fiche écrivait « Démontrer ».

### Scripts : surveillance USB, déploiement d'imprimantes

- Dans l'ancienne fiche, ce script était entouré de `<# … #>` : c'est un commentaire PowerShell, il ne s'exécutait donc pas.

## Logiciels du labo et références

### EVE-NG (émulation réseau)

- `apt-key` est obsolète et le dépôt « xenial » vise Ubuntu 16.04 : les versions actuelles d'EVE-NG s'installent sur Ubuntu 20.04 ou 22.04 avec le script d'installation de leur documentation.

### Apache Guacamole (accès distant web)

- Avec Compose, le conteneur ne s'appelle pas forcément « mysql » (souvent <dossier>-mysql-1) : vérifier avec `docker ps`, ou écrire `docker compose exec -T mysql …`.

### Neko (navigateur partagé)

- Sans la plage UDP 52000-52100 ni `--shm-size`, le flux vidéo ne passe pas et Chromium plante souvent : reprendre ces options de la version Firefox.

### Grafana

- Version 10.0.0 de 2023 : prendre la dernière sur grafana.com/grafana/download.

### Prometheus et Node Exporter

- Prendre la dernière version sur prometheus.io/download.

### Zabbix avec Docker

- Exemple incomplet : il manque `MYSQL_DATABASE: zabbix` côté base et `ZBX_SERVER_HOST: zabbix-server` côté web. Partir du dépôt officiel zabbix-docker pour une installation qui démarre.

### 3CX (téléphonie IP)

- Paquet prévu pour Debian 10 : les versions actuelles de 3CX s'installent sur Debian 12 avec la procédure de leur site.

### Wazuh (SIEM et HIDS)

- Version 4.5 : prendre l'URL de la version actuelle dans la documentation Wazuh.
- `apt-key` est obsolète : enregistrer la clé dans /usr/share/keyrings et la référencer avec `signed-by`.
- L'agent doit connaître son serveur : `WAZUH_MANAGER="ip_du_serveur" apt install wazuh-agent`.

### Installer GLPI

- Le paquet glpi a quitté les dépôts Debian récents : passer par l'archive officielle (installation manuelle ci-dessous).
- Avec MySQL 8 et MariaDB récents, GRANT ne crée plus le compte : d'abord `CREATE USER 'glpi'@'localhost' IDENTIFIED BY 'motdepasse';`.
- Prendre la dernière version 10.x sur la page des releases de GLPI.
- FusionInventory n'est plus maintenu : GLPI 10 intègre l'inventaire natif avec l'agent GLPI Agent.

## Lignes classées « risque élevé » (33)

L'ancienne page n'avait que deux niveaux (faible, moyen) :

- IA & LLM · AIChat : sessions, rôles, agents, RAG : `aichat -e "liste les 5 plus gros fichiers de /var"`
- Linux · NAT et routage IP : `iptables -t nat -F POSTROUTING`
- Linux · Diagnostic du pare-feu local : Désactiver temporairement le pare-feu (test)
- Linux · Réinitialiser complètement le réseau : `sudo rm -rf /var/lib/NetworkManager/*`
- Linux · Surveiller le système : `kill -9 PID`
- Linux · Permissions des fichiers : `sudo chmod u+s /chemin/du/fichier`
- Linux · Sécuriser un serveur : `sudo ufw enable`
- Linux · GLPI : reconfigurer ou réinstaller : Réinstaller le schéma de la base
- Réseau & Cisco · RIP sur Cisco : `clear ip route *`
- Réseau & Cisco · SNMP sur Cisco : Activer SNMP v2c
- Réseau & Cisco · pfSense en ligne de commande : `pfctl -d && pfctl -e`
- Réseau & Cisco · Règles de pare-feu Linux (iptables, nftables) : Désactivation temporaire (test)
- Réseau & Cisco · SNMP sous Linux (agent snmpd) : 2. Configuration minimale (labo)
- Services & données · Stratégie : rotation, intégrité, différentiel : Rotation : supprimer les sauvegardes de plus de 30 jours
- DevOps & cloud · VMware ESXi en SSH : `reboot`
- DevOps & cloud · VMware ESXi en SSH : `poweroff`
- DevOps & cloud · AWS CLI : `aws iam attach-user-policy --user-name new-user --policy-arn arn:aws:iam::aws:policy/AdministratorAccess`
- DevOps & cloud · Terraform : `terraform apply -auto-approve`
- DevOps & cloud · Terraform : `terraform destroy -target=aws_instance.web`
- DevOps & cloud · API et webhooks : Webhook de déploiement avec Flask (Python)
- Périphériques · Périphérique non reconnu : `echo 0 | sudo tee /sys/bus/usb/devices/usb1/authorized`
- Périphériques · Périphérique non reconnu : `pnputil.exe /delete-driver oem0.inf /uninstall`
- Windows & PowerShell · NAT sous Windows : 2. Créer le NAT (modèle)
- Windows & PowerShell · Pare-feu Windows : `Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False`
- Windows & PowerShell · Pare-feu Windows : `Get-NetFirewallRule -Profile Private | Remove-NetFirewallRule`
- Windows & PowerShell · Disques, partitions et quotas : `Format-Volume -DriveLetter D -FileSystem NTFS -NewFileSystemLabel "Données" -Confirm:$false`
- Windows & PowerShell · Créer une forêt Active Directory : 2. Promouvoir en contrôleur de domaine (modèle)
- Windows & PowerShell · Contrôleur de domaine répliqué : Promouvoir le serveur
- Windows & PowerShell · Windows LAPS : mots de passe administrateur local : `Update-LapsADSchema`
- Windows & PowerShell · Installer RRAS (routage) : Redirection de port (NAT statique)
- Windows & PowerShell · Script : serveur routeur RRAS : Configuration complète (exemple RT1)
- Windows & PowerShell · Script : promotion en contrôleur de domaine répliqué : Promouvoir SRV-03
- Windows & PowerShell · Script : déploiement Windows LAPS complet : Déploiement Windows LAPS (domaine afci.lab)

## Liens signalés (test du 2 décembre 2026)

- https://www.commandlinefu.com/ : ne répond plus (test du 2 décembre 2026)
- https://help.ubuntu.com/ : indisponible lors du test (erreur 503, 2 décembre 2026)
- https://social.technet.microsoft.com/ : fermé : renvoie vers l'accueil de Microsoft Learn (test du 2 décembre 2026)
- https://gallery.technet.microsoft.com/ : fermé : renvoie vers l'accueil de Microsoft Learn (test du 2 décembre 2026)
- https://www.packettracernetwork.com/ : ne répond plus (test du 2 décembre 2026) ; l'ancienne fiche le présentait à tort comme « PacketLife Cheat Sheets », qui est packetlife.net (lui non plus ne répondait pas lors du test)
- https://www.securityfocus.com/ : ne répond plus : le site a fermé
- https://forums.centos.org/ : fermé : renvoie vers le forum de Fedora (CentOS Linux est en fin de vie)
- https://www.2daygeek.com/ : serveur indisponible lors du test (erreur 521, 2 décembre 2026)
