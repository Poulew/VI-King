// Combats de boss joués par le joueur automatique (G.auto). Les boss du socle EA:boss2 (B2) ont une IA de test qui suit leurs objectifs :
// chacun doit être gagné au moins une fois (jusqu’à 2K+2 essais) et durer au moins 4 minutes réelles (temps de jeu / PACE).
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
  if(act.odin==null)act.odin=3; // Odin (acte VI) se teste avec les forces d’un acte III
  Object.assign(act,{graf:2,nornes:2,logi:3,hrung:3}); // EA:boss2c
  const fails=[];for(const id of ids){let w=0,ts=[],wt=[],logs=new Set(),cnt={},b2=false;
   for(let k=0;k<K||b2&&!w&&k<2*K+2;k++){ // boss2 : quelques essais de plus si le joueur automatique (fragile face aux clans) n’a pas encore gagné
    B.newRun();B.run.act=act[id];B.run.map=B.genActMap(act[id]);B.run.map.boss.b=id;
    const np=[4,6,9][act[id]-1];for(let i=0;i<np;i++){const q=P[Math.floor(Math.random()*P.length)];B.run.passives[q]=(B.run.passives[q]||0)+1}
    B.startLevel(B.run.map.boss);const G=B.G;G.auto=true;G.onEnd=()=>{};B.beginBattle();
    b2=!!G.b2;while(!G.over&&G.time<(b2?900:600))B.tick();
    for(const l of G.dlog||[]){const t=String(l);if(/attaque vos|Chevauch|tentacule|Tromperie|Hel envoie|Hurlement|météore|Météore|RAGNAR|dédouble|scinde|rage|marée|Muspell|morts|Valkyries|Kraken/.test(t))logs.add(t.slice(0,30)),cnt[t.slice(0,14)]=(cnt[t.slice(0,14)]||0)+1}
    if(G.over&&G.over.win){w++;wt.push(Math.round(G.time))}ts.push(Math.round(G.time));
   }
   const mins=ts.map(t=>(t/.7/60).toFixed(1));out[id]=`${w}/${ts.length} t=${ts.join(',')}${b2?' ('+mins.join(',')+' min réelles, socle boss2)':''} | ${JSON.stringify(cnt)}`;
   if(b2){if(!w)fails.push(id+' : jamais gagné');const md=[...wt].sort((a,b)=>a-b)[wt.length>>1];if(w&&md/.7<240)fails.push(id+' : trop court ('+(md/.7/60).toFixed(1)+' min)')}
  }
  out.fails=fails;return out;
 },[K,process.env.IDS||'jarl,fenrir,valk,ran,kraken,loki,ymir,hydra,surtr,hel']);
 console.log(res,errs.slice(0,5));console.log('boss2',res.fails.length?'ÉCHECS '+res.fails.join(' ; '):'OK');if(res.fails.length||errs.length)process.exitCode=1;await b.close();
})();
