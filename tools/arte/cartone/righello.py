# ritaglio ingrandito con righello (coordinate 0-512 dentro la casella): python3 righello.py USCITA.jpg "f:c:r:i,j:x0,y0,x1,y1" ...
import sys
from PIL import Image, ImageDraw
X=[]; T=300
for w in sys.argv[2:]:
    f,c,r,ij,b=w.split(':'); c,r=int(c),int(r); i,j=map(int,ij.split(',')); b=list(map(int,b.split(','))); im=Image.open((f if '/' in f else f'oc/{f}')+'.png').convert('RGBA'); cw,ch=im.width/c,im.height/r; k=cw/512; q=im.crop((int(i*cw+b[0]*k),int(j*ch+b[1]*k),int(i*cw+b[2]*k),int(j*ch+b[3]*k))); z=T/max(b[2]-b[0],b[3]-b[1]); q=q.resize((int((b[2]-b[0])*z),int((b[3]-b[1])*z)),Image.LANCZOS); V=Image.new('RGB',(T,T),(150,185,165)); V.paste(q,(0,0),q); d=ImageDraw.Draw(V)
    for v in range(0,520,20):
        if b[0]<=v<=b[2]: x=(v-b[0])*z; d.line([x,0,x,T],fill=(255,0,255) if v%100==0 else (190,120,220),width=1); d.text((x+1,T-11),str(v),fill=(200,0,0))
        if b[1]<=v<=b[3]: y=(v-b[1])*z; d.line([0,y,T,y],fill=(255,0,255) if v%100==0 else (190,120,220),width=1); d.text((1,y),str(v),fill=(0,0,200))
    d.text((60,2),f'{f} {ij}',fill=(0,0,0)); X.append(V)
n=5; V=Image.new('RGB',(T*n,T*(-(-len(X)//n))))
for k,x in enumerate(X): V.paste(x,(k%n*T,k//n*T))
V.save(sys.argv[1],quality=60)
