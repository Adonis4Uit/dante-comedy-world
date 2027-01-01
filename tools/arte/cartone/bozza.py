# bozza su fondo crema da far ridisegnare: python3 bozza.py foglio …   (legge oc/, scrive bz/<foglio>.webp, circa 240 KB; O=cartella per partire da un'altra)
import sys, os
from PIL import Image
D=os.environ.get('O','oc')
for f in sys.argv[1:]:
    i=Image.open(f'{D}/{f}.png').convert('RGBA'); a=i.split()[3].point(lambda v:0 if v<90 else min(255,int((v-90)*255/120))); i.putalpha(a); V=Image.new('RGB',i.size,(236,232,222)); V.paste(i,(0,0),i); s=1792/max(i.size); V=V.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS)
    q=90
    while True:
        V.save(f'bz/{f}.webp',quality=q,method=6)
        if os.path.getsize(f'bz/{f}.webp')<246000: break
        q-=4
    print(f,V.size,q,os.path.getsize(f'bz/{f}.webp')//1024,end=' | ')
