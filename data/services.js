/* Domaine Services & données : Apache, bases de données, sauvegarde et restauration. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

/* ======================= SERVEUR WEB APACHE ======================= */
{ id: 'sv-apache-install', d: 'services', g: 'Serveur web Apache', t: 'Installer Apache', type: 'procedure', r: 'moyen', du: '2 min', src: '1. Installation de base', plateforme: 'Debian / Ubuntu',
  comprendre: "Apache est le serveur web historique de Linux. Sur Debian, le paquet s'appelle `apache2` et sert par défaut le dossier /var/www/html.",
  l: [
    { c: `sudo apt update && sudo apt upgrade -y`, q: "1. Met le système à jour.", o: [['-y', 'répond oui à toutes les questions']] },
    { c: `sudo apt install apache2 -y`, q: "2. Installe Apache." },
    { c: `sudo systemctl enable --now apache2`, q: "3. Le lance tout de suite et à chaque démarrage.", o: [['--now', 'enable + start en une commande']] },
    { c: `sudo systemctl status apache2`, q: "4. Vérifie qu'il tourne." }
  ],
  quand: "Installation d'un serveur web Apache.",
  attention: "Mettre à jour le système avant l'installation.",
  verifier: "`curl -I http://localhost` répond 200 ; la page par défaut s'affiche dans un navigateur.",
  scenario: "Mise en place d'un nouveau serveur web.",
  voir: ['sv-apache-vhost', 'sv-apache-securite'] },

{ id: 'sv-apache-vhost', d: 'services', g: 'Serveur web Apache', t: 'Héberger un site (VirtualHost)', type: 'procedure', r: 'moyen', du: '3 min', src: '2. Structure des fichiers · 3. Configuration VirtualHost',
  comprendre: "Un VirtualHost permet d'héberger plusieurs sites sur un même serveur : Apache choisit le site selon le nom demandé par le navigateur (`ServerName`). Chaque site a son dossier et son fichier de configuration dans /etc/apache2/sites-available.",
  l: [
    { c: `sudo mkdir -p /var/www/[[monsite]]/html`, q: "1. Crée le dossier du site." },
    { c: `sudo chown -R www-data:www-data /var/www/[[monsite]]`, q: "Le donne à l'utilisateur d'Apache (www-data).", o: [['-R', 'récursif']] },
    { c: `sudo chmod -R 755 /var/www/[[monsite]]`, q: "Lecture pour tous, écriture pour le propriétaire seulement." },
    { c: `sudo nano /etc/apache2/sites-available/[[monsite]].conf`, q: "2. Crée la configuration du site." },
    { b: "Contenu de monsite.conf", code:
`<VirtualHost *:80>
    ServerName monsite.local
    ServerAlias www.monsite.local
    DocumentRoot /var/www/monsite/html
    ErrorLog \${APACHE_LOG_DIR}/error.log
    CustomLog \${APACHE_LOG_DIR}/access.log combined

    <Directory /var/www/monsite/html>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>
</VirtualHost>`,
      q: "`ServerName` : nom du site ; `DocumentRoot` : son dossier ; `-Indexes` : n'affiche pas la liste des fichiers d'un dossier sans page d'accueil ; `AllowOverride All` : autorise les fichiers .htaccess.",
      fix: "L'ancienne fiche ne précisait pas où enregistrer ce bloc : /etc/apache2/sites-available/monsite.conf." },
    { c: `sudo apache2ctl configtest`, q: "3. Vérifie la syntaxe : doit répondre « Syntax OK »." },
    { c: `sudo a2ensite [[monsite]].conf`, q: "4. Active le site (lien dans sites-enabled)." },
    { c: `sudo systemctl reload apache2`, q: "Recharge la configuration sans couper les connexions en cours." }
  ],
  quand: "Configuration d'hôtes virtuels Apache, plusieurs sites sur un serveur.",
  attention: "Vérifier la syntaxe avant activation ; les permissions du dossier comptent pour la sécurité.",
  verifier: "`curl -H \"Host: monsite.local\" http://localhost` renvoie la page du site.",
  scenario: "Hébergement de plusieurs sites sur un serveur.",
  plus: [['Sécurité', "`Options -Indexes` cache l'arborescence."]],
  voir: ['sv-apache-php', 'sv-apache-securite'] },

{ id: 'sv-apache-php', d: 'services', g: 'Serveur web Apache', t: 'Ajouter PHP à Apache', type: 'procedure', r: 'moyen', du: '2 min', src: '4. Configuration PHP',
  l: [
    { c: `sudo apt install php libapache2-mod-php php-mysql -y`, q: "Installe PHP, son module Apache et le pilote MySQL." },
    { c: `sudo systemctl restart apache2`, q: "Charge le module." },
    { c: `echo "<?php phpinfo(); ?>" | sudo tee /var/www/[[monsite]]/html/info.php`, q: "Crée une page de test qui affiche toute la configuration PHP." },
    { c: `sudo rm /var/www/[[monsite]]/html/info.php`, q: "La supprimer après le test." }
  ],
  quand: "Ajout du support PHP à Apache.",
  attention: "Retirer phpinfo() en production : la page révèle versions, chemins et modules.",
  verifier: "http://monsite.local/info.php affiche le tableau de configuration PHP.",
  scenario: "Mise en place d'une application PHP.",
  voir: ['sv-apache-vhost'] },

{ id: 'sv-apache-securite', d: 'services', g: 'Serveur web Apache', t: 'Sécuriser Apache (ModSecurity, HTTPS)', type: 'procedure', r: 'moyen', du: '5 min', src: '5. Sécurisation',
  comprendre: "ModSecurity est un pare-feu applicatif (WAF) qui filtre les requêtes malveillantes. Let's Encrypt fournit des certificats HTTPS gratuits, renouvelés automatiquement par certbot.",
  l: [
    { c: `sudo apt install libapache2-mod-security2 -y`, q: "Installe ModSecurity.", fix: "L'ancienne fiche activait le module sans l'installer : `a2enmod security2` échoue tant que ce paquet est absent." },
    { c: `sudo a2enmod security2`, q: "Active le module." },
    { c: `sudo systemctl restart apache2`, q: "Le charge." },
    { c: `sudo apt install certbot python3-certbot-apache -y`, q: "Installe certbot et son extension Apache." },
    { c: `sudo certbot --apache -d [[monsite.fr]] -d [[www.monsite.fr]]`, q: "Obtient le certificat et configure HTTPS dans Apache.", o: [['-d', 'domaine à couvrir']],
      fix: "L'ancienne fiche utilisait monsite.local : Let's Encrypt ne délivre pas de certificat pour un domaine .local. Il faut un vrai nom de domaine qui pointe vers ce serveur, port 80 ouvert." },
    { c: `sudo certbot renew --dry-run`, q: "Simule le renouvellement : prouve que l'automatisation fonctionnera.", o: [['--dry-run', 'test sans rien changer']] }
  ],
  quand: "Renforcement de la sécurité d'Apache.",
  attention: "Let's Encrypt exige un nom de domaine public valide. Pour un lab en .local, utiliser un certificat auto-signé.",
  verifier: "https:// fonctionne avec un cadenas ; `certbot renew --dry-run` réussit.",
  scenario: "Sécurisation d'un site web avec HTTPS.",
  plus: [['Automatisation', 'Renouvellement automatique des certificats.']],
  voir: ['sv-apache-vhost'] },

/* ======================= BASES DE DONNÉES ======================= */
{ id: 'sv-postgresql', d: 'services', g: 'Bases de données', t: 'PostgreSQL avancé', type: 'commande', r: 'moyen', du: '5 min', src: '1. PostgreSQL Avancé', plateforme: 'PostgreSQL',
  comprendre: "PostgreSQL garde les anciennes versions des lignes modifiées (« tuples morts ») : VACUUM les nettoie, ANALYZE met à jour les statistiques qui guident le choix des index. Les requêtes SQL se tapent dans `psql`.",
  l: [
    { c: `VACUUM (VERBOSE, ANALYZE) [[table_name]];`, q: "Nettoie la table et met ses statistiques à jour.", r: 'moyen' },
    { c: `REINDEX DATABASE [[database_name]];`, q: "Reconstruit tous les index de la base.", r: 'moyen', w: "Verrouille les tables pendant l'opération : hors des heures de production." },
    { c: `ANALYZE [[table_name]];`, q: "Met seulement les statistiques à jour." },
    { c: `SELECT * FROM pg_stat_activity WHERE state = 'active';`, q: "Requêtes en cours d'exécution." },
    { c: `SELECT schemaname, tablename, n_dead_tup FROM pg_stat_all_tables ORDER BY n_dead_tup DESC;`, q: "Tables qui ont le plus de lignes mortes : candidates au VACUUM.",
      fix: "Dans pg_stat_all_tables, la colonne s'appelle `relname` et non `tablename` : écrire `SELECT schemaname, relname, n_dead_tup …`." },
    { c: `pg_basebackup -D /backup/primary -h [[primary-host]] -U replicator -P -v`, q: "Copie physique complète d'un serveur (base d'une réplication).", o: [['-D', 'dossier de destination'], ['-P', 'progression'], ['-v', 'détaillé']] },
    { c: `pg_dump -Fc [[database_name]] > backup.dump`, q: "Sauvegarde logique au format compressé, restaurable table par table avec pg_restore.", o: [['-Fc', 'format custom']] },
    { c: `SELECT * FROM pg_replication_slots;`, q: "Slots de réplication." },
    { c: `SELECT client_addr, state, sync_state FROM pg_stat_replication;`, q: "Réplicas connectés et leur état." },
    { b: "Table partitionnée par date", code:
`CREATE TABLE measurement (
    city_id int not null,
    logdate date not null,
    peaktemp int
) PARTITION BY RANGE (logdate);`, q: "Les données seront réparties en partitions par plage de dates (à créer ensuite avec `CREATE TABLE … PARTITION OF`)." }
  ],
  quand: "Administration avancée de PostgreSQL.",
  attention: "VACUUM et REINDEX pèsent sur les performances.",
  scenario: "Optimisation d'une base PostgreSQL en production.",
  plus: [['Optimisation', 'Maintenance régulière nécessaire.']],
  voir: ['sv-sauvegarde-bdd'] },

{ id: 'sv-mysql', d: 'services', g: 'Bases de données', t: 'MySQL / MariaDB avancé', type: 'commande', r: 'moyen', du: '5 min', src: '2. MySQL/MariaDB Avancé', plateforme: 'MySQL / MariaDB',
  l: [
    { c: `SHOW ENGINE INNODB STATUS;`, q: "État interne d'InnoDB : verrous, transactions, interblocages récents." },
    { c: `SHOW PROCESSLIST;`, q: "Connexions et requêtes en cours." },
    { c: `EXPLAIN ANALYZE SELECT * FROM [[large_table]] WHERE [[condition]];`, q: "Exécute la requête et montre le plan réellement suivi, avec les temps." },
    { c: `mysqldump --single-transaction --routines --triggers [[database_name]] > backup.sql`, q: "Sauvegarde cohérente sans bloquer les tables InnoDB, avec procédures et déclencheurs." },
    { c: `mysqlpump --users --routines --events > full_backup.sql`, q: "Sauvegarde parallèle avec comptes et événements.",
      fix: "mysqlpump est retiré de MySQL 8.4 : utiliser mysqldump ou MySQL Shell (`util.dumpInstance`)." },
    { c: `SHOW MASTER STATUS;`, q: "Source de réplication : fichier binlog et position.", fix: "Renommée `SHOW BINARY LOG STATUS` dans MySQL 8.4." },
    { c: `SHOW SLAVE STATUS\\G`, q: "Réplica : état de la réplication, affiché verticalement (`\\G`).", fix: "Renommée `SHOW REPLICA STATUS` dans MySQL 8.0.22 et suivantes." },
    { c: `CHANGE MASTER TO MASTER_HOST='master', MASTER_USER='repl', MASTER_PASSWORD='password';`, q: "Indique au réplica quelle source suivre.", r: 'moyen',
      w: "Le mot de passe apparaît en clair dans l'historique du client.", fix: "Renommée `CHANGE REPLICATION SOURCE TO` dans MySQL 8.0.23 et suivantes." },
    { c: `SELECT * FROM performance_schema.events_statements_summary_by_digest ORDER BY sum_timer_wait DESC LIMIT 10;`, q: "Les 10 types de requêtes qui ont coûté le plus de temps au total." }
  ],
  quand: "Administration avancée de MySQL ou MariaDB.",
  attention: "Configurer la réplication avec soin.",
  scenario: "Configuration de la réplication MySQL.",
  plus: [['Monitoring', 'Performance Schema pour une analyse détaillée.']],
  voir: ['sv-sauvegarde-bdd', 'lx-glpi-mysql'] },

{ id: 'sv-mongodb', d: 'services', g: 'Bases de données', t: 'MongoDB', type: 'commande', r: 'moyen', du: '3 min', src: '3. MongoDB', plateforme: 'MongoDB (mongosh)',
  comprendre: "MongoDB stocke des documents JSON dans des collections, sans schéma fixe. Les commandes `db.…` se tapent dans le shell `mongosh` ; mongodump et mongorestore se lancent depuis le système.",
  l: [
    { c: `use mydb`, q: "Sélectionne la base." },
    { c: `db.collection.find({status: "active"}).sort({created_at: -1}).limit(10)`, q: "Les 10 documents actifs les plus récents." },
    { c: `db.collection.createIndex({username: 1}, {unique: true})`, q: "Index unique sur username : accélère les recherches et interdit les doublons." },
    { b: "Agrégation : total par client", code:
`db.orders.aggregate([
    {$match: {status: "completed"}},
    {$group: {_id: "$customer_id", total: {$sum: "$amount"}}},
    {$sort: {total: -1}}
])`, q: "Filtre les commandes terminées, additionne les montants par client, trie du plus gros au plus petit." },
    { c: `mongodump --uri="mongodb://localhost:27017/mydb" --out=/backup/`, q: "Sauvegarde la base." },
    { c: `mongorestore --uri="mongodb://localhost:27017/mydb" /backup/mydb/`, q: "La restaure.", r: 'moyen' },
    { c: `db.collection.explain().find({query: "condition"})`, q: "Plan d'exécution : la requête utilise-t-elle un index ?" },
    { c: `db.currentOp({"secs_running": {"$gte": 60}})`, q: "Opérations qui tournent depuis plus de 60 secondes." }
  ],
  quand: "Administration de bases MongoDB.",
  attention: "L'indexation est cruciale pour les performances.",
  scenario: "Gestion d'une base de données NoSQL.",
  plus: [['Flexibilité', 'Schéma dynamique et agrégations puissantes.']] },

/* ======================= SAUVEGARDE ======================= */
{ id: 'sv-sauvegarde-bdd', d: 'services', g: 'Sauvegarde', t: 'Sauvegarder les bases de données', type: 'commande', r: 'faible', du: 'variable', src: '1. Bases de données',
  l: [
    { c: `mysqldump -u root -p --all-databases > backup_complet_$(date +%Y%m%d).sql`, q: "Toutes les bases MySQL, fichier daté." },
    { c: `mysqldump -u root -p [[ma_base_de_donnees]] > backup_ma_base_$(date +%Y%m%d).sql`, q: "Une seule base." },
    { c: `mysqldump -u root -p --all-databases | gzip > backup_$(date +%Y%m%d).sql.gz`, q: "Compressée à la volée : le fichier non compressé n'est jamais écrit." },
    { c: `mysqldump -u root -p --all-databases > backup_$(date +"%Y%m%d_%H%M%S").sql`, q: "Horodatée à la seconde, pour plusieurs sauvegardes par jour." },
    { c: `sudo pg_dumpall -U postgres > postgres_backup_$(date +%Y%m%d).sql`, q: "Tout le serveur PostgreSQL (bases, rôles)." },
    { c: `pg_dump -U postgres [[ma_base]] > postgres_ma_base_$(date +%Y%m%d).sql`, q: "Une base PostgreSQL." }
  ],
  quand: "Sauvegarde des bases de données critiques.",
  attention: "Les sauvegardes complètes peuvent être volumineuses.",
  verifier: "Restaurer régulièrement une sauvegarde sur une machine de test.",
  scenario: "Sauvegarde avant une mise à jour majeure de base de données.",
  voir: ['sv-sauvegarde-auto', 'lx-sauvegarde'] },

{ id: 'sv-tar', d: 'services', g: 'Sauvegarde', t: 'Archiver et restaurer avec tar', type: 'commande', r: 'faible', du: 'variable', src: '2. Sauvegarde avec tar',
  comprendre: "tar regroupe une arborescence dans une seule archive en gardant droits et dates ; `-z` la compresse avec gzip. Mêmes lettres pour tout : c = créer, t = lister, x = extraire.",
  l: [
    { c: `sudo tar -czvf backup-$(date +%F).tar.gz [[/dossier/a/sauvegarder]]`, q: "Archive compressée datée.", o: [['-c', 'créer'], ['-z', 'gzip'], ['-v', 'liste les fichiers'], ['-f', "nom de l'archive"]] },
    { c: `tar -czvf backup-$(date +%F).tar.gz --exclude='*.tmp' --exclude='cache/*' [[/dossier]]`, q: "Sans les fichiers temporaires ni le cache." },
    { c: `tar -czvf backup-$(date +%Y%m%d).tar.gz [[/dossier/important]]`, q: "Archive complète, nommée avec la date.",
      fix: "L'ancienne fiche l'appelait « sauvegarde incrémentielle » : c'est une archive complète. L'incrémentiel avec tar passe par `--listed-incremental`, ou par `-N` (voir la fiche Stratégies)." },
    { c: `tar -tzf [[backup-2023-12-01.tar.gz]]`, q: "Liste le contenu sans extraire.", o: [['-t', 'lister']] },
    { c: `tar -xzvf [[backup-2023-12-01.tar.gz]] -C [[/dossier/restauration]]`, q: "Extrait dans un dossier choisi.", r: 'moyen', o: [['-x', 'extraire'], ['-C', 'dossier de destination']],
      w: "Extraire ailleurs que dans le dossier d'origine pour ne rien écraser par erreur." }
  ],
  quand: "Sauvegarde d'arborescences de fichiers.",
  verifier: "`tar -tzf` liste bien les fichiers attendus.",
  scenario: "Sauvegarde de la configuration système.",
  plus: [['Avantages', 'Préservation des permissions, compression.']],
  voir: ['sv-rsync', 'sv-strategie'] },

{ id: 'sv-rsync', d: 'services', g: 'Sauvegarde', t: 'Synchroniser avec rsync', type: 'commande', r: 'moyen', du: 'rapide', src: '3. Sauvegarde incrémentielle avec rsync',
  comprendre: "rsync ne copie que ce qui a changé : idéal pour des sauvegardes fréquentes. Attention au « / » final : `/source/` copie le contenu du dossier, `/source` copie le dossier lui-même.",
  l: [
    { c: `sudo rsync -av --delete --link-dest=[[/previous/backup]] [[/source]] [[/destination]]/backup-$(date +%F)`, q: "Sauvegarde datée où les fichiers inchangés sont des liens durs vers la précédente : chaque sauvegarde paraît complète mais ne prend que la place des changements.", r: 'moyen',
      o: [['-a', 'archive : droits, dates, liens'], ['-v', 'détaillé'], ['--delete', "supprime de la destination ce qui n'existe plus à la source"]] },
    { c: `rsync -av [[/source/]] [[/destination]]/backup-$(date +%Y%m%d)/`, q: "Copie simple dans un dossier daté." },
    { c: `rsync -av --exclude='*.tmp' --exclude='cache/' [[/source/]] [[/destination/]]`, q: "Sans fichiers temporaires ni cache." },
    { c: `rsync -av -e ssh [[/dossier/local/]] [[utilisateur@serveur]]:[[/dossier/backup/]]`, q: "Vers un serveur distant, à travers SSH.", o: [['-e ssh', 'transport chiffré']] },
    { c: `rsync -av [[/source/]] [[/destination/]] --update`, q: "Copie sans écraser les fichiers plus récents côté destination.", o: [['--update', 'saute les fichiers plus récents à la destination']],
      fix: "L'ancienne fiche l'appelait « synchronisation bidirectionnelle » : rsync copie dans un seul sens. Pour du bidirectionnel, il faut un outil comme unison." }
  ],
  quand: "Sauvegardes fréquentes et efficaces.",
  attention: "`--delete` peut supprimer des données côté destination : tester d'abord avec `--dry-run`.",
  scenario: "Sauvegarde quotidienne des données utilisateurs.",
  plus: [['Avantages', 'Seuls les fichiers modifiés sont copiés.']],
  voir: ['sv-tar', 'lx-sauvegarde'] },

{ id: 'sv-sauvegarde-auto', d: 'services', g: 'Sauvegarde', t: 'Automatiser les sauvegardes (cron)', type: 'procedure', r: 'moyen', du: '5 min', src: '4. Automatisation des sauvegardes',
  comprendre: "cron lance des commandes à heure fixe. Une ligne de crontab : minute, heure, jour du mois, mois, jour de la semaine (0 = dimanche), puis la commande.",
  l: [
    { c: `(crontab -l 2>/dev/null; echo "0 2 * * * /chemin/vers/script_backup.sh") | crontab -`, q: "Ajoute une tâche quotidienne à 2 h sans effacer les autres." },
    { b: "Exemples de lignes crontab (crontab -e)", code:
`# Tous les jours à 2h du matin
0 2 * * * /root/scripts/backup_daily.sh

# Tous les dimanches à 3h
0 3 * * 0 /root/scripts/backup_weekly.sh

# Tous les 1er du mois à 4h
0 4 1 * * /root/scripts/backup_monthly.sh` },
    { b: "Script de sauvegarde automatique", code:
`#!/bin/bash
BACKUP_DIR="/backup/$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR
mysqldump -u root -p --all-databases > $BACKUP_DIR/mysql_backup.sql
tar -czf $BACKUP_DIR/config_backup.tar.gz /etc/`,
      w: "Lancé par cron, `mysqldump -p` attend un mot de passe que personne ne tape : la sauvegarde reste bloquée. Mettre les identifiants dans /root/.my.cnf (chmod 600) et retirer `-p`." }
  ],
  quand: "Mise en place de sauvegardes automatisées.",
  attention: "Stocker les mots de passe de façon sécurisée (fichier .my.cnf protégé, jamais dans le script).",
  verifier: "Le lendemain, le dossier /backup/<date> contient des fichiers non vides ; `grep CRON /var/log/syslog` ou `journalctl -u cron` montre l'exécution.",
  scenario: "Mise en place d'une stratégie de sauvegarde automatique.",
  voir: ['sv-strategie', 'sv-sauvegarde-bdd'] },

{ id: 'sv-strategie', d: 'services', g: 'Sauvegarde', t: 'Stratégie : rotation, intégrité, différentiel', type: 'commande', r: 'moyen', du: 'planification', src: '5. Stratégies de sauvegarde',
  comprendre: "Règle 3-2-1 : 3 copies des données, sur 2 supports différents, dont 1 hors site. Une sauvegarde complète copie tout ; une différentielle copie ce qui a changé depuis la dernière complète ; une incrémentielle, ce qui a changé depuis la dernière sauvegarde quelle qu'elle soit.",
  l: [
    { b: "Rotation : supprimer les sauvegardes de plus de 30 jours", r: 'eleve', code:
`#!/bin/bash
BACKUP_DIR="/backup"
find $BACKUP_DIR -name "backup_*" -mtime +30 -delete`,
      q: "`-mtime +30` : modifiés il y a plus de 30 jours.", w: "`-delete` est irréversible : lancer d'abord la commande sans `-delete` pour voir la liste." },
    { c: `md5sum [[backup_file.tar.gz]] > [[backup_file.tar.gz]].md5`, q: "Calcule l'empreinte de l'archive au moment de la sauvegarde." },
    { c: `md5sum -c [[backup_file.tar.gz]].md5`, q: "Vérifie plus tard que l'archive n'a pas été altérée (OK / FAILED).", o: [['-c', 'compare avec le fichier d\'empreintes']] },
    { c: `tar -czf backup_full_$(date +%Y%m%d).tar.gz /data`, q: "Sauvegarde complète." },
    { c: `tar -czf backup_diff_$(date +%Y%m%d).tar.gz -N "[[2023-12-01]]" /data`, q: "Différentielle : seulement les fichiers modifiés après la date de la complète.", o: [['-N', 'plus récents que cette date']] }
  ],
  quand: "Planification d'une stratégie de sauvegarde robuste.",
  attention: "Tester régulièrement la restauration.",
  scenario: "Élaboration d'un plan de reprise d'activité.",
  plus: [['Bonne pratique', 'Règle 3-2-1 pour la résilience.']],
  voir: ['sv-tar', 'sv-sauvegarde-auto'] }

]);
