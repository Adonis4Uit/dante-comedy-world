# solo gli occhi, molto grandi: python3 visi.py USCITA.jpg foglio:col:righe ...   (env N = quanti per riga, T = lato)
import sys, json, os
from PIL import Image, ImageDraw
T=int(os.environ.get('T','250')); n=int(os.environ.get('N','6')); X=[]
for w in sys.argv[2:]:
    f,c,r=w.split(':'); c,r=int(c),int(r); im=Image.open(f'oc/{f}.png').convert('RGBA'); cw,ch=im.width/c,im.height/r; G={}
    for o in json.load(open(f'oc/{f}.json')): G.setdefault((o['r'],o['c']),[]).append(o)
    for (j,i),L in sorted(G.items()):
        o=min(L,key=lambda o:o['y']); m=o['b']*2.1; cx=sum(u['x'] for u in L if abs(u['y']-o['y'])<o['b']*1.3)/len([u for u in L if abs(u['y']-o['y'])<o['b']*1.3]); cx+=o['a']*(.9 if len(L)==1 else 0)
        q=im.crop((int(cx-m),int(o['y']-m),int(cx+m),int(o['y']+m))).resize((T-4,T-4),Image.LANCZOS); X.append((f'{f} {i},{j}',q))
V=Image.new('RGB',(T*n,T*(-(-len(X)//n))),(150,185,165)); d=ImageDraw.Draw(V)
for k,(t,q) in enumerate(X): V.paste(q,(k%n*T+2,k//n*T+2),q); d.text((k%n*T+5,k//n*T+4),t,fill=(200,0,0))
V.save(sys.argv[1],quality=64); print(V.size,len(X))
