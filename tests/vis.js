const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:860},deviceScaleFactor:2});
 const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.goto(GAME);await p.waitForTimeout(300);
 await p.evaluate(()=>{const B=window.__bdg;B.newRun();B.run.passives.natal=3;B.run.passives.tresor=2;B.run.act=2;
  B.startLevel({type:'combat',obj:'conquete',r:2,c:2,next:[]});const G=B.G;G.auto=true;B.beginBattle();
  for(let i=0;i<700;i++)B.tick();G.auto=false;const P=G.nations[0];P.gold=99999;
  for(const k of ['altar','port','post','port','ward']){for(let t=0;t<4000;t++){const i=Math.floor(Math.random()*G.N);if(B.build(P,i,k)!==false&&G.bAt.get(i))break}}
  for(let i=0;i<250;i++)B.tick();window.__P=P});
 await p.waitForTimeout(400);
 await p.screenshot({path:'v1.png',clip:{x:450,y:200,width:500,height:320}});
 // meteor preview: hover an enemy capital
 const pos=await p.evaluate(()=>{const B=window.__bdg,G=B.G;const E=G.nations.find(n=>!n.player&&n.alive&&!n.micro&&n.tiles>50);
   document.querySelector('[data-b="ragna"]').click();const W=G.W;
   const r=document.getElementById('cv').getBoundingClientRect();return null});
 const box=await p.evaluate(()=>{const G=window.__bdg.G;const E=G.nations.find(n=>!n.player&&n.alive&&!n.micro&&n.tiles>50);return {lx:E.lx,ly:E.ly}});
 const xy=await p.evaluate(({lx,ly})=>{const c=document.getElementById('cv');const ev=new PointerEvent('pointermove',{clientX:0,clientY:0});return [lx,ly]},box);
 const sc=await p.evaluate(()=>window.__bdg.view());
 await p.mouse.move(sc[1]+(box.lx+.5)*sc[0],sc[2]+(box.ly+.5)*sc[0]);await p.waitForTimeout(400);
 await p.screenshot({path:'v2.png'});
 await p.keyboard.press('Escape');
 await p.evaluate(()=>document.querySelector('[data-b="port"]').click());
 const cst=await p.evaluate(()=>{const G=window.__bdg.G;for(let i=0;i<G.N;i++)if(G.owner[i]===0&&G.coast[i]&&window.__bdg.G.bld.every(b=>(b.t%G.W-i%G.W)**2+((b.t/G.W|0)-(i/G.W|0))**2>=9))return [i%G.W,i/G.W|0];return [0,0]});
 await p.mouse.move(sc[1]+(cst[0]+.5)*sc[0],sc[2]+(cst[1]+.5)*sc[0]);await p.waitForTimeout(400);
 await p.screenshot({path:'v3.png'});
 await p.keyboard.press('Escape');await p.keyboard.press('v');await p.waitForTimeout(300);
 await p.screenshot({path:'v4.png'});
 const t=await p.evaluate(()=>{const G=window.__bdg.G;const t0=performance.now();for(let i=0;i<20;i++){G.time+=.0001;window.__bdg.render()}return (performance.now()-t0)/20});
 console.log('ms/frame',t.toFixed(1),errs);await b.close();
})();
