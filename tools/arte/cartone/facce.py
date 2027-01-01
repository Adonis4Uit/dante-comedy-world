# le teste ben grandi del foglio rigenerato: python3 facce.py USCITA.jpg foglio:col:righe … (env N, T, D cartella)
import sys, os
from PIL import Image, ImageDraw
T=int(os.environ.get('T','260')); n=int(os.environ.get('N','4')); D=os.environ.get('D','r'); F=float(os.environ.get('F','.55')); X=[]
for w in sys.argv[2:]:
    f,c,r=w.split(':'); c,r=int(c),int(r); im=Image.open(f'{D}/{f}.png').convert('RGBA'); cw,ch=im.width/c,im.height/r
    for j in range(r):
        for i in range(c):
            q=im.crop((int(i*cw),int(j*ch),int((i+1)*cw),int((j+1)*ch))); b=q.split()[3].point(lambda a:255 if a>120 else 0).getbbox()
            if not b or b[2]-b[0]<30: continue
            q=q.crop((b[0],b[1],b[2],b[1]+int((b[3]-b[1])*F))); z=min((T-4)/q.width,(T*.8-4)/q.height); X.append((f'{f} {i},{j}',q.resize((int(q.width*z),int(q.height*z)),Image.LANCZOS)))
H=int(T*.8); V=Image.new('RGB',(T*n,H*(-(-len(X)//n))),(150,185,165)); d=ImageDraw.Draw(V)
for k,(t,q) in enumerate(X): V.paste(q,(k%n*T+2,k//n*H+2),q); d.text((k%n*T+4,k//n*H+2),t,fill=(160,0,0))
V.save(sys.argv[1],quality=int(os.environ.get('Q','70')))
