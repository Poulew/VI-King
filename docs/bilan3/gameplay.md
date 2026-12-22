# Bilan 3 : gameplay, rejouabilité et coopération

Date : 22 décembre 2026. Ce bilan part de `index.html` (6 417 lignes), après les lots 6 à 11. Il reprend le bilan 2 (`docs/bilan2/gameplay.md`) et vérifie ce qui a été appliqué depuis.

Scripts, mesures et captures (hors dépôt) :
- scripts : `/tmp/claude-0/s/659341364885/scratchpad/bilan3/gpjs/` ;
- captures : `/tmp/claude-0/s/659341364885/scratchpad/bilan3/gp/`.

Les scripts :
- `s1.js` et `s1b.js` : 900 cartes d'actes générées par `genActMap`, pour mesurer les types de nœuds, les embranchements et les chemins ;
- `s4.js` : inventaire des passifs, des keystones, des tags et des noms en double ;
- `k1.js` : 3 000 offres de passifs, passées par `rollPassives` puis `ksInject` ;
- `b1.js` : 10 batailles jouées par l'IA (joueur +25 %), suivies de la vraie fonction `levelEnd`, qui déclenche la reddition ;
- `b2.js` : 7 chapitres de la Saga des Titans, joués par l'IA, avec la mesure des étoiles ;
- `r1.js` : l'offre du Ragnarök et le texte de fin de saga ;
- `c1.js` et `c2.js` : la coop simulée côté hôte, avec 1 ou 2 invités factices (`NET.conns`), puis `mpHostMsg` ;
- `lc.js` : une **vraie** partie en coop entre deux onglets, grâce au transport local `?net=local` (BroadcastChannel). On y voit l'écran de l'invité à chaque étape.

Limites. Le joueur simulé est l'IA des bots : il gagne en 70 à 180 s, alors qu'un humain met plutôt 3 à 6 minutes. Les mesures de rythme sont donc des bornes basses. En coop, la bataille elle-même n'a pas été jouée en réseau : seuls les nœuds de carte et les événements l'ont été.

---

## 1. Où en est le jeu

### Ce que les lots 6 à 11 ont réglé (vérifié dans le code)
- **Score des défis** (bilan 2, §2.1) : `runScore` utilise maintenant la gloire gagnée (`gEarn`) et le temps de bataille (`bt`). Seule la première tentative entre au classement (`lbFirst`). « Ignorer » ne rapporte plus de points.
- **Argent** (§2.3) : la formule n'a plus de plafond (`5 + 10·log2(1 + or/500)`). La bannière coûte de plus en plus cher (35, 60, 90, 120). Il y a de nouvelles dépenses : une relique à 150, la veillée à 40, et 7 événements payés en argent. En coop, l'argent est crédité dans une bourse commune.
- **Collections** (§2.4) : un seul tag par passif (0 passif à deux tags, mesuré). Les seuils passent à 4 et 6 pour Croissance, Défense et Assaut. La carte de passif affiche « Croissance 1/4 ».
- **Valeurs aberrantes et doublons de noms** (§2.5 et §2.6) : Fil des Nornes passe à +15 %, Loup solitaire à +12 % / +8 %, Hégémonie à +30 % / +20 %. « Regard du corbeau », « Paix des jarls », « Coffres pleins » et « Muraille de boucliers » sont renommés. Aucun nom de passif, de relique, de modificateur ou de pacte n'est plus en double (mesuré).
- **Personnalités liées au clan** (`CPERS`, 70 % de chances), **événements branchés sur l'argent, la réputation et les reliques** (8 de plus, soit 32 au total), **reddition** et **étoiles** : tout cela est en place.

Le jeu a donc soldé presque tout le bilan 2. Il présente maintenant deux défauts :
1. **la coop est restée en arrière** : la plupart des systèmes des lots 4 à 11 sont désactivés ou ne servent que l'hôte (§3) ;
2. **certains systèmes neufs ne demandent pas encore de vraie décision** : la reddition, les étoiles, la Rencontre, les keystones devenus banals (§2).

### État des modes

| Mode | État | Ce qui manque |
|---|---|---|
| Saga (3 actes + Ragnarök) | Riche : reddition, réputation, pactes, mariage, Rencontre. | Carte à couloirs (§2.1). Le texte sur le Ragnarök est faux (§4). |
| Saga des Titans (11 chapitres) | Étoiles, rejouer un chapitre avec des passifs tirés au hasard. | La 3ᵉ étoile est un chrono dans 10 chapitres sur 11 (§2.4). |
| Raid, défi du jour, défi de la semaine | Score assaini. | Rien de neuf : c'est la saga en plus court. |
| Valhalla | Portails au choix. | Toujours ni événement ni campement. En coop, pas de portails. |
| Coop (campagne et Valhalla) | Choix personnels aux événements, étal par invité, passif au trésor et au campement. | Récompenses multipliées, choix écrasés, invités exclus de 10 systèmes (§3). |

---

## 2. Gameplay solo

### 2.1 Carte d'actes : beaucoup de nœuds, peu de bifurcations (mesuré, 900 cartes)

| Mesure (moyenne par acte) | Valeur |
|---|---|
| Nœuds par carte | 17,1 |
| Chemins complets possibles | 10,2 à 10,8 |
| Nœuds n'ayant **qu'une seule sortie** | **81 %** |
| Sorties par nœud | 1,2 |
| Bifurcations rencontrées sur un chemin (après le départ) | 2,1 (5 % des chemins n'en ont aucune) |
| Batailles sur un chemin (hors boss) | 3,1 |
| Part des chemins qui passent par un marchand / une völva / un trésor | 59 % / 14 % / 30 % |

`genActMap` trace 4 marches qui ne se croisent presque jamais. La carte se lit donc comme **3 couloirs**, et la vraie décision se prend au premier nœud (capture `carte-acte1.png` : le couloir de gauche enchaîne raid, élite, élite, Rencontre, sans aucune sortie). La règle « au moins deux chemins avec une élite » (lot 6) aggrave l'effet : elle crée des couloirs d'élites qu'on prend ou qu'on évite en bloc.

Les nœuds Rencontre (13 % de la carte) ajoutent peu de surprise, car leurs issues sont mal réparties. D'après `enterNode`, en solo :

| Issue d'une Rencontre | Solo | Coop |
|---|---|---|
| Événement | 72,8 % | 76 % |
| Mariage (une fois par acte) | 14 % | 0 % |
| Marchand | 11,6 % | **24 %** |
| Embuscade | **1,6 %** | 0 % |

L'infobulle annonce « événement, mariage, marchand ou embuscade », mais l'embuscade n'arrive presque jamais. Le risque de la Rencontre est donc fictif. En coop, une Rencontre sur quatre devient un marchand, parce que la branche mariage est sautée (`wed` faux) et que sa probabilité retombe sur le marchand.

### 2.2 Keystones : une règle d'exception devenue la norme (mesuré, 3 000 offres)

| Offre | Au moins un keystone (tirage seul) | Après `ksInject` |
|---|---|---|
| Victoire ordinaire (c .72 / r .24 / l .04) | 45 % | **56 %** |
| Trésor | 71 % | 79 % |
| Élite | 81 % | **90 %** |

Il y a 21 keystones sur 98 passifs. Un joueur qui les prend dès qu'il les voit en accumule **7,8 en 15 choix**. Le commentaire de `ksInject` (« souvent légendaires, donc rares ») ne vaut plus : 11 keystones sur 21 sont communs ou rares, et le tirage les propose déjà souvent. Avec 6 à 8 règles qui s'additionnent, chacune perd son caractère de pivot du build, et certaines se contredisent (Tout ou rien avec Muraille de boucliers).

Bug lié : `ksPool` ignore la restriction de **Jarl unique** (« au-delà de 6 passifs, on ne vous propose plus que ceux que vous avez »). `ksInject` et `ksOffer` continuent d'injecter des keystones que le joueur ne possède pas.

### 2.3 Reddition : bonne idée, mal déclenchée (mesuré, 10 batailles)

- **Aucune condition de rapport de force.** `surrSet` prend les 4 plus grands clans encore en vie, quelle que soit leur taille. Exemple mesuré (capture `reddition-1.png`) : à la fin d'une Course à l'or, le joueur tient 19,1 % des terres, et l'« Ordre d'Askel » (25,9 %), les « Sœurs d'Eira » (24,8 %) et les « Loups de Kald » (23,4 %) « déposent les armes ». La fiction ne tient pas, et le bilan 2 proposait un seuil (moins de 25 % de la taille du joueur).
- **Écraser rapporte trop.** `crushG` vaut 8 + tiles/land·60, plafonné à 20 gloire. Dans l'exemple, écraser les 4 clans rapporte 70 gloire, alors que la bataille elle-même en rapporte 18 à 30. Vassaliser rapporte 6 argent et +5 % de troupes à la bataille suivante. Le prix de l'écrasement (réputation −1, et la haine à −2) n'apparaît que plus tard et ailleurs.
- **Le temps mort n'est pas récupéré.** Le bilan 2 voulait un bouton « Exiger la soumission de tous » *pendant* la bataille, pour couper le dernier tiers joué en pilote automatique. Le lot 10 a ajouté une fenêtre *après* la victoire : c'est une fenêtre de plus (3 victoires sur 6 dans l'échantillon), pas une minute de moins.
- « Confirmer mes choix » sans rien cocher épargne les clans sans contrepartie. Cette troisième option existe mais n'est pas expliquée.

### 2.4 Étoiles de la Saga des Titans : trop faciles et trop uniformes (mesuré, 7 chapitres)

- L'IA gagne en 69 à 179 s, alors que les seuils de `STPAR` vont de 210 à 330 s : 3 étoiles dès le premier passage dans 6 chapitres sur 6 (le 7ᵉ affiche d'abord le butin de l'élite).
- La 3ᵉ étoile est un **chrono dans 10 chapitres sur 11**. Seul « La marche du géant » (survie) demande autre chose. On est loin de l'« épreuve propre au chapitre » annoncée par le commentaire et proposée par le bilan 2 (sans port, sans perdre de bâtiment, etc.).
- « Du premier coup » double la victoire chez un joueur compétent. Rejouer un chapitre (`stReplay`) ne rapporte que les étoiles manquantes, et la seule récompense est en éclats (3 par étoile, plus des paliers à 11, 22 et 33). Il n'y a ni cosmétique ni passif de départ. **On a peu de raisons d'y revenir.**

### 2.5 Variété des builds et lisibilité
Points positifs :
- les collections sont maintenant exigeantes (un tag par passif, seuils à 4 et 6) ;
- l'indicateur « Croissance 1/4 » sur la carte rend la collection visible ;
- les descriptions restent courtes (une seule dépasse 110 caractères : Rage du cadet).

Les limites :
- **Chasse** n'a que 6 passifs pour un seuil de 3. Le lot n'a pas ajouté de passifs Chasse ou Mer dans le pool commun, contrairement à la proposition du bilan 2. Il y a de plus une incohérence : `SETS.chasse.need = 2`, mais `SET_NEED.chasse = 3`, et c'est cette dernière valeur qui s'applique.
- Le jeu compte **trois « mariages »** différents : le nœud Mariage (un allié pour l'acte, −25 % de gloire), l'événement « Mariage d'alliance » (Diplomate et Frères d'armes contre −20 gloire), et le mariage créé par la relance de la völva (`rollType`, poids 3). Ils n'ont rien en commun.

### 2.6 Méta-progression et rejouabilité
- **La Grande salle s'épuise.** Les 13 nœuds coûtent 1 040 éclats en tout. Une saga gagnée en rapporte environ 80 (`ecGain`), à quoi s'ajoutent les quêtes et environ 274 éclats d'étoiles. La salle est donc complète après 12 à 15 sagas, et les éclats n'ont **plus aucun usage** ensuite.
- **L'Ascension** (10 niveaux, plus le mode crânes à la carte) est solide. Seul défaut : le niveau 10 s'appelle « Ragnarök », comme l'acte secret, ce qui fait doublon.
- **Le Valhalla** n'a toujours ni événement, ni campement, ni völva : seuls les portails varient d'une vague à l'autre.
- **Les routes marchandes** (`roadWear`, `drawRoads`) sont purement décoratives. Elles n'interagissent avec aucun système, alors que leur fond (Birka, Hedeby, la route de l'Est) appelle un usage en jeu (§6).

### 2.7 Rythme d'une run
Une saga compte environ 13 à 16 batailles : 4 par acte (3,1 sur le chemin plus le boss), et 3 de plus avec le Ragnarök. On y ajoute 2 ou 3 nœuds sans bataille par acte.

Après chaque victoire, le joueur traverse jusqu'à 4 fenêtres :
1. la célébration ;
2. la reddition ;
3. le choix de passif ;
4. une relique ou le butin de l'élite.

Avant le combat s'ajoute parfois le pacte (30 % des combats), qui interrompt aussi la marche vers la bataille. Le jeu a gagné en décisions, mais le passage entre deux batailles est devenu plus long que la décision elle-même. Sans compter les fenêtres, la run tient l'heure annoncée si les batailles durent 3 à 4 minutes.

---

## 3. Audit de la coop

### 3.1 Récompenses multipliées et choix écrasés aux événements (mesuré, `c1.js`)
Depuis le lot 10, chaque joueur fait son propre choix aux événements (`campAs`, `evTry`, `NET.evp`). Mais l'effet de chaque choix s'applique **en entier** à des ressources **communes** : gloire, bannières, `run.boon`, `run.curse` et `run.flags`.

| Événement (hôte + 2 invités, même choix) | Effet mesuré |
|---|---|
| Festin des jarls, « +1 bannière » | Bannières 2 → **5** (+1 par joueur) |
| Tempête sur le fjord, « −1 bannière, légendaire » | Bannières 4 → **1** : chaque invité peut à lui seul coûter une bannière à toute l'équipe |
| Le skalde errant (−20 gloire) puis La saga du skalde (+30 gloire, +1 bannière) | −60, puis +90 gloire et jusqu'à +3 bannières |
| Pierre runique, « +20 gloire » | +20 par joueur |
| Le thing d'hiver : hôte « troupes », invité 1 « or », invité 2 « allié » | `run.boon = 'troops'` : le dernier choix écrase les autres. L'effet s'applique ensuite au seul `G.nations[0]`, donc **à l'hôte** (`startLevel`, lignes 2633 à 2635) |
| Banquet funèbre, Berserkers, Tumulus, Le serment d'Ásgard | La malédiction choisie par **un seul** invité frappe la bataille de tous |

Le message affiché à l'invité (« Votre choix ne vaut que pour vous ») est faux pour toutes les lignes de ce tableau.

### 3.2 Moments réservés à l'hôte, ou sans effet pour les invités

| Moment | Ce que voit l'invité | Problème |
|---|---|---|
| **Völva** | « L'hôte consulte la völva. » (capture `coop-invite-volva.png`) | L'invité ne vote pas et ne gagne rien. Le sacrifice est désactivé. **La relance (`rollType`) peut créer un Mariage en coop** : 63 en 400 relances mesurées, alors que la Rencontre l'exclut. |
| **Mariage** | « L'hôte négocie un mariage. » | L'allié par mariage n'est allié qu'avec l'hôte (`allies {a:0}`), mais les −25 % de gloire touchent la bourse commune. |
| **Pactes** | « Une bataille commence… » | L'hôte choisit seul, et l'invité **n'est jamais informé** du pacte (aucun message réseau). Fil de sang (+20 % de troupes aux rivaux) le frappe pourtant aussi. |
| **Campement** | Un passif parmi 2 | L'hôte choisit entre bannière, forge et charpente. Les éclaireurs et la veillée sont désactivés. L'écart reste acceptable. |
| **Marchand** | Son étal de 3 passifs, payé en gloire | L'invité ne voit pas l'argent commun et ne peut ni relancer, ni acheter une bannière, ni oublier un passif. Seul l'hôte dépense l'argent. |
| **Récompense de victoire** (`campOffer`) | 3 choix | Pas de `ksInject`, pas de choix bonus (tanières, butin, course, skaldes), pas de rare garanti. L'hôte peut avoir jusqu'à 5 choix. « Ignorer » ne donne rien à l'invité, alors qu'il donne +20 gloire à l'hôte. |
| **Reliques** | Un légendaire à la place | `artOffer` sous `COX` donne un passif : l'invité n'a jamais de relique. |
| **Ragnarök** | « L'hôte choisit : l'affronter ou rentrer en héros. » | La décision de fin de run se prend sans vote. Le seuil reste à 2 bannières perdues, alors que la coop commence avec plus de bannières. |
| **Valhalla** | « L'hôte lance le combat. » | **Pas de portails en coop** (`if(!boss&&!run.camp)`), alors que la campagne coop a un vote de carte. |
| **Reddition, réputation, 8 événements du lot 10** | Rien | `surrSet`, `repAdd` et `solo:1` excluent la coop. Toute la boucle « argent, réputation, reliques » du lot 10 est absente de ce mode. |
| **Retraite stratégique, rattrapage** | Rien | Après une défaite contre le boss, il ne reste que « Réessayer » ou « Carte ». `run.rally` n'est pas posé en coop. |
| **Étoiles, maîtrise de clan, Grande salle** | Rien | L'Histoire n'existe pas en coop, et `hallRun` comme `PROF.cm` l'excluent. C'est un choix défendable, mais il faut l'afficher. |

### 3.3 Progression des invités
- **XP** : le client ignore le message `end` de bataille (`o.k==='camp'`, ligne 6116 : `return` sans `gainXP`). Il ne gagne d'XP qu'à la fin de la campagne (250 en cas de victoire, 40 en cas de défaite). L'hôte, lui, en reçoit à chaque bataille par `levelEnd`, puis 250 à la fin. **Un invité gagne environ 4 à 5 fois moins d'XP que l'hôte.**
- **Quêtes** : `qEv('win'|'elite'|'boss'|'kill'|'fast'|'valh')` ne tourne que si `!G.cfg.mp||NET.role==='host'`. Les quêtes des invités n'avancent jamais en coop.
- **Quête « Déclencher un combo en coopération »** : elle est définie dans `QUESTS` et `qEv('combo')` est appelé, mais `combo` ne figure ni dans `QDAY` ni dans `QWEEK`. Cette quête n'est donc **jamais tirée** (contenu mort).

### 3.4 Désynchronisations et attentes
- **« Continuer sans attendre »** (`evTry`) marque les invités en retard comme ayant répondu. Leur choix envoyé plus tard est ignoré en silence, et leur fenêtre d'événement est remplacée par la carte de vote, sans aucun message.
- **Le passif d'un invité n'est pas attendu.** Si une nouvelle fenêtre arrive pendant qu'il choisit (trésor ou campement suivi d'un autre nœud), elle remplace la fenêtre du choix. Dans `lc.js`, la fenêtre de passif du campement a été écrasée par la suivante, et le choix a été perdu sans avertissement. `VOTE.pend` ne protège que la carte de vote.
- **Texte d'attente trompeur** : chez la völva ou chez le marchand, l'invité lit « La prochaine bataille démarrera automatiquement pour vous » (`campWait`).
- **Collections** : un `grant` sous `campAs` déclenche `banner()`, qui est diffusé à tous. La collection d'un invité s'annonce donc en grand chez tout le monde.

---

## 4. Bugs de logique et textes faux (vérifiés)

| # | Constat | Où | Preuve |
|---|---|---|---|
| B1 | **Texte du Ragnarök faux.** À la fin de saga s'affiche « On murmure qu'une saga achevée sans perdre une seule bannière réveille le Ragnarök… », alors que la règle est « 2 bannières perdues au plus » (`ragnaOk`). Le texte s'affiche aussi à un joueur qui vient de **refuser** le Ragnarök (lostB = 1). | `victory` | `r1.js`, captures `saga-fin-lost1.png` et `saga-fin-lost3.png` |
| B2 | La relance de la völva crée des Mariages en coop | `rollType` | 63 sur 400 (`c2.js`) |
| B3 | « bénédiction de la völva : +1 choix » : `run.bless` est lu mais jamais posé (code mort) | `levelEnd`, ligne 4106 | grep |
| B4 | La quête `combo` n'est jamais tirée | `QDAY` / `QWEEK` | grep |
| B5 | `SETS.chasse.need = 2` est ignoré, car `SET_NEED.chasse = 3` s'applique | `setNeed` | code |
| B6 | Jarl unique est contourné par `ksInject` et `ksOffer` | `ksPool` | code |
| B7 | Les récompenses des événements coop sont multipliées par le nombre de joueurs, et `run.boon` est écrasé puis appliqué à l'hôte seul | `showEvent`, `mpHostMsg` (`evp`), `startLevel` | `c1.js` |
| B8 | La reddition est proposée par des clans plus grands que le joueur | `surrSet` | `b1.js`, `reddition-1.png` |
| B9 | Pas d'XP par bataille et pas de quêtes pour les invités | client `end`, `levelEnd` | code |
| B10 | Probabilités de la Rencontre : l'embuscade sort à 1,6 %, et en coop la part du mariage retombe sur le marchand (24 %) | `enterNode` | calcul sur le code |
| B11 | La relance dans `offerPassives` perd le paramètre `rr` | `offerPassives` | code (sans effet visible aujourd'hui) |

---

## 5. Recommandations hiérarchisées

Effort : S (moins d'une heure), M (une demi-journée), L (plus d'une journée).

| # | Recommandation | Fonctions visées | Effort | Impact |
|---|---|---|---|---|
| 1 | Coop : rendre les événements vraiment personnels ou vraiment communs | `showEvent`, `mpHostMsg` (`evp`), `startLevel` | M | Fort (coop) |
| 2 | Coop : donner une part aux invités dans la völva, le pacte, le Ragnarök et le Valhalla | `volvaMenu`, `pactOffer`, `ragnaOffer`, `valhNext` | M | Fort (coop) |
| 3 | Coop : XP, quêtes et récompenses identiques pour les invités | client `end`, `qEv`, `campOffer` | S | Fort (coop) |
| 4 | Reddition : un seuil de rapport de force, un écrasement moins rentable, un bouton *en* bataille | `surrSet`, `surrender`, `checkObjective` | M | Fort |
| 5 | Carte : ajouter des croisements et donner du poids à la Rencontre | `genActMap`, `enterNode` | M | Fort |
| 6 | Keystones : retirer `ksInject` des victoires ordinaires | `ksInject`, `ksPool` | S | Moyen à fort |
| 7 | Étoiles : de vraies épreuves par chapitre, et des récompenses visibles | `STORY`, `stStars`, `stGoal` | M | Moyen (rétention) |
| 8 | Correctifs de textes et de code mort | `victory`, `rollType`, `QWEEK`, `SETS` | S | Moyen (confiance) |
| 9 | Un débouché pour les éclats après la Grande salle | `hallMenu` | M | Moyen (long terme) |
| 10 | Alléger le passage entre deux batailles | `levelEnd`, `enterNode` | S/M | Moyen (rythme) |

**1. Coop : des événements vraiment personnels ou vraiment communs (M).**
*Constat :* §3.1.
*Proposition :* marquer chaque choix d'un drapeau `scope`.
- **Personnel** (passifs, forge, oubli) : on garde `campAs`.
- **Commun** (gloire, bannières, malédiction, `run.boon`) : l'effet n'est appliqué **qu'une fois**, selon la majorité. On réutilise le mécanisme de vote de la carte (`campCast`) et le code mort `evPaint`, qui affiche déjà « N voix ».
- Pour un coût commun (Tempête, Puits de Mímir, Duel) : exiger l'accord de tous, ou faire payer en gloire personnelle.
- `run.boon` devient un dictionnaire par joueur, appliqué à `G.nations[NET.pmap[pid]]` dans `startLevel`.

Il faut aussi corriger le texte affiché à l'invité.

**2. Coop : une part pour les invités (M).**
- **Völva** : chaque joueur reçoit une bénédiction personnelle, ce qui donne enfin un usage à `run.bless` (+1 choix à la prochaine victoire). L'hôte, lui, agit sur la carte.
- **Pacte** : vote à l'unanimité, et diffusion du pacte retenu (`campStatus`, puis `mpInitTo`).
- **Ragnarök** : vote (`campCast` sur deux options).
- **Valhalla** : activer les portails en coop, en passant par le vote existant.
- **Mariage** : exclure `run.camp` dans le poids `mariage` de `rollType`. Ou bien faire de l'époux l'allié de toute l'équipe.
- **Reliques** : laisser `artOffer` proposer de vraies reliques aux invités, rangées dans `run.mpArt[pid]` (un invité les applique déjà à sa nation via `mpPass`).

**3. Coop : la même progression pour tout le monde (S).**
- Dans le message `end` côté client, appeler `gainXP(win?60:20)` (ou la même formule que `levelEnd`).
- Envoyer les `qEv` aux invités (`{t:'camp',s:'q',k}`).
- Ajouter `combo` à `QWEEK`.
- Dans `campOffer`, appliquer `ksInject` et le même nombre de choix que l'hôte (`xch`, tanières, butin).
- Rendre +20 gloire commune à l'invité qui ignore la récompense, ou retirer ce bonus à l'hôte.

**4. Reddition (M).**
- Dans `surrSet`, ne retenir que les clans dont `n.tiles < 0,4 × P.tiles`.
- Rendre `crushG` dégressif (par exemple 12, 8, 5, 3 pour les clans suivants), ou payer l'écrasement en argent, ce qui fait de la reddition une vraie source d'argent.
- Ajouter le bouton de bilan 2 **pendant la bataille** : dès que tous les rivaux restants pèsent moins de 40 % du joueur, « Exiger leur soumission » met fin à la bataille avec une récompense −15 %. Cela coupe le pilote automatique, qui était le but initial.
- Afficher la conséquence (« réputation −2 : ennemi juré, +20 % de troupes ») au survol d'« Écraser ».

**5. Carte d'actes (M).**
- Dans `genActMap`, ajouter 2 ou 3 arêtes croisées par carte entre colonnes voisines (sans croisement visuel). Cible : 40 % des nœuds avec deux sorties.
- Placer une élite sur un nœud qui **a** une sortie de repli, plutôt que sur une colonne entière.
- Rencontre : embuscade à 12 % (« Les draugr sortent du brouillard »), et en coop, rendre la part du mariage aux événements plutôt qu'au marchand.

**6. Keystones (S).** Supprimer `ksInject` sur les victoires ordinaires. Le garder seulement pour le trésor et le boss, avec au plus un keystone injecté par acte. Faire respecter Jarl unique dans `ksPool`. Cible : 20 à 25 % des offres ordinaires avec un keystone, et 3 ou 4 keystones par run.

**7. Étoiles (M).**
- Une 3ᵉ étoile propre à chaque chapitre, définie dans `STORY` (`star:{d,f}`). Exemples :
  - « sans port » pour Prendre la mer ;
  - « sans allié » pour Les clans des glaces ;
  - « titan abattu par un drakkar » pour l'Hydre ;
  - « aucune ville perdue » pour Fáfnir ;
  - « soumettre 3 hameaux » pour Le fjord d'Eyra.
- Garder le chrono comme étoile de **maîtrise** (une 4ᵉ étoile cachée, avec un seuil bas).
- Récompenses : un emblème tous les 6 étoiles, et à 33 étoiles un passif de départ choisi pour la saga.

**8. Correctifs de textes (S).**
- `victory` : écrire « Une saga achevée en perdant 2 bannières au plus réveille le Ragnarök », et ne pas l'afficher si le joueur vient de le refuser.
- `run.bless` : le brancher (voir le point 2) ou le supprimer.
- `SETS.chasse.need` : à supprimer.
- `campWait` : un texte neutre (« L'hôte agit sur la carte »).
- Renommer l'Ascension 10 (par exemple « Fimbulvetr »).
- Fusionner les trois mariages : garder le nœud, et renommer l'événement « La dot du jarl ».

**9. Débouché des éclats (M).** Une fois la Grande salle complète, ouvrir un « Mur des sagas » de cosmétiques et de variantes de départ (clan sans bannière, départ en Acte II, etc.). L'idée du Futhark (§6) peut aussi servir de puits d'éclats.

**10. Rythme (S/M).**
- Fusionner la reddition dans la fenêtre « Victoire ! » : une ligne par clan, au-dessus des cartes de passif.
- Afficher le pacte **sur la carte**, au survol du nœud, au lieu d'interrompre la marche vers le combat. On décide alors en choisissant son chemin.

### Ordre conseillé
1. Les correctifs S en un lot : 3, 6, 8, plus le seuil de `surrSet` (une partie du point 4).
2. La coop : 1, puis 2.
3. La profondeur solo : 5, puis le reste du point 4, puis 10.
4. La rétention : 7, puis 9.

---

## 6. Idées de contenu à fond viking

**1. Le Thing de l'acte (M).** Entre deux actes, les jarls se réunissent à la pierre de loi. Le joueur choisit **une loi** parmi trois pour l'acte suivant. Exemples :
- « Paix de la moisson » : pas d'élite, mais +1 Rencontre ;
- « Droit du plus fort » : élites ×2, gloire ×1,3 ;
- « Loi de l'hospitalité » : chaque campement soigne aussi la réputation.

Les clans qui vous estiment (+2) votent pour vous : la réputation sert enfin *entre* les batailles. En coop, c'est un vrai vote, ce qui règle une partie du point 2.
*Fonctions :* `completeNode` (branche boss), `genActMap` (paramètres de loi), `repBest`.

**2. Le Danegeld et les routes de Birka (M).** Les routes marchandes (`roadWear`) deviennent un enjeu. Une route usée entre deux comptoirs ennemis peut être **pillée** (+argent, réputation −1 envers les deux clans) ou **protégée** (+1 réputation, tribut en fin de bataille). À la reddition, un clan vassalisé verse un **Danegeld** d'argent pendant les 2 batailles suivantes, au lieu des 6 argent d'un coup. La reddition devient une décision économique et les routes ont enfin un rôle en jeu.
*Fonctions :* `roadWear`, `tradeTick`, `surrender`.

**3. Holmgang, le duel judiciaire (S/M).** Quand un clan juré (réputation −2) affronte le joueur, il peut lancer un **holmgang** : un duel de champions résolu en 10 s sur une petite zone de la carte (troupes engagées contre troupes). Victoire : le clan se soumet et sa haine s'éteint. Défaite : −1 bannière. En coop, deux joueurs peuvent régler un désaccord de vote par holmgang amical, ce qui donne une saveur au départage des égalités.
*Fonctions :* `startLevel` (mini-objectif), `repWorst`, `campVCheck`.

**4. Les einherjar tombés (M).** Chaque bannière perdue laisse un **héros tombé**, nommé d'après la bataille (« Ulfr, tombé au gué de Kald »). Au campement, on peut lui offrir des **funérailles en drakkar** (+1 passif rare lié à l'objectif de sa mort) ou le laisser aux **Valkyries** : il rejoint le mode Valhalla comme renfort de départ de la prochaine partie. Les défaites deviennent un récit, et le Valhalla est relié à la saga.
*Fonctions :* `levelEnd` (défaite), menu du campement dans `enterNode`, `valhNext`, et `chron` pour le récit.

**5. Le Futhark gravé (L, méta).** 24 runes à graver dans la Grande salle, une par exploit rare : un boss sans perte, une collection de palier 6, le Ragnarök en Ascension 5, 3 étoiles « épreuve »… Chaque rune débloque une **variante de départ** (Fehu : +60 argent, Thurisaz : départ avec un keystone, Hagalaz : hiver partout mais gloire ×1,2). On en équipe 2 par run. Cela offre un puits d'éclats sans fin, donne des objectifs à long terme, et fait des étoiles et des sagas des clés plutôt que des compteurs.
*Fonctions :* `hallMenu`, `newRun`, `ACH`.

---

## 7. Métriques à suivre
- **Coop** : l'écart d'XP entre hôte et invités par campagne (cible : moins de 10 %), et la part des choix d'événement dont l'effet est vraiment personnel.
- **Reddition** : le rapport moyen entre la taille du clan qui se rend et celle du joueur (cible : moins de 0,4), et la part de « Vassaliser » (cible : 35 à 65 %).
- **Carte** : la part de nœuds à deux sorties (cible : 40 %), et le taux d'embuscade parmi les Rencontres (cible : 10 à 15 %).
- **Keystones** : le nombre de keystones pris par run (cible : 3 ou 4).
- **Étoiles** : la part des chapitres avec 3 étoiles au premier passage (cible : moins de 30 %).
