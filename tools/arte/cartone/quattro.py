import sys
from PIL import Image
L=sys.argv[2:]; V=Image.new('RGB',(1400,1400 if len(L)>2 else 700),(150,185,165))
for k,f in enumerate(L):
    i=Image.open(f'/home/user/t30/f/{f}.png').convert('RGBA'); i.thumbnail((695,695),Image.BOX); V.paste(i,(k%2*700,k//2*700),i)
for q in (62,54,46,38):
    V.save(sys.argv[1],quality=q)
    import os
    if os.path.getsize(sys.argv[1])<480000: break
