/* Jeu « PAR LE SENS » : des questions formulées sans les mots techniques des fiches.
   Écrit le 2 décembre 2026 avant de comparer les modèles d'embeddings, jamais utilisé pour régler.
   Il mesure ce que la recherche par le sens apporte quand les mots ne se recoupent pas. */
module.exports = [
  ['ma machine est coupée du monde', ['lx-diag-reseau', 'lx-urgence-reseau', 'ws-reparation']],
  ['le serveur rame', ['lx-surveillance', 'ss-outils', 'ws-surveillance']],
  ['il n\'y a plus de place pour enregistrer des fichiers', ['lx-surveillance', 'lx-maintenance', 'ws-surveillance']],
  ['empêcher les inconnus d\'entrer sur la machine', ['lx-securite', 'lx-firewall', 'ws-pare-feu', 'rx-firewall-linux']],
  ['savoir par où passent mes paquets pour aller sur internet', ['lx-traceroute', 'lx-diag-reseau', 'rx-outils-diag']],
  ['donner une adresse automatiquement aux ordinateurs du bureau', ['ws-dhcp', 'rx-dhcp-cisco']],
  ['faire une copie de mes données au cas où', ['lx-sauvegarde', 'sv-tar', 'sv-rsync', 'sv-workflow-sauvegarde', 'sv-strategie']],
  ['un programme ne répond plus, je veux l\'arrêter de force', ['lx-surveillance']],
  ['traduire un nom de site en adresse', ['lx-diag-reseau', 'ws-dns-diag', 'ws-dns']],
  ['plusieurs machines virtuelles sur un même ordinateur', ['do-kvm', 'rf-proxmox', 'do-esxi', 'rf-esxi']],
  ['lancer une application dans une boîte isolée', ['do-docker']],
  ['écrire l\'infrastructure dans des fichiers texte', ['do-terraform']],
  ['être prévenu par mail quand un serveur tombe', ['ss-alertmanager', 'lx-script']],
  ['voir l\'écran d\'un serveur windows depuis chez moi', ['ws-rdp']],
  ['que personne ne connaisse le mot de passe administrateur des postes', ['ws-laps']],
  ['repérer quelqu\'un qui attaque le réseau', ['rf-suricata', 'ss-forensic', 'rf-wazuh']],
  ['demander à une intelligence artificielle depuis le terminal', ['ia-aichat']],
  ['imprimer depuis linux', ['pe-lx-imprimantes']],
  ['organiser les comptes de l\'entreprise par service', ['ws-ou', 'ws-groupes']],
  ['savoir quels appareils sont branchés sur le réseau', ['rx-outils-diag', 'rx-mac-arp']]
];
