# Bannières de Givre : prise en main, ergonomie, accessibilité et mobile

*Axe UX du bilan. Joué le 21/12/2026 avec Playwright (Chromium), localStorage vide et astuces activées, en cliquant réellement dans l'interface. Formats testés : 1400×800, 1920×1080 et 390×844 tactile. Aucun fichier du dépôt n'a été modifié.*

Les captures sont dans `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/` et les scripts dans `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/` (`battle.js`, `camp.js`, `win.js`, `misc.js`, `a2.js`, ainsi que les copies `t_a11y.js`, `t_kbd.js` et `t_mob.js` des tests du dépôt, qui écrivent leurs png ici).

---

## 0. Résultats des tests automatiques

| Test | Résultat |
|---|---|
| `tests/a11y.js` (copie) | **Propre.** Aucun problème de contraste sur les textes DOM et aucun bouton sans nom accessible. Les cibles qui font moins de 44 px ne se trouvent que sur ordinateur : boutons du HUD de 44×40, zoom de 38×38, Retraite de 64×38. Sur mobile, seul le curseur `#ratio` (90×16 px) est trop petit. |
| `tests/kbd.js` (copie) | **Le parcours complet au clavier fonctionne** : titre, carte, modale, Échap, choix du départ aux flèches puis Entrée, aide avec `?`, retour du focus sur le canvas. Aucune erreur JavaScript. |
| `tests/mob.js` (copie) | OK sur mobile et sur ordinateur (`win:true` en course). |
| Contrôles complémentaires (`a2.js`) | `lang="fr"`. Le focus reste piégé dans les modales (0 sortie sur 40 Tab), qui ont `role=dialog` et `aria-modal`. Les zones `aria-live` sont nombreuses (#sr, #log, #inalert, #offer…). Le canvas a `role=img` et un `aria-label` mis à jour en direct (« Vous tenez 1 % des terres avec 1702 troupes… »). `prefers-reduced-motion` est respecté. Un seul titre (h1) sur l'écran titre. |

**Ce que ces tests ne voient pas.** Les textes dessinés dans le canvas (noms de villages, effectifs) échappent à la mesure, tout comme les superpositions d'éléments et le sens des libellés. La suite du rapport porte sur ces points.

---

## 1. Forces

1. **Un socle d'accessibilité rare pour un jeu canvas.** Le jeu se pilote entièrement au clavier, avec un curseur de carte (flèches, Maj+flèches, Entrée, D pour la diplomatie, X pour contre-attaquer). Un lecteur d'écran a de quoi suivre : le canvas a un libellé vivant et `#sr` décrit la case survolée. Le focus est bien visible (contour doré de 3 px) et piégé dans les modales. Les options proposent la taille du texte en 3 niveaux, des frontières épaisses, la réduction des animations, un rendu allégé et le « toucher deux fois pour attaquer » (`x_02_options.png`).
2. **L'objectif est visible en permanence.** Le bandeau du haut montre le chapitre, l'objectif, une barre de progression et la trêve. Le briefing (`d_04_st0.png`) et la fiche de nœud (`w_05_node.png`) détaillent objectif, terrain, difficulté, récompense, butin, prime et coût de la défaite : c'est clair et bien structuré.
3. **Le survol explique l'action.** Le texte suit le curseur : « Plaine · Terre libre — Clic : vous étendre », « Clic : attaquer (847) · clic droit : diplomatie ». En phase de départ, la raison d'un refus est donnée (« Trop près du tertre sacré »).
4. **La diplomatie est lisible.** Le menu du clic droit (`w_09_ctx.png`) affiche les probabilités chiffrées (33 %, 63 %), le coût en or et une phrase d'aide.
5. **L'écran de défaite en campagne est pédagogique** (`w_11_end.png`) : durée, pic de terres, principal assaillant et un conseil adapté au cas.
6. **Le parcours d'entrée est bien guidé.** Un badge « COMMENCER ICI » marque le mode histoire. Le choix du clan affiche l'axe, la difficulté de prise en main, les + et −, et la maîtrise (`d2_01_clan.png`). Les astuces sont contextuelles, avec « Compris » et « Masquer les astuces ».
7. **Les textes s'adaptent au tactile** : « Touchez une terre libre » au lieu de « Cliquez », et la mention des touches 1 à 9 disparaît (`m_08_play.png`).
8. **Raccourcis.** Les lettres sont affichées sur chaque bouton de construction (C, F, T…), ce qui apprend les raccourcis naturellement, et l'aide donne une table complète (`x_03_help.png`).

---

## 2. Frictions, classées par gravité

Échelle : **4** = bloque ou fait abandonner, **3** = majeur, **2** = gênant, **1** = cosmétique.

### Gravité 4

**F1. La défaite du mode histoire n'explique rien.** C'est pourtant le mode recommandé aux nouveaux joueurs.
`d2_13_end.png` affiche seulement : « Votre clan a été anéanti… retentez le chapitre. » Il n'y a ni durée, ni assaillant, ni conseil, alors que la campagne les donne (`w_11_end.png`). De plus, la bannière d'événement « COLÈRE DE THOR » reste affichée derrière la modale et laisse croire qu'elle est la cause. Dans ma partie, je suis passé de 22,6k troupes et 18 % des terres (`d2_12_mid.png`) à 0 en quelques dizaines de secondes, avec 7 684 or jamais dépensés, sans aucun avertissement du type « vous perdez du terrain vite ».
→ Le joueur ne sait pas pourquoi il a perdu (H9 de Nielsen). C'est le premier contact avec l'échec.

**F2. Surcharge d'alertes simultanées en milieu de partie.**
Dans `d2_12_mid.png` (1400×800), trois éléments masquent le centre de la carte en même temps : le bandeau rouge « Ligue de Torv vous attaque : 3747 », le titre géant « VALLÉE DE HVAL VOUS PRÊTE SERMENT » qui recouvre l'étiquette de la Ligue, et la proposition d'alliance en bas. S'y ajoute à gauche une pile de 7 notifications empilées. Ces notifications recouvrent le bouton ×3 et le bord de la carte, et mêlent sur un même pied des informations sans enjeu (« Une caravane rapporte 88 or ») et des menaces.
→ L'attention ne sait pas où aller (Von Restorff, H8). Les messages vitaux se noient.

### Gravité 3

**F3. Les astuces masquent les commandes.**
La bulle d'astuce s'ouvre en haut à gauche, exactement sur les boutons Pause, Routes, Son, Musique, Journal et Aide (`d2_05_play0.png`, `w_09_ctx.png`). Avec le texte « Très grande », elle cache aussi ×1, ×2 et ×3 (`a_01_xl_battle.png`). Le bouton Pause est donc inaccessible pendant que le jeu explique quoi faire.

**F4. Sur mobile, la carte n'a plus de place.**
Sur mobile (`m_08_play.png`, `a_mob_battle.png`), le HUD du haut occupe 227 px et celui du bas 152 px, soit **45 % des 844 px**. Le classement des rivaux est masqué (`display:none`), donc on ne voit ni qui mène ni avec quel score. L'objectif est tronqué (« ou tenez 75 … »). La barre de construction fait 885 px de large pour 382 px visibles : Autel, Bûcheron, Mine, Drakkar, Météore et Ragnarök sont hors écran sans aucun indice de défilement. Une astuce ou une proposition d'alliance cache encore environ 100 px de plus (`m_09_ctx.png`).

**F5. Le vocabulaire des troupes est contre-intuitif.**
- « Peu de troupes : croissance lente » s'affiche à 0 troupe avant même le début, puis à 781 sur 9 729 (`d2_07_exp3.png`). La règle d'OpenFront (la croissance culmine vers la moitié du maximum) n'est jamais expliquée. Le conseil n'apparaît que dans le texte de défaite (« N'envoyez pas tout… »).
- S'étendre sur une terre libre produit « **Vous attaquez** les terres libres » avec un bouton « Retraite » (`d2_07_exp3.png`).
- Les nombres se multiplient sans légende : au survol « Bourg de Rök (493) — Clic : attaquer (2198) », sur la carte deux pastilles « ⚔2224 » et « ⚔1200 » (`d2_11_attack.png`), et un « 1299 » sur les tanières. On ne sait pas lequel est la défense, ce qu'on envoie ou ce qui est déjà engagé.
→ Il est difficile de répondre à la question « combien j'envoie et est-ce assez ? ». Le « ≈ 847 troupes » du curseur Envoyer est bien présent, mais rien ne le compare à la défense de la cible.

**F6. Jargon et nombre de choix sur la carte d'acte.**
La légende compte **20 types de nœuds** : Conquête, Siège, Régicide, Événement, Campement, Inconnu, Butin ×3, Escorte, Raid, Tertre sacré, Course, Élite, Marchand, Trésor, Vǫlva, Course à l'or, Tertre errant, Mariage (`w_04_map.png`). Chaque nœud porte en plus un petit badge de butin de 16 px. Seuls les nœuds disponibles ont une étiquette texte. Sur mobile, la légende est cachée derrière « Détails » et seuls 3 nœuds sont nommés (`m_04_map.png`). La Grande salle évoque des « vagues du Valhalla », un mode qui n'apparaît nulle part dans le menu (`x_04_hall.png`).
→ Loi de Hick et H2 : trop d'options, et des mots que le joueur ne connaît pas encore.

**F7. Toute la barre de construction est montrée dès la première bataille.**
Onze bâtiments sont visibles dès l'écran de départ, dont 3 verrouillés (`d_05_st1.png`), chacun avec un coût en trois ressources. Seuls Ville, Fort et Comptoir sont utiles pour comprendre le jeu. L'astuce sur l'or n'arrive qu'après plusieurs centaines d'or accumulés (`d2_09_buildhover.png`). Dans ma partie perdue, 7 684 or n'ont jamais été dépensés, et aucun rappel du type « vous avez de quoi bâtir 20 villes » n'est apparu.

### Gravité 2

**F8. Les textes dessinés sur la carte ne grandissent pas.** Noms de hameaux, effectifs, « Comptoir de Rök 422 » : ils font environ 8 à 9 px à 1400×800 et ne suivent pas l'option « Taille du texte » (`a_01_xl_battle.png`). Seuls les noms de nations sont lisibles.

**F9. La mise en page s'adapte mal aux formats extrêmes.**
- **1920×1080, carte d'acte** (`w_04_map.png`) : la carte occupe environ 980 px, décalée, avec environ 320 px vides à droite.
- **1400×800** : la carte d'acte est coupée en bas (nœud de départ en bas à gauche, boutons Son et Musique de la colonne coupés, `v_02_after0.png`). Les 4 cartes de présentation de l'écran titre sont sous la ligne de flottaison (`d_01_title.png`).
- **En bataille à 1400×800** : la carte ne fait que 870×550 px, avec des marges noires à gauche et à droite.

**F10. Les consignes de la phase de départ sont trompeuses.**
- Sur mobile, le bandeau dit « Au clavier : flèches puis Entrée » (`m_07_spawned.png`).
- Après avoir posé son clan, le survol de sa propre case indique toujours « Clic : naître ici » (`d2_04_spawned.png`).
- Le bouton « LANCER LA BATAILLE », grisé avant le choix, se confond visuellement avec le bandeau.

**F11. L'écran de victoire est ambigu.**
- La 3ᵉ carte (« Amélioration · Ville niv. II », `v_01_win.png`) paraît grisée ou désactivée alors qu'elle se choisit.
- Le texte de victoire compresse beaucoup d'informations sur deux lignes (« (0:21) · +30 gloire. butin : gloire ×2. … +40 XP de clan. Succès : … »).
- « Ignorer (+20 gloire) » se lit comme le choix par défaut.

**F12. Le « pic de terres » de l'écran de défaite semble faux.** Il affiche 0,0 % et 0,1 % alors que le joueur tenait 0,8 à 1,3 % au départ (`w_11_end.png`, `m_11_end.png`). Le pic ne semble mis à jour qu'à la conquête de cases, pas au départ. À vérifier dans le code.

**F13. Le texte de défaite en campagne crée des doutes.** « Vous perdez une bannière (reste 2) » : le joueur ne sait pas que 0 bannière met fin à la run tant qu'il n'a pas lu la carte « Gardez vos passifs », placée sous la ligne de flottaison. La « Rancune » est annoncée sans être expliquée.

### Gravité 1

- **F14.** Sur ordinateur, les cibles mesurent 44×40, 38×38 (zoom) et 64×38 (Retraite). C'est conforme au minimum AA de 24 px mais pas aux 44 px de l'AAA. Sur mobile, le curseur Envoyer fait 16 px de haut et se manipule mal au pouce.
- **F15.** Aucun mode daltonien. Les nations se distinguent par le rose, le rouge, le violet et le bleu. Les écussons donnent une redondance partielle, mais les territoires adjacents rose et rouge (`d2_12_mid.png`) restent difficiles à distinguer pour un joueur deutéranope.
- **F16.** Sur mobile, l'appui long sur un ennemi (que l'aide annonce pour la diplomatie) n'a pas ouvert le menu dans mon test CDP (`m_09_ctx.png`). Le code ne déclenche l'appui long que sur certaines cases. À vérifier sur un vrai appareil.
- **F17.** Le libellé « Clan du Glouton » en bas à droite de la barre de construction est coupé ou isolé, et on ne voit pas s'il s'agit d'un bouton (`d_05_st1.png`).

---

## 3. Clarté des informations critiques

| Question du joueur | Réponse actuelle | Note |
|---|---|---|
| Quel est mon objectif ? | Bandeau permanent, barre de progression, briefing | **Bonne.** Tronqué sur mobile et en très grand texte. |
| Combien de troupes j'envoie ? | « Envoyer 30 % ≈ 847 troupes » et « attaquer (847) » au survol | **Correcte.** Rien ne compare cet envoi à la défense de la cible ni n'indique la chance de réussite. |
| Combien ça coûte ? | Coût or, bois et pierre sur chaque bouton, effet au survol | **Correcte sur ordinateur.** Au toucher, pas de survol, donc l'effet n'est pas visible. |
| Pourquoi j'ai gagné ? | Raison en une phrase et récompenses | **Correcte**, mais dense. |
| Pourquoi j'ai perdu ? | Campagne : stats et conseil. Histoire : rien | **Insuffisante** (F1). Aucune alerte de déclin pendant la partie. |
| Qui est en tête ? | Classement à droite | **Bonne sur ordinateur, absente sur mobile.** |

---

## 4. Recommandations priorisées

| # | Recommandation | Élément | Impact | Effort |
|---|---|---|---|---|
| R1 | Reprendre le bloc « Durée / Pic / Principal assaillant / Conseil » de la campagne dans la défaite du mode histoire. Fermer les bannières d'événement quand la modale de fin s'ouvre. | modale de fin (mode histoire), `#bossbanner` / titre d'événement | Très fort | Faible |
| R2 | Ajouter une alerte de déclin pendant la partie : si les terres baissent de plus de 30 % en 20 s, afficher « Vous perdez du terrain face à X — Contre-attaquer (X) / Proposer une alliance ». Ajouter aussi un rappel « or inutilisé » au-delà de 1 000 or. | `#inalert`, `#tip` | Très fort | Faible à moyen |
| R3 | Ne garder qu'**une** bannière centrale à la fois, avec une file d'attente et la priorité attaque > offre > annonce. Limiter les notifications de gauche à 3 (les autres vont au journal) et les décaler pour ne jamais couvrir les boutons. Classer les messages par gravité : menace rouge en haut, information grise qui disparaît en 3 s. | `#log`, bannières, `#offer` | Fort | Moyen |
| R4 | Ancrer les astuces au-dessus de la barre de construction ou à côté de l'élément concerné, jamais sur la colonne de boutons. | `#tip` | Fort | Faible |
| R5 | Sur mobile : regrouper le HUD du haut sur une ligne (armée, or, terres, objectif en version courte), mettre les boutons secondaires (son, musique, routes, ×½) derrière un menu « ⋯ » et afficher un mini-classement (rang et meilleur rival). Rendre la barre de construction repliable, avec un indice de défilement (fondu et chevron) ou sur deux lignes. Faire passer le curseur Envoyer à 44 px de haut, ou ajouter des boutons 25/50/75/100 %. | `#hud-top`, `#side`, `#builds`, `#ratio` (≤ 480 px) | Fort | Moyen |
| R6 | Afficher dans le survol et le menu d'attaque « Envoi 847 contre défense 2198 → insuffisant / juste / large ». Donner une légende aux pastilles ⚔ (« en route : 1200 »). | `#hover`, pastilles d'attaque | Fort | Faible à moyen |
| R7 | Clarifier les mots : « Vous vous étendez » plutôt que « Vous attaquez les terres libres » ; « Rappeler » plutôt que « Retraite » quand il s'agit de terres libres. Remplacer « Peu de troupes : croissance lente » par une jauge indiquant la zone de croissance optimale (« Idéal : 40–60 % du max ») et expliquer la règle dans une astuce dès la 1ʳᵉ minute. | jauge d'armée, `#log` | Fort | Faible |
| R8 | Dévoiler la barre de construction progressivement : en chapitre 1, seulement Ville, Fort et Comptoir, puis les autres bâtiments au fil des chapitres avec une astuce de déblocage. Masquer les bâtiments verrouillés plutôt que les griser. | `#builds`, mode histoire | Moyen à fort | Moyen |
| R9 | Carte d'acte : regrouper la légende en 4 familles (Batailles, Élites et boss, Haltes, Butins), placer une étiquette texte sous chaque nœud atteignable et expliquer « Vǫlva », « Tertre » et « Mariage » au premier affichage. Remplacer « vagues du Valhalla » par une quête existante, ou annoncer le mode. Centrer ou étirer la carte à 1920 px et la faire tenir à 800 px de haut. | `#sc-map`, `#side`, Grande salle | Moyen | Faible à moyen |
| R10 | Appliquer `OPT.uis` aux étiquettes du canvas (noms, effectifs) et prévoir un minimum de 11 px. | rendu des labels sur la carte | Moyen | Faible |
| R11 | Phase de départ : retirer « Au clavier… » sur le tactile, remplacer le survol de sa propre case par « Votre départ — touchez ailleurs pour changer » et faire pulser « LANCER LA BATAILLE » une fois le départ posé. | bandeau `#spawnbar`, `#hover` | Moyen | Faible |
| R12 | Écran de victoire : rendre la carte d'amélioration aussi contrastée que les passifs, découper le récapitulatif en liste (durée, gloire, XP, succès) et mettre « Ignorer » en lien discret. | modale de victoire | Moyen | Faible |
| R13 | Corriger le calcul du « Pic de terres » pour qu'il compte les cases de départ. | `G.peak` | Faible | Très faible |
| R14 | Ajouter une option daltonienne (palette Okabe-Ito et motifs de hachures par nation) et porter les boutons du HUD à 44×44. | Options, palette des nations | Moyen pour les joueurs concernés | Moyen |
| R15 | Tester l'appui long et le double toucher sur un vrai téléphone (iOS et Android), et ajouter un bouton « Diplomatie » dans la fiche d'un peuple touché pour ne pas dépendre du geste. | gestion tactile du canvas | Moyen | Faible |

**Ordre conseillé :** R1, R2, R4, R7, R11 et R13 sont rapides et soulagent tout de suite la prise en main. Viennent ensuite R3, R5 et R6, les plus gros gains d'ergonomie. Enfin R8, R9, R10, R12, R14 et R15 en finition.

---

## Annexe : captures citées

| Capture | Contenu |
|---|---|
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d_01_title.png` | Écran titre, 1400×800 |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d_04_st0.png` | Briefing du mode histoire |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d_05_st1.png` | Phase de départ |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_01_clan.png` | Choix du clan |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_04_spawned.png` | Départ posé |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_05_play0.png` | Début de partie (astuce sur les boutons) |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_07_exp3.png` | Expansion |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_09_buildhover.png` | Construction |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_11_attack.png` | Attaque |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_12_mid.png` | Surcharge d'alertes |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/d2_13_end.png` | Défaite du mode histoire |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/w_04_map.png` | Carte d'acte, 1920×1080 |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/w_05_node.png` | Fiche de nœud |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/w_09_ctx.png` | Menu de diplomatie |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/w_11_end.png` | Défaite en campagne |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/m_04_map.png` | Carte d'acte sur mobile |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/m_07_spawned.png` | Phase de départ sur mobile |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/m_08_play.png` | Bataille sur mobile |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/m_09_ctx.png` | Proposition d'alliance sur mobile |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/m_11_end.png` | Défaite sur mobile |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/a_mob_battle.png` | Mesures du HUD mobile |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/a_01_xl_battle.png` | Texte « Très grande » en bataille |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/v_01_win.png` | Victoire et choix de passif |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/v_02_after0.png` | Carte d'acte après victoire, 1400×800 |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/x_02_options.png` | Options |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/x_03_help.png` | Aide et commandes |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/x_04_hall.png` | Grande salle |
| `/tmp/claude-0/s/659341364885/scratchpad/bilan/ux/shots/x_06_mp.png` | Jouer entre amis |
