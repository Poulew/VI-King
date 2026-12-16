const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:800}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(GAME);await p.waitForTimeout(300);
 const info=await p.evaluate(()=>{const B=window.__bdg;B.newRun();B.run.act=2;B.startLevel({type:'combat',obj:'conquete',r:2,c:0,next:[]});const G=B.G;
   B.beginBattle();G.auto=true;let log=[];let maxMobs=0,raids=0;
   for(let i=0;i<1100;i++){B.tick();maxMobs=Math.max(maxMobs,G.mobs.length);raids+=G.mobs.filter(m=>m.phase==='raid').length?1:0}
   const P=G.nations[0];
   // diplomatie
   const cand=G.nations.find(n=>!n.player&&n.alive&&!n.micro);
   cand.trust=100;B.proposeAlliance(cand);const al=!!B.allied(0,cand.id);
   const r1=B.launch(0,[...Array(G.N).keys()].find(i=>G.owner[i]===cand.id),100,null);
   if(al)B.breakAlliance(cand);
   G.auto=false;G.paused=true;document.querySelector('#modal').classList.add('hidden');
   return {lairs:G.lairs.map(l=>l.alive+':'+Math.round(l.hp)),maxMobs,raidTicks:raids,mobsNow:G.mobs.length,allied:al,attackAlly:r1,traitor:G.traitor,over:G.over&&G.over.why,t:G.time,alliesAI:G.allies.length,ptiles:P.tiles}});
 await p.waitForTimeout(300);
 // menu contextuel réel : clic droit sur un pays ennemi
 const pos=await p.evaluate(()=>{const G=window.__bdg.G;const c=document.querySelector('#cv').getBoundingClientRect();const i=[...Array(G.N).keys()].find(i=>G.owner[i]>0&&!G.nations[G.owner[i]].micro);return i});
 await p.screenshot({path:'feat.png'});
 console.log(info,errs);await b.close();
})();
