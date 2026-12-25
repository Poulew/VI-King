// Régression multijoueur, partie 2 : parties rapides (coop, chacun-pour-soi) avec un hôte et deux invités (transport local ?net=local).
// Lancé séparément de mp.js. Toute nouvelle mécanique de partie rapide doit être ajoutée ici.
// Sortie attendue : « échecs multijoueur 0 [] ».
const {chromium}=require('playwright'),path=require('path');
const GAME=require('url').pathToFileURL(path.join(__dirname,'..','index.html')).href+'?net=local';
const MV3S=['vallees','littoral','chaudron','niflheim','hnefatafl','maelstrom'],fails=[],W=ms=>new Promise(r=>setTimeout(r,ms));
const ok=(c,m)=>{console.log((c?'ok     ':'ÉCHEC  ')+m);if(!c)fails.push(m)};
(async()=>{
 const b=await chromium.launch(),errs=[];
 const spawn=P=>P.evaluate(()=>{const G=window.__bdg.G,W=G.W;for(let k=0;k<40000;k++){const i=Math.floor(Math.random()*G.N),x=i%W,y=i/W|0;if(!G.terrain[i]||G.owner[i]!==-1||x<8||y<8||x>W-8||y>G.H-8)continue;let f=true;for(let dy=-7;dy<=7&&f;dy++)for(let dx=-7;dx<=7;dx++)if(G.owner[(y+dy)*W+x+dx]>=0){f=false;break}if(f){window.__bdg.act(null,i);return i}}return -1});
 // --- parties rapides : nouvel onglet hôte + 2 invités, mode coop ou chacun-pour-soi
 const quick=async(mode,pre,style)=>{const cx=await b.newContext({viewport:{width:1280,height:800}});await cx.addInitScript(()=>{if(!sessionStorage.x){localStorage.setItem('bdg_prof',JSON.stringify({tut:3,mapc:1,pasc:1,xp:500,wins:{0:1}}));localStorage.setItem('bdg_opt',JSON.stringify({tips:false}));sessionStorage.x=1}});
  const P=[];for(let i=0;i<3;i++){const p=await cx.newPage();p.on('pageerror',e=>errs.push(mode+' onglet '+i+' : '+e.message));await p.goto(GAME);P.push(p)}await W(700);
  await P[0].evaluate(()=>window.__bdg.mpCreate());await W(400);const cd=await P[0].evaluate(()=>window.__bdg.NET.code);for(const q of[P[1],P[2]]){await q.evaluate(c=>window.__bdg.mpJoin(c),cd);await W(300)}await W(800);
  await P[0].evaluate(([m,st])=>{const N=window.__bdg.NET;N.set.mode=m;N.set.size='p';N.set.nAI=3;if(st)N.set.style=st},[mode,style||'']);await P[0].evaluate(()=>window.__bdg.mpStart());await W(1500);
  for(const q of P)await spawn(q);await W(600);if(pre)await pre(P);await P[0].evaluate(()=>{const s=document.querySelector('#b-start');s.disabled=false;s.click()});await W(400);
  await P[0].evaluate(()=>{const G=window.__bdg.G;if(G.phase==='spawn')window.__bdg.beginBattle()});await W(800);return{cx,P}};
 {const{cx,P}=await quick('coop'),[h,a,c]=P;
  ok(await h.evaluate(()=>window.__bdg.G.phase==='play'&&window.__bdg.G.cfg.mp==='coop'),'partie rapide coop : la bataille part');
  await a.evaluate(()=>window.__bdg.mq.surrAsk());await W(200);await a.evaluate(()=>[...document.querySelectorAll('#mcard .row button')].find(x=>/Proposer/.test(x.textContent)).click());await W(500);
  ok(await c.evaluate(()=>/Capituler/.test(document.querySelector('#mqv')?.textContent||'')),'partie rapide coop : le vote de capitulation s’ouvre chez chacun');
  for(const q of[h,c])await q.evaluate(()=>[...document.querySelectorAll('#mqv .o button')].find(x=>/Capituler/.test(x.textContent)).click());await W(1800);
  ok(await h.evaluate(()=>!!window.__bdg.G.over)&&await c.evaluate(()=>!!window.__bdg.G.over),'partie rapide coop : la majorité capitule, la fin arrive chez les invités');await cx.close()}
 // --- grand événement de carte (EA:mev1) : l'hôte le déclenche, l'invité voit l'annonce puis le terrain changé
 {const{cx,P}=await quick('coop'),[h,a]=P;
  const st=await h.evaluate(()=>{const G=window.__bdg.G;if(G.cfg.style!=='mixte'&&G.cfg.style!=='couronne')G.mv1=mv1New('mixte');return mv1Force()&&G.mv1.k});
  const land=q=>q.evaluate(()=>{const G=window.__bdg.G;let n=0;for(let i=0;i<G.N;i++)if(G.terrain[i])n++;return n});const l0=await land(a);await W(1500);
  ok(st&&await a.evaluate(()=>{const G=window.__bdg.G;return !!(G.mv1&&G.mv1.A)&&/dans \d+/.test(mv1Chip())&&/surgit|assèche/.test(document.body.textContent)}),'grand événement de carte : l’invité voit l’annonce ('+st+')');
  await h.evaluate(()=>{const G=window.__bdg.G,t=G.time+22;let k=0;while(G.time<t&&k++<4000&&!G.over)tick()});await W(4800);const l1=await land(a);
  ok(l1!==l0,'grand événement de carte : l’invité voit le terrain changé ('+l0+' → '+l1+')');await cx.close()}
 // --- passifs « accès anticipé » : chacun garde les siens, appliqués à son clan
 {const{cx,P}=await quick('coop',async P=>{const pa=await P[1].evaluate(()=>window.__bdg.NET.lob.you);await P[0].evaluate(pa=>{const r=window.__bdg.run;r.passives={piece:1,mouton:1};r.mpPass=r.mpPass||{};r.mpPass[pa]={fourmi:1,mouton:1,chevres:1,roues:1}},pa)}),[h,a,c]=P;
  const pa=await a.evaluate(()=>window.__bdg.NET.lob.you),ka=await h.evaluate(p=>window.__bdg.NET.pmap[p],pa);
  const r=await h.evaluate(k=>{const G=window.__bdg.G,S=G.nations[k].eaS||{};return{host:Object.keys(G.eaP||{}).sort().join(),hostCoin:!!G.eaCoin,g:Object.keys(S.eaP||{}).sort().join(),gOn:!!S.eaOn,gCoin:!!S.eaCoin,gSh:!!S.eaSh}},ka);
  ok(r.host==='mouton,piece'&&r.hostCoin&&r.g==='chevres,fourmi,mouton,roues'&&r.gOn&&!r.gCoin&&r.gSh,'passifs accès anticipé : l’hôte et l’invité ont chacun les leurs '+JSON.stringify(r));
  const t0=await h.evaluate(k=>window.__bdg.G.nations[k].tiles,ka);await W(3500);const t1=await h.evaluate(k=>window.__bdg.G.nations[k].tiles,ka);
  ok(t1>=t0+4,'passifs accès anticipé : les fourmis de l’invité étendent SON clan ('+t0+' → '+t1+')');
  ok(await a.evaluate(()=>{const G=window.__bdg.G;return G.eaOn&&!!G.eaP.fourmi&&!G.eaP.piece&&G.eaSh instanceof Map}),'passifs accès anticipé : l’invité voit l’état de ses passifs');
  ok(await c.evaluate(()=>!window.__bdg.G.eaOn),'passifs accès anticipé : un invité sans passif n’hérite de rien');
  const ok2=await h.evaluate(k=>{const B=window.__bdg,G=B.G,W=G.W;let t=-1;for(let i=0;i<G.N&&t<0;i++)if(G.owner[i]===k)for(const j of[i+1,i-1,i+W,i-W])if(j>=0&&j<G.N&&G.terrain[j]&&G.owner[j]===-1&&!G.blocked[j]){t=j;break}
    const g0=G.nations[k].gold;G.nations[k].eaS.eaSh.set(t,G.time);B.capture(t,k);const bo=G.nations.find(n=>!n.player&&!n.human&&n.alive&&!n.micro&&!n.boss);B.capture(t,bo.id);return !G.nations[k].eaS.eaSh.has(t)},ka);
  ok(ok2,'passifs accès anticipé : un troupeau de l’invité se perd quand on lui prend la case');
  // pendant qu'un invité agit, les passifs de l'hôte restent les siens
  {const pc=await c.evaluate(()=>window.__bdg.NET.lob.you),kc=await h.evaluate(p=>window.__bdg.NET.pmap[p],pc);
   const q=await h.evaluate(([ka,pa,kc,pc])=>{const B=window.__bdg,G=B.G,W=G.W,o={};let t=-1;for(let i=0;i<G.N&&t<0;i++)if(G.owner[i]===0&&i!==G.nations[0].cap)t=i;
     G.eaSh.set(t,G.time);const bo=G.nations.find(n=>!n.player&&!n.human&&n.alive&&!n.micro&&!n.boss);
     B.mq.withPlayer(kc,pc,()=>{o.cEa=Object.keys(G.eaP||{}).length;o.hostP=!!B.mq.mqEP(kc).piece;B.capture(t,bo.id===kc?0:bo.id)});
     B.mq.withPlayer(ka,pa,()=>{o.aEa=Object.keys(G.eaP||{}).sort().join()});o.lost=!G.eaSh.has(t);o.backP=!!G.eaP.piece&&!!G.eaCoin;return o},[ka,pa,kc,pc]);
   ok(q.cEa===0&&q.aEa==='chevres,fourmi,mouton,roues'&&q.hostP&&q.lost&&q.backP,'passifs accès anticipé : quand un invité agit, l’hôte garde ses passifs et l’invité n’en hérite pas '+JSON.stringify(q))}
  // drakkar sur roues de l'invité : ses roues se voient chez tous
  {const rl=await h.evaluate(([ka,pa])=>{const B=window.__bdg,G=B.G,W=G.W,P=G.nations[ka],cx=P.cap%W,cy=P.cap/W|0;let t=-1;
     for(let r=11;r>5&&t<0;r--)for(let d=0;d<16&&t<0;d++){const x=Math.round(cx+Math.cos(d*.39)*r),y=Math.round(cy+Math.sin(d*.39)*r),i=y*W+x;if(x>0&&y>0&&x<W&&y<G.H&&G.terrain[i]&&G.owner[i]!==ka)t=i}
     P.troops=Math.max(P.troops,500);let r=false;B.mq.withPlayer(ka,pa,()=>{r=B.mq.eaRoll(t,50)});return r&&G.boats.some(b=>b.roll&&b.owner===ka)},[ka,pa]);
   await W(150);
   const seen=P=>P.evaluate(()=>{const G=window.__bdg.G;if(!G.boats.some(b=>b.roll))return false;let n=0;const c=new Proxy({},{get:(o,k)=>k==='arc'?()=>{n++}:typeof k==='string'&&/Style|Width/.test(k)?'':()=>{},set:()=>true});window.__bdg.mq.mqRollDraw(c,8,x=>x,y=>y);return n>0});
   {const d=[rl,await a.evaluate(()=>!!window.__bdg.G.eaP.roues),await seen(a),await seen(c)];ok(d.every(Boolean),'drakkar sur roues : celui de l’invité roule, ses roues se dessinent chez lui et chez les autres '+JSON.stringify(d))}}
  const gt=await a.evaluate(()=>{const G=window.__bdg.G,g=G.eaGoat&&G.eaGoat[0];return g?Math.floor(g.y)*G.W+Math.floor(g.x):-1});
  if(gt>=0){await a.evaluate(t=>window.__bdg.act(null,t),gt);await W(600)}
  ok(gt>=0&&await h.evaluate(k=>{const S=window.__bdg.G.nations[k].eaS;return !!(S.eaGoat&&S.eaGoat[0].dead)&&!window.__bdg.G.eaGoat},ka),'passifs accès anticipé : l’invité sacrifie SES chèvres de Thor d’un clic');
  {await W(400);const n=P=>P.evaluate(()=>window.__bdg.G.mqFxN||{});const fa=await n(a),fc=await n(c);
   ok(fa.ring>0&&fa.burst>0&&fa.sfx>0&&fa.flash>0&&fa.shake>0&&fc.ring>0&&fc.burst>0&&!fc.sfx&&!fc.flash&&!fc.shake,'passifs accès anticipé : la foudre de Thor de l’invité (anneaux, éclats) se voit chez tous, flash, secousse et bruitage chez lui seul '+JSON.stringify([fa,fc]))}
  {const fx=P=>P.evaluate(()=>window.__bdg.G.fx.some(f=>/THOR|Hips/.test(f.txt||'')));await h.evaluate(([k,p])=>{const B=window.__bdg,n=B.G.nations[k];B.mq.withPlayer(k,p,()=>B.mq.eaSay(n.lx,n.ly,'Hips !','255,190,90',1.1))},[ka,pa]);await W(300);
   const d=[await fx(a),!(await h.evaluate(()=>window.__bdg.G.fx.some(f=>/Hips/.test(f.txt||'')))),!(await fx(c))];
   ok(d.every(Boolean),'passifs accès anticipé : les effets flottants (« Hips ! », « ⚡ THOR »…) s’affichent chez l’invité concerné seulement '+JSON.stringify(d))}
  await cx.close()}
 {const{cx,P}=await quick('ffa'),[h,a]=P;
  ok(await h.evaluate(()=>window.__bdg.mq.surrOk()),'chacun-pour-soi : l’hôte peut abandonner');
  await h.evaluate(()=>window.__bdg.mq.surrAsk());await W(200);await h.evaluate(()=>[...document.querySelectorAll('#mcard .row button')].find(x=>/^Abandonner$/.test(x.textContent.trim())).click());await W(800);
  ok(await h.evaluate(()=>{const G=window.__bdg.G;return G.spec&&!G.nations[0].player&&!G.over&&G.phase==='play'}),'chacun-pour-soi : l’hôte abandonne seul, passe spectateur, la partie continue');
  const ka=await h.evaluate(p=>window.__bdg.NET.pmap[p],await a.evaluate(()=>window.__bdg.NET.lob.you));
  const t=await h.evaluate(k=>{const G=window.__bdg.G,W=G.W;for(let i=0;i<G.N;i++)if(G.owner[i]===k)for(const j of[i+1,i-1,i+W,i-W])if(j>=0&&j<G.N&&G.terrain[j]&&G.owner[j]===-1&&!G.blocked[j])return j;return -1},ka);
  const t0=await h.evaluate(k=>window.__bdg.G.nations[k].troops,ka);await a.evaluate(t=>window.__bdg.act(null,t),t);await W(500);
  ok(await h.evaluate(([k,t0])=>window.__bdg.G.attacks.some(x=>x.att===k)||window.__bdg.G.nations[k].troops<t0,[ka,t0]),'chacun-pour-soi : après l’abandon de l’hôte, l’invité joue toujours');
  await W(3000);ok(await h.evaluate(()=>{const G=window.__bdg.G;return G.nations[0].tiles>0&&!window.__bdg.G.nations[0].player}),'chacun-pour-soi : le clan de l’hôte est mené par un chef de clan');await cx.close()}
 // --- événements de carte (EA:mev3) : l'hôte décide, l'invité voit l'annonce, les zones, le compte à rebours et le terrain changé
 for(const st of MV3S){const{cx,P}=await quick('coop',null,st),[h,a]=P;
  await h.evaluate(()=>{const B=window.__bdg,G=B.G;G.ev=null;G.nextEv=1e9;for(let i=0;i<30;i++)B.tick();G.ev=null;mv3E().nx=0;for(let i=0;i<3;i++)B.tick()});await W(900);
  ok(await a.evaluate(()=>{const E=window.__bdg.G.mv3;return !!E&&E.st===1&&E.z.length>0&&E.z[0].t.length>0&&/dans \d+ s/.test(document.querySelector('#h-obj').textContent)}),'événement de carte '+st+' : l’invité voit l’annonce, les zones et le compte à rebours');
  await h.evaluate(()=>{const B=window.__bdg;for(let i=0;i<260;i++)B.tick()});await W(4800);
  // l'hôte peut encore changer des cases pendant la comparaison : on relit l'hôte et on laisse au plus 4 s à l'invité pour le rattraper
  let r=[],same=false;for(let k=0;k<16&&!same;k++){if(k)await W(250);r=await h.evaluate(()=>{const G=window.__bdg.G,o=[];for(const[i,c]of G.mv3.tc)o.push(i,c,G.terrain[i]);return o.slice(0,300)});
   same=r.length>0&&await a.evaluate(r=>{const G=window.__bdg.G;for(let j=0;j<r.length;j+=3)if(G.terrain[r[j]]!==r[j+2]||(G.mv3.tc.get(r[j])||0)!==r[j+1])return false;return true},r)}
  ok(same,'événement de carte '+st+' : l’invité voit le terrain changé ('+r.length/3+' cases)');
  await cx.close()}
 // --- événements de carte (EA:mev2) : l'hôte lance l'événement, l'invité voit l'annonce, les zones et le terrain changé
 for(const st of['lacs','serpent','rune','ygg','fleuve','bifrost']){const cx=await b.newContext({viewport:{width:1280,height:800}});await cx.addInitScript(()=>{if(!sessionStorage.x){localStorage.setItem('bdg_prof',JSON.stringify({tut:3,mapc:1,pasc:1,xp:500,wins:{0:1}}));localStorage.setItem('bdg_opt',JSON.stringify({tips:false}));sessionStorage.x=1}});
  const P=[];for(let i=0;i<2;i++){const p=await cx.newPage();p.on('pageerror',e=>errs.push('mev2 '+st+' onglet '+i+' : '+e.message));await p.goto(GAME);P.push(p)}await W(700);const[h,a]=P;
  await h.evaluate(()=>window.__bdg.mpCreate());await W(400);const cd=await h.evaluate(()=>window.__bdg.NET.code);await a.evaluate(c=>window.__bdg.mpJoin(c),cd);await W(1000);
  await h.evaluate(st=>{const N=window.__bdg.NET;N.set.mode='coop';N.set.size='p';N.set.nAI=3;N.set.style=st},st);await h.evaluate(()=>window.__bdg.mpStart());await W(1500);
  for(const q of P)await spawn(q);await W(600);await h.evaluate(()=>{const G=window.__bdg.G;if(G.phase==='spawn')window.__bdg.beginBattle()});await W(800);
  const f=await h.evaluate(()=>mv2Force());await W(900);if(!f)console.log('mev2 '+st,await h.evaluate(()=>[window.__bdg.G.cfg.style,JSON.stringify(window.__bdg.G.mv2).slice(0,200)]));
  const an=await a.evaluate(()=>{const E=window.__bdg.G.mv2;return !!(E&&E.on&&E.s===0)&&/·/.test(document.querySelector('#h-obj').textContent)&&(window.__bdg.G.dlog||[]).some(x=>x.t>=0&&x.x.length>10)});
  // l'hôte avance l'événement jusqu'au bout, l'invité doit avoir le même terrain
  if(f)await h.evaluate(()=>{const B=window.__bdg,G=B.G;let n=0;while(G.mv2.on&&!G.mv2.rb&&n<8000){B.tick();n++}});await W(1500);
  const th=await h.evaluate(()=>{const G=window.__bdg.G;return[Object.keys(G.mv2.cur).length,Object.keys(G.mv2.cur).reduce((s,k)=>s+G.terrain[k]*7+G.blocked[k],0)]});
  const ta=await a.evaluate(()=>{const G=window.__bdg.G;return G.mv2?[Object.keys(G.mv2.cur).length,Object.keys(G.mv2.cur).reduce((s,k)=>s+G.terrain[k]*7+G.blocked[k],0)]:[-1,-1]});
  ok(f&&an&&th[0]>0&&th[0]===ta[0]&&th[1]===ta[1],'événement de carte '+st+' : l’invité voit l’annonce et le terrain changé '+JSON.stringify([f,an,th,ta]));await cx.close()}
 for(const e of errs)fails.push('erreur JS : '+e);
 console.log('échecs multijoueur',fails.length,fails);await b.close();process.exitCode=fails.length?1:0})();
