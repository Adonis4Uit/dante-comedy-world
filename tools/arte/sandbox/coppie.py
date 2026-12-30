# coppie.py: req.json con le coppie da mandare; #/p0, #/p1 ... (due alla volta)
import json,re
from media import M,ST
from richieste import r
O=['dante1','bea0','bea1','virg0','dante2','virg1','bea2','virg2','bea3','dante3','nem1','nem2','nem3','nem4','nem5','nem6','nem7','nem8','nem9','nem10','nem11','boss0','boss1','boss2','boss3','boss4','boss5','nem12']+[k for k in M if k.startswith(('comp','scena','icone','ritr','ospiti','celebri','gemma','abiti'))]
D={}
for i in range(0,len(O),2):
    q=[r(n,M[n],ST.get(re.sub(r'\d+$','',n))) for n in O[i:i+2]]
    for j,x in enumerate(q): x['index']=j
    D[f'p{i//2}']=q; print(f'p{i//2}',O[i:i+2])
json.dump(D,open('req.json','w'))
