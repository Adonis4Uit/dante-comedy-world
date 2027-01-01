# solo le teste, molto grandi, per controllare gli occhi uno per uno: python3 occhioni.py USCITA.jpg foglio:col:righe …  (env N per riga, T lato, D cartella, FX FY FS = ritaglio in parti della figura)
import sys, os
import numpy as np
from PIL import Image, ImageDraw
T=int(os.environ.get('T','250')); n=int(os.environ.get('N','6')); D=os.environ.get('D','r'); X=[]
for w in sys.argv[2:]:
    f,c,r=w.split(':'); c,r=int(c),int(r); im=Image.open(f'{D}/{f}.png').convert('RGBA'); cw,ch=im.width/c,im.height/r
    for j in range(r):
        for i in range(c):
            q=im.crop((int(i*cw),int(j*ch),int((i+1)*cw),int((j+1)*ch))); A=np.asarray(q).astype(int); w9=(A[...,3]>200)&(A[...,:3].min(-1)>243); b=q.split()[3].point(lambda a:255 if a>120 else 0).getbbox()
            if not b or b[2]-b[0]<40: continue
            # la testa: il punto dove il bianco puro confina di più col nero, nella metà alta
            k=(A[...,3]>200)&(A[...,:3].max(-1)<45); from scipy import ndimage as nd
            e=nd.uniform_filter((nd.binary_dilation(w9,iterations=3)&nd.binary_dilation(k,iterations=3)).astype(float),int(ch*.16)); s=nd.uniform_filter(((A[...,0]-A[...,2]>40)&(A[...,3]>200)).astype(float),int(ch*.16)); e=e*(s+.05); e[int(b[1]+(b[3]-b[1])*.6):]=0; y,x=np.unravel_index(e.argmax(),e.shape); m=int(ch*float(os.environ.get('M','.15')))
            X.append((f'{f} {i},{j}',q.crop((x-m,y-m,x+m,y+m)).resize((T-4,T-4),Image.LANCZOS)))
V=Image.new('RGB',(T*n,T*(-(-len(X)//n))),(150,185,165)); d=ImageDraw.Draw(V)
for k,(t,q) in enumerate(X): V.paste(q,(k%n*T+2,k//n*T+2),q); d.text((k%n*T+5,k//n*T+4),t,fill=(200,0,0))
V.save(sys.argv[1],quality=int(os.environ.get('Q','65')))
