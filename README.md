# Bannières de Givre — roguelite navigateur style OpenFront

**▶ Jouer : https://poulew.github.io/roguelite-navigateur-style-openfront/**

Jeu de conquête de territoire en temps réel, dans le navigateur, transformé en roguelite :
étendez vos terres en envoyant une part de vos troupes, bâtissez villes, forts, comptoirs et ports,
négociez des alliances, chassez les monstres, puis choisissez votre route sur une carte de campagne
à embranchements (3 actes, un boss tiré au hasard parmi 3 par acte). Chaque victoire offre un passif
qui dure toute la run.

## Jouer

Tout le jeu tient dans `index.html` (HTML, CSS et JavaScript, aucune dépendance) : ouvrez-le dans un navigateur.

Commandes : clic pour s'étendre ou attaquer, clic droit (ou appui long) pour la diplomatie,
molette ou touches 1–0 pour la part de troupes. Jouable entièrement au clavier (flèches + Entrée).
Touche `?` en jeu pour l'aide complète.

## Tests

Scripts Playwright dans `tests/` (Chromium requis) :

```bash
node tests/sim.js        # simulation de tous les types de niveaux
node tests/bosstest.js   # taux de victoire par boss (IDS=jarl,fenrir K=4)
node tests/a11y.js       # audit d'accessibilité (contraste, noms, cibles)
node tests/kbd.js        # parcours complet au clavier
```

Les captures d'écran produites par les tests sont ignorées par git.
