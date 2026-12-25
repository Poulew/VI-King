// Régression multijoueur : un hôte et deux invités dans des onglets (transport local ?net=local).
// Toute nouvelle mécanique doit être ajoutée ici : un invité doit voir son état et pouvoir agir comme l'hôte, et aucune attaque ne doit toucher un allié. Les parties rapides sont dans mp2.js.
// Sortie attendue : « échecs multijoueur 0 [] ».
const {chromium}=require('playwright'),path=require('path');
const GAME=require('url').pathToFileURL(path.join(__dirname,'..','index.html')).href+'?net=local';
const fails=[],W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>{console.log((c?'ok     ':'ÉCHEC  ')+m);if(!c)fails.push(m)};
(async()=>{
 const b=await chromium.launch(),ctx=await b.newContext({viewport:{width:1280,height:800}});
 await ctx.addInitScript(()=>{if(!sessionStorage.x){localStorage.setItem('bdg_prof',JSON.stringify({tut:3,mapc:1,pasc:1,xp:500,wins:{0:1}}));localStorage.setItem('bdg_opt',JSON.stringify({tips:false}));sessionStorage.x=1}});
 const errs=[],pg=[];for(let i=0;i<3;i++){const p=await ctx.newPage();p.on('pageerror',e=>errs.push('onglet '+i+' : '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('onglet '+i+' : '+m.text().split('\n')[0])});await p.goto(GAME);pg.push(p)}
 const[H,A,B]=pg;await W(700);
 await H.evaluate(()=>window.__bdg.mpCreate());await W(400);const code=await H.evaluate(()=>window.__bdg.NET.code);
 await A.evaluate(c=>window.__bdg.mpJoin(c),code);await W(300);await B.evaluate(c=>window.__bdg.mpJoin(c),code);await W(900);
 await H.evaluate(()=>{const N=window.__bdg.NET;N.set.mode='camp';N.set.size='p';N.set.nAI=3});
 const pA=await A.evaluate(()=>window.__bdg.NET.lob.you),pB=await B.evaluate(()=>window.__bdg.NET.lob.you);
 await H.evaluate(()=>window.__bdg.mpStart());await W(300);await H.evaluate(()=>document.querySelector('#mcard .row button.main').click());await W(500);
 await H.evaluate(()=>{const B=window.__bdg,n=B.run.map.rows[0].find(Boolean);n.type='combat';n.obj='conquete';n.mod=null;n.mod2=null;B.enterNode(n)});await W(1500);
 // --- point de départ choisi par chaque invité
 const spawn=P=>P.evaluate(()=>{const G=window.__bdg.G,W=G.W;for(let k=0;k<40000;k++){const i=Math.floor(Math.random()*G.N),x=i%W,y=i/W|0;if(!G.terrain[i]||G.owner[i]!==-1||x<8||y<8||x>W-8||y>G.H-8)continue;let f=true;for(let dy=-7;dy<=7&&f;dy++)for(let dx=-7;dx<=7;dx++)if(G.owner[(y+dy)*W+x+dx]>=0){f=false;break}if(f){window.__bdg.act(null,i);return i}}return -1});
 await spawn(A);await W(300);await spawn(B);await W(700);
 const kA=await H.evaluate(a=>window.__bdg.NET.pmap[a],pA),kB=await H.evaluate(b=>window.__bdg.NET.pmap[b],pB);
 ok(await H.evaluate(([a,b])=>window.__bdg.G.nations[a].tiles>0&&window.__bdg.G.nations[b].tiles>0,[kA,kB]),'départ : chaque invité choisit son point de départ');
 // --- lancement : tout le monde prêt
 ok(await A.evaluate(()=>{const b=document.querySelector('#b-start');return !b.classList.contains('hidden')&&!b.disabled&&/prêt/.test(b.textContent)}),'lancement : bouton « Je suis prêt » chez l’invité');
 await A.click('#b-start');await B.click('#b-start');await W(400);
 ok(await H.evaluate(()=>window.__bdg.G.phase==='spawn'&&/2\/3/.test(document.querySelector('#b-start').textContent)),'lancement : l’hôte voit 2/3 prêts et la bataille attend');
 await H.evaluate(()=>{const B=window.__bdg,G=B.G;for(let k=0;k<40000&&!G.nations[0].tiles;k++){const i=Math.floor(Math.random()*G.N);if(G.terrain[i]&&G.owner[i]===-1)B.act(null,i)}const s=document.querySelector('#b-start');s.disabled=false;s.click()});await W(900);
 ok(await H.evaluate(()=>window.__bdg.G.phase==='play'),'lancement : la bataille part quand tous sont prêts');
 await H.evaluate(()=>window.__bdg.mq.setPaused(true));await W(300);
 // utilitaires côté hôte
 const edge=(k,own)=>H.evaluate(([k,own])=>{const G=window.__bdg.G,W=G.W;for(let i=0;i<G.N;i++)if(G.owner[i]===k){for(const j of[i+1,i-1,i+W,i-W])if(j>=0&&j<G.N&&G.terrain[j]&&G.owner[j]===own&&!G.blocked[j])return j}return -1},[k,own]);
 await H.evaluate(([a,b])=>{const G=window.__bdg.G;for(const k of[a,b]){G.nations[k].troops=5000;G.nations[k].gold=5000;G.nations[k].wood=500;G.nations[k].stone=500}},[kA,kB]);
 // --- attaque d'une terre libre par un invité
 {const t=await edge(kA,-1),t0=await H.evaluate(([a,t])=>{const G=window.__bdg.G,x=t%G.W,y=t/G.W|0;G.game=G.game.filter(g=>(g.x-x)**2+(g.y-y)**2>16);return G.nations[a].troops},[kA,t]);await W(200);await A.evaluate(t=>window.__bdg.act(null,t),t);await W(400);
  ok(await H.evaluate(([a,t0])=>window.__bdg.G.attacks.some(x=>x.att===a)||window.__bdg.G.nations[a].troops<t0,[kA,t0]),'attaque : l’offensive de l’invité part de son clan'+' (t='+t+')')}
 // --- construction
 {const t=await H.evaluate(a=>{const G=window.__bdg.G;const W=G.W,far=i=>[...G.bld,...G.sites].every(q=>((q.t%W)-(i%W))**2+((q.t/W|0)-(i/W|0))**2>=9*G.K2);for(let i=0;i<G.N;i++)if(G.owner[i]===a&&!G.blocked[i]&&far(i))return i;for(let i=0;i<G.N;i++)if(G.owner[i]===-1&&G.terrain[i]&&far(i)){window.__bdg.capture(i,a);return i}return -1},kA);
  await A.evaluate(t=>{document.querySelector('#builds .bb[data-b="city"]').click();window.__bdg.act(null,t)},t);await W(400);
  ok(await H.evaluate(([a,t])=>{const G=window.__bdg.G;return G.sites.some(x=>x.t===t&&x.o===a)||!!G.bAt.get(t)},[kA,t]),'construction : l’invité ouvre un chantier sur ses terres')}
 // --- pouvoir de rôle
 {const has=await A.evaluate(()=>!!document.querySelector('#powers .pw'));ok(has,'pouvoirs : l’invité a son pouvoir de rôle');
  if(has){await H.evaluate(()=>window.__bdg.mq.setPaused(false));await W(300);const t=await H.evaluate(a=>{const G=window.__bdg.G;for(let i=0;i<G.N;i++)if(G.owner[i]===a)return i;return 0},kA);
   await A.evaluate(t=>{const b=document.querySelector('#powers .pw');b.disabled=false;b.click();if(window.__bdg.G.power)window.__bdg.act(null,t)},t);await W(500);
   ok(await H.evaluate(a=>Object.keys(window.__bdg.G.nations[a].pcd||{}).length>0,kA),'pouvoirs : le pouvoir de rôle de l’invité est lancé par son clan');await H.evaluate(()=>window.__bdg.mq.setPaused(true))}}
 // --- diplomatie : don d'or à un clan bot
 {const ai=await H.evaluate(()=>{const G=window.__bdg.G;return G.nations.find(n=>!n.player&&!n.human&&n.alive&&!n.micro&&!n.boss&&!n.lord).id});
  const fid=await A.evaluate(([ai,k])=>ai===0?k:ai===k?0:ai,[ai,kA]);const g0=await H.evaluate(([a,ai])=>[window.__bdg.G.nations[a].gold,window.__bdg.G.nations[ai].gold],[kA,ai]);
  await A.evaluate(n=>window.__bdg.NET.host.send({t:'in',a:'gift',n,r:.3}),fid);await W(400);
  const g1=await H.evaluate(([a,ai])=>[window.__bdg.G.nations[a].gold,window.__bdg.G.nations[ai].gold],[kA,ai]);ok(g1[0]<g0[0]&&g1[1]>g0[1],'diplomatie : l’or donné par l’invité sort de son trésor')}
 // --- PvE : gibier et camps pour chaque clan, visibles et chassables
 {const pv=await H.evaluate(([a,b])=>{const G=window.__bdg.G;return[G.game.some(g=>g.pid===a),G.game.some(g=>g.pid===b),G.camps.some(c=>c.pid===a),G.camps.some(c=>c.pid===b),G.game.some(g=>!g.pid)]},[pA,pB]);
  ok(pv.every(Boolean),'PvE : gibier et camps de pillards pour l’hôte et chaque invité'+(pv.every(Boolean)?'':' '+JSON.stringify(pv)+' '+await H.evaluate(()=>window.__bdg.G.cfg.style)));
  await W(400);ok(await A.evaluate(()=>{const G=window.__bdg.G;return !!(G.game&&G.game.length&&G.camps&&G.camps.length&&G.game.every(g=>g.T&&g.T.c))}),'PvE : l’invité voit gibier et camps');
  const t=await edge(kA,-1);const u=await H.evaluate(([a,t])=>{const G=window.__bdg.G,g=G.game.find(x=>x.pid===a);g.x=t%G.W+.5;g.y=(t/G.W|0)+.5;return g.uid},[pA,t]);const tr0=await H.evaluate(a=>window.__bdg.G.nations[a].troops,kA);
  await W(300);await A.evaluate(t=>window.__bdg.act(null,t),t);await W(400);
  ok(await H.evaluate(([u,a,tr])=>!window.__bdg.G.game.some(g=>g.uid===u)&&window.__bdg.G.nations[a].troops>tr,[u,kA,tr0]),'PvE : l’invité chasse, le butin va à son clan');
  const c=await H.evaluate(([b,k])=>{const G=window.__bdg.G,W=G.W;let t=-1;for(let i=0;i<G.N&&t<0;i++)if(G.owner[i]===k)for(const j of[i+2,i-2]){if(j>=0&&G.terrain[j]&&G.owner[j]===-1&&G.owner[(i+j)/2]!==-2){t=j;break}}const c=G.camps.find(x=>x.pid===b);c.x=t%W;c.y=t/W|0;c.hp=10;G.game=G.game.filter(g=>(g.x-c.x)**2+(g.y-c.y)**2>60);return[t,Math.round(G.nations[k].gold)]},[pB,kB]);
  await W(300);await B.evaluate(t=>window.__bdg.act(null,t),c[0]);await W(400);
  ok(await H.evaluate(([b,k,g])=>!window.__bdg.G.camps.find(x=>x.pid===b).alive&&window.__bdg.G.nations[k].gold>g+100,[pB,kB,c[1]]),'PvE : l’invité rase son camp de pillards et touche le butin')}
 // --- titan : visible chez l'invité, achevé par l'invité
 {await H.evaluate(()=>window.__bdg.titanSpawn('giant'));await H.evaluate(()=>window.__bdg.mq.setPaused(false));await W(500);await H.evaluate(()=>window.__bdg.mq.setPaused(true));
  ok(await A.evaluate(()=>!!window.__bdg.G.titan),'titan : l’invité voit le titan');
  const t=await H.evaluate(a=>{const G=window.__bdg.G;let t=0;for(let i=0;i<G.N;i++)if(G.owner[i]===a){t=i;break}const f=G.titan;f.x=t%G.W+.5;f.y=(t/G.W|0)+.5;f.hp=20;f.pCd=0;return t},kA);
  await W(300);await A.evaluate(t=>window.__bdg.act(null,t),t);await W(400);
  ok(await H.evaluate(()=>!window.__bdg.G.titan&&!!window.__bdg.G.titanSlain),'titan : l’invité porte le coup fatal')
  await W(400);ok(await A.evaluate(()=>{const B=window.__bdg;return !!(B.run.titans&&B.run.titans.giant)}),'titan : le pouvoir du titan revient à l’invité qui l’abat');
  ok(await H.evaluate(a=>{const B=window.__bdg;return !!(B.run.mpTit&&B.run.mpTit[a]&&B.run.mpTit[a].giant)&&!(B.run.titans&&B.run.titans.giant)},pA),'titan : l’hôte ne reçoit pas le pouvoir abattu par l’invité');
  const pw=await A.evaluate(()=>{const B=window.__bdg;for(const k of Object.keys(B.mq.POWER))if(B.mq.hasPower(k)&&!B.mq.POWER[k].role)return k;return null});ok(!!pw,'titan : l’invité a le pouvoir dans sa barre');
  if(pw){await H.evaluate(()=>window.__bdg.mq.setPaused(false));const t=await H.evaluate(([a,b])=>{const G=window.__bdg.G;for(let i=0;i<G.N;i++){const o=G.owner[i];if(o>0&&o!==a&&o!==b&&G.nations[o].alive&&!G.nations[o].micro&&!window.__bdg.allied(0,o))return i}return -1},[kA,kB]);await A.evaluate(([k,t])=>{const B=window.__bdg;B.G.pcd={};B.mq.setPower(k);B.act(null,t)},[pw,t]);await W(500);await H.evaluate(()=>window.__bdg.mq.setPaused(true));
   ok(await H.evaluate(([a,k])=>{const N=window.__bdg.G.nations[a];return !!(N.mqPcd&&N.mqPcd[k])&&!(window.__bdg.G.pcd||{})[k]},[kA,pw]),'titan : l’invité lance le pouvoir du titan, avec sa propre recharge')}}
 // --- boss : le coup de grâce est permis aux invités
 {const r=await H.evaluate(a=>{const B=window.__bdg,G=B.G,D=G.nations.find(n=>!n.player&&!n.human&&n.alive&&!n.micro&&n.tiles>4);D.boss=true;D.peakT=D.tiles*4;let t=-1;
   for(let i=0;i<G.N&&t<0;i++)if(G.owner[i]===D.id){const W=G.W;for(const j of[i+1,i-1,i+W,i-W])if(j>=0&&G.terrain[j]&&G.owner[j]!==D.id){B.capture(j,a);t=i;break}}
   B.launch(a,t,800,null);B.tick();B.tick();const ok=G.attacks.some(x=>x.att===a&&x.tgt===D.id&&!x.dead);D.boss=false;return ok},kA);
  ok(r,'boss : l’offensive d’un invité sur un boss affaibli n’est pas arrêtée')}
 // --- jamais de conquête d'un allié
 {const r=await H.evaluate(a=>{const B=window.__bdg,G=B.G;let L=-1;for(let i=0;i<G.N;i++)if(G.owner[i]===0&&G.coast[i]){L=i;break}if(L<0)return null;const n0=G.nations[0].tiles;
   G.boats.push({owner:a,tgt:0,path:[L,L],k:5,land:L,troops:300,uid:999999});B.tick();return G.owner[L]===0&&!G.attacks.some(x=>x.att===a&&x.tgt===0)},kA);
  ok(r!==false,'alliés : un drakkar qui débarque chez un allié ne le conquiert pas'+(r==null?' (pas de côte, non vérifié)':''))
  const r2=await H.evaluate(([a,b])=>{const G=window.__bdg.G;const x={att:a,tgt:b,island:0,troops:500,fx:0,fy:0,rebuilt:true,uid:999998,t0:G.time,heap:{size:0,pop(){},push(){}},inSet:new Set()};G.attacks.push(x);window.__bdg.tick();return x.dead},[kA,kB]);
  ok(r2,'alliés : une offensive vers un allié s’arrête aussitôt')}
 // --- tertre sacré : les terres de l'équipe comptent
 ok(await H.evaluate(([a,b])=>window.__bdg.mq.mqZMine(new Map([[0,5],[a,7],[b,3]]))===15,[kA,kB]),'tertre : la part de l’équipe compte pour la prise');
 // --- offre d'alliance d'un clan bot à un invité
 {const m=await H.evaluate(([a,k])=>{const B=window.__bdg,G=B.G,m=G.nations.find(x=>!x.player&&!x.human&&x.alive&&!x.micro&&!x.boss&&!x.lord&&!B.allied(k,x.id));const f=v=>v===0?k:v===k?0:v;G.mqOf={[a]:{n:f(m.id),until:G.time+15}};B.NET.conns.find(c=>c.pid===a).send({t:'mpeq',k:'off',n:f(m.id),s:15});return m.id},[pA,kA]);
  await W(400);ok(await A.evaluate(()=>!document.querySelector('#offer').classList.contains('hidden')),'diplomatie : l’invité reçoit les offres d’alliance des bots');
  await A.evaluate(()=>document.querySelector('#offer button.main').click());await W(400);ok(await H.evaluate(([k,m])=>!!window.__bdg.allied(k,m),[kA,m]),'diplomatie : l’alliance acceptée lie le bot au clan de l’invité')}
 // --- messages vus du point de vue de chacun : « Vous tenez… » ne concerne que le bon joueur
 await H.evaluate(([a,b])=>{const M=window.__bdg.mq;M.mqPer(me=>M.banner('Perspective',me===0?'hôte':me===a?'invitéA':me===b?'invitéB':'?','weather'));M.mqLA('Annonce commune de test.','warn')},[kA,kB]);await W(500);
 {const dl=P=>P.evaluate(()=>(window.__bdg.G.dlog||[]).map(x=>x.x).filter(x=>/Perspective/.test(x)).join('|'));const h=await dl(H),a=await dl(A),bb=await dl(B);
  ok(/hôte/.test(h)&&!/invité/.test(h)&&/invitéA/.test(a)&&!/hôte|invitéB/.test(a)&&/invitéB/.test(bb)&&!/hôte|invitéA/.test(bb),'messages : chaque joueur reçoit la bannière écrite pour lui'+(' ['+h+' / '+a+' / '+bb+']'));
  ok(await A.evaluate(()=>/Annonce commune de test/.test(document.querySelector('#log').textContent)),'messages : les annonces des cartes et prodiges arrivent chez les invités')}
 // --- bourgs : les grappes de bâtiments d'un invité sont reconnues et affichées chez lui
 {const ts=await H.evaluate(a=>{const B=window.__bdg,G=B.G,W=G.W,out=[];for(let i=0;i<G.N&&out.length<3;i++){if(G.owner[i]!==a||G.bAt.has(i)||G.blocked[i])continue;const x=i%W,y=i/W|0;if(out.every(j=>{const d=(j%W-x)**2+((j/W|0)-y)**2;return d>=9*G.K2&&d<=30*G.K2})&&G.bld.every(b=>((b.t%W)-x)**2+((b.t/W|0)-y)**2>=9*G.K2))out.push(i)}for(const i of out)B.mq.addBld(i,'city');return out.length},kA);
  await W(1600);ok(ts<3||await A.evaluate(()=>window.__bdg.mq.BQ.cl.some(c=>c.o===0&&c.tier>=2)),'bourgs : l’invité voit ses bâtiments former un village')}
 // --- prodiges : tirés aussi en multijoueur, visibles chez les invités
 ok(await H.evaluate(()=>{const B=window.__bdg;B.run.wins=Math.max(1,B.run.wins|0);B.G.pdSet=null;B.G.pdDone=null;return Object.keys({chasse:1,naglfar:1,pontg:1,festin:1,hareng:1,jorm:1}).some(k=>B.mq.pdOK(k))}),'prodiges : tirés en multijoueur');
 await H.evaluate(()=>{const B=window.__bdg;B.G.ev=null;B.mq.evStart('festin')});await W(500);
 ok(await A.evaluate(()=>!!window.__bdg.G.ev&&window.__bdg.G.ev.k==='festin'),'prodiges : l’invité voit le Festin d’Ægir');
 await H.evaluate(()=>{window.__bdg.G.ev=null});
 // --- pause et vitesse
 await H.evaluate(()=>window.__bdg.mq.setPaused(false));await W(300);
 await A.click('#b-pause');await W(400);ok(await H.evaluate(()=>window.__bdg.G.paused),'commandes : l’invité met en pause');
 await W(600);await B.click('#b-pause');await W(400);ok(await H.evaluate(()=>!window.__bdg.G.paused),'commandes : un autre invité relance');
 await A.click('[data-sp="2"]');await W(400);ok(await H.evaluate(()=>window.__bdg.G.speed===2),'commandes : l’invité règle la vitesse');await H.evaluate(()=>{window.__bdg.G.speed=1});
 // --- abandon individuel d'un invité (l'équipe continue)
 await A.evaluate(()=>window.__bdg.mq.surrAsk());await W(200);
 ok(await A.evaluate(()=>[...document.querySelectorAll('#mcard .row button')].some(b=>/Abandonner seul/.test(b.textContent))),'capitulation : l’invité peut abandonner seul');
 await A.evaluate(()=>[...document.querySelectorAll('#mcard .row button')].find(b=>/Abandonner seul/.test(b.textContent)).click());await W(500);
 ok(await H.evaluate(a=>!window.__bdg.G.nations[a].human&&!window.__bdg.G.over,kA)&&await A.evaluate(()=>!!window.__bdg.G.spec),'capitulation : l’invité qui abandonne passe spectateur, la bataille continue');
 // --- capitulation par vote
 await B.evaluate(()=>window.__bdg.mq.surrAsk());await W(200);await B.evaluate(()=>[...document.querySelectorAll('#mcard .row button')].find(b=>/Proposer/.test(b.textContent)).click());await W(500);
 ok(await H.evaluate(()=>{const e=document.querySelector('#mqv');return !!e&&!e.hidden&&/Capituler/.test(e.textContent)}),'capitulation : le vote lancé par un invité s’ouvre chez chacun');
 for(const P of[H,B])await P.evaluate(()=>[...document.querySelectorAll('#mqv .o button')].find(b=>/Capituler/.test(b.textContent)).click());await W(500);
 ok(await H.evaluate(()=>!!window.__bdg.G.over),'capitulation : la majorité l’emporte');await W(2500);
 // --- campagne : feu de camp, marchand, votes, récompenses
 await H.evaluate(()=>{const B=window.__bdg;B.hideModal();B.run.glory=600;B.run.silver=300;B.run.banners=2});for(const P of[A,B])await P.evaluate(()=>window.__bdg.hideModal());
 await H.evaluate(()=>window.__bdg.mq.mqFire());await W(500);
 ok(await A.evaluate(()=>document.querySelector('#mtitle')?.textContent==='Campement'&&document.querySelectorAll('#mcard .mqh').length>=2),'feu de camp : l’invité a les mêmes choix que l’hôte');
 await A.evaluate(()=>[...document.querySelectorAll('#mcard .pc')].find(x=>/Amélioration/.test(x.textContent)).click());await B.evaluate(()=>[...document.querySelectorAll('#mcard .row button')].find(b=>/Recoudre/.test(b.textContent)).click());await W(400);
 ok(await H.evaluate(a=>{const B=window.__bdg,b=B.run.mpBup[a]||{},t=Object.keys(b)[0];return !!t&&B.mq.blv({human:true,pid:a},t)===2&&B.run.banners===3},pA),'feu de camp : amélioration propre à l’invité, bannière commune recousue');
 await H.evaluate(()=>window.__bdg.mq.mqShopOffer());await W(500);
 ok(await A.evaluate(()=>document.querySelector('#mtitle')?.textContent==='Votre étal'&&document.querySelectorAll('#mcard .pc').length>=7),'marchand : étal complet chez l’invité');
 {const g0=await H.evaluate(()=>window.__bdg.run.glory);await A.evaluate(()=>[...document.querySelectorAll('#mcard .pc')].find(b=>!b.disabled&&/gloire/.test(b.textContent)).click());await B.evaluate(()=>[...document.querySelectorAll('#mcard .pc')].find(b=>/Bannière neuve/.test(b.textContent)).click());await W(400);
  ok(await H.evaluate(g=>window.__bdg.run.glory<g&&window.__bdg.run.banners===4,g0),'marchand : achats et services des invités sur la bourse commune')}
 for(const P of[A,B])await P.evaluate(()=>{const b=[...document.querySelectorAll('#mcard .row button')].find(b=>/Quitter le marchand/.test(b.textContent));b&&b.click()});await W(300);
 await H.evaluate(()=>{window.__td=0;window.__bdg.mq.thingOffer(()=>{window.__td=1})});await W(400);
 ok(await A.evaluate(()=>/Thing/.test(document.querySelector('#mqv')?.textContent||'')),'Thing : les invités votent');
 for(const P of[A,B])await P.evaluate(()=>document.querySelectorAll('#mqv .o button')[0].click());await W(200);await H.evaluate(()=>{const bs=document.querySelectorAll('#mqv .o button');bs[bs.length-1].click()});await W(600);
 ok(await H.evaluate(()=>window.__td===1&&!!window.__bdg.run.law),'Thing : la majorité décide la loi');
 await H.evaluate(()=>{window.__ad=0;window.__bdg.mq.artOffer(2,'Butin','Une relique.',()=>{window.__ad=1})});await W(400);
 for(const P of[H,A,B])await P.evaluate(()=>document.querySelectorAll('#mqv .o button')[1].click());await W(600);
 ok(await H.evaluate(()=>window.__ad===1&&Object.keys(window.__bdg.run.art||{}).length===1),'reliques communes : votées par l’équipe');
 await H.evaluate(()=>{window.__pd=0;window.__pn={};window.__bdg.mq.pactOffer(window.__pn,()=>{window.__pd=1})});await W(400);
 for(const P of[H,A,B])await P.evaluate(()=>document.querySelectorAll('#mqv .o button')[0].click());await W(600);
 ok(await H.evaluate(()=>window.__pd===1&&!!window.__pn.pact),'pacte des Nornes : voté par l’équipe');
 // --- relique de seigneur : un pouvoir peut être voté, chaque clan le reçoit
 await H.evaluate(()=>{window.__rd=0;window.__bdg.mq.relicOffer(()=>{window.__rd=1})});await W(400);
 ok(await A.evaluate(()=>/Pouvoir :/.test(document.querySelector('#mqv')?.textContent||'')),'reliques : les pouvoirs de relique sont proposés au vote de l’équipe');
 for(const P of[H,A,B])await P.evaluate(()=>{const b=[...document.querySelectorAll('#mqv .o button')].find(x=>/Pouvoir :/.test(x.textContent));b&&b.click()});await W(600);
 const rel=await H.evaluate(()=>Object.keys(window.__bdg.run.relics||{})[0]||null);
 ok(!!rel&&await H.evaluate(([p,k])=>window.__bdg.mq.mqOwnsPw(p,k),[pA,rel]),'reliques : le pouvoir voté appartient aussi à chaque invité');
 // --- défaite contre un boss : l'équipe vote pour réessayer
 await H.evaluate(()=>{window.__bdg.mq.mqRetry({type:'boss'},'Défaite de test.',20)});await W(400);
 ok(await B.evaluate(()=>/Réessayer/.test(document.querySelector('#mqv')?.textContent||'')),'boss vaincu : les invités votent pour réessayer ou revenir à la carte');
 for(const P of[H,A,B])await P.evaluate(()=>[...document.querySelectorAll('#mqv .o button')].find(x=>/carte/.test(x.textContent)).click());await W(600);
 ok(await H.evaluate(()=>!document.querySelector('#mqv')||document.querySelector('#mqv').hidden),'boss vaincu : le vote est tranché');
 // --- vassaux de l'équipe : bonus de troupes pour chaque clan humain
 {const r=await H.evaluate(([a,b])=>{const B=window.__bdg,G=B.G,ks=G.nations.filter(n=>(n.player||n.human)&&n.alive).map(n=>n.id),t0=ks.map(k=>G.nations[k].troops);B.run.vas=2;B.mq.mqVas();return{ok:ks.length>=2&&ks.every((k,i)=>Math.abs(G.nations[k].troops-t0[i]*1.1)<1),left:B.run.vas,n:ks.length,ph:G.phase}},[pA,pB]);
  ok(r.ok&&!r.left,'vassaux : +5 % de troupes par vassal pour chaque clan humain de l’équipe '+JSON.stringify(r))}
 // --- destin de l'acte V : vassaux et clans écrasés décidés par l'équipe, destin montré à tous
 {const f0=await H.evaluate(()=>{const B=window.__bdg,r=B.run,ns=B.G.nations.filter(n=>!n.player&&!n.human&&!n.micro&&!n.boss&&!n.lord).slice(0,2);window.__fd=0;const o=[r.fV|0,r.fX|0];B.mq.mqSurrC(ns,()=>{window.__fd=1});return o});await W(400);
  ok(await A.evaluate(()=>/se rend/.test(document.querySelector('#mqv')?.textContent||'')),'destin : les invités votent le sort des clans qui se rendent');
  for(const P of[H,A,B])await P.evaluate(()=>[...document.querySelectorAll('#mqv .o button')].find(x=>/Écraser/.test(x.textContent)).click());await W(700);
  for(const P of[H,A,B])await P.evaluate(()=>[...document.querySelectorAll('#mqv .o button')].find(x=>/Vassaliser/.test(x.textContent)).click());await W(700);
  ok(await H.evaluate(f=>window.__fd===1&&(window.__bdg.run.fX|0)===f[1]+1&&(window.__bdg.run.fV|0)===f[0]+1,f0),'destin : vassaux et clans écrasés comptent pour l’équipe');
  for(const P of[A,B])await P.evaluate(()=>window.__bdg.hideModal());
  await H.evaluate(()=>{const B=window.__bdg,r=B.run;r.fV=3;r.fX=0;r.fT=0;r.fate=B.mq.fateOf();r.fateR={open:['Le Thing des rois'],shut:[]};B.mq.mqFateTo()});await W(800);
  ok(await A.evaluate(()=>document.querySelector('#mtitle')?.textContent==='Le destin de l’équipe'&&/Suzerain/.test(document.querySelector('#mcard').textContent)),'destin : l’invité voit le destin de l’équipe');
  for(const P of[A,B])await P.evaluate(()=>window.__bdg.hideModal())}
 for(const P of[A,B])await P.evaluate(()=>window.__bdg.hideModal());
 await H.evaluate(()=>window.__bdg.mq.campOffer({c:.72,r:.24,l:.04,upG:1},'Victoire de test.'));await W(500);
 ok(await B.evaluate(()=>[...document.querySelectorAll('#mcard .pc')].some(x=>/Amélioration/.test(x.textContent))),'récompense : l’amélioration garantie arrive aussi aux invités');
 await B.evaluate(()=>[...document.querySelectorAll('#mcard .pc')].find(x=>/Amélioration/.test(x.textContent)).click());await W(400);
 ok(await H.evaluate(b=>Object.keys(window.__bdg.run.mpBup[b]||{}).length>0,pB),'récompense : l’amélioration de l’invité est enregistrée');
 // --- cartes de l'accès anticipé en multijoueur : carte et état transmis aux invités
 for(const P of[H,A,B])await P.evaluate(()=>window.__bdg.hideModal());
 await H.evaluate(()=>{const B=window.__bdg,n=B.run.map.rows[1].find(Boolean);n.type='combat';n.obj='conquete';n.mod=null;n.mod2=null;n.style='aurore';n.biome=null;n.pactAsked=1;B.enterNode(n)});await W(2500);
 ok(await H.evaluate(()=>window.__bdg.G.cfg.style==='aurore'&&!!window.__bdg.G.eam),'cartes : une carte spéciale se joue en multijoueur');
 if(rel)ok(await A.evaluate(k=>!!(window.__bdg.run.relics||{})[k]&&window.__bdg.mq.hasPower(k),rel),'reliques : l’invité a le pouvoir de relique dans sa barre');
 {const t0=Date.now();let okA=false;while(!okA&&Date.now()-t0<12000){okA=await A.evaluate(()=>{const G=window.__bdg.G;return !!G&&!!G.eam&&G.eam.k==='aurore'&&!!G.shape&&ArrayBuffer.isView(G.shape.brT)&&ArrayBuffer.isView(G.eam.mine)});if(!okA)await W(200)}
  ok(okA,'cartes : l’invité reçoit la carte spéciale et son état')}
 {const i=await H.evaluate(()=>{const G=window.__bdg.G,b=G.eam.br[0];b.on=0;for(const i of G.terrain.keys())if(G.terrain[i]&&!G.blocked[i]&&G.owner[i]<0){G.blocked[i]=1;return i}return -1});await W(600);
  ok(await A.evaluate(i=>{const G=window.__bdg.G;return G.blocked[i]===1&&G.eam.br[0].on===0},i),'cartes : les ponts et cases bloquées suivent chez l’invité')}
 // --- boss de l'accès anticipé en coop : mécanique active, état visible chez l'invité, l'équipe compte
 const boss=async(b,act)=>{for(const P of[H,A,B])await P.evaluate(()=>{window.__bdg.hideModal();const v=document.querySelector('#mqv');if(v)v.hidden=true});
  await H.evaluate(([b,act])=>{const B=window.__bdg;B.run.act=act;B.run.map.boss.b=b;const n=B.run.map.boss;n.done=false;B.enterNode(n)},[b,act]);await W(2500)};
 await boss('graf',2);
 ok(await H.evaluate(()=>!!window.__bdg.G.ebB&&window.__bdg.G.ebB.k==='graf'),'boss : Grafvitnir se joue en multijoueur');
 ok(await A.evaluate(()=>{const G=window.__bdg.G;return !!G.ebB&&G.ebB.k==='graf'&&!!G.ebB.w&&G.nations[G.ebB.B]&&G.nations[G.ebB.B].boss}),'boss : l’invité voit le dragon et son état');
 // --- départ imposé contre un boss : chaque joueur est placé loin du boss et des autres, les clics sont refusés
 {const r=await H.evaluate(()=>{const B=window.__bdg,G=B.G,W=G.W,T=B.mq.fspTarget(),hs=G.nations.filter(n=>n.player||n.human);return{fsp:G.fsp,n:hs.length,placed:hs.every(n=>n.tiles>0&&n.cap!=null),far:T?hs.every(n=>Math.hypot(n.cap%W-T.x,(n.cap/W|0)-T.y)>Math.min(W,G.H)*.15):false,apart:hs.every((a,i)=>hs.every((b,j)=>i===j||Math.hypot(a.cap%W-b.cap%W,(a.cap/W|0)-(b.cap/W|0))>6))}});
  ok(r.fsp&&r.n===3&&r.placed&&r.far&&r.apart,'départ imposé : chaque joueur humain est placé loin du boss et des autres '+JSON.stringify(r));
  ok(await A.evaluate(()=>!!window.__bdg.G.fsp&&/imposé/.test(document.querySelector('#sp-t').textContent)),'départ imposé : l’invité en est prévenu');
  const kq=await H.evaluate(a=>window.__bdg.NET.pmap[a],pA),c0=await H.evaluate(k=>window.__bdg.G.nations[k].cap,kq);
  await A.evaluate(()=>{const G=window.__bdg.G;for(let k=0;k<5000;k++){const i=Math.floor(Math.random()*G.N);if(G.terrain[i]&&G.owner[i]===-1){window.__bdg.act(null,i);return}}});await W(400);
  ok(await H.evaluate(([k,c])=>window.__bdg.G.nations[k].cap===c,[kq,c0]),'départ imposé : le clic de l’invité ne déplace pas son départ')}
 await boss('logi',2);
 {const kA2=await H.evaluate(a=>window.__bdg.NET.pmap[a],pA);ok(await H.evaluate(k=>window.__bdg.mq.mqT0(k)&&window.__bdg.mq.mqT0(0)&&!window.__bdg.mq.mqT0(-1),kA2),'boss : les terres des invités comptent pour l’équipe (épée, cendres, fils, anneaux)');
  ok(await A.evaluate(()=>{const G=window.__bdg.G;return !!G.ebB&&G.ebB.k==='logi'&&Array.isArray(G.ebB.ash)}),'boss : l’invité voit l’épée et les cendres de Logi');
  await boss('jorm',5);
  ok(await H.evaluate(()=>!!window.__bdg.G.wsm),'boss : Jörmungandr et ses anneaux se jouent en multijoueur');await W(1500);
  ok(await A.evaluate(()=>{const G=window.__bdg.G;return !!G.wsm&&G.wsm.segs.length>0&&G.wsm.reg&&G.wsm.reg.length===G.N}),'boss : l’invité voit les anneaux du Serpent');
  const kA3=await H.evaluate(a=>window.__bdg.NET.pmap[a],pA);
  const r=await H.evaluate(k=>{const B=window.__bdg,G=B.G,M=G.wsm,s=M.segs.find(z=>z.alive);G.phase='play';const x=s.x|0,y=s.y|0,R=s.r+1;for(let yy=y-R;yy<=y+R;yy++)for(let xx=x-R;xx<=x+R;xx++){const i=yy*G.W+xx;if(i>=0&&i<G.N&&G.terrain[i]&&!G.blocked[i]&&(xx-x)**2+(yy-y)**2<=R*R)B.capture(i,k)}M.nt=0;B.mq.setPaused(false);return M.segs.indexOf(s)},kA3);
  await W(1500);ok(await H.evaluate(j=>!window.__bdg.G.wsm.segs[j].alive,r),'boss : un invité brise un anneau du Serpent')}
 // --- socle EA:boss2 : cœur du boss, sanctuaire, état chez l'invité ; un invité fait avancer l'objectif
 {const hp=()=>H.evaluate(()=>window.__bdg.G.b2?window.__bdg.G.b2.hp:-1),kq=()=>H.evaluate(a=>window.__bdg.NET.pmap[a],pA);
  const prep=k=>H.evaluate(k=>{const B=window.__bdg,G=B.G;G.phase='play';G.time=Math.max(G.time,G.cfg.truce+1);G.nations[k].troops=Math.max(G.nations[k].troops,4e6);G.nations[k].maxT=Math.max(G.nations[k].maxT||0,4e6);return 1},k);
  await boss('jarl',1);const k1=await kq();
  ok(await H.evaluate(()=>{const G=window.__bdg.G;return !!G.b2&&G.b2.k==='jarl'&&G.b2.hp===100&&!!G.b2m}),'boss2 : Hrafnir et son cœur se jouent en multijoueur');await W(1200);
  
  ok(await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2,t=E.cy*G.W+E.cx|0;B.capture(G.nations[E.B].cap,k);return G.owner[G.nations[E.B].cap]===E.B},k1),'boss2 : le sanctuaire résiste à la prise');
  await prep(k1);await H.evaluate(k=>{const B=window.__bdg,G=B.G,b=G.b2.bn[0];B.capture(b.t,k);B.mq.setPaused(false)},k1);await W(1500);
  {const v=await A.evaluate(()=>{const G=window.__bdg.G,bb=document.querySelector('#bossbar');return [!!G.b2,G.b2&&G.b2.k,G.b2&&G.b2.bn.length,bb.className]});ok(v[0]&&v[1]==='jarl'&&v[2]===3&&/b2/.test(v[3])&&!/hidden/.test(v[3]),'boss2 : l’invité voit le cœur de Hrafnir et ses bannières '+JSON.stringify(v))}const h1=await hp();ok(h1>0&&h1<100,'boss2 : un invité abat une bannière de Hrafnir ('+h1+')');await W(800);
  ok(await A.evaluate(()=>window.__bdg.G.b2&&window.__bdg.G.b2.hp<100),'boss2 : l’invité voit le cœur de Hrafnir baisser');
  await boss('fenrir',2);const k2=await kq();await prep(k2);
  const c2=await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2,W=G.W;for(let y=-E.R-6;y<=E.R+6;y++)for(let x=-E.R-6;x<=E.R+6;x++){const d=Math.hypot(x,y);if(d<=E.R+1||d>E.R+5)continue;const i=(E.cy+y|0)*W+(E.cx+x|0);if(i>=0&&i<G.N&&G.terrain[i]&&!G.blocked[i])B.capture(i,k)}E.ch=G.time+20;E.chD=0;G.nations[0].b2cd=0;G.nations[k].b2cd=0;B.mq.setPaused(false);return G.nations[E.B].cap},k2);
  await W(600);await A.evaluate(t=>{window.__bdg.G.ratio=1;window.__bdg.act(null,t)},c2);await W(1500);
  const h2=await hp();ok(h2>0&&h2<100,'boss2 : un invité frappe Fenrir enchaîné ('+h2+')');
  await boss('valk',2);const k3=await kq();await prep(k3);
  const f3=await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2,c=G.nations[k].cap,W=G.W;let s0=c;for(let q=0;q<400;q++){const i=c+Math.round(Math.random()*8-4)+Math.round(Math.random()*8-4)*W;if(i>=0&&i<G.N&&G.owner[i]===k&&Math.hypot(i%W-c%W,(i/W|0)-(c/W|0))>=3){s0=i;break}}const f={k:'rider',x:s0%W+.5,y:(s0/W|0)+.5,tt:c,o:E.B,hp:500,max:500,sp:.01,uid:9e6+Math.floor(Math.random()*1e5),ph:0};G.foes.push(f);E.rd.push({u:f.uid,t:c,x:f.x,y:f.y,k:0});E.wv=99;B.mq.setPaused(false);return s0},k3);
  if(f3==null)fails.push('boss2 : aucune Valkyrie créée');else{await W(500);await A.evaluate(t=>{window.__bdg.G.ratio=1;window.__bdg.act(null,t)},f3);await W(1500);
   const h3=await hp();ok(h3>0&&h3<100,'boss2 : un invité abat une Valkyrie de Sigrún ('+h3+')')}}
 // --- socle EA:boss2 (suite EA:boss2b) : Níðhögg, Surtr, Hel, Odin ; un invité fait avancer l'objectif
 {const hp=()=>H.evaluate(()=>window.__bdg.G.b2?window.__bdg.G.b2.hp:-1),kq=()=>H.evaluate(a=>window.__bdg.NET.pmap[a],pA);
  const prep=k=>H.evaluate(k=>{const B=window.__bdg,G=B.G;G.phase='play';G.time=Math.max(G.time,G.cfg.truce+1);G.nations[k].troops=Math.max(G.nations[k].troops,4e6);G.nations[k].maxT=Math.max(G.nations[k].maxT||0,4e6);B.mq.setPaused(false);return 1},k);
  // B2B:hydra
  await boss('hydra',3);{const k=await kq();await prep(k);await W(1500);
   ok(await H.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='hydra'&&E.hd.length>0}),'boss2 : Níðhögg et ses têtes se jouent en multijoueur');
   await H.evaluate(k=>{const B=window.__bdg,G=B.G,h=G.b2.hd.find(h=>h.st===0);if(h)B.capture(h.t,k);B.mq.setPaused(false)},k);await W(1000);
   await H.evaluate(()=>{const G=window.__bdg.G;for(const h of G.b2.hd)if(h.st===1)h.h=99});await W(1200);
   const h=await hp();ok(h>0&&h<100,'boss2 : un invité tranche et cautérise une tête de Níðhögg ('+h+')');
   ok(await A.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='hydra'&&E.hp<100&&E.hd.some(h=>h.st===2)}),'boss2 : l’invité voit la souche cautérisée de Níðhögg')}
  // B2B:surtr
  await boss('surtr',3);{const k=await kq();await prep(k);await W(1500);
   ok(await H.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='surtr'&&E.al.length>0}),'boss2 : Surtr et ses autels se jouent en multijoueur');
   await H.evaluate(k=>{const B=window.__bdg,G=B.G,l=G.b2.al.find(l=>!l.dn);if(l)B.capture(l.t,k);B.mq.setPaused(false)},k);await W(1500);
   const h=await hp();ok(h>0&&h<100,'boss2 : un invité éteint un autel de Surtr ('+h+')');
   ok(await A.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='surtr'&&E.hp<100&&E.al.some(l=>l.dn)}),'boss2 : l’invité voit l’autel éteint de Surtr')}
  // B2B:hel
  await boss('hel',3);{const k=await kq();await prep(k);await W(1200);
   ok(await H.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='hel'&&E.ln.length>=2&&E.day===1}),'boss2 : Hel, ses lanternes et le jour se jouent en multijoueur');
   await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2;E.sw=G.time+60;for(const l of E.ln)B.capture(l.t,k);B.mq.setPaused(false)},k);await W(2000);
   const h=await hp();ok(h>0&&h<100,'boss2 : un invité allume les lanternes de Hel ('+h+')');
   ok(await A.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='hel'&&E.hp<100&&E.lit>0}),'boss2 : l’invité voit Hel saigner et ses lanternes allumées')}
  // B2B:odin
  await boss('odin',3);{const k=await kq();await prep(k);await W(1500);
   ok(await H.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='odin'&&E.al.length>0&&E.rv.length===2}),'boss2 : Odin, ses autels et ses corbeaux se jouent en multijoueur');
   await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2;for(const r of E.rv)r.dn=G.time+600;const l=E.al.find(l=>!l.dn);if(l){B.capture(l.t,k);l.h=99}B.mq.setPaused(false)},k);await W(1500);
   const h=await hp();ok(h>0&&h<100,'boss2 : un invité abat un autel d’Odin hors de vue des corbeaux ('+h+')');
   ok(await A.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='odin'&&E.hp<100&&E.al.some(l=>l.dn)}),'boss2 : l’invité voit l’autel d’Odin tombé')}
  // B2B:fin
 }
 // --- socle EA:boss2, lot C : Grafvitnir, Logi, les Nornes, Hrungnir ; un invité fait avancer l'objectif
 {const hp=()=>H.evaluate(()=>window.__bdg.G.b2?window.__bdg.G.b2.hp:-1),kq=()=>H.evaluate(a=>window.__bdg.NET.pmap[a],pA);
  const prep=k=>H.evaluate(k=>{const B=window.__bdg,G=B.G;G.phase='play';G.time=Math.max(G.time,G.cfg.truce+1);G.b2.calm=0;G.nations[k].troops=Math.max(G.nations[k].troops,4e6);G.nations[k].b2cd=0;return 1},k);
  await boss('graf',2);let k=await kq();await prep(k);
  const g=await H.evaluate(k=>{const B=window.__bdg,G=B.G,w=G.ebB.w,c=G.nations[k].cap;w.x=c%G.W+.5;w.y=(c/G.W|0)+.5;w.st='up';w.stT=G.time+99;B.mq.setPaused(false);return c},k);
  await W(500);await A.evaluate(t=>{window.__bdg.G.ratio=1;window.__bdg.act(null,t)},g);await W(1500);
  {const h=await hp();ok(h>0&&h<100,'boss2 : un invité blesse Grafvitnir à terre ('+h+')');ok(await A.evaluate(()=>{const G=window.__bdg.G;return !!G.b2&&G.b2.k==='graf'&&!!G.ebB&&G.ebB.w.max===12}),'boss2 : l’invité voit le cœur de Grafvitnir et ses blessures')}
  await boss('logi',3);k=await kq();await prep(k);
  await H.evaluate(k=>{const B=window.__bdg,G=B.G;B.capture(G.ebB.sw,k);B.mq.setPaused(false)},k);await W(1500);
  {const h=await hp();ok(h>0&&h<100,'boss2 : un invité prend l’épée de Logi ('+h+')')}
  await boss('nornes',2);k=await kq();await prep(k);
  await H.evaluate(k=>{const B=window.__bdg,G=B.G;G.b2.lk=0;B.capture(G.ebB.th[0].n,k);B.mq.setPaused(false)},k);await W(1500);
  {const h=await hp();ok(h>0&&h<100,'boss2 : un invité coupe un fil des Nornes ('+h+')');ok(await A.evaluate(()=>{const G=window.__bdg.G;return !!G.b2&&G.b2.k==='nornes'&&G.b2.ct>=1}),'boss2 : l’invité voit le fil coupé')}
  await boss('hrung',3);k=await kq();await prep(k);
  await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2,m=G.ebB.mt[E.hk],W=G.W;E.rise=0;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const i=m.t+y*W+x;if(x*x+y*y<=4&&G.terrain[i])B.capture(i,k)}E.cA=G.time+99;B.mq.setPaused(false)},k);await W(2500);
  {const h=await hp();ok(h>0&&h<100,'boss2 : un invité tient la montagne du cœur de Hrungnir ('+h+')')}}
 // --- socle EA:boss2a : Rán, le Kraken, Loki, Ymir ; un invité fait avancer l'objectif
 {const hp=()=>H.evaluate(()=>window.__bdg.G.b2?window.__bdg.G.b2.hp:-1),kq=()=>H.evaluate(a=>window.__bdg.NET.pmap[a],pA);
  const prep=k=>H.evaluate(k=>{const B=window.__bdg,G=B.G;G.phase='play';G.time=Math.max(G.time,G.cfg.truce+1);G.nations[k].troops=Math.max(G.nations[k].troops,4e6);G.nations[k].maxT=Math.max(G.nations[k].maxT||0,4e6);G.nations[k].b2cd=0;return 1},k);
  // case de mer ouverte voisine d'une case de terre (hors sanctuaire), donnée à l'invité k
  const shore=k=>H.evaluate(k=>{const B=window.__bdg,G=B.G,W=G.W,E=G.b2;for(let n=0;n<40000;n++){const i=Math.floor(Math.random()*G.N);if(!G.terrain[i]||G.blocked[i]||G.b2m&&G.b2m[i])continue;const o=G.owner[i];if(o>=0&&G.nations[o].cap===i)continue;
    for(const j of[i+1,i-1,i+W,i-W])if(j>=0&&j<G.N&&!G.terrain[j]&&(!G.foes||!G.foes.some(f=>(f.x-j%W)**2+(f.y-(j/W|0))**2<64))){B.capture(i,k);if(G.owner[i]===k)return [i,j]}}return null},k);
  await boss('ran',2);const k4=await kq();await prep(k4);
  ok(await A.evaluate(()=>{const G=window.__bdg.G;return !!G.b2&&G.b2.k==='ran'&&G.b2.hp===100}),'boss2a : l’invité voit le cœur de Rán');
  {const s=await shore(k4);if(!s)fails.push('boss2a : aucune côte pour le maelström');else{const m=await H.evaluate(([k,j])=>{const B=window.__bdg,G=B.G,E=G.b2,W=G.W;G.foes.push({k:'mael',t:j,x:j%W+.5,y:(j/W|0)+.5,o:E.B,hp:60,max:6000,next:1e12,rn:1e12,uid:9e6+Math.floor(Math.random()*1e5),born:G.time});E.mc=1e9;B.mq.setPaused(false);return j},s);
   await W(700);ok(await A.evaluate(j=>window.__bdg.G.foes.some(f=>f.k==='mael'&&f.t===j),m),'boss2a : l’invité voit le maelström de Rán');
   await A.evaluate(t=>{window.__bdg.G.ratio=1;window.__bdg.act(null,t)},m);await W(1500);const h=await hp();ok(h>0&&h<100,'boss2a : un invité détruit un maelström de Rán depuis la côte ('+h+')')}}
  await boss('kraken',2);const k5=await kq();await prep(k5);
  {const s=await shore(k5);if(!s)fails.push('boss2a : aucune côte pour la tête du Kraken');else{const j=await H.evaluate(([k,j])=>{const B=window.__bdg,G=B.G,E=G.b2,W=G.W;E.hd={x:j%W+.5,y:(j/W|0)+.5,t0:G.time,t2:G.time+60,stun:0,sh:0,s:0,c:0};E.hc=1e9;E.tc=1e9;B.mq.setPaused(false);return j},s);
   await W(700);ok(await A.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='kraken'&&!!E.hd}),'boss2a : l’invité voit surgir la tête du Kraken');
   await A.evaluate(t=>{window.__bdg.G.ratio=1;window.__bdg.act(null,t)},j);await W(1500);const h=await hp();ok(h>0&&h<100,'boss2a : un invité frappe la tête du Kraken ('+h+')')}}
  await boss('loki',2);const k6=await kq();await prep(k6);
  {const t=await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2,W=G.W;for(let n=0;n<40000;n++){const i=Math.floor(Math.random()*G.N);if(G.owner[i]!==E.B||G.blocked[i]||G.nations[E.B].cap===i||G.b2m&&G.b2m[i])continue;const x=i%W,y=i/W|0;let c=0;
    for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const j=(y+dy)*W+x+dx;if((dx||dy)&&j>=0&&j<G.N&&G.terrain[j]&&!(G.b2m&&G.b2m[j])&&G.nations[G.owner[j]]?.cap!==j){B.capture(j,k);if(G.owner[j]===k)c++}}
    if(c&&G.owner[i]===E.B){E.fc=[{t:i,x:x+.5,y:y+.5,tr:1,dn:0,rv:0}];E.ft=G.time;E.rz=1e9;E.lu=1e12;B.mq.setPaused(false);return i}}return -1},k6);
   if(t<0)fails.push('boss2a : aucune case pour le vrai Loki');else{await W(700);ok(await A.evaluate(()=>{const E=window.__bdg.G.b2;return !!E&&E.k==='loki'&&E.fc.some(m=>m.tr&&!m.dn)}),'boss2a : l’invité voit les doubles de Loki');
   await A.evaluate(t=>{const G=window.__bdg.G,m=G.b2.fc.find(m=>m.tr&&!m.dn);G.ratio=1;window.__bdg.act(null,m?m.t:t)},t);await W(1500);const h=await hp();ok(h>0&&h<100,'boss2a : un invité frappe le vrai Loki ('+h+')')}}
  await boss('ymir',2);const k7=await kq();await prep(k7);
  {const t=await H.evaluate(k=>{const B=window.__bdg,G=B.G,E=G.b2,W=G.W,L=G.nations[E.B];for(let n=0;n<40000;n++){const i=Math.floor(Math.random()*G.N);if(G.owner[i]!==k||G.nations[k].cap===i||G.b2m[i])continue;let j=-1;for(const d of[1,-1,W,-W])if(G.terrain[i+d]&&!G.blocked[i+d]&&G.owner[i+d]!==k&&!G.b2m[i+d]&&!G.bAt.has(i+d)&&G.nations[G.owner[i+d]]?.cap!==i+d)j=i+d;if(j<0)continue;
    B.capture(j,L.id);if(G.owner[j]!==L.id)continue;const p={t:j,x:j%W+.5,y:(j/W|0)+.5,o:L.id,born:G.time,next:G.time+1e6,hp:1};G.portals.push(p);E.yp.push({t:j,x:p.x,y:p.y,dn:0,on:1,fz:0,vw:G.time+1e6});E.pz=1e9;E.ini=1;B.mq.setPaused(false);return j}return -1},k7);
   if(t<0)fails.push('boss2a : aucune case pour un portail d’Ymir');else{await W(700);ok(await A.evaluate(j=>window.__bdg.G.portals.some(p=>p.t===j),t),'boss2a : l’invité voit le portail d’Ymir');
   await A.evaluate(t=>{window.__bdg.G.ratio=1;window.__bdg.act(null,t)},t);await W(3000);const h=await hp();ok(h>0&&h<100,'boss2a : un invité referme un portail d’Ymir ('+h+')')}}}
 for(const e of errs)fails.push('erreur JS : '+e);
 console.log('échecs multijoueur',fails.length,fails);await b.close();process.exitCode=fails.length?1:0})();
