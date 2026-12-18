const {chromium,devices}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const errs=[];
 for(const [name,opt] of [['m',{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}],['d',{viewport:{width:1366,height:800}}]]){
 const p=await b.newPage(opt);p.on('pageerror',e=>errs.push(e.message));
 await p.goto(GAME);await p.waitForTimeout(400);
 await p.screenshot({path:name+'_title.png'});
 await p.click('#b-new');await p.waitForTimeout(300);if(await p.$('#clans'))await p.click('#mcard .row button.main');await p.waitForTimeout(300);await p.screenshot({path:name+'_map.png'});
 await p.click('.node.av');await p.waitForTimeout(200);await p.click('#mcard button.main');await p.waitForTimeout(500);
 await p.screenshot({path:name+'_spawn.png'});
 await p.evaluate(()=>{const B=window.__bdg;B.beginBattle();const G=B.G;G.auto=true;for(let i=0;i<300;i++)B.tick();G.auto=false});
 await p.waitForTimeout(400);await p.screenshot({path:name+'_play.png'});
 // test course with no rivals
 const ok=await p.evaluate(()=>{const B=window.__bdg;B.startLevel({type:'combat',obj:'course',r:0,c:0,next:[]});B.beginBattle();const G=B.G;G.onEnd=()=>{};G.auto=true;for(const n of G.nations)if(!n.player)n.alive=false;B.tick();return G.over});
 console.log(name,ok);
 await p.close();}
 console.log(errs);await b.close();
})();
