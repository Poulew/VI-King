// Simulation de masse : le joueur est piloté par l'IA, avec des passifs tirés au hasard selon l'acte.
// Variables : REP (répétitions, 3), SKILL (bonus de niveau du joueur, 1), ONLY (a1 ou a2 pour filtrer).
// usage : node tests/balance.js <shard> <nshards> <out.json> [quick]
const {chromium}=require('playwright');const fs=require('fs');(async()=>{const [sh,ns,out,quick]=[+process.argv[2],+process.argv[3],process.argv[4],process.argv[5]==='quick'];
const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:700}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('bdg_opt',JSON.stringify({tips:false,amb:false}))});
await p.addInitScript(([r,k,o])=>{localStorage.setItem('rep',r);localStorage.setItem('skill',k);localStorage.setItem('only',o)},[process.env.REP||'3',process.env.SKILL||'1',process.env.ONLY||'']);await p.goto(require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href);await p.waitForTimeout(500);
const res=await p.evaluate(async([sh,ns,quick])=>{const B=window.__bdg;const out=[];
  const clans=Object.keys(B.CLAN||{});const objs=['conquete','zone','survie','course','regicide','tresor','escorte'];
  const cfgs=[];const REP=quick?1:+(localStorage.getItem('rep')||3);const PS=B.PASSIVES.filter(p=>!p.x),RW={c:6,r:3,l:1};
  for(let rep=0;rep<REP;rep++)for(const act of [1,2,3]){for(const obj of objs)cfgs.push({type:'combat',obj,act,asc:0});cfgs.push({type:'elite',obj:'conquete',act,asc:0});cfgs.push({type:'boss',act,asc:0});cfgs.push({type:'combat',obj:'conquete',act,asc:5});cfgs.push({type:'boss',act,asc:5})}
  for(let rep=0;rep<REP;rep++)for(const cl of clans)cfgs.push({type:'combat',obj:'conquete',act:2,asc:0,clan:cl});
  for(let rep=0;rep<REP;rep++)for(const m of Object.keys(B.MODS||{}))cfgs.push({type:'combat',obj:'conquete',act:2,asc:0,mod:m});
  const only=localStorage.getItem('only');const mine=cfgs.filter(c=>!only||(only==='a1'?c.act===1&&c.asc===0&&!c.clan&&!c.mod:only==='a2'?c.act===2&&c.asc===0:true)).filter((_,i)=>i%ns===sh);
  for(const c of mine){try{B.newRun(c.asc,c.clan||'');B.hideModal();B.run.act=c.act;const np=c.np!=null?c.np:1+(c.act-1)*4;B.run.passives={};for(let k=0;k<np;k++){let tot=0;for(const p of PS)tot+=RW[p.r]||1;let r=Math.random()*tot;for(const p of PS){r-=RW[p.r]||1;if(r<=0){B.run.passives[p.id]=(B.run.passives[p.id]||0)+1;break}}}const node={type:c.type,obj:c.obj||null,r:c.type==='boss'?6:2,c:2,next:[],mod:c.mod||null};if(c.type==='boss')node.b=undefined;
    B.startLevel(node);B.hideModal();const G=B.G;G.auto=true;let w=null;G.onEnd=x=>w=x;B.beginBattle();B.hideModal();{const k=+(localStorage.getItem('skill')||1),P=G.nations[0];P.m.growth*=k;P.m.maxT*=k;P.troops*=k}const t0=performance.now();
    while(!G.over&&G.time<900)B.tick();
    out.push(Object.assign({},c,{np,boss:c.type==='boss'?G.nations.find(n=>n.boss)?.name:undefined,win:!!(G.over&&G.over.win),to:!G.over,t:Math.round(G.time),share:+(G.nations[0].tiles/G.land).toFixed(3),ms:Math.round(performance.now()-t0)}))}
   catch(e){out.push(Object.assign({},c,{err:String(e.message).slice(0,120)}))}}
  return out},[sh,ns,quick]);
fs.writeFileSync(out,JSON.stringify({res,errs:errs.slice(0,10)}));await b.close()})();
