# Tests de la recherche

La recherche doit trouver une commande à partir des mots de n'importe qui (« je n'ai plus internet », « tuer un processus », « netwokmanager » avec la faute). Ces tests la mesurent.

| Fichier | Rôle |
|---|---|
| `requetes.js` | 50 requêtes « avec ses mots » et les fiches attendues. Sert à régler le moteur. |
| `requetes-controle.js` | 25 autres requêtes, écrites avant les réglages et jamais utilisées pour régler : elles disent si le moteur marche sur des formulations nouvelles. |
| `evaluer.js` | Lance les requêtes et compte celles dont la bonne fiche sort en 1re position et dans les 5 premiers. |

## Lancer

```
node tests/evaluer.js assets/recherche.js -v
node tests/evaluer.js assets/recherche.js --controle -v
node tests/evaluer.js            (l'ancienne recherche, pour comparer)
```

## Résultats au 2 décembre 2026 (domaine Linux, 39 fiches)

| Moteur | Réglage : 1re place | Réglage : top 5 | Contrôle : 1re place | Contrôle : top 5 |
|---|---|---|---|---|
| Ancienne recherche (tous les mots exigés) | 36 % | 36 % | 44 % | 44 % |
| `assets/recherche.js` | 86 % | 100 % | 88 % | 100 % |

Deux idées testées puis abandonnées, faute de gain mesuré : un bonus pour les mots du titre (fait perdre jusqu'à 8 points sur le réglage) et un bonus « dépannage » quand la question décrit une panne (aucun effet).

## Règle

Toute requête qui échoue dans la vraie vie s'ajoute à `requetes.js` avec la fiche attendue, puis on relance les deux jeux : une amélioration qui fait baisser le jeu de contrôle n'est pas gardée.
