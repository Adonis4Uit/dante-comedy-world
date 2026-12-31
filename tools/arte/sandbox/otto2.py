# otto2.py : chiude le figure trovate da otto.py in g8.webp + g8.json (8 punti per punto logico, stesse misure e margini doppi)
import pickle,json,os
import sys; sys.argv=['x']
exec(open(os.path.expanduser('~/s25/otto.py')).read().split("W={'dante'")[0])
L=pickle.load(open(D+'out.pkl','rb')); L.sort(key=lambda o:-o[6][1]); W=2048; x=y=r=0; J={}; F=Image.new('RGBA',(W,9000))
for k,e,f,spec,im,bb,(ww,hh,l,t) in L:
    w2,h2=(bb[2]-bb[0])*2,(bb[3]-bb[1])*2; q=premul(im.transpose(Image.FLIP_LEFT_RIGHT) if spec else im,(w2,h2)); d=Image.new('RGBA',(ww*2,hh*2)); d.paste(q,(bb[0]*2,bb[1]*2))
    if x+ww*2>W: x=0;y+=r+2;r=0
    F.paste(d,(x,y)); J[k]=[x,y,ww*2,hh*2,l*2,t*2]; x+=ww*2+2; r=max(r,hh*2)
F=F.crop((0,0,W,y+r)); F.save(os.path.expanduser('~/s25/g8.webp'),quality=42,method=4,alpha_quality=80); json.dump(J,open(os.path.expanduser('~/s25/g8.json'),'w'),separators=(',',':')); print(F.size,len(J),os.path.getsize(os.path.expanduser('~/s25/g8.webp'))//1024)
b=Image.new('RGBA',F.size,(90,120,150,255)); b.alpha_composite(F); b=b.convert('RGB'); b.crop((0,0,2048,1100)).resize((1400,752)).save(os.path.expanduser('~/s25/v0.jpg'),quality=80)
