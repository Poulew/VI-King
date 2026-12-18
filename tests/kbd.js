const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:860},deviceScaleFactor:2});
 const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.addInitScript(()=>localStorage.clear());
 await p.goto(GAME);await p.waitForTimeout(400);
 const fa=async()=>p.evaluate(()=>{const a=document.activeElement;return a.tagName+':'+(a.getAttribute('aria-label')||a.textContent||'').trim().slice(0,90)});
 // title: Tab to Nouvelle campagne then Enter
 await p.keyboard.press('Tab');await p.focus('#b-new');console.log('title focus',await fa());await p.keyboard.press('Enter');await p.waitForTimeout(400);
 // map: tab to first node
 await p.waitForTimeout(200);let f=await fa();
 console.log('map focus',f);await p.keyboard.press('Enter');await p.waitForTimeout(300);
 console.log('modal focus',await fa());await p.keyboard.press('Escape');await p.waitForTimeout(200);console.log('after esc',await fa(),await p.evaluate(()=>document.getElementById('modal').classList.contains('hidden')));
 await p.keyboard.press('Enter');await p.waitForTimeout(200);await p.keyboard.press('Enter');await p.waitForTimeout(800);
 console.log('in game?',await p.evaluate(()=>document.getElementById('sc-game').classList.contains('show')));
 await p.evaluate(()=>document.getElementById('cv').focus());
 for(let i=0;i<3;i++)await p.keyboard.press('ArrowRight');await p.waitForTimeout(400);
 console.log('sr',await p.evaluate(()=>document.getElementById('sr').textContent));
 // find a free land tile near cursor: move until sr says terre libre
 for(let i=0;i<40;i++){const t=await p.evaluate(()=>document.getElementById('sr').textContent);if(/naître ici/.test(t))break;await p.keyboard.press('Shift+ArrowDown');await p.waitForTimeout(300)}
 await p.keyboard.press('Enter');await p.waitForTimeout(300);
 console.log('placed tiles',await p.evaluate(()=>window.__bdg.G.nations[0].tiles));
 await p.keyboard.press('Tab');console.log('tab after cv',await fa());
 await p.evaluate(()=>document.getElementById('b-start').click());await p.waitForTimeout(2500);
 await p.screenshot({path:'k1.png'});
 await p.evaluate(()=>document.getElementById('cv').focus());
 await p.keyboard.press('?');await p.waitForTimeout(300);console.log('help open',await p.evaluate(()=>document.getElementById('mtitle').textContent),await fa());
 await p.screenshot({path:'k2.png'});
 await p.keyboard.press('Escape');await p.waitForTimeout(200);console.log('after help',await fa());
 await p.evaluate(()=>document.querySelector('#hud-top .b-opt').click());await p.waitForTimeout(300);
 await p.click('text=Très grande');await p.click('text=Frontières épaisses');await p.waitForTimeout(300);
 await p.screenshot({path:'k3.png'});
 await p.keyboard.press('Escape');await p.waitForTimeout(500);
 await p.screenshot({path:'k4.png'});
 console.log(errs);await b.close();
})();
