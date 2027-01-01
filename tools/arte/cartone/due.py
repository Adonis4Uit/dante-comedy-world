# due fogli affiancati, grandi: python3 due.py USCITA.jpg f1 f2 [Q]
import sys
from PIL import Image
L=sys.argv[2:4]; I=[Image.open(f'/home/user/t30/r/{f}.png').convert('RGBA') for f in L]; H=930
I=[i.resize((round(i.width*H/i.height),H),Image.LANCZOS) for i in I]; V=Image.new('RGB',(sum(i.width for i in I)+10,H),(150,185,165)); x=0
for i in I: V.paste(i,(x,0),i); x+=i.width+10
V.save(sys.argv[1],quality=int(sys.argv[4]) if len(sys.argv)>4 else 58)
