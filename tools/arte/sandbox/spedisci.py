# mette file qualsiasi in un PNG: nome, lunghezza, byte. Uso (nella sandbox): python3 spedisci.py /tmp/f1.png file1 file2 ...   massimo 512 KB per volta
import sys,struct,os
from PIL import Image
import numpy as np
o=b''
for f in sys.argv[2:]: b=open(f,'rb').read(); n=os.path.basename(f).encode(); o+=struct.pack('>HI',len(n),len(b))+n+b
o=struct.pack('>I',len(o))+o; w=512; h=-(-len(o)//(w*3)); a=np.frombuffer(o.ljust(w*h*3,b'\0'),np.uint8).reshape(h,w,3); Image.fromarray(a).save(sys.argv[1],optimize=True); print(os.path.getsize(sys.argv[1])//1024,'KB',a.shape)
