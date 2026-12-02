/* Domaine Windows & PowerShell : cartes Windows et PowerShell de l'ancienne page, cartes « Commandes Réseau PowerShell »
   et les 45 blocs de l'ancienne page Windows/Base-de-données-commandes-Windows.html (fusionnée).
   Fichier généré depuis un script Python (chaînes brutes : les accents graves de PowerShell restent tels quels). */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([
 {
  "id": "ws-ip",
  "d": "windows",
  "g": "Réseau",
  "t": "Adresse IP, DHCP et DNS client",
  "type": "commande",
  "r": "moyen",
  "du": "15 s",
  "src": "Configurer une adresse IP statique · Configurer interface réseau avec DHCP · Commandes Réseau PowerShell (Windows)",
  "comprendre": "Sous PowerShell, une interface se désigne par son nom (InterfaceAlias, « Ethernet ») ou son numéro (InterfaceIndex, donné par `Get-NetAdapter`). `New-NetIPAddress` pose une adresse, `Set-DnsClientServerAddress` les serveurs DNS.",
  "quand": "Configuration manuelle des adresses d'un serveur.",
  "attention": "Vérifier que l'adresse n'est pas déjà utilisée ; une suppression d'adresse peut couper la connexion.",
  "verifier": "`ping` de l'adresse depuis un autre poste ; `Get-NetIPConfiguration` montre la bonne configuration.",
  "scenario": "Configuration automatisée de postes Windows.",
  "voir": [
   "ws-reparation",
   "ws-diag"
  ],
  "l": [
   {
    "c": "Get-NetAdapter | Select Name, InterfaceDescription, Status",
    "q": "Interfaces, carte physique et état."
   },
   {
    "c": "Enable-NetAdapter -Name \"Ethernet\" -Confirm:$false",
    "q": "Active une interface."
   },
   {
    "c": "Disable-NetAdapter -Name \"Wi-Fi\" -Confirm:$false",
    "q": "Désactive une interface.",
    "r": "moyen"
   },
   {
    "b": "Adresse IP statique (modèle)",
    "code": "New-NetIPAddress -InterfaceIndex [[ID_INTERFACE]] `\n    -IPAddress [[ADRESSE_IP]] `\n    -PrefixLength [[MASQUE]] `\n    -DefaultGateway [[PASSERELLE]]",
    "q": "`PrefixLength` : le masque en notation CIDR (24 = 255.255.255.0). L'accent grave en fin de ligne poursuit la commande sur la ligne suivante.",
    "r": "moyen"
   },
   {
    "b": "Exemple concret",
    "code": "New-NetIPAddress -InterfaceIndex 2 `\n    -IPAddress 192.168.1.10 `\n    -PrefixLength 24 `\n    -DefaultGateway 192.168.1.1"
   },
   {
    "b": "Par le nom de l'interface",
    "code": "New-NetIPAddress -InterfaceAlias \"Ethernet\" -IPAddress 192.168.1.100 `\n                -PrefixLength 24 -DefaultGateway 192.168.1.1"
   },
   {
    "c": "Set-NetIPInterface -InterfaceAlias \"Ethernet\" -Dhcp Enabled",
    "q": "Repasse l'interface en DHCP."
   },
   {
    "c": "Set-NetIPInterface -InterfaceAlias \"Ethernet\" -Dhcp Disabled",
    "q": "Désactive le DHCP (avant une adresse fixe)."
   },
   {
    "b": "Serveurs DNS (par numéro d'interface)",
    "code": "Set-DnsClientServerAddress -InterfaceIndex 2 `\n    -ServerAddresses @(\"8.8.8.8\", \"8.8.4.4\")"
   },
   {
    "b": "Serveurs DNS (par nom d'interface)",
    "code": "Set-DnsClientServerAddress -InterfaceAlias \"Ethernet\" `\n                        -ServerAddresses (\"8.8.8.8\", \"8.8.4.4\")"
   },
   {
    "c": "Get-NetAdapter",
    "q": "Liste des interfaces."
   },
   {
    "c": "Get-NetIPConfiguration",
    "q": "Configuration complète : adresse, passerelle, DNS."
   },
   {
    "c": "Get-NetIPAddress -AddressFamily IPv4 | Sort-Object InterfaceIndex",
    "q": "Adresses IPv4 triées par interface."
   },
   {
    "c": "Get-NetIPAddress -InterfaceAlias \"Ethernet 2\" | Remove-NetIPAddress -Confirm:$false",
    "q": "Supprime toutes les adresses d'une interface.",
    "r": "moyen",
    "w": "Coupe la connectivité sur cette interface."
   },
   {
    "c": "New-NetIPAddress -InterfaceAlias \"Ethernet 2\" -IPAddress 172.16.2.1 -PrefixLength 28",
    "q": "Pose une nouvelle adresse (/28 = 16 adresses)."
   },
   {
    "c": "Get-NetIPConfiguration | Select-Object InterfaceAlias, InterfaceIndex, IPv4Address",
    "q": "Vérifie : nom, numéro et adresse de chaque interface."
   }
  ]
 },
 {
  "id": "ws-route",
  "d": "windows",
  "g": "Réseau",
  "t": "Routes et routage IP",
  "type": "commande",
  "r": "moyen",
  "du": "15 s",
  "src": "Routage sous Windows (Permanent) · Gestion du routage IP · Commandes Réseau PowerShell (Windows)",
  "comprendre": "Windows peut router entre ses interfaces si le forwarding est activé. `route` (invite de commandes) et `New-NetRoute` (PowerShell) ajoutent des routes ; `-p` ou `PersistentStore` les rendent permanentes.",
  "quand": "Accès à des sous-réseaux spécifiques ; serveur qui relie plusieurs réseaux.",
  "attention": "L'option -p rend la route permanente ; une route fausse peut couper la connectivité.",
  "verifier": "La route apparaît dans `route print` ; `Test-NetConnection` vers le réseau distant réussit.",
  "scenario": "Windows ne peut pas joindre un VLAN spécifique.",
  "voir": [
   "ws-nat",
   "lx-routage"
  ],
  "l": [
   {
    "c": "route add -p [[192.168.20.0]] MASK [[255.255.255.0]] [[192.168.10.254]]",
    "q": "Route permanente vers un réseau, par un routeur joignable.",
    "o": [
     [
      "-p",
      "persistante (survit au redémarrage)"
     ],
     [
      "MASK",
      "masque du réseau de destination"
     ]
    ],
    "fix": "L'ancienne fiche écrivait « route add -p (IP addres de destination) MASK (ex:255.255.255.0) (IP local…) » : les valeurs sont maintenant des exemples à remplacer."
   },
   {
    "c": "route print",
    "q": "Table de routage."
   },
   {
    "c": "route delete [[192.168.20.0]]",
    "q": "Supprime une route.",
    "r": "moyen"
   },
   {
    "c": "Set-NetIPInterface -InterfaceAlias \"Ethernet 2\" -Forwarding Enabled",
    "q": "Active le routage sur une interface."
   },
   {
    "c": "Set-NetIPInterface -InterfaceAlias \"Ethernet\" -Forwarding Disabled",
    "q": "Le désactive."
   },
   {
    "c": "Set-NetIPInterface -InterfaceAlias \"Ethernet\" -Forwarding Enabled",
    "q": "Active le routage sur l'interface Ethernet."
   },
   {
    "b": "Route statique persistante",
    "code": "New-NetRoute -DestinationPrefix \"172.16.0.0/24\" `\n    -NextHop \"172.16.2.140\" `\n    -InterfaceIndex 2 `\n    -PolicyStore PersistentStore",
    "q": "`PersistentStore` : la route survit au redémarrage."
   },
   {
    "b": "Route avec métrique",
    "code": "New-NetRoute -DestinationPrefix \"10.0.0.0/24\" -InterfaceAlias \"Ethernet\" `\n             -NextHop 192.168.1.1 -RouteMetric 100",
    "q": "Métrique : à destination égale, la route de plus petite métrique est préférée."
   },
   {
    "c": "Get-NetRoute -AddressFamily IPv4 | Format-Table",
    "q": "Toutes les routes IPv4."
   },
   {
    "c": "Get-NetRoute -AddressFamily IPv4 | Where-Object {$_.DestinationPrefix -ne \"0.0.0.0/0\"} | Format-Table",
    "q": "Routes, sans la route par défaut."
   }
  ]
 },
 {
  "id": "ws-nat",
  "d": "windows",
  "g": "Réseau",
  "t": "NAT sous Windows",
  "type": "commande",
  "r": "eleve",
  "du": "1 min",
  "src": "NAT sous Windows · Configuration NAT · Commandes Réseau PowerShell (Windows)",
  "comprendre": "`New-NetNat` (WinNAT) traduit les adresses d'un réseau interne, typiquement pour des VM Hyper-V. Le NAT de RRAS (rôle Routage) est l'autre méthode, pour un vrai serveur routeur.",
  "quand": "Serveur Windows qui partage sa connexion ; réseau de VM.",
  "attention": "Prérequis : rôle Routage installé (RRAS) ou Hyper-V pour WinNAT. Configuration délicate : bien tester.",
  "verifier": "Les machines du réseau interne accèdent à Internet.",
  "scenario": "Mise en place d'un routeur Windows pour un lab.",
  "voir": [
   "ws-rras",
   "ws-route",
   "lx-nat"
  ],
  "l": [
   {
    "c": "Set-NetIPInterface -InterfaceAlias \"Ethernet\" -Forwarding Enabled",
    "q": "1. Active le routage."
   },
   {
    "b": "2. Créer le NAT (modèle)",
    "code": "New-NetNat -Name \"[[NOM_NAT]]\" `\n    -InternalIPInterfaceAddressPrefix \"[[RESEAU_CIDR]]\"",
    "r": "eleve"
   },
   {
    "c": "New-NetNat -Name \"LAN-NAT\" -InternalIPInterfaceAddressPrefix \"192.168.1.0/24\"",
    "q": "Exemple : NAT du réseau 192.168.1.0/24."
   },
   {
    "b": "Exemple sur plusieurs lignes",
    "code": "New-NetNat -Name \"LAN-NAT\" `\n    -InternalIPInterfaceAddressPrefix \"192.168.1.0/24\""
   },
   {
    "c": "New-NetNat -Name \"SwitchAccess\" -InternalIPInterfaceAddressPrefix \"192.168.10.0/24\"",
    "q": "Autre exemple, pour un commutateur virtuel."
   },
   {
    "c": "Get-NetNat",
    "q": "3. Vérifie les NAT existants."
   },
   {
    "c": "Get-NetNatStaticMapping",
    "q": "Redirections de ports configurées.",
    "fix": "L'ancienne fiche contenait une ligne corrompue, « get-NetNatStaticMappingetFirewallRule … » : deux commandes collées. Elles sont séparées ici."
   },
   {
    "c": "New-NetFirewallRule -DisplayName \"Allow_Linux_Subnet\" -RemoteAddress 192.168.60.4 -Action Allow",
    "q": "Autorise le trafic d'une machine Linux à travers le pare-feu."
   },
   {
    "c": "Get-NetNatTransitionConfiguration",
    "q": "Configuration de transition IPv6/IPv4 (NAT64)."
   },
   {
    "c": "Get-NetNatSession",
    "q": "Traductions en cours."
   },
   {
    "c": "Remove-NetNat -Name \"[[NOM_NAT]]\" -Confirm:$false",
    "q": "Supprime un NAT.",
    "r": "moyen"
   },
   {
    "c": "ssh -J user@[[IP_Windows]] user@[[IP_Machine_Administree]]",
    "q": "Rebond SSH : passe par le Windows pour atteindre une machine du réseau interne.",
    "o": [
     [
      "-J",
      "jump host : machine intermédiaire"
     ]
    ]
   },
   {
    "c": "Test-NetConnection 10.10.2.2 -Port 22",
    "q": "Teste l'accès SSH à travers le NAT."
   }
  ]
 },
 {
  "id": "ws-relais",
  "d": "windows",
  "g": "Réseau",
  "t": "Relais DHCP (netsh)",
  "type": "commande",
  "r": "moyen",
  "du": "10 s",
  "src": "Configuration DHCP Relay",
  "comprendre": "Un client DHCP cherche son serveur par broadcast, qui ne traverse pas les routeurs. Le relais reçoit ce broadcast sur une interface et le transmet en unicast au serveur DHCP d'un autre réseau.",
  "attention": "Nécessite RRAS et une configuration de pare-feu adaptée (UDP 67/68).",
  "verifier": "Un client du réseau d'Ethernet 2 obtient une adresse du serveur distant.",
  "voir": [
   "ws-rras",
   "ws-dhcp"
  ],
  "l": [
   {
    "c": "netsh routing ip relay install",
    "q": "Installe l'agent de relais (rôle RRAS nécessaire)."
   },
   {
    "c": "netsh routing ip relay add dhcpserver 172.16.2.1",
    "q": "Déclare le serveur DHCP vers lequel relayer."
   },
   {
    "c": "netsh routing ip relay add interface \"Ethernet 2\"",
    "q": "Écoute les demandes DHCP sur cette interface."
   }
  ]
 },
 {
  "id": "ws-reparation",
  "d": "windows",
  "g": "Réseau",
  "t": "Réparer la pile réseau Windows",
  "type": "depannage",
  "r": "moyen",
  "du": "30 s",
  "src": "Réparation réseau Windows",
  "comprendre": "Quand Windows ne se connecte plus sans raison apparente, on remet à zéro la pile TCP/IP et Winsock (la couche que les applications utilisent pour ouvrir des connexions), puis on redemande une adresse.",
  "quand": "Problèmes réseau inexplicables sous Windows.",
  "attention": "Un redémarrage est nécessaire pour que les réinitialisations soient complètes.",
  "scenario": "Windows ne se connecte plus au réseau sans raison apparente.",
  "plus": [
   [
    "Effet",
    "Réinitialise complètement la pile réseau Windows."
   ]
  ],
  "voir": [
   "ws-diag",
   "ws-ip"
  ],
  "l": [
   {
    "c": "netsh int ip reset",
    "q": "Réinitialise la configuration TCP/IP.",
    "r": "moyen"
   },
   {
    "c": "netsh winsock reset",
    "q": "Réinitialise Winsock (corrige les pilotes réseau tiers corrompus).",
    "r": "moyen"
   },
   {
    "c": "ipconfig /release",
    "q": "Rend l'adresse DHCP."
   },
   {
    "c": "ipconfig /renew",
    "q": "En demande une nouvelle."
   },
   {
    "c": "ipconfig /all",
    "q": "Configuration complète ; l'adresse MAC est la ligne « Adresse physique »."
   }
  ]
 },
 {
  "id": "ws-diag",
  "d": "windows",
  "g": "Réseau",
  "t": "Diagnostic réseau en PowerShell",
  "type": "depannage",
  "r": "faible",
  "du": "30 s",
  "src": "Commandes réseau utiles · Commandes Réseau PowerShell (Windows)",
  "comprendre": "`Test-NetConnection` remplace à la fois ping, telnet (test de port) et tracert. Windows sait aussi capturer les paquets nativement (NetEventPacketCapture), sans outil tiers.",
  "quand": "Diagnostic réseau sous Windows.",
  "attention": "Certains hôtes bloquent ICMP ou les tests de port : un échec de ping ne prouve pas que la machine est éteinte.",
  "verifier": "Connectivité établie ou problème localisé.",
  "scenario": "Diagnostic complet de connectivité Windows.",
  "voir": [
   "ws-reparation",
   "ws-pare-feu",
   "lx-diag-reseau"
  ],
  "l": [
   {
    "c": "Test-NetConnection -ComputerName google.com -Port 80",
    "q": "Le port 80 de google.com répond-il ? (TcpTestSucceeded : True)"
   },
   {
    "c": "Test-NetConnection -ComputerName google.com -TraceRoute",
    "q": "Chemin réseau jusqu'à la destination."
   },
   {
    "c": "Test-NetConnection -ComputerName \"[[HOTE]]\" -TraceRoute",
    "q": "Même chose vers un hôte choisi."
   },
   {
    "c": "Test-NetConnection -ComputerName \"[[HOTE]]\" -Port [[PORT]]",
    "q": "Teste un port précis."
   },
   {
    "c": "Test-Connection -ComputerName \"[[HOTE]]\" -Count 10",
    "q": "10 pings."
   },
   {
    "c": "Resolve-DnsName -Name \"[[NOM_DOMAINE]]\"",
    "q": "Résolution DNS."
   },
   {
    "c": "Get-NetTCPConnection -State Listen | Sort-Object LocalPort | Format-Table",
    "q": "Ports TCP en écoute."
   },
   {
    "c": "Get-NetIPConfiguration -Detailed",
    "q": "Configuration IP détaillée."
   },
   {
    "b": "Capture de paquets native",
    "code": "New-NetEventSession -Name \"CaptureSession\" -CaptureMode SaveToFile -LocalFilePath \"C:\\capture.etl\"\nAdd-NetEventPacketCaptureProvider -SessionName \"CaptureSession\"\nStart-NetEventSession -Name \"CaptureSession\"\nStop-NetEventSession -Name \"CaptureSession\"",
    "q": "Crée une session de capture vers un fichier .etl, y ajoute le capteur de paquets, démarre, puis arrête. Le fichier se convertit en .pcapng (outil etl2pcapng) pour Wireshark.",
    "fix": "L'ancienne fiche disait « nécessite Npcap (choco install npcap) » : ces commandes utilisent le capteur intégré à Windows, Npcap n'est pas nécessaire."
   },
   {
    "c": "Remove-NetEventSession -Name \"CaptureSession\"",
    "q": "Supprime la session après la capture."
   }
  ]
 },
 {
  "id": "ws-vpn",
  "d": "windows",
  "g": "Réseau",
  "t": "Connexion VPN en PowerShell",
  "type": "commande",
  "r": "moyen",
  "du": "2 min",
  "src": "Commandes Réseau PowerShell (Windows)",
  "quand": "Configuration automatisée de connexions VPN.",
  "attention": "Protéger les secrets de configuration.",
  "scenario": "Déploiement d'une configuration VPN sur un parc.",
  "l": [
   {
    "b": "Créer la connexion",
    "code": "Add-VpnConnection -Name \"CorporateVPN\" -ServerAddress \"vpn.corp.example.com\" `\n                 -TunnelType L2tp -L2tpPsk \"SharedSecret123\" -Force -RememberCredential",
    "q": "VPN L2TP/IPsec avec clé partagée (PSK), identifiants mémorisés.",
    "r": "moyen",
    "w": "La clé partagée est en clair dans le script et l'historique : la distribuer autrement (GPO, outil de gestion de parc)."
   },
   {
    "c": "rasdial \"CorporateVPN\" [[username]] [[password]]",
    "q": "Se connecte au VPN.",
    "w": "Le mot de passe apparaît dans l'historique : `rasdial \"CorporateVPN\" username *` le demande à la place."
   },
   {
    "c": "Get-VpnConnection",
    "q": "Connexions VPN configurées et leur état."
   }
  ]
 },
 {
  "id": "ws-pare-feu",
  "d": "windows",
  "g": "Pare-feu",
  "t": "Pare-feu Windows",
  "type": "commande",
  "r": "moyen",
  "du": "10 s",
  "src": "Activer/désactiver le pare-feu · Créer des règles de pare-feu · Gestion des règles de pare-feu · Commandes Réseau PowerShell (Windows)",
  "comprendre": "Le pare-feu Windows a trois profils : Domaine (réseau de l'entreprise), Privé et Public. Une règle précise un sens (Inbound/Outbound), un protocole, des ports, des adresses et une action.",
  "quand": "Ouverture de ports pour une application, dépannage de connectivité.",
  "attention": "Limiter les règles aux adresses nécessaires ; ne pas laisser le pare-feu désactivé en production.",
  "verifier": "Le service attendu est joignable ; `Test-NetConnection -Port` réussit.",
  "scenario": "Impossible de pinger un serveur, ports bloqués.",
  "voir": [
   "ws-diag",
   "lx-firewall"
  ],
  "l": [
   {
    "c": "Get-NetFirewallProfile | Select-Object Name, Enabled",
    "q": "État des trois profils."
   },
   {
    "c": "Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False",
    "q": "Désactive le pare-feu (test).",
    "r": "eleve",
    "w": "La machine n'est plus filtrée : réactiver juste après le test."
   },
   {
    "c": "Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True",
    "q": "Le réactive."
   },
   {
    "c": "Get-NetFirewallRule | Where-Object {$_.Enabled -eq \"True\"} | Format-Table Name,DisplayName",
    "q": "Règles actives."
   },
   {
    "b": "Autoriser le ping depuis un réseau",
    "code": "New-NetFirewallRule `\n  -DisplayName \"Allow ICMPv4 LAN\" `\n  -Direction Inbound `\n  -Protocol ICMPv4 `\n  -ICMPType 8 `\n  -RemoteAddress 192.168.1.0/24 `\n  -Profile Any `\n  -Action Allow",
    "q": "ICMP type 8 = demande d'écho (ping), limitée au réseau local."
   },
   {
    "b": "Autoriser le trafic routé par une interface",
    "code": "New-NetFirewallRule `\n  -DisplayName \"Allow Forwarded Traffic\" `\n  -Direction Inbound `\n  -Action Allow `\n  -Profile Any `\n  -InterfaceAlias \"Ethernet 2\" `\n  -Protocol Any",
    "r": "moyen",
    "w": "Tout protocole, toute adresse : à réserver à un lab."
   },
   {
    "b": "Ouvrir HTTP et HTTPS",
    "code": "New-NetFirewallRule -Name \"AllowWeb\" -DisplayName \"HTTP/HTTPS Access\" `\n                   -Direction Inbound -Protocol TCP -LocalPort 80,443 `\n                   -Action Allow"
   },
   {
    "b": "Bloquer une plage d'adresses",
    "code": "New-NetFirewallRule -Name \"BlockMalicious\" -DisplayName \"Block Malicious IPs\" `\n                   -Direction Inbound -RemoteAddress 192.168.100.0/24 `\n                   -Action Block"
   },
   {
    "c": "Remove-NetFirewallRule -DisplayName \"Allow ICMPv4 Anywhere\"",
    "q": "Supprime une règle par son nom."
   },
   {
    "c": "Get-NetFirewallRule -Profile Private | Remove-NetFirewallRule",
    "q": "Supprime toutes les règles du profil Privé.",
    "r": "eleve",
    "w": "Inclut les règles intégrées de Windows : lister d'abord sans `| Remove-NetFirewallRule`."
   },
   {
    "c": "Enable-NetFirewallRule -DisplayGroup \"File and Printer Sharing\"",
    "q": "Active le groupe de règles Partage de fichiers et d'imprimantes.",
    "fix": "Sur un Windows en français, le nom affiché du groupe est « Partage de fichiers et d'imprimantes »."
   },
   {
    "c": "Enable-NetFirewallRule -DisplayGroup \"Remote Service Management\"",
    "q": "Active la gestion à distance des services."
   }
  ]
 },
 {
  "id": "ws-serveur",
  "d": "windows",
  "g": "Serveur et système",
  "t": "Nom, services et redémarrage",
  "type": "commande",
  "r": "moyen",
  "du": "30 s",
  "src": "Renommer un serveur Windows · Gestion des services Windows · Redémarrer un serveur",
  "quand": "Maintenance, application de mises à jour, service bloqué.",
  "attention": "Certains services critiques ne doivent pas être arrêtés ; prévenir les utilisateurs avant un redémarrage en production.",
  "verifier": "`hostname` affiche le nouveau nom ; `Get-Service` montre l'état attendu.",
  "scenario": "Service qui ne démarre pas ou reste bloqué.",
  "voir": [
   "ws-surveillance"
  ],
  "l": [
   {
    "c": "Rename-Computer -NewName \"[[NOM_SERVEUR]]\" -Force -Restart",
    "q": "Renomme et redémarre.",
    "r": "moyen"
   },
   {
    "c": "Rename-Computer -NewName \"[[NOM_SERVEUR]]\" -Force",
    "q": "Renomme ; le nouveau nom s'appliquera au prochain redémarrage."
   },
   {
    "c": "hostname",
    "q": "Vérifie le nom actuel."
   },
   {
    "c": "Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsHardwareAbstractionLayer",
    "q": "Édition et version de Windows."
   },
   {
    "c": "Start-Service -Name \"[[NOM_SERVICE]]\"",
    "q": "Démarre un service."
   },
   {
    "c": "Stop-Service -Name \"[[NOM_SERVICE]]\" -Force",
    "q": "Arrête un service (et ceux qui en dépendent).",
    "r": "moyen"
   },
   {
    "c": "Set-Service -Name \"[[NOM_SERVICE]]\" -StartupType Automatic",
    "q": "Le lance au démarrage."
   },
   {
    "c": "Get-Service | Where-Object {$_.Status -eq \"Running\"} | Select-Object Name, DisplayName",
    "q": "Services en cours."
   },
   {
    "c": "Get-Service | Where-Object {$_.Status -ne \"Running\" -and $_.StartType -eq \"Automatic\"}",
    "q": "Services automatiques qui ne tournent pas : à vérifier en priorité."
   },
   {
    "c": "Restart-Computer -Force",
    "q": "Redémarre immédiatement.",
    "r": "moyen"
   },
   {
    "c": "Restart-Computer -Delay 30 -Force",
    "q": "Redémarre après une attente.",
    "fix": "`-Delay` ne s'utilise qu'avec `-Wait` (attente du retour d'une machine distante) : pour différer un redémarrage local, `shutdown /r /t 30`."
   },
   {
    "c": "Restart-Computer -ComputerName \"SRV-01\" -Force",
    "q": "Redémarre un serveur distant.",
    "r": "moyen"
   }
  ]
 },
 {
  "id": "ws-disques",
  "d": "windows",
  "g": "Serveur et système",
  "t": "Disques, partitions et quotas",
  "type": "procedure",
  "r": "eleve",
  "du": "3 min",
  "src": "Administration Windows Server avec PowerShell",
  "quand": "Ajout d'un disque à un serveur de fichiers.",
  "attention": "Le formatage efface toutes les données.",
  "scenario": "Ajout d'un nouveau disque à un serveur de fichiers.",
  "l": [
   {
    "c": "Get-Disk",
    "q": "1. Disques et leur numéro."
   },
   {
    "c": "Initialize-Disk -Number 1 -PartitionStyle GPT",
    "q": "2. Initialise un disque neuf en GPT.",
    "r": "moyen"
   },
   {
    "c": "New-Partition -DiskNumber 1 -UseMaximumSize -DriveLetter D",
    "q": "3. Crée une partition sur tout le disque."
   },
   {
    "c": "Format-Volume -DriveLetter D -FileSystem NTFS -NewFileSystemLabel \"Données\" -Confirm:$false",
    "q": "4. Formate en NTFS.",
    "r": "eleve",
    "w": "Efface toutes les données du volume : vérifier le numéro du disque et la lettre."
   },
   {
    "c": "New-FsrmQuota -Path \"D:\\Partage\" -Size 5GB -Description \"Limite 5GB par utilisateur\"",
    "q": "5. Limite le dossier à 5 Go (rôle Gestionnaire de ressources du serveur de fichiers).",
    "fix": "Ce quota s'applique au dossier entier, pas « par utilisateur » : pour une limite par utilisateur, utiliser un modèle de quota automatique sur le dossier parent."
   }
  ]
 },
 {
  "id": "ws-surveillance",
  "d": "windows",
  "g": "Serveur et système",
  "t": "Surveillance et tâches planifiées",
  "type": "commande",
  "r": "faible",
  "du": "30 s",
  "src": "Administration Windows Server avec PowerShell · Journal des événements",
  "quand": "Supervision quotidienne des serveurs Windows.",
  "scenario": "Vérification quotidienne de l'état des serveurs.",
  "plus": [
   [
    "Routine",
    "À exécuter régulièrement pour une maintenance proactive."
   ]
  ],
  "voir": [
   "ws-serveur"
  ],
  "l": [
   {
    "c": "Get-Volume | Select DriveLetter,FileSystemLabel,SizeRemaining,Size",
    "q": "Espace libre par volume."
   },
   {
    "c": "Get-EventLog -LogName System -Newest 50 | Where-Object {$_.EntryType -eq \"Error\"}",
    "q": "Erreurs parmi les 50 derniers événements système.",
    "fix": "`Get-EventLog` n'existe que dans Windows PowerShell 5.1 ; dans PowerShell 7, utiliser `Get-WinEvent -LogName System -MaxEvents 50`."
   },
   {
    "c": "Get-EventLog -LogName System -Source RemoteAccess -Newest 20",
    "q": "Événements du service RRAS."
   },
   {
    "c": "Get-Service RemoteAccess | Select-Object Name, Status",
    "q": "État de RRAS."
   },
   {
    "b": "Planifier un script chaque nuit",
    "code": "$action = New-ScheduledTaskAction -Execute \"powershell.exe\" -Argument \"-File D:\\scripts\\cleanup.ps1\"\n$trigger = New-ScheduledTaskTrigger -Daily -At 2am\nRegister-ScheduledTask -TaskName \"Nettoyage nocturne\" -Action $action -Trigger $trigger -User \"SYSTEM\"",
    "q": "Action (quoi lancer), déclencheur (quand), puis enregistrement sous le compte SYSTEM."
   }
  ]
 },
 {
  "id": "ws-powershell",
  "d": "windows",
  "g": "Serveur et système",
  "t": "Politique d'exécution et langue",
  "type": "commande",
  "r": "faible",
  "du": "5 s",
  "src": "Gestion de l'exécution PowerShell",
  "comprendre": "La politique d'exécution décide quels scripts PowerShell peuvent tourner. Ce n'est pas une barrière de sécurité, mais une protection contre le lancement involontaire d'un script.",
  "attention": "Bypass au niveau machine affaiblit la sécurité : rester au niveau Process.",
  "l": [
   {
    "c": "Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force",
    "q": "Autorise tous les scripts, pour la session en cours uniquement.",
    "o": [
     [
      "-Scope Process",
      "ne change rien au-delà de cette fenêtre"
     ]
    ],
    "r": "moyen"
   },
   {
    "c": "Get-ExecutionPolicy -List",
    "q": "Politique à chaque niveau (machine, utilisateur, processus)."
   },
   {
    "c": "Get-WinUserLanguageList",
    "q": "Langues installées pour l'utilisateur."
   },
   {
    "c": "Set-WinUILanguageOverride -Language en-US",
    "q": "Force l'interface en anglais (pratique pour suivre une documentation)."
   }
  ]
 },
 {
  "id": "ws-adds",
  "d": "windows",
  "g": "Active Directory",
  "t": "Créer une forêt Active Directory",
  "type": "procedure",
  "r": "eleve",
  "du": "10-30 min",
  "src": "Installer AD Domain Services · Administration Windows Server avec PowerShell",
  "comprendre": "Le premier contrôleur de domaine crée la forêt : le domaine, son DNS intégré et le catalogue global. Le mot de passe du mode restauration (DSRM) est demandé pendant la promotion.",
  "quand": "Création d'un nouveau domaine Active Directory.",
  "attention": "Opération irréversible en pratique ; redémarrage requis.",
  "verifier": "`Get-ADDomain` retourne les informations du domaine.",
  "scenario": "Mise en place d'un nouveau contrôleur de domaine.",
  "voir": [
   "ws-ou",
   "ws-dc-replique"
  ],
  "l": [
   {
    "c": "Install-WindowsFeature AD-Domain-Services -IncludeManagementTools",
    "q": "1. Installe le rôle AD DS et ses consoles."
   },
   {
    "b": "2. Promouvoir en contrôleur de domaine (modèle)",
    "code": "Install-ADDSForest -DomainName \"[[NOM_DOMAINE]]\" `\n    -DomainNetbiosName \"[[NETBIOS_NAME]]\" `\n    -InstallDNS `\n    -Force",
    "r": "eleve",
    "w": "Opération lourde, qui redémarre le serveur : à faire sur un serveur à adresse fixe, nom définitif."
   },
   {
    "c": "Install-ADDSForest -DomainName \"corp.example.com\" -DomainNetbiosName \"CORP\" -InstallDns",
    "q": "Exemple concret."
   },
   {
    "c": "Restart-Computer -Force",
    "q": "Redémarre si ce n'est pas automatique."
   },
   {
    "c": "Get-ADDomain",
    "q": "3. Vérifie : informations du domaine."
   }
  ]
 },
 {
  "id": "ws-ou",
  "d": "windows",
  "g": "Active Directory",
  "t": "Structure AD : unités d'organisation",
  "type": "procedure",
  "r": "moyen",
  "du": "10 min",
  "src": "Structure AD · Créer les Unités d'Organisation (OU)",
  "comprendre": "Les OU rangent les objets de l'annuaire pour déléguer l'administration et appliquer des GPO ciblées. On sépare au minimum ordinateurs, utilisateurs, administrateurs, groupes et serveurs.",
  "quand": "Initialisation de la structure Active Directory.",
  "attention": "Planifier la structure avant de la créer.",
  "plus": [
   [
    "Bonnes pratiques",
    "Séparation administration / utilisateurs, regroupement par métier."
   ]
  ],
  "voir": [
   "ws-groupes",
   "ws-gpo"
  ],
  "l": [
   {
    "b": "Plan de l'arborescence (diagramme Mermaid)",
    "code": "graph TD\n    Root[\"AFCI-Formation\"]\n    Root --> Computers[\"Ordinateurs\"]\n    Root --> Users[\"Utilisateurs\"]\n    Root --> Admins[\"_Admins\"]\n    Root --> Groups[\"Groupes\"]\n    Root --> Servers[\"Serveurs\"]\n\n    Computers --> WorkAdmin[\"Administration\"]\n    Computers --> Training[\"Salles-Formation\"]\n    WorkAdmin --> DirPC[\"Direction\"]\n    WorkAdmin --> AccPC[\"Comptabilite\"]\n    WorkAdmin --> SecPC[\"Secretariat\"]\n    WorkAdmin --> ItPC[\"IT\"]\n    Training --> AISPC[\"AIS\"]\n    Training --> TSSRPC[\"TSSR\"]\n    Training --> DevOpsPC[\"DevOps\"]\n    Training --> EnfancePC[\"Assistance-Enfance\"]\n\n    Users --> DirUsers[\"Direction\"]\n    Users --> AccUsers[\"Comptabilite\"]\n    Users --> SecUsers[\"Secretariat\"]\n    Users --> AISUsers[\"AIS\"]\n    Users --> TSSRUsers[\"TSSR\"]\n    Users --> DevOpsUsers[\"DevOps\"]\n    Users --> EnfanceUsers[\"Assistance-Enfance\"]\n    DirUsers --> FabriceUser[\"fabrice.iraduha@afci.lab\"]\n    AccUsers --> ClaireUser[\"claire.muyizere@afci.lab\"]\n    AISUsers --> ErciUser[\"erci.nkuru@afci.lab\"]\n\n    Admins --> ItAdmins[\"IT\"]\n    Admins --> DirAdmins[\"Direction\"]\n    ItAdmins --> YannickAdmin[\"yannick.sugira@afci.lab\"]\n    DirAdmins --> FabriceAdmin[\"fabrice.iraguha@afci.lab\"]\n\n    Groups --> GlobalGroups[\"Globaux\"]\n    Groups --> DomainLocal[\"Locaux-Domaine\"]\n    GlobalGroups --> BusinessGroups[\"Metiers\"]\n    GlobalGroups --> SpecificGroups[\"Specifiques\"]\n    BusinessGroups --> GGDirection[\"GG_Direction\"]\n    BusinessGroups --> GGAccounting[\"GG_Comptabilite\"]\n    BusinessGroups --> GGSecretariat[\"GG_Secretariat\"]\n    BusinessGroups --> GGAIS[\"GG_AIS\"]\n    BusinessGroups --> GGTSSR[\"GG_TSSR\"]\n    BusinessGroups --> GGDevOps[\"GG_DevOps\"]\n    BusinessGroups --> GGEnfance[\"GG_Assistance_Enfance\"]\n    SpecificGroups --> GGTSSRRead[\"GG_TSSR_ReadOnly\"]\n    SpecificGroups --> GGDevOpsForm[\"GG_DevOps_Formateurs\"]\n    SpecificGroups --> GGStagiaires[\"GG_Stagiaires\"]\n\n    DomainLocal --> FilesLocal[\"Fichiers\"]\n    DomainLocal --> GPOLocal[\"GPO\"]\n    FilesLocal --> FSCommonRW[\"DL_FS_Commun_RW\"]\n    FilesLocal --> FSCommonR[\"DL_FS_Commun_R\"]\n    FilesLocal --> FSAdminRW[\"DL_FS_Administration_RW\"]\n    FilesLocal --> FSAdminR[\"DL_FS_Administration_R\"]\n    FilesLocal --> FSFormationRW[\"DL_FS_Formation_RW\"]\n    FilesLocal --> FSFormationR[\"DL_FS_Formation_R\"]\n    GPOLocal --> GPOTSSR[\"DL_GPO_TSSR\"]\n    GPOLocal --> GPODevOps[\"DL_GPO_DevOps\"]\n    GPOLocal --> GPOAIS[\"DL_GPO_AIS\"]\n    GPOLocal --> GPODirection[\"DL_GPO_Direction\"]\n    GPOLocal --> GPOSecretariat[\"DL_GPO_Secretariat\"]\n    GPOLocal --> GPOAccounting[\"DL_GPO_Comptabilite\"]\n    GPOLocal --> GPOEnfance[\"DL_GPO_Assistance-Enfance\"]\n\n    Servers --> SRV01[\"SRV-01 Site A\"]\n    Servers --> SRV02[\"SRV-02 Site A\"]\n    Servers --> SRV03[\"SRV-03 Site B\"]",
    "q": "Organisation logique : séparation administration / utilisateurs, regroupement par métier. Collé dans un éditeur Mermaid, ce texte dessine l'arbre.",
    "fix": "Le diagramme nomme les groupes locaux `DL_FS_…` (underscore), alors que le script de création les nomme `LD-FS-…` (tiret) : choisir une seule convention."
   },
   {
    "c": "$DomainDN = \"DC=afci,DC=lab\"",
    "q": "Nom distinctif du domaine, réutilisé dans les commandes suivantes."
   },
   {
    "c": "New-ADOrganizationalUnit -Name \"AFCI-Formation\" -Path $DomainDN -ProtectedFromAccidentalDeletion $true",
    "q": "OU racine, protégée contre la suppression accidentelle."
   },
   {
    "b": "OU principales",
    "code": "New-ADOrganizationalUnit -Name \"Ordinateurs\" -Path \"OU=AFCI-Formation,$DomainDN\"\nNew-ADOrganizationalUnit -Name \"Utilisateurs\" -Path \"OU=AFCI-Formation,$DomainDN\"\nNew-ADOrganizationalUnit -Name \"_Admins\" -Path \"OU=AFCI-Formation,$DomainDN\"\nNew-ADOrganizationalUnit -Name \"Groupes\" -Path \"OU=AFCI-Formation,$DomainDN\"\nNew-ADOrganizationalUnit -Name \"Serveurs\" -Path \"OU=AFCI-Formation,$DomainDN\""
   },
   {
    "b": "Sous-OU Ordinateurs",
    "code": "New-ADOrganizationalUnit -Name \"Administration\" -Path \"OU=Ordinateurs,OU=AFCI-Formation,$DomainDN\"\nNew-ADOrganizationalUnit -Name \"Salles-Formation\" -Path \"OU=Ordinateurs,OU=AFCI-Formation,$DomainDN\""
   }
  ]
 },
 {
  "id": "ws-groupes",
  "d": "windows",
  "g": "Active Directory",
  "t": "Utilisateurs et groupes AD",
  "type": "commande",
  "r": "moyen",
  "du": "5 min",
  "src": "Créer les groupes AD · Créer un utilisateur AD · Gestion des membres de groupes · Administration Windows Server avec PowerShell",
  "comprendre": "Méthode AGDLP : les comptes (A) vont dans des groupes globaux par métier (G), qui vont dans des groupes de domaine local (DL), qui reçoivent les permissions (P). Les droits se gèrent ensuite en déplaçant des comptes, sans toucher aux dossiers.",
  "quand": "Création de comptes et de groupes, en masse ou un par un.",
  "attention": "Le mot de passe doit respecter la politique du domaine ; jamais en clair dans un script de production.",
  "verifier": "L'utilisateur se connecte au domaine ; les permissions s'appliquent par les groupes.",
  "scenario": "Création de 50 comptes pour un nouveau service.",
  "voir": [
   "ws-ou",
   "ws-partages"
  ],
  "l": [
   {
    "b": "Groupes de domaine local pour les partages",
    "code": "$DLGroups = @(\n    \"LD-FS-Commun-R\",\n    \"LD-FS-Commun-RW\",\n    \"LD-FS-Commun-F\",\n    \"LD-FS-Formation-R\",\n    \"LD-FS-Formation-RW\",\n    \"LD-FS-Formation-F\",\n    \"LD-FS-Administration-RW\",\n    \"LD-FS-Administration-F\"\n)\n\nforeach ($group in $DLGroups) {\n    New-ADGroup `\n        -Name $group `\n        -GroupScope DomainLocal `\n        -GroupCategory Security `\n        -Path \"OU=Groupes,DC=afci,DC=lab\"\n}",
    "q": "R = lecture, RW = modification, F = contrôle total, pour chaque partage."
   },
   {
    "b": "Créer un utilisateur (modèle)",
    "code": "New-ADUser -Name \"[[NOM_COMPLET]]\" `\n    -GivenName \"[[PRENOM]]\" `\n    -Surname \"[[NOM]]\" `\n    -SamAccountName \"[[LOGIN]]\" `\n    -UserPrincipalName \"[[LOGIN]]@[[DOMAINE]]\" `\n    -Enabled $true `\n    -AccountPassword (Read-Host -AsSecureString \"Mot de passe\")",
    "fix": "L'ancienne fiche écrivait le mot de passe en clair (`ConvertTo-SecureString \"[MDP]\" -AsPlainText -Force`) ; `Read-Host -AsSecureString` le demande sans l'afficher ni l'enregistrer."
   },
   {
    "b": "Exemple complet",
    "code": "New-ADUser -Name \"Jean Dupont\" -GivenName \"Jean\" -Surname \"Dupont\" `\n            -SamAccountName \"jdupont\" -UserPrincipalName \"jdupont@corp.example.com\" `\n            -Path \"OU=Utilisateurs,DC=corp,DC=example,DC=com\" -AccountPassword (ConvertTo-SecureString \"P@ssw0rd\" -AsPlainText -Force) `\n            -Enabled $true",
    "w": "Mot de passe en clair dans le script : acceptable pour un lab jetable, jamais en production."
   },
   {
    "c": "Set-ADUser -Identity jdupont -Office \"Paris\" -Department \"IT\" -Title \"Administrateur Système\"",
    "q": "Complète la fiche d'un utilisateur."
   },
   {
    "c": "New-ADGroup -Name \"Admins IT\" -GroupScope Global -Path \"OU=Groupes,DC=corp,DC=example,DC=com\"",
    "q": "Crée un groupe global."
   },
   {
    "c": "Add-ADGroupMember -Identity \"Admins IT\" -Members jdupont",
    "q": "Ajoute un membre."
   },
   {
    "b": "Imbriquer des groupes globaux dans un groupe local",
    "code": "Add-ADGroupMember -Identity \"LD-FS-Commun-R\" `\n    -Members \"GG-Direction\",\"GG-Comptabilite\",\"GG-Secretariat\"",
    "q": "Cœur d'AGDLP : les groupes métier reçoivent le droit de lecture sur Commun."
   },
   {
    "b": "Retirer un membre",
    "code": "Remove-ADGroupMember -Identity \"LD-FS-Commun-R\" `\n    -Members \"GG-Secretariat\" -Confirm:$false",
    "r": "moyen"
   },
   {
    "c": "Get-ADGroupMember -Identity \"LD-FS-Commun-R\" | Select-Object Name",
    "q": "Vérifie les membres."
   },
   {
    "c": "Get-ADUser -Filter * -SearchBase \"OU=Utilisateurs,DC=corp,DC=example,DC=com\" | Select Name,SamAccountName",
    "q": "Utilisateurs d'une OU."
   }
  ]
 },
 {
  "id": "ws-dc-replique",
  "d": "windows",
  "g": "Active Directory",
  "t": "Contrôleur de domaine répliqué",
  "type": "procedure",
  "r": "eleve",
  "du": "10-30 min",
  "src": "Promouvoir en DC répliqué · Vérifier la réplication AD",
  "comprendre": "Un second contrôleur de domaine reçoit une copie de l'annuaire et la tient à jour par réplication : si le premier tombe, l'authentification continue.",
  "quand": "Ajout d'un contrôleur de domaine supplémentaire.",
  "attention": "Opération difficile à annuler ; redémarrage nécessaire.",
  "verifier": "`repadmin /replsummary` montre une réplication saine.",
  "voir": [
   "ws-script-dc",
   "ws-adds"
  ],
  "l": [
   {
    "b": "Promouvoir le serveur",
    "code": "Install-ADDSDomainController `\n    -DomainName \"afci.lab\" `\n    -SafeModeAdministratorPassword $SafeModePwd `\n    -Credential $PromotionCreds `\n    -InstallDns `\n    -NoGlobalCatalog:$false `\n    -SiteName \"Default-First-Site-Name\" `\n    -ReplicationSourceDC \"SRV-01.afci.lab\" `\n    -CreateDnsDelegation:$false `\n    -NoRebootOnCompletion:$false `\n    -Force",
    "q": "`$SafeModePwd` et `$PromotionCreds` se préparent avant (voir la procédure complète) ; `-NoGlobalCatalog:$false` : le serveur sera aussi catalogue global.",
    "r": "eleve",
    "w": "Redémarrage automatique en fin de promotion."
   },
   {
    "c": "repadmin /replsummary",
    "q": "Résumé de la réplication : aucune erreur attendue."
   },
   {
    "c": "Get-ADDomainController -Identity \"SRV-03\" | Format-List *",
    "q": "Propriétés du nouveau contrôleur."
   },
   {
    "c": "Resolve-DnsName afci.lab -Server 172.16.2.65",
    "q": "Le DNS du nouveau contrôleur répond-il pour le domaine ?"
   }
  ]
 },
 {
  "id": "ws-jonction",
  "d": "windows",
  "g": "Active Directory",
  "t": "Joindre un poste au domaine",
  "type": "procedure",
  "r": "moyen",
  "du": "2 min",
  "src": "Joindre un ordinateur au domaine",
  "quand": "Intégration de nouveaux postes dans le domaine.",
  "attention": "Redémarrage requis ; le DNS du poste doit pointer vers un contrôleur de domaine.",
  "voir": [
   "ws-groupes",
   "lx-ad"
  ],
  "l": [
   {
    "b": "Joindre et redémarrer",
    "code": "Add-Computer -DomainName \"afci.lab\" `\n    -Credential (Get-Credential -UserName \"AFCI\\Administrator\") `\n    -Restart",
    "r": "moyen"
   },
   {
    "c": "(Get-CimInstance Win32_ComputerSystem).Domain",
    "q": "Vérifie le domaine de la machine."
   },
   {
    "c": "Rename-Computer -NewName \"PC_Admin\" -Force -Restart:$false",
    "q": "Renomme sans redémarrer…"
   },
   {
    "c": "Add-Computer -DomainName \"afci.lab\" -Credential $Creds -Restart",
    "q": "…puis joint le domaine et redémarre une seule fois.",
    "fix": "`Add-Computer -NewName \"PC_Admin\"` fait les deux en une commande."
   }
  ]
 },
 {
  "id": "ws-dhcp",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Serveur DHCP Windows",
  "type": "procedure",
  "r": "moyen",
  "du": "5 min",
  "src": "Administration DHCP et DNS sous Windows Server · Créer un scope DHCP · Configuration DHCP avancée",
  "comprendre": "Dans un domaine, un serveur DHCP Windows doit être autorisé dans l'AD avant de distribuer des adresses. Une étendue (scope) définit la plage, puis ses options : passerelle (routeur), DNS, domaine.",
  "quand": "Mise en service d'un serveur DHCP.",
  "attention": "Définir les plages avant de configurer ; éviter les conflits avec les adresses fixes.",
  "verifier": "Un client reçoit une adresse de la plage avec les bonnes options (`ipconfig /all`).",
  "scenario": "Mise en service d'un nouveau serveur DHCP.",
  "voir": [
   "ws-dhcp-maintenance",
   "ws-failover",
   "rx-dhcp-cisco"
  ],
  "l": [
   {
    "c": "Install-WindowsFeature DHCP,DNS -IncludeManagementTools",
    "q": "1. Installe les rôles DHCP et DNS."
   },
   {
    "c": "Add-DhcpServerInDC -DnsName \"dc1.corp.example.com\" -IPAddress 192.168.1.1",
    "q": "2. Autorise le serveur DHCP dans l'AD."
   },
   {
    "b": "Autoriser (autre exemple)",
    "code": "Add-DhcpServerInDC `\n  -DnsName \"SRV-DHCP.afci.local\" `\n  -IPAddress 172.16.2.1",
    "fix": "Le nom se termine par afci.local alors que le domaine du lab est afci.lab : utiliser le nom complet réel du serveur."
   },
   {
    "c": "Restart-Computer -Force",
    "q": "Redémarre si nécessaire."
   },
   {
    "b": "3. Créer une étendue (modèle)",
    "code": "Add-DhcpServerv4Scope `\n    -Name \"[[NOM_SCOPE]]\" `\n    -StartRange [[DEBUT_PLAGE]] `\n    -EndRange [[FIN_PLAGE]] `\n    -SubnetMask [[MASQUE_SOUS_RESEAU]] `\n    -State Active"
   },
   {
    "b": "Exemple : bureau",
    "code": "Add-DhcpServerv4Scope `\n    -Name \"Scope-Bureau\" `\n    -StartRange 192.168.1.100 `\n    -EndRange 192.168.1.200 `\n    -SubnetMask 255.255.255.0 `\n    -State Active"
   },
   {
    "b": "Exemple : réseau principal",
    "code": "Add-DhcpServerv4Scope -Name \"Réseau Principal\" `\n                      -StartRange 192.168.1.100 -EndRange 192.168.1.200 `\n                      -SubnetMask 255.255.255.0 -State Active"
   },
   {
    "b": "4. Options de l'étendue",
    "code": "Set-DhcpServerv4OptionValue -ScopeId 192.168.1.0 `\n                           -DnsServer 192.168.1.1, 192.168.1.2 `\n                           -Router 192.168.1.1 `\n                           -DnsDomain \"corp.example.com\"",
    "q": "`-ScopeId` : l'adresse du réseau de l'étendue."
   },
   {
    "b": "Options (autre exemple)",
    "code": "Set-DhcpServerv4OptionValue `\n  -ScopeId 192.168.0.0 `\n  -Router 192.168.0.254 `\n  -DnsServer 172.16.2.1 `\n  -DnsDomain \"afci.lab\""
   },
   {
    "b": "5. Réservation",
    "code": "Add-DhcpServerv4Reservation -ScopeId 192.168.1.0 `\n                           -IPAddress 192.168.1.50 `\n                           -ClientId \"01-23-45-67-89-AB\" `\n                           -Description \"Serveur d'impression\"",
    "q": "`-ClientId` : l'adresse MAC de la machine, octets séparés par des tirets."
   },
   {
    "b": "Réservation (autre exemple)",
    "code": "Add-DhcpServerv4Reservation `\n  -ScopeId 192.168.0.0 `\n  -IPAddress 192.168.0.1 `\n  -ClientId \"[[00-00-00-0B-00-00]]\" `\n  -Name \"Reservation-PC-Admin\""
   },
   {
    "b": "6. Exclusions",
    "code": "Add-DhcpServerv4ExclusionRange -ScopeId 192.168.1.0 `\n                              -StartRange 192.168.1.1 `\n                              -EndRange 192.168.1.15",
    "q": "Adresses jamais distribuées (serveurs, imprimantes en adresse fixe)."
   }
  ]
 },
 {
  "id": "ws-dhcp-maintenance",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Maintenance et migration DHCP",
  "type": "commande",
  "r": "moyen",
  "du": "2 min",
  "src": "Administration DHCP et DNS sous Windows Server",
  "quand": "Maintenance courante et migration du DHCP.",
  "attention": "Sauvegarder avant toute modification.",
  "scenario": "Migration d'un serveur DHCP vers un nouveau serveur.",
  "voir": [
   "ws-dhcp"
  ],
  "l": [
   {
    "c": "Get-DhcpServerv4Scope",
    "q": "Étendues du serveur."
   },
   {
    "c": "Get-DhcpServerv4Lease -ScopeId 192.168.1.0",
    "q": "Baux actifs d'une étendue."
   },
   {
    "c": "Remove-DhcpServerv4Lease -IPAddress 192.168.1.105",
    "q": "Supprime un bail.",
    "r": "moyen"
   },
   {
    "c": "Backup-DhcpServer -Path \"C:\\DHCP_Backup\\\" -Force",
    "q": "Sauvegarde la configuration et la base DHCP."
   },
   {
    "c": "Restore-DhcpServer -Path \"C:\\DHCP_Backup\\\" -Force",
    "q": "La restaure.",
    "r": "moyen"
   },
   {
    "c": "Export-DhcpServer -File \"C:\\DHCP_Export.xml\" -Leases",
    "q": "Exporte configuration et baux (migration)."
   },
   {
    "c": "Import-DhcpServer -File \"C:\\DHCP_Export.xml\" -Leases",
    "q": "Les importe sur le nouveau serveur.",
    "fix": "`Import-DhcpServer` exige aussi `-BackupPath` (dossier de sauvegarde de la configuration existante)."
   },
   {
    "c": "Get-Service -Name DHCPServer | Select-Object Name,Status,StartType",
    "q": "État du service DHCP."
   },
   {
    "c": "Get-EventLog -LogName \"System\" -Source \"DHCPServer\" -Newest 50",
    "q": "Derniers événements du service."
   },
   {
    "b": "Script : exporter les baux expirés",
    "code": "$ExpiredLeases = Get-DhcpServerv4Lease -ScopeId 192.168.1.0 | Where-Object {$_.LeaseExpiryTime -lt (Get-Date)}\n$ExpiredLeases | Export-Csv -Path \"C:\\Reports\\ExpiredLeases.csv\" -NoTypeInformation"
   },
   {
    "b": "Script : migrer une étendue vers une nouvelle plage",
    "code": "$OldScope = Get-DhcpServerv4Scope -ScopeId 192.168.0.0\nAdd-DhcpServerv4Scope -Name $OldScope.Name `\n                     -StartRange 192.168.1.100 `\n                     -EndRange 192.168.1.200 `\n                     -SubnetMask $OldScope.SubnetMask\nGet-DhcpServerv4OptionValue -ScopeId $OldScope.ScopeId | ForEach-Object {\n    Set-DhcpServerv4OptionValue -ScopeId 192.168.1.0 -OptionId $_.OptionId -Value $_.Value\n}",
    "q": "Recrée l'étendue avec le même nom et le même masque, puis recopie ses options une à une."
   }
  ]
 },
 {
  "id": "ws-failover",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Basculement DHCP (failover)",
  "type": "procedure",
  "r": "moyen",
  "du": "2 min",
  "src": "Configuration DHCP Failover",
  "comprendre": "Deux serveurs DHCP partagent les mêmes étendues : en répartition de charge (LoadBalance), chacun répond à la moitié des clients ; si l'un tombe, l'autre continue d'attribuer des adresses.",
  "quand": "Haute disponibilité du DHCP.",
  "attention": "Les deux serveurs doivent être dans le même domaine, autorisés dans l'AD, et leurs horloges synchronisées.",
  "verifier": "Les clients reçoivent une adresse même si un serveur est arrêté.",
  "voir": [
   "ws-script-failover",
   "ws-dhcp"
  ],
  "l": [
   {
    "b": "Créer la relation de basculement",
    "code": "Add-DhcpServerv4Failover `\n    -Name \"Failover-SiteA-Scope\" `\n    -ScopeId 172.16.0.0 `\n    -PartnerServer \"SRV-03.afci.lab\" `\n    -ComputerName \"SRV-01.afci.lab\" `\n    -LoadBalancePercent 50 `\n    -MaxClientLeadTime 01:00:00",
    "q": "`-LoadBalancePercent 50` : moitié des clients pour chaque serveur ; `-MaxClientLeadTime` : durée maximale pendant laquelle un serveur seul peut prolonger un bail au-delà de ce que son partenaire connaît.",
    "r": "moyen"
   },
   {
    "c": "Get-DhcpServerv4Scope -ComputerName \"SRV-01.afci.lab\"",
    "q": "Étendues sur le premier serveur…"
   },
   {
    "c": "Get-DhcpServerv4Scope -ComputerName \"SRV-03.afci.lab\"",
    "q": "…et sur le second : elles doivent être identiques."
   },
   {
    "c": "Get-DhcpServerv4Failover -ComputerName \"SRV-01.afci.lab\"",
    "q": "État de la relation : partenaire et mode."
   }
  ]
 },
 {
  "id": "ws-dns",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Zones et enregistrements DNS",
  "type": "procedure",
  "r": "moyen",
  "du": "5 min",
  "src": "Administration DHCP et DNS sous Windows Server · Créer des enregistrements DNS",
  "comprendre": "Une zone principale contient les enregistrements d'un domaine ; une zone inverse traduit une adresse en nom (PTR). A associe un nom à une adresse, CNAME un alias à un nom, MX le serveur de messagerie du domaine.",
  "quand": "Mise en place d'un DNS interne d'entreprise.",
  "attention": "Structurer la zone avant de la créer.",
  "verifier": "`Resolve-DnsName serveur1.corp.example.com` renvoie la bonne adresse.",
  "scenario": "Mise en place d'un serveur DNS interne d'entreprise.",
  "voir": [
   "ws-dns-maintenance",
   "ws-dns-diag"
  ],
  "l": [
   {
    "b": "Zone principale intégrée à l'AD",
    "code": "Add-DnsServerPrimaryZone -Name \"corp.example.com\" `\n                        -ZoneFile \"corp.example.com.dns\" `\n                        -DynamicUpdate Secure",
    "r": "moyen",
    "fix": "Une zone stockée dans un fichier (`-ZoneFile`) n'accepte pas `-DynamicUpdate Secure`, réservé aux zones intégrées à l'AD : écrire `-ReplicationScope \"Domain\"` à la place de `-ZoneFile …`, ou garder le fichier avec `-DynamicUpdate NonsecureAndSecure`."
   },
   {
    "b": "Zone inverse",
    "code": "Add-DnsServerPrimaryZone -NetworkId \"192.168.1.0/24\" `\n                        -ZoneFile \"1.168.192.in-addr.arpa.dns\"",
    "q": "Le nom de zone inverse s'écrit à l'envers : 1.168.192.in-addr.arpa."
   },
   {
    "b": "Enregistrement A (avec son PTR)",
    "code": "Add-DnsServerResourceRecordA -Name \"serveur1\" `\n                           -ZoneName \"corp.example.com\" `\n                           -IPv4Address \"192.168.1.10\" `\n                           -CreatePtr",
    "q": "`-CreatePtr` crée en même temps l'enregistrement inverse."
   },
   {
    "b": "Enregistrement A (autre exemple)",
    "code": "Add-DnsServerResourceRecordA `\n    -Name \"srv04\" `\n    -ZoneName \"afci.lab\" `\n    -IPv4Address \"172.16.2.104\""
   },
   {
    "b": "Alias CNAME",
    "code": "Add-DnsServerResourceRecordCName -Name \"www\" `\n                               -HostNameAlias \"serveur1.corp.example.com\" `\n                               -ZoneName \"corp.example.com\""
   },
   {
    "b": "Alias CNAME (autre exemple)",
    "code": "Add-DnsServerResourceRecordCName `\n    -Name \"www\" `\n    -HostNameAlias \"srv01.afci.lab\" `\n    -ZoneName \"afci.lab\""
   },
   {
    "b": "Enregistrement MX",
    "code": "Add-DnsServerResourceRecordMX -Preference 10 `\n                             -Name \"@\" `\n                             -MailExchange \"mail.corp.example.com\" `\n                             -ZoneName \"corp.example.com\"",
    "q": "`@` : la racine du domaine ; `-Preference` : priorité (le plus petit est essayé en premier)."
   },
   {
    "c": "Get-DnsServerResourceRecord -ZoneName \"afci.lab\" -RRType A",
    "q": "Vérifie les enregistrements A."
   }
  ]
 },
 {
  "id": "ws-dns-maintenance",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Maintenance DNS : nettoyage, redirecteurs, sauvegarde",
  "type": "commande",
  "r": "moyen",
  "du": "3 min",
  "src": "Administration DHCP et DNS sous Windows Server",
  "quand": "Maintenance et optimisation du serveur DNS.",
  "attention": "Sauvegarder les zones avant toute modification majeure.",
  "scenario": "Nettoyage d'une zone polluée par des enregistrements obsolètes.",
  "plus": [
   [
    "Important",
    "Le nettoyage automatique évite la pollution de la zone."
   ]
  ],
  "voir": [
   "ws-dns"
  ],
  "l": [
   {
    "b": "Nettoyage automatique des enregistrements périmés",
    "code": "Set-DnsServerScavenging -ScavengingState $true `\n                       -RefreshInterval 7.00:00:00 `\n                       -NoRefreshInterval 7.00:00:00 `\n                       -ApplyOnAllZones",
    "q": "Un enregistrement dynamique non rafraîchi pendant 7 + 7 jours devient supprimable (format jours.heures:minutes:secondes)."
   },
   {
    "c": "Start-DnsServerScavenging -Force",
    "q": "Lance un nettoyage immédiat.",
    "r": "moyen"
   },
   {
    "c": "Set-DnsServerForwarder -IPAddress \"8.8.8.8\",\"8.8.4.4\" -PassThru",
    "q": "Redirecteurs : à qui le serveur pose les questions qu'il ne sait pas résoudre.",
    "fix": "L'ancienne fiche l'intitulait « Configurer le transfert de zone » : c'est un redirecteur. Le transfert de zone (copie vers un DNS secondaire) se règle avec `Set-DnsServerPrimaryZone -SecureSecondaries`."
   },
   {
    "b": "Portée de réplication de la partition DNS",
    "code": "Set-DnsServerDirectoryPartition -Name \"DomainDnsZones.corp.example.com\" `\n                               -ReplicationScope \"Domain\""
   },
   {
    "c": "Export-DnsServerZone -Name \"corp.example.com\" -FileName \"C:\\DNS_Backup\\corp.example.com.dns\"",
    "q": "Exporte la zone.",
    "fix": "Le fichier est écrit dans %windir%\\System32\\dns : `-FileName` attend un simple nom de fichier, sans chemin."
   },
   {
    "c": "Import-DnsServerZone -Name \"corp.example.com\" -FileName \"C:\\DNS_Backup\\corp.example.com.dns\"",
    "q": "Importe une zone.",
    "fix": "Cette commande n'existe pas dans le module DnsServer : une zone se recharge en recréant la zone avec `Add-DnsServerPrimaryZone -ZoneFile` (fichier placé dans System32\\dns)."
   }
  ]
 },
 {
  "id": "ws-dns-diag",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Diagnostic DHCP et DNS",
  "type": "depannage",
  "r": "faible",
  "du": "1 min",
  "src": "Administration DHCP et DNS sous Windows Server",
  "comprendre": "Méthode : vérifier le service, puis ses journaux, puis la résolution, puis la réplication entre contrôleurs.",
  "quand": "Diagnostic de problèmes DHCP ou DNS.",
  "verifier": "Identifier précisément l'origine du problème.",
  "scenario": "Les clients ne reçoivent pas d'adresse ou ne résolvent pas les noms.",
  "voir": [
   "ws-dhcp-maintenance",
   "ws-dns"
  ],
  "l": [
   {
    "c": "Resolve-DnsName -Name \"serveur1.corp.example.com\" -Type A",
    "q": "Le nom se résout-il ?"
   },
   {
    "b": "Requête DNS détaillée avec nslookup",
    "code": "nslookup\n> server 192.168.1.1\n> set type=MX\n> corp.example.com\n> exit",
    "q": "Mode interactif : choisit le serveur interrogé, le type d'enregistrement, puis pose la question."
   },
   {
    "c": "Repadmin /showrepl",
    "q": "État de la réplication de chaque partition."
   },
   {
    "c": "Repadmin /syncall /AdeP",
    "q": "Force la réplication vers tous les contrôleurs.",
    "o": [
     [
      "/A",
      "toutes les partitions"
     ],
     [
      "/d",
      "noms distinctifs"
     ],
     [
      "/e",
      "tous les sites"
     ],
     [
      "/P",
      "pousse les changements"
     ]
    ]
   },
   {
    "c": "netsh trace start scenario=NetConnection capture=yes tracefile=C:\\traces\\network.etl",
    "q": "Capture réseau intégrée…"
   },
   {
    "c": "netsh trace stop",
    "q": "…arrêtée quand le problème a été reproduit."
   }
  ]
 },
 {
  "id": "ws-dns-securite",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Sécuriser DHCP et DNS",
  "type": "commande",
  "r": "moyen",
  "du": "2 min",
  "src": "Administration DHCP et DNS sous Windows Server",
  "quand": "Renforcement de la sécurité des services réseau.",
  "attention": "Tester soigneusement avant le déploiement en production.",
  "scenario": "Sécurisation de DHCP et DNS contre les attaques.",
  "voir": [
   "ws-dns"
  ],
  "l": [
   {
    "b": "Le DHCP met à jour le DNS pour ses clients",
    "code": "Set-DhcpServerv4DnsSetting -DynamicUpdates \"Always\" `\n                          -DeleteDnsRRonLeaseExpiry $true `\n                          -UpdateDnsRRForOlderClients $true",
    "q": "Enregistre les clients dans le DNS, y compris les anciens, et supprime leurs enregistrements à l'expiration du bail."
   },
   {
    "c": "Set-DnsServerZoneSigning -Name \"corp.example.com\" -Sign",
    "q": "Signe la zone avec DNSSEC.",
    "fix": "Cette commande n'existe pas dans le module DnsServer : signer une zone se fait avec `Invoke-DnsServerZoneSign -ZoneName \"corp.example.com\" -SignWithDefault`."
   },
   {
    "b": "Bloquer un domaine malveillant",
    "code": "Add-DnsServerQueryResolutionPolicy -Name \"BlockMaliciousDomains\" `\n                                 -Action DENY `\n                                 -FQDN \"EQ,*.malicious.com\" `\n                                 -PassThru",
    "q": "Politique de résolution : toute question pour *.malicious.com est refusée."
   },
   {
    "b": "Mises à jour dynamiques sécurisées uniquement",
    "code": "Set-DnsServerPrimaryZone -Name \"corp.example.com\" `\n                        -DynamicUpdate Secure",
    "q": "Seules les machines authentifiées du domaine peuvent enregistrer leur nom (zone intégrée à l'AD)."
   }
  ]
 },
 {
  "id": "ws-dns-audit",
  "d": "windows",
  "g": "DHCP et DNS",
  "t": "Auditer les enregistrements DNS",
  "type": "commande",
  "r": "faible",
  "du": "1 min",
  "src": "Administration DHCP et DNS sous Windows Server",
  "quand": "Audit mensuel des services réseau.",
  "plus": [
   [
    "Utilisation",
    "Planifier l'exécution régulière de ces scripts."
   ]
  ],
  "voir": [
   "ws-dns-maintenance"
  ],
  "l": [
   {
    "b": "Afficher les enregistrements A dans une grille",
    "code": "$DNSRecords = Get-DnsServerResourceRecord -ZoneName \"corp.example.com\" -RRType \"A\"\n$DNSRecords | Select-Object HostName,RecordType,Timestamp | Out-GridView",
    "q": "`Timestamp` vide = enregistrement statique ; une date ancienne = candidat au nettoyage. Out-GridView ouvre une fenêtre filtrable."
   }
  ]
 },
 {
  "id": "ws-gpo",
  "d": "windows",
  "g": "GPO et LAPS",
  "t": "Créer, lier et régler une GPO",
  "type": "procedure",
  "r": "moyen",
  "du": "5 min",
  "src": "Administration Windows Server avec PowerShell · Créer et lier une GPO · Configurer GPO via registre",
  "comprendre": "Une GPO est un ensemble de réglages ; liée à une OU, elle s'applique aux utilisateurs ou ordinateurs qu'elle contient. `Set-GPRegistryValue` règle une valeur de registre dans la GPO.",
  "quand": "Déploiement de stratégies sur les postes.",
  "attention": "Tester sur une OU de test d'abord : une GPO peut toucher des centaines de machines.",
  "verifier": "`gpresult /r` sur un poste liste la GPO appliquée.",
  "scenario": "Déploiement de politiques de sécurité sur tous les postes.",
  "voir": [
   "ws-laps"
  ],
  "l": [
   {
    "c": "New-GPO -Name \"Verrouillage Station\" -Comment \"Stratégie de sécurité de base\"",
    "q": "1. Crée une GPO."
   },
   {
    "c": "New-GPLink -Name \"Verrouillage Station\" -Target \"OU=Utilisateurs,DC=corp,DC=example,DC=com\"",
    "q": "2. La lie à une OU."
   },
   {
    "b": "3. Exemple de réglage : interdire le Gestionnaire des tâches",
    "code": "Set-GPRegistryValue -Name \"Verrouillage Station\" -Key \"HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\" `\n                    -ValueName \"DisableTaskMgr\" -Type DWord -Value 1",
    "fix": "DisableTaskMgr est un réglage utilisateur : il se place sous HKCU (`HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System`). Sous HKLM, il n'a pas d'effet."
   },
   {
    "c": "Invoke-GPUpdate -Computer \"CLIENT01\" -Force",
    "q": "4. Applique tout de suite sur un poste (sinon jusqu'à 90 minutes)."
   },
   {
    "b": "GPO pour Windows LAPS",
    "code": "New-GPO -Name \"GPO-SEC-Windows-LAPS-Ordinateurs\" `\n    -Comment \"Gestion automatique des mots de passe admin locaux via Windows LAPS\""
   },
   {
    "b": "La lier à l'OU Ordinateurs",
    "code": "New-GPLink `\n    -Name \"GPO-SEC-Windows-LAPS-Ordinateurs\" `\n    -Target \"OU=Ordinateurs,DC=afci,DC=lab\" `\n    -LinkEnabled Yes"
   },
   {
    "c": "Get-GPO -All | Where-Object { $_.DisplayName -like \"*LAPS*\" }",
    "q": "Vérifie que la GPO existe."
   }
  ]
 },
 {
  "id": "ws-laps",
  "d": "windows",
  "g": "GPO et LAPS",
  "t": "Windows LAPS : mots de passe administrateur local",
  "type": "procedure",
  "r": "eleve",
  "du": "15 min",
  "src": "Déploiement Windows LAPS · Configurer GPO via registre",
  "comprendre": "Windows LAPS donne à chaque poste un mot de passe d'administrateur local unique, changé automatiquement et stocké dans l'AD. Un attaquant qui vole le mot de passe d'une machine ne peut plus l'utiliser sur toutes les autres.",
  "quand": "Gestion automatique des mots de passe administrateur locaux.",
  "attention": "Opération sensible : droits d'administrateur d'entreprise et du schéma.",
  "verifier": "`Get-LapsADPassword -Identity CLIENT01 -AsPlainText` affiche le mot de passe géré (compte autorisé).",
  "voir": [
   "ws-script-laps",
   "ws-gpo"
  ],
  "l": [
   {
    "c": "Get-WindowsCapability -Name RSAT*LAPS* -Online",
    "q": "1. Cherche les outils LAPS installables.",
    "fix": "Sur Windows Server 2019 et suivants à jour (avril 2023), le module LAPS est intégré : cette étape peut ne rien trouver, ce qui est normal."
   },
   {
    "c": "Add-WindowsCapability -Online -Name Rsat.Laps.Tools~~~~0.0.1.0",
    "q": "Les installe si nécessaire."
   },
   {
    "c": "Import-Module LAPS",
    "q": "Charge le module."
   },
   {
    "c": "Update-LapsADSchema",
    "q": "2. Ajoute au schéma AD les attributs de LAPS (une seule fois par forêt).",
    "r": "eleve",
    "w": "Modification du schéma : irréversible, demande les droits d'administrateur du schéma."
   },
   {
    "c": "Set-LapsADComputerSelfPermission -Identity \"OU=Ordinateurs,DC=afci,DC=lab\"",
    "q": "3. Autorise les ordinateurs de l'OU à écrire leur propre mot de passe."
   },
   {
    "b": "4. Qui peut lire les mots de passe",
    "code": "Set-LapsADReadPasswordPermission `\n    -Identity \"OU=Ordinateurs,DC=afci,DC=lab\" `\n    -AllowedPrincipals \"GG_IT_Admin\""
   },
   {
    "c": "$LAPSRegistryKey = \"HKLM\\Software\\Microsoft\\Policies\\LAPS\"",
    "q": "5. Clé de stratégie de LAPS…"
   },
   {
    "c": "$GPOName = \"GPO-SEC-Windows-LAPS-Ordinateurs\"",
    "q": "…et GPO à régler."
   },
   {
    "b": "Sauvegarde dans l'Active Directory",
    "code": "Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"BackupDirectory\" -Type DWord -Value 1",
    "r": "moyen",
    "fix": "Pour LAPS, BackupDirectory = 1 sauvegarde dans Entra ID (Azure AD) et 2 dans l'Active Directory : pour un domaine local, mettre `-Value 2`."
   },
   {
    "b": "Durée de validité (30 jours)",
    "code": "Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"PasswordAgeDays\" -Type DWord -Value 30"
   },
   {
    "b": "Longueur du mot de passe",
    "code": "Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"PasswordLength\" -Type DWord -Value 14"
   }
  ]
 },
 {
  "id": "ws-partages",
  "d": "windows",
  "g": "Partages",
  "t": "Serveur de fichiers : dossiers, NTFS et SMB",
  "type": "procedure",
  "r": "moyen",
  "du": "10 min",
  "src": "Installer Serveur de Fichiers · Créer l'arborescence et les partages · Créer les partages SMB",
  "comprendre": "Un partage a deux couches de droits : SMB (accès par le réseau) et NTFS (accès au fichier). Le droit effectif est le plus restrictif des deux. Bonne pratique : droits NTFS précis par groupes, droits SMB simples.",
  "quand": "Mise en place d'un serveur de fichiers.",
  "attention": "Les permissions NTFS et SMB se cumulent : le plus restrictif l'emporte.",
  "verifier": "Accès au partage depuis un client du domaine, avec les droits attendus.",
  "voir": [
   "ws-groupes",
   "ws-nfs"
  ],
  "l": [
   {
    "c": "Install-WindowsFeature FS-FileServer -IncludeManagementTools",
    "q": "1. Installe le rôle Serveur de fichiers."
   },
   {
    "c": "Get-WindowsFeature FS-FileServer | Select-Object Name, Installed",
    "q": "Vérifie l'installation."
   },
   {
    "b": "2. Arborescence",
    "code": "New-Item -ItemType Directory -Path \"C:\\Shares\\Commun\" -Force\nNew-Item -ItemType Directory -Path \"C:\\Shares\\Formation\" -Force\nNew-Item -ItemType Directory -Path \"C:\\Shares\\Administration\" -Force"
   },
   {
    "b": "3. Retirer les droits NTFS hérités",
    "code": "$Folders = @(\"C:\\Shares\\Commun\", \"C:\\Shares\\Formation\", \"C:\\Shares\\Administration\")\nforeach ($folder in $Folders) {\n    icacls $folder /inheritance:r\n    icacls $folder /remove \"Users\"\n}",
    "q": "`/inheritance:r` coupe l'héritage et retire les droits hérités ; on retire ensuite le groupe Users.",
    "r": "moyen",
    "w": "Sur un Windows en français, le groupe s'appelle « Utilisateurs » : `icacls /remove \"Users\"` ne trouve rien. Le SID `*S-1-5-32-545` marche dans toutes les langues."
   },
   {
    "b": "4. Droits NTFS par groupes",
    "code": "icacls \"C:\\Shares\\Commun\" /grant `\n  \"AFCI\\LD-FS-Commun-F:(OI)(CI)(F)\" `\n  \"AFCI\\DL-FS-Commun-RW:(OI)(CI)(M)\" `\n  \"AFCI\\DL-FS-Commun-R:(OI)(CI)(RX)\"",
    "q": "`(OI)(CI)` : hérité par les fichiers et sous-dossiers ; F = contrôle total, M = modification, RX = lecture et exécution.",
    "fix": "Deux groupes s'appellent ici `DL-FS-…` alors qu'ils sont créés sous le nom `LD-FS-…` : icacls échoue sur des groupes inexistants. Écrire `AFCI\\LD-FS-Commun-RW` et `AFCI\\LD-FS-Commun-R`."
   },
   {
    "b": "5. Partages SMB",
    "code": "New-SmbShare -Name \"Commun$\" `\n  -Path \"C:\\Shares\\Commun\" `\n  -ChangeAccess \"AFCI\\LD-FS-Commun-RW\" `\n  -ReadAccess \"AFCI\\LD-FS-Commun-R\" `\n  -FullAccess \"AFCI\\LD-FS-Administration-F\"\n\nNew-SmbShare -Name \"Formation$\" `\n  -Path \"C:\\Shares\\Formation\" `\n  -ChangeAccess \"AFCI\\LD-FS-Formation-RW\" `\n  -ReadAccess \"AFCI\\LD-FS-Formation-R\" `\n  -FullAccess \"AFCI\\LD-FS-Administration-F\"",
    "q": "Le `$` final masque le partage dans le voisinage réseau (il reste accessible par son chemin)."
   },
   {
    "c": "Get-SmbShareAccess Commun$",
    "q": "Vérifie les droits SMB…"
   },
   {
    "c": "Get-SmbShareAccess Formation$",
    "q": "…de chaque partage."
   }
  ]
 },
 {
  "id": "ws-nfs",
  "d": "windows",
  "g": "Partages",
  "t": "Monter un partage NFS sous Windows",
  "type": "commande",
  "r": "moyen",
  "du": "2 min",
  "src": "Montage de partage NFS",
  "comprendre": "Windows sait monter des partages NFS (TrueNAS, Linux) avec la fonctionnalité « Client pour NFS » : Paramètres → Applications → Fonctionnalités facultatives, ou `Enable-WindowsOptionalFeature -Online -FeatureName ServicesForNFS-ClientOnly`.",
  "quand": "Accès à des partages NFS depuis Windows.",
  "attention": "Prérequis : fonctionnalité « Client pour NFS » installée (éditions Pro, Entreprise ou Server).",
  "verifier": "Le lecteur Z: montre le contenu du partage.",
  "scenario": "Accès à un partage TrueNAS depuis Windows.",
  "voir": [
   "lx-nfs"
  ],
  "l": [
   {
    "c": "mount -o anon 192.168.100.10:/mnt/tank/vmbackups Z:",
    "q": "Monte le partage en anonyme sur le lecteur Z: (invite de commandes, pas PowerShell, où `mount` est un autre outil).",
    "o": [
     [
      "-o anon",
      "accès anonyme"
     ]
    ]
   },
   {
    "c": "mount -o user=mon_user,password=mon_mdp 192.168.100.10:/mnt/tank/vmbackups Z:",
    "q": "Avec authentification.",
    "fix": "Le client NFS de Windows ne connaît pas `-o user=…,password=…` : la syntaxe est `mount -u:mon_user -p:* 192.168.100.10:/mnt/tank/vmbackups Z:` (`*` demande le mot de passe)."
   },
   {
    "c": "umount Z:",
    "q": "Démonte le lecteur."
   }
  ]
 },
 {
  "id": "ws-rdp",
  "d": "windows",
  "g": "Accès distant",
  "t": "Activer le Bureau à distance",
  "type": "commande",
  "r": "moyen",
  "du": "15 s",
  "src": "Configurer Remote Desktop",
  "quand": "Accès à distance à un serveur Windows.",
  "attention": "Sécuriser RDP : NLA activé, utilisateurs limités, jamais exposé directement sur Internet.",
  "verifier": "Connexion RDP réussie (`mstsc /v:serveur`).",
  "voir": [
   "ws-remoting"
  ],
  "l": [
   {
    "b": "Autoriser les connexions RDP",
    "code": "Set-ItemProperty -Path \"HKLM:\\System\\CurrentControlSet\\Control\\Terminal Server\" `\n                 -Name \"fDenyTSConnections\" -Value 0",
    "r": "moyen",
    "fix": "L'ancienne page doublait les barres obliques inverses du chemin (`HKLM:\\\\System\\\\…`), un reste d'échappement : le chemin correct n'en a qu'une."
   },
   {
    "c": "Enable-NetFirewallRule -DisplayGroup \"Remote Desktop\"",
    "q": "Ouvre le port 3389 dans le pare-feu.",
    "fix": "Sur un Windows en français : `-DisplayGroup \"Bureau à distance\"`."
   },
   {
    "c": "Add-LocalGroupMember -Group \"Remote Desktop Users\" -Member \"[[NOM_UTILISATEUR]]\"",
    "q": "Autorise un utilisateur.",
    "fix": "Sur un Windows en français : `-Group \"Utilisateurs du Bureau à distance\"`."
   }
  ]
 },
 {
  "id": "ws-remoting",
  "d": "windows",
  "g": "Accès distant",
  "t": "PowerShell Remoting (WinRM)",
  "type": "commande",
  "r": "moyen",
  "du": "5 min",
  "src": "Configurer PowerShell Remoting · Exécution de commandes à distance",
  "comprendre": "PowerShell Remoting exécute des commandes sur d'autres machines via WinRM (HTTP 5985, HTTPS 5986). Dans un domaine, Kerberos authentifie ; hors domaine, il faut déclarer les machines de confiance (TrustedHosts).",
  "quand": "Administration centralisée de plusieurs serveurs.",
  "attention": "En production, sécuriser WinRM avec HTTPS.",
  "verifier": "La commande s'exécute correctement sur l'hôte distant.",
  "voir": [
   "ws-rdp"
  ],
  "l": [
   {
    "c": "Enable-PSRemoting -Force",
    "q": "Active WinRM et ouvre le pare-feu."
   },
   {
    "c": "Set-Item WSMan:\\localhost\\Client\\TrustedHosts -Value \"[[IP_PC_ADMIN]]\" -Force",
    "q": "Hors domaine : déclare une machine de confiance.",
    "r": "moyen",
    "w": "Ne pas mettre `*` : n'importe quelle machine deviendrait de confiance."
   },
   {
    "c": "winrm quickconfig",
    "q": "Configuration rapide de WinRM (vérifie service et écouteur)."
   },
   {
    "c": "Enter-PSSession -ComputerName \"SRV-01\" -Credential (Get-Credential)",
    "q": "Session interactive sur le serveur."
   },
   {
    "b": "Exécuter une commande à distance",
    "code": "Invoke-Command -ComputerName \"SRV-01\" -ScriptBlock {\n    Get-Service | Where-Object {$_.Status -eq \"Running\"}\n}"
   },
   {
    "b": "Créer un partage à distance",
    "code": "Invoke-Command -ComputerName \"SRV-01\" -ScriptBlock {\n    New-Item -Path \"C:\\Partages\\Test\" -ItemType Directory -Force\n    New-SmbShare -Name \"TestShare\" -Path \"C:\\Partages\\Test\" -FullAccess \"Administrateurs\"\n}",
    "q": "Le bloc entier s'exécute sur SRV-01 ; « Administrateurs » est le nom du groupe sur un Windows en français."
   }
  ]
 },
 {
  "id": "ws-rras",
  "d": "windows",
  "g": "RRAS et IPAM",
  "t": "Installer RRAS (routage)",
  "type": "procedure",
  "r": "eleve",
  "du": "5 min",
  "src": "Installer et configurer RRAS · Commandes Réseau PowerShell (Windows)",
  "comprendre": "RRAS (Routage et accès à distance) fait d'un Windows Server un routeur, un serveur VPN ou un NAT.",
  "quand": "Configuration d'un serveur comme routeur.",
  "attention": "Un redémarrage est nécessaire après l'installation.",
  "voir": [
   "ws-script-rras",
   "ws-nat",
   "ws-relais"
  ],
  "l": [
   {
    "c": "Install-WindowsFeature RemoteAccess, Routing -IncludeManagementTools",
    "q": "1. Installe le rôle avec le routage."
   },
   {
    "c": "Install-WindowsFeature RemoteAccess -IncludeManagementTools",
    "q": "Variante : rôle Accès à distance seul."
   },
   {
    "c": "Install-RemoteAccess -VpnType RoutingOnly",
    "q": "2. Configure RRAS en routeur uniquement (sans VPN)."
   },
   {
    "c": "Set-Service RemoteAccess -StartupType Automatic",
    "q": "3. Démarrage automatique…"
   },
   {
    "c": "Start-Service RemoteAccess",
    "q": "…et démarrage du service."
   },
   {
    "b": "Redirection de port (NAT statique)",
    "code": "Add-NetNatStaticMapping -NatName \"CorpNAT\" -Protocol TCP -ExternalIPAddress 203.0.113.25 `\n                       -InternalIPAddress 192.168.1.50 -InternalPort 3389 -ExternalPort 3389",
    "q": "Redirige le port 3389 de l'adresse publique vers une machine interne.",
    "r": "eleve",
    "w": "Exposer RDP (3389) sur Internet est une cible d'attaque majeure : passer par un VPN ou une passerelle RDS.",
    "fix": "`Add-NetNatStaticMapping` vise un NAT WinNAT créé par `New-NetNat -Name \"CorpNAT\"`, pas le NAT de RRAS."
   }
  ]
 },
 {
  "id": "ws-ipam",
  "d": "windows",
  "g": "RRAS et IPAM",
  "t": "IPAM : gestion centralisée des adresses",
  "type": "procedure",
  "r": "moyen",
  "du": "15 min",
  "src": "Déploiement IPAM",
  "comprendre": "IPAM découvre les contrôleurs, serveurs DHCP et DNS du domaine, puis centralise le suivi des plages d'adresses. Le provisionnement par GPO donne au serveur IPAM les droits nécessaires sur chaque serveur géré.",
  "quand": "Gestion centralisée des adresses IP d'un environnement Windows.",
  "attention": "La découverte prend plusieurs heures : attendre avant de configurer.",
  "voir": [
   "ws-script-ipam"
  ],
  "l": [
   {
    "c": "Install-WindowsFeature IPAM -IncludeManagementTools",
    "q": "1. Installe IPAM."
   },
   {
    "c": "Add-WindowsCapability -Online -Name Rsat.GroupPolicy.Management.Tools~~~~0.0.1.0",
    "q": "2. Installe la console de gestion des GPO."
   },
   {
    "b": "3. Provisionnement par GPO",
    "code": "Invoke-IpamGpoProvisioning `\n    -Domain \"afci.lab\" `\n    -GpoPrefixName \"IPAM_AFCI\" `\n    -IpamServerFqdn \"SRV-01.afci.lab\""
   },
   {
    "c": "Start-ScheduledTask -TaskPath \"\\Microsoft\\Windows\\IPAM\\\" -TaskName \"ServerDiscovery\"",
    "q": "4. Lance la découverte des serveurs."
   }
  ]
 },
 {
  "id": "ws-script-rras",
  "d": "windows",
  "g": "Procédures complètes",
  "t": "Script : serveur routeur RRAS",
  "type": "procedure",
  "r": "eleve",
  "du": "5 min",
  "src": "Script complet : Configuration RRAS avec NAT",
  "quand": "Configuration complète d'un serveur comme routeur.",
  "attention": "Adapter les adresses et les numéros d'interfaces à la topologie.",
  "verifier": "Le trafic passe entre les réseaux.",
  "voir": [
   "ws-rras"
  ],
  "l": [
   {
    "b": "Configuration complète (exemple RT1)",
    "code": "# 1. Installer les rôles nécessaires\nInstall-WindowsFeature RemoteAccess, Routing -IncludeManagementTools\nRestart-Computer -Force\n\n# 2. Activer le service RRAS\nInstall-RemoteAccess -VpnType RoutingOnly\n\n# 3. Démarrer et configurer le service\nSet-Service RemoteAccess -StartupType Automatic\nStart-Service RemoteAccess\n\n# 4. Configurer les interfaces (exemple pour RT1)\n# Interface WAN (vers Internet)\nNew-NetIPAddress -InterfaceIndex 1 -IPAddress 172.16.2.141 -PrefixLength 28 -DefaultGateway 172.16.2.142\n\n# Interface LAN (utilisateurs)\nNew-NetIPAddress -InterfaceIndex 2 -IPAddress 172.16.1.254 -PrefixLength 24\n\n# Interface Serveurs\nNew-NetIPAddress -InterfaceIndex 5 -IPAddress 172.16.2.62 -PrefixLength 26\n\n# 5. Configurer les routes statiques\nNew-NetRoute -DestinationPrefix \"172.16.0.0/24\" -NextHop \"172.16.2.140\" -InterfaceIndex 2\nNew-NetRoute -DestinationPrefix \"172.16.2.0/26\" -NextHop \"172.16.2.140\" -InterfaceIndex 2\n\n# 6. Activer le forwarding IP\nSet-NetIPInterface -InterfaceAlias \"Ethernet\" -Forwarding Enabled\nSet-NetIPInterface -InterfaceAlias \"Ethernet 2\" -Forwarding Enabled\n\n# 7. Configurer DHCP Relay (optionnel)\nnetsh routing ip relay install\nnetsh routing ip relay add dhcpserver 172.16.2.1\n\n# 8. Activer les règles de pare-feu nécessaires\nEnable-NetFirewallRule -DisplayGroup \"File and Printer Sharing\"\nEnable-NetFirewallRule -DisplayGroup \"Remote Service Management\"\n\nWrite-Host \"Configuration RRAS terminée avec succès!\" -ForegroundColor Green",
    "r": "eleve",
    "w": "`Restart-Computer` à l'étape 1 coupe le script : lancer les étapes 1, puis 2 à 8 après le redémarrage.",
    "fix": "Malgré son titre « RRAS avec NAT », le script ne configure pas de NAT : pour cela, ajouter l'interface WAN au NAT de RRAS (console Routage et accès distant, ou `netsh routing ip nat add interface \"Ethernet\" full`)."
   }
  ]
 },
 {
  "id": "ws-script-dc",
  "d": "windows",
  "g": "Procédures complètes",
  "t": "Script : promotion en contrôleur de domaine répliqué",
  "type": "procedure",
  "r": "eleve",
  "du": "10-30 min",
  "src": "Script complet : Promotion en DC répliqué",
  "quand": "Ajout d'un contrôleur de domaine répliqué dans un domaine existant.",
  "attention": "Opération irréversible en pratique ; redémarrage nécessaire.",
  "verifier": "`repadmin /replsummary` montre une réplication saine.",
  "voir": [
   "ws-dc-replique"
  ],
  "l": [
   {
    "b": "Promouvoir SRV-03",
    "code": "# Variables de configuration\n$ServerName = \"SRV-03\"\n$DomainName = \"afci.lab\"\n$DomainNetbios = \"AFCI\"\n$ServerIP = \"172.16.2.65\"\n$ServerGateway = \"172.16.2.126\"\n$PrimaryDNS = \"172.16.2.1\"\n$SecondaryDNS = \"8.8.8.8\"\n\n# 1. Configuration réseau\n$Adapter = Get-NetAdapter -Physical | Where-Object {$_.Status -eq 'Up'} | Select-Object -First 1\nSet-NetIPInterface -InterfaceIndex $Adapter.InterfaceIndex -Dhcp Disabled\nNew-NetIPAddress -InterfaceIndex $Adapter.InterfaceIndex `\n    -IPAddress $ServerIP `\n    -PrefixLength 26 `\n    -DefaultGateway $ServerGateway\nSet-DnsClientServerAddress -InterfaceIndex $Adapter.InterfaceIndex `\n    -ServerAddresses @($PrimaryDNS, $SecondaryDNS)\n\n# 2. Renommage du serveur\nRename-Computer -NewName $ServerName -Force -Restart:$false\n\n# 3. Jonction au domaine (si nécessaire)\n$CurrentDomain = (Get-CimInstance Win32_ComputerSystem).Domain\nif ($CurrentDomain -ne $DomainName) {\n    $Creds = Get-Credential -UserName \"$DomainNetbios\\Administrator\"\n    Add-Computer -DomainName $DomainName -Credential $Creds -Force -Restart\n    exit 0\n}\n\n# 4. Installation des rôles AD\nInstall-WindowsFeature AD-Domain-Services, DNS -IncludeManagementTools\n\n# 5. Découverte du DC existant\n$SourceDC_FQDN = (Resolve-DnsName -Name $PrimaryDNS -Type PTR).NameHost\nif ([string]::IsNullOrEmpty($SourceDC_FQDN)) {\n    $SourceDC_FQDN = \"SRV-01.$DomainName\"\n}\n\n# 6. Promotion en DC répliqué\n$SafeModePwd = Read-Host -AsSecureString -Prompt \"Mot de passe SAFE MODE\"\n$PromotionCreds = Get-Credential -UserName \"$DomainNetbios\\Administrator\"\n\nInstall-ADDSDomainController `\n    -DomainName $DomainName `\n    -SafeModeAdministratorPassword $SafeModePwd `\n    -Credential $PromotionCreds `\n    -InstallDns `\n    -NoGlobalCatalog:$false `\n    -SiteName \"Default-First-Site-Name\" `\n    -ReplicationSourceDC $SourceDC_FQDN `\n    -CreateDnsDelegation:$false `\n    -NoRebootOnCompletion:$false `\n    -Force\n\nWrite-Host \"Promotion réussie! Redémarrage en cours...\" -ForegroundColor Green",
    "q": "Le script se lance deux fois : la première fois, il configure le réseau, renomme et joint le domaine puis redémarre (`exit 0`) ; la seconde, il promeut le serveur.",
    "r": "eleve",
    "w": "DNS secondaire 8.8.8.8 sur un contrôleur de domaine : en cas de panne du DNS interne, les recherches du domaine partent sur Internet et échouent. Préférer un second DNS interne."
   }
  ]
 },
 {
  "id": "ws-script-failover",
  "d": "windows",
  "g": "Procédures complètes",
  "t": "Script : basculement DHCP entre deux serveurs",
  "type": "procedure",
  "r": "moyen",
  "du": "5 min",
  "src": "Script complet : Configuration DHCP Failover",
  "quand": "Haute disponibilité du service DHCP.",
  "attention": "Les deux serveurs doivent être dans le même domaine.",
  "verifier": "Les clients reçoivent une adresse même si un serveur DHCP est arrêté.",
  "voir": [
   "ws-failover"
  ],
  "l": [
   {
    "b": "Failover entre SRV-01 et SRV-03",
    "code": "# 1. Installer le rôle DHCP sur SRV-03 (si nécessaire)\nInstall-WindowsFeature -Name DHCP -IncludeManagementTools\n\n# 2. Autoriser le service dans le pare-feu\nnetsh advfirewall firewall add rule name=\"DHCP Server\" dir=in action=allow protocol=UDP localport=67,68\n\n# 3. Redémarrer le service\nRestart-Service DHCPServer -Force\nSet-Service -Name DHCPServer -StartupType Automatic\n\n# 4. Configuration du failover pour le scope Site A\nAdd-DhcpServerv4Failover `\n    -Name \"Failover-SiteA-Scope\" `\n    -ScopeId 172.16.0.0 `\n    -PartnerServer \"SRV-03.afci.lab\" `\n    -ComputerName \"SRV-01.afci.lab\" `\n    -LoadBalancePercent 50 `\n    -MaxClientLeadTime 01:00:00\n\n# 5. Configuration du failover pour le scope Site B\nAdd-DhcpServerv4Failover `\n    -Name \"Failover-SiteB-Scope\" `\n    -ScopeId 172.16.1.0 `\n    -PartnerServer \"SRV-03.afci.lab\" `\n    -ComputerName \"SRV-01.afci.lab\" `\n    -LoadBalancePercent 50 `\n    -MaxClientLeadTime 01:00:00\n\n# 6. Vérification des scopes\nWrite-Host \"=== Scopes sur SRV-01 ===\" -ForegroundColor Cyan\nGet-DhcpServerv4Scope -ComputerName \"SRV-01.afci.lab\" | Format-Table ScopeId, Name, State\n\nWrite-Host \"`n=== Scopes sur SRV-03 ===\" -ForegroundColor Cyan\nGet-DhcpServerv4Scope -ComputerName \"SRV-03.afci.lab\" | Format-Table ScopeId, Name, State\n\nWrite-Host \"`n=== État du failover ===\" -ForegroundColor Cyan\nGet-DhcpServerv4Failover -ComputerName \"SRV-01.afci.lab\" | Format-Table Name, PartnerServer, Mode\n\nWrite-Host \"`nConfiguration DHCP Failover terminée avec succès!\" -ForegroundColor Green",
    "q": "DHCP utilise UDP 67 (serveur) et 68 (client). `` `n `` dans les messages : retour à la ligne en PowerShell."
   }
  ]
 },
 {
  "id": "ws-script-ipam",
  "d": "windows",
  "g": "Procédures complètes",
  "t": "Script : déploiement IPAM complet",
  "type": "procedure",
  "r": "moyen",
  "du": "15 min",
  "src": "Script complet : Déploiement IPAM",
  "quand": "Gestion centralisée des adresses IP d'un environnement Windows.",
  "attention": "La découverte prend plusieurs heures.",
  "verifier": "Les serveurs apparaissent dans la console IPAM avec l'état « Gérable ».",
  "voir": [
   "ws-ipam"
  ],
  "l": [
   {
    "b": "Déploiement IPAM en mode GPO",
    "code": "# 1. Installation IPAM\nInstall-WindowsFeature IPAM -IncludeManagementTools\nRestart-Computer\n\n# 2. Installer RSAT GPMC pour GPO\nAdd-WindowsCapability -Online -Name Rsat.GroupPolicy.Management.Tools~~~~0.0.1.0\nAdd-WindowsCapability -Online -Name Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0\n\n# 3. Importer les modules\nImport-Module GroupPolicy\nImport-Module ActiveDirectory\nImport-Module IpamServer\n\n# 4. Provisionnement IPAM via GPO\nInvoke-IpamGpoProvisioning `\n    -Domain \"afci.lab\" `\n    -GpoPrefixName \"IPAM_AFCI\" `\n    -IpamServerFqdn \"SRV-01.afci.lab\"\n\n# 5. Démarrer la découverte\nStart-ScheduledTask -TaskPath \"\\Microsoft\\Windows\\IPAM\\\" -TaskName \"ServerDiscovery\"\n\n# 6. Attendre la découverte (2-4 heures)\nWrite-Host \"Découverte en cours (2 à 4 heures)...\" -ForegroundColor Yellow\nWrite-Host \"Les serveurs DC/DHCP/DNS seront découverts automatiquement\" -ForegroundColor White\n\n# 7. Vérifier l'état de découverte (après attente)\nWrite-Host \"`n=== État des serveurs découverts ===\" -ForegroundColor Cyan\nGet-IpamServerInventory | Format-Table ServerFqdn, ServiceType, ManageabilityStatus\n\n# 8. Configuration de la structure réseau (post-découverte)\nAdd-IpamBlock -NetworkId \"172.16.0.0/16\" -Description \"Infrastructure AFCI\" -Owner \"IT-AFCI\"\n\nAdd-IpamSubnet -NetworkId \"172.16.0.0/24\" -SubnetName \"SiteA-Users\" -Site \"SiteA\" -Description \"Utilisateurs Site A\"\nAdd-IpamSubnet -NetworkId \"172.16.1.0/24\" -SubnetName \"SiteB-Users\" -Site \"SiteB\" -Description \"Utilisateurs Site B\"\nAdd-IpamSubnet -NetworkId \"172.16.2.0/26\" -SubnetName \"Infra-Serveurs\" -Description \"Réseau Serveurs-SiteA\"\nAdd-IpamSubnet -NetworkId \"172.16.2.64/26\" -SubnetName \"Infra-Serveurs\" -Description \"Réseau Serveurs-SiteB\"\nAdd-IpamSubnet -NetworkId \"172.16.2.128/28\" -SubnetName \"Infra-Serveurs\" -Description \"Réseau interconnexion\"\n\nWrite-Host \"`nIPAM déployé avec succès!\" -ForegroundColor Green",
    "w": "`Restart-Computer` à l'étape 1 et l'attente de plusieurs heures à l'étape 6 : ce script se lance en trois fois (étape 1 ; étapes 2 à 5 ; étapes 7 et 8 le lendemain)."
   }
  ]
 },
 {
  "id": "ws-script-laps",
  "d": "windows",
  "g": "Procédures complètes",
  "t": "Script : déploiement Windows LAPS complet",
  "type": "procedure",
  "r": "eleve",
  "du": "15 min",
  "src": "Script complet : Déploiement Windows LAPS",
  "quand": "Sécurisation des mots de passe administrateur locaux.",
  "attention": "Nécessite des droits d'administrateur d'entreprise et du schéma.",
  "verifier": "Les mots de passe d'administrateur local sont gérés automatiquement : `Get-LapsADPassword`.",
  "voir": [
   "ws-laps"
  ],
  "l": [
   {
    "b": "Déploiement Windows LAPS (domaine afci.lab)",
    "code": "# Script de déploiement Windows LAPS\n# Domaine : afci.lab\n# OU cible : OU=Ordinateurs,DC=afci,DC=lab\n\n# 1. Installer le module LAPS\nGet-WindowsCapability -Name RSAT*LAPS* -Online\nAdd-WindowsCapability -Online -Name Rsat.Laps.Tools~~~~0.0.1.0\n\nImport-Module LAPS\nImport-Module GroupPolicy\n\n# Variables\n$DomainOU        = \"OU=Ordinateurs,DC=afci,DC=lab\"\n$GPOName         = \"GPO-SEC-Windows-LAPS-Ordinateurs\"\n$LAPSRegistryKey = \"HKLM\\Software\\Microsoft\\Policies\\LAPS\"\n$LAPSReaders     = \"GG_IT_Admin\"\n\n# 2. Mise à jour du schéma Active Directory (1 seule fois)\nUpdate-LapsADSchema\n\n# 3. Autoriser les ordinateurs à écrire leur mot de passe\nSet-LapsADComputerSelfPermission -Identity $DomainOU\n\n# 4. Délégation de lecture des mots de passe LAPS\nSet-LapsADReadPasswordPermission `\n    -Identity $DomainOU `\n    -AllowedPrincipals $LAPSReaders\n\n# 5. Création de la GPO LAPS\nif (-not (Get-GPO -Name $GPOName -ErrorAction SilentlyContinue)) {\n    New-GPO -Name $GPOName -Comment \"Gestion automatique des mots de passe admin locaux via Windows LAPS\"\n}\n\n# 6. Lier la GPO à l'OU Ordinateurs\nNew-GPLink `\n    -Name $GPOName `\n    -Target $DomainOU `\n    -LinkEnabled Yes\n\n# 7. Configuration LAPS via registre\nSet-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"BackupDirectory\" -Type DWord -Value 1\n\nSet-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"PasswordAgeDays\" -Type DWord -Value 30\n\nSet-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"PasswordLength\" -Type DWord -Value 14\n\nSet-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"PasswordComplexity\" -Type DWord -Value 4\n\nSet-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"AdminAccountName\" -Type String -Value \"Administrator\"\n\nSet-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `\n    -ValueName \"EnablePasswordEncryption\" -Type DWord -Value 1\n\nWrite-Host \"=== Déploiement Windows LAPS terminé avec succès ===\" -ForegroundColor Green",
    "q": "PasswordComplexity 4 : majuscules, minuscules, chiffres et caractères spéciaux ; EnablePasswordEncryption : mot de passe chiffré dans l'AD (niveau fonctionnel 2016 requis).",
    "r": "eleve",
    "fix": "BackupDirectory = 1 envoie les mots de passe vers Entra ID (Azure AD) : pour l'Active Directory, mettre 2. AdminAccountName ne sert qu'à gérer un compte personnalisé : pour le compte Administrateur intégré, ne pas le définir (sur un Windows en français, il s'appelle d'ailleurs « Administrateur »)."
   }
  ]
 }
]);
