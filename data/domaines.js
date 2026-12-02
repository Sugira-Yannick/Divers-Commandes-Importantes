/* Les 8 domaines de la base. « fiches » = nombre de cartes de l'ancienne page à convertir ;
   « ancien » = où les retrouver tant que le domaine n'est pas converti. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.domaines = [
  { id: 'ia', code: 'IA', nom: 'IA & LLM', c: '#4af2c8', page: 'ia.html', ancien: 'ancien.html#aichat', fiches: 2,
    desc: 'Interroger un modèle depuis le terminal : contexte, sessions, rôles, agents, RAG, serveur local.' },
  { id: 'linux', code: 'LX', nom: 'Linux', c: '#ef4444', page: 'linux.html', ancien: 'ancien.html#linux', fiches: 31,
    desc: 'Réseau, routage, NAT, diagnostic, comptes et droits, services, partages, sauvegarde, GLPI.',
    lead: 'Les commandes Linux du labo et de la production, une par ligne, expliquées, avec leur niveau de risque et la façon de vérifier le résultat.' },
  { id: 'windows', code: 'WS', nom: 'Windows & PowerShell', c: '#06b6d4', page: 'windows.html', ancien: 'ancien.html#windows', fiches: 61,
    desc: 'AD, DHCP, DNS, GPO, LAPS, RRAS, IPAM, partages, réparation réseau.' },
  { id: 'reseau', code: 'RX', nom: 'Réseau & Cisco', c: '#f97316', page: 'reseau.html', ancien: 'ancien.html#reseau', fiches: 26,
    desc: 'Cisco (RIP, DHCP, SNMP, MAC/ARP), pfSense, tcpdump, ping, tables de routage.' },
  { id: 'services', code: 'SV', nom: 'Services & données', c: '#22c55e', page: 'services.html', ancien: 'ancien.html#web', fiches: 13,
    desc: 'Apache, bases de données, sauvegarde et restauration.' },
  { id: 'devops', code: 'DO', nom: 'DevOps & cloud', c: '#a855f7', page: 'devops.html', ancien: 'ancien.html#containers', fiches: 11,
    desc: 'Docker, Kubernetes, KVM/ESXi, AWS, Azure, Terraform, Ansible.' },
  { id: 'supervision', code: 'SS', nom: 'Supervision & sécurité', c: '#eab308', page: 'supervision.html', ancien: 'ancien.html#monitoring', fiches: 6,
    desc: 'Monitoring, alerting, audit, durcissement, forensic.' },
  { id: 'peripheriques', code: 'PE', nom: 'Périphériques', c: '#ec4899', page: 'peripheriques.html', ancien: 'ancien.html#peripheriques', fiches: 8,
    desc: 'Imprimantes, USB et scanners, sous Windows et Linux.' },
  { id: 'references', code: 'RF', nom: 'Logiciels du labo et références', c: '#8892a2', page: 'references.html', ancien: 'ancien.html#lab', fiches: 24,
    desc: 'EVE-NG, GNS3, Proxmox, Guacamole, Grafana, Zabbix, Suricata, Wazuh, GLPI ; sites et aide-mémoires (liens testés).' }
];
