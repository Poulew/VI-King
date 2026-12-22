# Bilan 3 « simulations de parties et équilibrage » : Bannières de Givre

Date : 22 décembre 2026. Les simulations tournent sur une copie figée de `index.html` (md5 `76c95530…`, 6 417 lignes), qui intègre les lots 6 à 11. Aucun fichier du jeu n'a été modifié. Les scripts et les sorties brutes sont dans `scratchpad/bilan3/sim/` (`run3.js`, `iso.js`, `ana3.py`, `anaiso.py`, `surtr_dbg.js`, `ksrate.js`).

## 1. Méthode

| Volet | Volume | Script |
|---|---|---|
| Campagne Ascension 0, nœuds au hasard | **60 runs**, 853 batailles | `run3.js camp … 0 rand mix` |
| Campagne Ascension 3, nœuds au hasard | **24 runs**, 238 batailles | `run3.js camp … 3 rand mix` |
| Saga des Titans | 8 runs, 232 batailles | `run3.js story` |
| Valhalla | **24 runs**, 218 vagues | `run3.js valh` |
| Boss isolés, chacun à son acte | 88 + 48 batailles (8 à 20 par boss) | `iso.js boss`, `iso.js sb` |
| Vassaux et rattrapage (acte II, conquête) | 4 × 45 batailles | `iso.js vr` |
| Keystones (acte II, conquête, 5 passifs + le keystone) | 22 × 12 | `iso.js ks` |
| Passifs suspects (acte II, `lostB=4`) | 10 × 16 | `iso.js pl` |
| Reconquête (rang 6) contre conquête normale (rang 2) | 4 × 16 | `iso.js rq` |
| Course et conquête, version actuelle contre version du bilan 2 | 2 × 2 × 16 | `iso.js ob` |

- **Pilotage.** Identique aux bilans 1 et 2 : le joueur est joué par l'IA du jeu au niveau ×1,25 ; passifs et choix de modale au hasard ; au plus 2 achats par marchand ; frappe du titan au-delà de 50 % des troupes. Le choix par défaut (bouton principal) est pris quand il existe.
- **Nouveautés de `run3.js`.** Par bataille : vassaux (`run.vas`), rattrapage (`run.rally`), instant où le joueur passe 40 % des terres (`t40`), passifs, keystones et collections actives. Par run : argent en fin d'acte, Ragnarök (offert, accepté, bannières perdues), cartes « change une règle » vues et prises, NaN, erreurs de `tick`, garde-fou de temps réel. La reddition est tirée au hasard par run : la moitié des runs vassalise tout, l'autre écrase tout.
- **Bruit.** Intervalle à 95 % : environ ±12 points sur 60 runs, ±16 sur 24, ±20 sur 20 batailles, ±25 sur 12, ±30 sur 8. Les cases sous 20 essais ne donnent qu'une tendance.
- **Biais connus du bot.** Il ne clique pas les cibles de boss (anneaux, tentacules, maelströms) et n'utilise ni les pouvoirs ni la diplomatie active. Il prend **toujours la retraite stratégique** (bouton principal) et **accepte toujours le Ragnarök**. Il ne relance jamais les cartes et n'achète que 2 objets par marchand : l'argent restant est donc surestimé. Le profil (niveau, succès) progresse pendant une série de runs, ce qui débloque des passifs `lv`/`ach` en cours de route, comme au bilan 2.

## 2. Résultats chiffrés

### 2.1 Runs gagnées

| | A0 (60 runs) | A3 (24 runs) | Bilan 2 A0 / A3 | Cible |
|---|---|---|---|---|
| **Runs gagnées** | **23/60 = 38 % (±12)** | **5/24 = 21 % (±16)** | 61 % / 33 % | A0 : 40-45 % |
| dont Ragnarök vaincu | 11 | 0 | 1 | |
| Acte I franchi | 97 % (58/60) | 79 % (19/24) | 100 % / 75 % | |
| Acte II franchi (runs entrées) | 72 % (42/58) | 37 % (7/19) | 83 % / 52 % | |
| Acte III franchi | 55 % (23/42) | 71 % (5/7) | 75 % / 86 % | |
| Batailles par run | 14,2 | 9,9 | 13,5 / 10,6 | |
| Bannières perdues par run | 4,6 | — | — | |

L'A0 est revenue dans la zone visée : 38 % pour une cible de 40 à 45 %, l'écart reste dans le bruit. L'A3 recule de 12 points (21 %). Ce recul tient surtout à l'acte II : seules 37 % des runs A3 qui y entrent le franchissent.

### 2.2 Taux par acte (A0, batailles de campagne)

| Victoires | Acte I | Acte II | Acte III | Acte IV |
|---|---|---|---|---|
| Cible (bilan 1) | 85 % | 65 % | 45 % | — |
| Combats, tous | 91 % (128/141) | 65 % (116/179) | 40 % (52/130) | 75 % (15/20) |
| Combats **hors reconquête** | 92 % (119/129) | 74 % (99/133) | 48 % (49/103) | — |
| **Reconquêtes** (retraite stratégique) | 75 % (9/12) | **37 % (17/46)** | **11 % (3/27)** | — |
| Élites | 80 % (32/40) | **36 % (16/44)** | 53 % (16/30) | — |
| Boss (essais) | 82 % (58/71) | 43 % (42/98) | 42 % (23/55) | 92 % (11/12) |
| Raids | 18/18 | 7/7 | 7/7 | 1/1 |

- Les combats ordinaires restent un peu au-dessus de la cible aux actes I et II (+7 et +9 points). L'acte III est dans la cible.
- **Les élites de l'acte II font mur (36 %).** C'est moins que les élites de l'acte III (53 %). La course y est à 1/9 et l'escorte à 0/4. Avec la règle « au moins 2 élites par carte » du lot 11, le bot en affronte 0,73 par run à l'acte II.
- **La reconquête est un piège** : voir § 3, problème P1.

Objectifs (A0, combats et élites, victoires / essais) :

| Objectif | Acte I | Acte II | Acte III |
|---|---|---|---|
| Conquête (reconquêtes comprises) | 76 % (42) | 38 % (66) | **20 % (44)** |
| Course | 97 % (39) | **33 % (18)** | 43 % (21) |
| Régicide | 70 % | 29 % (17) | 17 % (18) |
| Survie | 94 % | 56 % | 29 % |
| Escorte | 69 % | 55 % | 50 % |
| Tertre, tertre errant | 100 %, 82 % | 83 %, 79 % | 56 %, 67 % |
| Trésor | 100 % | 92 % | 79 % |
| Titan | 100 % | 100 % | 83 % |

**Régression de la course.** En isolé (acte II, n = 16), la course est gagnée **10 fois sur 16 avec la version actuelle, contre 16 sur 16 avec la copie du bilan 2**, sur le même protocole. Sur la conquête, les deux versions sont identiques (11/16). Le code de l'objectif n'a pas changé (`cGoal`, l. 1822 ; `case'course'`, l. 4035). Les rivaux atteignent 40 % dès 46 à 120 s. Deux causes sont possibles :
- les personnalités de clan (`setPers`, l. 3446, `CPERS`), qui s'appliquent 7 fois sur 10 ;
- la baisse de plusieurs passifs de croissance (`hege`, `norne`, `solit`).

Modificateurs (A0) : Maudit 31 % (13), Horde 45 %, Festin 46 %, Hiver 61 % (72), Peste 64 % (11), Marée 75 %. **Peste n'est plus le pire modificateur** : il était à 32 % au bilan 2. C'est désormais Maudit, avec seulement 13 essais.

### 2.3 Boss

| Boss | Campagne A0 (essais) | A0 : runs qui finissent par le battre | Campagne A3 | Isolé | Durée d'une victoire | Cible |
|---|---|---|---|---|---|---|
| Fenrir (I) | 21/23 | 21/21 | 8/10 | 7/8 | 149 s | |
| Hrafnir (I) | 15/26 (58 %) | 15/17 | **5/12** | 7/8 | 172 s | |
| Sigrún (I) | 22/22 | 22/22 | 6/8 | 8/8 | 149 s | |
| **Loki (II)** | **11/33 (33 %)** | 11/16 | 2/8 | 3/8 | 116 s | **45-55 % : manqué** |
| **Rán (II)** | 17/33 (52 %) | 17/21 | 3/7 | 5/8 | **250 s** | 45-55 % : atteint |
| **Kraken (II)** | **7/20 (35 %)** | 7/12 | 0/1 | 2/8 | 130 s | (était 5/7) |
| Ymir (II) | 7/12 | — | 2/6 | 3/8 | 129 s | |
| **Hel (III)** | 9/16 (56 %) | 9/11 | 1/3 | 8/20 (40 %) | 146 s | < 85 % : atteint |
| **Níðhögg (III)** | 8/12 (67 %) | 8/10 | 1/1 | 8/20 (40 %) | 125 s | < 85 % : atteint |
| **Surtr (III)** | **0/10 (0 %)** | **0/5** | 1/2 | 7/20 (35 %) | — | **mur** |
| Ymir (III) | 6/17 (35 %) | 12/19 (II+III) | 2/3 | 2/8 | 98 s | |
| **Jörmungandr (IV)** | **11/12 (92 %)** | 11/11 | — | 2/12 | 79 s | trop facile pour qui y arrive |

- **Loki** : 33 % en campagne, 3/8 en isolé. Il reste sous la cible malgré le réglage. Les défaites sont rapides (113 s).
- **Rán** est dans la cible, mais elle reste la reine des batailles longues : **17 des 23 batailles de plus de 300 s** sont contre elle, dont une qui atteint le temps maximum (900 s).
- **Hel et Níðhögg** ne sont plus des formalités : 56 % et 67 % en campagne, 40 % en isolé.
- **Surtr est le nouveau mur de l'acte III** : 0 victoire sur 10 en A0, 5 runs sur 5 mortes contre lui. En isolé, il passe à 35 %. Les défaites tombent à **64-109 s** : le clan est anéanti 20 à 60 s après la fin de la trêve.
  - La chronologie (`surtr_dbg.js`, 6 batailles) montre ce qui se passe : le bot gonfle pendant la trêve (8 000 à 10 000 cases), puis perd 90 % de ses terres entre 60 et 100 s.
  - Le premier météore tombe à 70 s, mais la chute vient de l'assaut général sur la carte « continent », qui n'a aucune barrière d'eau. Les météores de la phase 2 (Ragnarök) achèvent le joueur.
  - Les runs qui atteignent Surtr en A0 sont faibles : 3 à 10 passifs, rattrapage actif.
- **Jörmungandr** : 92 % en campagne, mais 2/12 en isolé avec 9 passifs. Seules les runs très fortes arrivent jusqu'à lui, et l'acte IV devient un tour d'honneur (82 % de victoires sur ses 33 batailles).

### 2.4 Spirale de défaite, rattrapage et reddition

| Victoires au combat suivant (A0, combats et élites) | Après une défaite | Après une victoire |
|---|---|---|
| Acte II, tous combats | 50 % (40/80) | 64 % (92/143) |
| Acte III, tous combats | 34 % (24/70) | 49 % (44/90) |
| **Acte II, combats hors reconquête** | **85 % (22/26)** | 72 % (77/107) |
| **Acte III, combats hors reconquête** | 43 % (13/30) | 49 % (36/73) |
| Bilan 2, acte II / acte III (combats) | 44 % / 26 % | 84 % / 54 % |

**Le rattrapage du lot 10 fonctionne.** Hors reconquête, la spirale a disparu à l'acte II et n'est plus que de −6 points à l'acte III. L'écart qui reste dans les chiffres bruts vient entièrement de la reconquête (P1).

| Effet isolé (acte II, conquête, n = 45 chacun, ±14) | Victoires | Terres moyennes en fin de bataille |
|---|---|---|
| Base | 62 % | 47 % |
| 1 vassal (+5 % de troupes) | 73 % | 55 % |
| 3 vassaux (+15 %) | 71 % | 53 % |
| Rattrapage (+15 % de troupes, +100 or, rivaux −5 %) | 73 % | 55 % |

- **Le rattrapage vaut environ +11 points.** C'est l'effet voulu.
- **Les vassaux donnent environ +10 points, mais 3 vassaux ne font pas mieux qu'un seul.** Le bonus ne touche que les troupes de départ (`beginBattle`, l. 2633), qui pèsent peu une fois la croissance lancée. La montée « jusqu'à +15 % » n'a donc pas de valeur perçue.
- **Choix de reddition, sur la run entière** : vassaliser tout 15/43 (35 %), écraser tout 13/41 (32 %), A0 et A3 réunies. L'écart n'est pas significatif.
  - La vassalisation rapporte 49 d'argent par run (A0), soit 6 par vassal.
  - Elle déclenche aussi l'événement « Le présent des alliés » dans 38 runs sur 60.
  - Écraser déclenche « Le prix du sang » (23 fois).
  - Le modal « Les clans se rendent » s'ouvre 6,9 fois par run.

### 2.5 Ragnarök (acte IV)

| | Bilan 2 | Bilan 3 (A0, 60 runs) |
|---|---|---|
| Runs qui l'éveillent | 2 / 72 | **11 / 60 (18 %)**, soit 48 % des runs gagnées |
| Bannières perdues des runs qui finissent l'acte III | — | 0 : 2 · 1 : 3 · 2 : 4 · 3 : 6 · 4-7 : 8 |
| Batailles de l'acte IV | — | 27/33 (82 %) ; Jörmungandr 11/12 |
| A3 | — | 0 / 24 |

L'ouverture à 2 bannières perdues a atteint son but : le Ragnarök est maintenant vu par près de la moitié des runs gagnées. Mais il est trop facile pour les runs qui y arrivent (voir P7).

### 2.6 Argent (cible : moins de 30 en fin d'acte)

| A0 | Fin de l'acte I | Fin de l'acte II | Fin de l'acte III |
|---|---|---|---|
| Argent après la victoire sur le boss (moyenne / médiane) | 81 / 75 | **225 / 211** | **381 / 353** |
| Part des runs sous 30 | 17 % | **0 %** | **0 %** |
| A3, moyenne | 62 | 189 | 341 |

- **Gagné par run (A0) : 429 d'argent.** Les sources : combats 178, boss 153, redditions 49, élites 37, événements 12.
- **Dépensé : 83, soit 19 %.** Les postes : marchand 57, « Oublier un passif » 17, « Prix du sang » 6.
- **Restant en fin de run : 345**, et 515 pour les runs gagnées.

**La cible n'est pas atteinte, même en tenant compte du bot.** Un joueur qui achète à chaque marchand une relique (150), deux bannières (35 + 60) et deux relances (10 + 15) dépense environ 270 par visite. Or il n'y a que 0,72 / 0,78 / 0,42 marchand par acte (1,9 par run) : il resterait encore environ 150 d'argent à la fin de l'acte III. L'argent est sorti de la « pénurie » du bilan 2 pour devenir une **rente**.

Gloire (A0) : 869 gagnées par run, 134 dépensées, 736 restantes. Elle est désormais en partie convertie en éclats (`ecGain`, +1 éclat par tranche de 50 de gloire, 12 au plus).

### 2.7 Collections (cible : 20 à 50 %)

| Collection active en fin de run | A0, toutes runs (60) | A0, runs ayant atteint l'acte III (42) | A3 (24) |
|---|---|---|---|
| **Au moins une** | **52 %** (31) | — | 21 % |
| Trésor des rois (`or`, 3) | 15 % | 12 % | 0 % |
| Lames affûtées (`assaut`, 4) | 15 % | 19 % | 8 % |
| Peuple fécond (`croiss`, 4) | 8 % | 12 % | 4 % |
| Murailles vivantes (`defense`, 4) | 8 % | 10 % | 0 % |
| Seigneurs des vagues (`mer`, 3), Paix des jarls (`diplo`, 3), Maîtres bâtisseurs (`batir`, 3) | 7 % chacune | 10 % | 0-8 % |
| **Grands veneurs (`chasse`, 3)** | **5 %** | 7 % | 0 % |

- Avec des choix de cartes au hasard, une run A0 sur deux active au moins une collection, en moyenne 0,72 collection par run. C'est dans la cible, en haut de la fourchette.
- Prise une par une, **aucune collection n'atteint 20 %** : elles sont toutes entre 5 et 15 %. C'est l'effet voulu du lot 8 (« collections exigeantes »). Un joueur qui vise un thème devrait se situer entre 30 et 50 %.
- La chasse est la plus rare.
- **Incohérence de code.** `SETS.chasse.need:2` (l. 1343) n'a aucun effet, car `SET_NEED.chasse=3` (l. 1350) a la priorité dans `setNeed`.

### 2.8 De 40 % des terres à la victoire

Sur 387 batailles gagnées en A0 où le joueur a passé 40 % des terres : **médiane 34 s, moyenne 46 s, 24 % au-delà de 60 s.**

| Type | n | Moyenne | Maximum | Remarque |
|---|---|---|---|---|
| Trésor, titan | 20, 15 | 14 s, 16 s | 84 s | Dénouement immédiat |
| Tertre, raid | 39, 25 | 28 s, 24 s | 131 s | |
| Conquête | 67 | 38 s | 109 s | Bon (la fuite à 75 % fonctionne) |
| Régicide | 17 | 51 s | **236 s** | Chasse au seigneur parfois longue |
| Escorte | 30 | 90 s | 120 s | Limitée par le minuteur du convoi, pas un problème |
| Boss Sigrún, Fenrir, Hrafnir | 15-22 | 52-58 s | 153 s | |
| Boss Hel | 9 | 65 s | 101 s | En isolé : 169 s |
| **Boss Rán** | 12 | **155 s** | **379 s** | Seule vraie « traîne » |

### 2.9 Passifs

**Campagne A0** : victoire par bataille quand le passif est possédé, comparée au taux attendu pour l'acte et le type de bataille (n ≥ 25). Ces chiffres ont un biais de survie : à lire avec l'isolé.

| Passif | n | Écart campagne | Isolé, acte II (base 75 %, n = 16) | Verdict |
|---|---|---|---|---|
| **Sacrifice à Odin** (`sacrif`, keystone) | 72 | **+29** | **16/16** (`lostB=4`) ; 10/12 avec `lostB=1` | **Aberrant** : 4,6 bannières perdues par run, soit +69 % de croissance et de défense |
| Maisons longues (`ecole`, rare) | 46 | +35 | 15/16 | Fort mais cohérent (2 communs valent +40 %) ; à surveiller |
| Sève d'Yggdrasil (`yggd`, légendaire) | 29 | +33 | 14/16 | Normal pour un légendaire |
| Alliance des nains (`nains`) | 29 | +23 | 8/16 | Biais de survie (déblocage `lv:2`) |
| Terres ancestrales, Nomade, Guerre éclair, Ruée | 44-69 | +14 à +20 | 10/16 ; Ruée 7/12 (+8) | **Ruée n'est plus dominante** |
| **Horde sans fin** (`horde`, keystone) | 48 | **−21** | **5/16 (31 %)** ; ks : 5/12 | **Toujours pénalisant** (−30 à −44 points) |
| Avarice de Fáfnir (`fafnir`) | 31 | −29 | 9/16 | Faible (−10 % de croissance) |
| Bûcherons du Nord (`buche`) | 29 | −29 | 10/16 | Neutre en isolé : biais de campagne |
| Or maudit d'Andvari (`avare`) | 48 | −19 | 11/16 | Faible pour le bot (haine ×1,5) |

**Keystones en isolé** (acte II, n = 12, base 6/12, ±28 points) : tout tient dans le bruit, sauf **Sacrifice à Odin (10/12)** et, en cumul avec l'autre protocole, **Horde sans fin (10/28 contre 18/28 pour la base)**. Les autres se répartissent ainsi :
- Prophétie des völvas : 4/12 ;
- Cor de la riposte, Vengeance, Skaldes, Maîtres des flots : 5/12 ;
- Or de sang, Tribut des alliés, Tout ou rien, Muraille, Décapitation : 8/12.

### 2.10 Keystones : fréquence

| A0 | Valeur |
|---|---|
| Offres de passifs avec au moins une carte « change une règle » | **66 %** (443/668) ; A3 : 66 % |
| Même chose **sans `ksInject`** (tirage naturel, `ksrate.js`) | combat 44 %, élite 80 %, boss 84 %, trésor 72 % |
| Keystones pris par run (choix au hasard) | 2,48 ; A3 : 1,79 |
| Nombre de keystones | 21 sur 98 passifs (21 %) |

Vus en offre, par run :

| Keystone | Par run |
|---|---|
| Cor de la riposte | 0,72 |
| Rage du cadet | 0,60 |
| Muraille | 0,60 |
| Skaldes | 0,57 |
| Guerre éclair | 0,55 |
| Ruée | 0,53 |
| Tribut | 0,53 |
| Horde | 0,50 |
| Décapitation | 0,48 |
| Prophétie | 0,47 |
| Économie de raid | 0,47 |
| Sacrifice à Odin | 0,45 |
| Serment des hameaux | 0,45 |
| Maîtres des flots | 0,45 |
| Tout ou rien | 0,43 |
| Raid éclair | 0,43 |
| Bâtisseurs | 0,42 |
| Jarl unique | 0,40 |
| Thing des jarls | 0,38 |
| Vengeance | 0,38 |
| Or de sang | 0,33 |

La répartition est homogène. **L'injection est en grande partie redondante** : sans elle, les keystones sont déjà dans 44 à 84 % des offres. Avec elle, elles apparaissent sur deux écrans de récompense sur trois, et « change une règle » n'est plus une exception.

### 2.11 Histoire et Valhalla

**Saga des Titans (8 runs) : 6 achevées, 2 bloquées** après 13 défaites d'affilée. Le blocage tombe sur le chapitre 10 « Les rois serviles » (index 9) et sur le chapitre 11 « Fáfnir » (index 10). Même les runs achevées y passent jusqu'à 10 essais (chapitres 9 et 10). L'aide `run.sfail` du lot 6 existe (l. 2371) mais plafonne trop bas : −20 % de croissance et −15 % de maximum. Le résultat est le même qu'au bilan 2 (2 sur 8 bloquées).

**Valhalla (24 runs).**
- Vagues atteintes : 5, 5, 5, 5, 6, 7, 8, 8, 8, 9 × 7, 10, 11 × 4, 12, 14, 16. La **médiane est de 9**, contre 12 au bilan 2 (10 runs) et une cible de 10 à 12.
- Boss : vague 8 battu 15/19, vague 16 0/1.
- Objectif le plus meurtrier : **régicide 6/15 (40 %)**, 5 morts de run.
- Plus aucun plantage de `placeLairs` : 3 runs passent la vague 13, aucune `pageerror`.

### 2.12 Robustesse

- **Aucune erreur JS** (`pageerror`) sur 84 campagnes, 8 histoires, 24 Valhalla et 804 batailles isolées, soit environ 2 600 batailles.
- **Aucun NaN** dans les troupes, l'or, la gloire, l'argent ou les bannières (contrôle toutes les 300 itérations de `tick` et à chaque pas).
- **Aucune boucle sans fin** : aucun garde-fou de temps réel déclenché ; la run la plus longue prend 101 s réelles.
- Temps maximum de bataille (900 s) atteint **1 fois** (Rán). Une bataille contre le Kraken dure 865 s. 23 batailles sur 1 091 dépassent 300 s, dont 17 contre Rán.
- Aucun boss « qui ne tombe pas » : toutes les défaites ont une cause (anéantissement, course perdue, temps).

## 3. Problèmes classés par gravité

| # | Gravité | Problème | Mesure |
|---|---|---|---|
| **P1** | **Haute** | **La retraite stratégique est un piège.** La reconquête est une conquête au rang du boss (`r:node.r`, soit 6, l. 4133). Elle a la difficulté d'une élite, sans la remise `aiMax*.9` des élites. C'est le bouton principal après une défaite contre un boss. | Reconquêtes : 37 % (II), **11 % (III)**. **16 des 37 morts de run A0** et 8 des 19 en A3 surviennent sur une reconquête. 0,93 bannière perdue par run A0 |
| **P2** | **Haute** | **Surtr fait mur** à l'acte III | 0/10 en campagne A0, 5 runs sur 5 mortes ; 35 % en isolé ; anéantissement en 64-109 s |
| **P3** | Moyenne | **Argent : rente, pas décision** | 81 / 225 / 381 d'argent en fin d'acte (cible < 30) ; 19 % dépensés ; 345 restants en fin de run |
| **P4** | Moyenne | **Loki (33 %) et Kraken (35 %) sous la cible** ; élites d'acte II à 36 % ; course d'acte II en régression (10/16 contre 16/16, version du bilan 2) | Acte II A3 franchi par 37 % des runs seulement |
| **P5** | Moyenne | **Keystones omniprésentes** | 66 % des offres ; l'injection n'ajoute que 10 à 20 points à un tirage naturel déjà à 44-84 % |
| **P6** | Moyenne | **Sacrifice à Odin dominant, Horde sans fin pénalisante** | Sacrifice : +29 en campagne, 16/16 en isolé. Horde : −21 en campagne, 31 % contre 75 % en isolé |
| **P7** | Basse | Ragnarök trop facile pour qui y arrive | Acte IV 82 %, Jörmungandr 11/12 |
| **P8** | Basse | Rán reste longue | Victoire en 250 s, 155 s entre 40 % et la victoire, 17 batailles sur 23 au-delà de 300 s |
| **P9** | Basse | Histoire : chapitres 10 et 11 toujours bloquants | 2 runs sur 8 bloquées, jusqu'à 10 essais |
| **P10** | Basse | Vassaux : le bonus ne grimpe pas avec leur nombre | 1 vassal 73 %, 3 vassaux 71 % |
| **P11** | Basse (texte) | Textes périmés sur l'accès au Ragnarök | Voir ci-dessous |
| **P12** | Basse | Valhalla un peu court | Médiane vague 9 (cible 10-12) ; régicide 40 % |

Détail de P11 :
- l. 2242 (`victory`) : « une saga achevée **sans perdre une seule bannière** réveille le Ragnarök », affiché dès que `lostB>0`.
- l. 5781 (Codex) : « après une saga achevée **sans perdre de bannière** ».
- La règle réelle est : 2 bannières perdues au plus (3 avec la bannière brodée), `ragnaOk`.

## 4. Recommandations chiffrées

| # | Problème | Réglage proposé (fonction, constante, valeur) | Effet attendu |
|---|---|---|---|
| **R1** | P1 reconquête | `levelEnd`, l. 4133 : `const rq={type:'combat',obj:pick(['zone','tresor','errant']),r:Math.min(2,node.r),c:node.c,next:[],reconq:1}`. Si l'on tient à la conquête : `makeCfg`, `if(node.reconq){cfg.aiGrowth*=.9;cfg.aiMax*=.88;cfg.nAI=Math.max(3,cfg.nAI-1)}` | Reconquête de 11-37 % à ~65-75 % ; −0,5 bannière par run ; runs A0 de 38 % à ~45 % |
| **R2** | P2 Surtr | `startLevel`, bloc boss (l. 2546) : ajouter `if(bid==='surtr'){lord.m.maxT*=.9;lord.troops*=.85}`. `makeCfg` : `if(boss&&bossId()==='surtr')cfg.nAI=Math.max(5,cfg.nAI-1)` (carte « continent » sans barrière). `bossTick` cas `surtr` : `S.cd` phase 2 22 → 28 | Surtr de 0-35 % à ~40-45 % |
| **R3** | P3 argent | `levelEnd`, l. 4112 : `sv=Math.min(25,4+Math.round(8*Math.log2(1+gold/500)))`. `surrender`, l. 4082 : tribut `6*v` → `4*v`. `ecGain` : `+Math.min(8,Math.floor((r.silver||0)/60))` éclats (l'argent restant nourrit la Grande salle, comme la gloire). `showShop` : relique « 150 » → `120+30*(run.relB|0)`, une par marchand mais sans plafond par run | Argent gagné −30 % ; argent restant converti ; fin d'acte III ~100-150 pour un joueur qui achète |
| **R4** | P4 acte II | `makeCfg`, l. 2369 : `if(boss&&run.act===2&&!run.valh){cfg.aiGrowth*=1.08;cfg.aiMax*=1.08}` → `1.04`. `bossTick` cas `loki` : `S.cd=42` → `50`. `startLevel` l. 2547 : `lord.m.defense=1.05` → `1`. `bossTick` cas `kraken` : `S.cd` phase 1 24 → 28. Élites : `if(elite)cfg.aiMax*=.9` → `*=run.act===2?.85:.9` | Loki et Kraken vers 45 % ; élites d'acte II vers 50 % ; A3 : acte II franchi de 37 % à ~50 % |
| **R5** | P4 course | `checkObjective`, `case'course'` (l. 4036) : `foes.find(n=>n.tiles/G.land>=cg+.05)` (les rivaux doivent atteindre 45 %). Vérifier `setPers` / `CPERS` : une personnalité expansionniste ne devrait pas s'appliquer en course | Course d'acte II de ~33-62 % à ~75 % |
| **R6** | P5 keystones | `ksInject`, l. 2014 : probabilité `w.l>=.3?.5:w.l>=.1?.3:.2` → `.2:.12:.08`, et sortie si la run a déjà 3 keystones : `if(Object.keys(run.passives).filter(k=>PBY[k]&&PBY[k].k).length>=3)return` | Offres avec keystone de 66 % à ~50 % ; 1,5 à 2 keystones par run |
| **R7** | P6 Sacrifice | Passif `sacrif`, l. 1244 : `Math.min(5,lostB)` et `.15` → `Math.min(3,lostB)` et `.12` (+36 % au plus) | Sacrifice de +29 à ~+10 |
| **R8** | P6 Horde | Passif `horde`, l. 1245 : malus `maxT*=.93` → `.97`. Au-delà du maximum (`tick`, l. 3958) : `.4*dt` → `.6*dt`. À valider en jeu réel : le bot peut mal exploiter le dépassement | Horde de −30 points à ~neutre |
| **R9** | P7 Ragnarök | `startLevel`, bloc boss : `if(bid==='jorm'){lord.m.maxT*=1.15;lord.troops*=1.2}`. `makeCfg` : `if(run.act===4&&!run.valh){cfg.aiGrowth*=1.06;cfg.aiMax*=1.06}` | Jörmungandr de 92 % à ~65 % ; acte IV redevient un défi |
| **R10** | P8 Rán | `bossTick` cas `ran` (l. 3535) : reflux dès `G.time>180` (au lieu de 240) ; `B.m.defense*.97` → `*.93` ; plancher `.7` → `.6` | Victoire en ~200 s ; plus de bataille à 900 s |
| **R11** | P9 histoire | `makeCfg`, l. 2371 : `Math.min(.2,.06*f)` → `Math.min(.35,.08*f)` ; `Math.min(.15,.04*f)` → `Math.min(.25,.05*f)` | Plus aucun blocage au-delà de 6 essais |
| **R12** | P10 vassaux | `beginBattle`, l. 2633 : remplacer le bonus de départ par un bonus de croissance pendant 60 s : `P.vasT=G.time+60;P.m.growth*=1+.05*run.vas` (retiré à `vasT`), ou bien `P.m.maxT*=1+.03*run.vas` | Le 3e vassal compte vraiment ; le choix vassaliser / écraser pèse |
| **R13** | P11 textes | `victory`, l. 2242 : condition `(r.lostB||0)>(r.hallB?3:2)`, texte « …achevée en perdant 2 bannières au plus… ». Codex, l. 5781 : même règle | Cohérence avec `ragnaOk` |
| **R14** | Collections | `SET_NEED`, l. 1350 : `chasse:3` → `2` (ou supprimer `need:2` de `SETS.chasse`, l. 1343, qui n'a aucun effet) | Grands veneurs de 5 % à ~12 % |
| **R15** | P12 Valhalla | `makeCfg` : `if(run.valh&&cfg.obj==='regicide')cfg.nAI=Math.max(2,cfg.nAI-1)` en plus de la règle existante, ou retirer le régicide du tirage avant la vague 8 | Médiane de vagues de 9 à ~10-11 |

**Ordre conseillé : R1, R2, R13, R4, puis R3 et R6.** R1 et R2 suffisent à remonter l'A0 de 38 % vers 45 %. Il faudra ensuite revérifier que R4 ne la pousse pas au-delà de 50 %, avec 60 runs A0 (environ 40 minutes sur 2 processus).
