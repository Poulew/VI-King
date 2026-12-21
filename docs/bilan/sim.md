# Bilan « simulation de parties et difficulté » — Bannières de Givre

Date : 21 décembre 2026. Les simulations portent sur une copie figée du jeu (`bilan/sim/game.html`, md5 `05ef9bd4…`), prise avant les retouches d'interface en cours. Aucun fichier du dépôt n'a été modifié.

## 1. Méthode

| Volet | Volume | Script |
|---|---|---|
| Batailles isolées (objectif × acte, élites, rangs, clans, modificateurs, styles de carte, Ascension 0 à 10) | 968 batailles (8 par case) | `sim/bat.js` (suite `all`) |
| Boss (chacun à son acte, Ymir en actes II et III, Jörmungandr en acte IV) | +96 (16 par boss au total) | `bat.js boss` |
| Titan avec « clic humain » simulé | 24 | `bat.js titan` |
| Effet du nombre de passifs (0 à 15, acte II) | 40 | `bat.js np` |
| Bot brut, sans bonus de niveau | 126 | `bat.js core … 1.0` |
| Campagnes complètes (carte des actes, modales, marchand, camp, pactes refusés) | 24 runs, 296 batailles | `sim/run.js camp` |
| Mode histoire « Saga des Titans » | 4 runs, environ 100 batailles | `run.js story` |
| Valhalla | 10 runs, 81 vagues | `run.js valh` |

- **Pilotage.** Le joueur est joué par l'IA du jeu (`G.auto=true`, `aiThink`). Comme dans la passe précédente, il reçoit un « niveau de joueur » ×1,25 (croissance, troupes maximum, troupes de départ) pour approcher un humain moyen. Le volet « bot brut » (×1,0) sert de borne basse.
- **Passifs.** Ils sont tirés au hasard (communs ×6, rares ×3, légendaires ×1) : 1 en acte I, 5 en acte II, 9 en acte III.
- **Choix sur la carte de run.** Le nœud est tiré au hasard, ou choisi par une politique « prudente » (camp quand il manque des bannières, élites évitées sous 3 bannières). Les cartes de passif sont prises au hasard. Le marchand achète au plus 2 objets.
- **Titan.** Sauf mention contraire, le bot ne frappe pas les titans. La variante « assistée » appelle `fightTitan` toutes les 3 s quand le joueur a plus de 50 % de ses troupes maximum.
- **Durées.** Elles sont exprimées en secondes de jeu (`G.time`). À vitesse ×1, une seconde de jeu dure 1,43 s réelle (`PACE=.7`, 10 ticks/s).
- **Inactivité.** Une « fenêtre inactive » est une tranche de 5 s où le territoire du joueur varie de moins de 0,4 % des terres.
- **Marge d'erreur.** Environ ±17 points sur 8 batailles par case, ±12 sur 16. Les écarts de moins de 20 points entre deux cases de 8 sont du bruit.
- **Erreurs JS.** Aucune `pageerror` ni exception de simulation sur l'ensemble des runs (environ 1 650 batailles).

## 2. Chiffres clés

### 2.1 Courbe par acte (batailles isolées, Ascension 0)

| | Acte I | Acte II | Acte III |
|---|---|---|---|
| Objectifs hors titan et raid, joueur ×1,25 | **94 %** | **64 %** | **30 %** |
| Mêmes objectifs, bot brut ×1,0 | 58 % | 29 % | 8 % |
| Campagne réelle : combats | 95 % | 57 % | 38 % |
| Campagne réelle : élites | 88 % | 50 % | 40 % |
| Campagne réelle : boss (essais) | 69 % | 41 % | **19 %** |
| Part de terres en fin de bataille | 62 % | 32 % | 12 % |

### 2.2 Objectif × acte (joueur ×1,25, n = 8 par case)

| Objectif | Acte I | Acte II | Acte III | Durée d'une victoire |
|---|---|---|---|---|
| Conquête | 100 % | 75 % | **0 %** | 99 s |
| Tertre sacré | 100 % | 88 % | 50 % | 73 s |
| Tertre errant | 88 % | 62 % | 62 % | 78 s |
| Trésor | 100 % | 100 % | 38 % | 63 s |
| Raid (pillage) | 100 % | 100 % | 38 % | 75 s (fixe) |
| Siège | 100 % | 75 % | 38 % | 114 s |
| Course | 100 % | 38 % | 25 % | 65 s |
| Escorte | 75 % | 50 % | 12 % | 142 s |
| Régicide | 88 % | 25 % | 12 % | 132 s |
| Titan, bot seul | 0 % (88 % de temps max) | 12 % | 0 % | — |
| Titan assisté | 100 % | 75 % | 25 % | 63 s |

Au rang 4 d'un acte (conquête), contre 75 % au rang 2 : 75 % en acte I et **25 %** en acte II. Le terme `n.r*0.22` de `diffOf` pèse lourd en fin d'acte.

### 2.3 Élites et boss

| Bataille | Victoires | Remarque |
|---|---|---|
| Élite acte II (conquête + 1 modificateur) | **12 %** | Bien sous le boss de l'acte II (~50 %) : la courbe reste inversée |
| Élite acte II (objectif au hasard + modificateur) | 62 % | L'écart vient surtout de l'objectif conquête |
| Élite acte III (conquête / au hasard) | 12 % / 38 % | |

| Boss (n = 16) | Acte | Victoires | Durée d'une victoire | Fenêtres inactives |
|---|---|---|---|---|
| Sigrún (valk) | I | 100 % | 174 s | 18 % |
| Fenrir | I | 88 % | 164 s (6 % de temps max à 900 s) | 21 % |
| Hrafnir (jarl) | I | 75 % | 170 s | 15 % |
| Ymir | II | 81 % | 128 s | 13 % |
| Kraken | II | 50 % | 205 s | **29 %** |
| Loki | II | 50 % | 127 s | 18 % |
| Rán | II | **31 %** | **256 s** (jusqu'à 511 s) | **30 %** |
| Hel | III | 31 % | 154 s | 18 % |
| Níðhögg (hydra) | III | 25 % | 147 s | 17 % |
| Ymir | III | 19 % | 131 s | 15 % |
| Jörmungandr | IV | 19 % | 315 s | 15 % |
| **Surtr** | III | **6 %** | 110 s | 20 % |

En campagne, Surtr gagne 16 essais sur 18 et cause 6 des 19 fins de run. Rán gagne 14 essais sur 19.

### 2.4 Campagnes complètes (24 runs, joueur ×1,25, Ascension 0)

| Indicateur | Valeur |
|---|---|
| Runs gagnées | **5 / 24 (21 %)** : 2 sagas, 3 Ragnarök vaincus |
| Acte atteint | I : 2, II : 7, III : 12, IV : 3 |
| Fins de run sur un boss | **15 / 19** (Surtr 6, Rán 3, Níðhögg 2, Jarl 2, Loki 2, Ymir 1) |
| Bannières perdues par acte | I : 14, II : 51, III : 51 |
| Combats sous Rancune après une défaite | acte II : **21 %** (4/19), contre 70 % sans ; acte III : **11 %** (3/27), contre 75 % sans |
| Acte IV (Ragnarök) | 8 / 8 batailles gagnées par les runs qui y arrivent |
| Durée de bataille cumulée d'une run | ~1 300 s de jeu, soit **~31 min réelles** à ×1 (hors menus) |
| Modificateurs rencontrés | Rancune 31 (presque toujours la malédiction de défaite), Hiver 30, les autres ≤ 5 |

### 2.5 Ascension (8 par case)

| Palier | Conquête acte I | Conquête acte II | Boss Kraken |
|---|---|---|---|
| 0 | 88 % | 75 % | 88 % |
| **1** | **38 %** | **12 %** | **12 %** |
| 2 | 50 % | 25 % | 38 % |
| 3 | 62 % | 12 % | 12 % |
| 4 | 12 % | 0 % | 12 % |
| 5 à 8 | 25 à 50 % | 0 à 12 % | 0 à 12 % |
| 9 et 10 | 0 % | 0 % | 0 % |

Le palier 1 retire 50 à 75 points d'un coup. Les paliers 2 à 10 ne changent presque plus rien en acte II, puisqu'on y est déjà vers 0.

### 2.6 Passifs : ils ne font pas gagner (acte II, conquête)

| Passifs | 0 | 3 | 6 | 10 | 15 |
|---|---|---|---|---|---|
| Puissance `cfg.power` | 0 | 3,6 | 8,0 | 12,6 | 18,9 |
| Victoires | 62 % | 38 % | 62 % | 50 % | 38 % |

`makeCfg` multiplie la croissance et le maximum des bots par `1+pw*0.02`, soit +38 % avec 15 passifs. Les passifs bruts que le bot exploite sont ainsi entièrement compensés.

### 2.7 Variantes (acte II, conquête, n = 8, ±17 points)

| Modificateur | Vict. | | Clan | Vict. | | Style | Vict. |
|---|---|---|---|---|---|---|---|
| Festin | 75 % | | Glouton | 75 % | | Archipel | 88 % |
| Brume, Forts, Hiver, Horde, Marée, Peste | 50 % | | Narval | 75 % | | Fjords | 88 % |
| Maudit | 38 % | | Berg, Castor, Chouette, Ours, Pie | 62 % | | Serpent | 88 % |
| Nuit polaire | 25 % | | Garm, Renne | 50 % | | Continent, Vallées | 75 % |
| **Rancune** | **12 %** | | **Corbeau** | **25 %** | | Lacs | 38 % |
| | | | | | | **Fleuve, Mixte** | **25 %** |

### 2.8 Boule de neige (conquête : part du joueur / plus gros rival)

| | 30 s | 60 s | 90 s | 120 s | 150 s |
|---|---|---|---|---|---|
| Acte II, victoires | 17 / 12 % | 35 / 22 % | 51 / 26 % | 55 / 29 % | 63 / 21 % |
| Acte II, défaites | 14 / 14 % | 23 / 26 % | 24 / 36 % | 10 / 64 % | 2 / 97 % |
| Acte III, défaites | 15 / 16 % | 20 / 33 % | 10 / 42 % | 1 / 68 % | — |

Victoires selon la part tenue à 60 s (actes II et III) :

| Part à 60 s | < 12 % | 12 à 16 % | 16 à 22 % | > 22 % |
|---|---|---|---|---|
| Victoires | 0 % | 8 % | 23 % | 60 % |

Défaites par « Votre clan a été anéanti » : 510 sur environ 560.

### 2.9 Histoire et Valhalla

- **Saga des Titans** (4 runs) : 1 seule terminée. Deux murs apparaissent :
  - chapitre 6, « Les pillards de l'Hydre » (élite, conquête, Mers agitées) : jusqu'à 11 essais ;
  - chapitre 10, « Les rois serviles » (élite, conquête, Horde, acte III) : plus de 14 échecs d'affilée (la simulation a coupé après 12 modales identiques).

  Le chapitre 3 (siège sous l'hiver) a demandé 5 essais. Les chapitres titan passent avec l'assistance. La défaite ne coûte rien, mais rien ne s'adapte non plus.
- **Valhalla** (10 runs, 2 bannières) : la run meurt aux vagues 4, 4, 4, 6, 6, 8, 8, 9, 11, 14 (médiane ~7). Le boss de la vague 8 n'a jamais été battu (0/2). Les défaites hors boss rajoutent Rancune en second modificateur, ce qui accélère l'effondrement.

## 3. Constats

1. **L'acte I est presque gratuit, l'acte III presque fermé.** Avec un joueur ×1,25, on passe de 94 % à 64 % puis 30 % ; la conquête de l'acte III est à 0/24 (8 isolées et 16 de rang). Un humain correct finit l'acte I sans décision difficile, puis bute sur un mur en acte III.
2. **Le boss de l'acte III tue la run.** 15 fins de run sur 19 ont lieu sur un boss. Surtr (6 %) est très au-dessus de ses pairs (Hel 31 %, Níðhögg 25 %). Rán (31 %) est le mur de l'acte II, et c'est aussi le combat le plus long.
3. **La défaite s'auto-entretient.** Une défaite hors boss coûte une bannière et ajoute Rancune (`run.curse='rancune'` dans `levelEnd`), le modificateur le plus dur (12 % en acte II). Le combat suivant tombe alors à 11-21 % au lieu de 70-75 %. C'est la principale spirale de mort, en campagne comme en Valhalla.
4. **L'élastique sur la puissance annule les passifs.** `sc=1+pw*0.02` rend les choix de passif sans effet net sur les chances de victoire (0 passif ≈ 15 passifs). Pour un roguelite, c'est le plus gros problème de ressenti : « mon build ne compte pas ».
5. **L'Ascension 1 est une falaise.** +15 % pour les rivaux (`ascOn(1)` dans `makeCfg`, et ASC[1]) fait plus que doubler la difficulté. Comme tout est déjà à 0 en acte II, les paliers 2 à 10 ne se distinguent plus.
6. **Les élites restent inversées en acte II.** Une élite de conquête avec modificateur gagne 12 %, contre ~50 % pour le boss. Les élites « au hasard » sont plus raisonnables (62 %) : c'est le couple conquête + modificateur qui coince.
7. **Les objectifs sont inégaux.**
   - Faciles : Trésor, Raid, Tertre (79 % sur l'ensemble). Trésor et Raid sont à 100 % en actes I et II.
   - Durs : Régicide (42 %) et Escorte (46 %), où un humain fait sans doute mieux.
   - La course tombe de 100 % à 38 % dès l'acte II (seuil de 40 %).
8. **Le titan n'a pas de porte de sortie.** Sans clic du joueur, le titan ne descend pas sous 15 % de PV (`titanHit` sans `byP`). Le bot tient 87 % des terres et attend jusqu'à 900 s : 58 à 75 % de fenêtres inactives. Un humain qui ne comprend pas la mécanique vit le même blocage.
9. **Les moments morts.**
   - En moyenne 15-20 % de fenêtres inactives par bataille.
   - Pics : Kraken et Rán (~30 %, combats de 4 à 8 min de jeu, jusqu'à 12 min réelles), Fenrir qui finit parfois au temps maximum, la fin de conquête une fois la victoire acquise.
   - L'issue est souvent jouée à 60 s (moins de 16 % des terres : moins de 8 % de victoires), mais une défaite met encore 60 à 90 s à se conclure.
10. **Le Ragnarök (acte IV) est un tour d'honneur.** 8 batailles gagnées sur 8 par les runs qui y arrivent, alors que le Jörmungandr isolé est à 19 %. L'accès (aucune bannière perdue) sélectionne des runs déjà écrasantes.
11. **Les variantes.** Corbeau (25 %) ressort en bas ; les autres clans sont dans le bruit. Les cartes Fleuve et Mixte sont plus dures (25 %), Archipel, Fjords et Serpent plus faciles (88 %), à confirmer sur plus d'échantillons. Nuit polaire, réglée comme presque neutre lors de la passe précédente, sort ici à 25 %.

### Biais de l'IA joueur (à garder en tête)

- Le bot ne vise pas l'objectif. Il ne cherche ni le tertre, ni le convoi, ni le seigneur, ni le titan, ni l'or.
- Il ne clique pas les cibles des boss : tentacules du Kraken, maelströms de Rán, Valkyries, portails d'Ymir, autels de Surtr. Les boss « à clic » (Rán, Kraken, Surtr, Ymir III) sont donc probablement plus durs ici que pour un humain.
- Il n'utilise ni les pouvoirs, ni la diplomatie active, ni le ratio d'attaque, ni le placement de départ. Il bâtit avec l'économie standard des bots.
- À l'inverse, il ne panique pas et ne se trompe pas de cible.
- Les chiffres sont fiables **en relatif** : objectifs, boss et paliers entre eux, effet des passifs, spirale Rancune. En absolu, un humain moyen doit se situer entre le bot ×1,0 et le bot ×1,25 en acte I, et sans doute au-dessus du bot sur Régicide, Escorte, Titan et les boss à clic.

## 4. Recommandations priorisées

| # | Action | Impact | Effort | Réglage proposé (fonction / constante) |
|---|---|---|---|---|
| R1 | Rendre les passifs utiles : affaiblir l'élastique de puissance | Très fort (cœur du roguelite) | S | `makeCfg` : `sc=1+pw*0.02` → `1+Math.min(.18,pw*0.01)` (et `.028` → `.016` sous `ascOn(5)`). Compenser la difficulté par l'acte (R4), pas par le build. |
| R2 | Casser la spirale de défaite | Fort | S | `levelEnd`, branche défaite hors boss : `run.curse=run.curse\|\|'rancune'` → modificateur tiré parmi `['hiver','brume','peste','maree']`, ou aucun si `run.banners<=1`. Rancune en elle-même : `cfg.hate*=2.5` → `*=1.8`. |
| R3 | Recalibrer les boss extrêmes | Fort (15 fins de run sur 19 sur un boss) | S | `startLevel`, bloc boss : ajouter `surtr` à la liste `bid==='valk'\|\|'kraken'\|\|'fenrir'` (troupes ×0,8, croissance ×0,9, max ×0,9) et espacer ses autels (30 s → 40 s). Rán : même réduction, plus la durée de vie des maelströms −30 %. Cible : boss de l'acte III à 35-45 %, de l'acte II à 50-60 % (bot ×1,25). |
| R4 | Lisser la marche entre actes | Fort | S | `diffOf` : `(run.act-1)*1.3` → `(run.act-1)*1.15` ; `n.r*0.22` → `n.r*0.16`. Acte I : ajouter `if(run.act===1)cfg.aiGrowth*=1.04` (aujourd'hui 94 %). Cible : 85 / 65 / 45 %. |
| R5 | Adoucir l'Ascension 1 et étaler les paliers | Moyen à fort (rejouabilité) | S | `makeCfg` : `ascOn(1)?.15` → `.06`, et ajouter `+.03*Math.max(0,asc()-1)` pour que chaque palier compte. Mettre le texte d'`ASC[1]` à jour. |
| R6 | Élites de l'acte II : conquête moins punitive | Moyen | S | `makeCfg` : `if(elite)cfg.aiMax*=.9` → `*.85` quand `node.obj==='conquete'` ; ou, dans `genActMap`, exclure Rancune et Nuit des élites d'acte II. |
| R7 | Titan : porte de sortie | Moyen (blocage dur, histoire comprise) | S | Dans `titanHit` sans `byP`, plancher `.15` → `.05` ; ajouter une victoire « le titan fuit » si le joueur tient 75 % des terres pendant 30 s ; message d'aide après 60 s sans coup du joueur. |
| R8 | Équilibrer les objectifs | Moyen | S | Trésor : objectif `3000+800*(act-1)` → `3000+1100*(act-1)`. Raid : rendre l'échec possible ou les gains variables (100 % de victoires en actes I et II). Régicide : seigneur `aiMax*1.15` → `*1.05`. Course en acte II : seuil 40 % → 37 %. |
| R9 | Réduire les temps morts | Moyen (fun) | M | Proposer ×2 automatiquement quand le joueur dépasse 60 % des terres ou quand l'issue est scellée (moins de 5 % des terres et en recul). Victoire de conquête à 70 % au lieu de 75 %. Boss marins (Rán, Kraken) : phase de rage forcée après 180 s. Fenrir : finir à 85 % des terres. |
| R10 | Histoire : aide après les échecs | Moyen | S | `storyPlay` / `storyNode` : après 2 défaites sur un chapitre, `tyr` et la croissance des rivaux −8 % par échec (plafond −25 %). Viser en priorité les chapitres 6 et 10 (élites conquête + Brume ou Horde). |
| R11 | Ragnarök plus menaçant | Faible à moyen (pic-fin) | S | Acte IV : `diffOf` + 0,6, ou `cfg.aiMax*=1.1` quand `run.act===4`. Aujourd'hui 8/8. |
| R12 | Valhalla : courbe plus longue | Faible à moyen | S | `valhNext` : pas de `mod2` avant la vague 10 sauf élites ; pas de malédiction Rancune en Valhalla. Cible : médiane de 10 à 12 vagues. |
| R13 | À surveiller | Faible | — | Corbeau (25 %), cartes Fleuve et Mixte (25 %), Nuit polaire (25 %) : relancer à 24 essais par case avant d'y toucher. |

**Ordre conseillé :** R1, R2, R3 et R4 ensemble, car ils interagissent. Relancer ensuite la suite (`node bat.js … all 12` et `node run.js … camp 8`). Viser :

- environ 35-45 % de campagnes gagnées pour le bot ×1,25 en Ascension 0 ;
- des boss qui restent le sommet de leur acte ;
- un écart de 10 à 15 points entre deux paliers d'Ascension.

## 5. Relancer

```bash
cd bilan/sim
for i in 0 1 2 3; do node bat.js $PWD/game.html $i 4 all_$i.json all 8 1.25 & done; wait
python3 rep.py 'all_*.json' 'boss2_*.json'
node run.js $PWD/game.html camp 8 camp.json 1.25 0 rand   # modes : camp | story | valh ; politique : rand | safe
```

Les fichiers bruts sont dans le même dossier : `all_*.json`, `boss2_*.json`, `tit.json`, `np.json`, `sk1.json`, `camp_*.json`, `story0.json`, `valh*.json`. Le rapport complet généré par `rep.py` est `rep_all.txt`.
