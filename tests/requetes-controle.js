/* Jeu de CONTRÔLE : écrit avant de régler le moteur, et jamais utilisé pour le régler.
   Il mesure si les améliorations marchent sur des formulations nouvelles (comme en IA : données de test séparées).
   25 requêtes Linux du premier jeu (fiches attendues mises à jour quand la base est passée de 39 à 163 fiches)
   + 12 requêtes sur les autres domaines, écrites le 2 décembre 2026 avant le réglage du paramètre B. */
module.exports = [
  ['ma machine ne ping pas la passerelle', ['lx-diag-reseau', 'lx-urgence-reseau']],
  ['configurer le réseau en statique sur debian', ['lx-ifupdown', 'lx-adressage', 'lx-networkmanager', 'rx-memo-linux']],
  ['voir la table de routage', ['lx-routage', 'lx-diag-reseau', 'rx-netstat-rn', 'ws-route']],
  ['faire du nat', ['lx-nat', 'ws-nat']],
  ['quel programme écoute sur le port 80', ['lx-diag-reseau', 'lx-firewall', 'rx-outils-diag', 'ws-diag']],
  ['bloquer telnet', ['lx-securite']],
  ['ajouter un groupe', ['lx-utilisateurs', 'ws-groupes']],
  ['rendre un script exécutable', ['lx-script']],
  ['espace libre sur /boot', ['lx-maintenance']],
  ['réparer les dépendances apt', ['lx-maintenance']],
  ['démarrer apache au boot', ['lx-services', 'sv-apache-install']],
  ['suivre les logs en direct', ['lx-surveillance', 'lx-diag-avance', 'lx-glpi-console']],
  ['archiver un dossier en tar.gz', ['lx-sauvegarde', 'sv-tar']],
  ['copie incrémentielle', ['lx-sauvegarde', 'sv-rsync']],
  ['monter un partage nfs au démarrage', ['lx-nfs']],
  ['mot de passe smb en clair', ['lx-smb']],
  ['quitter le domaine active directory', ['lx-ad']],
  ['connexion ssh refusée clé', ['lx-ssh', 'lx-urgence-ssh']],
  ['vider le cache glpi', ['lx-glpi-reinit']],
  ['fuseau horaire glpi', ['lx-glpi-fuseaux']],
  ['inventaire agent glpi windows', ['lx-glpi-agent']],
  ['dhcp ne donne pas d\'adresse', ['lx-adressage', 'ws-dhcp', 'ws-dns-diag']],
  ['dns ignore dhcp', ['lx-networkmanager']],
  ['traceroute bloqué', ['lx-traceroute']],
  ['erreur de dépendances après mise à jour', ['lx-maintenance']],
  // --- autres domaines (écrites avant le réglage) ---
  ['partager un dossier sur le réseau windows', ['ws-partages']],
  ['zone dns inverse', ['ws-dns']],
  ['redirecteur dns', ['ws-dns-maintenance']],
  ['voir les voisins cdp', ['rx-divers-cisco']],
  ['pods kubernetes', ['do-kubernetes']],
  ['restaurer une base mongodb', ['sv-mongodb']],
  ['plusieurs écrans sous linux', ['pe-lx-usb']],
  ['grafana mot de passe par défaut', ['rf-grafana']],
  ['poser une question à un llm en ligne de commande', ['ia-aichat']],
  ['détection d\'intrusion réseau', ['rf-suricata']],
  ['formater un disque windows', ['ws-disques']],
  ['snmp sur un switch cisco', ['rx-snmp-cisco']]
];
