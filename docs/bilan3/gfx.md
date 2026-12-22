# Bilan 3 : graphismes, direction artistique, juice et performance de rendu

Captures, scripts et mesures : `/tmp/claude-0/s/659341364885/scratchpad/bilan3/gfx/`.
- Captures en 1400×860, **deviceScaleFactor 2**, basse qualité forcée à l'arrêt (`LQ.auto=false; LQ.on=false; LQ.hi=-1e9; LQ.lv=0`). Mobile : 390×844, DSF 3, `isMobile`.
- Réductions JPEG à 50 % dans `sm/`, recadrages en pleine résolution dans `crop_*.png`.
- Scripts : `common.js` (ouverture, bataille, zoom), `s1.js` (titre, carte d'acte, 3 styles × début/milieu/fin), `s2.js` (front aux zooms 1/2/4/6, routes, mode construction, hiver, météore, Ragnarök, 3 titans, victoire), `s3.js` (nuit polaire, chronologie de la victoire, modals, 4 boss), `s4.js` (mobile), `perf2.js` (mesures par fonction).
- Mesures : `perf2_desk.json`, `perf2_mob4x.json`, `perf2_mob4x.log`. Elles utilisent `inst.html`, une **copie instrumentée** du jeu (chaque fonction de rendu est enveloppée d'un chronomètre). `index.html` n'a pas été modifié.

Ce bilan juge d'abord les lots 9 et 11, puis classe les problèmes restants.

---

## 1. Les lots 9 et 11 ont-ils atteint leur but ?

| Changement | Verdict | Preuve |
|---|---|---|
| Ragnarök mis en scène | **Réussi.** Voile rouge sur toute la carte, titre « Ragnarök » en gothique, pertes en très grand (« −20.3k ») au-dessus du cercle, pas dedans. C'est le meilleur moment du jeu. Seul reste : le cratère, toujours un disque brun plein (« trou ») après l'impact. | `p_ragna_b_impact`, `p_ragna_c_apres` |
| Noms estompés à l'impact (`G.impN`) | **Réussi.** « Tribu Vellir » s'efface sous le météore. | `p_meteor_b_impact` |
| Victoire cadrée (`#wintitle`, `.vline`) | **Réussi.** Titre gothique dans le tiers haut, capitale visible au centre, anneaux dorés, confettis, ligne de bilan (2:50 · 1 % des terres). Le titre tient environ 3,1 s avant la fenêtre de reddition. | `v_300` |
| Gothique pour les grands moments | **Réussi** : « Les clans s'unissent contre vous ! », « L'Hydre des abysses surgit ! », barres de boss. | `b_archipel_3fin`, `t_hydra_z1_a` |
| Barre de boss avec portrait (`#bossbar`) | **Partiel.** La barre fait 14 px avec des marques de phase, c'est lisible. Mais le « portrait » est une tête de mort générique (masque SVG de `#bossbar::after`), identique pour Fenrir, Surtr et les titans. Le vrai portrait pixel art n'existe qu'au-dessus de la capitale du boss. **Pour les titans, la barre est recouverte par `#inalert`** (voir P1). | `h_fenrir_z1`, `t_hydra_z1_b`, `p_ragna_b_impact` |
| Régisseur d'annonces (`bannerShow`, `banner.until`) | **Partiel.** Les grandes annonces ne se chevauchent plus entre elles. En revanche, `#inalert` (« 2 clans vous attaquent »), `#bossbar` et le titre central restent trois couches indépendantes : jusqu'à trois bandeaux empilés au centre-haut. Le titre qui s'efface reste en surimpression fantôme sur les noms de clan pendant environ 1 s. | `b_continent_3fin`, `b_fjords_2milieu`, `r_terre_z4` |
| Étalonnage en calque CSS (`#grade`) | **Réussi** côté coût : `hdPost` passe à 0,1–1 ms par image (18 ms de `fill` au bilan 2). | §3 |
| Repeinture limitée (`LQ.lv`, `paintPixels`) | **Partiel.** Le palier 2 divise bien les repeintures par 2,5 (0,4 par image). **Le palier 1 ne change rien** : `gap=90 ms` est plus court que l'intervalle de tick (100 ms), donc on repeint toujours à chaque tick. Et le palier 3 est encore atteint de lui-même en environ 6 s. | §3, tableau 2 |
| Teinte atténuée selon le zoom (`dtlPaint`, `zf`) | **Partiel.** C'est mieux pour le jaune et le rose. Mais **une nation bleue se lit comme de la mer** dès le zoom 2 (« Fjord Rouge », bleu roi avec des arbres posés dessus), et le violet et le rose voisins restent en aplat. | `crop_front_z4`, `z_front_z2`, `t_giant_z3` |
| Montagnes plus discrètes (`MROCK`) | **Partiel.** Les flancs sont gris sur la carte continent. Mais en fjords et en vallées, les nappes ou rubans blancs restent l'élément le plus lumineux de la carte. **Nouveau défaut :** dans un territoire, la montagne devient une tache plus saturée (jaune citron, lilas) à bord tramé, qu'on prend pour un éclat de capture ou une seconde nation. | `b_fjords_2milieu`, `h_jarl_z1`, `crop_hiver_montagne_jaune` |
| Soldats plus grands au zoom | **Réussi.** Casque acier, bouclier aux couleurs, ombre : on les lit enfin sur leur propre territoire au zoom 4. | `crop_front_z4` |
| Carte plus grande sur écran large | **Réussi sur ordinateur, avec un effet de bord.** La carte passe sous le classement à droite : « Fjord Ro… » et « Tribu… » sont coupés, et la barre de boss recouvre les noms du bord haut, dont « Vous » (boss Jarl). Sur mobile, la carte occupe seulement 22 % de la hauteur de l'écran. | `h_jarl_z1`, `h_fenrir_z1`, `mob_milieu_z1` |
| Compteurs fusionnés (`G.capN`) | **Réussi** : un « +N » par front. Le clignotement de capture (`capTint`) reste en blocs carrés d'une case au zoom 4. | `crop_front_z4` |
| **Routes marchandes dans le décor (lot 11)** | **À reprendre.** L'intention est bonne et `drawRoutes` n'encombre plus l'écran hors construction. Mais `drawRoads` trace le chemin BFS tel quel, donc en segments **orthogonaux**, rectilignes et d'épaisseur constante. Tard dans la partie, cela redonne exactement le « quadrillage de plan technique » que R9 voulait supprimer, en plus discret mais permanent (voir P2). | `crop_routes_continent`, `r_terre_z4`, `t_giant_z3`, `crop_sillage_bord` |

## 2. Ce que montrent les captures

**Direction artistique.**
- L'écran titre (fjord de nuit, aurore, bannière rouge en Grenze Gotisch) et la carte d'acte (médaillons octogonaux sur carte pixel) restent les écrans les plus aboutis. Seul défaut : le badge « COMMENCER ICI » mord sur le cadre du bouton principal.
  - `d_titre`, `d_carte_acte`
- Les modals (passifs, marchand, reddition) sont cohérents : bois sombre, liseré bronze, médaillons. Les cartes inabordables du marchand sont grisées jusqu'à un contraste faible (≈ 2:1).
  - `m_passifs`, `m_marchand`, `v_modal`
- La carte de bataille au zoom 1 reste belle en début de partie : archipel verdoyant, côtes lumineuses, arbres et villages en pixel art net.
  - `b_archipel_1debut`
- Tard dans la partie, trois couches graphiques étrangères à la DA « pierre peinte » dominent :
  1. les routes en grille ;
  2. les sillages en pointillés qui longent le bord de la carte à angle droit ;
  3. les taches de montagne saturées.
  - `b_continent_3fin`, `b_archipel_3fin`
- **Cohérence des sprites.**
  - Fáfnir est excellent au zoom 3,5 : silhouette lisible, palette rouge et or, contour net (`t_dragon_z3`).
  - Le géant de givre est un bloc blanc noyé dans un halo flou, avec un intérieur délavé : c'est le sprite le plus faible (`crop_geant_z3`).
  - Les fumées des bâtiments sont des disques flous à basse résolution, qui jurent avec les sprites nets au zoom 4 et plus (`crop_front_z4`).
- **Boss.**
  - Surtr (orange braise) et le Jarl (rouge) ont une présence nette.
  - Le territoire de Fenrir reste un brun sombre presque invisible : on ne voit que le portrait (`h_fenrir_z1`).

**Lisibilité (qui possède quoi, où sont les fronts).**
- Au zoom 1, les frontières épaisses, les flèches d'attaque et « ⚔ Masse ses troupes contre vous » rendent les fronts lisibles.
- Au zoom 2 et plus, la confusion bleu = mer est le principal problème de lecture.
- La **nuit polaire** est très réussie : brouillard, territoires hors de vue assombris, « ? » à la place des troupes. Elle reste lisible.
  - `n_nuit_z1`
- Le **voile d'hiver** est à peine visible au zoom 1 sur une carte déjà conquise : seuls les côtes et les arbres blanchissent. On peut l'assumer.
  - `w_hiver_z1`
- **Titans** : l'hydre et le géant apparaissent souvent au bord haut de la carte, *sous* le HUD et la barre d'alerte. Au zoom 3, la caméra ne peut pas les centrer (bord de carte), et l'hydre reste invisible.
  - `t_hydra_z1_b`, `t_hydra_z3`, `t_giant_z3`
- **Mobile** :
  - la carte fait environ 390×190 px css, au-dessus d'une large bande étoilée vide ;
  - à l'apparition d'un titan, la barre, le titre et le sous-titre recouvrent ~90 % de la carte ;
  - les deux lignes répétées du journal (« Un chantier… est déjà en cours ») prennent plus de place que la carte.
  - `mob_milieu_z1`, `mob_titan`

**Juice.**
- Très bon : le Ragnarök, la victoire, les flèches d'attaque pulsées, les anneaux de capture, le titre de coalition.
- Moyen :
  - le météore simple, à peine plus qu'un flash orange ;
  - l'apparition d'un titan, qui n'a ni secousse ni ombre qui grossit et n'est souvent pas vue (bord de carte) ;
  - la mort d'un boss, non capturée ici (voir `tests/bosstest.js`).

## 3. Performance

**Méthode.**
- Chromium sans écran, partie continent de 225×141 cases jouée environ 1 260 ticks, avec 17 routes actives (12 terrestres et 5 maritimes).
- La boucle `requestAnimationFrame` du jeu tourne pendant 6 s par scénario. Chaque fonction est chronométrée en temps inclusif, et les valeurs sont ramenées à **ms par image**.
- **Précautions de lecture.**
  - Les images sont lentes (100 à 200 ms) en rendu logiciel sans écran. `paintPixels` tourne donc à presque chaque image (1 repeinture par image). À 60 i/s réels, ce serait 1 image sur 6, avec un **pic** de la même durée.
  - Les coûts dominés par `drawImage` (`drawDeco`, `drawAmbGround`) sont probablement gonflés par le rendu logiciel. Les coûts purement JS (`paintPixels`, `dtlFrame`) sont réels.
  - Le bruit d'un passage à l'autre est d'environ ±25 %. Deux passages ordinateur ont été faits ; les tableaux donnent la fourchette.

### Tableau 1 : ordinateur, 1400×860, DSF 2, palier 0, ms par image

| Poste | zoom 1 | zoom 2,5 | zoom 4 | zoom 6 |
|---|---|---|---|---|
| `frameBody` (total) | 47–55 | 68 | 117–124 | 85–105 |
| `render` | 41–48 | 65 | 113–118 | 81–101 |
| `paintPixels`, **par appel** | **30–40** | 23–26 | 29–41 | 24–37 |
| `dtlFrame` (DTL : base, mise à jour, flush) | 0 | 12–19 | 18–27 | 12–13 |
| `drawDeco` (arbres et rochers en cache, un `drawImage` par image) | 0,1 | 12–17 | **31–41** | 27–34 |
| `drawAmbGround` (ombres de nuages, reflets) | 0,1 | 3–8 | 11–24 | 8–21 |
| **`drawRoads`** | **0,15–0,4** | 0,2–0,6 | 0,2–0,3 | 0,2–0,3 |
| `drawNames` | 0,7–0,9 | 0,2–0,4 | 0,1–0,4 | 0,2–0,9 |
| Unités : `drawAmbLife` (soldats, troupeaux) + `fightFx` | 1,5–2 | 0,7–0,9 | 0,8 | 0,3 |
| Effets : `juiceDraw` + `drawSpx` | 0,1–0,3 | 0,1–0,5 | 0,1–0,2 | <0,1 |
| `hud` + `atkPanel` (DOM) | 2–4 | 2–2,4 | 2–2,6 | 1,7–1,8 |
| `tick` | ≈ 0,3 par tick | | | |

Avec 6 sorts en boucle et Fáfnir actif au zoom 1 : `render` 37 ms, `drawRoads` 1,1 ms, effets < 0,3 ms. Les effets ne coûtent presque rien.

### Tableau 2 : paliers de basse qualité au zoom 1, puis au zoom 4

| | palier 0 | palier 1 | palier 2 | palier 3 | zoom 4, palier 3 |
|---|---|---|---|---|---|
| `render` (ordinateur) | 41–48 | 30–39 | 17–18 | 5–9 | **47–63** |
| repeintures par image | 0,92–1 | 0,87–0,88 | 0,37–0,4 | 0,14–0,18 | 0,29 |
| `render` (mobile 4×) | 91 | 60 | 49 | 24 | 40 |

- Le palier 3 au zoom 4 garde `drawDeco` (25–35 ms), `drawAmbGround` (6–18 ms) et la DTL (5–11 ms). **Aucun palier ne s'attaque aux coûts du zoom.**
- Palier automatique : à partir du palier 0, le jeu passe **au palier 3 en environ 6 s** sur ordinateur sans écran (ema 39 → 68 ms), et en 4 à 6 s sur mobile 4×. On perd alors l'essentiel de la DA.

### Tableau 3 : mobile, 390×844, DSF 3, `SUB=3`, CPU ralenti 4×, palier 0, ms par image

| Poste | zoom 1 | zoom 2,5 | zoom 4 | zoom 6 |
|---|---|---|---|---|
| `render` | 70–91 | 78 | 67 | 77 |
| `paintPixels`, par appel | **52–65** | 50 | 43 | 54 |
| `dtlFrame` | 0 | 7,4 | 8,6 | 8,2 |
| `drawDeco` + `drawAmbGround` | 0,6 | 0,6 | 0,4 | 0,3 |
| `drawRoads` | 0,3–1,3 | 1,6 | 1,0 | 1,1 |
| `drawNames` | 2,5–5,3 | 1,9 | 2,1 | 1,4 |
| Unités + effets | 2–4 | 4,7 | 3,2 | 2,6 |
| `hud` + `atkPanel` | 10–13 | 7,6 | 10 | 8 |

**Conclusions.**
1. **`paintPixels` reste le poste n° 1.**
   - Il coûte 30 ms par appel sur ordinateur et 50 à 65 ms sur mobile 4×, à 10 Hz, en repeignant toute la grille (225×141×16 ≈ 508 000 sous-pixels).
   - Sur mobile, cela fait environ **500 ms de CPU par seconde**, soit la moitié du fil principal. C'est la cause directe du passage automatique au palier 3.
   - Sur une carte de boss (290×180 ×1,25 → ≈ 1,3 M sous-pixels), il faut compter environ 2,5 fois plus. C'est une estimation par proportionnalité, non mesurée.
2. **Au zoom ≥ 2,5 sur grand écran**, le coût se déplace vers trois postes :
   - `drawDeco`, qui pose à chaque image un canevas de décor en cache d'environ 1,6 fois la vue × dpr (≈ 4 500×2 750 px au zoom 4, DSF 2), alors qu'aucune reconstruction n'a lieu (0 appel à `pxDeco`) ;
   - `drawAmbGround` (ombres de nuages) ;
   - la DTL.
   Ces postes échappent aux paliers.
3. **Les routes (`drawRoads`) ne posent aucun problème de coût** : 0,2 à 1,6 ms, soit 0,5 à 2 % de `render`. Retirer les routes ne change pas `render` au-delà du bruit. Les noms (≤ 1 ms sur ordinateur, ≤ 5 ms sur mobile), les unités (≤ 2 ms) et les effets (≤ 0,5 ms) sont négligeables.
4. **Le HUD DOM** coûte 8 à 13 ms par image sur mobile 4×, soit le deuxième poste au zoom 1. On le paie à chaque passage de `hudT` (5 Hz).

## 4. Problèmes classés par impact

### P1. `#inalert` recouvre la barre des titans (impact fort, effort S)
- **Constat.** Dans `resize`, ligne 4165, `#bossbar` est placé à `ht+6` et `#inalert` à `ht+(G.cfg.boss?64:10)`. Le décalage de 64 px ne vaut que pour les combats de boss, alors que les titans utilisent aussi `#bossbar`. Dès qu'un clan attaque, la barre du titan disparaît sous l'alerte rouge : on ne voit plus que la tête de mort à gauche et un bout de jauge à droite.
  - `t_hydra_z1_b`, `p_ragna_b_impact`, `r_terre_z4`, `t_giant_z3`
- **Correctif.** Utiliser `(G.cfg.boss||G.titan)?64:10` et recalculer à l'apparition et à la mort du titan (`titanSpawn`, mort du titan).
- **Fonctions** : `resize`, `titanSpawn`.

### P2. Routes marchandes en grille orthogonale (impact fort sur la DA, effort M)
- **Constat.**
  - `roadWear` garde un point sur deux du chemin BFS (`seaPath` et `landPath` : 4 voisins). `drawRoads` le relie par des `lineTo` droits : on obtient des segments à angle droit, d'épaisseur constante, en deux tons à peine distincts.
  - Au zoom 1, une douzaine de routes dessinent un quadrillage sur tout le territoire.
  - Au zoom 4, ce sont des traits fins rectilignes qui traversent forêts et frontières.
  - En mer, les sillages longent le bord de la carte et le cadre à angle droit.
  - `crop_routes_continent`, `t_giant_z3`, `crop_sillage_bord`, `r_terre_z4`
- **Proposition.**
  - **Lisser le tracé une fois, dans `roadWear`** : 2 passes de Chaikin sur `r.p`, converties en coordonnées flottantes et stockées dans `r.q`. Ajouter un léger décalage de bruit perpendiculaire (`vnz`) pour que deux routes parallèles ne soient pas identiques.
  - **Pour le chemin BFS**, ajouter un coût de virage (ou un A* 8-voisins), afin d'obtenir des diagonales au lieu d'escaliers.
  - **Terre** :
    - largeur variable selon l'usure (`w`) ;
    - au zoom 1, ne dessiner que les routes à `w>.6` ;
    - au zoom ≥ 3, un trait de bord sombre et un centre clair, plus des « ornières » en pointillés irréguliers ;
    - estomper la route sur les cases de forêt.
  - **Mer** : interdire au chemin les 2 cases du bord de carte dans `seaPath`. Remplacer les pointillés par des chevrons d'écume espacés, orientés dans le sens de la marche et animés lentement.
  - **Coût** : le lissage se fait une fois par route (au plus 48), donc nul à l'image.
- **Fonctions** : `roadWear`, `drawRoads`, `seaPath`.

### P3. `paintPixels` plein cadre à chaque tick (impact fort sur portables et mobiles, effort M-L)
- **Constat** : tableaux 1 à 3. Le palier 1 ne réduit rien (`gap=90` < 100 ms de tick), et le palier 3 se déclenche de lui-même en 6 s.
- **Proposition.**
  - **Repeinture incrémentale** (le vrai gain).
    - `capture()` marque une tuile sale de 16×16 cases (`dirty[(y>>4)*TW+(x>>4)]=1`), et la brûlure (`scorch`) fait de même.
    - `paintPixels` ne repeint que les tuiles sales et leurs voisines (pour les bords `e1`/`e2`).
    - `putImageData(img,0,0,dx,dy,dw,dh)` est appelé par tuile.
    - Le clignotement `capTint` impose de garder sales pendant 0,9 s les tuiles qui contiennent des cases capturées récemment.
    - Gain estimé : 70 à 90 % hors grosses conquêtes.
  - **En attendant** : palier 1 à `gap=190`, palier 2 à `gap=290`.
  - L'hiver (`winA`) qui varie force un repeint complet (`pxT=-1`) à chaque image pendant la transition, soit environ 60 images de suite. Il vaudrait mieux le passer à un calque CSS (`#grade.w` existe déjà) ou le limiter à 4 Hz.
- **Fonctions** : `paintPixels`, `capture`, `render` (bloc `gap`), `lqFrame`.

### P4. Une nation bleue se lit comme la mer au zoom (impact fort sur la lisibilité, effort S)
- **Constat.** « Fjord Rouge », bleu roi, avec k≈0,42 à 0,72 au zoom 2 à 4 : le territoire a la teinte d'un lac, et seuls les arbres trahissent la terre.
  - `crop_front_z4`, `z_front_z2`, `t_giant_z3`
- **Proposition** (au choix, cumulables) :
  - **Pour les teintes à dominante bleue** (b > r et b > g) dans `dtlPaint`, mélanger en *multiply* avec l'herbe au lieu d'un lerp vers la couleur. On garde la texture verte, qui devient vert-bleu, jamais bleu océan.
  - **Hachure diagonale fine** sur le territoire au zoom ≥ 2. `cbHatch` existe déjà pour le mode daltonien : l'activer à 15 % pour les nations bleues.
  - **Écarter les bleus purs** de la palette des clans IA (`satCol`) : décaler vers l'indigo ou le turquoise désaturé.
- **Fonctions** : `dtlPaint` (calcul de `k`), palette des nations, `cbHatch`.

### P5. Coûts du zoom hors paliers : `drawDeco`, `drawAmbGround`, DTL (impact moyen à fort sur grand écran, effort S-M)
- **Constat** : tableaux 1 et 2. À zoom 4 et DSF 2, ces trois postes pèsent 60 à 90 ms par image, et 47 à 63 ms au palier 3.
- **Proposition.**
  - **`drawDeco`** : appeler `drawImage` avec un rectangle **source** limité à la vue (aujourd'hui on pose tout le canevas, marge de 30 % comprise). Plafonner le dpr du cache à 1,5 au palier ≥ 1.
  - **`drawAmbGround`** : couper les ombres de nuages au palier ≥ 1 et au zoom ≥ 3. Au zoom, une ombre couvre presque l'écran en alpha : c'est du sur-dessin pur.
  - **DTL** :
    - au palier ≥ 2, `dtlWant` retourne `null` au-delà de `CAP/2` ;
    - `dtlUpdate(T,false)` balaie `tw×th` cases à chaque tick, même sans changement : à indexer sur la même liste de tuiles sales que P3.
- **Fonctions** : `drawDeco`, `drawAmbGround`, `dtlWant`, `dtlUpdate`, `lqFrame`.

### P6. Empilement au centre-haut et titre fantôme (impact moyen, effort S)
- **Constat.**
  - Le titre de coalition, la barre de titan et `#inalert` peuvent occuper ensemble les 250 px du haut de la carte (`b_continent_3fin`).
  - Le titre qui s'efface reste lisible en filigrane sur les noms pendant environ 1 s (`b_fjords_2milieu`, `r_terre_z4`).
  - Sur mobile, le titre et le sous-titre d'un titan couvrent la carte (`mob_titan`).
- **Proposition.**
  - Tant qu'un titre central est actif (`banner.until>now`), réduire `#inalert` à une pastille compacte (icône, nombre et « X »).
  - Accélérer le fondu de sortie du titre : 250 ms au lieu de ≈ 1 s.
  - Sur un écran de moins de 720 px, pas de sous-titre : il passe dans le journal.
- **Fonctions** : `bannerShow`, CSS `#bossbanner`, `#inalert`.

### P7. Montagnes : rubans blancs et taches saturées dans les territoires (impact moyen sur la DA, effort M)
- **Constat.** En vallées et fjords, la neige reste l'élément le plus clair de la carte. Dans un territoire, le mélange `cs*m*k` avec `m=.55+.6*l` (l = luminance) donne au rocher clair une couleur plus vive que l'herbe teintée : taches citron ou lilas à bord tramé.
  - `h_jarl_z1`, `b_fjords_2milieu`, `crop_hiver_montagne_jaune`
- **Proposition.**
  - Dans `paintPixels` et `dtlPaint`, plafonner `m` à 0,85 sur les cases de montagne (`G.mtn`) et réduire `k` de 0,15 : la montagne prend la teinte du clan sans briller.
  - Hors territoire, faire descendre `MSNOW[4]` (blanc pur) à un gris-bleu (≈ 214,224,236) et réserver le blanc aux crêtes.
- **Fonctions** : `paintPixels`, `dtlPaint`, `mtnCol`, `MSNOW`.

### P8. Titans peu visibles à l'apparition (impact moyen, effort S-M)
- **Constat.** L'hydre et le géant naissent au bord haut, sous le HUD. Le géant est un bloc blanc flou. Il n'y a ni secousse ni ombre d'arrivée.
  - `t_hydra_z1_b`, `t_hydra_z3`, `crop_geant_z3`
- **Proposition.**
  - Dans `titanSpawn`, exclure une bande de 12 % en haut et 10 % en bas pour le point d'apparition.
  - Faire un panoramique de caméra court (0,8 s, sans zoom) vers le titan si son point d'apparition est hors vue, plus `JU.tr=.5`.
  - Pour le géant : supprimer le halo flou, mettre un contour d'1 px sombre et 3 tons de glace, comme Fáfnir.
- **Fonctions** : `titanSpawn`, `drawTitan`, `pxDraw` (planche `tit`).

### P9. Portrait de boss générique et Fenrir terne (impact moyen, effort S)
- **Constat.** `#bossbar::after` affiche la même tête de mort pour tous. Le territoire de Fenrir est brun-noir (`h_fenrir_z1`).
- **Proposition.**
  - Dessiner le sprite `PXS.boss[n.bossKind]` (ou celui du titan) dans un petit canvas, et le passer en `--bp:url(...)` sur `#bossbar::before`.
  - Pour Fenrir, éclaircir la couleur de base (≈ 125,108,92) et ajouter une frontière pulsée rouge braise sur `n.pb`.
- **Fonctions** : rendu de `#bossbar`, `BOSSES.fenrir.col`, `paintPixels` (`pb`).

### P10. La carte grand écran passe sous le classement ; carte minuscule sur mobile (impact moyen, effort S-M)
- **Constat.**
  - Sur ordinateur, les noms du bord droit sont coupés par le panneau de classement, et ceux du bord haut par la barre de boss (`h_jarl_z1`, `h_fenrir_z1`).
  - Sur mobile, la carte occupe environ 22 % de la hauteur, au-dessus d'une bande vide (`mob_milieu_z1`).
- **Proposition.**
  - Dans `applyView`, garder les bords de la carte dans la zone utile (entre le panneau gauche et le classement), ou bien faire passer `lblLayout` hors des rectangles du HUD.
  - Sur mobile, adapter la carte à la hauteur libre entre le HUD et la barre de construction (ratio d'aspect plus haut, carte tournée ou zoom 1,6 par défaut).
- **Fonctions** : `applyView`, `resize`, `lblLayout`.

### P11. Petits défauts (impact faible, effort S)
- **Cratère** : un disque brun plein. Le remplacer par une éjecta en anneau (bord clair, centre sombre, 3 tons) qui s'estompe (`p_ragna_c_apres`).
- **Fumées** : disques flous à basse résolution au zoom. Les dessiner en carrés `pxSq` sur 2 tons (`crop_front_z4`).
- **`capTint` en DTL** : il dessine encore des blocs carrés au zoom 4 (`crop_front_z4`). Appliquer un fondu radial par sous-pixel.
- **Badge « COMMENCER ICI »** : il chevauche le cadre du bouton (`d_titre`). Le décaler de −6 px.
- **Cartes inabordables du marchand** : contraste du texte à remonter, à 4,5:1 au moins (`m_marchand`).

## 5. Ordre conseillé

1. **P1, P6, P9 et P11** : moins d'une journée au total, effet immédiat.
2. **P4 et P7** : la lisibilité de la carte au zoom.
3. **P2** : faire des routes un élément du décor, plutôt qu'un plan.
4. **P3, puis P5** : le vrai gain sur portable et mobile. C'est la condition pour que le palier automatique cesse de basculer en palier 3 en 6 s.
5. **P8 et P10.**

## 6. Index des captures (`/tmp/claude-0/s/659341364885/scratchpad/bilan3/gfx/`)

| Thème | Fichiers |
|---|---|
| Écrans | `d_titre.png`, `d_carte_acte.png`, `m_passifs.png`, `m_marchand.png`, `v_modal.png` |
| Batailles (début, milieu, fin) | `b_{archipel,fjords,continent}_{1debut,2milieu,3fin}.png` |
| Zooms au front | `z_front_z1.png`, `z_front_z2.png`, `z_front_z4.png`, `z_front_z6.png` (le zoom maximal est ×5,6) |
| Routes | `r_terre_z1/z2.5/z4.png`, `r_mer_z1/z3.png`, `r_construction.png`, `crop_routes_continent.png`, `crop_sillage_bord.png` |
| Hiver et nuit | `w_hiver_z1/z3.png`, `crop_hiver_montagne_jaune.png`, `n_nuit_z1/z3.png` |
| Sorts | `p_meteor_{a_vol,b_impact,c_apres,d_suite}.png`, `p_ragna_*.png` |
| Titans | `t_{dragon,hydra,giant}_z1_a/_z1_b/_z3.png`, `crop_geant_z3.png` |
| Boss | `h_{jarl,fenrir,kraken,surtr}_z1.png` et `_z2.5.png` |
| Victoire | `v_300.png` (titre), `v2_*.png` (vraie partie d'archipel ; le temps de capture décale les instants) |
| Mobile | `mob_milieu_z1.png`, `mob_z3.png`, `mob_titan.png` |
| Recadrages | `crop_front_z4.png` (bleu = mer, `capTint`, soldats) |
| Mesures | `perf2_desk.json`, `perf2_mob4x.json` et `.log`, `inst.html` (copie instrumentée), `perf2.js` |
