# Bilan 3 — Ergonomie, ordinateur, tablette et mobile

*Testé le 22/12/2026, après le lot 11 (commit `ef3ed5e`), avec Playwright et Chromium. index.html n'a pas été modifié.*

*Formats testés :*
- *ordinateur 1400×860 (`d14_`) et 1920×1080 (`d19_`) ;*
- *iPhone 13 en portrait, 390×664 utiles (`ip_`), et en paysage, 750×342 (`il_`) ;*
- *iPad Mini, 768×1024, tactile (`pad_`).*

*Les captures sont dans `/tmp/claude-0/s/659341364885/scratchpad/bilan3/ux/shots/`. Les scripts sont dans le dossier parent : `c3.js` (outils communs et audit DOM), `all.js` (parcours des 24 écrans), `kb.js` et `kb2.js` (clavier et lecteur d'écran), `ct.js` (contrastes) et `st.js` (mode histoire). Chaque écran a reçu un audit automatique (chevauchements, cibles de moins de 44 px sur tactile, texte rogné, éléments hors écran, part de carte cliquable), puis j'ai regardé chaque capture.*

---

## 0. Tests du dépôt

| Test | Résultat |
|---|---|
| `kbd.js` | Le parcours du titre, de la carte, de la modale, d'Échap et de l'aide est bon. Mais il affiche **`placed tiles 0`** et `sr` vide. Ce n'est pas une régression : le curseur clavier part sur une case de mer, et le test se limite à 40 `Shift+↓` sans chercher plus loin. Avec `kb2.js`, la pose du départ au clavier fonctionne. Le test est donc fragile : il dépend de la carte tirée. |
| `a11y.js` | Il donne **1,00 de contraste sur tous les textes** : son audit est faussé (déjà signalé au bilan 2 avec `body.celebrate`). Même si on l'arrête à 200 ticks sans victoire (`a11y_mid.js`), tout reste à 1,00, donc la cause est ailleurs. Mon propre calcul (`ct.js` : couleur du texte contre le premier fond opaque) ne trouve **aucun contraste sous 4,5:1** sur le choix du clan, la carte, la bataille, la reddition, la victoire et la saga. Le `.lbl` à 0 px est le faux positif connu. |
| Erreurs JS | Aucune sur les 5 formats et les 24 écrans. |

## 1. Corrections des lots 7 à 11 vérifiées

- **Paysage téléphone jouable.** `#hud-top` fait 63 px et `#hud-bot` 64 px. La carte est cliquable sur 53 à 73 % de l'écran, et la consigne dit « Touchez une terre libre » (`il_05_spawn`, `il_06_mid`).
- **Consignes selon l'appareil.** `#sp-t` et l'astuce disent « Touchez » sur iPhone et sur iPad, « Cliquez » sur ordinateur. La mention du clavier n'apparaît que si le clavier est utilisé.
- **Pile de messages unique en bas** sur mobile (`ip_06_mid`). Le chevauchement `#tip`/`#log` est devenu un empilement.
- **Cartes de choix compactes sous 560 px** : environ 90 px par carte (`ip_11b_win_bas`). « Ignorer (+20 gloire) » est un lien discret à droite.
- **Bâtiments focalisables.** Tab parcourt les 8 bâtiments. Ils portent `aria-disabled` et un `aria-label` complet, par exemple « Fort, coût 180 or, 10 bois, 30 pierre, or insuffisant, il manque… » (`kb.js`).
- **Dévoilement progressif en campagne.** Il reste 8 bâtiments dans la barre, au lieu de 11, et `#builds` ne déborde plus à 1400 px (`scrollWidth` 597 = `clientWidth` 597).
- **Portails du Valhalla expliqués** (« Escorte : un convoi rejoint votre capitale… », `ip_20_valh`). Le récapitulatif de victoire est passé en `<dl>` (Durée, Gloire, Argent, Clan), et l'argent y est défini en une ligne.
- **Fenêtre « Chapitre N réussi »** claire sur tous les formats : 3 grandes étoiles, une liste « ★ Victoire / ★ Du premier coup / ☆ épreuve », les éclats gagnés et le total (`ip_19_chapter`, `d14_19_chapter`).
- **Modales accessibles.** `#mcard` porte `role=dialog`, `aria-modal=true` et `aria-labelledby=mtitle`. Le focus reste piégé dans la modale. Les clans ont `aria-pressed`, et chaque bouton « Rejouer le chapitre N, titre » a un nom explicite.

---

## 2. Problèmes, classés par gravité

Gravité : **4** bloque, **3** majeur, **2** gênant, **1** cosmétique.

### G3-1 — Tablette : HUD d'ordinateur avec des cibles trop petites et des superpositions
**Écran :** bataille. **Appareil :** iPad Mini, 768×1024, tactile. **Captures :** `pad_06_mid.png`, `pad_12_boss.png`.

- La mise en page compacte ne se déclenche que sous 700 ou 560 px de large, ou en paysage de moins de 500 px de haut. La tablette reçoit donc le HUD d'ordinateur, alors que son écran est tactile :
  - les boutons 25/50/75/100 font 34×30 ;
  - le zoom fait 38×38 ;
  - le curseur « Envoyer » ne fait que 16 px de haut.
- `#board` (le classement, x=556) recouvre la rangée `.ctrls`, qui passe ici sur une ligne horizontale de 587 px : **le bouton ×3 est à moitié caché**.
- En bataille de boss, le classement s'allonge à 8 lignes (190 px). **×2 et ×3 disparaissent**, et `#bossbar` passe sous le classement (chevauchement de 176×49 px).
- Le HUD occupe 273 + 174 = 447 px sur 1024, soit 44 % de l'écran.

### G3-2 — iPhone en portrait : le mini-classement chevauche l'alerte, la barre de boss et les bannières
**Écran :** bataille. **Appareil :** iPhone 13 en portrait (et en paysage pour la barre de boss). **Captures :** `ip_07_alert.png`, `ip_12_boss.png`, `ip_08_banner.png`, `il_12_boss.png`.

- `#h-mrank` est en `position:absolute` à droite, sous le HUD. Il passe **sous** `#inalert`, et le bouton « Contre-attaquer (X) » **déborde de l'alerte rouge** pour se poser sur le classement (chevauchement de 118×34 px).
- En bataille de boss, le nom « Fenrir » et la barre rouge se mêlent à « 4ᵉ sur 8 · En tête : Fenrir, le Loup-Monde 9 % » : **du texte sur du texte** (158×53 px).
- La bannière centrale (« Le Clan d'Ulfr tombe ») touche aussi `#h-mrank`, mais c'est moins grave.

### G3-3 — Saga des Titans sur téléphone : les boutons « Rejouer » sont décalés et cachent les étoiles
**Écran :** menu de la saga. **Appareil :** iPhone 13 en portrait (et en paysage). **Captures :** `ip_18b_story_bas.png`, `il_18_story.png`.

- Chaque ligne `#stl li` est un flex : titre sur 2 lignes, puis `.sts` en `margin-left:auto`, puis `.strp`. La largeur du titre varie, donc **les boutons ne sont pas alignés** : ils font de 52 à 66 px de large, et leur bord gauche varie entre 290 et 302 px selon la ligne.
- Sur le chapitre 4, le bouton **recouvre la 3ᵉ étoile** (« ★★★ » coupé sous « Rejouer »). Sur les chapitres 4, 6 et 7, il **dépasse à droite** de la colonne de la liste.
- Les boutons font 32 px de haut (`#stl li .strp{min-height:32px}`), sous les 44 px. Ils sont aussi trop rapprochés : 36 px entre deux lignes sur ordinateur.

### G3-4 — Échap sur l'écran de victoire fait perdre le passif sans prévenir
**Écran :** victoire, choix du passif. **Appareil :** ordinateur, clavier. **Capture :** `d14_k_winesc.png`.

- `showModal` met `data-cancel` sur tout bouton dont le libellé commence par « Ignorer ». Le gestionnaire d'Échap clique ce bouton.
- Résultat : sur l'écran de victoire, **Échap équivaut à « Ignorer (+20 gloire) »**. La modale se ferme, on revient à la carte d'acte, et le choix du passif est perdu sans confirmation. Le focus tombe ensuite sur `BODY`.
- Un joueur au clavier qui appuie sur Échap par réflexe (pour sortir du titre « Victoire » ou d'une bulle) perd la récompense principale de la bataille. Le même mécanisme touche les autres offres de passifs qui ont un « Ignorer » : trésor, campement, raid.

### G3-5 — Paysage téléphone : la carte d'acte et les modales manquent de hauteur
**Écrans :** carte d'acte, choix du clan, victoire. **Appareil :** iPhone 13 en paysage (750×342). **Captures :** `il_03_map.png`, `il_02_clan.png`, `il_11_win.png`, `il_17_hall.png`.

- **Carte d'acte.** `#side` reste un bandeau de 145 px, soit **42 % de la hauteur**. Il ne reste que 197 px de carte, et les nœuds de la rangée suivante sont coupés en haut. Le R1 du bilan 2 (passer `#side` en colonne de gauche) n'a pas été appliqué.
- **Modales.** Le titre fait environ 40 px, la marge du haut 20 px et le pied (`.row`) 70 px. Il reste **environ 220 px de contenu**.
  - Victoire : le récapitulatif remplit l'écran et **aucune carte de passif n'est visible** (620 px à faire défiler pour 315 visibles).
  - Choix du clan : la fiche est coupée après la devise.
  - Grande salle : 1 806 px, soit **5,7 écrans**.

### G2-1 — Paysage : HUD sans libellés ni icônes
**Écran :** bataille. **Appareil :** iPhone 13 en paysage. **Capture :** `il_06_mid.png`.

La ligne du haut ne montre que « 2108 · 129 · 66/22 · 3.1 % ». Les libellés `.lbl` sont à 0 px et, contrairement au portrait (`ip_06_mid`), **les icônes Armée, Or et Terres ont aussi disparu**. Un nouveau joueur ne peut pas savoir lequel de ces nombres est son armée et lequel est son or. Le maximum de troupes et la croissance (« +168 /s ») ne sont pas affichés non plus.

### G2-2 — Les messages du bas mangent la carte sur téléphone
**Écran :** bataille. **Appareil :** iPhone 13 en paysage et en portrait. **Captures :** `il_06_mid.png`, `il_07_alert.png`, `ip_06_mid.png`.

- En paysage, `#atk` (« Vous attaquez les terres libres · Retraite »), `#log` et `#tip` (99 px de haut) couvrent la bande y=173–272, soit la moitié de la carte restante. **La carte cliquable tombe à 53 %, puis à 39 % pendant une alerte.**
- En portrait, l'astuce « Étendez-vous » reste affichée après l'expansion (constaté à 3,2 % des terres). Seul « Compris » la ferme, et ses boutons font 129×32 px.
- Le bouton « Retraite » fait 64×38 px sur téléphone.

### G2-3 — L'alerte d'attaque sur téléphone : bouton qui déborde et détail masqué
**Écran :** alerte en bataille. **Appareil :** iPhone 13 en portrait et en paysage. **Captures :** `ip_07_alert.png`, `il_07_alert.png`.

- Le texte « Contre-attaquer (X) » **sort de son bouton** à droite. Le bouton fait 76×36 px pour un texte de 110 px.
- Le raccourci « (X) » n'a pas de sens sur un écran tactile.
- En portrait, `#inalert small` est masqué sous 700 px : le détail par clan et « Vous avez N troupes » disparaissent. Le joueur voit « 8700 soldats » sans pouvoir comparer avec sa propre armée.

### G2-4 — Chroniques sur téléphone : onglets tronqués
**Écran :** codex. **Appareil :** iPhone 13 en portrait. **Capture :** `ip_23_codex.png`.

`.ctabs{display:flex}` ne passe pas à la ligne. Les six onglets sont écrasés à 41–43 px de large et leurs libellés sont coupés : « Passi », « Pacte », « Événer », « Modific », « Bestia ».

### G2-5 — Étoiles : l'épreuve n'est visible ni pendant la bataille, ni dans le menu
**Écrans :** bataille en mode histoire, menu de la saga, intro du chapitre. **Appareils :** tous. **Captures :** `d14_33_storyplay.png`, `ip_33_storyplay.png`, `d14_18_story.png`, `ip_31_storyintro.png`.

- L'intro du chapitre annonce « ☆☆☆ Étoiles : la victoire, du premier coup, gagner en moins de 5:00 ». Mais en bataille, `#h-obj` n'affiche que « Chapitre 1 · Le fjord d'Eyra / Trêve / Rivaux restants ». **Aucun chrono ni rappel de l'épreuve.** On découvre l'étoile manquée à la fin.
- Le menu de la saga montre « ★★☆ » sans dire **quelle** étoile manque ni quelle est l'épreuve. Il faut lancer « Rejouer » pour le savoir.
- Sur iPhone, l'objectif et la ligne des étoiles sont **sous la ligne de flottaison** de l'intro (`ip_31`). Le bouton « Prendre la mer » reste visible : on peut partir sans les avoir lus.
- Pour le lecteur d'écran, `.sts` est un `<span aria-label="2 étoile(s) sur 3">` sans rôle. Le libellé est ignoré par la plupart des lecteurs, qui lisent alors « étoile noire, étoile noire, étoile blanche ».

### G2-6 — Victoire : quatre écrans de suite et beaucoup d'informations
**Écrans :** victoire et reddition. **Appareils :** tous. **Captures :** `d14_09_wintitle.png`, `d14_10_surrender.png`, `ip_10_surrender.png`, `ip_11_win.png`, `d14_11_win.png`.

- Après une victoire, le joueur traverse **4 étapes** : le titre plein écran, « Les clans se rendent », le récapitulatif et les passifs (avec « Nouveau dans vos chroniques »), puis la carte d'acte.
- **Reddition.**
  - Sur iPhone, la règle tient en 6 lignes denses (« réputation +1, +6 argent de tribut, +5 % de troupes par vassal jusqu'à +15 %… À −2… à +2… »), et la 2ᵉ ligne de clan est déjà sous la ligne de flottaison (834 px pour 611 visibles).
  - La notion de **réputation** apparaît ici pour la première fois, sans lien vers la suite.
  - Le choix par défaut (« Exiger la soumission de tous ») convient. Mais l'effet du vassal n'est confirmé qu'au début de la bataille suivante (« Vos 3 vassaux envoient leurs guerriers : +15 % », `ip_12_boss`), ce qui est une bonne idée.
- **Victoire sur iPhone.** Le récapitulatif occupe tout le premier écran. La première carte apparaît à y≈440, coupée.
- **Victoire sur ordinateur à 1400×860.** Les cartes font 263×210 px avec beaucoup de vide. La 4ᵉ carte passe à la ligne et elle est coupée par le pied (« ↓ suite »).

### G2-7 — Monnaies : 8 unités, définies par des info-bulles inaccessibles au toucher
**Écrans :** tous. **Appareils :** tous, surtout le tactile.

- On compte maintenant **or, bois, pierre** (en bataille), **argent, gloire, bannières** (dans la run), **éclats de runes, XP de clan** (permanents) et **étoiles** (saga).
- L'argent a sa définition dans `title` sur `#side .silv` et dans la victoire, ce qui est un progrès.
- Mais `title` ne s'affiche pas sur tactile. La gloire, les éclats et l'XP n'ont de définition nulle part en jeu, hors de la Grande salle.
- Les étoiles rapportent des éclats (« +3 éclats de runes »). C'est une conversion de plus à comprendre.

### G2-8 — Grande salle et options : beaucoup de défilement sur mobile
**Écrans :** Grande salle et options. **Appareils :** iPhone 13, iPad. **Captures :** `ip_17_hall.png`, `ip_22_options.png`.

- Grande salle sur iPhone : **2 103 px pour 611 visibles** (3,4 écrans). Le premier écran ne montre que les quêtes, et l'arbre des bonus permanents, la raison d'être de l'écran, commence au 2ᵉ écran.
- Options sur iPhone : 1 589 px (2,6 écrans).
- Les cases à cocher sont désormais saines (22×22, alignées), mais restent sous 44 px. Le libellé entier est cliquable, ce qui compense.

### G1 — Petits défauts
- **1920×1080** (`d19_06_mid`) : le HUD ne grandit pas. Les textes restent à 12–13 px, la barre de construction fait 597 px sur 1920 et la rangée `.ctrls` est minuscule sur un grand écran.
- **1400×860** : l'objectif est tronqué avec une ellipse (« … ou tenez 75 % des terres … », `#h-obj .ot`). L'information est reprise dans le journal.
- **Légende de la carte d'acte** (`d14_03_map`) : encore 18 entrées qui mêlent types de nœuds, objectifs de bataille (Course à l'or, Escorte, Tertre errant) et badges de butin. Sur mobile, elle est cachée derrière « Détails », un bouton de 65×36 px.
- **Lecteur d'écran :**
  - les cartes `.pc` n'ont pas d'`aria-label`, ce qui donne un nom collé sans séparateur : « Commun · Or 1/3Trésor du clan+35 % d'or. » ;
  - les annonces de `#sr` ont un pas de retard au clavier (à chaque mouvement, on entend la case précédente, `kb2.js`) ;
  - Tab passe par `BODY` à chaque boucle (titre, carte et bataille) ;
  - à l'arrivée sur la carte d'acte, le focus reste sur `BODY`.
- **Grammaire** : « +1 éclats de runes » (`d14_24_chron`).

---

## 3. Recommandations

| # | Gravité | Recommandation | Cible | Effort |
|---|---|---|---|---|
| R1 | 3 | HUD tactile pour les tablettes | `@media(pointer:coarse)`, `#board`, `.ctrls` | M |
| R2 | 3 | Démêler `#h-mrank` des alertes, de la barre de boss et des bannières | `#h-mrank`, `body.bossf`, `inAlert()` | S |
| R3 | 3 | Grille pour les lignes de la saga | `#stl li`, `#stl li .strp` | S |
| R4 | 3 | Échap ne doit plus ignorer une récompense | `showModal()` (`data-cancel`), `offerPassives()` | S |
| R5 | 3 | Paysage : carte d'acte et modales compactes | `@media(max-height:500px)`, `#side`, `#mtitle`, `#mcard>.row` | M |
| R6 | 2 | Icônes du HUD visibles en paysage | `#hud-top .stat .ic` dans le bloc ligne 840 | S |
| R7 | 2 | Alléger la pile du bas, fermer l'astuce une fois son but atteint | `#tip`, `tipCheck()`, `#atk` | S |
| R8 | 2 | Bouton de l'alerte qui tient dans son cadre, sans « (X) » au toucher | `#inalert .go`, `inAlert()` | S |
| R9 | 2 | Onglets du codex lisibles | `.ctabs`, `openCodex()` | S |
| R10 | 2 | Suivre l'épreuve de la 3ᵉ étoile | `#h-obj`, `stGoal()`, `storyMenu()`, `storyIntro()` | M |
| R11 | 2 | Raccourcir la séquence de victoire | `surrender()`, `levelEnd()`, `.choices .pc` | M |
| R12 | 2 | Glossaire des monnaies accessible au toucher | `#side .res`, le guide de `openCodex` | S-M |
| R13 | 2 | Grande salle en onglets | `hallMenu()` | S |
| R14 | 1 | Retouches : 1920 px, a11y, tests | voir ci-dessous | S |

**R1 — Tablette.**
- Ajouter `@media (pointer:coarse) and (min-width:561px)` avec :
  - `.ratio button,#atk .ar button{min-width:44px;min-height:44px}` ;
  - `#zoom button{width:44px;height:44px}` ;
  - `#ratio{height:28px}` (le curseur).
- Si `.ctrls` passe en ligne (cas des 768 px), placer `#board` sous `.ctrls` (`top:calc(var(--ht) + 52px)`) ou le limiter à `max-width:calc(100vw - 600px)`.
- En boss (`body.bossf`), afficher le classement en 4 lignes plus « +4 » repliable. Ou bien réutiliser `#h-mrank` du mobile entre 561 et 900 px.

**R2 — `#h-mrank`.**
- Le plus simple : `body.bossf #h-mrank, body:has(#inalert:not(.hidden)) #h-mrank, body.bnr #h-mrank{display:none}`.
- Mieux : intégrer le rang à `#h-obj` comme 3ᵉ ligne courte (« 2ᵉ/4 · Torv 4 % ») et supprimer le `position:absolute`.

**R3 — Lignes de la saga.**
- `#stl li{display:grid;grid-template-columns:24px 1fr auto auto;align-items:center;gap:8px;min-height:44px}`.
- `#stl li .strp{min-height:44px}` et `#stl li .sts{margin:0;white-space:nowrap}`.
- Sous 400 px, passer `.sts` sous le titre (`grid-column:2`) pour garder « Rejouer » à droite.

**R4 — Échap.**
- Dans `showModal()`, ne plus poser `data-cancel` sur les libellés « Ignorer », seulement sur « Retour », « Annuler » et « Fermer ».
- Dans `offerPassives()`, sans bouton d'annulation, Échap peut donner le focus à « Ignorer » et annoncer via `sr()` : « Appuyez sur Entrée pour ignorer et gagner 20 gloire ».
- Après `hideModal()`, si l'on arrive sur la carte d'acte, donner le focus au premier `.node.av`.

**R5 — Paysage, de moins de 500 px de haut.**
- `#mcard #mtitle{font-size:20px;margin:0 0 4px}`.
- `#mcard>.row{padding:6px 12px}`, avec le lien « Ignorer » sur la même ligne que « Relancer ».
- Victoire : replier `.vrec` dans un `<details>` fermé.
- Carte d'acte : `#sc-map{display:grid;grid-template-columns:200px 1fr}` et `#side` en colonne qu'on fait défiler. Ou bien réutiliser le repli « Détails » du portrait, avec `#side` limité à 48 px (Acte, bannières, gloire, argent sur une ligne).

**R6 — Icônes en paysage.** Dans le bloc `@media(max-height:500px) and (orientation:landscape)`, réafficher les icônes `.stat .ic` (24 px) comme en portrait et ajouter « /max » en petit sous l'armée. Le coût est d'environ 30 px de large.

**R7 — Pile du bas.**
- Dans `tipCheck()`, fermer « Étendez-vous » quand `P.tiles` dépasse 2,5 fois sa valeur au départ.
- En paysage, limiter `#tip` à 2 lignes (`-webkit-line-clamp:2`), avec un bouton « Compris » de 44 px seul.
- Masquer `#atk` quand une seule attaque vise les terres libres et que `#tip` est visible.
- Mettre `#atk .ar button` (Retraite) à 44 px de haut sur tactile.

**R8 — Alerte.**
- `#inalert .go{white-space:normal;max-width:120px;line-height:1.2}`, ou le libellé court « Riposter ».
- Dans `inAlert()`, n'ajouter « (X) » que si `!COARSE`.
- Sous 700 px, garder « Vous avez N troupes » dans le titre (« 8 700 contre vos 2 196 »).

**R9 — Codex.** `.ctabs{flex-wrap:wrap}` avec `.ctab{flex:1 1 30%}`, soit 3 onglets par ligne. Ou bien `overflow-x:auto` avec les libellés complets et un fondu à droite.

**R10 — Étoiles.**
- Dans le HUD du mode histoire, ajouter à `#h-obj` une puce « ☆ < 5:00 » qui décompte et devient grise une fois l'épreuve perdue. La donnée existe déjà : `STPAR[c.obj]` et `stGoal(c)`.
- Dans `storyMenu()`, ajouter sous chaque ligne terminée l'épreuve manquante (« manque : gagner en moins de 5:00 »).
- Dans `storyIntro()`, placer `.obj` et `.stgoal` **avant** le récit, ou replier le récit dans un `<details>` sur mobile.
- Remplacer `<span class="sts" aria-label>` par `<span class="sts" role="img" aria-label="…">`.

**R11 — Séquence de victoire.**
- Fusionner la reddition dans la modale de victoire : une ligne par clan avec deux boutons, au-dessus des passifs. Ou au minimum raccourcir `.osub` à une phrase (« Vassaliser : +réputation, +6 argent, +5 % de troupes. Écraser : +gloire, −réputation. »), avec le reste dans le codex « Guide ».
- Sur ordinateur, passer `.choices` en `repeat(auto-fit,minmax(200px,1fr))` et réduire le padding des `.pc`, pour que 4 cartes tiennent sur une ligne à 1400 px.

**R12 — Monnaies.**
- Rendre les tuiles `#side .res > div` focalisables (`tabindex=0`, `role=button`). Au toucher ou au focus, elles ouvrent une bulle d'une phrase (le texte de `title` actuel).
- Ajouter une page « Monnaies » à l'onglet Guide de `openCodex` : or, bois et pierre (bataille), gloire et argent (run), éclats et XP (permanents), étoiles (saga).
- Au marchand et à la victoire, faire précéder chaque montant de l'icône de sa monnaie.

**R13 — Grande salle.** Dans `hallMenu()`, deux onglets « Bonus permanents » (ouvert par défaut) et « Quêtes ». Ou bien placer les quêtes dans un `<details>` replié sous l'arbre.

**R14 — Retouches.**
- À partir de 1700 px de large : `:root{--uis:1.15}` ou `@media(min-width:1700px){#hud-bot .bb{min-width:84px}}`.
- `.pc` : `aria-label` composé de la rareté, du nom et de l'effet.
- `#sr` : annoncer la case **après** le déplacement (le délai est à revoir dans le gestionnaire des flèches, ligne 5716).
- Enlever le `tabindex` de `body`.
- Remplacer « +1 éclats » par `ec>1?'éclats':'éclat'`.
- `tests/kbd.js` : partir d'une terre trouvée par `G.terrain`, comme dans `kb2.js`.
- `tests/a11y.js` : revoir le calcul du fond, qui donne 1,00 partout.

**Ordre conseillé :**
1. R4, R2, R3, R8 et R9 : moins d'une heure chacune, gain immédiat.
2. R1 (tablette) et R5 (paysage), les deux plus gros gains par format.
3. R10 et R11, la clarté des étoiles et de la victoire.
4. R6, R7, R12, R13 et R14.

---

## Annexe : captures citées (`…/scratchpad/bilan3/ux/shots/`)

| Capture | Contenu |
|---|---|
| `pad_06_mid`, `pad_12_boss` | iPad : HUD d'ordinateur, ×3 puis ×2 et ×3 masqués par le classement |
| `ip_07_alert`, `ip_12_boss`, `ip_08_banner` | iPhone : `#h-mrank` sous l'alerte, la barre de boss et la bannière |
| `ip_18_story`, `ip_18b_story_bas`, `d14_18_story` | Menu de la saga : boutons « Rejouer » décalés, étoile cachée |
| `d14_k_winesc` | Après Échap sur la victoire : retour à la carte, passif perdu |
| `il_03_map`, `il_02_clan`, `il_11_win`, `il_17_hall` | Paysage : bandeau de 42 %, modales sans place |
| `il_06_mid`, `il_07_alert` | Paysage : HUD sans icônes, pile du bas, alerte |
| `ip_06_mid`, `ip_05_spawn` | iPhone : pile du bas, consigne « Touchez » |
| `ip_23_codex` | Onglets du codex tronqués |
| `ip_31_storyintro`, `d14_33_storyplay`, `ip_19_chapter` | Intro du chapitre, HUD de la saga sans épreuve, « Chapitre 3 réussi » |
| `d14_09_wintitle`, `d14_10_surrender`, `ip_10_surrender`, `d14_11_win`, `ip_11_win`, `ip_11b_win_bas` | Séquence de victoire |
| `ip_17_hall`, `ip_22_options`, `ip_20_valh` | Grande salle, options, Valhalla sur mobile |
| `d14_03_map`, `d14_05_spawn`, `d14_06_mid`, `d14_07_alert`, `d14_12_boss` | Ordinateur 1400×860 |
| `d19_06_mid` | Ordinateur 1920×1080 : HUD non agrandi |
| `d14_24_chron` | Chronique de fin de saga, « +1 éclats » |
