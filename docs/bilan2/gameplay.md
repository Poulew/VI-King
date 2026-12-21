# Bilan 2 : gameplay, rejouabilité et difficulté perçue

Date : 21 décembre 2026. Ce bilan part de `index.html` (6 153 lignes), après les lots 1 à 5 et A/B/C. Il ne repropose rien de ce que liste `lots_faits.md` : retraite stratégique, keystones, tags faits à la main, intentions et personnalités des bots, passifs de clan, argent, arbre de la Grande salle, portails du Valhalla, etc.

Scripts et données (hors dépôt) : `/tmp/claude-0/s/659341364885/scratchpad/bilan2/gp/`
- `offers.js` : 12 000 cartes tirées par `rollPassives`, avec un profil neuf puis un profil complet. On y simule aussi 2 × 300 runs de 15 choix pour mesurer combien de collections s'activent.
- `eco.js` : 24 batailles jouées par l'IA des bots (+25 %) sur les actes I à III, puis passées par la vraie fonction `levelEnd`. On mesure la gloire, l'argent et l'or de fin de bataille.

Limites. Le joueur simulé est le bot : il n'utilise pas la diplomatie et dépense peu son or. Avec n = 24 batailles, les valeurs sont des ordres de grandeur, pas des moyennes fines.

---

## 1. Où en est le jeu

Les lots 1 à 5 ont réglé les grands problèmes du premier bilan :
- l'impasse devant le boss (retraite stratégique) ;
- les passifs qui ne changent que des chiffres : il y a maintenant **22 keystones**, soit 15 à 19 % des cartes proposées (mesuré) ;
- les bots illisibles (intentions affichées, 4 personnalités) ;
- la Grande salle linéaire (arbre de 13 nœuds, 1 040 éclats au total, contre 565 avant).

Le cœur reste solide. On dose ses troupes autour du pic de croissance, et l'objectif de la bataille change les priorités.

Le jeu souffre désormais d'un autre défaut : **l'empilement**. Chaque lot a ajouté un système qui fonctionne bien seul, mais les branchements entre eux sont incomplets :
- 7 monnaies : or, bois, pierre, gloire, argent, éclats, XP ;
- 11 types de nœuds ;
- la réputation, les collections, les pactes, les reliques et les pouvoirs.

Plusieurs de ces systèmes tournent à vide : ils ne demandent aucune décision, ou une monnaie déborde. Ce bilan porte donc moins sur ce qu'il faudrait ajouter que sur **ce qu'il faut brancher, resserrer ou simplifier**.

### État des modes

| Mode | État actuel | Ce qui manque encore |
|---|---|---|
| Saga (3 actes + Ragnarök) | Complète. Retraite stratégique, keystones, passifs de clan. | Voir §2 à §4 : économie, collections, fin de bataille. |
| Saga des Titans (12 chapitres) | Linéaire, bâtiments dévoilés au fil des chapitres (lot 5). | Aucune raison d'y revenir une fois finie : pas d'étoiles ni de défis par chapitre. |
| Raid express | 1 acte de 5 rangées, 2 bannières. | Pas d'identité propre : c'est la saga en plus court. |
| Valhalla | Portails au choix (2 ou 3), plafond d'éclats relevé (jusqu'à 120). | Ni événements ni campement : la variété ne passe que par les portails. |
| Défi du jour et de la semaine | Format raid, graine fixe, règles de semaine, classement. | **Score mal construit, voir §2.1.** Rejouable à l'infini, seul le meilleur score compte. |
| Coop à rôles | 3 rôles, combos, vote sur la carte, marchand par invité. | **Pas d'argent en coop, voir §2.2.** Toujours 3 rôles et 4 combos. |

## 2. Incohérences entre les systèmes récents (constats vérifiés)

### 2.1 Le score des défis récompense la thésaurisation
`runScore` (vers la ligne 2037) calcule `r.glory - r.g0 + 50·victoires + 200 - 2·(minutes au-delà de 25)`. Or `run.glory` est la gloire **restante**, pas la gloire **gagnée** : chaque passif acheté au marchand fait baisser le score. De plus, « Ignorer (+20 gloire) » sur une récompense augmente le score.

Le défi du jour et celui de la semaine poussent donc à ne jamais acheter et à refuser des passifs, soit l'inverse du jeu normal. Autre problème : le chrono utilise `Date.now()`. Une pause, un menu ouvert ou la lecture d'un événement coûtent donc des points.

### 2.2 La coop n'a pas d'argent, mais l'hôte voit des services payés en argent
Dans `levelEnd`, en coop (`run.camp`), l'or de fin de bataille est converti en gloire et `sv` reste à 0. L'hôte qui entre chez le marchand passe pourtant aussi par `showShop`, dont la bannière, la relance et l'oubli se paient en argent.

Conséquence, selon la lecture du code (pas de test en réseau) : en coop, ces trois services sont **inaccessibles**, et `hallStart` exclut aussi la coop (`hallRun`).

### 2.3 L'argent déborde (mesuré)

| Acte (victoires/batailles) | Gloire par victoire | Argent par victoire | Or en fin de bataille |
|---|---|---|---|
| I (6/7) | 38 | 35 | 3 700 |
| II (6/7) | 39 | 38 | 10 000 |
| III (5/7) | 42 | 40 | 14 100 |

La formule est `5 + min(35, or/60)`, donc l'argent plafonne à 40 dès 2 100 or. **13 victoires sur 17 atteignent ce plafond.** Un acte rapporte environ 200 argent. Les dépenses possibles sont limitées : 1 bannière à 35 par marchand, des relances à 10, 15, 20…, et 1 oubli à 25. Avec 1 à 2 marchands par acte, on dépense au plus 80 à 100 argent.

La deuxième monnaie (recommandation 7 du premier bilan) n'a donc **pas créé de dilemme**. Elle garantit au contraire une bannière à chaque marchand. Comme le plafond est atteint presque tout le temps, la tension « bâtir ou garder son or » disparaît aussi.

### 2.4 Les collections s'activent sans qu'on les cherche (mesuré, 300 runs de 15 choix)

| Joueur simulé | ≥ 1 collection | ≥ 2 collections | Palier 5 atteint |
|---|---|---|---|
| Joue les collections | 100 % | 87 % | 95 % |
| **Les ignore** (prend le plus gros multiplicateur croissance × troupes × défense) | **99 %** | **89 %** | 79 % |

Les paliers à 3 avec règle (lot 4) sont de bonnes idées. Mais il y a 15 passifs `croiss`, 14 `defense` et 18 `assaut`, et beaucoup portent deux tags : **on obtient les collections gratuitement**. Le joueur « multiplicateur » active Croissance et Défense dans 90 % des runs. Cela renforce la stratégie tortue que le premier bilan voulait casser.

À l'inverse, **Chasse** (2 passifs dans le pool commun, dont un verrouillé par un succès) s'active dans 1 % des runs, et **Mer** dans 1 à 6 %. Ces deux builds restent théoriques.

### 2.5 Des valeurs aberrantes toujours là
La recommandation 2 du premier bilan n'apparaît pas dans les lots. Le code le confirme :
- **Fil des Nornes** : toujours +22 % de croissance, de troupes max et de défense pour −50 % de troupes au départ (98 % de victoires mesurés au premier bilan).
- **Loup solitaire** : toujours rare, +20 % de défense et +12 % de croissance (95 %).
- **Hégémonie** : inchangée.

Ces légendaires sont peu proposés (0,1 % des cartes avec un profil complet), mais ils décident de la run quand ils sortent. À l'inverse, **Économie de raid** (0,12 %) et **Second souffle** (0,15 %) restent à la fois rares et faibles.

### 2.6 Des noms en double qui brouillent la lecture
- « **Œil d'Odin** » désigne deux passifs : le légendaire `odin` et le passif exclusif du Corbeau `co_oeil`.
- « **Langue d'argent** » désigne à la fois la collection Diplomatie et le passif de la Pie `pi_langue`.
- « **Trésor des rois** » désigne la collection Or et la règle de semaine `tresor`.
- « **Horde** » désigne un modificateur, une règle de semaine et la racine de « Horde sans fin ».
- « **Citadelle** » désigne un passif et le niveau III du fort.
- « **Mur de boucliers** » désigne un keystone et le pouvoir du Forgeron.
- « Fil des Nornes » (passif) côtoie les pactes « Fil de sang », « Fil de givre », etc.

### 2.7 Systèmes sans vraie décision
- **Réputation** (`repAdd`). Éliminer un clan donne −1, et l'objectif Conquête *oblige* à éliminer. On devient « ennemi juré » d'un clan (+20 % de troupes, haine ×2) sans l'avoir choisi, et cela ne se voit que dans le panneau de la carte. Aucun événement ne la modifie : `repAdd` est absent de `EVENTS`.
- **Événements (24)** : 19 mentions de gloire et 9 de bannières, mais **aucune** d'argent, de relique, de réputation ou de keystone. Les événements ignorent tout ce que les lots 1 à 5 ont ajouté.
- **Personnalités des bots** : elles sont tirées par `(id·7 + acte + niveaux) % 4` (`setPers`). Un Narval bot n'est donc pas plus pirate qu'un Ours. Les 10 clans, bien différenciés quand on les joue, ne le sont pas quand on les affronte.
- **Collection Diplomatie** (alliances qui durent toute la bataille). Elle supprime la décision diplomatique au lieu de l'enrichir.

### 2.8 Fin de bataille et difficulté perçue
- Les victoires prennent **37 à 160 s** en simulation, 90 s en moyenne. La coalition (`coalTick`, à 45 % des terres) donne un seul coup de fouet (+25 % de troupes), puis plus rien. Le « dernier tiers en pilote automatique » du premier bilan (sa recommandation 6) n'est pas traité.
- Le boss de l'acte I a tourné jusqu'à la limite de 900 s : 6 clans éliminés, 560 000 or, objectif de boss jamais atteint par le bot. C'est sans doute un artefact du bot, mais **à vérifier** : un boss qui ne se termine pas quand on domine serait le pire cas de fin de bataille.
- La difficulté perçue, elle, est lissée (lot 1 : `diffOf`, modificateur doux après défaite). Mais les bannières restent abondantes : un camp, une bannière garantie à chaque marchand (§2.3), le boss, la Grande salle, la maîtrise. La tension sur les nœuds ordinaires reste faible jusqu'au boss.

## 3. Ce qui fonctionne bien (à garder)

- **Les keystones** sont bien dosés en fréquence : 19 % des cartes avec un profil neuf, 15 % avec un profil complet, 1,5 à 2,6 par run. « Tout ou rien », « Guerre éclair » et « Serment des hameaux » changent vraiment la façon de jouer.
- **La retraite stratégique** donne enfin un choix après un échec contre le boss.
- **Le Valhalla avec portails** propose un vrai arbitrage entre objectif, modificateur et butin.
- **Les intentions des bots** (« Masse ses troupes contre vous · N s ») rendent la défense active, et « Prophétie des völvas » en fait un build.
- **Les pactes des Nornes et les éclaireurs** restent les meilleurs choix « risque contre récompense » de la carte.

## 4. Recommandations hiérarchisées

Effort : S (moins d'une heure), M (une demi-journée), L (plus d'une journée).

| # | Recommandation | Effort | Impact |
|---|---|---|---|
| 1 | Corriger le score des défis | S | Fort (classements) |
| 2 | Donner un vrai rôle à l'argent | M | Fort |
| 3 | Rendre les collections exigeantes | S/M | Fort (variété des builds) |
| 4 | Recaler les passifs aberrants et lever les doublons de noms | S | Moyen à fort |
| 5 | Offrir une reddition des clans en fin de bataille, liée à la réputation | M | Fort |
| 6 | Brancher les événements sur les systèmes récents | M | Moyen à fort |
| 7 | Réparer l'économie en coop | S | Moyen (coop) |
| 8 | Lier les personnalités des bots aux clans | S | Moyen |
| 9 | Ajouter des étoiles et des défis à la Saga des Titans | M | Moyen (rétention) |
| 10 | Élaguer les types de nœuds et la légende | S/M | Moyen (clarté) |
| 11 | Vérifier les boss qui ne se terminent pas | S | À confirmer |

**1. Corriger le score des défis (S, fort).**
*Constat :* §2.1.
*Proposition :*
- dans `levelEnd`, cumuler `run.gEarn += gl` (ainsi que la gloire des raids, des trésors et des événements), et faire calculer `runScore` sur `gEarn` ;
- ne plus donner de points pour « Ignorer » ;
- mesurer le temps en temps de bataille cumulé (`G.time`) plutôt qu'avec `Date.now()` ;
- dans `runEndTxt0`, n'inscrire au classement que la **première** tentative du jour ou de la semaine (`PROF.daily.tries`), et garder les suivantes comme entraînement.

*Pourquoi :* aujourd'hui, le mode compétitif récompense un jeu contraire au jeu normal, et on peut rejouer la même graine jusqu'à tomber sur un bon tirage.

**2. Donner un vrai rôle à l'argent (M, fort).**
*Constat :* §2.3. 13 victoires sur 17 au plafond, environ 200 argent par acte, au plus 100 dépensés.
*Proposition :*
- **rendre le plafond progressif** : par exemple `5 + 12·log2(1 + or/500)`, sans plafond fixe, ou alors indexer sur l'or *dépensé* en bâtiments, pour que construire ne soit pas pénalisé ;
- **ajouter des dépenses** :
  - au campement, payer 40 argent pour faire deux actions au lieu d'une ;
  - chez la völva, payer pour un second choix ;
  - acheter une relique chez le marchand (150 argent, rare) ;
  - payer 30 argent pour une reconquête rapide après une retraite ;
- **faire grimper le prix de la bannière** au fil de la run (35, puis 60, puis 90).

*Zones du code :* `levelEnd` (calcul de `sv`), `showShop`, le menu campement de `enterNode`, `volvaMenu`.
*Pourquoi :* une monnaie qui n'oblige jamais à renoncer à quelque chose n'est qu'une ligne d'interface de plus.

**3. Rendre les collections exigeantes (S/M, fort).**
*Constat :* §2.4. Un joueur qui les ignore en active quand même deux dans 89 % des runs. Chasse et Mer ne sortent presque jamais.
*Proposition :*
- **un seul tag par passif dans `PTAG`**, le tag principal, ce qui retire environ 25 doubles tags ;
- seuils à **4 et 6** pour Croissance, Défense et Assaut, et à **3** pour Mer, Or et Bâtisseur ;
- **ajouter 3 passifs Chasse et 2 passifs Mer** dans le pool commun ;
- au choix de passif, afficher « +1 vers Collection X (2/4) » sur la carte (`passiveCard`), pour qu'on vise une collection plutôt que de la subir.

*Pourquoi :* le palier à règle (lot 4) n'a d'intérêt que si on le construit. Aujourd'hui il récompense la tortue.

**4. Recaler les passifs aberrants et lever les doublons de noms (S, moyen à fort).**
*Constat :* §2.5 et §2.6.
*Proposition :*
- Fil des Nornes : +15 % sur les trois stats, et −15 % de croissance pendant la trêve au lieu de −50 % de troupes de départ ;
- Loup solitaire : passe légendaire, ou descend à +12 % de défense et +8 % de croissance ;
- Hégémonie : +30 % de croissance et +20 % de troupes max ;
- renforcer Économie de raid (garder 50 % de l'or) et Second souffle (deux fois par bataille) ;
- renommer `co_oeil` en « Regard du corbeau », la collection Diplomatie en « Paix des jarls », la règle `tresor` en « Coffres pleins », le keystone `mur` en « Muraille de boucliers ». Seuls les noms changent, pas les ids, donc pas de migration de sauvegarde.

**5. Offrir une reddition des clans en fin de bataille, liée à la réputation (M, fort).**
*Constat :* §2.8 et §2.7. La fin de bataille se joue en pilote automatique, et la réputation est une taxe invisible.
*Proposition :* quand un clan tombe sous 25 % de la taille du joueur, il **offre sa reddition**. Le joueur choisit :
- **vassaliser** : le clan compte comme éliminé pour l'objectif, rapporte +1 de réputation et verse 50 % de ses troupes au joueur ;
- ou **l'écraser** : prime de conquête et −1 de réputation, comme aujourd'hui.

Un bouton « Exiger la soumission de tous » termine la bataille dès que tous les survivants sont vassalisables, avec une récompense normale moins 20 %. On récupère ainsi la dernière minute de jeu.

*Zones du code :* `coalTick` et `checkObjective` pour l'objectif, `repAdd`, `openCtx` pour le bouton.
*Pourquoi :* cela transforme le temps mort en décision et donne enfin un usage à la réputation.

**6. Brancher les événements sur les systèmes récents (M, moyen à fort).**
*Constat :* §2.7. Aucun des 24 événements ne touche l'argent, les reliques, la réputation ou les keystones.
*Proposition :* écrire 6 à 8 nouveaux événements, ou réécrire autant d'événements existants. Exemples :
- « Un émissaire du clan X » : payer de l'argent pour +2 de réputation, ou le chasser (−1, +gloire) ;
- « Le forgeron nain » : sacrifier une relique contre un keystone ;
- « La dette du marchand » : prendre 100 argent maintenant, mais le prochain marchand sera 50 % plus cher ;
- « La saga d'un rival » : le prochain boss garde l'une de vos blessures.

*Zones du code :* `EVENTS` et `showEvent`.

**7. Réparer l'économie en coop (S, moyen sur ce mode).**
*Constat :* §2.2.
*Proposition :* soit créditer `run.silver` en coop (argent commun, comme la gloire), soit faire payer les services en gloire dans `showShop` quand `run.camp` est actif. Cacher aussi les boutons qui ne peuvent pas être payés.

**8. Lier les personnalités des bots aux clans (S, moyen).**
*Constat :* §2.7.
*Proposition :* dans `setPers`, tirer la personnalité avec une forte pondération selon le clan :
- Narval et Corbeau vers pirate ;
- Castor et Berg vers bâtisseur ;
- Glouton et Garm vers opportuniste ;
- Ours et Renne vers rancunier.

Afficher l'icône du clan dans le panneau d'intention.
*Pourquoi :* le joueur apprend à lire ses adversaires d'une run à l'autre, comme les factions de Northgard, et la réputation prend du relief : « le Glouton me guette ».

**9. Ajouter des étoiles et des défis à la Saga des Titans (M, moyen pour la rétention).**
*Constat :* une fois les 12 chapitres finis, rien n'invite à rejouer.
*Proposition :* 3 étoiles par chapitre (victoire, moins de N minutes, une contrainte propre au chapitre comme « sans port » ou « sans perdre de bâtiment »). Les étoiles débloquent des emblèmes et des passifs de départ.
*Zones du code :* `STORY`, la fin de chapitre dans `levelEnd` (branche `run.story`), `PROF.st`.

**10. Élaguer les types de nœuds et la légende (S/M, moyen pour la clarté).**
*Constat :* 11 types de nœuds, auxquels s'ajoutent la reconquête, les pactes, la réputation, les collections, les reliques et les pouvoirs.
*Proposition :*
- fusionner « mystère » et « événement » : un mystère *est* un événement qui peut tourner à l'embuscade ;
- fusionner « mariage » dans les événements ;
- dans `genActMap`, garantir qu'au moins deux chemins de l'acte offrent un pacte ou un élite, pour que le risque reste une décision de trajet.

On passe ainsi de 11 à 9 types et de 20 icônes à environ 15 dans la légende.

**11. Vérifier les boss qui ne se terminent pas (S, impact à confirmer).**
*Constat :* le boss de l'acte I n'était pas tombé au bout de 900 s alors que le joueur dominait (§2.8).
*Proposition :* rejouer ce cas avec un humain. S'il se confirme, ajouter un repli : au-delà de 80 % des terres, la mécanique du boss (bannières, tanières, Valkyries) s'effondre.
*Zones du code :* `checkObjective` et les ticks propres à chaque boss.

## 5. Ordre conseillé

1. Les correctifs S, en un seul lot : 1, 4, 7 et 11 (vérification).
2. L'économie et les builds : 2, puis 3.
3. Le contenu qui branche les systèmes entre eux : 5, 6, puis 8.
4. La rétention et la clarté : 9, puis 10.

Métriques à suivre dès qu'il y aura de vrais joueurs :
- l'argent qui reste en fin d'acte (cible : moins de 30) ;
- le taux d'activation de chaque collection (cible : 20 à 50 % par collection) ;
- la part des runs gagnées avec Nornes, Loup solitaire ou Hégémonie ;
- la durée entre 40 % des terres et la victoire.
