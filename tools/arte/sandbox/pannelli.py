# pannelli.py nome=url ... : fondali dei pad, 1000x750 webp in p/pan_<nome>.webp (vanno in assets/pelle)
import sys,os,subprocess
from PIL import Image
os.makedirs('p',exist_ok=True)
for a in sys.argv[1:]:
    n,u=a.split('=',1); f=f'p/{n}.png'
    if u: subprocess.run(['curl','-sL','-o',f,u],check=True)
    im=Image.open(f); print(n,im.size,im.mode)
    if im.mode=='RGBA': bg=Image.new('RGBA',im.size,(20,12,30,255)); bg.alpha_composite(im); im=bg
    im.convert('RGB').resize((1000,750),Image.LANCZOS).save(f'p/pan_{n}.webp',quality=80,method=6)
