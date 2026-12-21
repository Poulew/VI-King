# Bilan 2 — Ergonomie, UX, accessibilité et compréhension

*Testé le 21/12/2026 avec Playwright (Chromium) en cliquant réellement dans l'interface, avec un localStorage vide (premier joueur) et aussi sans astuces. Formats : ordinateur 1400×800, iPhone 13 en portrait (390×664 utiles) et en paysage (750×342 utiles). index.html n'a pas été modifié.*
*Captures : `/tmp/claude-0/s/659341364885/scratchpad/bilan2/ux/shots/` (préfixes `d_` pour l'ordinateur, `m_` pour le portrait, `l_` pour le paysage). Scripts : `s1.js` à `s8.js` et `common.js`, dans le dossier parent.*

---

## 0. Tests du dépôt

| Test | Résultat |
|---|---|
| `kbd.js` | OK : parcours titre, carte, modale, Échap, départ aux flèches, aide, retour sur le canvas. Aucune erreur JS. |
| `mob.js`, `panel.js` | OK (`win:true` sur mobile et sur ordinateur, panneau d'attaque correct). |
| `a11y.js` | **Faux positifs nouveaux** : l'écran GAME à 1400 px liste environ 50 contrastes entre 1,9 et 2,8 (`#h-tr`, `#h-gold`, les boutons ×1…). Cause : le test joue 500 ticks en mode auto, la partie est gagnée et `body.celebrate` (lot 3) fait disparaître le HUD en fondu (`opacity:0`). Mon audit refait en milieu de partie, sans victoire, est propre sur ordinateur. Sur mobile, il ne reste que les libellés masqués volontairement (`.lbl` à 0 px). |
| Petites cibles (ordinateur) | Retraite 64×38, zoom 38×38, curseur 110×16, boutons 25/50/75/100 de 34×30. Sur mobile, tout fait 44 px (lot 5 tenu). |

## 1. Ce que les lots 1 à 5 ont réglé (vérifié)

- **Défaite du mode histoire** : on y trouve maintenant la durée, le pic de terres et un conseil (`d_29_storylose.png`). Le pic de terres est juste (2,6 à 5,1 %, contre 0,0 % avant).
- **Alerte d'attaque** : un bandeau rouge unique en haut de la carte annonce « 3 clans vous attaquent : 12.0k soldats · … · Vous avez 2467 troupes » (`d_30_alert.png`). Il est lisible et ne recouvre plus les commandes.
- **Prévision au survol** : « Clic : attaquer (1504) · large : ≈ 203 / 496 cases » (`d_11_ctx.png`). Les intentions ennemies sont visibles sur la carte (« Ses drakkars sont en mer », « Reprend des forces »).
- **Astuces sur ordinateur** : la bulle est centrée en haut de la carte et ne masque plus la colonne Pause, Son, etc. (`d_07_play0.png`).
- **Histoire, chapitre 1** : seuls Ville, Fort et Comptoir sont proposés (`d_28_storyplay.png`), ce qui rend la barre très claire.
- **HUD mobile** : 2 lignes, menu « ⋯ » à 12 boutons de 44×44 (`m_31_more.png`), boutons 25/50/75/100, « Bâtir ▾ » et chevron `›` pour indiquer le défilement (`m_09_mid.png`).
- **Options** : le mode daltonien (Okabe-Ito et hachures) est présent et bien expliqué (`d_20_options.png`).

## 2. Problèmes nouveaux ou restants

Gravité : **4** bloque, **3** majeur, **2** gênant, **1** cosmétique.

### G4 — Le téléphone en paysage est injouable
`l_05_spawn.png` (750×342) : la mise en page compacte du lot 5 ne s'applique que sous `@media(max-width:560px)`. En paysage, c'est donc le HUD d'ordinateur qui s'affiche : `#hud-top` fait 196 px de haut, `#hud-bot` commence à y=91 et fait 251 px de haut, la barre de construction passe sur 2 lignes et `#log` sort de l'écran (y=−33). **Aucun pixel de carte n'est cliquable** et mon script ne trouve aucune case de départ (`doSpawn` renvoie `null`). La carte d'acte en paysage (`l_03_map.png`) consacre 37 % de la hauteur à `#side`. Beaucoup de joueurs tournent leur téléphone pour un jeu de carte.

### G3 — Superpositions créées par le HUD mobile (portrait)
- **`#h-mrank` recouvre le titre du bandeau de départ** : « Choisissez [4ᵉ sur 4 / En tête : Jarls…] point de départ » (`m_05_spawn.png`). En partie, il masque aussi le nom et l'intention d'un rival (« Ligue de Torv / Reprend des forces », `m_10_hoverenemy.png`).
- **`#tip`, `#hover` et `#log` occupent la même bande** au-dessus de `#hud-bot` (tip en y=422–508, log en y=438–509). Résultat : la prévision « juste : ≈ 37 / 500 cases » du lot 2 est **invisible sur mobile**, cachée sous l'astuce (`m_10_hoverenemy.png`).
- L'astuce « Étendez-vous » reste affichée après que le joueur s'est étendu (40 s de jeu, 435 cases). Elle ne se ferme qu'avec « Compris ».

### G3 — Choisir sur mobile demande de longs défilements
Les cartes `.choices .pc` passent en une colonne de 220 px environ (icône de 64 px, beaucoup de marge) :
- **Victoire** (`m_14_win.png`) : le récapitulatif occupe le premier écran, un seul passif est visible et **le seul bouton à portée du pouce est « Ignorer (+20 gloire) »**. La correction R12 du premier bilan n'a pas été appliquée et le risque est pire sur mobile.
- Marchand : 1 992 px de défilement (`m_24_shop.png`). Grande salle : **3 531 px** (`m_21_hall.png`). Valhalla : un portail par écran (`m_26_valh2.png`).
- Choix du clan (`m_02_new.png`) : les 10 boutons remplissent l'écran et la fiche du clan (les + et −, le passif) est sous la ligne de flottaison. On peut « Mener ce clan » sans l'avoir lue.

### G3 — Phase de départ : consignes toujours inexactes (R11 du bilan 1, non traitée)
- Sur tactile, `#sp-t` dit encore « **Cliquez** sur une terre libre. **Au clavier : flèches puis Entrée.** » (`m_06_spawned.png`). Le code concerné est la ligne `if(G.phase==='spawn')$('#sp-t').textContent=…`.
- Sur ordinateur, une fois le départ posé, sa propre case affiche toujours « Vous · Clan du Glouton — **Clic : naître ici** » (`d_06_spawned.png`).
- Sur mobile, `#spawnbar` se place au centre de la carte et en cache environ un tiers, justement là où l'on cherche une terre (`m_05_spawn.png`).

### G2 — Clavier et lecteur d'écran : les bâtiments trop chers disparaissent
`#builds .bb` reçoit l'attribut `disabled` quand l'or manque. Dans mon parcours, 8 bâtiments sur 11 étaient `disabled` : **Tab ne s'y arrête pas** (TAB : « Envoyer 100 % → Cabane de bûcheron → Mine → clanchip »). Leur coût et leur effet, qui ne sont donnés que par `title`, sont donc inaccessibles au clavier et au lecteur d'écran. De plus, sur mobile, le focus tombe sur `BODY` à chaque tour de Tab.
Dans les options sur mobile, les cases à cocher sont écrasées par le flex : elles font 8 à 15 px de large au lieu de 22 et ne sont pas alignées (« Mode daltonien » fait 10×22, `m_20_options.png`).

### G2 — Trop de monnaies, et un récapitulatif de victoire en bloc
On compte **or, argent, gloire, éclats, XP de clan, bois et pierre** : 7 unités. La victoire les mélange dans un seul paragraphe : « (0:21) · +15 gloire. course éclair : +1 choix · butin : +1 choix. Votre trésor de guerre (80 or) rapporte +6 argent pour les services du marchand… +40 XP de clan. Succès : Guerre éclair. » (`d_14_win.png`). L'« argent » ajouté au lot 4 n'est expliqué qu'au marchand (`d_24_shop.png`).

### G2 — Jargon sans définition dans les nouveaux écrans
- Portails du Valhalla : « Escorte », « Tertre errant », « Régicide » s'affichent sans une ligne d'explication (`d_26_valh2.png`). La carte d'acte, elle, a sa fiche de nœud.
- Défaite : « la prochaine bataille portera le modificateur **Peste** » (`m_15_lose.png`), sans en dire l'effet.
- L'alerte d'attaque navale seule (3 flottes) cache le bouton : aucune action n'est proposée (`d_30_alert.png`, `bt.hidden=!L.length`).

### G2 — Ordinateur 1400×800 : barre tronquée et espace perdu (en partie le F9 du bilan 1)
- `#builds` a un `scrollWidth` de 784 pour 733 px visibles : Ragnarök est coupé à droite et **aucun chevron** ne le signale (le chevron n'existe que sur mobile, `d_09_mid.png`).
- En campagne, les 11 bâtiments restent affichés dès la 1ʳᵉ bataille, dont 3 grisés (« port requis », « autel requis »). Le dévoilement progressif ne s'applique qu'au mode histoire.
- La carte de bataille fait toujours 870×550 px sur 1400×800. La carte d'acte coupe le boss en haut et les nœuds de départ en bas (`d_03_map.png`).

### G1 — Petits défauts
- La puce « Hiver » apparaît en double dans `#h-obj` : la puce `G.winter` et la puce de saison `seasonAt`, ce qui donne 3 lignes d'objectif sur mobile (`m_09_mid.png`).
- Le journal répète « Trop près du tertre sacré. » ×3, sans regroupement (`d_09_mid.png`).
- La coop n'a pas pu être testée au-delà de l'écran d'accueil : PeerJS est bloqué par le réseau du bac à sable. Le message d'échec est clair (`d_23_lobby.png`).

---

## 3. Recommandations hiérarchisées

| # | Gravité | Recommandation | Effort | Impact |
|---|---|---|---|---|
| R1 | 4 | Mise en page paysage mobile | M | Très fort |
| R2 | 3 | Démêler `#h-mrank`, `#tip`, `#hover` et `#log` sur mobile | S | Fort |
| R3 | 3 | Cartes de choix compactes sur mobile, « Ignorer » hors du pouce | M | Fort |
| R4 | 3 | Phase de départ : textes tactiles, case posée, bandeau en bas | S | Moyen à fort |
| R5 | 2 | Bâtiments focalisables (`aria-disabled`) et cases à cocher saines | S | Fort (a11y) |
| R6 | 2 | Récapitulatif de victoire en liste et glossaire des monnaies | S-M | Moyen à fort |
| R7 | 2 | Expliquer objectifs, modificateurs et menaces navales | S | Moyen |
| R8 | 2 | Barre de construction d'ordinateur : chevron et dévoilement en campagne | S | Moyen |
| R9 | 2 | Agrandir la carte de bataille et ajuster la carte d'acte à 800 px | M | Moyen |
| R10 | 1 | Retouches : « Hiver » en double, journal ×N, test a11y | S | Faible |

**R1 — Paysage mobile.** Ajouter `@media (orientation:landscape) and (max-height:500px)` qui reprend le bloc `max-width:560px` en l'adaptant :
- `#hud-top` sur une seule ligne de 40 px (armée, or, terres, objectif court) ;
- `.ctrls` replié derrière `#b-more` ;
- `#hud-bot` sur une ligne de 48 px (25/50/75/100 et `#b-bfold`), avec `body.bfold` actif par défaut pour que `#builds` s'ouvre en tiroir au-dessus de la carte ;
- `#board` caché au profit de `#h-mrank` ;
- `#side` (carte d'acte) en colonne de gauche de 220 px plutôt qu'en bandeau.

À défaut, en attendant : un voile « Tournez votre téléphone » plutôt qu'un écran injouable. Vérifier au minimum que `doSpawn` trouve une case visible à 750×342.

**R2 — Couches du HUD mobile.**
- Placer `#h-mrank` dans le flux de `#h-obj` (une 3ᵉ ligne courte « 2ᵉ/4 · Ulfr 3 % ») au lieu d'un `position:absolute` à droite, ou le masquer tant que `G.phase==='spawn'`.
- Sous 560 px, regrouper `#tip`, `#hover` et `#log` dans une seule pile flex en colonne posée sur `#hud-bot`, avec la priorité **hover > alerte > astuce > journal**. Ou plus simple : `body:has(#hover:not(.hidden)) #tip{display:none}` sur tactile.
- Fermer automatiquement une astuce quand son but est atteint (« Étendez-vous » quand `P.tiles` dépasse le double de sa valeur de départ).

**R3 — Modales de choix sur mobile.**
- Sous 560 px, `.choices .pc` passe en ligne : icône `.med` de 36 px à gauche, `em`, `b` et `span` à droite, padding de 10 px, soit environ 90 px par carte au lieu de 220. `.choices.htree` utilise des onglets par branche plutôt que trois colonnes empilées.
- Victoire : déplacer « Ignorer (+20 gloire) » en lien discret à la fin de la liste et replier le récapitulatif dans un `<details>` (voir R6).
- Choix du clan : grille de clans en 3 ou 4 colonnes, icône seule et nom, avec la fiche du clan **au-dessus** du bouton « Mener ce clan ».

**R4 — Phase de départ.**
- `#sp-t` : choisir le verbe avec `TOUCH ? 'Touchez' : 'Cliquez'` et n'ajouter « Au clavier… » que si `G.kbd`.
- Dans le texte de survol, si `G.phase==='spawn' && G.owner[G.hover]===0`, afficher « Votre départ — touchez ailleurs pour changer » et faire pulser `#b-start` une fois activé.
- Sur mobile, ancrer `#spawnbar` en bas, au-dessus de `#hud-bot`, plutôt qu'à `ht+10`.

**R5 — Accessibilité des bâtiments et des options.**
- Dans la boucle `#builds .bb` de `hudUpdate`, remplacer `disabled` par `aria-disabled="true"` avec la classe `.poor` ou `.lock` déjà existante. Bloquer l'action dans le gestionnaire de clic et annoncer via `sr()` : « Ville : 300 or, il vous manque 120 ».
- Transformer le `title` en `aria-describedby` vers un texte caché (coût et effet).
- Enlever `tabindex` du `body` sur mobile.
- Dans les options, donner `flex:none;width:22px;height:22px` aux `input[type=checkbox]` de `#mcard`.

**R6 — Monnaies et victoire.**
- Le récapitulatif de victoire devient une `<dl class="kv">`, comme la défaite : Durée, Gloire (+15, avec ses bonus en sous-ligne), Argent (+6), XP (+40), Succès.
- Chaque monnaie reçoit une icône et une info-bulle d'une phrase (« Argent : l'or rapporté de vos batailles, dépensé chez le marchand »), réutilisée sur `#side .res`, au marchand et à la victoire.
- À terme, fusionner « argent » et « or » sous le nom « butin d'or ».

**R7 — Expliquer.**
- Ajouter `OBJ[o].d` sous le nom dans les cartes de portail de `valhHall` et `MODS[k].d` dans le texte de défaite (« Peste : … »).
- Dans `inAlert`, si seules des flottes arrivent, afficher un bouton « Voir la côte menacée » qui centre la caméra sur le point de débarquement, plus le conseil « un fort sur la côte ».

**R8 — Barre de construction sur ordinateur.**
- Étendre le fondu et le chevron `#hud-bot::after` du mobile à tout `#builds` dont le `scrollWidth` dépasse la largeur visible, ou réduire `.bb` à 64 px sous 1500 px.
- En campagne, appliquer la classe `slock` (déjà prévue) aux Drakkar, Météore et Ragnarök tant que leur prérequis manque, et pour les premières runs (`PROF.xp` faible) aux Garde, Autel, Bûcheron et Mine aussi.

**R9 — Place de la carte.**
- En bataille, faire calculer l'ajustement (`applyView`/`fit`) sur la zone libre entre la colonne `.ctrls` et `#board` plutôt que sur un cadre fixe, pour viser environ 1100×600 à 1400×800.
- Carte d'acte : limiter `#mapin` à `calc(100vh - 40px)` en hauteur, ou dézoomer pour que le boss et les départs tiennent dans l'écran.

**R10 — Retouches.**
- Ne pas afficher la puce de saison quand `G.winter` est vrai.
- Dans `log()`, fusionner un message identique au précédent en « … ×3 ».
- Dans `tests/a11y.js`, ajouter `G.onEnd=()=>{}` ou réduire à 200 ticks pour auditer un HUD visible.

**Ordre conseillé :** R2, R4, R5 et R10 (rapides), puis R1 et R3 (les plus gros gains mobiles), puis R6, R7, R8 et R9.

---

## Annexe : captures citées (dossier `…/scratchpad/bilan2/ux/shots/`)

| Capture | Contenu |
|---|---|
| `l_05_spawn.png`, `l_03_map.png` | Paysage 750×342 : départ impossible, carte d'acte |
| `m_05_spawn.png`, `m_06_spawned.png` | Mobile : mini-classement sur le bandeau, consignes « Cliquez » et « clavier » |
| `m_09_mid.png`, `m_10_hoverenemy.png` | Mobile : « Hiver » en double, prévision cachée par l'astuce |
| `m_14_win.png`, `m_24_shop.png`, `m_21_hall.png`, `m_26_valh2.png` | Mobile : cartes de choix en une colonne |
| `m_02_new.png` | Mobile : fiche du clan hors écran |
| `m_15_lose.png`, `d_29_storylose.png` | Défaites : récapitulatif présent, modificateur non expliqué |
| `m_20_options.png`, `m_31_more.png` | Options mobiles, menu « ⋯ » |
| `d_06_spawned.png` | « Clic : naître ici » sur sa propre case |
| `d_09_mid.png`, `d_11_ctx.png`, `d_30_alert.png` | Ordinateur : barre tronquée, diplomatie, alerte navale |
| `d_14_win.png`, `d_13_wincel.png` | Victoire : titre plein écran, récapitulatif en bloc |
| `d_24_shop.png`, `d_21_hall.png`, `d_26_valh2.png` | Marchand, Grande salle, portails |
| `d_28_storyplay.png` | Histoire, chapitre 1 : 3 bâtiments |
| `d_03_map.png`, `d_04_node.png` | Carte d'acte à 1400×800, fiche de nœud |
| `d_23_lobby.png` | Coop : échec PeerJS (réseau du bac à sable) |
