# griglia.py altezza : tutte le foto di /tmp/shots una accanto all'altra, stessa altezza -> /tmp/z.jpg
import sys, glob
from PIL import Image
L=sorted(glob.glob('/tmp/shots/*.png')); H=int(sys.argv[1]) if len(sys.argv)>1 else 430; x=y=0; M=Image.new('RGB',(1900,9000),(90,90,90))
for f in L:
    i=Image.open(f).convert('RGB'); i=i.resize((int(i.width*H/i.height),H))
    if x+i.width>1900 and x: x=0; y+=H+6
    M.paste(i,(x,y)); x+=i.width+6
M.crop((0,0,1900,y+H)).save('/tmp/z.jpg',quality=86)
