# cop17.py nome… : i tre tagli delle copertine nuove, a misura, in cop17/<id>_n|w|t.webp
import sys,os
from PIL import Image
B='/home/user/s25/'; os.makedirs(B+'cop17',exist_ok=True)
for n in sys.argv[1:]:
    for p,k,sz in (('p_','n',(1120,630)),('w_','w',(1000,429)),('t_','t',(900,605))):
        f=B+'out/'+p+n+'.png'
        if not os.path.exists(f): print('manca',p+n); continue
        im=Image.open(f).convert('RGB'); r=sz[0]/sz[1]; w,h=im.size; print(n,k,im.size,round(w/h,3),round(r,3))
        im.resize(sz,Image.LANCZOS).save(B+f'cop17/{n}_{k}.webp',quality=73,method=6)
