# v.py nomi... : anteprima affiancata su fondo scuro
import sys,os
from PIL import Image
L=[Image.open(os.path.expanduser(f'~/s25/out/{n}.png')).convert('RGBA') for n in sys.argv[1:]]
w=820 if len(L)<3 else 640; h=int(w*.75); M=Image.new('RGB',(w*min(2,len(L)),h*-(-len(L)//2)),(70,60,110))
for i,a in enumerate(L):
    a=a.resize((w,h)); M.paste(a,((i%2)*w,(i//2)*h),a)
M.save(os.path.expanduser('~/s25/v.jpg'),quality=82)
