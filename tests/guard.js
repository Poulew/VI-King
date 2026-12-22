// Garde-fou : aucune fonction déclarée deux fois, et aucun rendu qui plante pendant une bataille avec effets.
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).sort((a,b)=>b.length-a.length)[0];
const seen=new Map(),dup=[];
for(const m of js.matchAll(/(^|[;{}\n])\s*function\s+([A-Za-z_$][\w$]*)\s*\(/g)){const n=m[2];if(seen.has(n))dup.push(n);else seen.set(n,1)}
if(dup.length){console.log('FONCTIONS EN DOUBLE',dup);process.exitCode=1}else console.log('doublons : aucun ('+seen.size+' fonctions)');
const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(path.join(__dirname,'..','index.html')).href;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.addInitScript(()=>localStorage.setItem('bdg_prof',JSON.stringify({tut:3,mapc:1,pasc:1})));
 await p.goto(GAME);await p.waitForTimeout(500);
 const styles=['continent','archipel','chaudron','hnefatafl','maelstrom','niflheim','fleuve','rune'];
 const evs=['shower','frost','storm','quake','aurora'];
 for(const st of styles){await p.evaluate(([st,evs])=>{const B=window.__bdg;B.newRun(0,'');B.hideModal();B.startLevel({type:'combat',obj:'conquete',r:1,c:2,next:[],style:st,biome:'toundra'});B.hideModal();const G=B.G;let sp=-1;for(let k=0;k<5000;k++){const j=Math.floor(Math.random()*G.N);if(!spawnWhy(j)){sp=j;break}}act({},sp);B.beginBattle();for(let i=0;i<60;i++)B.tick();G.ev=null;try{evStart(evs[Math.floor(Math.random()*evs.length)])}catch(e){}for(let i=0;i<60;i++)B.tick()},[st,evs]);await p.waitForTimeout(700)}
 const n=await p.evaluate(()=>frame.errN||0);
 console.log('erreurs de rendu',n,errs.slice(0,3));if(n||errs.length)process.exitCode=1;await b.close()})();
