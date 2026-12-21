# Bilan 2 : graphismes, direction artistique, juice et performance de rendu

Captures et scripts : `/tmp/claude-0/s/659341364885/scratchpad/bilan2/gfx/`. Toutes les captures sont en 1400×800, DPR 1, avec la basse qualité forcée à l'arrêt (`LQ.auto=false; LQ.on=false; LQ.hi=-1e9; LQ.lv=0`).

Scripts : `s1.js` (menu, carte d'acte, début/milieu/fin de bataille sur 4 styles), `s2.js` (fronts, hiver, météore, Ragnarök, titan, victoire), `s3.js` (chronologie de la victoire), `s4.js` (front aux zooms 1, 2,5 et 4, boss), `perf.js` et `prof.js` (mesures, profil CPU).

Ce bilan ne repropose pas ce qui a été appliqué depuis le premier bilan (lots 1 à 5, A/B/C). Il juge si ces changements ont atteint leur but.

---

## 1. Les changements des lots précédents ont-ils atteint leur but ?

| Changement | Verdict | Preuve |
|---|---|---|
| Correctif du vert fluo | **Réussi**. Les trois canaux sont bornés dans `paintPixels` et on ne voit plus aucun pixel néon. | toutes les captures |
| Teintes saturées (`satCol ×1,35`, k=0,72) | **Réussi au zoom 1** : les territoires se lisent d'un coup d'œil. **Trop fort au zoom ≥2,5** : rose et bleu en aplat qui écrasent l'herbe (voir R7). | `b_continent_2mid`, `g_front_z2.5`, `p_ragna_a_vol` |
| Frontières épaisses dézoomées | **Réussi** : liseré sombre net au zoom 1. | `b_fjords_2mid` |
| Flèches d'attaque (`drawAtkArrows`) | **Réussi** : on voit qui attaque qui, avec une épaisseur selon les troupes. Les flèches sont courtes quand les capitales sont proches. | `b_archipel_3late`, `g_front_z1` |
| Voile d'hiver | **Réussi** : la carte blanchit, mais les teintes de nation restent lisibles (k +0,12). | `w_winter_z1` |
| Profondeur de champ supprimée | **Réussi** : le journal n'a plus de « texte fantôme ». | — |
| Capture vivante (+N, anneaux, crescendo) | **Partiel**. Le compteur « +N » est lisible. Il s'empile près des noms (+75, +88, +115 autour de « Jarls de Skarn »), et les cases capturées clignotent en gros carrés à la résolution d'une case au zoom 4. | `g_front_z1`, `crop_troupes_z4` |
| Célébration de victoire | **Partiel**. Le titre plein écran, le voile sombre, l'effacement du HUD et les confettis fonctionnent. En revanche, le titre cache la capitale vers laquelle la caméra zoome, le sous-titre (≈14 px) se perd, et le titre beige se lit mal sur l'aplat jaune quand le voile s'estompe. | `v2_0_603`, `b_fjords_3late`, `b_continent_3late` |
| Basse qualité par paliers | **Mécanique en place, gain mal ciblé.** Les paliers 1 et 2 n'économisent presque rien : seul le palier 3 allège (voir §3 et R2). | `perf.json` |
| File de bannières (lot 2) | **Incomplète** : elle ne gère que `#bossbanner`. Les toasts de butin (`#loot`), l'alerte rouge (`#inalert`) et le titre de victoire se superposent encore. | `crop_bannieres`, `b_vallees_3late` |

## 2. Ce que montrent les captures

**Direction artistique.**
- Le menu (fjord de nuit, bannière rouge, titre en Grenze Gotisch) et la carte d'acte (médaillons octogonaux) restent les écrans les plus aboutis.
  - `d_menu`, `d_actmap`
- La carte de bataille est cohérente au zoom 1 : terre verte texturée, mer sombre, cadre bronze.
- Trois ruptures persistent :
  1. **Les montagnes.** Au zoom 1, ce sont de grandes nappes blanches. Elles forment l'élément le plus lumineux de la carte, avant le territoire du joueur, et se lisent comme des nuages ou des champs de neige, pas comme du relief. Au zoom 2,5 à 5, ce sont des mosaïques floues à côté de sprites nets.
     - `b_vallees_2mid`, `b_fjords_1start`, `f_front_z5`, `g_front_z4`
  2. **Les cratères de météore.** Ce sont des disques bruns pleins en gros pixels d'une case, qui se lisent comme un « trou » dans la carte.
     - `t_dragon_z1`, `crop_ragna`
  3. **Les routes marchandes** (`drawRoutes`). Ce sont des lignes droites orthogonales qui quadrillent le territoire tard dans la partie, avec un rendu de plan technique.
     - `b_continent_3late`, `b_fjords_3late`
- **Typographie.** La police gothique du logo n'est utilisée nulle part en jeu. Les grands moments (VICTOIRE, boss, « Les clans s'unissent ») sont en Averia en majuscules, donc moins « nordiques » que le titre.

**Lisibilité.**
- Les territoires et les frontières sont bons au zoom 1.
- **Unités au zoom 4-5** : guerriers jaunes de 8 à 10 px posés sur le territoire jaune, sans contour. Les unités ennemies se fondent de la même façon dans leur couleur.
  - `crop_troupes_z4`
- **Labels** : les noms de clan et les compteurs passent *au-dessus* des effets. À l'impact du météore, « Reprend des forces » et « 5045 » recouvrent l'explosion.
  - `p_meteor_b_impact`
- **Journal** : les mêmes messages se répètent (« Un chantier de … est déjà en cours » ×3, « Sans port, un seul bateau… » ×2) et occupent 40 % de la hauteur à gauche.
  - `p_meteor_a_vol`, `h_boss_z1`

**Feedback et moments forts.**
- **Ragnarök**, le sort le plus cher du jeu :
  - le projectile est une petite boule orange, comme le météore ;
  - à l'impact, on a un cercle runique, une colonne de lumière et « −6429 » en petit, *dans* le cercle et illisible ;
  - il n'y a ni titre ni gel d'image, et la caméra ne bouge pas ;
  - au zoom 1, l'impact couvre environ 60×60 px.
  - `p_ragna_b_impact`, `p_ragna_c_apres`, `p_meteor_b_impact`
- **Boss.**
  - La barre de vie en haut est fine (≈8 px) avec un libellé de 12 px.
  - Le territoire de Fenrir est un brun terne, la couleur la moins menaçante de la carte.
  - `h_boss_z1`, `h_boss_z2.5`
- **Titans.** Le sprite de Fáfnir est excellent, mais son nom tient en 11 px au-dessus d'une barre de 2 px. Au zoom 1, la bannière « FÁFNIR… » s'est déjà presque effacée.
  - `t_dragon_z1`, `t_dragon_z3`
- **Moments qui se chevauchent.** On voit en même temps « LES CLANS S'UNISSENT CONTRE VOUS ! », « COMPTOIR DE FENN VOUS PRÊTE SERMENT » et le bandeau rouge « 2 clans vous attaquent ». Les trois sont empilés sur 150 px et se recouvrent. La bannière de coalition reste aussi affichée pendant l'écran de défaite.
  - `crop_bannieres`, `b_vallees_3late`
- **Défaite.** La carte grisée est élégante, mais le message « Votre clan est anéanti » apparaît deux fois.
  - `b_vallees_3late`

## 3. Performance (Chromium headless, rendu canvas logiciel : seuls les rapports comptent)

Partie de 1 000 ticks sur la carte continent, 1400×800. `render()` est appelé avec `G.time` qui avance, donc `paintPixels` est rejoué à chaque appel. Données dans `perf.json`.

| Situation | palier 0 (médiane / p90, ms) | palier 3 (LQ.on) |
|---|---|---|
| zoom 1 | 29,4 / 89 | **1,9** / 29 |
| zoom 2,5 | 24,1 / 183 | 13,1 / 175 |
| zoom 5 | 35,6 / 68 | 9,0 / 25 |
| zoom 2,5 + 6 sorts (météore, Ragnarök) | 37,1 / 213 | 13,7 / 101 |
| zoom 1, palier 1 | 54 / 578 (bruité) | — |
| zoom 1, palier 2 | 23,7 / 254 | — |

`tick()` coûte environ 0,2 ms : la simulation n'est pas le problème.

**Profil CPU au zoom 1, palier 0, en ms par frame (tick + rendu)** :

| Poste | ms |
|---|---|
| `fill` (soft-light et vignette plein écran de `hdPost`) | 18 |
| `drawImage` | 17 |
| `paintPixels` + `df` | 21 |
| `render` | 5,6 |

**Au palier 2**, `fill` disparaît mais il est remplacé par `fillRect` (17 ms), et `paintPixels` + `df` montent à 27 ms : le coût total reste quasi le même.

**Au zoom 2,5**, c'est `drawImage` de la carte détaillée (DTL) qui pèse : 29 ms.

**Conclusions.**
- **Les paliers 1 et 2 coupent des effets bon marché** (rayons, poussières, lueurs). Les vrais coûts sont l'étalonnage plein écran et `paintPixels` en pleine résolution à chaque tick. Ils ne tombent qu'au palier 3, qui retire en même temps l'essentiel de la direction artistique. On a donc remplacé un précipice par un escalier dont les deux premières marches ne servent à rien.
- **`lqFrame` mesure l'intervalle entre frames (`dt`)**, pas le coût du rendu. Un onglet ralenti ou un pic de ramasse-miettes fait donc aussi monter le palier.

## 4. Recommandations hiérarchisées

Effort : S < ½ journée, M ≈ 1-2 jours, L > 3 jours.

### R1. Un seul « régisseur » pour les annonces centrales (effort S-M, impact fort, perf : neutre)
- **Constat.** `banner()` a sa propre file, mais `lootToast`/`ltNext` (`#loot`), `#inalert` et `victoryShow` vivent chacun de leur côté. Résultat : trois titres empilés (`crop_bannieres`), un bandeau qui recouvre les noms de clan (`b_vallees_2mid`), et la coalition qui reste affichée pendant la défaite (`b_vallees_3late`).
- **Proposition.**
  - Une file unique avec priorité (boss/coalition > titan > serment de hameau > butin), où une seule annonce occupe le centre à la fois.
  - Le butin et les serments passent en toast latéral compact quand une annonce majeure est à l'écran.
  - `finish()` appelle `bannerClear()` aussi en cas de défaite.
  - Dédupliquer `log()` : un même texte dans les 3 dernières secondes incrémente un « ×N » au lieu d'ajouter une ligne.
- **Fonctions** : `banner`, `bannerShow`, `lootToast`, `ltNext`, `finish`, `log`.

### R2. Paliers de basse qualité qui visent les vrais coûts (effort M, impact fort sur portables, perf : gain de 30 à 60 % au zoom 1)
- **Constat** : §3. Les paliers 1 et 2 ne gagnent rien, et le palier 3 sacrifie toute la DA.
- **Proposition.**
  - **Palier 1** : supprimer les deux `fillRect` plein écran de `hdPost`.
    - Cuire l'étalonnage chaud/froid dans `baseC` (une teinte par rangée, recalculée au `resize` et au changement d'hiver).
    - Faire de la vignette une image pré-rendue posée avec un `drawImage` opaque sur les bords seulement, ou un `div` CSS `radial-gradient` au-dessus du canvas, gratuit pour le CPU.
  - **Palier 2** : `paintPixels` limité à 5 Hz, ou incrémental par blocs de 16×16 marqués sales par `capture()`. L'incrémental est le vrai gain, et il profite à tout le monde.
  - Mesurer le coût réel de `render()` (`performance.now()` autour de l'appel) plutôt que `dt` dans `lqFrame`.
- **Fonctions** : `hdPost`, `paintPixels`, `capture`, `lqFrame`, `buildBase`.

### R3. Faire du Ragnarök (et du météore) un vrai sommet (effort S-M, impact fort, perf : faible, ponctuel)
- **Constat** : impact petit au zoom 1, chiffre illisible, labels par-dessus l'explosion, projectile identique à celui du météore (`p_ragna_*`, `p_meteor_b_impact`).
- **Proposition.**
  - **Dans `impact()`, pour le Ragnarök :**
    - un gel de 120 ms (`JU.slowT`) et un flash rouge ;
    - un `shake` fort et un léger zoom caméra (+0,3 puis retour) ;
    - le titre « RAGNARÖK » en gothique via la file de R1 ;
    - le chiffre de pertes en très grand (`sz` 1,8, contour sombre) au-dessus du cercle, pas dedans.
  - Pour le projectile `ragna` : une traînée plus épaisse, 3 fragments et une ombre au sol qui grossit.
  - **Dans `drawNames`** : estomper à 20 % les noms et compteurs situés dans le rayon d'un impact pendant 1,5 s.
- **Fonctions** : `launchMeteor`, `impact`, `spellFx`/`drawSpx`, `drawNames`.

### R4. Cadrer la victoire autour de la capitale (effort S, impact fort, perf : nul)
- **Constat.** `victoryShow` zoome sur la capitale, puis `#wintitle` (centré verticalement) la recouvre exactement. Le sous-titre est minuscule et le contraste chute sur l'aplat jaune (`v2_0_603`, `b_continent_3late`).
- **Proposition.**
  - Titre dans le tiers haut (`justify-content:flex-start; padding-top:12vh`), en Grenze Gotisch.
  - Sous-titre à 20-22 px sur un cartouche sombre.
  - La capitale reste visible au centre avec une colonne de lumière dorée (`spellFx('horn')`).
  - Une ligne de bilan qui s'incrémente : durée, % de terres, clans abattus.
  - Garder le voile sombre (`radial-gradient`) jusqu'à la fenêtre de récompense.
- **Fonctions** : `victoryShow`, CSS `#wintitle`.

### R5. Rendre les montagnes plus discrètes au zoom 1 et lisibles comme du relief au zoom (effort M, impact fort sur la DA, perf : nul au zoom 1, faible en DTL)
- **Constat** : nappes blanches dominantes au zoom 1, mosaïque au zoom (`b_vallees_2mid`, `g_front_z4`, `f_front_z5`).
- **Proposition.**
  - **Au zoom 1** : utiliser la distance au bord, déjà calculée dans `mtnBuild` (`d`), pour peindre un gris-bleu rocheux sur les flancs et réserver le blanc aux crêtes (d grand). Ajouter une face d'ombre au sud-est (décalage d'1 sous-pixel). La luminance moyenne baisse d'environ 30 % et le territoire du joueur redevient l'élément le plus clair.
  - **En DTL** : une texture à 4 px par texel, alignée sur les sprites, avec 3 tons et sans bruit noir.
  - Cela vaut aussi pour la carte d'acte.
- **Fonctions** : `mtnBuild`, `mtnTex`, `buildBase`, `dtlBaseRow`.

### R6. Unités visibles au zoom (effort S, impact moyen, perf : négligeable)
- **Constat** : guerriers jaunes sans contour sur territoire jaune (`crop_troupes_z4`).
- **Proposition.**
  - Un contour sombre d'1 px et une ombre portée ovale sous chaque soldat.
  - Le tabard aux couleurs de la nation mais avec un casque et une arme neutres (acier), pour qu'ils ne fusionnent pas avec l'aplat.
  - Une taille ×1,5 au zoom ≥4.
- **Fonctions** : rendu des soldats dans `fightFx`, sprites DTL.

### R7. Atténuer les teintes de nation selon le zoom (effort S, impact moyen, perf : nul)
- **Constat.** k=0,72 et une saturation ×1,35 conviennent au zoom 1. Au zoom ≥2,5, c'est un aplat rose ou bleu qui cache l'herbe et les détails, et le jaune du joueur à k=0,6 donne aussi un aplat (`g_front_z2.5`, `p_ragna_a_vol`).
- **Proposition.**
  - Dans `dtlPaint`, utiliser k = lerp(0,72 → 0,42) entre le zoom 1,5 et 4 (et 0,6 → 0,38 pour le joueur).
  - Compenser par un liseré intérieur de 2 à 3 px plus saturé le long des frontières : l'identité reste, le terrain réapparaît.
- **Fonctions** : `dtlPaint` (calcul de `k`), `paintPixels` (inchangé au zoom 1).

### R8. Boss et titans : présence à l'écran (effort S-M, impact moyen, perf : faible)
- **Constat** : barre de boss fine, territoire brun terne (Fenrir), nom du titan en 11 px (`h_boss_z1`, `t_dragon_z3`).
- **Proposition.**
  - Barre de boss de 14 px avec le portrait (`bossIcon`), le nom en gothique et les phases marquées. Réutiliser la même barre pour le titan, au lieu de l'étiquette flottante.
  - Territoire du boss : frontière animée (pulsation sombre et rouge braise) et voile assombri, quelle que soit la couleur de base.
- **Fonctions** : rendu du titan, `#bossbanner`/barre boss, `paintPixels` (frontière `pb` du boss).

### R9. Routes marchandes intégrées au décor (effort M, impact moyen sur la DA, perf : faible)
- **Constat** : un quadrillage de lignes droites tard dans la partie (`b_continent_3late`).
- **Proposition.**
  - Lisser les chemins (Chaikin sur `u.path`) et les dessiner en sentier de terre (2 tons, pointillés irréguliers) *sous* les sprites.
  - Au zoom 1, ne garder que les routes du joueur, à 40 % d'opacité, et afficher les autres seulement avec `showRoutes`.
- **Fonctions** : `drawRoutes`.

### R10. Capture et compteurs propres (effort S, impact moyen, perf : gain léger)
- **Constat.** Les « +N » s'empilent autour des noms. Le clignotement de capture (`capTint`) dessine des carrés d'une case, visibles comme des blocs au zoom 4 (`g_front_z1`, `crop_troupes_z4`).
- **Proposition.**
  - Un seul « +N » par front, fusionné et décalé hors de la boîte du nom, avec au plus 2 à l'écran.
  - En DTL, appliquer `capTint` avec un fondu radial depuis la case (masque par sous-pixel) au lieu d'un carré uni.
- **Fonctions** : `frameBody` (`G.capN`), `capTint`, `dtlPaint`.

### R11. Gothique pour les grands moments (effort S, impact moyen sur la DA, perf : nul)
- **Constat** : Grenze Gotisch n'apparaît que dans le logo et les titres d'acte. Toutes les annonces sont en Averia.
- **Proposition** : `#bossbanner h2`, `#wintitle h2`, les noms de boss et de titan et « RAGNARÖK » passent en Grenze Gotisch, en casse normale. L'interface et les chiffres restent en Averia.
- **Fonctions** : CSS, lignes 165-303, 350 et 555.

### R12. La carte prend plus de place au zoom 1 (effort S-M, impact moyen, perf : léger coût)
- **Constat** : la carte occupe environ 870×550 px sur 1400×800, soit le même ratio qu'au premier bilan. Ce point n'a pas été traité (`b_*_2mid`).
- **Proposition** : un « fit » sur la zone entre les panneaux du HUD (≈90 % de la largeur utile), avec le cadre bronze qui suit.
- **Fonctions** : `applyView`, `resize`.

**Ordre conseillé.**
1. R1, R4, R11 et R10 : moins d'une journée au total, effet immédiat sur le ressenti.
2. R2 : le vrai gain sur les portables.
3. R3 et R8 : les moments forts.
4. R5, R7 et R9 : chantier de DA de la carte.

## 5. Index des captures (`/tmp/claude-0/s/659341364885/scratchpad/bilan2/gfx/`)

| Thème | Fichiers |
|---|---|
| Écrans | `d_menu.png`, `d_actmap.png` |
| Batailles par style de carte | `b_{fjords,archipel,continent,vallees}_{1start,2mid,3late}.png` |
| Fronts | `g_front_z1.png`, `g_front_z2.5.png`, `g_front_z4.png`, `f_front_z1/2.5/5.png` |
| Hiver | `w_winter_z1.png`, `w_winter_z3.png` |
| Pouvoirs | `p_meteor_{a_vol,b_impact,c_apres,d_suite}.png`, `p_ragna_*.png` |
| Titan et boss | `t_dragon_z1.png`, `t_dragon_z3.png`, `h_boss_z1.png`, `h_boss_z2.5.png` |
| Victoire | `v2_0_603.png` (titre), `v_win_*.png` (fenêtre de récompense), `b_fjords_3late.png`, `b_continent_3late.png` |
| Défaite | `b_vallees_3late.png` |
| Recadrages | `crop_bannieres.png`, `crop_troupes_z4.png`, `crop_ragna.png` |
| Mesures | `perf.json`, sortie de `prof.js` (§3) |
