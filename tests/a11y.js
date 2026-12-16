const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
const AUDIT=()=>{
 const parse=c=>{const m=c.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};
 const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
 const bgOf=el=>{let stack=[];for(let e=el;e;e=e.parentElement){const c=parse(getComputedStyle(e).backgroundColor);const a=c.length>3?c[3]:1;if(a>0)stack.push([c[0],c[1],c[2],a]);if(a>=1)break}
   let col=[10,23,32];for(const[r,g,b,a]of stack.reverse())col=[r*a+col[0]*(1-a),g*a+col[1]*(1-a),b*a+col[2]*(1-a)];return col};
 const out={contrast:[],noname:[],small:[]};const seen=new Set();
 for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);if(cs.visibility==='hidden'||el.offsetParent===null&&cs.position!=='fixed')continue;
   const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
   const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
   if(own&&!el.closest('button:disabled')){const fg=parse(cs.color);let op=1;for(let e=el;e;e=e.parentElement)op*=+getComputedStyle(e).opacity;
     const bg=bgOf(el);const f=[fg[0]*op+bg[0]*(1-op),fg[1]*op+bg[1]*(1-op),fg[2]*op+bg[2]*(1-op)];
     const L1=lum(f),L2=lum(bg),cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);const big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&+cs.fontWeight>=700);
     const k=el.tagName+'.'+el.className+'#'+el.id+':'+el.textContent.trim().slice(0,18);
     if(cr<(big?3:4.5)&&!seen.has(k)){seen.add(k);out.contrast.push(k+' '+cr.toFixed(2)+' fs'+cs.fontSize)}
     if(parseFloat(cs.fontSize)<12&&!seen.has('fs'+k)){seen.add('fs'+k);out.contrast.push('SMALLFONT '+k+' '+cs.fontSize)}}
   if(el.matches('button,input,[role=button]')){const nm=(el.getAttribute('aria-label')||el.textContent||el.title||'').trim();
     if(!el.getAttribute('aria-label')&&/^[^a-zA-Zà-ü0-9]*$/.test(el.textContent.trim()))out.noname.push(el.outerHTML.slice(0,90));
     if(r.width<44||r.height<44)out.small.push((el.id||el.className||el.textContent.trim().slice(0,10))+' '+Math.round(r.width)+'x'+Math.round(r.height))}}
 out.small=[...new Set(out.small)].slice(0,25);out.noname=[...new Set(out.noname)].slice(0,15);
 out.landmarks=[...document.querySelectorAll('main,nav,header,[role=dialog],[aria-live],[role=log]')].map(e=>e.tagName+(e.id?'#'+e.id:''));
 return out};
(async()=>{
 const b=await chromium.launch();
 for(const vp of [{width:1400,height:860},{width:390,height:844}]){
 const p=await b.newPage({viewport:vp});
 await p.goto(GAME);await p.waitForTimeout(500);
 console.log('== TITLE',vp.width,JSON.stringify(await p.evaluate(AUDIT),null,0));
 await p.evaluate(()=>{window.__bdg.newRun()});await p.waitForTimeout(300);
 const mo=await p.evaluate(()=>!document.getElementById('modal').classList.contains('hidden'));
 console.log('== MAP',vp.width,'modal?',mo,JSON.stringify(await p.evaluate(AUDIT),null,0));
 await p.evaluate(()=>{const B=window.__bdg;B.startLevel({type:'combat',obj:'conquete',r:1,c:2,next:[]});B.G.auto=true;B.beginBattle();for(let i=0;i<500;i++)B.tick()});await p.waitForTimeout(600);
 console.log('== GAME',vp.width,JSON.stringify(await p.evaluate(AUDIT),null,0));
 // keyboard: tab through game
 const tabs=[];for(let i=0;i<8;i++){await p.keyboard.press('Tab');tabs.push(await p.evaluate(()=>{const a=document.activeElement;return a.tagName+':'+(a.textContent||a.getAttribute('aria-label')||'').trim().slice(0,12)}))}
 console.log('TABS',tabs.join(' | '));
 await p.close()}
 await b.close();
})();
