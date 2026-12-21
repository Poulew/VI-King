# Rapport de la simulation de masse : python3 tests/balance_report.py 'sortie_*.json'
import json,glob,collections,sys
R=[];E=[]
for f in sorted(glob.glob(sys.argv[1] if len(sys.argv)>1 else 'm_[0-9].json')):
    d=json.load(open(f));R+=d['res'];E+=d['errs']
err=[r for r in R if 'err' in r];R=[r for r in R if 'err' not in r]
print('batailles',len(R),'erreurs',len(err),E[:3],[e['err'] for e in err[:3]])
def tab(title,key,flt=lambda r:True):
    g=collections.defaultdict(list)
    for r in R:
        if flt(r):g[key(r)].append(r)
    print('\n'+title);print('%-34s %5s %6s %7s %6s'%('', 'n','vict.','durée','terres'))
    for k in sorted(g,key=str):
        L=g[k];w=sum(r['win'] for r in L)/len(L);t=sum(r['t'] for r in L)/len(L);sh=sum(r['share'] for r in L)/len(L)
        print('%-34s %5d %5.0f%% %6.0fs %5.0f%%'%(k,len(L),100*w,t,100*sh))
tab('Par acte et type (Ascension 0)',lambda r:'acte %d %s%s'%(r['act'],r['type'],' '+r['obj'] if r['type']=='combat' else ''),lambda r:r['asc']==0 and not r.get('clan') and not r.get('mod'))
tab('Ascension 5 contre 0 (conquête et boss)',lambda r:'acte %d %s A%d'%(r['act'],r['type'],r['asc']),lambda r:not r.get('clan') and not r.get('mod') and (r['type']=='boss' or r.get('obj')=='conquete') and r['type']!='elite')
tab('Boss',lambda r:r.get('boss') or '?',lambda r:r['type']=='boss')
tab('Clans (acte II, conquête)',lambda r:r['clan'],lambda r:bool(r.get('clan')))
tab('Modificateurs (acte II, conquête)',lambda r:r['mod'],lambda r:bool(r.get('mod')))
