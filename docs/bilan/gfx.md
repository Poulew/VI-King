# Bilan graphismes, juice et performance de « Bannières de Givre »

Dossier de travail et captures : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/`
Toutes les captures sont faites à deviceScaleFactor 1, en 1400×800 (préfixe `d_`) ou 390×844 (préfixe `m_`), avec la basse qualité automatique coupée (LQ off, donc HD-2D actif).
Scripts : `s1.js` (parcours des écrans), `s2.js` (juice : construction, victoire), `c_zc.js`, `c_zsp.js`, `c_zfx.js` et `c_tt.js` (combats, sorts, événements, titans), `perf.js` et `zl2_on.js`/`zl2_off.js` (performance), `probe2.js` (diagnostic d'un bug de couleur).

---

## 1. Synthèse

Le jeu a une vraie identité visuelle : un fjord nordique de nuit, de l'or et du bois sombre, du pixel art lisible au zoom, et des effets de sorts très soignés. La couche HD-2D (rayons, grading, vignette, lueurs additives) donne une ambiance chaude.

Les points faibles :
- **un bug de couleur** : des pixels vert fluo apparaissent sur le territoire du joueur ;
- **la cohérence d'échelle des textures** : les montagnes et roches en mosaïque floue jurent avec les sprites nets ;
- **la lisibilité dézoomée** : le territoire est noyé dans le décor, la carte prend peu de place, et l'hiver délave tout ;
- **un juice inégal** : spectaculaire sur les sorts et les titans, mince sur l'action de base (capturer des cases) et sur la victoire ;
- **un post-traitement HD-2D coûteux** : la profondeur de champ relit tout le canvas à chaque frame, et il y a un « tout ou rien » quand la basse qualité se déclenche.

---

## 2. Forces

1. **Direction artistique forte et cohérente sur l'interface.** Le menu en diorama (fjord de nuit, aurore, montagnes enneigées, bannière rouge) est mémorable. Les cadres biseautés bois et or, les médaillons octogonaux de la carte d'acte et la typographie gothique du titre forment un tout cohérent.
   - `d_01_menu.png`, `d_03_actmap.png`
2. **Sprites pixel art de qualité au zoom.** Les sapins et feuillus en 2 à 3 tons, les plateaux de bâtiments (socle sombre et bâtiment), les pierres levées, les tanières et les chariots de commerce ont une palette cohérente et des contours propres.
   - `d_08_mid_z2.5.png`, `c_zc.png`
3. **Titans réussis.** Fáfnir (dragon rouge), le géant de givre et l'hydre sont de vrais sprites lisibles, avec leur nom et une barre de vie.
   - `sh_tt.png`, `c_tt_dragon.png`, `c_tt_giant.png`, `c_tt_hydra.png`
4. **Sorts très « Octopath ».**
   - Cercle runique aplati au sol, colonne de lumière additive, flammes, jets d'eau et éclats de glace en pixels (`drawSpx`, ligne ~4219).
   - Le météore et le Ragnarök sont les moments les plus spectaculaires du jeu.
   - `sh_sp1.png`, `sh_sp2.png`, `c_sp_meteor.png`
5. **Événements de carte bien mis en scène.** Chaque événement a un titre centré et une phrase d'explication : faille de séisme, tornade, typhon en spirale, cercles d'impact des météorites, éclairs de la Colère de Thor.
   - `sh_fx.png`, `c_fx_quake.png`, `c_fx_typhoon.png`
6. **Grammaire de juice déjà en place.**
   - `shake()` (30 appels), `flashScr()` (17), `burst()` (41), `ring()`, `hdLight()`, plus 20 textes flottants (`G.fx.push({txt})`) : « ⚔ 2424 », « Offensive épuisée », « ANÉANTI », « −N ».
   - Les fronts produisent des étincelles, des volées de flèches et des coups d'épée lumineux (`fightFx`, ligne ~4459).
   - La défaite passe le canvas en niveaux de gris (`canvas.lost`) et étouffe la musique avec un passe-bas à 180 Hz : c'est élégant.
7. **Son entièrement procédural et musique dynamique** (lignes 899-990).
   - 25 SFX synthétisés en WebAudio, avec une légère variation de hauteur (`SFXDET`). Les pièces montent d'un demi-ton quand elles s'enchaînent (`SND.cs`), une bonne idée de juice.
   - La musique est un bourdon et des cordes pincées en pentatonique mineure, avec une **jauge de tension** `SND.ten`. Celle-ci tient compte des attaques entrantes, du boss, du titan, des portails et des pertes rapides de terres (`musLoss`). Elle ouvre le filtre et ajoute des tambours graves par paliers (0,25, 0,55, 0,75 et 0,85).
   - C'est une vraie musique adaptative, rare dans un jeu en un seul fichier.
8. **Mode nuit polaire lisible.** Le brouillard sombre hors de la vision garde les noms et les capitales visibles.
   - `d_11_night_z1.png`

---

## 3. Faiblesses (avec captures)

### 3.1 BUG : pixels vert fluo sur le territoire du joueur (impact fort, correctif d'une ligne)
- **Symptôme.** Des taches vert néon (RGB ≈ 30,247,145) apparaissent sur les roches et les zones claires possédées par le joueur. Elles sont visibles à tous les zooms et sur mobile, et ressemblent à un effet voulu alors que c'est un artefact.
  - `crop_neon.png` (agrandi), `c_zc.png`, `d_07_mid_z1.png`, `d_10_winter_z3.png`, `m_07_mid_z1.png`, `probe.png`
- **Diagnostic.**
  - `probe2.js` montre que 100 % des pixels fautifs sont des cases `owner=0`, `terrain=3` (roche claire, TR≈130).
  - Dans `paintPixels()`, la teinte de nation vaut `m=.55+.6*l` : elle dépasse 1 sur les texels clairs, donc `r = r*(1-k) + col*m*k` dépasse 255 pour l'or du joueur.
  - La ligne **3964** écrit `px[q]=(255<<24)|((b|0)<<16)|((g|0)<<8)|(r|0)` **sans `clamp`**. Le rouge déborde alors dans l'octet du vert (r≈259 donne r≈3 et g+1), ce qui produit le vert fluo.
  - Les autres chemins (lignes 3943, 4014 et 4038) utilisent déjà `clamp(…,0,255)`.
- **Correctif.** Remplacer par `clamp(b|0,0,255)<<16 | clamp(g|0,0,255)<<8 | clamp(r|0,0,255)`, ou borner `m` à 1.

### 3.2 Échelle de texture incohérente : montagnes et roches en mosaïque
- **Constat.**
  - Au zoom 2,5 et 5, les massifs sont des carrés gris, blancs et noirs de la taille d'une case, au bruit aléatoire et sans volume. Juste à côté, les arbres et les rochers sont des sprites nets de 16 px.
  - On a deux résolutions de pixel à l'écran : c'est la principale rupture de la DA « pixel art ».
  - `crop_mtn_z5.png`, `d_08_mid_z5.png`, `d_08_mid_z2.5.png`
- C'est très probablement ce que l'utilisateur reproche aux « nouvelles montagnes ».
- La carte d'acte a le même défaut : un fond en mosaïque de gros carrés flous (`d_03_actmap.png`).

### 3.3 Lisibilité dézoomée
- **La carte occupe peu d'écran au zoom 1.** Sur 1400×800, elle tient dans environ 870×550 px (≈43 % de l'écran). Le reste est du ciel étoilé et le HUD.
  - `d_07_mid_z1.png`
  - Sur mobile, la carte n'a qu'environ 360 px de haut sur 844 : le HUD du haut, la barre d'actions et l'alliance en prennent plus de la moitié.
  - `m_07_mid_z1.png`, `sh_mob.png`
- **Le territoire se noie dans le décor.**
  - Le teint de nation est appliqué à 60-62 % sur une texture déjà chargée (forêts, roches), avec les arbres dessinés par-dessus. Les nations ennemies sont désaturées (rose sale, bleu-gris), ce qui brouille les frontières.
  - Seul l'or du joueur ressort. La frontière est fine (1 à 2 px) au zoom 1.
  - `d_07_mid_z1.png`, `d_09_winter_z1.png`
- **Les attaques en cours sont peu visibles au zoom 1.** Elles se résument à une pastille « ⚔ 2424 » et à quelques étincelles, sans flèche de direction ni front marqué. On distingue mal qui attaque qui.
- **Les troupes au zoom 5 sont minuscules** : de petits personnages jaunes de 8 à 10 px, quasi invisibles sur le territoire jaune (`d_08_mid_z5.png`).
- **L'hiver délave toute la carte.**
  - Le blanc-bleu et le grading soft-light froid réduisent le contraste. L'or du joueur devient beige et les rivaux pâlissent.
  - `d_06_early_z1.png`, `c_sp_meteor.png`, `sh_sp1.png` (en haut à droite)
- **Au zoom 5, le territoire du joueur est un aplat jaune saturé** qui cache la texture de l'herbe. Ça fait « remplissage de logiciel de dessin » à côté du décor fin.
  - `d_08_mid_z5.png`

### 3.4 Hiérarchie visuelle et HUD
- **Le HUD est lourd.** Sept panneaux encadrés d'or (armée, or, ressources, objectif, classement, contrôles et barre de constructions de 12 boutons) ont tous le même poids visuel. Rien ne guide l'œil vers l'objectif ou la menace du moment.
- **Le journal empilé à gauche** (« Chantier : Ville (9 s) », « Votre comptoir a tracé une route… ») couvre la carte au zoom.
  - `d_08_mid_z2.5.png` : ces lignes passent même *sous* le flou de profondeur, d'où un texte fantôme illisible.
- **Les propositions d'alliance** se posent au centre-bas, sur la carte.
  - `d_08_mid_z5.png`, `m_07_mid_z1.png`
- **Le flou de profondeur (DOF) tombe sous le HUD.** Il couvre les 20 % hauts et bas de l'écran, c'est-à-dire exactement là où sont les barres. On paie son coût (voir §4) pour un effet presque invisible.

### 3.5 Juice : forte sur les pouvoirs, faible sur la boucle de base
- **Capture de cases** (l'action la plus fréquente) :
  - un `burst` de 2 particules sur 2,5 % des cases seulement (ligne 2415) ;
  - un `capTint` doré de 0,9 s ;
  - un `sfx('conq')`, simple bruit filtré de 0,06 s à très faible volume (0,03-0,12).
  - Pas de « pop » de cases, pas de crescendo de son quand une grosse vague avance, pas de compteur qui grimpe.
- **Construction** : un chantier apparaît, puis un texte flottant à la fin. Pas de « squash & stretch », de poussière ni de rebond du sprite à la pose.
  - `j_build_0.png`, `j_build_1.png`
  - Il n'y a que 2 appels à `sfx('build')`.
- **Victoire** :
  - un flash, 4 anneaux et 5 `burst`, une bannière « VICTOIRE ! » en petit au-dessus de la carte, sous le HUD ;
  - puis la fenêtre de récompense arrive vite (`setTimeout 2300`).
  - Pas de ralenti, pas de zoom sur la capitale, pas de titre plein écran, pas de fanfare au-delà de l'arpège `win`.
  - `j_win_0.png`, `j_win_1.png`
- **Pas de coup critique ni d'impact spécial** côté joueur. Les « critiques » se limitent à « ANÉANTI » quand une nation meurt. Pas de hit-stop (aucun gel bref), alors que les gros chocs (titan frappé, capitale prise) s'y prêtent.
- **Pas de retour haptique** : aucun `navigator.vibrate`, alors que le jeu cible aussi le mobile.
- **Son** :
  - Tout est synthétique (oscillateurs et bruit), donc pas d'échantillon : pas de choc d'acier crédible, pas de cri, pas de chœur. `clang` et `attack` sonnent « 8-bit » alors que l'image vise le HD-2D.
  - `horn` est utilisé 19 fois pour des situations très différentes : il perd son sens.
  - Il n'y a qu'un motif musical, sans thème par acte, par boss ou pour le menu.

### 3.6 Titans et sorts : petits défauts
- Le nom du titan (« Fáfnir », « Le géant ») est écrit en petit, au-dessus d'une barre fine. Il mériterait une barre de boss en haut d'écran.
  - `c_tt_dragon.png`
- Au zoom 1, les sorts restent petits (rayon minimal de 26 px). Le cercle runique est bien vu, mais la colonne de lumière disparaît sous le HUD du haut.
  - `sh_sp1.png`

---

## 4. Performance

**Conditions de mesure.**
- Chromium headless avec rendu canvas logiciel : les millisecondes absolues sont 3 à 6 fois pires que sur un vrai GPU. Seuls les **rapports** comptent.
- Viewport 1600×900, DPR 1, partie après 900 ticks (environ 4 nations, des routes et des bâtiments).
- « fx » ajoute 40 combats par frame, des sorts aléatoires et du tremblement d'écran.
- Données : `perf_1.json`, `zl2_on.txt`, `zl2_off.txt`.

| HD-2D | effets | zoom | intervalle de frame médian | p90 |
|---|---|---|---|---|
| on  | non | 1   | ~180 ms* | 360 |
| on  | non | 2,5 | 181 | 291 |
| on  | non | 5   | 115 | 235 |
| on  | oui | 1   | 75 | 117 |
| on  | oui | 2,5 | 77 | 122 |
| on  | oui | 5   | 93 | 112 |
| off | non | 1   | 31 | 44 |
| off | non | 2,5 | 33 | 53 |
| off | non | 5   | 30 | 50 |
| off | oui | 1   | 24 | 35 |
| off | oui | 2,5 | 24 | 30 |
| off | oui | 5   | 23 | 34 |

\* Les premières mesures incluent la construction initiale de la carte détaillée (DTL) et sont bruitées.

**Profil CPU au zoom 5,6 (zl2)** :

| Mode | HD-2D on | HD-2D off |
|---|---|---|
| zoom | 150 ms | 80 ms |
| déplacement | 166 ms | 65 ms |
| statique | 165 ms | 67 ms |

**Le HD-2D coûte donc environ ×2,5 à ×3.**

Points chauds avec le HD-2D actif :
1. **`hdPost` → `drawImage`** (ligne 4184) : de 5 000 à 7 100 ms d'échantillons sur environ 80 frames. C'est le premier poste, et de très loin.
   - Il s'agit de la profondeur de champ : à chaque frame, elle réduit **tout le canvas** dans un buffer au 1/6, puis le réétire deux fois.
   - Relire le canvas qu'on est en train de dessiner force une copie et une synchronisation du GPU.
   - S'ajoutent deux remplissages plein écran (soft-light, vignette radiale) et 4 rayons en gradient recréés à chaque frame.
2. **`paintPixels`** (ligne 3947) : boucle par pixel en JS sur la carte sur-échantillonnée (SUB), de 1,3 à 2,2 s d'échantillons. Elle pèse dans les deux modes.
3. **`vnz`, `dtlBaseRow`, `dtlPaint`** : construction de la carte détaillée au zoom. Le coût apparaît en pics pendant le zoom et le déplacement (max 430-680 ms).

**Basse qualité automatique** (`lqFrame`, ligne 4492) :
- Si la moyenne dépasse 24 ms pendant 3 s cumulées, `LQ.auto=true` est fixé **définitivement** pour la session. Le HD-2D est alors coupé en entier : rayons, lueurs, sorts HD et cercles runiques.
- C'est un **précipice** : un portable moyen qui passe une seconde de trop à 25 ms perd toute la DA HD-2D, y compris les effets de sorts (`spellFx` renvoie tout de suite si `!hd2On()`).
- Il n'y a pas de palier intermédiaire ni de retour quand ça redevient fluide.

---

## 5. Recommandations priorisées

Échelle : impact (I) et effort (E), notés de 1 à 3.

| # | Quoi | Où | I | E |
|---|---|---|---|---|
| 1 | **Corriger le débordement de couleur** (vert fluo) : `clamp` sur les 3 canaux, ou `m=Math.min(1,.55+.6*l)`. | ligne 3964 (`paintPixels`) | 3 | 1 |
| 2 | **DOF moins cher, ou supprimé** : le désactiver (il est caché par le HUD), ou ne recalculer le buffer flou qu'une frame sur 4 et seulement au déplacement ou au zoom. Mettre aussi en cache le gradient soft-light et la vignette dans un canvas de la taille de l'écran (recalculé au `resize`). | `hdPost`, lignes 4184-4196 | 3 | 1 |
| 3 | **Basse qualité progressive et réversible.** Palier 1 : sans DOF. Palier 2 : sans rayons ni poussières. Palier 3 : sans lueurs. Garder `spellFx` (cercles runiques) dans tous les cas. Remonter d'un palier après 10 s sous 14 ms. | `lqFrame` et `lqSync`, ligne 4490 ; `hd2On` | 3 | 2 |
| 4 | **Montagnes et roches à l'échelle des sprites.** Dessiner les massifs en sprites « pic » (2×2 ou 3×3 cases, face éclairée et face d'ombre, calotte de neige), ou au minimum une texture à 4 px par texel, alignée sur la grille des sprites et lissée en tons. Supprimer le bruit noir. Même traitement pour le fond de la carte d'acte. | `mtnBuild`/`mtnTex` (ligne ~3922), DTL | 3 | 2 |
| 5 | **Juice de capture.** Une petite onde (`ring` de 0,6 case) sur 1 case capturée sur 15 en tête de front. Un `conq` audible dont la hauteur monte avec `SND.cn` (crescendo d'une vague qui avance). Un compteur « +N cases » flottant près du curseur toutes les 0,5 s. | `capture()` ligne 2415, `frameBody` ligne 5756, `SFX.conq` | 3 | 1 |
| 6 | **Moment de victoire.** Environ 0,4 s de ralenti (`G.speed=.25`), un zoom fluide vers la capitale du joueur, un titre plein écran (« VICTOIRE ») au-dessus du HUD (le HUD s'efface), des confettis d'or depuis le haut et un accord de cor puis `win`. Porter le délai avant la fenêtre à environ 3,2 s. | `finish()` ligne 3664 | 3 | 2 |
| 7 | **Lisibilité dézoomée.** Au zoom 1 et en dessous, monter le teint des nations ennemies à 0,75 et le saturer. Épaissir la frontière à 2 px avec un liseré sombre. Atténuer la densité d'arbres (dessiner moins de sprites de décor sous le zoom 1,5). Ajouter des **flèches d'attaque** animées entre la capitale de l'attaquant et le front, avec épaisseur proportionnelle aux troupes. | `paintPixels` (k=.62), `drawDeco`, rendu des attaques | 3 | 2 |
| 8 | **Contraste en hiver.** Limiter `wa*.6` à environ 0,4 sur les terres possédées. Garder la teinte de nation au-dessus du voile de neige (appliquer l'hiver *avant* le teint, c'est déjà l'ordre, mais il faut monter k en hiver au lieu de +0,08). Réduire le soft-light froid de `hdPost` quand `win`. | `paintPixels`, `hdPost` | 2 | 1 |
| 9 | **Agrandir la carte au zoom 1** : un « fit » qui remplit la zone entre les panneaux (≈90 % de la largeur utile). Sur mobile, replier la ligne de contrôles (×1/×2/×3, aide…) dans un menu et réduire la barre de constructions à une rangée défilante d'icônes seules. | `applyView`/`resize`, CSS mobile | 2 | 2 |
| 10 | **HUD : hiérarchie.** Garder en évidence l'objectif et l'armée. Fondre ressources et or dans une seule barre fine. Rendre les toasts du journal éphémères (4 s) et plus petits. Déplacer les propositions d'alliance en carte compacte en haut à droite. | CSS `#log`, `#atk`, panneau d'alliance | 2 | 2 |
| 11 | **Hit-stop et haptique.** Un gel de 60 à 90 ms (on saute 1 ou 2 ticks de rendu) quand un titan est frappé, qu'une capitale tombe ou qu'un météore impacte. Ajouter `navigator.vibrate(20/40)` aux mêmes moments sur mobile, avec une option pour le couper. | `titanHit`, `launchMeteor` (ligne ~2748), `kill` | 2 | 1 |
| 12 | **Construction plus juteuse.** Un sprite qui tombe et rebondit (`easeBack` existe déjà, ligne ~2413), une poussière `pxPuff`, un `sfx('build')` à la pose *et* à la fin, et un « ding » distinct à la fin du chantier. | `build()` ligne 2548, `siteTick` ligne ~2567 | 2 | 1 |
| 13 | **Son.** Remplacer `clang`, `attack` et `boom` par 3 ou 4 échantillons courts (OGG de 20 à 40 Ko, en base64 ou en fichier). Réserver `horn` aux événements majeurs et créer des variantes (corbeaux, alliance, chantier). Ajouter un thème du menu et un motif par acte ou par boss (changer de gamme : dorien en acte 2, phrygien pour les boss). | `SFX`, `startMusic` (lignes 940-985) | 2 | 2 |
| 14 | **Barre de boss** en haut d'écran pour les titans et les boss (nom en gothique, barre épaisse, sous-titre). | rendu du titan, `bossbanner` | 2 | 1 |
| 15 | **Troupes visibles au zoom.** Doubler la taille des soldats ou leur ajouter un contour sombre d'1 px et une ombre portée, pour qu'ils ressortent sur l'aplat jaune. Rendre le territoire du joueur semi-transparent au zoom 4 et plus (montrer l'herbe). | DTL au zoom, teint `GOLDPL` | 1 | 1 |
| 16 | **Optimiser `paintPixels`.** Ne repeindre que les blocs sales (comme la DTL le fait déjà avec `dirty`), ou passer la teinte de nation en WebGL ou dans un calque `globalCompositeOperation='color'`. | ligne 3947 | 2 | 3 |

**Ordre conseillé.** D'abord #1, #2 et #5 (moins d'une demi-journée, gain visible immédiat). Ensuite #3, #6, #7 et #4, qui sont les vrais chantiers DA et lisibilité.

---

## 6. Index des captures

**Écrans (bureau)**
- Menu : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_01_menu.png`
- Carte d'acte : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_03_actmap.png`

**Bataille (bureau)**
- Placement : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_04_brief.png`
- Début de bataille (en hiver) : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_06_early_z1.png`
- Milieu de bataille, zoom 1 : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_07_mid_z1.png`
- Zoom 2,5 : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_08_mid_z2.5.png`
- Zoom 5 : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_08_mid_z5.png`
- Nuit : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/d_11_night_z1.png`

**Mobile**
- Planche : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/sh_mob.png`
- Captures `m_01` à `m_11`

**Effets**
- Combat : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/c_zc.png`
- Sorts : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/sh_sp1.png`, `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/sh_sp2.png`
- Événements : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/sh_fx.png`
- Titans : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/sh_tt.png`

**Juice**
- Planche : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/sh_juice.png`
- Victoire : `j_win_0.png`, `j_win_1.png`
- Construction : `j_build_0.png`, `j_build_1.png`

**Défauts**
- Bug du vert fluo : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/crop_neon.png`
- Montagnes en mosaïque : `/tmp/claude-0/s/659341364885/scratchpad/bilan/gfx/crop_mtn_z5.png`
