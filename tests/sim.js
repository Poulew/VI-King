const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:850}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(GAME);await p.waitForTimeout(500);
 await p.screenshot({path:'title.png'});
 const res=await p.evaluate(async()=>{
  const B=window.__bdg;const out=[];
  const types=[['combat','conquete',1,0],['combat','zone',1,2],['combat','survie',2,2],['combat','course',1,1],['combat','regicide',2,3],['elite','conquete',2,3],['boss',null,1,6],['boss',null,2,6],['boss',null,3,6]];
  for(const [type,obj,act,r] of types){
   B.newRun();B.run.act=act;
   const node={type,obj,r,c:2,next:[],mod:type==='elite'?'horde':null};
   B.startLevel(node);const G=B.G;G.auto=true;let ended=null;G.onEnd=w=>ended=w;
   B.beginBattle();
   let t0=performance.now();
   while(!G.over&&G.time<600)B.tick();
   out.push({type,obj,act,win:G.over&&G.over.win,why:G.over&&G.over.why,time:Math.round(G.time),ms:Math.round(performance.now()-t0),nations:G.nations.length,ptiles:G.nations[0].tiles,land:G.land});
  }
  return out;
 });
 console.table(res);
 // visual check mid-battle
 await p.evaluate(()=>{const B=window.__bdg;B.newRun();B.startLevel({type:'combat',obj:'zone',r:1,c:2,next:[]});B.beginBattle();const G=B.G;G.auto=true;for(let i=0;i<400;i++)B.tick();G.auto=false});
 await p.waitForTimeout(400);await p.screenshot({path:'game.png'});
 await p.evaluate(()=>{const B=window.__bdg;document.querySelector('#modal').classList.add('hidden');B.newRun()});
 await p.waitForTimeout(300);await p.screenshot({path:'map.png'});
 console.log('ERRORS',errs);
 await b.close();
})();
