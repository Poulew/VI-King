# Équilibrage par simulation de masse

Rapport du 21 décembre 2026. Il porte sur 1 400 batailles simulées : 530 sur toute la saga, plus 870 sur l'acte II seul.

## Méthode

- Le clan du joueur est piloté par la même IA que les bots (mode automatique du jeu).
- Pour reproduire une vraie partie, il reçoit des passifs tirés au hasard (communs ×6, rares ×3, légendaires ×1) :
  - 1 passif en acte I ;
  - 5 passifs en acte II ;
  - 9 passifs en acte III.
- Une IA joue moins bien qu'un humain : sans aide, elle ne gagne que 33 % des conquêtes de l'acte I. On lui donne donc un « niveau de joueur » de +25 % de croissance, de troupes maximum et de troupes de départ. À ce niveau, elle gagne de 90 à 100 % des combats de l'acte I, ce qu'on attend d'un joueur moyen.
- **Les chiffres comptent surtout les uns par rapport aux autres.** Un bonus qui demande de jouer activement (bois et pierre, renseignement, escorte) est sous-estimé : le bot ne sait pas en profiter.
- Marge d'erreur : environ ±15 points avec 10 batailles par case, ±9 points avec 30.

Pour relancer la simulation (environ 2 minutes pour 500 batailles sur 4 processus) :

```bash
for i in 0 1 2 3; do REP=10 SKILL=1.25 node tests/balance.js $i 4 sim_$i.json & done; wait
```

```bash
python3 tests/balance_report.py 'sim_[0-9].json'
```

## Courbe de difficulté par acte (Ascension 0, 10 batailles par case)

| Type de bataille | Acte I | Acte II | Acte III |
|---|---|---|---|
| Conquête | 100 % | 40 % | 20 % |
| Course aux terres | 100 % | 50 % | 20 % |
| Tertre sacré | 100 % | 100 % | 40 % |
| Trésor | 100 % | 100 % | 40 % |
| Siège (survie) | 90 % | 30 % | 40 % |
| Régicide | 90 % | 10 % | 10 % |
| Escorte | 60 % | 40 % | 20 % |
| Élite | 100 % | 30 % | 0 % |
| Boss | 70 % | 70 % | 20 % |

Ascension 5, conquête : 50 % en acte I, 0 % en acte II et en acte III. Boss : 40 %, 10 % et 0 %.

## Acte II en détail (30 batailles par case)

| Bataille | Victoires | Durée moyenne |
|---|---|---|
| Trésor | 87 % | 66 s |
| Course aux terres | 77 % | 61 s |
| Tertre sacré | 67 % | 82 s |
| Boss | 57 % | 137 s |
| Conquête | 50 % | 112 s |
| Siège | 37 % | 99 s |
| Régicide | 33 % | 114 s |
| Escorte | 27 % | 114 s |
| Élite | 17 % | 94 s |

Modificateurs (acte II, conquête, sans modificateur : 50 %) :

| Modificateur | Victoires |
|---|---|
| Nuit polaire | 57 % |
| Hiver rigoureux | 43 % |
| Marée haute | 43 % |
| Peste | 43 % |
| Terres maudites | 43 % |
| Festin | 37 % |
| Mers agitées | 30 % |
| Forteresses | 23 % |
| Horde | 20 % |
| Rancune | 17 % |

Clans (acte II, conquête) :

| Clan | Victoires |
|---|---|
| Ours | 70 % |
| Berg | 53 % |
| Renne | 53 % |
| Glouton | 47 % |
| Narval | 47 % |
| Chouette | 43 % |
| Pie | 43 % |
| Corbeau | 40 % |
| Garm | 33 % |
| Castor | 30 % |

## Ce qu'on en retient

1. **La marche entre l'acte I et l'acte II est très haute.** On passe de 95 à 100 % de victoires à environ 50 %. L'acte I est presque gratuit, l'acte II est un mur.
2. **L'élite de l'acte II est plus dure que le boss** : 17 % contre 57 %. La courbe est inversée, alors que le boss devrait être le sommet de l'acte.
3. **Les objectifs sont très inégaux.**
   - Trésor (87 %) et course (77 %) se gagnent bien plus facilement qu'une conquête.
   - Escorte (27 %) et régicide (33 %) sont bien plus durs, mais ce sont aussi ceux où un humain fait bien mieux qu'un bot.
4. **Trois modificateurs écrasent la partie** : Rancune, Horde et Forteresses, avec environ 20 % de victoires contre 50 % sans modificateur. Nuit polaire est presque neutre.
5. **Clans** : l'Ours ressort nettement (+20 points au-dessus de la moyenne), grâce à des bonus bruts qui ne demandent aucun effort. Le Castor et Garm ressortent en bas, mais leurs bonus sont justement ceux que le bot exploite mal.
6. **L'Ascension 5 met tout à zéro dès l'acte II.** C'est voulu pour un palier élevé, mais l'écart entre A0 et A5 se fait d'un bloc.

## Réglages appliqués

- Acte II (hors Valhalla) : croissance et plafond de troupes des bots ×0,965.
- Élite : plafond de troupes des bots ×0,9.
- Trésor : objectif ×1,15 dès l'acte II. Course : 40 % du territoire dès l'acte II en solo (35 % avant, et en multijoueur).
- Horde : plafond des bots ×0,95 (deux clans en plus, inchangé). Rancune : haine ×2,5 au lieu de ×3. Forteresses : un fort par clan, plus de cité.
- Ours : troupes maximum à +10 % au lieu de +15 %.

Un premier passage plus fort (acte II ×0,93, Horde ×0,88) faisait gagner 15 à 25 points sur tout l'acte II, au-delà de la cible. Les valeurs ci-dessus sont la version adoucie.

## Acte II avant et après (30 batailles par case, ±9 points)

| | Avant | Après |
|---|---|---|
| Boss | 57 % | 57 % |
| Conquête | 50 % | 53 % |
| Course | 77 % | 70 % |
| Escorte | 27 % | 43 % |
| Régicide | 33 % | 30 % |
| Survie | 37 % | 70 % |
| Trésor | 87 % | 87 % |
| Zone | 67 % | 80 % |
| Élite | 17 % | 23 % |
| Rancune | 17 % | 30 % |
| Horde | 20 % | 63 % |
| Forteresses | 23 % | 43 % |
| Ours | 70 % | 57 % |

Les trois modificateurs les plus punitifs rejoignent le peloton, l'Ours n'est plus au-dessus des autres clans, et l'élite reste sous le boss. Survie et Zone ont gagné plus que prévu : à surveiller avec de vrais joueurs.
