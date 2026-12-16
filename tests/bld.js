const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:800}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+e.stack.split('\n')[1]));
 await p.goto(GAME);await p.waitForTimeout(300);
 const info=await p.evaluate(()=>{const B=window.__bdg;B.newRun();B.run.act=2;B.run.passives={natal:2,bast:2,logi:2,ecole:1};
   B.startLevel({type:'combat',obj:'conquete',r:2,c:0,next:[]});const G=B.G;B.beginBattle();G.auto=true;
   const P=G.nations[0];
   for(let i=0;i<500;i++)B.tick();
   P.gold+=20000;B.tick();
   // construire un de chaque
   const res={};G.sites=G.sites.filter(x=>x.o!==0);
   for(const k of ['city','post','port','ward','altar','fort']){let ok=false;
     const cand=[];for(let i=0;i<G.N;i++)if(G.owner[i]===0&&(k!=='port'||G.coast[i]))cand.push(i);
     for(let j=0;j<200&&!ok;j++)ok=B.build(P,cand[Math.floor(Math.random()*cand.length)],k);res[k]=ok}
   res.sites=G.sites.filter(x=>x.o===0).length;for(let i=0;i<150;i++)B.tick();res.sitesAfter=G.sites.filter(x=>x.o===0&&['city','post','port','ward','altar','fort'].includes(x.type)).length;
   window.__bdg.stats();
   res.ship=B.spawnWarship(P);
   const e=G.nations.filter(n=>!n.player&&n.alive&&!n.micro)[0];
   res.meteor=e?B.launchMeteor(P,e.ly*G.W+e.lx,'meteor'):'no enemy';
   const before=e?e.tiles:0;
   for(let i=0;i<900;i++)B.tick();
   res.enemyTilesBefore=before;res.after=e?e.tiles:0;
   res.ships=G.ships.map(u=>u.kind).join(',');res.caravans=G.caravans.length;
   res.bld=G.bld.map(b=>b.type).reduce((a,t)=>(a[t]=(a[t]||0)+1,a),{});
   res.aiAltars=G.bld.filter(b=>b.type==='altar'&&G.owner[b.t]>0).length;
   res.gold=Math.round(P.gold);res.over=G.over&&G.over.why;res.t=Math.round(G.time);
   G.auto=false;G.paused=true;document.querySelector('#modal').classList.add('hidden');
   return res});
 await p.waitForTimeout(400);await p.screenshot({path:'bld.png'});
 console.log(info,errs);await b.close();
})();
