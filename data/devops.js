/* Domaine DevOps & cloud : virtualisation, conteneurs, cloud et IaC, automatisation. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

/* ======================= VIRTUALISATION ======================= */
{ id: 'do-kvm', d: 'devops', g: 'Virtualisation', t: 'Installer KVM / QEMU', type: 'procedure', r: 'moyen', du: '5 min', src: '1. KVM/QEMU', plateforme: 'Debian / Ubuntu',
  comprendre: "KVM transforme le noyau Linux en hyperviseur ; QEMU émule le matériel des VM ; libvirt les gère (`virsh` en ligne de commande, virt-manager en graphique). Le processeur doit offrir la virtualisation matérielle (Intel VT-x ou AMD-V), activée dans le BIOS.",
  l: [
    { c: `sudo apt install qemu-kvm libvirt-daemon-system libvirt-clients bridge-utils virt-manager`, q: "Installe l'hyperviseur, libvirt, les outils de pont réseau et l'interface graphique." },
    { c: `sudo apt install cpu-checker`, q: "Fournit la commande kvm-ok.", fix: "L'ancienne fiche utilisait kvm-ok sans indiquer son paquet." },
    { c: `kvm-ok`, q: "Vérifie que la virtualisation matérielle est disponible : « KVM acceleration can be used »." }
  ],
  quand: "Mise en place de la virtualisation KVM.",
  attention: "Prérequis : support VT-x / AMD-V dans le processeur, activé dans le BIOS.",
  verifier: "`virsh list --all` répond sans erreur.",
  scenario: "Création d'un serveur de virtualisation Linux.",
  plus: [['Performance', 'Virtualisation native performante.']],
  voir: ['do-esxi'] },

{ id: 'do-esxi', d: 'devops', g: 'Virtualisation', t: 'VMware ESXi en SSH', type: 'commande', r: 'moyen', du: '2 min', src: '2. VMware ESXi', plateforme: 'VMware ESXi',
  comprendre: "ESXi s'administre aussi en SSH (à activer dans l'interface web). `esxcli` gère l'hôte (réseau, stockage, système), `vim-cmd` les machines virtuelles, identifiées par un numéro (Vmid).",
  l: [
    { c: `ssh root@[[adresse_ip_esxi]]`, q: "Se connecte à l'hôte." },
    { c: `vmware -v`, q: "Version d'ESXi." },
    { c: `esxcli system hostname get`, q: "Nom et domaine de l'hôte." },
    { c: `esxcli system version get`, q: "Version, build et mise à jour installée." },
    { c: `vim-cmd vmsvc/getallvms`, q: "Liste les VM avec leur Vmid." },
    { c: `vim-cmd vmsvc/power.on [[Vmid]]`, q: "Démarre une VM." },
    { c: `vim-cmd vmsvc/power.off [[Vmid]]`, q: "Coupe une VM (comme débrancher la prise).", r: 'moyen', w: "Préférer `vim-cmd vmsvc/power.shutdown`, qui demande un arrêt propre au système invité." },
    { c: `vim-cmd vmsvc/power.reset [[Vmid]]`, q: "Redémarre brutalement une VM.", r: 'moyen' },
    { c: `vim-cmd vmsvc/power.getstate [[Vmid]]`, q: "État : allumée ou éteinte." },
    { c: `esxcli storage filesystem list`, q: "Datastores et leur espace." },
    { c: `df -h`, q: "Espace disque." },
    { c: `ls -lh /vmfs/volumes/`, q: "Volumes montés (datastores)." },
    { c: `scp [[debian.iso]] root@[[192.168.100.10]]:/vmfs/volumes/[[ISO]]/`, q: "Depuis votre poste : copie un fichier (ISO) vers un datastore.",
      fix: "L'ancienne fiche écrivait la destination « /Volumes-Reprtoire_Destionation_Machine-ESXI » : les datastores sont sous /vmfs/volumes/<nom>/." },
    { c: `esxcli network nic list`, q: "Cartes réseau physiques." },
    { c: `esxcli network vswitch standard list`, q: "vSwitches et groupes de ports." },
    { c: `vmkping google.com`, q: "Ping depuis l'interface VMkernel (réseau de gestion)." },
    { c: `reboot`, q: "Redémarre l'hôte.", r: 'eleve', w: "Toutes les VM non arrêtées s'arrêtent avec lui." },
    { c: `poweroff`, q: "Éteint l'hôte.", r: 'eleve' }
  ],
  quand: "Administration d'un hyperviseur ESXi.",
  attention: "ESXi est un hyperviseur d'entreprise : arrêter proprement les VM avant toute opération sur l'hôte.",
  scenario: "Gestion d'une infrastructure VMware.",
  voir: ['do-kvm'] },

/* ======================= CONTENEURS ======================= */
{ id: 'do-docker', d: 'devops', g: 'Conteneurs', t: 'Docker', type: 'commande', r: 'moyen', du: '2 min', src: '1. Docker',
  comprendre: "Une image est un modèle en lecture seule ; un conteneur est une instance qui tourne à partir d'une image, isolée du reste du système. Docker relie les conteneurs par des réseaux (bridge par défaut).",
  l: [
    { c: `docker ps -a`, q: "Tous les conteneurs, arrêtés compris.", o: [['-a', 'all']] },
    { c: `docker stats`, q: "Processeur, mémoire et réseau de chaque conteneur en direct." },
    { c: `docker inspect [[container_id]]`, q: "Toute la configuration d'un conteneur (réseau, volumes, variables)." },
    { c: `docker images`, q: "Images téléchargées." },
    { c: `docker image prune`, q: "Supprime les images inutilisées (sans nom ni conteneur).", r: 'moyen' },
    { c: `docker network ls`, q: "Réseaux Docker." },
    { c: `docker network inspect bridge`, q: "Détail du réseau bridge : sous-réseau, conteneurs reliés." },
    { b: "Lancer Neko (navigateur Firefox partagé dans un conteneur)", r: 'moyen', code:
`docker run -d \\
  --name neko \\
  -e NEKO_PASSWORD=[[VotreMotDePasse]] \\
  -e NEKO_PASSWORD_ADMIN=[[VotreMotDePasse]] \\
  -p 8090:8080 \\
  -p 52000-52100:52000-52100/udp \\
  --shm-size=2gb \\
  --cap-add=SYS_ADMIN \\
  --device /dev/snd \\
  --security-opt seccomp=unconfined \\
  --rm \\
  m1k1o/neko:firefox`,
      q: "`-d` en arrière-plan ; `-e` mots de passe utilisateur et admin ; `-p 8090:8080` : l'interface est sur http://serveur:8090 ; la plage UDP sert au flux vidéo (WebRTC) ; `--shm-size` : mémoire partagée pour le navigateur ; `--rm` : conteneur supprimé à l'arrêt.",
      w: "`--cap-add=SYS_ADMIN` et `seccomp=unconfined` affaiblissent l'isolation du conteneur : à réserver à un lab.",
      fix: "L'ancienne fiche mettait des commentaires (`# Nom du projet…`) après les `\\` de fin de ligne : le shell arrête alors la commande au premier commentaire. Les explications sont passées sous le bloc." }
  ],
  quand: "Gestion de conteneurs Docker.",
  attention: "Faire attention aux privilèges accordés aux conteneurs.",
  scenario: "Déploiement d'applications conteneurisées.",
  plus: [['Isolation', 'Environnements séparés et contrôlés.']],
  voir: ['do-compose', 'lx-port'] },

{ id: 'do-compose', d: 'devops', g: 'Conteneurs', t: 'Docker Compose', type: 'commande', r: 'moyen', du: '3 min', src: '2. Docker Compose',
  comprendre: "Compose décrit dans un fichier YAML plusieurs conteneurs qui fonctionnent ensemble (application, base, cache) et les lance d'une seule commande.",
  l: [
    { c: `docker-compose -f stack.yml up -d`, q: "Déploie la pile décrite dans stack.yml, en arrière-plan.", o: [['-f', 'fichier de description'], ['-d', 'détaché']],
      fix: "`docker-compose` (version 1) n'est plus maintenu : avec Docker récent, écrire `docker compose` (sans tiret). Les options sont les mêmes." },
    { c: `docker compose -f stack.yml up -d`, q: "Même commande, syntaxe actuelle." },
    { c: `docker-compose logs -f --tail=100`, q: "Suit les journaux de tous les services à partir des 100 dernières lignes." },
    { c: `docker-compose up -d --scale web=3 --scale worker=5`, q: "Lance 3 instances du service web et 5 du service worker." }
  ],
  quand: "Applications composées de plusieurs conteneurs.",
  attention: "Compose démarre les services dans l'ordre de leurs dépendances (`depends_on`), sans attendre qu'ils soient prêts.",
  scenario: "Déploiement d'une application avec sa base de données.",
  plus: [['Simplicité', 'Déploiement cohérent et reproductible.']],
  voir: ['do-docker', 'do-kubernetes'] },

{ id: 'do-kubernetes', d: 'devops', g: 'Conteneurs', t: 'Kubernetes (kubectl)', type: 'commande', r: 'moyen', du: '5 min', src: '3. Kubernetes',
  comprendre: "Kubernetes orchestre des conteneurs sur plusieurs machines (nœuds). L'unité de base est le pod (un ou plusieurs conteneurs) ; un deployment maintient le nombre voulu de pods et gère les mises à jour progressives.",
  l: [
    { c: `kubectl get pods -A`, q: "Tous les pods, de tous les namespaces.", o: [['-A', 'all namespaces']] },
    { c: `kubectl describe node [[node_name]]`, q: "Détails d'un nœud : capacité, pods, événements." },
    { c: `kubectl logs [[pod_name]]`, q: "Journaux d'un pod." },
    { c: `kubectl top nodes`, q: "Processeur et mémoire des nœuds (demande metrics-server)." },
    { c: `kubectl top pods`, q: "Processeur et mémoire des pods." },
    { c: `kubectl apply -f deployment.yml`, q: "Applique une configuration : crée ou met à jour les objets décrits.", r: 'moyen' },
    { c: `kubectl rollout status deployment/[[deployment_name]]`, q: "Suit le déploiement jusqu'à ce que tous les pods soient à jour." }
  ],
  quand: "Orchestration de conteneurs en production.",
  attention: "Courbe d'apprentissage importante.",
  scenario: "Orchestration d'applications en microservices.",
  plus: [['Scalabilité', 'Gestion automatique de la charge.']],
  voir: ['do-compose'] },

/* ======================= CLOUD ET IAC ======================= */
{ id: 'do-aws', d: 'devops', g: 'Cloud et IaC', t: 'AWS CLI', type: 'commande', r: 'moyen', du: '5 min', src: '1. AWS CLI', plateforme: 'AWS',
  comprendre: "La CLI AWS pilote tous les services depuis le terminal. `aws configure` enregistre la clé d'accès, la région et le format de sortie dans ~/.aws.",
  l: [
    { c: `aws configure`, q: "Enregistre clé d'accès, clé secrète, région et format." },
    { c: `aws configure set region eu-west-1`, q: "Change seulement la région (eu-west-1 = Irlande)." },
    { c: `aws ec2 describe-instances`, q: "Liste les instances EC2." },
    { c: `aws ec2 start-instances --instance-ids [[i-1234567890abcdef0]]`, q: "Démarre une instance (facturation reprise)." },
    { c: `aws ec2 create-image --instance-id [[i-1234567890abcdef0]] --name "Backup-$(date +%Y%m%d)"`, q: "Crée une image (AMI) de l'instance : une sauvegarde complète datée." },
    { c: `aws s3 ls`, q: "Liste les buckets S3." },
    { c: `aws s3 cp fichier.txt s3://[[mon-bucket]]/`, q: "Copie un fichier dans un bucket." },
    { c: `aws s3 sync ./local-folder s3://[[mon-bucket]]/backup/`, q: "Synchronise un dossier : n'envoie que les différences." },
    { c: `aws iam list-users`, q: "Utilisateurs IAM." },
    { c: `aws iam create-user --user-name [[new-user]]`, q: "Crée un utilisateur." },
    { c: `aws iam attach-user-policy --user-name [[new-user]] --policy-arn arn:aws:iam::aws:policy/AdministratorAccess`, q: "Lui donne tous les droits sur le compte.", r: 'eleve',
      w: "Contraire au moindre privilège : attacher plutôt une politique limitée à ce dont l'utilisateur a besoin." },
    { c: `aws cloudformation create-stack --stack-name [[my-stack]] --template-body file://template.yaml`, q: "Crée l'infrastructure décrite dans un modèle CloudFormation." },
    { c: `aws cloudformation describe-stacks --stack-name [[my-stack]]`, q: "État de la pile et sorties." }
  ],
  quand: "Gestion d'une infrastructure AWS.",
  attention: "Surveiller l'utilisation pour éviter les mauvaises surprises de facturation.",
  scenario: "Gestion d'une infrastructure cloud AWS.",
  voir: ['do-terraform', 'do-azure'] },

{ id: 'do-azure', d: 'devops', g: 'Cloud et IaC', t: 'Azure CLI', type: 'commande', r: 'moyen', du: '5 min', src: '2. Azure CLI', plateforme: 'Azure',
  comprendre: "`az` pilote Azure. Les ressources sont rangées dans des groupes de ressources (resource groups), eux-mêmes dans un abonnement : vérifier l'abonnement actif avant toute création.",
  l: [
    { c: `az login`, q: "Connexion (ouvre le navigateur)." },
    { c: `az account list --output table`, q: "Abonnements accessibles ; l'actif est marqué IsDefault." },
    { c: `az vm list --output table`, q: "Machines virtuelles." },
    { c: `az vm start --name [[MyVM]] --resource-group [[MyResourceGroup]]`, q: "Démarre une VM." },
    { c: `az vm create --resource-group [[MyRG]] --name [[MyVM]] --image UbuntuLTS --admin-username azureuser`, q: "Crée une VM Ubuntu.",
      fix: "L'alias d'image `UbuntuLTS` a été retiré d'Azure CLI : utiliser par exemple `--image Ubuntu2404`." },
    { c: `az storage account list --resource-group [[MyRG]]`, q: "Comptes de stockage d'un groupe." },
    { c: `az storage blob upload --account-name [[mystorage]] --container-name [[mycontainer]] --name blob.txt --file ./blob.txt`, q: "Envoie un fichier dans un conteneur de blobs." },
    { c: `az group create --name [[MyRG]] --location "West Europe"`, q: "Crée un groupe de ressources." },
    { c: `az deployment group create --resource-group [[MyRG]] --template-file template.json`, q: "Déploie un modèle ARM (infrastructure décrite en JSON)." }
  ],
  quand: "Gestion d'une infrastructure Azure.",
  attention: "Vérifier le contexte d'abonnement (`az account show`).",
  scenario: "Déploiement d'infrastructure sur Azure.",
  plus: [['Cohérence', 'Interface unifiée pour tous les services.']],
  voir: ['do-terraform', 'do-aws'] },

{ id: 'do-terraform', d: 'devops', g: 'Cloud et IaC', t: 'Terraform', type: 'commande', r: 'moyen', du: '10 min', src: '3. Terraform',
  comprendre: "Terraform décrit l'infrastructure dans des fichiers .tf, calcule la différence avec ce qui existe (plan), puis l'applique. L'état (state) mémorise ce que Terraform a créé : le perdre ou le corrompre, c'est perdre le lien avec l'infrastructure.",
  l: [
    { c: `terraform init`, q: "Télécharge les fournisseurs (providers) et prépare le dossier." },
    { c: `terraform init -upgrade`, q: "Met les fournisseurs à jour dans les limites de version autorisées." },
    { c: `terraform plan -out plan.tfplan`, q: "Calcule les changements et les enregistre." },
    { c: `terraform plan -var "instance_type=t3.medium"`, q: "Plan avec une variable fixée en ligne de commande." },
    { c: `terraform apply`, q: "Affiche le plan et demande confirmation avant d'appliquer.", r: 'moyen' },
    { c: `terraform apply -auto-approve`, q: "Applique sans demander.", r: 'eleve', w: "Aucune relecture humaine : à réserver aux pipelines qui ont déjà validé un plan." },
    { c: `terraform apply plan.tfplan`, q: "Applique exactement le plan enregistré, rien de plus." },
    { c: `terraform state list`, q: "Ressources suivies dans l'état." },
    { c: `terraform state show aws_instance.web`, q: "Attributs d'une ressource." },
    { c: `terraform output`, q: "Valeurs de sortie (adresses, identifiants)." },
    { c: `terraform plan -destroy`, q: "Montre ce qu'une destruction supprimerait, sans rien faire." },
    { c: `terraform destroy -target=aws_instance.web`, q: "Détruit une seule ressource.", r: 'eleve' },
    { c: `terraform workspace new dev`, q: "Crée un espace de travail (un état séparé, par exemple par environnement)." },
    { c: `terraform workspace select prod`, q: "Bascule sur l'espace prod." },
    { c: `terraform workspace list`, q: "Liste les espaces ; l'actif est marqué *." }
  ],
  quand: "Infrastructure as Code multi-cloud.",
  attention: "Gérer soigneusement le fichier d'état : stockage distant et verrouillage en équipe.",
  scenario: "Déploiement d'infrastructure reproductible.",
  plus: [['Reproductibilité', 'Environnements identiques et versionnés.']],
  voir: ['do-aws', 'do-azure', 'do-ansible'] },

/* ======================= AUTOMATISATION ======================= */
{ id: 'do-ansible', d: 'devops', g: 'Automatisation', t: 'Ansible', type: 'commande', r: 'moyen', du: '5 min', src: '1. Ansible',
  comprendre: "Ansible configure des machines à distance par SSH, sans agent. Un inventaire liste les machines par groupes ; un playbook décrit l'état voulu en tâches idempotentes : relancé, il ne change que ce qui n'est pas conforme.",
  l: [
    { c: `ansible all -m ping -i inventory.ini`, q: "Vérifie qu'Ansible joint toutes les machines (ce n'est pas un ping ICMP mais un test SSH + Python).", o: [['-m', 'module'], ['-i', 'inventaire']] },
    { c: `ansible-playbook -i inventory.ini playbook.yml`, q: "Exécute un playbook.", r: 'moyen' },
    { c: `ansible-playbook playbook.yml --limit webservers`, q: "Seulement sur le groupe webservers." },
    { c: `ansible-playbook playbook.yml --tags "nginx,ssl"`, q: "Seulement les tâches marquées de ces tags." },
    { c: `ansible webservers -m apt -a "name=nginx state=latest" -b`, q: "Installe ou met à jour nginx sur les serveurs web, sans playbook.", o: [['-a', 'arguments du module'], ['-b', 'become : passe root (sudo)']] },
    { c: `ansible dbservers -m systemd -a "name=mysql state=started" -b`, q: "S'assure que MySQL tourne." },
    { c: `ansible all -m copy -a "src=config.txt dest=/etc/backup/"`, q: "Copie un fichier sur toutes les machines." },
    { c: `ansible-vault create secret.yml`, q: "Crée un fichier chiffré pour les secrets." },
    { c: `ansible-vault edit secret.yml`, q: "Le modifie." },
    { c: `ansible-playbook playbook.yml --ask-vault-pass`, q: "Demande le mot de passe du coffre au lancement." },
    { c: `ansible-galaxy role install geerlingguy.nginx`, q: "Installe un rôle de la communauté." },
    { c: `ansible-galaxy collection install community.general`, q: "Installe une collection de modules." }
  ],
  quand: "Automatisation de la configuration d'un parc.",
  attention: "Les playbooks doivent être idempotents ; tester avec `--check` (simulation) avant la production.",
  scenario: "Configuration automatisée d'un parc de serveurs.",
  plus: [['Sans agent', 'Rien à installer sur les machines cibles.']],
  voir: ['do-terraform', 'do-jenkins'] },

{ id: 'do-jenkins', d: 'devops', g: 'Automatisation', t: 'Jenkins : pipeline CI/CD', type: 'procedure', r: 'moyen', du: '10 min', src: '2. Jenkins & CI/CD',
  comprendre: "Un pipeline enchaîne les étapes d'une livraison : compiler, tester, déployer. Décrit dans un fichier Jenkinsfile versionné avec le code, il se rejoue à chaque modification.",
  l: [
    { b: "Jenkinsfile déclaratif", code:
`pipeline {
    agent any
    stages {
        stage('Build') {
            steps {
                sh 'mvn clean compile'
            }
        }
        stage('Test') {
            steps {
                sh 'mvn test'
            }
        }
        stage('Deploy') {
            steps {
                sh 'ansible-playbook deploy.yml'
            }
        }
    }
}`, q: "Trois étapes : compilation Maven, tests, puis déploiement par Ansible. Si une étape échoue, les suivantes ne sont pas lancées." },
    { b: "Console de scripts Jenkins (Groovy)", r: 'moyen', code:
`println(Jenkins.instance.pluginManager.plugins)
Jenkins.instance.nodes.each { node ->
    println("\${node.displayName}: \${node.computer.online}")
}`, q: "Dans Administrer Jenkins → Console de scripts : liste les extensions installées et l'état de chaque agent.",
      w: "La console de scripts a tous les droits sur le serveur Jenkins : réservée aux administrateurs." }
  ],
  quand: "Mise en place de pipelines CI/CD.",
  attention: "Courbe d'apprentissage pour l'écriture des pipelines.",
  scenario: "Mise en place d'un pipeline de déploiement.",
  voir: ['do-ansible', 'do-webhook'] },

{ id: 'do-webhook', d: 'devops', g: 'Automatisation', t: 'API et webhooks', type: 'commande', r: 'moyen', du: '3 min', src: '3. API & Webhooks',
  comprendre: "Une API REST se teste avec curl : la méthode (GET lit, POST crée ou déclenche), des en-têtes (authentification, format) et un corps JSON. Un webhook est l'inverse : un service externe (GitHub) appelle votre URL quand un événement se produit.",
  l: [
    { c: `curl -X GET "https://api.example.com/v1/servers" -H "Authorization: Bearer $TOKEN"`, q: "Lit une ressource avec un jeton d'accès.", o: [['-X', 'méthode HTTP'], ['-H', 'en-tête']] },
    { c: `curl -X POST "https://api.example.com/v1/deploy" -H "Content-Type: application/json" -d '{"version":"1.2.3"}'`, q: "Envoie une demande de déploiement en JSON.", o: [['-d', 'corps de la requête']] },
    { b: "Webhook de déploiement avec Flask (Python)", r: 'eleve', code:
`from flask import Flask, request
import subprocess

app = Flask(__name__)

@app.route('/webhook/deploy', methods=['POST'])
def deploy_webhook():
    if request.headers.get('X-GitHub-Event') == 'push':
        subprocess.run(['/opt/scripts/deploy.sh'])
        return 'Deployment triggered', 200
    return 'Ignored', 202`,
      q: "À chaque push GitHub, lance le script de déploiement.",
      w: "Tel quel, n'importe qui peut envoyer cet en-tête et déclencher un déploiement : vérifier la signature `X-Hub-Signature-256` avec le secret du webhook avant d'agir." }
  ],
  quand: "Intégration et automatisation par API.",
  attention: "Authentifier et autoriser chaque appel.",
  scenario: "Automatisation par webhooks Git.",
  plus: [['Flexibilité', 'Intégration avec un écosystème étendu.']],
  voir: ['do-jenkins'] }

]);
