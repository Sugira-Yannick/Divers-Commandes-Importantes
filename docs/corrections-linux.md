# Corrections du domaine Linux

Relevées pendant la conversion des 31 cartes Linux de l'ancienne page en 39 fiches. Chaque correction est aussi signalée dans sa fiche, sous la mention « Corrigé ».

## Routage (lx-routage)

Carte d'origine : Routage sous Linux

- L'ancienne fiche écrivait « (IP address de destination)/(mask) via (IP local capable…) » : les valeurs sont maintenant des exemples à remplacer, en violet.
- L'ancienne fiche ajoutait la route avec `echo … | tee -a /etc/network/interfaces`, ce qui écrit une ligne invalide à la fin du fichier, et mêlait du français au code (« sur l'interface concerné »).

## Configurer une interface (lx-interface)

Carte d'origine : Configuration d'interface sous Linux

- L'ancienne fiche écrivait « ip link show, ip a » sur une seule ligne : ce sont deux commandes distinctes.
- Cette commande était rangée dans la fiche « utilisateurs et groupes ».

## NAT et routage IP (lx-nat)

Carte d'origine : NAT sous Linux

- L'ancienne fiche l'appelait « vérifier le port forwarding » : il s'agit du routage IP, pas d'une redirection de port.

## NetworkManager (nmcli) (lx-networkmanager)

Carte d'origine : Gestion NetworkManager

- Cette commande était dans la fiche « Résolution de problèmes spécifiques ».

## Diagnostic réseau : du câble au DNS (lx-diag-reseau)

Carte d'origine : Diagnostic Réseau Linux

- L'ancienne fiche l'intitulait « Bandwidth » : ce sont des compteurs cumulés, pas un débit.

## Traceroute (lx-traceroute)

Carte d'origine : Traceroute

- L'ancienne fiche utilisait `traceroute 8.8.8.8 probe 3` et `show processes | include traceroute` : ce sont des commandes Cisco IOS, qui iront dans le domaine Réseau & Cisco.

## Résoudre les problèmes d'adressage (lx-adressage)

Carte d'origine : Résolution Problèmes Spécifiques

- L'ancienne fiche utilisait `sudo cat > fichier`, qui échoue sans être root (la redirection est faite par le shell de l'utilisateur, pas par sudo) ; et `gateway4`, déprécié dans Netplan, remplacé par `routes: - to: default`.

## Diagnostic avancé (lx-diag-avance)

Carte d'origine : Diagnostic Avancé

- Cette commande apparaissait deux fois dans l'ancienne fiche.
- L'ancienne fiche utilisait `systemd-resolve --status`, ancien nom retiré des versions récentes.
- Ajout de `mkdir -p ~/backup_network` : sans ce dossier, les copies échouaient en silence.

## Modifier un fichier sans éditeur (sed, ed) (lx-sed)

Carte d'origine : Traitement de fichiers sous Linux

- Sur la page actuelle, ce bloc était tronqué à l'affichage : le navigateur prenait `<<EOF` pour une balise HTML.

## Sécuriser un serveur (lx-securite)

Carte d'origine : 6. Sécurité et réseau

- L'ancienne fiche écrivait `sudo ssh-keygen`, qui crée la clé de root et non la vôtre.

## Joindre un domaine Active Directory (lx-ad)

Carte d'origine : Intégration Active Directory

- L'ancienne fiche écrivait `realm leave --remove=/home/[username]` : `--remove` ne prend pas de chemin, il demande un compte autorisé (`--user`).

## Serveur FTP avec vsftpd (lx-ftp)

Carte d'origine : Serveur SFTP

- L'ancienne fiche s'intitulait « Serveur SFTP » : vsftpd sert le FTP (et le FTPS chiffré). Le SFTP, lui, passe par SSH (OpenSSH), sans vsftpd.

## GLPI : donner les droits super-admin (lx-glpi-droits)

Carte d'origine : 9. Administration GLPI

- L'ancienne fiche écrivait le mot de passe dans la commande (`-p'VotreMotDePasse'`) : il restait visible dans l'historique et la liste des processus. `-p` seul le demande.

## GLPI : agent d'inventaire Windows (lx-glpi-agent)

Carte d'origine : 9. Administration GLPI

- L'ancienne fiche affichait ces commandes avec `echo` depuis Linux : il faut les lancer sur le poste Windows.
- L'ancienne fiche écrivait ce fichier avec `cat > "C:\Program Files\…"`, une commande Linux sur un chemin Windows : à éditer directement sur le poste.

## GLPI : reconfigurer ou réinstaller (lx-glpi-reinit)

Carte d'origine : 9. Administration GLPI

- L'ancienne fiche présentait cette commande comme « réinstallation sans perte de données » : avec `--force`, les données existantes sont remplacées.

## Lignes classées « risque élevé »

L'ancienne page n'avait que deux niveaux (faible, moyen). Ces lignes passent en « élevé » :

- NAT et routage IP : `iptables -t nat -F POSTROUTING`
- Diagnostic du pare-feu local : `Désactiver temporairement le pare-feu (test)`
- Réinitialiser complètement le réseau : `sudo rm -rf /var/lib/NetworkManager/*`
- Surveiller le système : `kill -9 PID`
- Permissions des fichiers : `sudo chmod u+s /chemin/du/fichier`
- Sécuriser un serveur : `sudo ufw enable`
- GLPI : reconfigurer ou réinstaller : `Réinstaller le schéma de la base`
