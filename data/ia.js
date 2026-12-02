/* Domaine IA & LLM : les 2 cartes AIChat de l'ancienne page. */
window.CMD = window.CMD || { domaines: [], fiches: [] };
window.CMD.fiches = window.CMD.fiches.concat([

{ id: 'ia-aichat', d: 'ia', g: 'AIChat', t: 'AIChat : interroger un modèle depuis le terminal', type: 'commande', r: 'faible', du: '10 s', src: 'Commandes de base',
  comprendre: "AIChat est un client en ligne de commande pour les modèles de langage (LLM). Il envoie la question au modèle choisi, noté `fournisseur:modèle` (ici `openai:deepseek` : un modèle DeepSeek appelé à travers une API compatible OpenAI), et affiche la réponse dans le terminal. On peut lui joindre des fichiers comme contexte.",
  l: [
    { c: `aichat -m [[openai:deepseek]] "[[Explique brièvement la différence entre TCP et UDP.]]"`, q: "Pose une question au modèle ; la réponse s'affiche au fil de l'eau (streaming).", o: [['-m', 'modèle, sous la forme fournisseur:modèle']] },
    { c: `aichat -m [[openai:deepseek]] -S "[[Explique brièvement la différence entre TCP et UDP.]]"`, q: "Même question, mais la réponse arrive d'un bloc.", o: [['-S', '--no-stream : sans affichage progressif']] },
    { c: `aichat --list-models`, q: "Liste les modèles disponibles avec la configuration actuelle." },
    { c: `aichat --sync-models`, q: "Met à jour la liste des modèles depuis le dépôt officiel d'AIChat." },
    { c: `aichat -f [[mon_document.pdf]] -m [[openai:deepseek]] "Résume ce document."`, q: "Joint un fichier comme contexte : le modèle répond à partir de son contenu.", o: [['-f', 'fichier, dossier ou URL à inclure']] },
    { c: `aichat --serve 127.0.0.1:8080`, q: "Lance un serveur local (API et interface web) que d'autres outils peuvent interroger.", r: 'moyen',
      w: "Avec 0.0.0.0 au lieu de 127.0.0.1, le serveur devient joignable par toutes les machines du réseau." }
  ],
  quand: "Interaction avec des modèles d'IA en ligne de commande.",
  attention: "Ne pas envoyer de données sensibles (mots de passe, configurations de production) à un modèle en ligne.",
  verifier: "`aichat --info` affiche le modèle et la session en cours.",
  scenario: "Recherche d'information technique rapide.",
  plus: [['Contexte', 'Les fichiers de contexte améliorent les réponses.'], ['Rapidité', 'Alternative rapide aux interfaces web.']],
  voir: ['ia-aichat-options'] },

{ id: 'ia-aichat-options', d: 'ia', g: 'AIChat', t: "AIChat : sessions, rôles, agents, RAG", type: 'commande', r: 'moyen', du: '1 min', src: 'Options principales',
  comprendre: "Au-delà de la question simple : une session garde l'historique d'une conversation, un rôle impose un prompt système (une consigne permanente), un agent combine rôle, outils et documents, et un RAG va chercher dans vos documents les passages utiles avant de répondre.",
  l: [
    { c: `aichat --list-sessions`, q: "Liste les sessions enregistrées." },
    { c: `aichat -s [[ma-session]]`, q: "Démarre ou rejoint une session : le modèle se souvient des échanges précédents.", o: [['-s', '--session'], ['--empty-session', 'force une session vide'], ['--save-session', 'enregistre la conversation dans la session']],
      fix: "L'ancienne fiche écrivait `aichat -s, --session [SESSION]` : c'est la ligne de l'aide, pas une commande exécutable." },
    { c: `aichat --list-roles`, q: "Liste les rôles préconfigurés." },
    { c: `aichat -r [[role]] "[[question]]"`, q: "Répond avec le rôle choisi (son prompt système s'applique).", o: [['-r', '--role']] },
    { c: `aichat --prompt "[[Tu es un administrateur Linux.]]" "[[question]]"`, q: "Fixe un prompt système ponctuel, sans créer de rôle." },
    { c: `aichat --list-agents`, q: "Liste les agents." },
    { c: `aichat -a [[agent]]`, q: "Démarre un agent.", o: [['-a', '--agent']] },
    { c: `aichat --list-rags`, q: "Liste les RAG (bases de documents indexées)." },
    { c: `aichat --rag [[nom]]`, q: "Démarre un RAG : AIChat indexe des documents et y cherche les passages utiles avant chaque réponse (Retrieval-Augmented Generation)." },
    { c: `aichat --list-macros`, q: "Liste les macros (suites de commandes enregistrées)." },
    { c: `aichat -e "[[liste les 5 plus gros fichiers de /var]]"`, q: "Transforme une demande en langage naturel en commande shell, et propose de l'exécuter.", r: 'eleve', o: [['-e', '--execute']],
      w: "Lire la commande générée avant de valider : le modèle peut se tromper, et la commande s'exécute avec vos droits." },
    { c: `aichat -c "[[écris une boucle bash qui pinge 10 adresses]]"`, q: "N'affiche que le code généré, sans explication.", o: [['-c', '--code']] },
    { c: `aichat --dry-run "[[question]]"`, q: "Affiche la requête qui serait envoyée, sans l'envoyer : utile pour voir le prompt réel." },
    { c: `aichat --info`, q: "Informations sur le modèle ou la session en cours." },
    { c: `aichat -h`, q: "Aide complète.", o: [['-V', 'affiche la version']] }
  ],
  quand: "Configuration avancée d'AIChat.",
  attention: "Choisir le modèle adapté à la tâche.",
  scenario: "Configuration d'un workflow IA personnalisé.",
  plus: [['Flexibilité', "Large gamme d'options et de fonctionnalités."]],
  voir: ['ia-aichat'] }

]);
