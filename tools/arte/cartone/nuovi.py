# Occhi ridisegnati da capo dove il disegno li aveva sbagliati. uso: python3 nuovi.py foglio col righe "i,j:x,y,a,b,verso[,sguardo]" ...   (coordinate 0-512 nella casella; prima l'occhio dietro, poi quello davanti)
import sys, math
from PIL import Image, ImageDraw
f,c,r=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); im=Image.open(f'oc/{f}.png').convert('RGBA'); cw,ch=im.width/c,im.height/r; k=cw/512; S=4
for w in sys.argv[4:]:
    ij,v=w.split(':'); i,j=map(int,ij.split(',')); q=list(map(float,v.split(','))); x,y,a,b=i*cw+q[0]*k,j*ch+q[1]*k,q[2]*k,q[3]*k; d=int(q[4]); s=q[5] if len(q)>5 else -d*.16; sp=5.5*k*(1 if b>20*k else .75)
    x0,y0=int(x-a-sp)-3,int(y-b-sp)-3; W,H=int(2*(a+sp))+7,int(2*(b+sp))+7; L=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); g=ImageDraw.Draw(L); E=lambda cx,cy,ra,rb,col: g.ellipse([(cx-x0-ra)*S,(cy-y0-rb)*S,(cx-x0+ra)*S,(cy-y0+rb)*S],fill=col)
    E(x,y,a+sp,b+sp,(10,8,10,255)); E(x,y,a,b,(253,252,250,255)); px,py,pa,pb=x+s*a,y+b*.1,a*.66,b*.74; E(px,py,pa,pb,(10,8,10,255))
    p=[(px-d*pa*.14,py+pb*.1)]+[(px-d*pa*.14+d*math.cos(math.radians(t))*pa*1.3,py+pb*.1-math.sin(math.radians(t))*pb*1.3) for t in range(8,63,3)]; M=Image.new('L',L.size,0); ImageDraw.Draw(M).polygon([((X-x0)*S,(Y-y0)*S) for X,Y in p],fill=255)
    N=Image.new('L',L.size,0); ImageDraw.Draw(N).ellipse([(x-x0-a)*S,(y-y0-b)*S,(x-x0+a)*S,(y-y0+b)*S],fill=255); from PIL import ImageChops; L.paste((253,252,250,255),(0,0),ImageChops.multiply(M,N)); L=L.resize((W,H),Image.LANCZOS); im.alpha_composite(L,(x0,y0))
im.save(f'oc/{f}.png')
