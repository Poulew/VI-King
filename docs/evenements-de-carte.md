# Événements et règles propres à chaque carte

Ce document s'appuie sur le code existant : `EVT` / `evStart` / `evTick` / `drawEvents` (événements mondiaux), `MODS` + `cfg.hasM` (modificateurs), `floodOn()` + `G.tide` (le masque de marée qui multiplie par 3 le coût d'attaque d'une case dans la formule de `stepAttack`, ligne ~2800), `strikeTile` (dégâts sur un disque), `G.serps`, `G.blocked`, `SEAS`, `G.shape` (c'est-à-dire `info` dans `shapeOf`).

## 1. Principes de design

- **Lisible d'un coup d'œil** : un événement de carte agit **sur le repère de la carte** (le lac du Chaudron, les cols, le trône, le tourbillon, les gués). Jamais sur des cases tirées au hasard : le joueur doit pouvoir montrer du doigt « c'est là ».
- **Annoncé avant de frapper** : 5 à 8 s de préavis (tracé en pointillés, lueur, grondement) avec une puce de compte à rebours dans le HUD, comme `G.ev` le fait déjà (`warn` puis `start`). Personne ne perd une armée sans avoir été prévenu.
- **Créer un choix, pas une punition** : chaque événement ouvre une fenêtre (une ruée, une prise, un raccourci) **et** en ferme une autre. Celui qui anticipe y gagne, celui qui l'ignore y perd un peu, jamais tout.
- **Un seul par carte, et identitaire** : un événement de carte au plus par bataille, propre au style. Il remplace un tirage de `evPick` au lieu de s'y ajouter, pour ne pas charger l'écran (les nouveaux joueurs trouvent déjà le jeu brouillon).
- **Lisible par les bots** : chaque effet passe par un masque de cases (`Uint8Array`, comme `G.tide`) ou un bonus de nation. Les bots l'évitent ou s'en servent dans `prio()` et dans le choix de cible (ligne ~3083), sans IA dédiée.
- **Calé sur des batailles de 3 à 6 min** : premier déclenchement entre la fin de la trêve + 20 s et + 35 s, puis toutes les 45 à 70 s. Un joueur le voit donc 2 à 4 fois par bataille : la première fois il apprend, ensuite il joue avec.

## 2. Un événement signature par style (★ = les 6 meilleurs)

| Style | Événement | Déclencheur → effet → parade → bots |
|---|---|---|
| ★ **chaudron** | **Le Chaudron déborde** | Toutes les 65 s, le lac central rougit et l'un des 3 cols est marqué en rouge (6 s de préavis). Puis une coulée de lave descend ce col : cases rasées, bâtiments détruits. Les cases refroidies deviennent des **cendres fertiles** pendant 30 s (prise à moitié prix). Parade : évacuer le col visé et foncer dans le col voisin. Bots : `prio` donne une forte pénalité aux cases du col marqué. |
| ★ **niflheim** | **L'Avancée du glacier** | En hiver (ou toutes les 60 s), la ligne de glace descend de 33 % à 48 % de la hauteur pendant 20 s, avec un pointillé bleu 8 s avant. Sous la glace : or nul, prise ×2,5. Quand la glace recule, la **moraine** laisse les cases à ×0,5 pendant 10 s. Parade : se replier au sud, puis ruer vers le nord au dégel. Bots : n'attaquent pas sous la glace, attaquent fort la moraine. |
| ★ **hnefatafl** | **Le Trône du roi** | Tenir 70 % de l'île centrale pendant 25 s mène au **Couronnement** : +20 % de croissance tant que le trône est tenu. Un clan qui tient 3 des 4 îles adjacentes au centre « encercle le roi » : le trône lui coûte ×0,5 à prendre. Parade : attaquer par les chaussées, ou encercler au lieu de charger. Bots : `hate` ×1,6 contre le roi couronné. |
| ★ **maelstrom** | **Le Souffle d'Ægir** | Au calme, une flotte qui traverse le tourbillon (r < 0,16) va 2 fois plus vite et prend les fronts à revers. Toutes les 45 s, l'aspiration est annoncée (anneaux qui se resserrent pendant 5 s), puis pendant 8 s le tourbillon coule les navires et les bateaux à r < 0,12. Parade : choisir le moment de ses débarquements. Bots : ne lancent pas de bateau dont le trajet passe par le centre pendant l'aspiration. |
| **serpent** | **Le Serpent se réveille** | Un frisson court de la queue à la tête le long de l'échine, réutilisant la faille de `quake` sur le tracé de la colonne. La tête tremble 6 s avant. Les bots évitent la bande annoncée. |
| **rune** | **La Rune s'éveille** | Les carrefours de la rune s'allument tour à tour, 20 s chacun. Le clan qui tient le carrefour allumé reçoit le pouvoir de la rune (Fehu : or +40 %, Tiwaz : attaque +15 %, Algiz : défense +20 %). Les bots visent le carrefour allumé. |
| **ygg** | **La Sève monte** | Toutes les 40 s, une lueur monte des racines aux ramures (préavis 5 s). Le clan qui tient le tronc gagne 8 % de troupes, ceux qui tiennent les ramures +60 or. Les bots favorisent le tronc. |
| ★ **fleuve** | **La Crue** | Toutes les 50 s, le fleuve déborde pendant 12 s (l'eau gagne les berges pendant 6 s de préavis). Berges ×3, gués ×6, ce qui les rend presque infranchissables. Parade : traverser avant la crue, tenir un port sur le fleuve. Bots : la pénalité de `prio` est déjà automatique grâce au masque de coût. |
| ★ **bifrost** | **Le Cor de Heimdall** | Toutes les 55 s, le Gjallarhorn retentit et un pont s'irise (6 s de préavis). Pendant 15 s, la prise y coûte ×0,5 dans les deux sens. Parade : y masser ses troupes pour attaquer, ou pour défendre si le voisin est plus fort. Bots : attaquent par le pont béni si leur ratio le permet, sinon le renforcent. |
| **vallees** | **Avalanche** | En hiver, un col gronde pendant 5 s (neige qui tombe), puis il est bloqué 15 s (`G.blocked`) et les attaques qui le traversent s'arrêtent. Les bots annulent les attaques qui passent par ce col. |
| **littoral** | **La Flotte fantôme** | Des voiles grises apparaissent au large 8 s avant. Puis 2 à 3 bateaux de draugr neutres débarquent sur la côte qui compte le plus de ports. Tenir un fort côtier les repousse. Les bots renforcent la côte visée. |
| **continent** | **La Harde de rennes** | Un troupeau traverse les terres neutres en ligne droite. Les cases qu'il foule coûtent ×0,5 et rapportent +3 or chacune pendant 10 s. Les bots le suivent naturellement. |
| **mixte** | **Les Îlots aux trésors** | Toutes les 60 s, un coffre apparaît sur un îlot (balise visible 5 s avant) : +120 or au premier clan qui y débarque. Les bots y envoient un bateau quand ils sont en surplus. |
| **archipel** | **Vents tournants** | Une flèche de vent change toutes les 40 s. Bateaux ×1,5 vent arrière, ×0,7 vent de face (via `stepBoat`). Les bots évitent les trajets face au vent. |
| **iles** | **Le Détroit gelé** | En hiver, le détroit le plus étroit gèle pendant 15 s et devient un pont de glace praticable à pied (craquements 6 s avant). Les bots attaquent par le pont s'ils sont plus forts. |
| **fjords** | **Brouillard des fjords** | Le brouillard emplit les bras de mer pendant 15 s. Les bateaux qui y passent sont cachés, comme avec `cfg.nuit`. L'embuscade est possible pour tous, bots compris (aucun changement d'IA). |
| **couronne** | **Le Kraken de la mer intérieure** | Un serpent de mer (`G.serps`) surgit au centre, et une lueur d'écume l'annonce. Le tuer rapporte +150 or. Les bots évitent ses eaux, comme aujourd'hui. |
| **lacs** | **Lacs gelés** | En hiver, les petits lacs (moins de 60 cases) gèlent et se traversent à pied. Effet passif annoncé par le changement de couleur. Les bots en profitent sans IA dédiée. |

## 3. Règles d'ambiance par biome (légères, permanentes)

- **toundra : Soleil de minuit.** L'été dure 1,5 fois plus longtemps (bateaux +25 % plus souvent). C'est le biome de référence, donc la règle reste douce.
- **automne : Moisson.** En saison d'automne, l'or passe à +50 % (au lieu de +30 %). Chaque forêt tenue rapporte +0,02 or/s.
- **glacier : Terre de Ymir.** Le cycle des saisons contient 2 hivers, comme avec `cfg.winter`, mais l'hiver n'y retire que 25 % de croissance (au lieu de 35 %). `frost` devient tirable avec un poids ×2.
- **cendres : Pluie de cendres.** Toutes les 35 s, 3 petits cercles rouges sont annoncés 3 s avant. Les plaines touchées sont brûlées : prise ×1,5 pendant 15 s, mais pas de neutralisation. C'est un `shower` miniature.
- **marais : Tourbières d'Hel.** Les forêts coûtent ×1,3 de plus à prendre (TCOST 1,6 → 2,1). Les cases de plaine au bord de l'eau coûtent ×0,9.
- **sable : Grève noire.** Les ports coûtent 25 % moins cher. Les bateaux vont 10 % plus vite.

Chaque règle s'affiche sur la carte de bataille (aperçu du nœud, ligne ~1922) : « Toundra — Soleil de minuit : … ».

## 4. Croquis d'implémentation des 6 meilleurs

**Socle commun.** On ajoute aux entrées `EVT` un champ `map:'style'`. Dans `evPick`, on pose `w[k]=e.map?(e.map===G.cfg.style?e.w*3:0):e.w`, avec au plus un événement de carte tous les deux tirages. Les effets de coût se lisent dans un masque `G.mapC` (`Float32Array`, multiplicateur, 1 par défaut). On ajoute dans la formule de défense (ligne ~2800) `*(G.mapC?G.mapC[t]:1)`, et dans `prio(a,t)` `+(G.mapC?Math.log2(G.mapC[t])*2:0)` : les bots évitent ainsi les cases chères et visent les cases bon marché. `G.ev` est déjà synchronisé en multijoueur. Les masques doivent être recalculés côté client à partir de `G.shape` et de `v.d`.

**A. Chaudron : Le Chaudron déborde**
```
shapeOf chaudron : info.cols = cols (angles), info.R = R
EVT.lava={map:'chaudron',n:'Le Chaudron déborde',ic:'meteor',dur:10,w:3,
  d:'La lave du lac de Surtr va dévaler un col : évacuez-le !'}
evStart lava : v.d.col=pick(G.shape.cols); v.d.pts=ligne du centre (r .04) au col puis jusqu'à r .33
  v.start=G.time+6   // 6 s de préavis
drawEvents : !on → pointillés rouges + lac pulsant ; on → coulée orange qui avance
evTick : f=(t-start)/4 → strikeTile(pt,1,.01) sur le tracé (même boucle que quake)
fin : pour chaque case du tracé, G.mapC[j]=.5 et G.mapT[j]=G.time+30
  log('La lave refroidit : des cendres fertiles, moitié prix pendant 30 s.','good')
prio : les cases du tracé (v.d.mask) reçoivent +6 tant que !on (les bots évacuent)
```

**B. Niflheim : L'Avancée du glacier**
```
EVT.glace={map:'niflheim',n:'Le glacier avance',ic:'algiz',dur:20,w:3,
  d:'La glace de Niflheim descend : terres gelées sans or, très dures à prendre.'}
evStart : v.d.y0=G.shape.ice; v.d.y1=.48; v.start=G.time+8 ; pointillé bleu à y1
evTick on : yl = y0+(y1-y0)*min(1,(t-start)/3)
  toutes les 0,5 s : mapC[j]=y<yl*H ? 2.5 : 1 ; G.iceT[j]=1 (or nul dans le calcul de n.gold)
fin : mapC=.5 pour les cases y0..y1 pendant 10 s
  banner('Le glacier recule !','La moraine est à prendre : moitié prix 10 s.','boon')
drawEvents : surcouche blanche (overlayC, comme la marée) ; craquements de sfx('wind')
gold : n.gold -= part des cases gelées * revenu par case (compter dans rTick)
```

**C. Hnefatafl : Le Trône du roi** (règle permanente, pas un EVT)
```
shapeOf : info.throne = indice de l'île centrale (g[1],gy[1]) ; info.adj = 4 îles voisines
init : G.throne={o:-1,t0:0,king:-1} ; chip HUD 'Trône : Clan X 18 s'
tick (1 fois/s) : part = cases du clan dominant / taille de l'île centrale
  si part>=.7 : si o!==dom {o=dom;t0=G.time;log(nom+' s’assied sur le trône…')}
  si G.time-t0>=25 et king!==o : king=o ; banner('Couronnement !',nom+' règne : +20 % de croissance.')
  sinon si part<.5 et king>=0 : banner('Le roi est déchu !') ; king=-1
croissance : if(n.id===G.throne.king) r*=1.2
encerclement : si un clan hostile tient la majorité de 3 îles adj → mapC(île centrale)=.5
bots : dans le choix de cible (l.3083), sc *= (e.id===G.throne.king?1.6:1)
dessin : couronne dorée sur le trône, l'aura passe à la couleur du roi
```

**D. Maelström : Le Souffle d'Ægir**
```
EVT.souffle={map:'maelstrom',n:'Le Souffle d’Ægir',ic:'storm',dur:8,w:4,
  d:'Le tourbillon inspire : tout navire en son cœur sera englouti.'}
permanent (stepBoat) : p=case courante ; si rayon(p)<.16 et pas d'aspiration → vitesse ×2
evStart : v.start=G.time+5 ; anneaux qui se resserrent (ring cyan toutes les 0,5 s)
evTick on : même filtre que typhoon, avec centre=(W/2,H/2) et R=.12*H
  if(owner===0) log('Ægir engloutit votre flotte.','bad')
bots (sendBoat IA) : si G.ev?.k==='souffle' et que le trajet passe à r<.14 → ne pas lancer
nextEv : après le souffle, forcer 45 s de calme (G.nextEv=G.time+45)
log au premier calme : 'Le tourbillon est calme : vos flottes y filent deux fois plus vite.'
```

**E. Fleuve : La Crue**
```
shapeOf fleuve : info.river = cut (segments), info.fords = indices des gués
genTerrain : G.bank = masque des cases de terre à ≤2 du fleuve ; G.ford = cases des gués
EVT.crue={map:'fleuve',n:'La Crue',ic:'storm',dur:12,w:3,
  d:'Le fleuve sort de son lit : berges trois fois plus dures, gués coupés.'}
evStart : v.start=G.time+6 ; drawEvents !on → bord d'eau qui gagne les berges (alpha croissant)
evTick on : mapC[j]= G.ford[j]?6 : G.bank[j]?3 : 1   (c'est le même rôle que G.tide)
fin : mapC remis à 1 ; log('La crue se retire.')
dessin : overlayC(G.bank,[120,200,245],'bankC') comme la marée, à la ligne ~5172
```

**F. Bifröst : Le Cor de Heimdall**
```
shapeOf bifrost : info.bridges=[{a,m,b}] pour chaque pont
genTerrain : G.bridgeM[k] = cases à ≤.03 du segment k
EVT.cor={map:'bifrost',n:'Le Cor de Heimdall',ic:'sun',dur:15,w:3,
  d:'Un pont du Bifröst s’irise : y passer coûte deux fois moins cher.'}
evStart : v.d.k=ri(nb) ; v.start=G.time+6 ; sfx('horn') ; arc-en-ciel en pointillés
evTick on : mapC[j]=.5 pour j dans bridgeM[v.d.k]
drawEvents on : bandes arc-en-ciel animées le long du pont (hsl(q*60+u*300))
bots : prio voit déjà mapC<1 → +bonus ; un bot plus faible (troops<voisin*.8) ne retire pas ses troupes du pont
```

## 5. Premier lot recommandé (par ordre de priorité)

1. **Fleuve : La Crue.** Elle réutilise presque tout le système de la marée (`G.tide`, `overlayC`). C'est l'effet le plus lisible et le moins risqué. Risque : un clan bloqué sur une rive sans port étouffe. Gardez les gués à ×6 et non bloqués, et une crue de 12 s au plus.
2. **Maelström : Le Souffle d'Ægir.** Il reprend le code du typhon. Il donne enfin une raison d'être à la forme de la carte. Risque : le bonus ×2 du calme rend les flottes trop fortes sur cette carte. Si les victoires par débarquement dominent, baissez-le à ×1,6.
3. **Chaudron : Le Chaudron déborde.** Il reprend `quake` et `strikeTile`. C'est le plus spectaculaire. Risque : il rase des bâtiments du joueur au centre. Gardez 6 s de préavis et une coulée qui ne touche **que** le col et l'anneau extérieur, jamais la capitale.
4. **Hnefatafl : Le Trône du roi.** C'est une nouvelle règle, simple à coder. Risque : effet boule de neige si le joueur se couronne tôt. Le `hate` ×1,6 des bots compense, et la croissance +20 % ne doit pas se cumuler avec le bonus de basse croissance de `earlyGrow`.

Règles de biome :
1. **sable : Grève noire** (deux multiplicateurs, sans risque).
2. **automne : Moisson** (une ligne dans `SEAS`/or). Risque : plus d'or pour acheter des bâtiments. Surveillez le temps moyen de victoire en acte 1.
3. **cendres : Pluie de cendres** (`shower` miniature). Risque : du bruit visuel pour les nouveaux joueurs. Limitez-la à 3 cercles, pas en acte 1, et jamais pendant un autre `G.ev`.

**Garde-fous d'équilibrage**
- Désactivez les événements de carte au premier combat de la run et en mode histoire (`run.story`) : il faut d'abord apprendre le jeu de base.
- Mesurez avec les bots seuls : une partie bots contre bots par style doit garder un taux de victoire du premier spawn proche de celui des autres cartes, à ±10 %.
- Jamais deux annonces à la fois : si un `G.ev` mondial est actif, on reporte l'événement de carte.
- Ajoutez une ligne « Événement de carte » à l'aperçu du nœud, pour que la découverte précède la surprise.
