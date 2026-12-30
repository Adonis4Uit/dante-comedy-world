# copertine.py nome=url ... : copertine del cabinato, 1120x630 webp in sk/sk_<nome>.webp (Q=qualita')
import sys,os,subprocess
from PIL import Image
os.makedirs('sk',exist_ok=True)
for a in sys.argv[1:]:
    n,u=a.split('=',1); f=f'sk/{n}.png'
    if u: subprocess.run(['curl','-sL','-o',f,u],check=True)
    im=Image.open(f)
    if im.mode=='RGBA': bg=Image.new('RGBA',im.size,(10,6,16,255)); bg.alpha_composite(im); im=bg
    im=im.convert('RGB'); W,H=im.size; th=W*9//16
    if th<H: im=im.crop((0,(H-th)//2,W,(H-th)//2+th))
    im.resize((1120,630),Image.LANCZOS).save(f'sk/sk_{n}.webp',quality=int(os.environ.get('Q','80')),method=6)
