/* Domaine Périphériques : imprimantes, USB, écrans, son et scanners, sous Windows et Linux. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

/* ======================= WINDOWS ======================= */
{ id: 'pe-win-imprimantes', d: 'peripheriques', g: 'Windows', t: 'Imprimantes sous Windows (PowerShell)', type: 'commande', r: 'moyen', du: '2 min', src: '1. Windows (PowerShell) - Imprimantes', plateforme: 'Windows',
  comprendre: "Une imprimante Windows associe un pilote (DriverName) et un port (USB, IP). Une imprimante réseau partagée par un serveur d'impression s'ajoute par son chemin \\\\serveur\\partage.",
  l: [
    { c: `Get-Printer | Format-Table Name, DriverName, PortName, Shared, Published`, q: "Imprimantes installées et leur pilote, port et partage." },
    { c: `Add-Printer -Name "[[HP_LaserJet]]" -DriverName "[[HP LaserJet P3015 Series PCL6]]" -PortName "USB001"`, q: "Ajoute une imprimante locale (le pilote doit déjà être installé)." },
    { c: `Add-Printer -ConnectionName "\\\\[[print-server]]\\[[HP_Color_LaserJet]]"`, q: "Se connecte à une imprimante partagée par un serveur." },
    { c: `Set-Printer -Name "[[HP_LaserJet]]" -Shared $true -ShareName "[[HP_LaserJet_Shared]]" -Published $true`, q: "La partage sur le réseau et la publie dans l'Active Directory." },
    { c: `Remove-Printer -Name "[[Old_Printer]]"`, q: "Supprime une imprimante.", r: 'moyen' },
    { c: `Get-PrintJob -PrinterName "[[HP_LaserJet]]" | Where-Object {$_.JobStatus -eq "Error"} | Remove-PrintJob`, q: "Supprime les travaux en erreur qui bloquent la file." },
    { c: `Restart-PrintJob -PrinterName "[[HP_LaserJet]]" -ID [[5]]`, q: "Relance un travail." },
    { c: `pnputil.exe -i -a "C:\\Drivers\\HP\\*.inf"`, q: "Installe un pilote depuis ses fichiers .inf.", fix: "Ancienne syntaxe, encore acceptée ; la forme actuelle est `pnputil /add-driver C:\\Drivers\\HP\\*.inf /install`." }
  ],
  quand: "Gestion des imprimantes sous Windows.",
  attention: "S'assurer d'avoir les bons pilotes.",
  scenario: "Déploiement d'imprimantes sur un parc Windows.",
  plus: [['Automatisation', 'Déploiement massif possible (voir le script).']],
  voir: ['pe-scripts', 'pe-depannage'] },

{ id: 'pe-win-usb', d: 'peripheriques', g: 'Windows', t: 'USB, écrans et son sous Windows', type: 'commande', r: 'moyen', du: '1 min', src: '2. Windows (PowerShell) - Périphériques USB et autres', plateforme: 'Windows',
  comprendre: "Chaque périphérique a un InstanceId unique (pour l'USB : fabricant VID, produit PID, numéro de série). C'est lui qu'on vise pour activer ou désactiver un appareil précis.",
  l: [
    { c: `Get-PnpDevice | Where-Object {$_.Present} | Format-Table FriendlyName, Status, InstanceId`, q: "Périphériques branchés, avec leur InstanceId." },
    { c: `Disable-PnpDevice -InstanceId "[[USB\\VID_0781&PID_5583\\AA0123456789]]" -Confirm:$false`, q: "Désactive un périphérique (ici une clé USB).", r: 'moyen', o: [['-Confirm:$false', 'sans demande de confirmation']] },
    { c: `Enable-PnpDevice -InstanceId "[[USB\\VID_0781&PID_5583\\AA0123456789]]" -Confirm:$false`, q: "Le réactive." },
    { c: `DisplaySwitch.exe /internal`, q: "Écran intégré uniquement.",
      fix: "L'ancienne fiche disait DisplaySwitch.exe fourni par le Windows SDK : il est intégré à Windows (C:\\Windows\\System32, vérifié)." },
    { c: `DisplaySwitch.exe /external`, q: "Écran externe uniquement." },
    { c: `DisplaySwitch.exe /extend`, q: "Étend le bureau sur les deux écrans." },
    { c: `DisplaySwitch.exe /clone`, q: "Duplique l'affichage." },
    { c: `Install-Module -Name AudioDeviceCmdlets`, q: "Installe le module qui fournit les commandes audio ci-dessous (PowerShell Gallery)." },
    { c: `Get-AudioDevice -List | Where-Object {$_.Type -eq "Playback"} | Format-Table Name, ID`, q: "Sorties audio et leur identifiant." },
    { c: `Set-AudioDevice -ID "[[{0.0.0.00000000}.{a12b3c4d-5e67-8f90-1234-567890abcdef}]]"`, q: "Choisit la sortie audio par défaut." }
  ],
  quand: "Gestion des périphériques Windows.",
  attention: "Manipulation directe du matériel : noter l'InstanceId avant de désactiver.",
  scenario: "Désactivation d'un périphérique USB problématique.",
  plus: [['Dépannage', 'Résolution de conflits matériels.']],
  voir: ['pe-depannage'] },

{ id: 'pe-win-scanner', d: 'peripheriques', g: 'Windows', t: 'Scanners sous Windows (WIA)', type: 'procedure', r: 'faible', du: '3 min', src: '3. Windows (PowerShell) - Scanners', plateforme: 'Windows',
  comprendre: "WIA (Windows Image Acquisition) est l'interface de numérisation de Windows ; PowerShell la pilote à travers un objet COM.",
  l: [
    { b: "Lister les scanners", code:
`$deviceManager = New-Object -ComObject WIA.DeviceManager
$deviceManager.DeviceInfos | Where-Object {$_.Type -eq 1} | Select-Object Properties`, q: "Type 1 = scanner." },
    { b: "Numériser un document", code:
`$device = $deviceManager.DeviceInfos.Item(1).Connect()
$scanner = $device.Items.Item(1)
$image = $scanner.Transfer()
$image.SaveFile("C:\\Scans\\document_$(Get-Date -Format 'yyyyMMddHHmmss').jpg")`, q: "Se connecte au premier scanner, numérise, et enregistre l'image avec la date et l'heure dans son nom." }
  ],
  quand: "Gestion des scanners sous Windows.",
  attention: "WIA ne prend pas en charge tous les scanners.",
  scenario: "Numérisation automatisée de documents.",
  voir: ['pe-lx-scanner'] },

/* ======================= LINUX ======================= */
{ id: 'pe-lx-imprimantes', d: 'peripheriques', g: 'Linux', t: 'Imprimantes sous Linux (CUPS)', type: 'commande', r: 'moyen', du: '3 min', src: '4. Linux (CLI) - Imprimantes', plateforme: 'Linux',
  comprendre: "CUPS est le système d'impression de Linux. `lpadmin` installe une imprimante en lui donnant une adresse (`-v`) et un pilote (`-m`) ; `everywhere` utilise l'impression sans pilote des imprimantes récentes (IPP Everywhere).",
  l: [
    { c: `lpstat -p -d`, q: "Imprimantes et imprimante par défaut." },
    { c: `sudo lpadmin -p [[HP_LaserJet]] -E -v socket://[[192.168.1.10]] -m drv:///HP/hp-laserjet.ppd.gz`, q: "Installe une imprimante réseau (port 9100).", o: [['-p', 'nom'], ['-E', 'active et accepte les travaux'], ['-v', 'adresse'], ['-m', 'pilote']] },
    { c: `sudo lpoptions -d [[HP_LaserJet]]`, q: "La définit par défaut." },
    { c: `lpr -P [[HP_LaserJet]] document.pdf`, q: "Imprime un fichier." },
    { c: `lpq -P [[HP_LaserJet]]`, q: "File d'attente et numéros des travaux." },
    { c: `lprm -P [[HP_LaserJet]] [[15]]`, q: "Annule le travail n° 15." },
    { c: `sudo lpadmin -p "Office_Printer" -E -v "smb://[[user]]:[[password]]@[[print-server]]/HP_Color" -m everywhere`, q: "Imprimante partagée par un serveur Windows (Samba).", r: 'moyen',
      w: "Le mot de passe dans l'adresse est lisible dans la configuration de CUPS." }
  ],
  quand: "Gestion des imprimantes sous Linux.",
  attention: "Le service CUPS doit être installé et démarré (`systemctl status cups`).",
  scenario: "Configuration d'une imprimante réseau sous Linux.",
  voir: ['lx-port', 'pe-depannage'] },

{ id: 'pe-lx-usb', d: 'peripheriques', g: 'Linux', t: 'USB, écrans et son sous Linux', type: 'commande', r: 'moyen', du: '1 min', src: '5. Linux (CLI) - Périphériques USB et autres', plateforme: 'Linux',
  l: [
    { c: `lsusb`, q: "Périphériques USB." },
    { c: `lsusb -v`, q: "Version détaillée (descripteurs complets)." },
    { c: `udevadm info -a -n /dev/sdb | grep -i "idVendor\\|idProduct"`, q: "Identifiants fabricant et produit d'un disque USB, utiles pour une règle udev." },
    { c: `sudo mkdir /mnt/usbdrive`, q: "Point de montage." },
    { c: `sudo mount /dev/sdb1 /mnt/usbdrive -o uid=1000,gid=1000`, q: "Monte la clé ; les fichiers appartiennent à l'utilisateur 1000 (souvent le premier compte).", o: [['uid / gid', 'propriétaire apparent (FAT, NTFS)']] },
    { c: `sudo umount /mnt/usbdrive`, q: "Démonte avant de retirer la clé.", fix: "L'ancienne fiche écrivait « Démontrer »." },
    { c: `xrandr`, q: "Écrans disponibles et résolutions." },
    { c: `xrandr --output HDMI-1 --auto --right-of eDP-1`, q: "Place l'écran HDMI à droite de l'écran intégré." },
    { c: `xrandr --output HDMI-1 --off`, q: "Éteint un écran." },
    { c: `pactl list short sinks`, q: "Sorties audio." },
    { c: `pactl set-default-sink [[alsa_output.pci-0000_00_1b.0.analog-stereo]]`, q: "Choisit la sortie par défaut." }
  ],
  quand: "Gestion des périphériques sous Linux.",
  attention: "Attention aux droits sur les périphériques ; xrandr ne fonctionne que sous X11 (pas sous Wayland).",
  scenario: "Configuration d'un poste multi-écrans.",
  voir: ['pe-depannage'] },

{ id: 'pe-lx-scanner', d: 'peripheriques', g: 'Linux', t: 'Scanners sous Linux (SANE)', type: 'commande', r: 'faible', du: '2 min', src: '6. Linux (CLI) - Scanners', plateforme: 'Linux',
  l: [
    { c: `sudo apt install sane sane-utils xsane`, q: "Installe SANE, ses outils et l'interface xsane." },
    { c: `scanimage -L`, q: "Scanners détectés." },
    { c: `scanimage --format=png --output-file scan.png --resolution 300dpi --mode Color`, q: "Numérise en couleur à 300 points par pouce." },
    { c: `scanimage --format=tiff --resolution 300dpi | convert - scan.pdf`, q: "Numérise et convertit en PDF (ImageMagick)." },
    { c: `sudo nano /etc/sane.d/net.conf`, q: "Scanner partagé par une autre machine : ajouter son adresse (une par ligne, par exemple 192.168.1.20)." }
  ],
  quand: "Gestion des scanners sous Linux.",
  attention: "Vérifier la compatibilité SANE du scanner.",
  scenario: "Configuration d'un scanner réseau sous Linux.",
  voir: ['lx-scanner', 'pe-win-scanner'] },

/* ======================= SCRIPTS ET DÉPANNAGE ======================= */
{ id: 'pe-scripts', d: 'peripheriques', g: 'Scripts et dépannage', t: 'Scripts : surveillance USB, déploiement d\'imprimantes', type: 'procedure', r: 'moyen', du: '2 min', src: '7. Scripts avancés',
  l: [
    { b: "Linux : journaliser les périphériques USB", code:
`#!/bin/bash
# Script Linux de surveillance USB
while true; do
    USB_DEVICES=$(lsusb | wc -l)
    if [ $USB_DEVICES -gt 2 ]; then
        echo "Alerte : Nouveau périphérique USB détecté $(date)" >> /var/log/usb_monitor.log
        lsusb >> /var/log/usb_monitor.log
    fi
    sleep 5
done`,
      w: "Tel quel, le script écrit une alerte toutes les 5 secondes tant que plus de 2 périphériques sont branchés : comparer plutôt avec le compte précédent pour ne signaler que les nouveaux." },
    { b: "Windows : déployer des imprimantes depuis un CSV", code:
`$Printers = Import-Csv "C:\\deploy\\printers.csv"
foreach ($printer in $Printers) {
    if ($printer.Type -eq "Network") {
        Add-Printer -ConnectionName $printer.Path
    } else {
        Add-Printer -Name $printer.Name -DriverName $printer.Driver -PortName $printer.Port
    }
    if ($printer.Shared -eq $true) {
        Set-Printer -Name $printer.Name -Shared $true -ShareName $printer.ShareName
    }
}`,
      q: "Le CSV contient une ligne par imprimante (Type, Path ou Name/Driver/Port, Shared, ShareName).",
      fix: "Dans l'ancienne fiche, ce script était entouré de `<# … #>` : c'est un commentaire PowerShell, il ne s'exécutait donc pas." }
  ],
  quand: "Automatisation de la gestion des périphériques.",
  attention: "La surveillance USB peut être intrusive : informer les utilisateurs.",
  scenario: "Déploiement automatisé d'imprimantes sur un parc.",
  voir: ['pe-win-imprimantes'] },

{ id: 'pe-depannage', d: 'peripheriques', g: 'Scripts et dépannage', t: 'Périphérique non reconnu', type: 'depannage', r: 'moyen', du: '2 min', src: '8. Dépannage',
  l: [
    { b: "Windows : erreurs USB et impression du journal système", code:
`Get-WinEvent -LogName System | Where-Object {$_.ProviderName -match "USB|Print"} |
    Select-Object TimeCreated, Message | Format-Table -AutoSize` },
    { c: `sudo journalctl -b | grep -i "usb\\|print\\|scanner"`, q: "Linux : messages USB, impression, scanner depuis le démarrage.", o: [['-b', 'depuis le dernier démarrage']] },
    { c: `sudo dmesg | grep -i "new device"`, q: "Le noyau a-t-il vu le périphérique ?" },
    { c: `echo 0 | sudo tee /sys/bus/usb/devices/usb1/authorized`, q: "Linux : coupe tout le bus USB n°1…", r: 'eleve',
      w: "Clavier et souris branchés sur ce bus se coupent aussi : avoir un accès SSH ou un autre bus pour lancer la commande suivante." },
    { c: `echo 1 | sudo tee /sys/bus/usb/devices/usb1/authorized`, q: "…puis le réactive : tous ses périphériques sont redétectés." },
    { c: `pnputil.exe /delete-driver [[oem0.inf]] /uninstall`, q: "Windows : supprime un pilote et le désinstalle des périphériques.", r: 'eleve', w: "Vérifier d'abord le nom avec `pnputil /enum-drivers`." },
    { c: `pnputil.exe /add-driver "C:\\Drivers\\new_driver.inf" /install`, q: "Installe le nouveau pilote." }
  ],
  quand: "Diagnostic de problèmes matériels.",
  attention: "Manipulation directe du matériel.",
  scenario: "Périphérique USB non reconnu.",
  plus: [['Résolution', 'Méthodes pour résoudre les conflits.']],
  voir: ['pe-win-usb', 'pe-lx-usb'] }

]);
