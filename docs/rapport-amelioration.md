# Rapport d'amélioration : Bannières de Givre

Quatre audits ont été menés en parallèle par des agents spécialisés, à partir du code et de captures du jeu réel (bureau 1300x850 et mobile 390x844) :

- **Confort et UX** : grille design-critique (heuristiques de Nielsen, lois UX).
- **Game design** : grille evaluating-game-ideas, simulations de passifs.
- **Juice** : grille interaction-design (déclencheur, règle, retour, boucle ; règle pic-fin).
- **Graphismes** : grilles frontend-design et design-elevation.

Les doublons entre audits ont été fusionnés. Chaque point indique l'effort (S : moins d'une heure, M : une demi-journée, L : plus d'une journée) et son état.

**Légende :** ✅ appliqué · 🟡 appliqué en partie (la note dit ce qui manque) · ⬜ à faire

## Verdict d'ensemble

- **Bataille** : riche (6 objectifs, 10 boss, titans, monstres, hiver, diplomatie).
- **Couche roguelite** : mince. Les passifs sont surtout des multiplicateurs, la gloire s'accumule sans servir, et le campement est un choix résolu d'avance.
- **Moments importants** : leur retour est plat. Un même son sert pour un loup et pour un clan anéanti, la victoire tient en une modale, et l'action la plus fréquente (attaquer) n'a presque aucun retour.
- **Carte** : c'est l'écran principal, mais elle est petite, boueuse (couleurs mélangées à l'herbe) et encombrée d'étiquettes.

---

## A. Juice (retours et sensations)

| # | Point | Effort | État |
|---|---|---|---|
| J1 | Trois paliers de récompense. Grand palier quand un clan tombe : son « fell » + cor, double anneau, flash, bandeau « X tombe, N rivaux restants ». Monstre abattu : son de pièce. | S | ✅ |
| J2 | Marqueur au clic d'attaque (anneaux + « ⚔ troupes »), étincelles et secousse sur une contre-attaque, anneau rouge et son sourd sur une cible inaccessible. | S | ✅ |
| J3 | Séquence de victoire : ralenti, vague dorée depuis la capitale, bandeau « Victoire », puis la modale. | M | ✅ |
| J4 | Défaite lisible : carte désaturée, musique étouffée, plus de double secousse, modale à 1,8 s. | S | ✅ |
| J5 | Textes flottants hiérarchisés (3 tailles), apparition avec rebond, sans chevauchement. | S | ✅ |
| J6 | Éclair de prise en or quand on gagne une case, en rouge quand on la perd, neutre entre bots. | S | ✅ |
| J7 | Son continu de conquête qui suit le rythme des prises (cliquetis en territoire ennemi). | S | ✅ |
| J8 | Fin d'offensive signalée : « Offensive épuisée » et son descendant, petit son quand l'attaque a tout pris. | S | ✅ |
| J9 | Bandeaux à trois tons : boss (tambours, rouge), météo (vent, bleu, plus petit), bienfait (Aurore, vert). Voile sombre derrière le titre. | S | ✅ |
| J10 | Musique adaptative : couche de tambour liée à la tension de la bataille. | M | ⬜ |
| J11 | Chantiers visibles : poussière et anneau à la pose ; anneau doré, étincelles et nom du bâtiment à la fin. | S | ✅ |
| J12 | Or : hauteur du son variable, montée d'un demi-ton en série, tintement à l'arrivée des pièces, pièces qui partent après l'explosion. | S | ✅ |
| J13 | Choix d'un passif : la carte choisie grossit et les autres s'effacent avant la fermeture ; son selon la rareté. | M | ✅ |
| J14 | Transitions d'écran en fondu ; trajet doré sur la carte d'actes. | M | ✅ |
| J15 | La gravité d'une attaque subie suit sa taille : rien sous 30 % de vos troupes, cor au-delà, cor + grondement + vignette rouge au-delà de 100 %. | S | ✅ |
| J16 | Butin en file : un toast à la fois, fusion des hameaux en série, toasts plus bas pour ne pas masquer le centre. | S | ✅ |
| J17 | Mouvement réduit : la roue de chargement tourne lentement au lieu de se figer, les compteurs changent de couleur, plus de flash fort (photosensibilité). | S | ✅ |
| J18 | Front : flèche de direction des offensives, étiquette qui clignote quand elle perd des troupes. | M | 🟡 |

## B. Graphismes

| # | Point | Effort | État |
|---|---|---|---|
| G1 | La carte n'occupe qu'un tiers de l'écran : l'agrandir, faire déborder l'océan, cadre plus fin. | M | ⬜ |
| G2 | Couleurs des territoires boueuses : teinter selon la luminance au lieu de mélanger avec l'herbe. | M | ✅ |
| G3 | Le joueur est la nation la moins visible : nom de 17 px minimum, pastille ambre, or plus dense. | S | ✅ |
| G4 | Palette des nations : retirer le jaune (confondu avec le joueur), le brun, le gris et le sarcelle. | S | ✅ |
| G5 | Hameaux neutres (parchemin) au lieu de pastels qui imitent des nations. | S | ✅ |
| G6 | Étiquettes qui se chevauchent : passe de désencombrement par priorité. | M | ✅ |
| G7 | Zoom : sol pixelisé et eau en escalier (interpolation, dégradé d'eau continu). | M/L | ⬜ |
| G8 | Le HUD couvre 45 % de l'écran en zoom : objectif compact, barre de construction plus basse. | M | ⬜ |
| G9 | Typographie : 4 familles et 21 tailles. Passer à 2 familles et une échelle. | M | ⬜ |
| G10 | L'hiver délave tout : neige moins blanche, relief et territoires conservés. | S | ✅ |
| G11 | Carte des actes : graphe plus large, couleurs par famille de nœud, chemin parcouru en ambre (avec UX 11). | M | ⬜ |
| G12 | Carte des actes sur mobile : panneau latéral replié, étiquettes lisibles. | S | ⬜ |
| G13 | Bataille mobile : pastille de classement, boutons de zoom masqués au tactile (avec UX 5). | S | ✅ |
| G14 | Bateaux et caravanes en formes primitives : vrais dessins. | M | ⬜ |
| G15 | Titres de boss et d'événement sur un voile, sans retour à la ligne (fait avec J9). | S | ✅ |
| G16 | Écran titre : un bouton principal, des boutons secondaires, puis des liens (avec UX 13). | S | ✅ |
| G17 | Choix du clan : panneau sarcelle hérité d'un ancien thème, à passer en bois. | S | ✅ |
| G18 | Un seul style pour l'état « actif » (ambre) ; le vert reste réservé aux gains et aux alliés. | S | ✅ |

## C. Confort et UX

| # | Point | Effort | État |
|---|---|---|---|
| U1 | Journal : les messages s'effacent en 6 s et l'historique est inaccessible. Ajouter un panneau d'historique (touche L ou clic) et garder les mauvaises nouvelles 12 s. | S | ✅ |
| U2 | Mobile : un toucher attaque sans aperçu de la cible ni du coût. Ajouter une confirmation. | M | ⬜ |
| U3 | Objectif de bataille tronqué en permanence : ligne courte, texte complet au survol. | S | ✅ |
| U4 | Placement : expliquer le bouton grisé ; pas de départ automatique à la 1re bataille. | S | ✅ |
| U5 | Mobile : centrer la caméra sur le joueur au début de la bataille. | S | ✅ |
| U6 | Barre de construction mobile : signaler le défilement, masquer les touches clavier. | M | ✅ |
| U7 | Astuces adaptées au tactile (appui long au lieu du survol). | S | ✅ |
| U8 | Un clic près de son drakkar le sélectionne au lieu d'attaquer, et ce mode est caché. | S | ✅ |
| U9 | « Impossible d'atteindre cette cible » : donner la raison et la solution. | S | ✅ |
| U10 | Écran de défaite : bilan (durée, pic de terres, qui vous a battu) et conseil. | M | ✅ |
| U11 | Carte d'actes : bulle de type et de récompense au survol, chemins atteignables surlignés. | M | ✅ |
| U12 | Aide et Options : le pied de fenêtre masque le contenu. | S | ✅ |
| U13 | Écran titre : 9 boutons de même poids ; mettre en avant le mode histoire au premier lancement. | S | ✅ |
| U14 | « Jouer entre amis » : séparer Héberger et Rejoindre, accepter un lien collé. | S | ✅ |
| U15 | Salon : état « prêt » visible, réglages expliqués. | M | ⬜ |
| U16 | Marchand : « Quitter » ne doit pas être le bouton principal ; bouton d'achat clair. | S | ✅ |
| U17 | Diplomatie : expliquer les pourcentages et ce qu'apporte une alliance. | S | ✅ |
| U18 | Textes du HUD trop petits et peu contrastés. | M | ⬜ |

## D. Game design

| # | Point | Effort | État |
|---|---|---|---|
| D1 | Passifs « keystone » qui changent une règle, et étiquettes de synergie. | M | 🟡 |
| D2 | Récompense visible sur les nœuds ; élite plus payante. | S | ✅ |
| D3 | Gloire : marchand garanti en ligne 3, relance de l'étal, retrait d'un passif, « Ignorer » à +20. | S | ✅ |
| D4 | Campement : options Forger et Éclaireurs ; ligne 5 mélangée. | S | ✅ |
| D5 | Difficulté selon la valeur des passifs (pas leur nombre) ; une défaite rend la bataille suivante plus dure. | S | ✅ |
| D6 | Réputation des clans sur l'acte (Ennemi juré, allié fidèle). | M | ⬜ |
| D7 | Événements : bienfaits pour la bataille suivante, événements en chaîne. | M | 🟡 |
| D8 | Reliques-pouvoirs laissées par les boss. | M | ✅ |
| D9 | Graine fixe et Saga du jour. | S/M | ✅ |
| D10 | Carte d'acte plus structurée : nœud « ? », plus de trésors. | S | ✅ |
| D11 | Mode Raid (un acte) pour des sessions de 20 min. | S | ✅ |
| D12 | Maîtrise par clan. | M | ⬜ |
| D13 | Primes selon l'objectif de bataille. | S | ✅ |
| D14 | Coop : les invités participent aux événements, au marchand et au campement. | M | ⬜ |
| D15 | Ascension à paliers au choix. | S | ✅ |
| D16 | L'or de fin de bataille se convertit en gloire. | S | ✅ |
