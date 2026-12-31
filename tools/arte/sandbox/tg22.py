# tg22.py: tre primi piani (strisce) in un foglio a 7 punti per punto logico: tg22.webp + tg22.json
import json,os
from PIL import Image
t=Image.open('tagli22.png').convert('RGB'); P=7; W=320*P; k=t.width/W; L=[('dante',0,55),('bea',525,55),('virgilio',1040,51)]; H=sum(h*P+4 for *_,h in L); S=Image.new('RGB',(W,H)); y=0; J={}
for n,y0,h in L:
    q=t.crop((0,y0,t.width,round(y0+h*P*k))).resize((W,h*P),Image.LANCZOS); S.paste(q,(0,y)); J['tagli/'+n]=[0,y,W,h*P]; y+=h*P+4
S.save('tg22.webp',quality=80,method=5); json.dump(J,open('tg22.json','w')); print(S.size,os.path.getsize('tg22.webp')//1024); S.resize((1120,H//2)).save('v1.jpg',quality=80)
