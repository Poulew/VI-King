# Bannières de Givre : refonte des cartes de bataille

## 1. Diagnostic : pourquoi les cartes se ressemblent et paraissent petites

- **La même base de bruit partout.** Tous les styles partent de `o1..o4` (échelles 26 / 13 / 6.5 / 3.2). Pour les styles dessinés, la forme est d'abord tordue (`wx = x/H + (o2-.5)*.07`), puis on ajoute `(o3-.5)*.5 + (o4-.5)*.3`. Ce bruit est assez fort pour faire fondre les silhouettes (rune, arbre, serpent) en taches génériques. Vu de loin, on voit « des taches vertes sur fond bleu ».
- **Le même cadre à chaque fois.** La terre s'efface dans les 8 % du bord (`ed<.08`), auxquels s'ajoute une chute sur 4 tuiles (`e<4`). Le styles bruités ajoutent aussi `-dd*.28..42`. Résultat : la terre flotte toujours au centre, entourée d'une marge d'océan. Aucune carte ne « sort du cadre ».
- **Un ratio terre/mer quasi constant.** `frac` vaut entre 0.5 et 0.56 pour la plupart des styles, et le seuil des styles dessinés est fixe (`t=0`). Les proportions ne varient presque jamais.
- **Les mêmes bandes de terrain, réparties uniformément.** La forêt correspond à `f>.58` sur un bruit indépendant de la forme : des taches régulières partout. La montagne, ce sont les 5 à 8 % les plus hauts, donc au cœur de chaque tache. Le placement des forêts et des montagnes n'a aucun lien avec la géographie de la carte.
- **Une seule palette.** Plaine (116,146,80), forêt (66,104,58), roche ou neige, deux bleus de mer. Toutes les batailles ont exactement les mêmes couleurs.
- **K agrandit la résolution, pas l'espace.** `cfg.W=150*K` donne 225×141, mais tout est normalisé par `G.K2` : vitesse d'avance `n*G.K2`, coût du neutre `4/G.K2`, tailles d'île `60*G.K2`. La partie se joue donc comme sur du 150×94, avec un rapport 1,6 figé. Le temps pour remplir la carte reste le même : la carte « paraît » petite parce qu'elle *est* petite en temps de jeu.
- **La caméra montre tout dès le départ.** `resize()` fait `scale=Math.min(innerWidth/W, …/H)`. On voit la carte entière dès le début : rien à découvrir, aucune impression d'échelle, la carte reste une vignette.
- **Pas de repère ni de lieu nommé.** `info` ne sert qu'au nom de la rune et au côté de la côte. Rien au centre, aucun point d'intérêt. Les apparitions se font au point le plus éloigné, sur une terre au hasard (`place()`), donc le scénario est toujours le même : chacun s'étend depuis sa tache. Enfin, `pickStyle` ne pénalise que la répétition immédiate, et continent, mixte, lacs et fjords se ressemblent visuellement.

## 2. Tailles recommandées

**Principe.** Pour que la carte *joue* plus grand, il faut augmenter la base W/H sans toucher à K (K normalise la vitesse). Il faut aussi faire varier le rapport largeur/hauteur.

| Type | Actuel | Proposé (base W×H, K) | Tuiles | Notes |
|---|---|---|---|---|
| Combat normal | 150×94, K=1.5 → 31,7k | 180×112 à 200×110 selon la forme, K=1.4 → ~252×157 | ~40k | +1 clan IA (`nAI` 4–7) |
| Élite | idem | 210×130, K=1.4 → 294×182 | ~53k | formes « signature » prioritaires |
| Boss | 290×180, K=1.25 → 81,5k | inchangé | 81,5k | déjà validé en perf |
| Escarmouche (option multijoueur « Petite ») | — | 140×90, K=1.5 | 28k | |

- **Rapport variable selon la forme :** Drakkar et Serpent en 2,1:1, Hnefatafl et Chaudron en 1,25:1, Niflheim en 1,6:1.
- **Performance.** `tick` parcourt toutes les tuiles. On sait que 81k tuiles tiennent sur un boss, mais un combat normal ajoute plus d'IA et de bateaux. Il faut donc plafonner les combats normaux à environ 55k tuiles et mesurer `tick` sur mobile (mode LQ). Si besoin, garder K=1.25 sur mobile.
- **Caméra.** Démarrer zoomé sur la région du joueur (`VZ.z≈1.8`) après le choix d'apparition, avec un dézoom animé au moment de « Bataille ! ». C'est ce changement qui donne le plus d'impression d'échelle, à coût quasi nul.

## 3. Huit archétypes signature

Toutes les recettes s'insèrent dans `shapeOf` (coordonnées normalisées 0..1, x multiplié par `A` via `P`) :

- `add(a,b,th)` trace un trait de terre ;
- `blob(x,y,r)` pose un disque de terre ;
- `D.push({c:P(x,y),r:-R})` creuse un lac ;
- `cut` creuse un chenal d'eau ;
- `ridge` pose une montagne.

Deux ajouts communs :

- `info.spawns=[[x,y],…]` : `place()` choisit le point libre de cette liste le plus éloigné des autres, avec repli sur l'aléatoire ;
- `info.fb(u,v)` : un biais de forêt ajouté à `f[i]`.

Pour garder les silhouettes lisibles, réduire le bruit des styles signature : `(o3-.5)*.25` au lieu de `.5`.

### 1. Le Chaudron de Surtr
**Pitch :** « Un cratère de feu au cœur du monde. Qui tient la caldeira tient la bataille. »
**Effet sur la partie :** une couronne montagneuse percée de 3 cols entoure un bassin fertile (le tertre ou objectif `zone` y est forcé). Les fronts convergent vers 3 goulets.
```js
fill=.42; info.coast=(x,y)=>Math.hypot(x/A-.5,(y-.5)*1.25)-.46+.04*Math.sin(atan2(y-.5,x/A-.5)*5+ph);
const R=.2, cols=[0,2.1,4.2].map(a=>a+rng()*.6);
for(let k=0;k<36;k++){const a0=k/36*6.283,a1=(k+1)/36*6.283;
  if(!cols.some(c=>angDist(a0,c)<.18)) ridge.push({a:P(.5+R*cos(a0)/A,.5+R*sin(a0)),b:P(.5+R*cos(a1)/A,.5+R*sin(a1)),th:.035});}  // /A : cercle rond malgré P()
D.push({c:P(.5,.5),r:-.04});          // lac de lave central (eau) avec îlot :
blob(.5,.5,.018);
info.fb=(u,v)=>Math.hypot(u-.5,v-.5)<.17?.15:-.05;  // bassin forestier riche
info.spawns=[[.12,.2],[.88,.2],[.12,.8],[.88,.8],[.5,.08],[.5,.92]];
info.zone=[.5,.5];
```
**Repère :** l'anneau de roche sombre. Les tuiles de crête intérieure sont colorées en brun-rouge (`TR+40`) et l'îlot central en orange lave.

### 2. Le Tablier de Hnefatafl
**Pitch :** « Le plateau du jeu des rois : neuf îles carrées et le trône au centre. »
**Effet sur la partie :** une grille 3×3 d'îles reliées par des ponts étroits. L'île centrale porte un fort neutre pré-construit (le « roi »). Les clans démarrent dans les coins, et chaque traversée est un goulet.
```js
const g=[.2,.5,.8];
for(const x of g)for(const y of g) for(let k=0;k<4;k++)                 // carrés : 4 blobs serrés
  blob(x+(k&1?.04:-.04),y+(k&2?.04:-.04),.075);
for(let i=0;i<3;i++)for(let j=0;j<2;j++){ if(rng()<.8)add([g[j]+.08,g[i]],[g[j+1]-.08,g[i]],.014,.3);
                                          if(rng()<.8)add([g[i],g[j]+.08],[g[i],g[j+1]-.08],.014,.3); }
ridge.push({a:P(.47,.5),b:P(.53,.5),th:.02});                           // trône rocheux
info.spawns=[[.2,.2],[.8,.2],[.2,.8],[.8,.8],[.5,.2],[.5,.8],[.2,.5],[.8,.5]];
info.king=[.5,.5];  // makeLevel : bâtiment 'fort' neutre + bonus d'or s'il est tenu
```
**Repère :** l'île-trône pâle, avec un damier clair/foncé appliqué aux couleurs des carrés.

### 3. Le Maelström d'Ægir
**Pitch :** « Les bras de terre s'enroulent autour du tourbillon du dieu de la mer. »
**Effet sur la partie :** 3 bras en spirale partent d'une côte extérieure commune vers le centre. Les mers entre les bras sont des couloirs courbes et les bateaux y prennent les flancs. Le centre est une mer vide avec un tourbillon (zone dangereuse pour les drakkars, optionnel).
```js
const arms=3, ph=rng()*6.28;
for(let a=0;a<arms;a++){const pts=[];for(let k=0;k<=24;k++){const t=k/24,r=.46-.36*t,th=ph+a*6.283/arms+t*3.4;
  pts.push([.5+r*cos(th)/A, .5+r*sin(th)]);} poly(pts,0,t=>.06-.035*t);}
for(let a=0;a<arms;a++){const th=ph+a*6.283/arms; blob(.5+.42*cos(th)/A,.5+.42*sin(th),.1);}   // têtes de bras
info.fb=(u,v)=>(Math.hypot(u-.5,v-.5)>.35?.1:0);
info.spawns=arms-wise: 2 par bras (t=.1 et t=.55);
info.vortex=[.5,.5];  // rendu : spirale d'eau claire/sombre ; bateaux traversant -20 % de troupes
```
**Repère :** la spirale d'écume blanche (`TR/TG/TB` de l'eau modulés par `sin(r*40+θ*3)`).

### 4. Le Crâne d'Ymir
**Pitch :** « Le monde fut taillé dans le crâne d'un géant. Ses orbites sont des lacs, ses dents des presqu'îles. »
**Effet sur la partie :** une grande masse (le crâne) avec 2 lacs-orbites qui coupent le front nord. La mâchoire est séparée par un détroit (`cut`) et prolongée de 6 dents en péninsules étroites, où les petits clans s'enferment. C'est une carte asymétrique haut/bas.
```js
blob(.5,.38,.3); blob(.36,.5,.16); blob(.64,.5,.16);      // dôme + pommettes
D.push({c:P(.38,.4),r:-.075}); D.push({c:P(.62,.4),r:-.075});   // orbites
D.push({c:P(.5,.55),r:-.03});                             // cavité nasale
cut.push({a:P(.28,.66),b:P(.72,.66),th:.018});            // ligne de mâchoire (2 gués aux extrémités)
add([.3,.74],[.7,.74],.05);                               // mâchoire
for(let k=0;k<6;k++){const x=.32+k*.072; add([x,.76],[x,.93],.018,.5);}   // dents
info.spawns=[[.5,.15],[.25,.3],[.75,.3],[.33,.9],[.5,.9],[.67,.9]];
```
**Repère :** des tuiles d'os ivoire (210,200,180) le long du bord du crâne, et les orbites en eau très sombre (8,20,30).

### 5. Mjöllnir
**Pitch :** « Le marteau de Thor posé sur la mer : une tête massive, un long manche à défendre. »
**Effet sur la partie :** forte asymétrie. La tête (40 % de la terre) est riche mais exposée à tous. Le manche, long et étroit, s'étend vers un pommeau isolé. Celui qui apparaît sur le manche n'a que deux voisins, celui de la tête en a cinq.
```js
// option : tourner les points de 90° (ou miroir haut/bas) pour varier l'orientation
for(let k=0;k<5;k++) add([.22,.2+k*.04],[.78,.2+k*.04],.05);   // tête rectangulaire
add([.5,.38],[.5,.86],.045);                                    // manche
blob(.5,.9,.06);                                                // pommeau
ridge.push({a:P(.3,.28),b:P(.7,.28),th:.02});                   // arête du marteau
for(let k=0;k<3;k++) add([.5,.5+k*.12],[.5+(k%2?.06:-.06),.5+k*.12],.02);  // lanières de cuir
info.fb=(u,v)=>v>.4?.12:-.05;                                   // manche boisé = défensif
info.spawns=[[.25,.22],[.5,.2],[.75,.22],[.35,.34],[.65,.34],[.5,.62],[.5,.9]];
```
**Repère :** la tête en roche grise martelée (montagnes basses sur toute l'arête) et des éclairs dessinés en tuiles claires sur la mer, autour de la tête.

### 6. Naglfar, le Drakkar des Morts
**Pitch :** « Une terre en forme de navire géant, de la proue au dragon jusqu'à la poupe. »
**Effet sur la partie :** carte très large (2,1:1). Une coque allongée est coupée par un mât montagneux central avec un seul col. Les « rames » (12 presqu'îles fines sur chaque flanc) multiplient les côtes, donc les ports, mais chaque rame est un cul-de-sac. La proue-dragon au bout est une petite terre riche.
```js
for(let k=0;k<=20;k++){const t=k/20; add([.12+.7*t,.5],[.12+.7*t+.035,.5],.13*Math.sin(Math.PI*(.15+.8*t)));}  // coque fusiforme
add([.82,.5],[.9,.32],.035); blob(.92,.27,.05);               // cou et tête du dragon
add([.12,.5],[.06,.38],.03);                                  // poupe relevée
ridge.push({a:P(.47,.36),b:P(.47,.47),th:.025}); ridge.push({a:P(.47,.53),b:P(.47,.64),th:.025}); // mât, col au centre
for(let k=0;k<10;k++){const x=.2+k*.06; add([x,.6],[x-.03,.8],.012,.3); add([x,.4],[x-.03,.2],.012,.3);}  // rames
info.spawns=[[.18,.5],[.32,.45],[.32,.58],[.62,.45],[.62,.58],[.78,.5],[.92,.27]];
```
**Repère :** un pont de bois brun (130,95,60) le long de l'axe, des boucliers ronds colorés aux couleurs des clans sur le bord de la coque (décor), et l'œil rouge du dragon.

### 7. Le Mur de Niflheim
**Pitch :** « Au nord, le glacier éternel. Au sud, les terres douces. Un mur de glace entre les deux. »
**Effet sur la partie :** des bandes de hauteur nord-sud. Le tiers nord est fait de glace et de montagne, lent à conquérir mais facile à défendre. Un mur diagonal ne laisse passer que par 2 cols et une cascade gelée. Au sud, une plaine fertile s'étend sur une côte découpée. Les clans du nord sont peu nombreux mais retranchés, ceux du sud nombreux et exposés.
```js
fill=.42; info.coast=(x,y)=>y-.86-.05*Math.sin(x/A*11+ph);          // mer seulement au sud
const wall=[[0,.36],[.3,.42],[.55,.33],[.8,.4],[1,.34]], gaps=[.22,.67];
poly-like: for each seg k, if !gaps.near(t) ridge.push({a:P(...),b:P(...),th:.04});
for(let k=0;k<14;k++){const x=rng(),y=rng()*.3; ridge.push({a:P(x,y),b:P(x+.05,y+.02),th:.02});} // séracs
info.band=(u,v)=>v<.33?'ice':v<.6?'forest':'plain';                // makeLevel : f[i]+=v<.6&&v>.33?.2:-.1
info.fall=[.45,.35];                                                // cascade gelée sur le mur
info.spawns=[[.2,.15],[.75,.15],[.15,.75],[.4,.8],[.65,.75],[.88,.72]];
```
**Repère :** la cascade gelée, une langue bleu glacier (170,210,235) qui descend du mur jusqu'à un lac. Toute la bande nord est teinte en blanc-bleu.

### 8. Les Bouches du Gjöll
**Pitch :** « Le fleuve des morts se jette dans la mer en mille bras : un delta de vase et de roseaux. »
**Effet sur la partie :** un fleuve central se ramifie en 5 à 7 chenaux qui découpent la moitié aval en îles de delta. L'amont est un continent compact ; l'aval demande des drakkars. Les ports y sont rois, et le contrôle des embouchures fait office de couloir maritime.
```js
fill=.42; info.coast=(x,y)=>(x/A)-.82-.04*Math.sin(y*9+ph);        // mer à droite
let tips=[[.35,.5]]; cut.push({a:P(0,.5),b:P(.35,.5),th:.03});      // tronc du fleuve
for(let lvl=0;lvl<3;lvl++){const nt=[];for(const p of tips){for(const s of[-1,1]){const q=[p[0]+.16,p[1]+s*(.18/(lvl+1))+(rng()-.5)*.04];
  cut.push({a:P(...p),b:P(...q),th:.022-.004*lvl}); nt.push(q);}} tips=nt;}
for(let j=0;j<4;j++) D.push({c:P(.6+rng()*.25,.15+rng()*.7),r:-.025});  // étangs
info.fb=(u,v)=>u>.45?.18:0;                                          // roselières = forêt dans le delta
info.spawns=[[.1,.2],[.1,.8],[.25,.5],[.6,.3],[.6,.7],[.78,.5]];
```
**Repère :** l'eau du fleuve couleur boue (70,80,60) qui vire au bleu dans la mer, et un pont de pierre en ruine sur le tronc (2 tuiles de terre : seul gué amont).

## 4. Rendre n'importe quelle carte plus marquante (sans nouvelle forme)

Classement par rapport impact / effort :

1. **Palettes de biome par carte** (impact fort, effort très faible). On ne modifie que `TR/TG/TB` dans `genTerrain`, avec zéro risque pour le gameplay. La palette est tirée par acte, ou imposée par l'archétype.
   - *Toundra* (défaut actuel) ;
   - *Cendres de Muspell* : plaine (96,84,76), forêt (60,48,44), roche (40,36,36), mer (30,22,28), avec de la lave en bord de crête ;
   - *Glacier* : plaine (190,205,210), forêt (90,120,120), mer (40,90,120) ;
   - *Bouleaux d'automne* : plaine (170,140,70), forêt (190,95,40), mer (30,60,80) ;
   - *Sable noir* : côte (40,40,44) sur 3 tuiles, plaine (110,130,95), écume blanche ;
   - *Marais d'Hel* : plaine (95,110,80), forêt (50,70,60), mer verte (30,60,55).
2. **Caméra d'ouverture** (impact fort, effort faible). Zoom sur la région du joueur au moment de l'apparition, puis dézoom animé. La carte paraît immense.
3. **Ratio terre/mer et cadre variables** (impact fort, effort faible). Tirer `frac` entre 0.36 et 0.64 et le rapport largeur/hauteur entre 1,3 et 2,1. Sur une carte sur trois, laisser la terre toucher un ou deux bords (désactiver `ed<.08` sur ces côtés) : la carte « continue » au-delà de l'écran.
4. **Bandes de terrain liées à la géographie** (impact moyen, effort faible). Ajouter `info.fb` pour la forêt, des chaînes de montagnes en `ridge` sur les styles bruités au lieu des « sommets au centre », et des forêts en grands massifs (seuil `f>.52` sur le bruit `q1` seul) plutôt qu'en confettis.
5. **Régions nommées** (impact moyen, effort moyen). Étiqueter de 4 à 6 zones (centre de chaque grand blob ou bras) avec des noms tirés d'une liste : *Hrafnfell, Baie des Os, Forêt de Járnviðr, Plaine de Vígríðr*. Les mêmes noms servent dans le journal (« Ulfr attaque la Baie des Os »).
6. **Repères décoratifs** (impact moyen, effort moyen). Tamponner sur `TR/TG/TB` un cercle de pierres levées, un arbre géant, des côtes de baleine ou un cratère de météore, sur 1 à 2 sites par carte. Optionnellement, un petit bonus si on tient le site.
7. **Rivières** (impact moyen, effort moyen). Des `cut` fins (`th≈.008`), infranchissables à pied sauf aux gués. Version légère : une rivière purement visuelle teinte en bleu sur terrain forêt (coût 1.6).
8. **Ponts de glace** (impact fort, effort élevé). Sous le modificateur `hiver`, les détroits de moins de 4 tuiles gèlent et deviennent de la terre temporaire. Il faut alors recalculer `island` et `isz`, et gérer les propriétaires des tuiles qui redeviennent de l'eau.

## 5. Premier lot recommandé (par ordre de priorité)

1. **Palettes de biome** (idée générale n° 1) : gain visuel immédiat sur les 14 styles existants.
2. **Tailles et caméra** (section 2 et idée n° 2) : base 180–200 × 110–112 avec K=1.4, +1 IA, ouverture zoomée. Valider le `tick` à environ 45k tuiles.
3. **Le Chaudron de Surtr** : un objectif central clair, facile à lire, et la recette réutilise uniquement `ridge` et `fill`.
4. **Le Mur de Niflheim** : introduit l'asymétrie par bandes et met en valeur la palette Glacier.
5. **Le Tablier de Hnefatafl** : la silhouette la plus reconnaissable, avec un gameplay de goulets et de trône.
6. **Ratio terre/mer et cadre variables** (idée n° 3) : casse la monotonie des styles bruités.
7. **Le Maelström d'Ægir** : la carte « navale » signature, qui valorise ports et drakkars.

Prérequis techniques communs à ce lot :
- `info.spawns` (apparitions guidées dans `place()`) ;
- `info.fb` (biais de forêt) ;
- un bruit réduit pour les styles signature, pour que les silhouettes restent lisibles ;
- un poids élevé dans `pickStyle` pour les nouvelles formes, et une pénalité sur les 3 derniers styles au lieu du seul dernier.
