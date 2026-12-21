# Bilan gameplay, rejouabilité et fun : Bannières de Givre

Date : 21 décembre 2026. Ce bilan s'appuie sur la lecture de `index.html` (5 888 lignes), sur les docs `rapport-amelioration.md` et `equilibrage-simulation.md`, sur des captures headless (`cap/`) et sur trois simulations neuves :

| Simulation | Fichier | Volume |
|---|---|---|
| Valeur marginale de chaque passif (acte II, conquête, IA joueur +25 %, base de 4 passifs au hasard + le passif testé) | `ps_*.json` (n = 10 par passif), `pb_*.json` (n = 30 de plus pour 19 passifs) | 1 150 batailles |
| Runs complètes approchées (chemin au hasard, passif au hasard parmi 3, sans marchand ni événements) | `rs_*.json` | 20 runs, 2 par clan |
| Vérification d'un bug de données | `skald.js` | — |

Le joueur simulé est l'IA des bots. Elle ignore la diplomatie, la construction fine et les pouvoirs. Les écarts mesurés sont donc **relatifs**, et ils sous-estiment les passifs « actifs ». La marge d'erreur est d'environ ±15 points à n = 10 et d'environ ±8 points à n = 40.

---

## 1. Lecture des trois boucles

**Boucle courte : la bataille (1 à 2,5 min de jeu).** On place sa capitale, on s'étend sur les terres libres pendant la trêve, puis on attaque les voisins en dosant la part de troupes envoyée. La croissance suit `0.12 + 3.4·p·(1−p)`, avec un pic à 50 % du maximum : comme dans OpenFront, **doser son armée** est la vraie compétence. Autour de ce cœur viennent se greffer :
- 8 bâtiments et 3 ressources ;
- les drakkars, la diplomatie, les monstres, les tanières et les trolls ;
- les météores, les pouvoirs de titans et les reliques-pouvoirs ;
- 10 objectifs, 10 modificateurs, 4 saisons et 10 boss avec mécaniques propres.

**Boucle moyenne : la run (3 actes, environ 20 nœuds).** Une carte façon Slay the Spire de 6 rangées plus un boss par acte. On y trouve 11 types de nœuds, 3 bannières (les vies, 5 au maximum), une monnaie unique (la gloire), un passif à choisir parmi 3 après chaque victoire, des reliques (ART), des pactes des Nornes avant 30 % des combats, et un acte IV secret (Ragnarök) si l'on finit sans perdre de bannière.

Selon la simulation, une run dure **environ 32 minutes de bataille pure**, soit 40 à 50 minutes avec les menus. Elle compte 14 à 26 nœuds, dont environ 30 % hors combat. C'est la bonne fourchette du genre (Slay the Spire : 45 à 70 min).

**Boucle longue : la méta-progression.** Elle comprend :
- l'XP de clan, qui débloque des passifs et des événements par niveau ;
- les succès, qui débloquent des passifs et des cosmétiques ;
- les victoires de campagne ;
- l'Ascension à paliers, avec crânes ;
- la maîtrise par clan, sur 3 paliers ;
- les quêtes du jour et de la semaine ;
- la Grande salle : 6 améliorations, 565 éclats au total ;
- le blason (couleurs, emblèmes, formes, styles) ;
- le codex et les chroniques, le défi du jour, le défi de la semaine et un classement.

Une run gagnée rapporte environ 60 à 70 éclats. La Grande salle est donc **terminée en 8 à 10 runs**.

### Boucle centrale en une phrase (protocole evaluating-game-ideas)
> Le joueur choisit un nœud sur la carte, puis dose ses troupes pour arracher des terres aux clans IA sous un objectif et des modificateurs donnés. Une victoire donne un passif (1 sur 3) et de la gloire. Une défaite coûte une bannière. Le but est de terrasser trois boss ; on échoue en perdant toutes ses bannières.

---

## 2. Grille d'évaluation (adaptée du skill evaluating-game-ideas)

Le barème du skill est orienté marché mobile (monétisation, viralité). Il est repris ici en partie : on note sur 5 ce qui compte pour un roguelite web solo et gratuit. Les comparables viennent de la connaissance du genre et non d'une collecte de chiffres en direct : **hypothèse non vérifiée** sur les positions de marché.

| Critère | Note | Raison fondée sur une observation |
|---|---|---|
| Profondeur de la boucle courte | 4/5 | Le dosage des troupes (croissance en cloche), la contre-attaque qui absorbe une offensive, les 10 objectifs et les boss à mécaniques font beaucoup mieux qu'OpenFront en solo. |
| Variété réelle entre runs | 2/5 | 60 passifs, mais la plupart sont des multiplicateurs (`m.growth*=1.2`…). La simulation montre qu'un petit noyau « croissance / troupes max / défense » domine (§4). |
| Méta-progression | 3/5 | Elle est très large (XP, succès, maîtrise, quêtes, Ascension, cosmétiques), mais la Grande salle est mince et ne fait que donner de la puissance. |
| Clarté des objectifs | 4/5 | Le bandeau d'objectif, les bulles des nœuds et les récompenses visibles sont bons. En revanche, 11 types de nœuds et plus de 20 icônes de légende sur la carte, c'est lourd. |
| Rythme | 3/5 | Une run de 40 à 50 min, c'est bien. Mais l'acte I est gratuit, l'acte II est un mur, et le boss de l'acte III devient une boucle de réessais (§5). |
| Juice et fun | 4/5 | Les passes J1 à J18 sont faites. Prendre un clan, gagner, voir l'or arriver : les retours sont lisibles (cf. `cap/05_battle120.png`). |
| Écart avec la concurrence | 4/5 | Personne ne marie le « territorial.io » à une carte de run façon Slay the Spire dans le navigateur. Le thème viking et les titans sont cohérents. |
| **Total** | **24/35** | **GO, à condition d'aiguiser la variété des builds.** |

Notes complémentaires demandées par le skill pour un jeu existant :
- **Distance à un MVP publiable :** environ 0. Le jeu est jouable et complet. Ce qui manque relève de l'équilibrage et de la profondeur, pas de fonctionnalités.
- **Parties réutilisables :** toutes (moteur de bataille, carte, modes, réseau).

### Comparables

| Référence | Ce qu'elle fait mieux | Leçon pour Bannières de Givre |
|---|---|---|
| OpenFront / territorial.io | Des humains en face : la lecture de l'adversaire crée la tension. | Les bots suivent un seuil et une part fixes (`aiThink`), ils sont prévisibles. Il faut leur donner des **personnalités lisibles**. |
| Slay the Spire | Chaque carte change *comment* on joue. Les reliques cassent des règles. Le retrait de cartes est un choix fort. | Trop de passifs ne font que changer *combien*. |
| Into the Breach | Les intentions ennemies sont affichées, chaque tour est un puzzle. | Montrer la **prochaine cible** des clans (télégraphie) rendrait la défense active. |
| Northgard | Les clans ont des mécaniques uniques, on construit sur un territoire en cases. | Les uniques sont là. Il manque qu'ils changent l'**ordre des priorités** du joueur. |
| Bad North | Des batailles courtes et lisibles, une méta d'îles, la perte permanente d'unités. | Les bannières pourraient être **des héros nommés** plutôt que de simples vies. |
| Balatro | Des synergies multiplicatives explosives, des jokers qui changent la façon de compter. | Les collections (SETS) ne donnent que +12 à +20 %. Il faut des **combos qui cassent le plafond**. |

### Failles chez les concurrents à exploiter
1. OpenFront n'a pas de progression solo : ici, la run solo *est* le produit.
2. Les roguelites de deck sont statiques à l'écran. Ici, la carte bouge et le clip muet de 3 s (une vague de couleur qui avale un clan) se lit tout seul.

### Arrêt de l'expérience (métriques à suivre dès qu'il y a de vrais joueurs)
- Le taux d'abandon au premier mur de l'acte II.
- La part de runs gagnées en A0 : la cible est de 25 à 40 %.
- Le taux de prise de chaque passif quand il est proposé : un passif pris plus de 70 % du temps est trop fort, un passif pris moins de 15 % du temps est mort.
- Le nombre de runs avant la première victoire.

---

## 3. Densité de décisions en bataille

**Bon.** Les décisions significatives sont réelles :
- quelle frontière attaquer, et avec quelle part ;
- quand attaquer, en gardant la croissance au pic de 50 % ;
- contre-attaquer une offensive entrante (elle absorbe et annule) ;
- où poser un fort, une ville, un comptoir ;
- accepter ou rompre une alliance ;
- quand lancer un pouvoir ;
- quelles tanières raser.

L'objectif change les priorités :
- **Tertre :** tenir une zone.
- **Escorte :** ouvrir un couloir.
- **Trésor :** jouer l'économie.
- **Régicide :** viser une cible.

**Limites :**
- **Une fois la boule de neige lancée, la fin de bataille devient du clic.** Dans la capture à 120 s, le joueur tient 39 % des terres avec 62 000 troupes contre 18 000 : on ne décide plus rien, on attend. Dans OpenFront, c'est l'humain d'en face qui crée le retournement. Ici, rien ne le crée.
- **Les bots ne télégraphient rien.** Défendre est réactif (une alerte « X vous attaque »), pas anticipé. Il n'y a pas de lecture d'intention à la Into the Breach.
- **Les bâtiments sont un « achat obligatoire » plus qu'un choix.** Dix boutons de construction (`cap/04_battle30.png`), dont 3 verrouillés, mais aucune tension de placement hors fort et port. La plupart se posent « quelque part ».
- **La part envoyée est un réglage global (30 % par défaut) que peu de joueurs toucheront.** Or c'est le levier principal de la compétence.

## 4. Variété réelle entre runs : passifs, synergies, builds

### Résultats de simulation (acte II, conquête, n = 40 : base 65 %)

| Passif | Rareté | Victoires | Lecture |
|---|---|---|---|
| Fil des Nornes | L | **98 %** | Légendaire de méta, et son malus (−50 % de troupes au départ) ne compte pas. |
| **Loup solitaire** | **R** | **95 %** | **Un rare de niveau légendaire.** Son malus (« aucune alliance ») ne coûte presque rien. |
| Hégémonie | L | 90 % | Un pur multiplicateur. |
| Cœur de givre | R | 75 % | Un rare fort, son malus (bateaux lents) est hors-sujet sur la plupart des cartes. |
| Pionniers, Espions, Saga, Citadelle, Valkyries, Roi-marchand, Berserkers, Levée en masse, Trésor | — | 48 à 65 % | Neutres. |
| Úlfhéðnar, Corbeaux de Huginn, Serment de sang | — | 38 à 42 % | Les malus pèsent plus que les bonus pour l'IA. |
| Chants de skalde | R | 35 % | **Bug, voir ci-dessous.** |
| Haches affûtées | R | 32 % | Attaques moins chères, mais aucun gain mesurable : **à revérifier avec un humain.** |

À n = 10 (tableau complet dans `ps_*.json`), les passifs « actifs » (Chasseurs, Tribut, Pèlerins, Thing) ressortent neutres ou faibles. C'est attendu, puisque le bot ne s'en sert pas. Mais ils ont aussi **peu de chances de briller chez un humain**, car leur effet est un pourcentage sur une action secondaire.

**Lecture d'ensemble :**
- Les multiplicateurs **croissance / troupes max / défense** dominent.
- Ceux d'**attaque** (vitesse, coût) n'aident pas.
- Comme la croissance est en cloche et que les bots ont des seuils fixes, « tortue puis raz-de-marée » est la stratégie dominante. Prendre tout ce qui dit « croissance », « troupes » ou « défense » est presque toujours correct.

**Bug confirmé (données) :** deux passifs partagent l'id `skald` :
- `Chants de skalde`, rare, ligne 1003 ;
- `Skaldes de guerre`, légendaire, ligne 1016.

`PBY.skald` pointe sur le légendaire. Choisir le rare donne donc l'effet du légendaire (`m.skald=1`, et le remboursement de 20 % ne s'applique **jamais**). Le légendaire, étant `u:1`, n'est ensuite plus proposé. La vérification (`computeMods({skald:1})` donne `refund:0, skald:1`) est dans `skald.js`.

**Synergies :**
- Les collections (3 passifs d'un même tag, puis 5) donnent des bonus de 12 à 25 %, et les tags sont attribués par **regex sur le texte**. Les synergies sont donc accidentelles plutôt que construites.
- Le tirage pondère ×2 les tags déjà possédés, ce qui aide à converger, mais vers « plus de la même chose ».
- Les vrais changeurs de règle sont peu nombreux : Jarl unique, Thing, Vengeance, Économie de raid et Skaldes de guerre. C'est la bonne direction, il en faut 3 fois plus.

**Builds émergents possibles aujourd'hui :** Mer (Narval + Armada + Valkyries + Jörmungandr), Or (Pie + Roi-marchand + Andvari), Chasse (Garm + Úlfhéðnar). Ils existent sur le papier, mais rien ne garantit que la run les propose, et leur plafond reste sous celui du simple « Hégémonie + Nornes + Loup solitaire ».

## 5. Rythme d'une run et difficulté

Résultats des 20 runs simulées (IA +25 %, sans marchand ni événements, donc pessimiste) :
- 3 victoires sur 20 ;
- 6 runs meurent à l'acte II, 11 à l'acte III ;
- **14 runs sur 17 meurent devant un boss, en enchaînant « B- B- B- B- »**.

Exemple Berg : `c+ s c- s c+ t B+ c+ c+ c+ c+ c+ c B- B- B- B-`.

- **Le boss en échec est une impasse.** On réessaie le même boss avec la même build, sans nouveau passif, sans autre nœud accessible. Chaque réessai coûte une bannière. Les bannières accumulées pendant l'acte ne servent donc qu'à **perdre 3 à 4 fois de suite le même combat**. C'est le pire moment de la run en termes de fun : une répétition sans décision.
- L'acte I est presque gratuit (90 à 100 % selon la doc d'équilibrage). La première demi-heure d'une run apprend peu et engage peu.
- Il y a beaucoup de sources de bannières : camp, marchand, boss, Festin, Banquet funèbre, saga du skalde, Grande salle, maîtrise. Les vies sont abondantes, ce qui dilue la tension sur les nœuds ordinaires.

## 6. Nœuds hors combat

- **Événements (24, dont 2 chaînes) :** l'écriture est bonne et dans le ton. Mais presque tous les choix échangent les **trois mêmes monnaies** (gloire, bannière, passif). Peu d'événements touchent la carte (« la völva » le fait : purifier ou relancer), le réseau de clans (réputation) ou la bataille suivante (bienfaits « Thing »). Ce sont les meilleurs : il en faut davantage.
- **Marchand :**
  - les prix (35 / 70 / 130) et les services (bannière, relance, retrait) sont corrects ;
  - mais la gloire sert à tout. Le choix « passif ou bannière » est donc toujours résolu par « suis-je en danger ? ».
- **Campement :** il offre quatre options, dont Éclaireurs (choisir le boss, +30 %), qui est excellente. « Recoudre une bannière » reste le choix par défaut.
- **Völva, mariage, pactes, trésor, raid :**
  - ce sont de bonnes idées, mais chaque système est petit ;
  - le joueur voit 11 types de nœuds et 20 icônes de légende (`cap/02_map.png`) sans que chacun change vraiment sa façon de jouer.

## 7. Clans

Les 10 clans ont un axe, un malus et une règle unique. C'est la meilleure part de la rejouabilité. Mais :
- **Plusieurs uniques sont passifs** (Ours : rage automatique ; Chouette : immunité à l'hiver ; Renne : croissance quand on est petit). On les *subit* plus qu'on ne les *joue*.
- **Les uniques actifs** (Corbeau : démasquer ; Narval : raid d'or ; Garm : apprivoiser les meutes ; Berg : pierre des forts) sont ceux qui changent les priorités. Ce sont aussi ceux que le bot exploite mal (Castor 30 %, Garm 33 % dans la doc), donc la difficulté perçue sera plus juste chez un humain.
- **Il n'y a ni deck ni pool de passifs propre à chaque clan.** Un Narval et un Ours tirent dans les mêmes 60 passifs, et les runs convergent.

## 8. Modes

| Mode | Atout | Faiblesse |
|---|---|---|
| Saga des Titans (12 chapitres) | Une vraie introduction narrative, les titans sont spectaculaires et les pouvoirs sont gagnés. | Linéaire, sans rejouabilité après la fin. |
| Campagne | C'est le cœur du jeu. | Voir §4 et §5. |
| Raid (1 acte) | Des sessions de 20 min. | Une version raccourcie, sans identité propre. |
| Valhalla (vagues infinies) | Du score, un marchand toutes les 3 vagues, un boss toutes les 8. | Peu de choix entre les vagues (pas de carte). Le plafond d'éclats (60) le rend peu rentable. |
| Défi du jour / de la semaine | Graine fixe, règles de semaine (Bannière de verre, Terre ferme…), classement. | Les classements dépendent d'un backend (Supabase). |
| Coop à rôles (Jarl, Skalde, Forgeron, combos) | Les rôles et les combos à 5 s sont excellents pour le fun social. | Seulement 3 rôles et 4 combos. La coop hérite du problème des passifs génériques. |

## 9. Ce qui amuse, ce qui ennuie

**Amuse :**
- la vague de couleur qui avale un clan, avec le bandeau « X tombe » ;
- les boss à mécanique (hydre qui se divise, Loki, Hel) ;
- les titans ;
- les combos de coop ;
- les pactes des Nornes (risque contre récompense) ;
- les éclaireurs qui laissent choisir le boss.

**Ennuie :**
- la fin de bataille gagnée d'avance ;
- choisir « +20 % de croissance » pour la 5e fois ;
- les réessais en boucle sur un boss ;
- l'acte I trop facile ;
- la gloire comme réponse à tout.

## 10. Risques de stratégie dominante

1. **La tortue économique** : empiler croissance, troupes max et défense (Loup solitaire, Hégémonie, Nornes, Cœur de givre), puis un raz-de-marée vers 90 s.
2. **« Toujours recoudre une bannière »** au campement, puis réessayer le boss à l'infini.
3. **La gloire stockée pour des bannières** au marchand, ce qui annule les défaites.
4. **Les bots à seuil fixe** : attendre qu'un clan lance une offensive, puis le punir quand il est sous son seuil. Le schéma est appris en quelques runs et ne change jamais.

---

## 11. Recommandations priorisées

Effort : S (moins d'une heure), M (une demi-journée), L (plus d'une journée).

| # | Recommandation | Impact | Effort |
|---|---|---|---|
| 1 | **Corriger l'id dupliqué `skald`** : renommer le rare (`skald` en `chant`, par exemple) et migrer les sauvegardes. | Moyen (un passif mort, un légendaire bloqué) | S |
| 2 | **Rééquilibrer les valeurs aberrantes** : Loup solitaire passe en légendaire ou à +15 % / +15 % ; Fil des Nornes avec un malus qui mord (par exemple −20 % de croissance au lieu de −50 % de troupes de départ) ; Haches affûtées et Serment de sang à revoir. | Fort | S |
| 3 | **Refaire l'échec contre un boss** (§5). | Fort | M |
| 4 | **Passifs keystones ×3** (§5). | Très fort | M/L |
| 5 | **Télégraphie des intentions et personnalités de bots** (§5). | Fort | M |
| 6 | **Retournements de fin de bataille** (§5). | Fort | M |
| 7 | **Pools de passifs par clan et uniques actifs** (§5). | Fort | M |
| 8 | **Deux monnaies et une économie de bannières plus rare** (§5). | Moyen | M |
| 9 | **Acte I plus mordant, acte II plus doux** : rapprocher les deux actes pour lisser la marche. | Moyen | S |
| 10 | **Grande salle à choix plutôt qu'à puissance** (§5). | Moyen | M |

### Détail et justification des idées de refonte

**1. Échec contre un boss : retraite stratégique (refonte).** Après une défaite contre le boss, le joueur ne réessaie plus en boucle :
- il recule d'une rangée et joue un nœud de « reconquête » (combat avec passif garanti), ou un campement réduit ;
- le boss garde ses blessures, par exemple −15 % de troupes par échec.

*Pourquoi :* 14 runs simulées sur 17 meurent dans une boucle « B- B- B- » sans aucune décision. C'est le pire moment d'une run, alors que Slay the Spire met toujours un choix avant la mort.

**2. Keystones : 15 passifs qui changent une règle (fonctionnalité).** Cible : 20 % du pool, contre 8 % aujourd'hui. Exemples :
- « Vos offensives ne s'arrêtent jamais d'elles-mêmes, mais coûtent la croissance » ;
- « Les hameaux vous rejoignent au lieu d'être pris » ;
- « Chaque fort est une capitale de repli » ;
- « La part envoyée est fixée à 100 %, mais la croissance est triplée sous 20 % » ;
- « Les alliances vous donnent la vision et le contrôle des offensives alliées ».

*Pourquoi :* c'est la leçon de Slay the Spire et de Balatro. La rejouabilité vient de règles qui changent *comment* on joue, pas *combien*. Les 5 keystones actuels sont les passifs les plus intéressants du jeu.

**3. Collections construites (refonte des SETS).** Les tags doivent être attribués à la main, avec un palier 3 qui *change une règle* et non +15 %. Exemple pour la Mer : « les débarquements créent un port gratuit ».

*Pourquoi :* aujourd'hui les tags viennent d'une regex sur le texte, et les synergies sont accidentelles et plates.

**4. Intentions ennemies visibles et personnalités de bots (fonctionnalité).** Chaque clan affiche sa posture (« Masse ses troupes contre vous », « Se tourne vers l'est », « Cherche une alliance ») quelques secondes avant d'agir. Les bots reçoivent 4 archétypes : opportuniste, rancunier, bâtisseur, pirate. Le Corbeau garde son avantage en voyant plus tôt.

*Pourquoi :* sans humain en face, la tension d'OpenFront disparaît. Into the Breach montre que lire des intentions est un plaisir en soi.

**5. Retournements de fin de bataille (fonctionnalité).** Au-delà de 35 % des terres :
- les clans restants **se coalisent**, ce qui existe déjà en germe dans « Coalition contre vous » ;
- un événement d'objectif secondaire apparaît (raid sur la capitale, mutinerie, titan) ;
- ou l'on propose **« Victoire anticipée »** : finir maintenant avec une récompense réduite, ou continuer pour un bonus.

*Pourquoi :* la dernière minute de bataille est aujourd'hui de l'attente pure.

**6. Pools par clan et uniques actifs (refonte des clans).** Chaque clan reçoit 4 à 5 passifs exclusifs et une **touche active** liée à son unique. Exemples :
- l'Ours *déchaîne* sa rage stockée ;
- la Chouette *appelle* l'hiver sur un rival ;
- le Renne *lève le camp* et déplace sa capitale.

*Pourquoi :* c'est la différence entre les factions de Northgard et des clans à « +10 % ». Ce changement ajoute de la rejouabilité sans contenu de bataille nouveau.

**7. Deux monnaies et des bannières rares (refonte économique).** La **gloire** sert au marchand et aux événements. L'**argent** (l'or de fin de bataille, au lieu de le convertir) sert aux services. Le nombre de sources de bannières est divisé par deux, et chaque bannière devient un **héros nommé** qui porte un petit bonus et peut mourir (à la Bad North).

*Pourquoi :* aujourd'hui, une seule monnaie résout tous les dilemmes, et les vies abondantes tuent la tension.

**8. Acte I avec un vrai test et un élite obligatoire (rythme).** Un élite garanti en rangée 3 de l'acte I, et des bots de l'acte I un peu plus forts. L'acte II gagne en contrepartie une rangée de « répit » (camp ou marchand garanti en rangée 2).

*Pourquoi :* la marche passe aujourd'hui de 100 % à 50 %, d'où un premier tiers creux puis un mur.

**9. Grande salle à arbre de choix (méta).** On remplace 6 améliorations linéaires par un arbre de 15 à 20 nœuds qui *ajoutent des options* plutôt que de la puissance : débloquer un nœud de carte, un pacte, une relique dans le pool, un 4e choix de passif sur un type d'objectif. On ajoute aussi des défis par clan (à la Hadès).

*Pourquoi :* aujourd'hui, tout est acheté en 8 à 10 runs et il n'y a plus d'objectif ensuite. La méta doit élargir l'espace des runs, pas seulement le faciliter.

**10. Valhalla avec choix entre les vagues (mode).** Entre deux vagues, on choisit 1 portail parmi 2 : objectif, modificateur et récompense différents, comme une mini-carte. On relève le plafond d'éclats en fonction de la vague atteinte.

*Pourquoi :* le mode est aujourd'hui un tapis roulant, et le plafond de 60 éclats décourage de s'y investir.

---

## Annexes

- Scripts : `psim.js` (passifs), `rsim.js` (runs complètes), `shots.js` (captures), `skald.js` (bug).
- Captures (1300×850, deviceScaleFactor 1) : `cap/01_title.png` à `cap/08_story.png`.
- Limites :
  - le joueur simulé est le bot, qui n'utilise ni diplomatie, ni pouvoirs, ni construction réfléchie ;
  - les runs simulées ne passent ni par le marchand ni par les événements ;
  - les comparables de marché ne sont pas vérifiés en direct.
