"""Génère data/windows.js : domaine Windows & PowerShell (cartes Windows et PowerShell de l'ancienne page
+ cartes « Commandes Réseau PowerShell » + les 45 blocs de Windows/Base-de-données-commandes-Windows.html).
Les chaînes brutes r'''…''' gardent tels quels les accents graves (continuation PowerShell) et les barres obliques inverses."""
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
def fiche(id, g, t, type, r, du, src, l, **k):
    d = {'id': id, 'd': 'windows', 'g': g, 't': t, 'type': type, 'r': r, 'du': du, 'src': src}
    d.update({kk: vv for kk, vv in k.items() if vv})
    d['l'] = l
    F.append(d)

# ============================ RÉSEAU ============================
fiche('ws-ip', 'Réseau', 'Adresse IP, DHCP et DNS client', 'commande', 'moyen', '15 s',
  'Configurer une adresse IP statique · Configurer interface réseau avec DHCP · Commandes Réseau PowerShell (Windows)',
  comprendre="Sous PowerShell, une interface se désigne par son nom (InterfaceAlias, « Ethernet ») ou son numéro (InterfaceIndex, donné par `Get-NetAdapter`). `New-NetIPAddress` pose une adresse, `Set-DnsClientServerAddress` les serveurs DNS.",
  l=[
    C('Get-NetAdapter | Select Name, InterfaceDescription, Status', "Interfaces, carte physique et état."),
    C('Enable-NetAdapter -Name "Ethernet" -Confirm:$false', "Active une interface."),
    C('Disable-NetAdapter -Name "Wi-Fi" -Confirm:$false', "Désactive une interface.", r='moyen'),
    B("Adresse IP statique (modèle)", r'''
New-NetIPAddress -InterfaceIndex [[ID_INTERFACE]] `
    -IPAddress [[ADRESSE_IP]] `
    -PrefixLength [[MASQUE]] `
    -DefaultGateway [[PASSERELLE]]''', q="`PrefixLength` : le masque en notation CIDR (24 = 255.255.255.0). L'accent grave en fin de ligne poursuit la commande sur la ligne suivante.", r='moyen'),
    B("Exemple concret", r'''
New-NetIPAddress -InterfaceIndex 2 `
    -IPAddress 192.168.1.10 `
    -PrefixLength 24 `
    -DefaultGateway 192.168.1.1'''),
    B("Par le nom de l'interface", r'''
New-NetIPAddress -InterfaceAlias "Ethernet" -IPAddress 192.168.1.100 `
                -PrefixLength 24 -DefaultGateway 192.168.1.1'''),
    C('Set-NetIPInterface -InterfaceAlias "Ethernet" -Dhcp Enabled', "Repasse l'interface en DHCP."),
    C('Set-NetIPInterface -InterfaceAlias "Ethernet" -Dhcp Disabled', "Désactive le DHCP (avant une adresse fixe)."),
    B("Serveurs DNS (par numéro d'interface)", r'''
Set-DnsClientServerAddress -InterfaceIndex 2 `
    -ServerAddresses @("8.8.8.8", "8.8.4.4")'''),
    B("Serveurs DNS (par nom d'interface)", r'''
Set-DnsClientServerAddress -InterfaceAlias "Ethernet" `
                        -ServerAddresses ("8.8.8.8", "8.8.4.4")'''),
    C('Get-NetAdapter', "Liste des interfaces."),
    C('Get-NetIPConfiguration', "Configuration complète : adresse, passerelle, DNS."),
    C('Get-NetIPAddress -AddressFamily IPv4 | Sort-Object InterfaceIndex', "Adresses IPv4 triées par interface."),
    C('Get-NetIPAddress -InterfaceAlias "Ethernet 2" | Remove-NetIPAddress -Confirm:$false', "Supprime toutes les adresses d'une interface.", r='moyen', w="Coupe la connectivité sur cette interface."),
    C('New-NetIPAddress -InterfaceAlias "Ethernet 2" -IPAddress 172.16.2.1 -PrefixLength 28', "Pose une nouvelle adresse (/28 = 16 adresses)."),
    C('Get-NetIPConfiguration | Select-Object InterfaceAlias, InterfaceIndex, IPv4Address', "Vérifie : nom, numéro et adresse de chaque interface."),
  ],
  quand="Configuration manuelle des adresses d'un serveur.",
  attention="Vérifier que l'adresse n'est pas déjà utilisée ; une suppression d'adresse peut couper la connexion.",
  verifier="`ping` de l'adresse depuis un autre poste ; `Get-NetIPConfiguration` montre la bonne configuration.",
  scenario="Configuration automatisée de postes Windows.",
  voir=['ws-reparation', 'ws-diag'])

fiche('ws-route', 'Réseau', 'Routes et routage IP', 'commande', 'moyen', '15 s',
  'Routage sous Windows (Permanent) · Gestion du routage IP · Commandes Réseau PowerShell (Windows)',
  comprendre="Windows peut router entre ses interfaces si le forwarding est activé. `route` (invite de commandes) et `New-NetRoute` (PowerShell) ajoutent des routes ; `-p` ou `PersistentStore` les rendent permanentes.",
  l=[
    C('route add -p [[192.168.20.0]] MASK [[255.255.255.0]] [[192.168.10.254]]', "Route permanente vers un réseau, par un routeur joignable.", o=[['-p', 'persistante (survit au redémarrage)'], ['MASK', 'masque du réseau de destination']],
      fix="L'ancienne fiche écrivait « route add -p (IP addres de destination) MASK (ex:255.255.255.0) (IP local…) » : les valeurs sont maintenant des exemples à remplacer."),
    C('route print', "Table de routage."),
    C('route delete [[192.168.20.0]]', "Supprime une route.", r='moyen'),
    C('Set-NetIPInterface -InterfaceAlias "Ethernet 2" -Forwarding Enabled', "Active le routage sur une interface."),
    C('Set-NetIPInterface -InterfaceAlias "Ethernet" -Forwarding Disabled', "Le désactive."),
    C('Set-NetIPInterface -InterfaceAlias "Ethernet" -Forwarding Enabled', "Active le routage sur l'interface Ethernet."),
    B("Route statique persistante", r'''
New-NetRoute -DestinationPrefix "172.16.0.0/24" `
    -NextHop "172.16.2.140" `
    -InterfaceIndex 2 `
    -PolicyStore PersistentStore''', q="`PersistentStore` : la route survit au redémarrage."),
    B("Route avec métrique", r'''
New-NetRoute -DestinationPrefix "10.0.0.0/24" -InterfaceAlias "Ethernet" `
             -NextHop 192.168.1.1 -RouteMetric 100''', q="Métrique : à destination égale, la route de plus petite métrique est préférée."),
    C('Get-NetRoute -AddressFamily IPv4 | Format-Table', "Toutes les routes IPv4."),
    C('Get-NetRoute -AddressFamily IPv4 | Where-Object {$_.DestinationPrefix -ne "0.0.0.0/0"} | Format-Table', "Routes, sans la route par défaut."),
  ],
  quand="Accès à des sous-réseaux spécifiques ; serveur qui relie plusieurs réseaux.",
  attention="L'option -p rend la route permanente ; une route fausse peut couper la connectivité.",
  verifier="La route apparaît dans `route print` ; `Test-NetConnection` vers le réseau distant réussit.",
  scenario="Windows ne peut pas joindre un VLAN spécifique.",
  voir=['ws-nat', 'lx-routage'])

fiche('ws-nat', 'Réseau', 'NAT sous Windows', 'commande', 'eleve', '1 min',
  'NAT sous Windows · Configuration NAT · Commandes Réseau PowerShell (Windows)',
  comprendre="`New-NetNat` (WinNAT) traduit les adresses d'un réseau interne, typiquement pour des VM Hyper-V. Le NAT de RRAS (rôle Routage) est l'autre méthode, pour un vrai serveur routeur.",
  l=[
    C('Set-NetIPInterface -InterfaceAlias "Ethernet" -Forwarding Enabled', "1. Active le routage."),
    B("2. Créer le NAT (modèle)", r'''
New-NetNat -Name "[[NOM_NAT]]" `
    -InternalIPInterfaceAddressPrefix "[[RESEAU_CIDR]]"''', r='eleve'),
    C('New-NetNat -Name "LAN-NAT" -InternalIPInterfaceAddressPrefix "192.168.1.0/24"', "Exemple : NAT du réseau 192.168.1.0/24."),
    B("Exemple sur plusieurs lignes", r'''
New-NetNat -Name "LAN-NAT" `
    -InternalIPInterfaceAddressPrefix "192.168.1.0/24"'''),
    C('New-NetNat -Name "SwitchAccess" -InternalIPInterfaceAddressPrefix "192.168.10.0/24"', "Autre exemple, pour un commutateur virtuel."),
    C('Get-NetNat', "3. Vérifie les NAT existants."),
    C('Get-NetNatStaticMapping', "Redirections de ports configurées.",
      fix="L'ancienne fiche contenait une ligne corrompue, « get-NetNatStaticMappingetFirewallRule … » : deux commandes collées. Elles sont séparées ici."),
    C('New-NetFirewallRule -DisplayName "Allow_Linux_Subnet" -RemoteAddress 192.168.60.4 -Action Allow', "Autorise le trafic d'une machine Linux à travers le pare-feu."),
    C('Get-NetNatTransitionConfiguration', "Configuration de transition IPv6/IPv4 (NAT64)."),
    C('Get-NetNatSession', "Traductions en cours."),
    C('Remove-NetNat -Name "[[NOM_NAT]]" -Confirm:$false', "Supprime un NAT.", r='moyen'),
    C('ssh -J user@[[IP_Windows]] user@[[IP_Machine_Administree]]', "Rebond SSH : passe par le Windows pour atteindre une machine du réseau interne.", o=[['-J', 'jump host : machine intermédiaire']]),
    C('Test-NetConnection 10.10.2.2 -Port 22', "Teste l'accès SSH à travers le NAT."),
  ],
  quand="Serveur Windows qui partage sa connexion ; réseau de VM.",
  attention="Prérequis : rôle Routage installé (RRAS) ou Hyper-V pour WinNAT. Configuration délicate : bien tester.",
  verifier="Les machines du réseau interne accèdent à Internet.",
  scenario="Mise en place d'un routeur Windows pour un lab.",
  voir=['ws-rras', 'ws-route', 'lx-nat'])

fiche('ws-relais', 'Réseau', 'Relais DHCP (netsh)', 'commande', 'moyen', '10 s', 'Configuration DHCP Relay',
  comprendre="Un client DHCP cherche son serveur par broadcast, qui ne traverse pas les routeurs. Le relais reçoit ce broadcast sur une interface et le transmet en unicast au serveur DHCP d'un autre réseau.",
  l=[
    C('netsh routing ip relay install', "Installe l'agent de relais (rôle RRAS nécessaire)."),
    C('netsh routing ip relay add dhcpserver 172.16.2.1', "Déclare le serveur DHCP vers lequel relayer."),
    C('netsh routing ip relay add interface "Ethernet 2"', "Écoute les demandes DHCP sur cette interface."),
  ],
  attention="Nécessite RRAS et une configuration de pare-feu adaptée (UDP 67/68).",
  verifier="Un client du réseau d'Ethernet 2 obtient une adresse du serveur distant.",
  voir=['ws-rras', 'ws-dhcp'])

fiche('ws-reparation', 'Réseau', 'Réparer la pile réseau Windows', 'depannage', 'moyen', '30 s', 'Réparation réseau Windows',
  comprendre="Quand Windows ne se connecte plus sans raison apparente, on remet à zéro la pile TCP/IP et Winsock (la couche que les applications utilisent pour ouvrir des connexions), puis on redemande une adresse.",
  l=[
    C('netsh int ip reset', "Réinitialise la configuration TCP/IP.", r='moyen'),
    C('netsh winsock reset', "Réinitialise Winsock (corrige les pilotes réseau tiers corrompus).", r='moyen'),
    C('ipconfig /release', "Rend l'adresse DHCP."),
    C('ipconfig /renew', "En demande une nouvelle."),
    C('ipconfig /all', "Configuration complète ; l'adresse MAC est la ligne « Adresse physique »."),
  ],
  quand="Problèmes réseau inexplicables sous Windows.",
  attention="Un redémarrage est nécessaire pour que les réinitialisations soient complètes.",
  scenario="Windows ne se connecte plus au réseau sans raison apparente.",
  plus=[['Effet', 'Réinitialise complètement la pile réseau Windows.']],
  voir=['ws-diag', 'ws-ip'])

fiche('ws-diag', 'Réseau', 'Diagnostic réseau en PowerShell', 'depannage', 'faible', '30 s',
  'Commandes réseau utiles · Commandes Réseau PowerShell (Windows)',
  comprendre="`Test-NetConnection` remplace à la fois ping, telnet (test de port) et tracert. Windows sait aussi capturer les paquets nativement (NetEventPacketCapture), sans outil tiers.",
  l=[
    C('Test-NetConnection -ComputerName google.com -Port 80', "Le port 80 de google.com répond-il ? (TcpTestSucceeded : True)"),
    C('Test-NetConnection -ComputerName google.com -TraceRoute', "Chemin réseau jusqu'à la destination."),
    C('Test-NetConnection -ComputerName "[[HOTE]]" -TraceRoute', "Même chose vers un hôte choisi."),
    C('Test-NetConnection -ComputerName "[[HOTE]]" -Port [[PORT]]', "Teste un port précis."),
    C('Test-Connection -ComputerName "[[HOTE]]" -Count 10', "10 pings."),
    C('Resolve-DnsName -Name "[[NOM_DOMAINE]]"', "Résolution DNS."),
    C('Get-NetTCPConnection -State Listen | Sort-Object LocalPort | Format-Table', "Ports TCP en écoute."),
    C('Get-NetIPConfiguration -Detailed', "Configuration IP détaillée."),
    B("Capture de paquets native", r'''
New-NetEventSession -Name "CaptureSession" -CaptureMode SaveToFile -LocalFilePath "C:\capture.etl"
Add-NetEventPacketCaptureProvider -SessionName "CaptureSession"
Start-NetEventSession -Name "CaptureSession"
Stop-NetEventSession -Name "CaptureSession"''',
      q="Crée une session de capture vers un fichier .etl, y ajoute le capteur de paquets, démarre, puis arrête. Le fichier se convertit en .pcapng (outil etl2pcapng) pour Wireshark.",
      fix="L'ancienne fiche disait « nécessite Npcap (choco install npcap) » : ces commandes utilisent le capteur intégré à Windows, Npcap n'est pas nécessaire."),
    C('Remove-NetEventSession -Name "CaptureSession"', "Supprime la session après la capture."),
  ],
  quand="Diagnostic réseau sous Windows.",
  attention="Certains hôtes bloquent ICMP ou les tests de port : un échec de ping ne prouve pas que la machine est éteinte.",
  verifier="Connectivité établie ou problème localisé.",
  scenario="Diagnostic complet de connectivité Windows.",
  voir=['ws-reparation', 'ws-pare-feu', 'lx-diag-reseau'])

fiche('ws-vpn', 'Réseau', 'Connexion VPN en PowerShell', 'commande', 'moyen', '2 min', 'Commandes Réseau PowerShell (Windows)',
  l=[
    B("Créer la connexion", r'''
Add-VpnConnection -Name "CorporateVPN" -ServerAddress "vpn.corp.example.com" `
                 -TunnelType L2tp -L2tpPsk "SharedSecret123" -Force -RememberCredential''',
      q="VPN L2TP/IPsec avec clé partagée (PSK), identifiants mémorisés.", r='moyen',
      w="La clé partagée est en clair dans le script et l'historique : la distribuer autrement (GPO, outil de gestion de parc)."),
    C('rasdial "CorporateVPN" [[username]] [[password]]', "Se connecte au VPN.", w="Le mot de passe apparaît dans l'historique : `rasdial \"CorporateVPN\" username *` le demande à la place."),
    C('Get-VpnConnection', "Connexions VPN configurées et leur état."),
  ],
  quand="Configuration automatisée de connexions VPN.",
  attention="Protéger les secrets de configuration.",
  scenario="Déploiement d'une configuration VPN sur un parc.")

# ============================ PARE-FEU ============================
fiche('ws-pare-feu', 'Pare-feu', 'Pare-feu Windows', 'commande', 'moyen', '10 s',
  'Activer/désactiver le pare-feu · Créer des règles de pare-feu · Gestion des règles de pare-feu · Commandes Réseau PowerShell (Windows)',
  comprendre="Le pare-feu Windows a trois profils : Domaine (réseau de l'entreprise), Privé et Public. Une règle précise un sens (Inbound/Outbound), un protocole, des ports, des adresses et une action.",
  l=[
    C('Get-NetFirewallProfile | Select-Object Name, Enabled', "État des trois profils."),
    C('Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False', "Désactive le pare-feu (test).", r='eleve', w="La machine n'est plus filtrée : réactiver juste après le test."),
    C('Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True', "Le réactive."),
    C('Get-NetFirewallRule | Where-Object {$_.Enabled -eq "True"} | Format-Table Name,DisplayName', "Règles actives."),
    B("Autoriser le ping depuis un réseau", r'''
New-NetFirewallRule `
  -DisplayName "Allow ICMPv4 LAN" `
  -Direction Inbound `
  -Protocol ICMPv4 `
  -ICMPType 8 `
  -RemoteAddress 192.168.1.0/24 `
  -Profile Any `
  -Action Allow''', q="ICMP type 8 = demande d'écho (ping), limitée au réseau local."),
    B("Autoriser le trafic routé par une interface", r'''
New-NetFirewallRule `
  -DisplayName "Allow Forwarded Traffic" `
  -Direction Inbound `
  -Action Allow `
  -Profile Any `
  -InterfaceAlias "Ethernet 2" `
  -Protocol Any''', r='moyen', w="Tout protocole, toute adresse : à réserver à un lab."),
    B("Ouvrir HTTP et HTTPS", r'''
New-NetFirewallRule -Name "AllowWeb" -DisplayName "HTTP/HTTPS Access" `
                   -Direction Inbound -Protocol TCP -LocalPort 80,443 `
                   -Action Allow'''),
    B("Bloquer une plage d'adresses", r'''
New-NetFirewallRule -Name "BlockMalicious" -DisplayName "Block Malicious IPs" `
                   -Direction Inbound -RemoteAddress 192.168.100.0/24 `
                   -Action Block'''),
    C('Remove-NetFirewallRule -DisplayName "Allow ICMPv4 Anywhere"', "Supprime une règle par son nom."),
    C('Get-NetFirewallRule -Profile Private | Remove-NetFirewallRule', "Supprime toutes les règles du profil Privé.", r='eleve', w="Inclut les règles intégrées de Windows : lister d'abord sans `| Remove-NetFirewallRule`."),
    C('Enable-NetFirewallRule -DisplayGroup "File and Printer Sharing"', "Active le groupe de règles Partage de fichiers et d'imprimantes.", fix="Sur un Windows en français, le nom affiché du groupe est « Partage de fichiers et d'imprimantes »."),
    C('Enable-NetFirewallRule -DisplayGroup "Remote Service Management"', "Active la gestion à distance des services."),
  ],
  quand="Ouverture de ports pour une application, dépannage de connectivité.",
  attention="Limiter les règles aux adresses nécessaires ; ne pas laisser le pare-feu désactivé en production.",
  verifier="Le service attendu est joignable ; `Test-NetConnection -Port` réussit.",
  scenario="Impossible de pinger un serveur, ports bloqués.",
  voir=['ws-diag', 'lx-firewall'])

# ============================ SERVEUR ET SYSTÈME ============================
fiche('ws-serveur', 'Serveur et système', 'Nom, services et redémarrage', 'commande', 'moyen', '30 s',
  'Renommer un serveur Windows · Gestion des services Windows · Redémarrer un serveur',
  l=[
    C('Rename-Computer -NewName "[[NOM_SERVEUR]]" -Force -Restart', "Renomme et redémarre.", r='moyen'),
    C('Rename-Computer -NewName "[[NOM_SERVEUR]]" -Force', "Renomme ; le nouveau nom s'appliquera au prochain redémarrage."),
    C('hostname', "Vérifie le nom actuel."),
    C('Get-ComputerInfo | Select-Object WindowsProductName, WindowsVersion, OsHardwareAbstractionLayer', "Édition et version de Windows."),
    C('Start-Service -Name "[[NOM_SERVICE]]"', "Démarre un service."),
    C('Stop-Service -Name "[[NOM_SERVICE]]" -Force', "Arrête un service (et ceux qui en dépendent).", r='moyen'),
    C('Set-Service -Name "[[NOM_SERVICE]]" -StartupType Automatic', "Le lance au démarrage."),
    C('Get-Service | Where-Object {$_.Status -eq "Running"} | Select-Object Name, DisplayName', "Services en cours."),
    C('Get-Service | Where-Object {$_.Status -ne "Running" -and $_.StartType -eq "Automatic"}', "Services automatiques qui ne tournent pas : à vérifier en priorité."),
    C('Restart-Computer -Force', "Redémarre immédiatement.", r='moyen'),
    C('Restart-Computer -Delay 30 -Force', "Redémarre après une attente.", fix="`-Delay` ne s'utilise qu'avec `-Wait` (attente du retour d'une machine distante) : pour différer un redémarrage local, `shutdown /r /t 30`."),
    C('Restart-Computer -ComputerName "SRV-01" -Force', "Redémarre un serveur distant.", r='moyen'),
  ],
  quand="Maintenance, application de mises à jour, service bloqué.",
  attention="Certains services critiques ne doivent pas être arrêtés ; prévenir les utilisateurs avant un redémarrage en production.",
  verifier="`hostname` affiche le nouveau nom ; `Get-Service` montre l'état attendu.",
  scenario="Service qui ne démarre pas ou reste bloqué.",
  voir=['ws-surveillance'])

fiche('ws-disques', 'Serveur et système', 'Disques, partitions et quotas', 'procedure', 'eleve', '3 min', 'Administration Windows Server avec PowerShell',
  l=[
    C('Get-Disk', "1. Disques et leur numéro."),
    C('Initialize-Disk -Number 1 -PartitionStyle GPT', "2. Initialise un disque neuf en GPT.", r='moyen'),
    C('New-Partition -DiskNumber 1 -UseMaximumSize -DriveLetter D', "3. Crée une partition sur tout le disque."),
    C('Format-Volume -DriveLetter D -FileSystem NTFS -NewFileSystemLabel "Données" -Confirm:$false', "4. Formate en NTFS.", r='eleve', w="Efface toutes les données du volume : vérifier le numéro du disque et la lettre."),
    C('New-FsrmQuota -Path "D:\\Partage" -Size 5GB -Description "Limite 5GB par utilisateur"', "5. Limite le dossier à 5 Go (rôle Gestionnaire de ressources du serveur de fichiers).",
      fix="Ce quota s'applique au dossier entier, pas « par utilisateur » : pour une limite par utilisateur, utiliser un modèle de quota automatique sur le dossier parent."),
  ],
  quand="Ajout d'un disque à un serveur de fichiers.",
  attention="Le formatage efface toutes les données.",
  scenario="Ajout d'un nouveau disque à un serveur de fichiers.")

fiche('ws-surveillance', 'Serveur et système', 'Surveillance et tâches planifiées', 'commande', 'faible', '30 s',
  'Administration Windows Server avec PowerShell · Journal des événements',
  l=[
    C('Get-Volume | Select DriveLetter,FileSystemLabel,SizeRemaining,Size', "Espace libre par volume."),
    C('Get-EventLog -LogName System -Newest 50 | Where-Object {$_.EntryType -eq "Error"}', "Erreurs parmi les 50 derniers événements système.",
      fix="`Get-EventLog` n'existe que dans Windows PowerShell 5.1 ; dans PowerShell 7, utiliser `Get-WinEvent -LogName System -MaxEvents 50`."),
    C('Get-EventLog -LogName System -Source RemoteAccess -Newest 20', "Événements du service RRAS."),
    C('Get-Service RemoteAccess | Select-Object Name, Status', "État de RRAS."),
    B("Planifier un script chaque nuit", r'''
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-File D:\scripts\cleanup.ps1"
$trigger = New-ScheduledTaskTrigger -Daily -At 2am
Register-ScheduledTask -TaskName "Nettoyage nocturne" -Action $action -Trigger $trigger -User "SYSTEM"''',
      q="Action (quoi lancer), déclencheur (quand), puis enregistrement sous le compte SYSTEM."),
  ],
  quand="Supervision quotidienne des serveurs Windows.",
  scenario="Vérification quotidienne de l'état des serveurs.",
  plus=[['Routine', "À exécuter régulièrement pour une maintenance proactive."]],
  voir=['ws-serveur'])

fiche('ws-powershell', 'Serveur et système', "Politique d'exécution et langue", 'commande', 'faible', '5 s', "Gestion de l'exécution PowerShell",
  comprendre="La politique d'exécution décide quels scripts PowerShell peuvent tourner. Ce n'est pas une barrière de sécurité, mais une protection contre le lancement involontaire d'un script.",
  l=[
    C('Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process -Force', "Autorise tous les scripts, pour la session en cours uniquement.", r='moyen', o=[['-Scope Process', 'ne change rien au-delà de cette fenêtre']]),
    C('Get-ExecutionPolicy -List', "Politique à chaque niveau (machine, utilisateur, processus)."),
    C('Get-WinUserLanguageList', "Langues installées pour l'utilisateur."),
    C('Set-WinUILanguageOverride -Language en-US', "Force l'interface en anglais (pratique pour suivre une documentation)."),
  ],
  attention="Bypass au niveau machine affaiblit la sécurité : rester au niveau Process.")

# ============================ ACTIVE DIRECTORY ============================
fiche('ws-adds', 'Active Directory', 'Créer une forêt Active Directory', 'procedure', 'eleve', '10-30 min',
  'Installer AD Domain Services · Administration Windows Server avec PowerShell',
  comprendre="Le premier contrôleur de domaine crée la forêt : le domaine, son DNS intégré et le catalogue global. Le mot de passe du mode restauration (DSRM) est demandé pendant la promotion.",
  l=[
    C('Install-WindowsFeature AD-Domain-Services -IncludeManagementTools', "1. Installe le rôle AD DS et ses consoles."),
    B("2. Promouvoir en contrôleur de domaine (modèle)", r'''
Install-ADDSForest -DomainName "[[NOM_DOMAINE]]" `
    -DomainNetbiosName "[[NETBIOS_NAME]]" `
    -InstallDNS `
    -Force''', r='eleve', w="Opération lourde, qui redémarre le serveur : à faire sur un serveur à adresse fixe, nom définitif."),
    C('Install-ADDSForest -DomainName "corp.example.com" -DomainNetbiosName "CORP" -InstallDns', "Exemple concret."),
    C('Restart-Computer -Force', "Redémarre si ce n'est pas automatique."),
    C('Get-ADDomain', "3. Vérifie : informations du domaine."),
  ],
  quand="Création d'un nouveau domaine Active Directory.",
  attention="Opération irréversible en pratique ; redémarrage requis.",
  verifier="`Get-ADDomain` retourne les informations du domaine.",
  scenario="Mise en place d'un nouveau contrôleur de domaine.",
  voir=['ws-ou', 'ws-dc-replique'])

fiche('ws-ou', 'Active Directory', "Structure AD : unités d'organisation", 'procedure', 'moyen', '10 min',
  "Structure AD · Créer les Unités d'Organisation (OU)",
  comprendre="Les OU rangent les objets de l'annuaire pour déléguer l'administration et appliquer des GPO ciblées. On sépare au minimum ordinateurs, utilisateurs, administrateurs, groupes et serveurs.",
  l=[
    B("Plan de l'arborescence (diagramme Mermaid)", r'''
graph TD
    Root["AFCI-Formation"]
    Root --> Computers["Ordinateurs"]
    Root --> Users["Utilisateurs"]
    Root --> Admins["_Admins"]
    Root --> Groups["Groupes"]
    Root --> Servers["Serveurs"]

    Computers --> WorkAdmin["Administration"]
    Computers --> Training["Salles-Formation"]
    WorkAdmin --> DirPC["Direction"]
    WorkAdmin --> AccPC["Comptabilite"]
    WorkAdmin --> SecPC["Secretariat"]
    WorkAdmin --> ItPC["IT"]
    Training --> AISPC["AIS"]
    Training --> TSSRPC["TSSR"]
    Training --> DevOpsPC["DevOps"]
    Training --> EnfancePC["Assistance-Enfance"]

    Users --> DirUsers["Direction"]
    Users --> AccUsers["Comptabilite"]
    Users --> SecUsers["Secretariat"]
    Users --> AISUsers["AIS"]
    Users --> TSSRUsers["TSSR"]
    Users --> DevOpsUsers["DevOps"]
    Users --> EnfanceUsers["Assistance-Enfance"]
    DirUsers --> FabriceUser["fabrice.iraduha@afci.lab"]
    AccUsers --> ClaireUser["claire.muyizere@afci.lab"]
    AISUsers --> ErciUser["erci.nkuru@afci.lab"]

    Admins --> ItAdmins["IT"]
    Admins --> DirAdmins["Direction"]
    ItAdmins --> YannickAdmin["yannick.sugira@afci.lab"]
    DirAdmins --> FabriceAdmin["fabrice.iraguha@afci.lab"]

    Groups --> GlobalGroups["Globaux"]
    Groups --> DomainLocal["Locaux-Domaine"]
    GlobalGroups --> BusinessGroups["Metiers"]
    GlobalGroups --> SpecificGroups["Specifiques"]
    BusinessGroups --> GGDirection["GG_Direction"]
    BusinessGroups --> GGAccounting["GG_Comptabilite"]
    BusinessGroups --> GGSecretariat["GG_Secretariat"]
    BusinessGroups --> GGAIS["GG_AIS"]
    BusinessGroups --> GGTSSR["GG_TSSR"]
    BusinessGroups --> GGDevOps["GG_DevOps"]
    BusinessGroups --> GGEnfance["GG_Assistance_Enfance"]
    SpecificGroups --> GGTSSRRead["GG_TSSR_ReadOnly"]
    SpecificGroups --> GGDevOpsForm["GG_DevOps_Formateurs"]
    SpecificGroups --> GGStagiaires["GG_Stagiaires"]

    DomainLocal --> FilesLocal["Fichiers"]
    DomainLocal --> GPOLocal["GPO"]
    FilesLocal --> FSCommonRW["DL_FS_Commun_RW"]
    FilesLocal --> FSCommonR["DL_FS_Commun_R"]
    FilesLocal --> FSAdminRW["DL_FS_Administration_RW"]
    FilesLocal --> FSAdminR["DL_FS_Administration_R"]
    FilesLocal --> FSFormationRW["DL_FS_Formation_RW"]
    FilesLocal --> FSFormationR["DL_FS_Formation_R"]
    GPOLocal --> GPOTSSR["DL_GPO_TSSR"]
    GPOLocal --> GPODevOps["DL_GPO_DevOps"]
    GPOLocal --> GPOAIS["DL_GPO_AIS"]
    GPOLocal --> GPODirection["DL_GPO_Direction"]
    GPOLocal --> GPOSecretariat["DL_GPO_Secretariat"]
    GPOLocal --> GPOAccounting["DL_GPO_Comptabilite"]
    GPOLocal --> GPOEnfance["DL_GPO_Assistance-Enfance"]

    Servers --> SRV01["SRV-01 Site A"]
    Servers --> SRV02["SRV-02 Site A"]
    Servers --> SRV03["SRV-03 Site B"]''',
      q="Organisation logique : séparation administration / utilisateurs, regroupement par métier. Collé dans un éditeur Mermaid, ce texte dessine l'arbre.",
      fix="Le diagramme nomme les groupes locaux `DL_FS_…` (underscore), alors que le script de création les nomme `LD-FS-…` (tiret) : choisir une seule convention."),
    C('$DomainDN = "DC=afci,DC=lab"', "Nom distinctif du domaine, réutilisé dans les commandes suivantes."),
    C('New-ADOrganizationalUnit -Name "AFCI-Formation" -Path $DomainDN -ProtectedFromAccidentalDeletion $true', "OU racine, protégée contre la suppression accidentelle."),
    B("OU principales", r'''
New-ADOrganizationalUnit -Name "Ordinateurs" -Path "OU=AFCI-Formation,$DomainDN"
New-ADOrganizationalUnit -Name "Utilisateurs" -Path "OU=AFCI-Formation,$DomainDN"
New-ADOrganizationalUnit -Name "_Admins" -Path "OU=AFCI-Formation,$DomainDN"
New-ADOrganizationalUnit -Name "Groupes" -Path "OU=AFCI-Formation,$DomainDN"
New-ADOrganizationalUnit -Name "Serveurs" -Path "OU=AFCI-Formation,$DomainDN"'''),
    B("Sous-OU Ordinateurs", r'''
New-ADOrganizationalUnit -Name "Administration" -Path "OU=Ordinateurs,OU=AFCI-Formation,$DomainDN"
New-ADOrganizationalUnit -Name "Salles-Formation" -Path "OU=Ordinateurs,OU=AFCI-Formation,$DomainDN"'''),
  ],
  quand="Initialisation de la structure Active Directory.",
  attention="Planifier la structure avant de la créer.",
  plus=[['Bonnes pratiques', 'Séparation administration / utilisateurs, regroupement par métier.']],
  voir=['ws-groupes', 'ws-gpo'])

fiche('ws-groupes', 'Active Directory', 'Utilisateurs et groupes AD', 'commande', 'moyen', '5 min',
  'Créer les groupes AD · Créer un utilisateur AD · Gestion des membres de groupes · Administration Windows Server avec PowerShell',
  comprendre="Méthode AGDLP : les comptes (A) vont dans des groupes globaux par métier (G), qui vont dans des groupes de domaine local (DL), qui reçoivent les permissions (P). Les droits se gèrent ensuite en déplaçant des comptes, sans toucher aux dossiers.",
  l=[
    B("Groupes de domaine local pour les partages", r'''
$DLGroups = @(
    "LD-FS-Commun-R",
    "LD-FS-Commun-RW",
    "LD-FS-Commun-F",
    "LD-FS-Formation-R",
    "LD-FS-Formation-RW",
    "LD-FS-Formation-F",
    "LD-FS-Administration-RW",
    "LD-FS-Administration-F"
)

foreach ($group in $DLGroups) {
    New-ADGroup `
        -Name $group `
        -GroupScope DomainLocal `
        -GroupCategory Security `
        -Path "OU=Groupes,DC=afci,DC=lab"
}''', q="R = lecture, RW = modification, F = contrôle total, pour chaque partage."),
    B("Créer un utilisateur (modèle)", r'''
New-ADUser -Name "[[NOM_COMPLET]]" `
    -GivenName "[[PRENOM]]" `
    -Surname "[[NOM]]" `
    -SamAccountName "[[LOGIN]]" `
    -UserPrincipalName "[[LOGIN]]@[[DOMAINE]]" `
    -Enabled $true `
    -AccountPassword (Read-Host -AsSecureString "Mot de passe")''',
      fix="L'ancienne fiche écrivait le mot de passe en clair (`ConvertTo-SecureString \"[MDP]\" -AsPlainText -Force`) ; `Read-Host -AsSecureString` le demande sans l'afficher ni l'enregistrer."),
    B("Exemple complet", r'''
New-ADUser -Name "Jean Dupont" -GivenName "Jean" -Surname "Dupont" `
            -SamAccountName "jdupont" -UserPrincipalName "jdupont@corp.example.com" `
            -Path "OU=Utilisateurs,DC=corp,DC=example,DC=com" -AccountPassword (ConvertTo-SecureString "P@ssw0rd" -AsPlainText -Force) `
            -Enabled $true''', w="Mot de passe en clair dans le script : acceptable pour un lab jetable, jamais en production."),
    C('Set-ADUser -Identity jdupont -Office "Paris" -Department "IT" -Title "Administrateur Système"', "Complète la fiche d'un utilisateur."),
    C('New-ADGroup -Name "Admins IT" -GroupScope Global -Path "OU=Groupes,DC=corp,DC=example,DC=com"', "Crée un groupe global."),
    C('Add-ADGroupMember -Identity "Admins IT" -Members jdupont', "Ajoute un membre."),
    B("Imbriquer des groupes globaux dans un groupe local", r'''
Add-ADGroupMember -Identity "LD-FS-Commun-R" `
    -Members "GG-Direction","GG-Comptabilite","GG-Secretariat"''', q="Cœur d'AGDLP : les groupes métier reçoivent le droit de lecture sur Commun."),
    B("Retirer un membre", r'''
Remove-ADGroupMember -Identity "LD-FS-Commun-R" `
    -Members "GG-Secretariat" -Confirm:$false''', r='moyen'),
    C('Get-ADGroupMember -Identity "LD-FS-Commun-R" | Select-Object Name', "Vérifie les membres."),
    C('Get-ADUser -Filter * -SearchBase "OU=Utilisateurs,DC=corp,DC=example,DC=com" | Select Name,SamAccountName', "Utilisateurs d'une OU."),
  ],
  quand="Création de comptes et de groupes, en masse ou un par un.",
  attention="Le mot de passe doit respecter la politique du domaine ; jamais en clair dans un script de production.",
  verifier="L'utilisateur se connecte au domaine ; les permissions s'appliquent par les groupes.",
  scenario="Création de 50 comptes pour un nouveau service.",
  voir=['ws-ou', 'ws-partages'])

fiche('ws-dc-replique', 'Active Directory', 'Contrôleur de domaine répliqué', 'procedure', 'eleve', '10-30 min',
  'Promouvoir en DC répliqué · Vérifier la réplication AD',
  comprendre="Un second contrôleur de domaine reçoit une copie de l'annuaire et la tient à jour par réplication : si le premier tombe, l'authentification continue.",
  l=[
    B("Promouvoir le serveur", r'''
Install-ADDSDomainController `
    -DomainName "afci.lab" `
    -SafeModeAdministratorPassword $SafeModePwd `
    -Credential $PromotionCreds `
    -InstallDns `
    -NoGlobalCatalog:$false `
    -SiteName "Default-First-Site-Name" `
    -ReplicationSourceDC "SRV-01.afci.lab" `
    -CreateDnsDelegation:$false `
    -NoRebootOnCompletion:$false `
    -Force''', r='eleve',
      q="`$SafeModePwd` et `$PromotionCreds` se préparent avant (voir la procédure complète) ; `-NoGlobalCatalog:$false` : le serveur sera aussi catalogue global.",
      w="Redémarrage automatique en fin de promotion."),
    C('repadmin /replsummary', "Résumé de la réplication : aucune erreur attendue."),
    C('Get-ADDomainController -Identity "SRV-03" | Format-List *', "Propriétés du nouveau contrôleur."),
    C('Resolve-DnsName afci.lab -Server 172.16.2.65', "Le DNS du nouveau contrôleur répond-il pour le domaine ?"),
  ],
  quand="Ajout d'un contrôleur de domaine supplémentaire.",
  attention="Opération difficile à annuler ; redémarrage nécessaire.",
  verifier="`repadmin /replsummary` montre une réplication saine.",
  voir=['ws-script-dc', 'ws-adds'])

fiche('ws-jonction', 'Active Directory', 'Joindre un poste au domaine', 'procedure', 'moyen', '2 min', 'Joindre un ordinateur au domaine',
  l=[
    B("Joindre et redémarrer", r'''
Add-Computer -DomainName "afci.lab" `
    -Credential (Get-Credential -UserName "AFCI\Administrator") `
    -Restart''', r='moyen'),
    C('(Get-CimInstance Win32_ComputerSystem).Domain', "Vérifie le domaine de la machine."),
    C('Rename-Computer -NewName "PC_Admin" -Force -Restart:$false', "Renomme sans redémarrer…"),
    C('Add-Computer -DomainName "afci.lab" -Credential $Creds -Restart', "…puis joint le domaine et redémarre une seule fois.", fix="`Add-Computer -NewName \"PC_Admin\"` fait les deux en une commande."),
  ],
  quand="Intégration de nouveaux postes dans le domaine.",
  attention="Redémarrage requis ; le DNS du poste doit pointer vers un contrôleur de domaine.",
  voir=['ws-groupes', 'lx-ad'])

# ============================ DHCP ET DNS ============================
fiche('ws-dhcp', 'DHCP et DNS', 'Serveur DHCP Windows', 'procedure', 'moyen', '5 min',
  'Administration DHCP et DNS sous Windows Server · Créer un scope DHCP · Configuration DHCP avancée',
  comprendre="Dans un domaine, un serveur DHCP Windows doit être autorisé dans l'AD avant de distribuer des adresses. Une étendue (scope) définit la plage, puis ses options : passerelle (routeur), DNS, domaine.",
  l=[
    C('Install-WindowsFeature DHCP,DNS -IncludeManagementTools', "1. Installe les rôles DHCP et DNS."),
    C('Add-DhcpServerInDC -DnsName "dc1.corp.example.com" -IPAddress 192.168.1.1', "2. Autorise le serveur DHCP dans l'AD."),
    B("Autoriser (autre exemple)", r'''
Add-DhcpServerInDC `
  -DnsName "SRV-DHCP.afci.local" `
  -IPAddress 172.16.2.1''', fix="Le nom se termine par afci.local alors que le domaine du lab est afci.lab : utiliser le nom complet réel du serveur."),
    C('Restart-Computer -Force', "Redémarre si nécessaire."),
    B("3. Créer une étendue (modèle)", r'''
Add-DhcpServerv4Scope `
    -Name "[[NOM_SCOPE]]" `
    -StartRange [[DEBUT_PLAGE]] `
    -EndRange [[FIN_PLAGE]] `
    -SubnetMask [[MASQUE_SOUS_RESEAU]] `
    -State Active'''),
    B("Exemple : bureau", r'''
Add-DhcpServerv4Scope `
    -Name "Scope-Bureau" `
    -StartRange 192.168.1.100 `
    -EndRange 192.168.1.200 `
    -SubnetMask 255.255.255.0 `
    -State Active'''),
    B("Exemple : réseau principal", r'''
Add-DhcpServerv4Scope -Name "Réseau Principal" `
                      -StartRange 192.168.1.100 -EndRange 192.168.1.200 `
                      -SubnetMask 255.255.255.0 -State Active'''),
    B("4. Options de l'étendue", r'''
Set-DhcpServerv4OptionValue -ScopeId 192.168.1.0 `
                           -DnsServer 192.168.1.1, 192.168.1.2 `
                           -Router 192.168.1.1 `
                           -DnsDomain "corp.example.com"''', q="`-ScopeId` : l'adresse du réseau de l'étendue."),
    B("Options (autre exemple)", r'''
Set-DhcpServerv4OptionValue `
  -ScopeId 192.168.0.0 `
  -Router 192.168.0.254 `
  -DnsServer 172.16.2.1 `
  -DnsDomain "afci.lab"'''),
    B("5. Réservation", r'''
Add-DhcpServerv4Reservation -ScopeId 192.168.1.0 `
                           -IPAddress 192.168.1.50 `
                           -ClientId "01-23-45-67-89-AB" `
                           -Description "Serveur d'impression"''', q="`-ClientId` : l'adresse MAC de la machine, octets séparés par des tirets."),
    B("Réservation (autre exemple)", r'''
Add-DhcpServerv4Reservation `
  -ScopeId 192.168.0.0 `
  -IPAddress 192.168.0.1 `
  -ClientId "[[00-00-00-0B-00-00]]" `
  -Name "Reservation-PC-Admin"'''),
    B("6. Exclusions", r'''
Add-DhcpServerv4ExclusionRange -ScopeId 192.168.1.0 `
                              -StartRange 192.168.1.1 `
                              -EndRange 192.168.1.15''', q="Adresses jamais distribuées (serveurs, imprimantes en adresse fixe)."),
  ],
  quand="Mise en service d'un serveur DHCP.",
  attention="Définir les plages avant de configurer ; éviter les conflits avec les adresses fixes.",
  verifier="Un client reçoit une adresse de la plage avec les bonnes options (`ipconfig /all`).",
  scenario="Mise en service d'un nouveau serveur DHCP.",
  voir=['ws-dhcp-maintenance', 'ws-failover', 'rx-dhcp-cisco'])

fiche('ws-dhcp-maintenance', 'DHCP et DNS', 'Maintenance et migration DHCP', 'commande', 'moyen', '2 min', 'Administration DHCP et DNS sous Windows Server',
  l=[
    C('Get-DhcpServerv4Scope', "Étendues du serveur."),
    C('Get-DhcpServerv4Lease -ScopeId 192.168.1.0', "Baux actifs d'une étendue."),
    C('Remove-DhcpServerv4Lease -IPAddress 192.168.1.105', "Supprime un bail.", r='moyen'),
    C('Backup-DhcpServer -Path "C:\\DHCP_Backup\\" -Force', "Sauvegarde la configuration et la base DHCP."),
    C('Restore-DhcpServer -Path "C:\\DHCP_Backup\\" -Force', "La restaure.", r='moyen'),
    C('Export-DhcpServer -File "C:\\DHCP_Export.xml" -Leases', "Exporte configuration et baux (migration)."),
    C('Import-DhcpServer -File "C:\\DHCP_Export.xml" -Leases', "Les importe sur le nouveau serveur.", fix="`Import-DhcpServer` exige aussi `-BackupPath` (dossier de sauvegarde de la configuration existante)."),
    C('Get-Service -Name DHCPServer | Select-Object Name,Status,StartType', "État du service DHCP."),
    C('Get-EventLog -LogName "System" -Source "DHCPServer" -Newest 50', "Derniers événements du service."),
    B("Script : exporter les baux expirés", r'''
$ExpiredLeases = Get-DhcpServerv4Lease -ScopeId 192.168.1.0 | Where-Object {$_.LeaseExpiryTime -lt (Get-Date)}
$ExpiredLeases | Export-Csv -Path "C:\Reports\ExpiredLeases.csv" -NoTypeInformation'''),
    B("Script : migrer une étendue vers une nouvelle plage", r'''
$OldScope = Get-DhcpServerv4Scope -ScopeId 192.168.0.0
Add-DhcpServerv4Scope -Name $OldScope.Name `
                     -StartRange 192.168.1.100 `
                     -EndRange 192.168.1.200 `
                     -SubnetMask $OldScope.SubnetMask
Get-DhcpServerv4OptionValue -ScopeId $OldScope.ScopeId | ForEach-Object {
    Set-DhcpServerv4OptionValue -ScopeId 192.168.1.0 -OptionId $_.OptionId -Value $_.Value
}''', q="Recrée l'étendue avec le même nom et le même masque, puis recopie ses options une à une."),
  ],
  quand="Maintenance courante et migration du DHCP.",
  attention="Sauvegarder avant toute modification.",
  scenario="Migration d'un serveur DHCP vers un nouveau serveur.",
  voir=['ws-dhcp'])

fiche('ws-failover', 'DHCP et DNS', 'Basculement DHCP (failover)', 'procedure', 'moyen', '2 min', 'Configuration DHCP Failover',
  comprendre="Deux serveurs DHCP partagent les mêmes étendues : en répartition de charge (LoadBalance), chacun répond à la moitié des clients ; si l'un tombe, l'autre continue d'attribuer des adresses.",
  l=[
    B("Créer la relation de basculement", r'''
Add-DhcpServerv4Failover `
    -Name "Failover-SiteA-Scope" `
    -ScopeId 172.16.0.0 `
    -PartnerServer "SRV-03.afci.lab" `
    -ComputerName "SRV-01.afci.lab" `
    -LoadBalancePercent 50 `
    -MaxClientLeadTime 01:00:00''', r='moyen',
      q="`-LoadBalancePercent 50` : moitié des clients pour chaque serveur ; `-MaxClientLeadTime` : durée maximale pendant laquelle un serveur seul peut prolonger un bail au-delà de ce que son partenaire connaît."),
    C('Get-DhcpServerv4Scope -ComputerName "SRV-01.afci.lab"', "Étendues sur le premier serveur…"),
    C('Get-DhcpServerv4Scope -ComputerName "SRV-03.afci.lab"', "…et sur le second : elles doivent être identiques."),
    C('Get-DhcpServerv4Failover -ComputerName "SRV-01.afci.lab"', "État de la relation : partenaire et mode."),
  ],
  quand="Haute disponibilité du DHCP.",
  attention="Les deux serveurs doivent être dans le même domaine, autorisés dans l'AD, et leurs horloges synchronisées.",
  verifier="Les clients reçoivent une adresse même si un serveur est arrêté.",
  voir=['ws-script-failover', 'ws-dhcp'])

fiche('ws-dns', 'DHCP et DNS', 'Zones et enregistrements DNS', 'procedure', 'moyen', '5 min',
  'Administration DHCP et DNS sous Windows Server · Créer des enregistrements DNS',
  comprendre="Une zone principale contient les enregistrements d'un domaine ; une zone inverse traduit une adresse en nom (PTR). A associe un nom à une adresse, CNAME un alias à un nom, MX le serveur de messagerie du domaine.",
  l=[
    B("Zone principale intégrée à l'AD", r'''
Add-DnsServerPrimaryZone -Name "corp.example.com" `
                        -ZoneFile "corp.example.com.dns" `
                        -DynamicUpdate Secure''', r='moyen',
      fix="Une zone stockée dans un fichier (`-ZoneFile`) n'accepte pas `-DynamicUpdate Secure`, réservé aux zones intégrées à l'AD : écrire `-ReplicationScope \"Domain\"` à la place de `-ZoneFile …`, ou garder le fichier avec `-DynamicUpdate NonsecureAndSecure`."),
    B("Zone inverse", r'''
Add-DnsServerPrimaryZone -NetworkId "192.168.1.0/24" `
                        -ZoneFile "1.168.192.in-addr.arpa.dns"''', q="Le nom de zone inverse s'écrit à l'envers : 1.168.192.in-addr.arpa."),
    B("Enregistrement A (avec son PTR)", r'''
Add-DnsServerResourceRecordA -Name "serveur1" `
                           -ZoneName "corp.example.com" `
                           -IPv4Address "192.168.1.10" `
                           -CreatePtr''', q="`-CreatePtr` crée en même temps l'enregistrement inverse."),
    B("Enregistrement A (autre exemple)", r'''
Add-DnsServerResourceRecordA `
    -Name "srv04" `
    -ZoneName "afci.lab" `
    -IPv4Address "172.16.2.104"'''),
    B("Alias CNAME", r'''
Add-DnsServerResourceRecordCName -Name "www" `
                               -HostNameAlias "serveur1.corp.example.com" `
                               -ZoneName "corp.example.com"'''),
    B("Alias CNAME (autre exemple)", r'''
Add-DnsServerResourceRecordCName `
    -Name "www" `
    -HostNameAlias "srv01.afci.lab" `
    -ZoneName "afci.lab"'''),
    B("Enregistrement MX", r'''
Add-DnsServerResourceRecordMX -Preference 10 `
                             -Name "@" `
                             -MailExchange "mail.corp.example.com" `
                             -ZoneName "corp.example.com"''', q="`@` : la racine du domaine ; `-Preference` : priorité (le plus petit est essayé en premier)."),
    C('Get-DnsServerResourceRecord -ZoneName "afci.lab" -RRType A', "Vérifie les enregistrements A."),
  ],
  quand="Mise en place d'un DNS interne d'entreprise.",
  attention="Structurer la zone avant de la créer.",
  verifier="`Resolve-DnsName serveur1.corp.example.com` renvoie la bonne adresse.",
  scenario="Mise en place d'un serveur DNS interne d'entreprise.",
  voir=['ws-dns-maintenance', 'ws-dns-diag'])

fiche('ws-dns-maintenance', 'DHCP et DNS', 'Maintenance DNS : nettoyage, redirecteurs, sauvegarde', 'commande', 'moyen', '3 min', 'Administration DHCP et DNS sous Windows Server',
  l=[
    B("Nettoyage automatique des enregistrements périmés", r'''
Set-DnsServerScavenging -ScavengingState $true `
                       -RefreshInterval 7.00:00:00 `
                       -NoRefreshInterval 7.00:00:00 `
                       -ApplyOnAllZones''', q="Un enregistrement dynamique non rafraîchi pendant 7 + 7 jours devient supprimable (format jours.heures:minutes:secondes)."),
    C('Start-DnsServerScavenging -Force', "Lance un nettoyage immédiat.", r='moyen'),
    C('Set-DnsServerForwarder -IPAddress "8.8.8.8","8.8.4.4" -PassThru', "Redirecteurs : à qui le serveur pose les questions qu'il ne sait pas résoudre.",
      fix="L'ancienne fiche l'intitulait « Configurer le transfert de zone » : c'est un redirecteur. Le transfert de zone (copie vers un DNS secondaire) se règle avec `Set-DnsServerPrimaryZone -SecureSecondaries`."),
    B("Portée de réplication de la partition DNS", r'''
Set-DnsServerDirectoryPartition -Name "DomainDnsZones.corp.example.com" `
                               -ReplicationScope "Domain"'''),
    C('Export-DnsServerZone -Name "corp.example.com" -FileName "C:\\DNS_Backup\\corp.example.com.dns"', "Exporte la zone.", fix="Le fichier est écrit dans %windir%\\System32\\dns : `-FileName` attend un simple nom de fichier, sans chemin."),
    C('Import-DnsServerZone -Name "corp.example.com" -FileName "C:\\DNS_Backup\\corp.example.com.dns"', "Importe une zone.", fix="Cette commande n'existe pas dans le module DnsServer : une zone se recharge en recréant la zone avec `Add-DnsServerPrimaryZone -ZoneFile` (fichier placé dans System32\\dns)."),
  ],
  quand="Maintenance et optimisation du serveur DNS.",
  attention="Sauvegarder les zones avant toute modification majeure.",
  scenario="Nettoyage d'une zone polluée par des enregistrements obsolètes.",
  plus=[['Important', 'Le nettoyage automatique évite la pollution de la zone.']],
  voir=['ws-dns'])

fiche('ws-dns-diag', 'DHCP et DNS', 'Diagnostic DHCP et DNS', 'depannage', 'faible', '1 min', 'Administration DHCP et DNS sous Windows Server',
  comprendre="Méthode : vérifier le service, puis ses journaux, puis la résolution, puis la réplication entre contrôleurs.",
  l=[
    C('Resolve-DnsName -Name "serveur1.corp.example.com" -Type A', "Le nom se résout-il ?"),
    B("Requête DNS détaillée avec nslookup", r'''
nslookup
> server 192.168.1.1
> set type=MX
> corp.example.com
> exit''', q="Mode interactif : choisit le serveur interrogé, le type d'enregistrement, puis pose la question."),
    C('Repadmin /showrepl', "État de la réplication de chaque partition."),
    C('Repadmin /syncall /AdeP', "Force la réplication vers tous les contrôleurs.", o=[['/A', 'toutes les partitions'], ['/d', 'noms distinctifs'], ['/e', 'tous les sites'], ['/P', 'pousse les changements']]),
    C('netsh trace start scenario=NetConnection capture=yes tracefile=C:\\traces\\network.etl', "Capture réseau intégrée…"),
    C('netsh trace stop', "…arrêtée quand le problème a été reproduit."),
  ],
  quand="Diagnostic de problèmes DHCP ou DNS.",
  verifier="Identifier précisément l'origine du problème.",
  scenario="Les clients ne reçoivent pas d'adresse ou ne résolvent pas les noms.",
  voir=['ws-dhcp-maintenance', 'ws-dns'])

fiche('ws-dns-securite', 'DHCP et DNS', 'Sécuriser DHCP et DNS', 'commande', 'moyen', '2 min', 'Administration DHCP et DNS sous Windows Server',
  l=[
    B("Le DHCP met à jour le DNS pour ses clients", r'''
Set-DhcpServerv4DnsSetting -DynamicUpdates "Always" `
                          -DeleteDnsRRonLeaseExpiry $true `
                          -UpdateDnsRRForOlderClients $true''', q="Enregistre les clients dans le DNS, y compris les anciens, et supprime leurs enregistrements à l'expiration du bail."),
    C('Set-DnsServerZoneSigning -Name "corp.example.com" -Sign', "Signe la zone avec DNSSEC.",
      fix="Cette commande n'existe pas dans le module DnsServer : signer une zone se fait avec `Invoke-DnsServerZoneSign -ZoneName \"corp.example.com\" -SignWithDefault`."),
    B("Bloquer un domaine malveillant", r'''
Add-DnsServerQueryResolutionPolicy -Name "BlockMaliciousDomains" `
                                 -Action DENY `
                                 -FQDN "EQ,*.malicious.com" `
                                 -PassThru''', q="Politique de résolution : toute question pour *.malicious.com est refusée."),
    B("Mises à jour dynamiques sécurisées uniquement", r'''
Set-DnsServerPrimaryZone -Name "corp.example.com" `
                        -DynamicUpdate Secure''', q="Seules les machines authentifiées du domaine peuvent enregistrer leur nom (zone intégrée à l'AD)."),
  ],
  quand="Renforcement de la sécurité des services réseau.",
  attention="Tester soigneusement avant le déploiement en production.",
  scenario="Sécurisation de DHCP et DNS contre les attaques.",
  voir=['ws-dns'])

fiche('ws-dns-audit', 'DHCP et DNS', 'Auditer les enregistrements DNS', 'commande', 'faible', '1 min', 'Administration DHCP et DNS sous Windows Server',
  l=[
    B("Afficher les enregistrements A dans une grille", r'''
$DNSRecords = Get-DnsServerResourceRecord -ZoneName "corp.example.com" -RRType "A"
$DNSRecords | Select-Object HostName,RecordType,Timestamp | Out-GridView''', q="`Timestamp` vide = enregistrement statique ; une date ancienne = candidat au nettoyage. Out-GridView ouvre une fenêtre filtrable."),
  ],
  quand="Audit mensuel des services réseau.",
  plus=[['Utilisation', "Planifier l'exécution régulière de ces scripts."]],
  voir=['ws-dns-maintenance'])

# ============================ GPO ET LAPS ============================
fiche('ws-gpo', 'GPO et LAPS', 'Créer, lier et régler une GPO', 'procedure', 'moyen', '5 min',
  'Administration Windows Server avec PowerShell · Créer et lier une GPO · Configurer GPO via registre',
  comprendre="Une GPO est un ensemble de réglages ; liée à une OU, elle s'applique aux utilisateurs ou ordinateurs qu'elle contient. `Set-GPRegistryValue` règle une valeur de registre dans la GPO.",
  l=[
    C('New-GPO -Name "Verrouillage Station" -Comment "Stratégie de sécurité de base"', "1. Crée une GPO."),
    C('New-GPLink -Name "Verrouillage Station" -Target "OU=Utilisateurs,DC=corp,DC=example,DC=com"', "2. La lie à une OU."),
    B("3. Exemple de réglage : interdire le Gestionnaire des tâches", r'''
Set-GPRegistryValue -Name "Verrouillage Station" -Key "HKLM\Software\Microsoft\Windows\CurrentVersion\Policies\System" `
                    -ValueName "DisableTaskMgr" -Type DWord -Value 1''',
      fix="DisableTaskMgr est un réglage utilisateur : il se place sous HKCU (`HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System`). Sous HKLM, il n'a pas d'effet."),
    C('Invoke-GPUpdate -Computer "CLIENT01" -Force', "4. Applique tout de suite sur un poste (sinon jusqu'à 90 minutes)."),
    B("GPO pour Windows LAPS", r'''
New-GPO -Name "GPO-SEC-Windows-LAPS-Ordinateurs" `
    -Comment "Gestion automatique des mots de passe admin locaux via Windows LAPS"'''),
    B("La lier à l'OU Ordinateurs", r'''
New-GPLink `
    -Name "GPO-SEC-Windows-LAPS-Ordinateurs" `
    -Target "OU=Ordinateurs,DC=afci,DC=lab" `
    -LinkEnabled Yes'''),
    C('Get-GPO -All | Where-Object { $_.DisplayName -like "*LAPS*" }', "Vérifie que la GPO existe."),
  ],
  quand="Déploiement de stratégies sur les postes.",
  attention="Tester sur une OU de test d'abord : une GPO peut toucher des centaines de machines.",
  verifier="`gpresult /r` sur un poste liste la GPO appliquée.",
  scenario="Déploiement de politiques de sécurité sur tous les postes.",
  voir=['ws-laps'])

fiche('ws-laps', 'GPO et LAPS', 'Windows LAPS : mots de passe administrateur local', 'procedure', 'eleve', '15 min',
  'Déploiement Windows LAPS · Configurer GPO via registre',
  comprendre="Windows LAPS donne à chaque poste un mot de passe d'administrateur local unique, changé automatiquement et stocké dans l'AD. Un attaquant qui vole le mot de passe d'une machine ne peut plus l'utiliser sur toutes les autres.",
  l=[
    C('Get-WindowsCapability -Name RSAT*LAPS* -Online', "1. Cherche les outils LAPS installables.", fix="Sur Windows Server 2019 et suivants à jour (avril 2023), le module LAPS est intégré : cette étape peut ne rien trouver, ce qui est normal."),
    C('Add-WindowsCapability -Online -Name Rsat.Laps.Tools~~~~0.0.1.0', "Les installe si nécessaire."),
    C('Import-Module LAPS', "Charge le module."),
    C('Update-LapsADSchema', "2. Ajoute au schéma AD les attributs de LAPS (une seule fois par forêt).", r='eleve', w="Modification du schéma : irréversible, demande les droits d'administrateur du schéma."),
    C('Set-LapsADComputerSelfPermission -Identity "OU=Ordinateurs,DC=afci,DC=lab"', "3. Autorise les ordinateurs de l'OU à écrire leur propre mot de passe."),
    B("4. Qui peut lire les mots de passe", r'''
Set-LapsADReadPasswordPermission `
    -Identity "OU=Ordinateurs,DC=afci,DC=lab" `
    -AllowedPrincipals "GG_IT_Admin"'''),
    C('$LAPSRegistryKey = "HKLM\\Software\\Microsoft\\Policies\\LAPS"', "5. Clé de stratégie de LAPS…"),
    C('$GPOName = "GPO-SEC-Windows-LAPS-Ordinateurs"', "…et GPO à régler."),
    B("Sauvegarde dans l'Active Directory", r'''
Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "BackupDirectory" -Type DWord -Value 1''', r='moyen',
      fix="Pour LAPS, BackupDirectory = 1 sauvegarde dans Entra ID (Azure AD) et 2 dans l'Active Directory : pour un domaine local, mettre `-Value 2`."),
    B("Durée de validité (30 jours)", r'''
Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "PasswordAgeDays" -Type DWord -Value 30'''),
    B("Longueur du mot de passe", r'''
Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "PasswordLength" -Type DWord -Value 14'''),
  ],
  quand="Gestion automatique des mots de passe administrateur locaux.",
  attention="Opération sensible : droits d'administrateur d'entreprise et du schéma.",
  verifier="`Get-LapsADPassword -Identity CLIENT01 -AsPlainText` affiche le mot de passe géré (compte autorisé).",
  voir=['ws-script-laps', 'ws-gpo'])

# ============================ PARTAGES ============================
fiche('ws-partages', 'Partages', 'Serveur de fichiers : dossiers, NTFS et SMB', 'procedure', 'moyen', '10 min',
  'Installer Serveur de Fichiers · Créer l\'arborescence et les partages · Créer les partages SMB',
  comprendre="Un partage a deux couches de droits : SMB (accès par le réseau) et NTFS (accès au fichier). Le droit effectif est le plus restrictif des deux. Bonne pratique : droits NTFS précis par groupes, droits SMB simples.",
  l=[
    C('Install-WindowsFeature FS-FileServer -IncludeManagementTools', "1. Installe le rôle Serveur de fichiers."),
    C('Get-WindowsFeature FS-FileServer | Select-Object Name, Installed', "Vérifie l'installation."),
    B("2. Arborescence", r'''
New-Item -ItemType Directory -Path "C:\Shares\Commun" -Force
New-Item -ItemType Directory -Path "C:\Shares\Formation" -Force
New-Item -ItemType Directory -Path "C:\Shares\Administration" -Force'''),
    B("3. Retirer les droits NTFS hérités", r'''
$Folders = @("C:\Shares\Commun", "C:\Shares\Formation", "C:\Shares\Administration")
foreach ($folder in $Folders) {
    icacls $folder /inheritance:r
    icacls $folder /remove "Users"
}''', r='moyen', q="`/inheritance:r` coupe l'héritage et retire les droits hérités ; on retire ensuite le groupe Users.",
      w="Sur un Windows en français, le groupe s'appelle « Utilisateurs » : `icacls /remove \"Users\"` ne trouve rien. Le SID `*S-1-5-32-545` marche dans toutes les langues."),
    B("4. Droits NTFS par groupes", r'''
icacls "C:\Shares\Commun" /grant `
  "AFCI\LD-FS-Commun-F:(OI)(CI)(F)" `
  "AFCI\DL-FS-Commun-RW:(OI)(CI)(M)" `
  "AFCI\DL-FS-Commun-R:(OI)(CI)(RX)"''',
      q="`(OI)(CI)` : hérité par les fichiers et sous-dossiers ; F = contrôle total, M = modification, RX = lecture et exécution.",
      fix="Deux groupes s'appellent ici `DL-FS-…` alors qu'ils sont créés sous le nom `LD-FS-…` : icacls échoue sur des groupes inexistants. Écrire `AFCI\\LD-FS-Commun-RW` et `AFCI\\LD-FS-Commun-R`."),
    B("5. Partages SMB", r'''
New-SmbShare -Name "Commun$" `
  -Path "C:\Shares\Commun" `
  -ChangeAccess "AFCI\LD-FS-Commun-RW" `
  -ReadAccess "AFCI\LD-FS-Commun-R" `
  -FullAccess "AFCI\LD-FS-Administration-F"

New-SmbShare -Name "Formation$" `
  -Path "C:\Shares\Formation" `
  -ChangeAccess "AFCI\LD-FS-Formation-RW" `
  -ReadAccess "AFCI\LD-FS-Formation-R" `
  -FullAccess "AFCI\LD-FS-Administration-F"''', q="Le `$` final masque le partage dans le voisinage réseau (il reste accessible par son chemin)."),
    C('Get-SmbShareAccess Commun$', "Vérifie les droits SMB…"),
    C('Get-SmbShareAccess Formation$', "…de chaque partage."),
  ],
  quand="Mise en place d'un serveur de fichiers.",
  attention="Les permissions NTFS et SMB se cumulent : le plus restrictif l'emporte.",
  verifier="Accès au partage depuis un client du domaine, avec les droits attendus.",
  voir=['ws-groupes', 'ws-nfs'])

fiche('ws-nfs', 'Partages', 'Monter un partage NFS sous Windows', 'commande', 'moyen', '2 min', 'Montage de partage NFS',
  comprendre="Windows sait monter des partages NFS (TrueNAS, Linux) avec la fonctionnalité « Client pour NFS » : Paramètres → Applications → Fonctionnalités facultatives, ou `Enable-WindowsOptionalFeature -Online -FeatureName ServicesForNFS-ClientOnly`.",
  l=[
    C('mount -o anon 192.168.100.10:/mnt/tank/vmbackups Z:', "Monte le partage en anonyme sur le lecteur Z: (invite de commandes, pas PowerShell, où `mount` est un autre outil).", o=[['-o anon', 'accès anonyme']]),
    C('mount -o user=mon_user,password=mon_mdp 192.168.100.10:/mnt/tank/vmbackups Z:', "Avec authentification.",
      fix="Le client NFS de Windows ne connaît pas `-o user=…,password=…` : la syntaxe est `mount -u:mon_user -p:* 192.168.100.10:/mnt/tank/vmbackups Z:` (`*` demande le mot de passe)."),
    C('umount Z:', "Démonte le lecteur."),
  ],
  quand="Accès à des partages NFS depuis Windows.",
  attention="Prérequis : fonctionnalité « Client pour NFS » installée (éditions Pro, Entreprise ou Server).",
  verifier="Le lecteur Z: montre le contenu du partage.",
  scenario="Accès à un partage TrueNAS depuis Windows.",
  voir=['lx-nfs'])

# ============================ ACCÈS DISTANT ============================
fiche('ws-rdp', 'Accès distant', 'Activer le Bureau à distance', 'commande', 'moyen', '15 s', 'Configurer Remote Desktop',
  l=[
    B("Autoriser les connexions RDP", r'''
Set-ItemProperty -Path "HKLM:\System\CurrentControlSet\Control\Terminal Server" `
                 -Name "fDenyTSConnections" -Value 0''', r='moyen',
      fix="L'ancienne page doublait les barres obliques inverses du chemin (`HKLM:\\\\System\\\\…`), un reste d'échappement : le chemin correct n'en a qu'une."),
    C('Enable-NetFirewallRule -DisplayGroup "Remote Desktop"', "Ouvre le port 3389 dans le pare-feu.", fix="Sur un Windows en français : `-DisplayGroup \"Bureau à distance\"`."),
    C('Add-LocalGroupMember -Group "Remote Desktop Users" -Member "[[NOM_UTILISATEUR]]"', "Autorise un utilisateur.", fix="Sur un Windows en français : `-Group \"Utilisateurs du Bureau à distance\"`."),
  ],
  quand="Accès à distance à un serveur Windows.",
  attention="Sécuriser RDP : NLA activé, utilisateurs limités, jamais exposé directement sur Internet.",
  verifier="Connexion RDP réussie (`mstsc /v:serveur`).",
  voir=['ws-remoting'])

fiche('ws-remoting', 'Accès distant', 'PowerShell Remoting (WinRM)', 'commande', 'moyen', '5 min',
  'Configurer PowerShell Remoting · Exécution de commandes à distance',
  comprendre="PowerShell Remoting exécute des commandes sur d'autres machines via WinRM (HTTP 5985, HTTPS 5986). Dans un domaine, Kerberos authentifie ; hors domaine, il faut déclarer les machines de confiance (TrustedHosts).",
  l=[
    C('Enable-PSRemoting -Force', "Active WinRM et ouvre le pare-feu."),
    C('Set-Item WSMan:\\localhost\\Client\\TrustedHosts -Value "[[IP_PC_ADMIN]]" -Force', "Hors domaine : déclare une machine de confiance.", r='moyen', w="Ne pas mettre `*` : n'importe quelle machine deviendrait de confiance."),
    C('winrm quickconfig', "Configuration rapide de WinRM (vérifie service et écouteur)."),
    C('Enter-PSSession -ComputerName "SRV-01" -Credential (Get-Credential)', "Session interactive sur le serveur."),
    B("Exécuter une commande à distance", r'''
Invoke-Command -ComputerName "SRV-01" -ScriptBlock {
    Get-Service | Where-Object {$_.Status -eq "Running"}
}'''),
    B("Créer un partage à distance", r'''
Invoke-Command -ComputerName "SRV-01" -ScriptBlock {
    New-Item -Path "C:\Partages\Test" -ItemType Directory -Force
    New-SmbShare -Name "TestShare" -Path "C:\Partages\Test" -FullAccess "Administrateurs"
}''', q="Le bloc entier s'exécute sur SRV-01 ; « Administrateurs » est le nom du groupe sur un Windows en français."),
  ],
  quand="Administration centralisée de plusieurs serveurs.",
  attention="En production, sécuriser WinRM avec HTTPS.",
  verifier="La commande s'exécute correctement sur l'hôte distant.",
  voir=['ws-rdp'])

# ============================ RRAS ET IPAM ============================
fiche('ws-rras', 'RRAS et IPAM', 'Installer RRAS (routage)', 'procedure', 'eleve', '5 min',
  'Installer et configurer RRAS · Commandes Réseau PowerShell (Windows)',
  comprendre="RRAS (Routage et accès à distance) fait d'un Windows Server un routeur, un serveur VPN ou un NAT.",
  l=[
    C('Install-WindowsFeature RemoteAccess, Routing -IncludeManagementTools', "1. Installe le rôle avec le routage."),
    C('Install-WindowsFeature RemoteAccess -IncludeManagementTools', "Variante : rôle Accès à distance seul."),
    C('Install-RemoteAccess -VpnType RoutingOnly', "2. Configure RRAS en routeur uniquement (sans VPN)."),
    C('Set-Service RemoteAccess -StartupType Automatic', "3. Démarrage automatique…"),
    C('Start-Service RemoteAccess', "…et démarrage du service."),
    B("Redirection de port (NAT statique)", r'''
Add-NetNatStaticMapping -NatName "CorpNAT" -Protocol TCP -ExternalIPAddress 203.0.113.25 `
                       -InternalIPAddress 192.168.1.50 -InternalPort 3389 -ExternalPort 3389''', r='eleve',
      q="Redirige le port 3389 de l'adresse publique vers une machine interne.",
      w="Exposer RDP (3389) sur Internet est une cible d'attaque majeure : passer par un VPN ou une passerelle RDS.",
      fix="`Add-NetNatStaticMapping` vise un NAT WinNAT créé par `New-NetNat -Name \"CorpNAT\"`, pas le NAT de RRAS."),
  ],
  quand="Configuration d'un serveur comme routeur.",
  attention="Un redémarrage est nécessaire après l'installation.",
  voir=['ws-script-rras', 'ws-nat', 'ws-relais'])

fiche('ws-ipam', 'RRAS et IPAM', 'IPAM : gestion centralisée des adresses', 'procedure', 'moyen', '15 min', 'Déploiement IPAM',
  comprendre="IPAM découvre les contrôleurs, serveurs DHCP et DNS du domaine, puis centralise le suivi des plages d'adresses. Le provisionnement par GPO donne au serveur IPAM les droits nécessaires sur chaque serveur géré.",
  l=[
    C('Install-WindowsFeature IPAM -IncludeManagementTools', "1. Installe IPAM."),
    C('Add-WindowsCapability -Online -Name Rsat.GroupPolicy.Management.Tools~~~~0.0.1.0', "2. Installe la console de gestion des GPO."),
    B("3. Provisionnement par GPO", r'''
Invoke-IpamGpoProvisioning `
    -Domain "afci.lab" `
    -GpoPrefixName "IPAM_AFCI" `
    -IpamServerFqdn "SRV-01.afci.lab"'''),
    C('Start-ScheduledTask -TaskPath "\\Microsoft\\Windows\\IPAM\\" -TaskName "ServerDiscovery"', "4. Lance la découverte des serveurs."),
  ],
  quand="Gestion centralisée des adresses IP d'un environnement Windows.",
  attention="La découverte prend plusieurs heures : attendre avant de configurer.",
  voir=['ws-script-ipam'])

# ============================ PROCÉDURES COMPLÈTES ============================
fiche('ws-script-rras', 'Procédures complètes', 'Script : serveur routeur RRAS', 'procedure', 'eleve', '5 min', 'Script complet : Configuration RRAS avec NAT',
  l=[
    B("Configuration complète (exemple RT1)", r'''
# 1. Installer les rôles nécessaires
Install-WindowsFeature RemoteAccess, Routing -IncludeManagementTools
Restart-Computer -Force

# 2. Activer le service RRAS
Install-RemoteAccess -VpnType RoutingOnly

# 3. Démarrer et configurer le service
Set-Service RemoteAccess -StartupType Automatic
Start-Service RemoteAccess

# 4. Configurer les interfaces (exemple pour RT1)
# Interface WAN (vers Internet)
New-NetIPAddress -InterfaceIndex 1 -IPAddress 172.16.2.141 -PrefixLength 28 -DefaultGateway 172.16.2.142

# Interface LAN (utilisateurs)
New-NetIPAddress -InterfaceIndex 2 -IPAddress 172.16.1.254 -PrefixLength 24

# Interface Serveurs
New-NetIPAddress -InterfaceIndex 5 -IPAddress 172.16.2.62 -PrefixLength 26

# 5. Configurer les routes statiques
New-NetRoute -DestinationPrefix "172.16.0.0/24" -NextHop "172.16.2.140" -InterfaceIndex 2
New-NetRoute -DestinationPrefix "172.16.2.0/26" -NextHop "172.16.2.140" -InterfaceIndex 2

# 6. Activer le forwarding IP
Set-NetIPInterface -InterfaceAlias "Ethernet" -Forwarding Enabled
Set-NetIPInterface -InterfaceAlias "Ethernet 2" -Forwarding Enabled

# 7. Configurer DHCP Relay (optionnel)
netsh routing ip relay install
netsh routing ip relay add dhcpserver 172.16.2.1

# 8. Activer les règles de pare-feu nécessaires
Enable-NetFirewallRule -DisplayGroup "File and Printer Sharing"
Enable-NetFirewallRule -DisplayGroup "Remote Service Management"

Write-Host "Configuration RRAS terminée avec succès!" -ForegroundColor Green''', r='eleve',
      w="`Restart-Computer` à l'étape 1 coupe le script : lancer les étapes 1, puis 2 à 8 après le redémarrage.",
      fix="Malgré son titre « RRAS avec NAT », le script ne configure pas de NAT : pour cela, ajouter l'interface WAN au NAT de RRAS (console Routage et accès distant, ou `netsh routing ip nat add interface \"Ethernet\" full`)."),
  ],
  quand="Configuration complète d'un serveur comme routeur.",
  attention="Adapter les adresses et les numéros d'interfaces à la topologie.",
  verifier="Le trafic passe entre les réseaux.",
  voir=['ws-rras'])

fiche('ws-script-dc', 'Procédures complètes', 'Script : promotion en contrôleur de domaine répliqué', 'procedure', 'eleve', '10-30 min', 'Script complet : Promotion en DC répliqué',
  l=[
    B("Promouvoir SRV-03", r'''
# Variables de configuration
$ServerName = "SRV-03"
$DomainName = "afci.lab"
$DomainNetbios = "AFCI"
$ServerIP = "172.16.2.65"
$ServerGateway = "172.16.2.126"
$PrimaryDNS = "172.16.2.1"
$SecondaryDNS = "8.8.8.8"

# 1. Configuration réseau
$Adapter = Get-NetAdapter -Physical | Where-Object {$_.Status -eq 'Up'} | Select-Object -First 1
Set-NetIPInterface -InterfaceIndex $Adapter.InterfaceIndex -Dhcp Disabled
New-NetIPAddress -InterfaceIndex $Adapter.InterfaceIndex `
    -IPAddress $ServerIP `
    -PrefixLength 26 `
    -DefaultGateway $ServerGateway
Set-DnsClientServerAddress -InterfaceIndex $Adapter.InterfaceIndex `
    -ServerAddresses @($PrimaryDNS, $SecondaryDNS)

# 2. Renommage du serveur
Rename-Computer -NewName $ServerName -Force -Restart:$false

# 3. Jonction au domaine (si nécessaire)
$CurrentDomain = (Get-CimInstance Win32_ComputerSystem).Domain
if ($CurrentDomain -ne $DomainName) {
    $Creds = Get-Credential -UserName "$DomainNetbios\Administrator"
    Add-Computer -DomainName $DomainName -Credential $Creds -Force -Restart
    exit 0
}

# 4. Installation des rôles AD
Install-WindowsFeature AD-Domain-Services, DNS -IncludeManagementTools

# 5. Découverte du DC existant
$SourceDC_FQDN = (Resolve-DnsName -Name $PrimaryDNS -Type PTR).NameHost
if ([string]::IsNullOrEmpty($SourceDC_FQDN)) {
    $SourceDC_FQDN = "SRV-01.$DomainName"
}

# 6. Promotion en DC répliqué
$SafeModePwd = Read-Host -AsSecureString -Prompt "Mot de passe SAFE MODE"
$PromotionCreds = Get-Credential -UserName "$DomainNetbios\Administrator"

Install-ADDSDomainController `
    -DomainName $DomainName `
    -SafeModeAdministratorPassword $SafeModePwd `
    -Credential $PromotionCreds `
    -InstallDns `
    -NoGlobalCatalog:$false `
    -SiteName "Default-First-Site-Name" `
    -ReplicationSourceDC $SourceDC_FQDN `
    -CreateDnsDelegation:$false `
    -NoRebootOnCompletion:$false `
    -Force

Write-Host "Promotion réussie! Redémarrage en cours..." -ForegroundColor Green''', r='eleve',
      q="Le script se lance deux fois : la première fois, il configure le réseau, renomme et joint le domaine puis redémarre (`exit 0`) ; la seconde, il promeut le serveur.",
      w="DNS secondaire 8.8.8.8 sur un contrôleur de domaine : en cas de panne du DNS interne, les recherches du domaine partent sur Internet et échouent. Préférer un second DNS interne."),
  ],
  quand="Ajout d'un contrôleur de domaine répliqué dans un domaine existant.",
  attention="Opération irréversible en pratique ; redémarrage nécessaire.",
  verifier="`repadmin /replsummary` montre une réplication saine.",
  voir=['ws-dc-replique'])

fiche('ws-script-failover', 'Procédures complètes', 'Script : basculement DHCP entre deux serveurs', 'procedure', 'moyen', '5 min', 'Script complet : Configuration DHCP Failover',
  l=[
    B("Failover entre SRV-01 et SRV-03", r'''
# 1. Installer le rôle DHCP sur SRV-03 (si nécessaire)
Install-WindowsFeature -Name DHCP -IncludeManagementTools

# 2. Autoriser le service dans le pare-feu
netsh advfirewall firewall add rule name="DHCP Server" dir=in action=allow protocol=UDP localport=67,68

# 3. Redémarrer le service
Restart-Service DHCPServer -Force
Set-Service -Name DHCPServer -StartupType Automatic

# 4. Configuration du failover pour le scope Site A
Add-DhcpServerv4Failover `
    -Name "Failover-SiteA-Scope" `
    -ScopeId 172.16.0.0 `
    -PartnerServer "SRV-03.afci.lab" `
    -ComputerName "SRV-01.afci.lab" `
    -LoadBalancePercent 50 `
    -MaxClientLeadTime 01:00:00

# 5. Configuration du failover pour le scope Site B
Add-DhcpServerv4Failover `
    -Name "Failover-SiteB-Scope" `
    -ScopeId 172.16.1.0 `
    -PartnerServer "SRV-03.afci.lab" `
    -ComputerName "SRV-01.afci.lab" `
    -LoadBalancePercent 50 `
    -MaxClientLeadTime 01:00:00

# 6. Vérification des scopes
Write-Host "=== Scopes sur SRV-01 ===" -ForegroundColor Cyan
Get-DhcpServerv4Scope -ComputerName "SRV-01.afci.lab" | Format-Table ScopeId, Name, State

Write-Host "`n=== Scopes sur SRV-03 ===" -ForegroundColor Cyan
Get-DhcpServerv4Scope -ComputerName "SRV-03.afci.lab" | Format-Table ScopeId, Name, State

Write-Host "`n=== État du failover ===" -ForegroundColor Cyan
Get-DhcpServerv4Failover -ComputerName "SRV-01.afci.lab" | Format-Table Name, PartnerServer, Mode

Write-Host "`nConfiguration DHCP Failover terminée avec succès!" -ForegroundColor Green''',
      q="DHCP utilise UDP 67 (serveur) et 68 (client). `` `n `` dans les messages : retour à la ligne en PowerShell."),
  ],
  quand="Haute disponibilité du service DHCP.",
  attention="Les deux serveurs doivent être dans le même domaine.",
  verifier="Les clients reçoivent une adresse même si un serveur DHCP est arrêté.",
  voir=['ws-failover'])

fiche('ws-script-ipam', 'Procédures complètes', 'Script : déploiement IPAM complet', 'procedure', 'moyen', '15 min', 'Script complet : Déploiement IPAM',
  l=[
    B("Déploiement IPAM en mode GPO", r'''
# 1. Installation IPAM
Install-WindowsFeature IPAM -IncludeManagementTools
Restart-Computer

# 2. Installer RSAT GPMC pour GPO
Add-WindowsCapability -Online -Name Rsat.GroupPolicy.Management.Tools~~~~0.0.1.0
Add-WindowsCapability -Online -Name Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0

# 3. Importer les modules
Import-Module GroupPolicy
Import-Module ActiveDirectory
Import-Module IpamServer

# 4. Provisionnement IPAM via GPO
Invoke-IpamGpoProvisioning `
    -Domain "afci.lab" `
    -GpoPrefixName "IPAM_AFCI" `
    -IpamServerFqdn "SRV-01.afci.lab"

# 5. Démarrer la découverte
Start-ScheduledTask -TaskPath "\Microsoft\Windows\IPAM\" -TaskName "ServerDiscovery"

# 6. Attendre la découverte (2-4 heures)
Write-Host "Découverte en cours (2 à 4 heures)..." -ForegroundColor Yellow
Write-Host "Les serveurs DC/DHCP/DNS seront découverts automatiquement" -ForegroundColor White

# 7. Vérifier l'état de découverte (après attente)
Write-Host "`n=== État des serveurs découverts ===" -ForegroundColor Cyan
Get-IpamServerInventory | Format-Table ServerFqdn, ServiceType, ManageabilityStatus

# 8. Configuration de la structure réseau (post-découverte)
Add-IpamBlock -NetworkId "172.16.0.0/16" -Description "Infrastructure AFCI" -Owner "IT-AFCI"

Add-IpamSubnet -NetworkId "172.16.0.0/24" -SubnetName "SiteA-Users" -Site "SiteA" -Description "Utilisateurs Site A"
Add-IpamSubnet -NetworkId "172.16.1.0/24" -SubnetName "SiteB-Users" -Site "SiteB" -Description "Utilisateurs Site B"
Add-IpamSubnet -NetworkId "172.16.2.0/26" -SubnetName "Infra-Serveurs" -Description "Réseau Serveurs-SiteA"
Add-IpamSubnet -NetworkId "172.16.2.64/26" -SubnetName "Infra-Serveurs" -Description "Réseau Serveurs-SiteB"
Add-IpamSubnet -NetworkId "172.16.2.128/28" -SubnetName "Infra-Serveurs" -Description "Réseau interconnexion"

Write-Host "`nIPAM déployé avec succès!" -ForegroundColor Green''',
      w="`Restart-Computer` à l'étape 1 et l'attente de plusieurs heures à l'étape 6 : ce script se lance en trois fois (étape 1 ; étapes 2 à 5 ; étapes 7 et 8 le lendemain)."),
  ],
  quand="Gestion centralisée des adresses IP d'un environnement Windows.",
  attention="La découverte prend plusieurs heures.",
  verifier="Les serveurs apparaissent dans la console IPAM avec l'état « Gérable ».",
  voir=['ws-ipam'])

fiche('ws-script-laps', 'Procédures complètes', 'Script : déploiement Windows LAPS complet', 'procedure', 'eleve', '15 min', 'Script complet : Déploiement Windows LAPS',
  l=[
    B("Déploiement Windows LAPS (domaine afci.lab)", r'''
# Script de déploiement Windows LAPS
# Domaine : afci.lab
# OU cible : OU=Ordinateurs,DC=afci,DC=lab

# 1. Installer le module LAPS
Get-WindowsCapability -Name RSAT*LAPS* -Online
Add-WindowsCapability -Online -Name Rsat.Laps.Tools~~~~0.0.1.0

Import-Module LAPS
Import-Module GroupPolicy

# Variables
$DomainOU        = "OU=Ordinateurs,DC=afci,DC=lab"
$GPOName         = "GPO-SEC-Windows-LAPS-Ordinateurs"
$LAPSRegistryKey = "HKLM\Software\Microsoft\Policies\LAPS"
$LAPSReaders     = "GG_IT_Admin"

# 2. Mise à jour du schéma Active Directory (1 seule fois)
Update-LapsADSchema

# 3. Autoriser les ordinateurs à écrire leur mot de passe
Set-LapsADComputerSelfPermission -Identity $DomainOU

# 4. Délégation de lecture des mots de passe LAPS
Set-LapsADReadPasswordPermission `
    -Identity $DomainOU `
    -AllowedPrincipals $LAPSReaders

# 5. Création de la GPO LAPS
if (-not (Get-GPO -Name $GPOName -ErrorAction SilentlyContinue)) {
    New-GPO -Name $GPOName -Comment "Gestion automatique des mots de passe admin locaux via Windows LAPS"
}

# 6. Lier la GPO à l'OU Ordinateurs
New-GPLink `
    -Name $GPOName `
    -Target $DomainOU `
    -LinkEnabled Yes

# 7. Configuration LAPS via registre
Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "BackupDirectory" -Type DWord -Value 1

Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "PasswordAgeDays" -Type DWord -Value 30

Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "PasswordLength" -Type DWord -Value 14

Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "PasswordComplexity" -Type DWord -Value 4

Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "AdminAccountName" -Type String -Value "Administrator"

Set-GPRegistryValue -GpoName $GPOName -Key $LAPSRegistryKey `
    -ValueName "EnablePasswordEncryption" -Type DWord -Value 1

Write-Host "=== Déploiement Windows LAPS terminé avec succès ===" -ForegroundColor Green''', r='eleve',
      q="PasswordComplexity 4 : majuscules, minuscules, chiffres et caractères spéciaux ; EnablePasswordEncryption : mot de passe chiffré dans l'AD (niveau fonctionnel 2016 requis).",
      fix="BackupDirectory = 1 envoie les mots de passe vers Entra ID (Azure AD) : pour l'Active Directory, mettre 2. AdminAccountName ne sert qu'à gérer un compte personnalisé : pour le compte Administrateur intégré, ne pas le définir (sur un Windows en français, il s'appelle d'ailleurs « Administrateur »)."),
  ],
  quand="Sécurisation des mots de passe administrateur locaux.",
  attention="Nécessite des droits d'administrateur d'entreprise et du schéma.",
  verifier="Les mots de passe d'administrateur local sont gérés automatiquement : `Get-LapsADPassword`.",
  voir=['ws-laps'])

out = sys.argv[1]
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    f.write("/* Domaine Windows & PowerShell : cartes Windows et PowerShell de l'ancienne page, cartes « Commandes Réseau PowerShell »\n"
            "   et les 45 blocs de l'ancienne page Windows/Base-de-données-commandes-Windows.html (fusionnée).\n"
            "   Fichier généré depuis un script Python (chaînes brutes : les accents graves de PowerShell restent tels quels). */\n")
    f.write("window.CMD = window.CMD || { domaines: [], fiches: [] };\nwindow.CMD.fiches = window.CMD.fiches.concat(")
    f.write(json.dumps(F, ensure_ascii=False, indent=1))
    f.write(");\n")
print(len(F), 'fiches écrites dans', out)
