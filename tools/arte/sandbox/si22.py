# si22.py: taglia i nove della sigla (griglia 3x3 trasparente) in si22.webp + si22.json
import json
from PIL import Image
L=['dante','bea','virgilio','pietro','fiere','caronte','minosse','cerbero','lucifero']; m=Image.open('sigla22.png').convert('RGBA'); a=m.getchannel('A').point(lambda v:0 if v<10 else v); m.putalpha(a); c=m.width/3; F=[]
for i,n in enumerate(L):
    q=m.crop((round(i%3*c),round(i//3*c),round(i%3*c+c),round(i//3*c+c))); b=q.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox(); F.append((n,q.crop((max(0,b[0]-1),max(0,b[1]-1),b[2]+1,b[3])))); print(n,b)
W=0;J={};y=0;rows=[]
for r in range(3):
    R=F[r*3:r*3+3]; rows.append((y,R)); W=max(W,sum(f.width+4 for _,f in R)); y+=max(f.height for _,f in R)+4
S=Image.new('RGBA',(W,y))
for y,R in rows:
    x=0
    for n,f in R: S.paste(f,(x,y)); J['sigla/'+n]=[x,y,f.width,f.height]; x+=f.width+4
S.save('si22.webp',quality=84,method=4); json.dump(J,open('si22.json','w')); import os; print(S.size,os.path.getsize('si22.webp')//1024,J)
d=F[0][1]; b=Image.new('RGBA',d.size,(255,255,255,255)); b.alpha_composite(d); b.crop((60,200,420,420)).resize((1080,660)).convert('RGB').save('v0.jpg',quality=85)
