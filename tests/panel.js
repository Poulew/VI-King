const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:800}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.goto(GAME);await p.waitForTimeout(300);
 const info=await p.evaluate(()=>{const B=window.__bdg;B.newRun();B.run.passives={natal:1,bast:1,logi:1};
   B.startLevel({type:'combat',obj:'conquete',r:1,c:0,next:[]});const G=B.G;B.beginBattle();G.auto=true;
   let t=0;while(G.time<200&&!G.over){B.tick();if(G.time>60&&G.attacks.some(a=>a.tgt===0&&!a.dead)&&G.attacks.some(a=>a.att===0&&!a.dead))break}
   G.auto=false;G.paused=true;document.querySelector('#modal').classList.add('hidden');
   // enclaves restantes : cases ennemies entourées 3 côtés par un autre
   let iso=0;const{W,N,owner,terrain}=G;for(let i=0;i<N;i++){const o=owner[i];if(o<0)continue;const x=i%W;let k=0,o2=-9,same=true;
     for(const j of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W]){if(j<0||j>=N||!terrain[j])continue;if(owner[j]===o)k++;}
     if(k===0)iso++}
   return {t:Math.round(G.time),inc:G.attacks.filter(a=>a.tgt===0).length,out:G.attacks.filter(a=>a.att===0).length,isolatedTiles:iso}});
 await p.waitForTimeout(500);await p.screenshot({path:'panel.png'});
 // clic réel sur Contre-attaquer
 const btn=await p.$('#atk button.go');let clicked=null;
 if(btn){const before=await p.evaluate(()=>window.__bdg.G.attacks.filter(a=>a.att===0).length);await btn.click();clicked=await p.evaluate(()=>window.__bdg.G.attacks.filter(a=>a.att===0).length+' / avant '+0);clicked+=' before='+before}
 const rb=await p.$('#atk button[data-r]');let ret=null;if(rb){await rb.click();ret=await p.evaluate(()=>window.__bdg.G.attacks.filter(a=>a.att===0&&!a.dead).length)}
 console.log(info,{clicked,ret},errs);await b.close();
})();
