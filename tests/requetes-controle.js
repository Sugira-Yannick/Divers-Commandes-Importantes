/* Jeu de CONTRÔLE : écrit avant de régler le moteur, et jamais utilisé pour le régler.
   Il mesure si les améliorations marchent sur des formulations nouvelles (comme en IA : données de test séparées). */
module.exports = [
  ['ma machine ne ping pas la passerelle', ['lx-diag-reseau']],
  ['configurer le réseau en statique sur debian', ['lx-ifupdown', 'lx-adressage', 'lx-networkmanager']],
  ['voir la table de routage', ['lx-routage', 'lx-diag-reseau']],
  ['faire du nat', ['lx-nat']],
  ['quel programme écoute sur le port 80', ['lx-diag-reseau', 'lx-firewall']],
  ['bloquer telnet', ['lx-securite']],
  ['ajouter un groupe', ['lx-utilisateurs']],
  ['rendre un script exécutable', ['lx-script']],
  ['espace libre sur /boot', ['lx-maintenance']],
  ['réparer les dépendances apt', ['lx-maintenance']],
  ['démarrer apache au boot', ['lx-services']],
  ['suivre les logs en direct', ['lx-surveillance', 'lx-diag-avance', 'lx-glpi-console']],
  ['archiver un dossier en tar.gz', ['lx-sauvegarde']],
  ['copie incrémentielle', ['lx-sauvegarde']],
  ['monter un partage nfs au démarrage', ['lx-nfs']],
  ['mot de passe smb en clair', ['lx-smb']],
  ['quitter le domaine active directory', ['lx-ad']],
  ['connexion ssh refusée clé', ['lx-ssh']],
  ['vider le cache glpi', ['lx-glpi-reinit']],
  ['fuseau horaire glpi', ['lx-glpi-fuseaux']],
  ['inventaire agent glpi windows', ['lx-glpi-agent']],
  ['dhcp ne donne pas d\'adresse', ['lx-adressage']],
  ['dns ignore dhcp', ['lx-networkmanager']],
  ['traceroute bloqué', ['lx-traceroute']],
  ['erreur de dépendances après mise à jour', ['lx-maintenance']]
];
