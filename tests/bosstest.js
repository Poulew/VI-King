const {chromium}=require('playwright');
const GAME=require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href;
(async()=>{
 const b=await chromium.launch();const p=await b.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
 await p.goto(GAME);await p.waitForTimeout(300);
 const K=+process.env.K||3;
 const res=await p.evaluate(([K,IDS])=>{
  const B=window.__bdg;const out={};
  const P=['natal','tresor','pion','bast','logi','elan','mont','levee','terre','blitz','ecole','forge','hege','skald','cita'];
  const ids=IDS.split(',');
  const act={jarl:1,fenrir:1,valk:1,ran:2,kraken:2,loki:2,ymir:2,hydra:3,surtr:3,hel:3};
  for(const id of ids){let w=0,ts=[],logs=new Set(),cnt={};
   for(let k=0;k<K;k++){
    B.newRun();B.run.act=act[id];B.run.map=B.genActMap(act[id]);B.run.map.boss.b=id;
    const np=[4,6,9][act[id]-1];for(let i=0;i<np;i++){const q=P[Math.floor(Math.random()*P.length)];B.run.passives[q]=(B.run.passives[q]||0)+1}
    B.startLevel(B.run.map.boss);const G=B.G;G.auto=true;G.onEnd=()=>{};B.beginBattle();
    while(!G.over&&G.time<600)B.tick();
    for(const l of G.dlog||[]){const t=String(l);if(/attaque vos|Chevauch|tentacule|Tromperie|Hel envoie|Hurlement|météore|Météore|RAGNAR|dédouble|scinde|rage|marée|Muspell|morts|Valkyries|Kraken/.test(t))logs.add(t.slice(0,30)),cnt[t.slice(0,14)]=(cnt[t.slice(0,14)]||0)+1}
    if(G.over&&G.over.win)w++;ts.push(Math.round(G.time));
   }
   out[id]=`${w}/${K} t=${ts.join(',')} | ${JSON.stringify(cnt)}`;
  }
  return out;
 },[K,process.env.IDS||'jarl,fenrir,valk,ran,kraken,loki,ymir,hydra,surtr,hel']);
 console.log(res,errs.slice(0,5));await b.close();
})();
