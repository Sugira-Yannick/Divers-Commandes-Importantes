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

## Recherche par le sens (hybride, principe RAG)

Les fiches sont découpées en 1 295 morceaux (un par commande), vectorisés avec `multilingual-e5-small` puis quantifiés en entiers 8 bits (`outils/vectoriser.mjs` → `data/vecteurs.bin`, 497 Ko). Dans le navigateur, la case « Recherche par le sens » télécharge une fois le modèle (~129 Mo avec le tokenizer, puis cache), vectorise la question sur l'appareil et fusionne les deux classements par Reciprocal Rank Fusion (k = 10). Une fiche apportée par le sens ne compte que si sa similarité dépasse 0,84.

```
cd outils && npm install && node vectoriser.mjs     (après toute modification des fiches)
node tests/evaluer-sens.mjs                          (mots + sens, exactement comme le site)
node outils/detail_sens.mjs                          (détail requête par requête)
```

| Jeu (2 décembre 2026, 163 fiches) | Mots seuls : 1re place / top 5 | Hybride mots + sens |
|---|---|---|
| Réglage (66) | 79 % / 100 % | 94 % / 100 % |
| Contrôle (37) | 92 % / 100 % | 95 % / 100 % |
| Par le sens, sans mots techniques (20) | 30 % / 75 % | 40 % / 80 % |
| Hors sujet (5 questions) | 0 à 3 résultats | 0 à 8 résultats |

Choix écartés par la mesure : une fiche = un vecteur (moins bon que le découpage par commande), le modèle paraphrase-multilingual-MiniLM-L12-v2 (nettement moins bon), un plancher fixe plus bas (trop de bruit hors sujet), un score z (ne sépare pas les questions hors sujet).

Limite connue : les expressions imagées (« coupée du monde », « le serveur rame », « plus de place ») ne sont pas comprises par ce petit modèle.
