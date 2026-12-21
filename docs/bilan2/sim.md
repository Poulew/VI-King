# Bilan 2 « simulations de parties et équilibrage » : Bannières de Givre

Date : 21 décembre 2026. Les simulations tournent sur une copie figée de `index.html` (md5 `a432159b…`, 6 153 lignes), qui intègre les lots 1 à 5 et A/B/C. Aucun fichier du jeu n'a été modifié. Les scripts et les sorties brutes sont dans `scratchpad/bilan2/sim/`.

## 1. Méthode

| Volet | Volume | Script |
|---|---|---|
| Campagne Ascension 0, nœuds au hasard / politique prudente | 24 + 12 runs, 488 batailles | `run2.js camp … 0 rand\|safe` |
| Campagne Ascension 3, au hasard / prudente | 24 + 12 runs, 380 batailles | `run2.js camp … 3 rand\|safe` |
| Mode histoire « Saga des Titans » | 8 runs, 201 batailles | `run2.js story` |
| Valhalla | 10 runs, 110 vagues jouées | `run2.js valh` |
| Batailles isolées : objectif × acte, élites, rangs | 168 batailles (4 par case) | `bat.js core 4` |
| Boss isolés, chacun à son acte | 72 batailles (6 par boss) | `bat.js boss 6` |
| Keystones et passifs de clan (conquête, acte II) | 37 passifs × 12, base × 24 | `ks.js` |
| Contre-épreuve sur 11 passifs extrêmes (acte III, 9 passifs) | 12 × 16 | `ks2.js` (acte paramétrable) |

- **Pilotage.** Il est inchangé depuis le premier bilan. Le joueur est joué par l'IA du jeu avec un niveau ×1,25 (croissance, troupes maximum, troupes de départ). Les passifs et les choix de modale sont tirés au hasard. Au marchand, le bot fait au plus 2 achats. Sur un titan, il frappe quand il a plus de 50 % de ses troupes.
- **Nouveauté : `run2.js`.** C'est `run.js` avec, en plus, le suivi de la gloire et de l'argent (`run.silver`) : gains et dépenses, attribués à leur source (bataille, marchand, événement). Le plafond de temps par run passe à 600 s, et le chapitre bloquant est noté en histoire.
- **Volume.** Environ 30 min de calcul, avec 4 processus en parallèle. Une run de campagne dure 30 à 80 s réelles.
- **Marge d'erreur.** Environ ±14 points sur 12 essais, ±9 sur 36, ±25 sur 4. Les cases à 4 ou 6 essais ne donnent qu'une tendance.
- **Biais connus du bot.** Il ne vise pas l'objectif et ne clique pas les cibles de boss (maelströms, tentacules, autels). Il n'utilise ni les pouvoirs ni la diplomatie active. Les boss « à clic » sont donc surestimés en difficulté. Les chiffres valent surtout **en relatif**.
- **Erreurs JS.** Une seule erreur, mais réelle : `placeLairs` plante 2 fois sur 10 runs de Valhalla (détail au § 2.6). Il n'y a aucune autre `pageerror` sur environ 1 500 batailles.

## 2. Résultats

### 2.1 Courbe par acte, comparée aux cibles du premier bilan (85 / 65 / 45 %)

| Victoires par bataille | Acte I | Acte II | Acte III |
|---|---|---|---|
| **Cible** | 85 % | 65 % | 45 % |
| Bilan 1 : objectifs isolés (hors titan et raid) | 94 % | 64 % | 30 % |
| Bilan 2 : objectifs isolés (n = 32 par acte) | **94 %** | **81 %** | **38 %** |
| Bilan 2 : combats de campagne, A0 | 87 % (80/92) | 72 % (93/130) | 43 % (35/81) |
| Bilan 2 : élites de campagne, A0 | 56 % (9/16) | 71 % (10/14) | 40 % (2/5) |
| Bilan 2 : boss de campagne, A0 (essais) | 92 % (36/39) | **46 %** (29/63) | 69 % (22/32) |
| Bilan 1 : boss de campagne (essais) | 69 % | 41 % | 19 % |

Lecture : l'acte III est désormais dans la cible ; l'acte I reste trop facile en isolé (94 %) ; l'acte II dépasse la cible de 7 à 16 points sur les combats, mais ses boss font mur (46 %) ; les boss de l'acte III (69 %) sont plus faciles que ceux de l'acte II.

### 2.2 Campagnes complètes

| Indicateur | A0 au hasard (24) | A0 prudente (12) | A3 au hasard (24) | A3 prudente (12) |
|---|---|---|---|---|
| Runs gagnées | **62 %** (15) | 58 % (7) | 33 % (8) | 33 % (4) |
| Acte I franchi | 100 % | 100 % | 75 % (A3 cumulé, 27/36) | — |
| Acte II franchi (sur les runs entrées) | 83 % | 75 % | 52 % (14/27, A3 cumulé) | — |
| Acte III franchi | 75 % | 78 % | 86 % (12/14, A3 cumulé) | — |
| Batailles par run | 13,5 | 13,7 | 10,6 (A3 cumulé) | — |
| Durée de bataille cumulée | 1 400 s de jeu, soit ~36 min réelles à ×1 | 1 709 s | 1 193 s | — |

- **Ascension 0 : 22 runs gagnées sur 36 (61 %).** C'est au-dessus de la cible de 35-45 % fixée au bilan 1, qui était alors à 21 %. Le jeu a basculé du « trop dur » au « un peu trop facile ».
- **Ascension 3 : 12 runs gagnées sur 36 (33 %).** C'est 28 points sous l'A0, un écart sain. Les falaises par palier ont disparu.
- **Survivants de l'A3.** Les runs A3 qui atteignent l'acte III le gagnent à 86 %, avec des boss à 12/12 et des combats à 71 %. C'est un biais de survie : seules les runs fortes y arrivent. Il montre quand même que l'acte III ne sanctionne pas un build solide.
- **Ragnarök (acte IV) : vu par 2 runs sur 72 seulement**, contre 34 runs gagnées. La condition d'accès (aucune bannière perdue, `completeNode`) rend ce contenu presque invisible.

### 2.3 Murs et morts sur boss

Dernière bataille des runs perdues :

| | A0 (14 runs perdues) | A3 (24 runs perdues) |
|---|---|---|
| Sur un boss | **10 / 14** : Loki 3, Rán 2, Ymir II 1, Ymir III 2, Surtr 2 | 10 / 24 : **Hrafnir 5**, Kraken 2, Rán, Ymir, Loki |
| Sur un combat ou une élite | 4 (conquête, régicide, tertre errant, trésor) | 14, dont **conquête 6** (actes I et II) |

| Boss | Campagne A0 | Campagne A3 | Isolé (n = 6) | Durée d'une victoire | Remarque |
|---|---|---|---|---|---|
| Fenrir (I) | 14/14 | 12/14 | 6/6 | 136-187 s | |
| Sigrún (I) | 12/12 | 9/14 | 6/6 | 123-203 s | |
| **Hrafnir (I)** | 10/13 (77 %) | **6/19 (32 %)** | 4/6 | 160 s | Mur de l'acte I en A3 : 4 bannières de guerre |
| **Loki (II)** | **9/23 (39 %)** | 3/6 | **1/6** | 98 s pour une défaite | Perd surtout en phase 1 (1/12 avant le dédoublement) |
| **Rán (II)** | **5/17 (29 %)** | 5/11 | 2/6 | **264-294 s** | 9 des 19 batailles de plus de 300 s ; maximum 900 s (temps écoulé) |
| Kraken (II) | 5/7 | 3/10 | 4/6 | 150-196 s | |
| Ymir (II) | 10/16 (62 %) | 3/9 | 1/6 | 122-216 s | |
| **Hel (III)** | **7/7** | 4/4 | 4/6 | 150 s | Trop facile en campagne |
| **Níðhögg (III)** | **6/6** | 4/4 | 4/6 | 86-122 s | Trop facile |
| Surtr (III) | 3/7 (43 %) | 1/1 | 2/6 | 105 s | Corrigé (6 % au bilan 1), dans la cible |
| Ymir (III) | 6/12 (50 %) | 3/3 | 1/6 | 110 s | |
| Jörmungandr (IV) | 1/1 | — | 1/6 | 413 s | Presque jamais atteint |

Les essais de boss par run (qui s'y présente) sont de 1,08 en acte I, **1,75 en acte II** et 1,23 en acte III. La retraite stratégique est utilisée surtout en acte II.

### 2.4 Objectifs et modificateurs (campagne A0, puis isolé à 4 par case)

| Objectif | Acte I | Acte II | Acte III | Victoire moyenne | Constat |
|---|---|---|---|---|---|
| Conquête | 83 % (23) | **46 %** (41) | **21 %** (14) | 66-138 s | Mur des actes II et III ; 6 morts de run en A3 |
| Course | 100 % | 91 % | 30 % (10) | 53-73 s | Chute brutale en acte III |
| Tertre errant | 100 % | 100 % | 40 % | 76-98 s | |
| Tertre sacré | 84 % | 100 % | 38 % | 72-103 s | |
| Survie | 100 % | 38 % (8) | 29 % | 72-115 s | |
| Escorte | 40 % (10) | 64 % | 64 % | ~125 s | Courbe inversée (acte I le plus dur) |
| Régicide | 64 % | 65 % | 44 % | 85-137 s, jusqu'à 234 s | Isolé : 2/4, 1/4, 0/4 |
| **Trésor** | 83 % | **100 %** | 83 % | 59-72 s | Trop facile (100 % en A3 aussi) |
| Titan (bot + clic) | 88 % | **95 %** | 50 % | ~65 s | La fuite à 75 % des terres débloque le titan |
| **Raid** | **13/14 en campagne, 12/12 en isolé** | | | 75 s fixes | Toujours sans échec |

| Modificateur (A0, combats et élites) | Vict. | Modificateur (A3) | Vict. |
|---|---|---|---|
| Hiver | 60 % (53) | Hiver | 62 % (40) |
| Brume | 58 % (24) | Brume | 70 % (20) |
| Marée | 55 % (22) | Marée | 75 % (12) |
| **Peste** | **32 % (19)** | Peste | 56 % (16) |
| Horde, Nuit, Maudit, Rancune, Forts | 4 à 7 essais chacun : bruit | Festin | 43 % (7) |

- **La spirale de défaite s'est atténuée, mais elle reste nette.** Acte II A0 : combat après une défaite 44 % (17/39), après une victoire 84 % (76/91). Acte III : 26 % (8/31) contre 54 % (27/50).
- **Rancune n'apparaît presque plus** (4 batailles). En revanche, Peste figure dans la liste des malédictions « douces » (`levelEnd`, l. 3916), alors que c'est le modificateur fréquent le plus dur en A0.

### 2.5 Durée des batailles

| Mesure | A0 | A3 |
|---|---|---|
| Durée moyenne / médiane (s de jeu) | 111 / 98 | 113 / 94 |
| Batailles de plus de 300 s | 11 / 488 (2 %) | 8 / 380 |
| Temps maximum atteint (900 s) | 1 | 2 |
| Fenêtres inactives (isolé) | 12-25 % ; Rán 30 %, Loki 25 %, course 26-31 % | |

Près de la moitié des batailles trop longues sont des batailles de Rán : 9 des 19 batailles de plus de 300 s. Les autres sont des régicides et des conquêtes isolées. La durée moyenne d'une bataille est bonne (~2 min 20 s réelles à ×1).

### 2.6 Histoire et Valhalla

**Saga des Titans (8 runs) : 6 terminées, 2 bloquées après 14 défaites d'affilée.**

| Chapitre | Essais par run (8 runs) | Constat |
|---|---|---|
| 3 « La marche du géant » (élite survie, hiver) | 1-3 | OK |
| 6 « Les pillards de l'Hydre » (élite conquête, brume) | 1, 2, 5, 4, 1, 6, 1, 1 | Mur moyen |
| 7 « Le Seigneur des Récifs » (régicide) | 2, 1, 1, 8, 9, 1, 3, 1 | Mur moyen |
| 10 « Les rois serviles » (élite conquête, horde) | 1, 1, 2, 6, **14+ (bloqué)**, 1, 3, 4 | Mur dur |
| 11 « Fáfnir » (titan, `tyr:1.8`) | **14+ (bloqué)**, 1, 1, 9, —, 1, 11, 2 | Mur dur |

`storyNode` ne s'adapte toujours pas aux échecs : la recommandation R10 du bilan 1 n'a pas été appliquée.

**Valhalla (10 runs).**
- Vagues atteintes : 7, 8, 8, 9, 12, 12, 13, 14, 16, 24. La médiane est de **12**, contre ~7 au bilan 1 : la cible de 10-12 est atteinte.
- Boss : vague 8 battu 8/12, vague 16 1/3, vague 24 0/3. Les morts hors boss surviennent sur des doubles modificateurs (survie + horde/peste, course + nuit).

**Bug.** `TypeError: reading 'str'` dans `placeLairs` (l. 2988), 2 fois sur 10 runs :
- `startLevel`, l. 2976, contient `G.mobKind=ri(run.act)`. Avec `run.act=4` (Valhalla dès la vague 13, combats du Ragnarök), cette expression peut donner 3, alors que `MOB` n'a que 3 entrées.
- Environ 7,5 % des batailles à l'acte IV ne démarrent pas correctement.

### 2.7 Passifs : keystones et passifs de clan

Le protocole est celui de `ks.js` : acte II, conquête, 5 passifs au hasard + le passif testé, bot ×1,25. La contre-épreuve `ks2.js` se joue en acte III avec 9 passifs. La base est l'absence de passif testé.

| Passif | Acte II (n = 12) | Acte III (n = 16) | Cumul | Victoire moyenne | Verdict |
|---|---|---|---|---|---|
| Base | 18/24 (75 %) | 11/16 (69 %) | **73 %** | 108-119 s / 78 s | |
| **Ruée des premiers jours** (`ruee`) | **12/12** | **14/16** | **93 %** | **80 s / 58 s** | **Dominant** (commun !) |
| Sacrifice à Odin (`sacrif`, 1 bannière perdue) | 12/12 | 10/16 | 79 % | 102 / 82 s | Fort, et croît avec les pertes |
| Griffes d'ours (`ou_griffe`) | 12/12 | 9/16 | 75 % | | Bon |
| Grande meute (`ga_meute`) | 11/12 | 7/16 | 64 % | | Neutre |
| Bâtisseurs de guerre (`fortin`), Prophétie (`proph`) | 11/12 | 9/16, 8/16 | 68 %, 64 % | | Neutres |
| Thing des jarls (`thing`) | 5/12 | 11/16 | 57 % | | Instable (bot sans diplomatie) |
| Grand strandhögg (`nv_strand`), Langue d'argent (`pi_langue`) | 6/12 | 10/16, 8/16 | 57 %, 50 % | | Faibles pour le bot (navale, alliances) |
| Cor de la riposte (`ripo`) | 7/12 | 7/16 | 50 % | | Faible |
| **Horde sans fin** (`horde`) | **5/12** | **5/16** | **36 %** | | **Pénalisant** : −15 % de troupes max > débordement |
| Autres (acte II seulement, n = 12) : `hamj`, `mur`, `veng`, `nv_brume`, `rn_migr`, `ch_pres`, `ga_croc`, `ca_barr`, `ou_hib`, `co_oeil` | 10/12 | | | | Neutres à bons |
| `toutr`, `faible`, `orsang`, `flots`, `tribal`, `eclair`, `bg_remp`, `pi_lettre`, `ca_atel`, `co_ailes` | 9/12 | | | | Neutres |
| `decap`, `gl_cure`, `gl_faim`, `bg_carr`, `rn_piste`, `ch_nuit` | 8/12 | | | | Dans le bruit (−1 victoire) |

Seuls deux écarts dépassent le bruit sur les deux protocoles : **Ruée** (+20 points, victoires 25 % plus rapides) et **Horde sans fin** (−37 points). Les passifs de clan se tiennent tous entre 50 et 92 %. Aucun n'est inutile en soi, mais les passifs navals et diplomatiques sont mal exploités par le bot et doivent être jugés en jeu réel.

### 2.8 Économie de gloire et d'argent (par run)

| Moyenne par run | A0 (36) | A0 runs gagnées | A0 runs perdues | A3 (36) |
|---|---|---|---|---|
| Gloire gagnée | **771** | 949 | 491 | 557 |
| Gloire dépensée | **163 (21 %)** | 203 | 100 | 105 |
| Gloire restante en fin de run (perdue) | **608** | 746 | 391 | 452 |
| Argent gagné | **305** | 364 | 214 | 221 |
| Argent dépensé | **35 (11 %)** | 38 | 30 | 26 |
| Argent restant en fin de run | **270** | 326 | 184 | 196 |

**Sources de gloire** (A0, par run) : combats 391, boss 289, élites 52, raids 8, trésors 17, événements moins de 10. Gain par victoire :

| Bataille | Acte I | Acte II | Acte III |
|---|---|---|---|
| Combat | ~49 | ~69 | ~113 |
| Élite | 65 | 114 | 127 |
| Boss | ~94 | ~91 | — |

**Argent.** Environ 27-34 par combat et 40 par boss. Il n'y a que **1,9 marchand par run**. Les dépenses vont au marchand : passifs 158 de gloire ; services 18 d'argent ; « Oublier un passif » 17 d'argent.

**Constat.** Même un humain qui achète tout l'étal (35 + 35 + 70 + 130 = 270 de gloire) ne dépense que ~540 de gloire sur 2 marchands, et environ 100 d'argent par marchand (bannière 35, relances 10 puis 15, oubli 25).
- **100 % des runs finissent avec au moins 35 d'argent, et 94 % avec au moins 130 de gloire.** Ce surplus n'est converti en rien : `ecGain` ignore `run.glory`.
- L'argent, introduit au lot 4, n'a donc presque pas de poids décisionnel.

## 3. Recommandations chiffrées

| # | Problème mesuré | Réglage proposé (fonction / constante) | Effort | Impact attendu |
|---|---|---|---|---|
| **R1** | Plantage `placeLairs` à l'acte IV (2 runs de Valhalla sur 10) | `startLevel` l. 2976 : `ri(run.act)` → `ri(Math.min(run.act,3))` | XS | Supprime une erreur bloquante en Valhalla (vague 13 et plus) et au Ragnarök |
| **R2** | Loki : 39 % en campagne, 1/6 isolé, mort rapide en phase 1 | `startLevel` l. 2361 : ajouter `bid==='loki'` à la liste ×0,8 troupes / ×0,9 croissance et maximum. `lokiTrick` : `B.troops+=k*8` → `k*4`. `bossTick` cas `loki` : `S.cd=34` → `42` | S | Loki à ~50-55 % ; −2 à −3 morts de run sur 14 en A0 |
| **R3** | Rán : 29 % en A0, 264-294 s, 47 % des batailles de plus de 300 s, jusqu'à 900 s | `bossTick` cas `ran` : `S.nextRaid` 30/16 → 38/22, `S.nm` 32/20 → 40/26. Ajouter `if(G.time>240)B.m.defense*=.97` par tranche de 30 s (plancher 0,7) pour forcer le dénouement | S | Rán à ~45-50 %, durée de victoire ≤ 200 s, quasi plus de temps maximum |
| **R4** | Boss de l'acte III plus faciles que ceux de l'acte II (Hel 7/7, Níðhögg 6/6) | `startLevel`, bloc boss : `if(bid==='hel'\|\|bid==='hydra'){lord.m.maxT*=1.12;lord.troops*=1.15}` | S | Acte III boss de 69 % à ~50 % ; runs A0 gagnées 61 % → ~50 % |
| **R5** | Campagne A0 à 61 % de runs gagnées (cible 35-45 %), acte II à +7/+16 pts | `makeCfg` l. 2186 : supprimer le bonus `if(run.act===2&&!run.valh){cfg.aiGrowth*=.965;cfg.aiMax*=.965}` ; `diffOf` inchangé | XS | Combats d'acte II 72-81 % → ~65-70 % ; combiné à R4, runs A0 à ~40-45 % |
| **R6** | Spirale : combat après défaite 44 % contre 84 % (acte II) ; Peste 32 % en A0 | `levelEnd` l. 3916 : liste des malédictions douces `['hiver','brume','peste','maree']` → `['hiver','brume','maree']`. Plus `if(run.curse)cfg.aiGrowth*=.96` dans `makeCfg` pour la bataille maudite | XS | Combats après défaite +8 à +10 pts ; défaite moins punitive |
| **R7** | Économie : 608 de gloire et 270 d'argent inutilisés par run (79 % et 89 % des gains) | (a) `ecGain` : `+Math.min(12,Math.floor(r.glory/50))` éclats (la gloire restante nourrit la Grande salle). (b) `offerPassives` : bouton « Relancer les cartes (15 argent, +10 par usage) ». (c) `showShop` : `bannerBought` limité à 2 par marchand au lieu de 1 | S | Décisions d'économie réelles : dépense d'argent de 11 % à ~50 % ; gloire convertie de 0 à ~10 éclats par run |
| **R8** | Histoire : 2 runs sur 8 bloquées à plus de 14 défaites (ch. 10 « Rois serviles », ch. 11 « Fáfnir ») ; ch. 6-7 jusqu'à 9 essais | `storyNode` : compteur `run.sfail[run.ch]` incrémenté par la défaite en histoire (`levelEnd`, l. 3903). Puis `tyr*=1-Math.min(.25,.08*f)` et, dans `makeCfg`, `cfg.aiGrowth*=1-Math.min(.2,.06*f)` si `run.story` | S | Plus aucun blocage ; Fáfnir en 3 essais au plus |
| **R9** | Keystones : **Ruée** 93 % (base 73 %), **Horde sans fin** 36 % | `PASSIVES` : `ruee` → croissance pendant la trêve ×3 → ×2 (tick l. 3740 `G.time<G.cfg.truce?3:.85` → `?2:.85`). `horde` : `m.maxT*=.85` → `*.93` et débordement `*.25` → `*.4` (l. 3754) | XS | Les deux reviennent entre 65 et 80 % ; le choix de keystone devient ouvert |
| **R10** | Ragnarök vu par 2 runs sur 72 ; Hrafnir tue 5 runs A3 sur 24 ; raid 27/28 et trésor 100 % en acte II | (a) `completeNode` l. 1553 : `(run.lostB\|\|0)<=(run.hallB?1:0)` → `<=(run.hallB?2:1)`. (b) Hrafnir : `bid==='jarl'?4` bannières → `3`. (c) Trésor : objectif `+1100*(act-1)` → `+1400*(act-1)` | S | Ragnarök vu par ~10-15 % des runs ; A3 acte I franchi de 75 % à ~85 % ; trésor ~80 % en acte II |

**Les 5 recommandations prioritaires**, dans l'ordre : (1) R1, un vrai bug qui fait planter des batailles ; (2) R2 et R3, les deux murs de boss de l'acte II, qui causent la moitié des morts de run en A0 ; (3) R4 et R5 ensemble, pour ramener la campagne A0 vers 40-45 % ; (4) R7, l'économie, inerte aujourd'hui ; (5) R8, les blocages durs de l'histoire. R6, R9 et R10 sont des retouches rapides à passer dans le même lot.

**Après application :** relancer `run2.js camp 12` en A0 et en A3, puis `bat.js boss 8`. Cibles : runs A0 40-45 %, A3 20-30 %, boss de chaque acte entre 45 et 65 %, aucune bataille au-delà de 400 s hors Jörmungandr.

## 4. Relancer

```bash
cd scratchpad/bilan2/sim
node run2.js $PWD/game.html camp 12 c0r_a.json 1.25 0 rand     # camp | story | valh ; Ascension ; rand | safe
node bat.js  $PWD/game.html 0 1 boss.json boss 6 1.25           # suites : core | boss | var | asc | titan | np
node ks.js   $PWD/game.html 12 base,ruee,horde                  # passifs, acte II
node ks2.js  $PWD/game.html 16 base,ruee,horde 3                # même chose, acte paramétrable
python3 ana.py 'c0*.json'; python3 ana2.py 'c0*.json'           # synthèse, économie, spirale de défaite
```

Fichiers bruts : `c0r_a/b.json`, `c0s.json`, `c3r.json`, `c3r_b.json`, `c3s.json` (campagnes), `story*.json`, `valh.json`, `core.json`, `boss.json`, `ks_a.txt`, `ks_b.txt`, `ks3.txt`.
