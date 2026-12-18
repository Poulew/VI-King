const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1366,height:800}});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(GAME);await p.waitForTimeout(300);
 await p.click('#b-new');await p.waitForTimeout(300);if(await p.$('#clans'))await p.click('#mcard .row button.main');await p.waitForTimeout(300);
 const st=await p.evaluate(async()=>{const B=window.__bdg;await new Promise(r=>setTimeout(r,300));
   const out={state:B.SND.ctx&&B.SND.ctx.state};const bad=[];
   for(const k of Object.keys(B.SFX)){B.SND.last[k]=0;try{B.SFX[k][1]()}catch(e){bad.push(k+':'+e.message)}}
   out.bad=bad;return out});
 // jouer : clics réels
 await p.click('.node.av');await p.waitForTimeout(200);await p.click('#mcard button.main');await p.waitForTimeout(400);
 await p.evaluate(()=>{const B=window.__bdg;B.beginBattle();const G=B.G;G.auto=true;for(let i=0;i<700;i++)B.tick();G.auto=false});
 await p.click('.ctrls .b-snd');const muted=await p.evaluate(()=>window.__bdg.SND.on);
 await p.click('.ctrls .b-snd');
 await p.waitForTimeout(1500);
 console.log(st,{mutedAfterClick:!muted},errs);await b.close();
})();
