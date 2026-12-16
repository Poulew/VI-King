const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errs=[];
for(const [vw,vh,boss] of [[1300,800,true],[1100,700,false],[390,844,false]]){
const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('bdg_opt',JSON.stringify({relief:true,tips:false})));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'');await p.waitForTimeout(400);
await p.evaluate(()=>{window.__bdg.newRun()});await p.waitForTimeout(200);
await p.evaluate(()=>{const m=document.querySelector('#mcard button.main')||document.querySelector('#mcard button');m&&m.click()});await p.waitForTimeout(200);
await p.evaluate(boss=>{const B=window.__bdg;if(boss)B.run.act=1;B.startLevel(boss?{type:'boss',r:1,c:2,next:[]}:{type:'combat',obj:'conquete',r:1,c:2,next:[],style:'mixte'})},boss).catch(e=>errs.push('lvl '+e.message));await p.waitForTimeout(400);
await p.evaluate(()=>{const B=window.__bdg;B.G.auto=true;B.beginBattle();for(let i=0;i<300;i++)B.tick();B.G.auto=false;B.G.nextEv=1e9});await p.waitForTimeout(700);
if(vw<vh){const on=await p.evaluate(()=>window.__bdg.R3.on);console.log(vw,'portrait : relief',on?'ACTIF (erreur)':'désactivé (attendu)');if(on)errs.push('relief actif en portrait');await p.close();continue}
const r=await p.evaluate(()=>{const B=window.__bdg,G=B.G,[s,ox,oy]=B.view();const out=[];for(let k=0;k<8;k++){let t;do{t=Math.floor(Math.random()*G.W*G.H)}while(G.terrain[t]===3);const f=B.r3fwd(ox+(t%G.W+.5)*s,oy+((t/G.W|0)+.5)*s);out.push([t,f[0],f[1]])}return{W:G.W,out}});
let ok=0;for(const [t,x,y] of r.out){await p.mouse.move(x,y);await p.waitForTimeout(30);const h=await p.evaluate(()=>window.__bdg.G.hover);if(h===t)ok++}if(ok<6)errs.push('reprojection des clics : '+ok+'/8');
const ms=await p.evaluate(()=>{const t=performance.now();for(let i=0;i<10;i++){window.__bdg.render()}const a=performance.now();return (a-t)/10});
console.log(vw,'W',r.W,'hover ok',ok,'/8','render ms',ms.toFixed(1));await p.close()}
console.log(errs);if(errs.length)process.exitCode=1;await b.close()})();
