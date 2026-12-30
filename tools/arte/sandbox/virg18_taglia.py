# virg18_taglia.py: i dodici ritratti di Virgilio (virg18.png) senza il fondo grigio, a 128x128, in fila (virg18.webp)
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); R=Image.open(B+'out/virg18.png').convert('RGB'); W,H=R.width/4,R.height/3; F=Image.new('RGBA',(128*12,128))
for i in range(12):
    x,y=(i%4)*W+W*(28 if i==5 else 16)/512,(i//4)*H+H*32/512; im=R.crop((round(x),round(y),round(x+W*480/512),round(y+H*480/512))); a=np.array(im).astype(int); d=np.abs(a-np.median(a[2:14,2:14].reshape(-1,3),0)).max(-1)
    lab,_=nd.label(d<22); bordo=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])))-{0}; via=nd.binary_dilation(np.isin(lab,list(bordo)),iterations=2)
    al=nd.gaussian_filter((~via).astype(float),1.0); o=np.dstack([a,(al*255)]).clip(0,255).astype('uint8'); p=o.astype(np.float32); p[...,:3]*=p[...,3:]/255; t=np.array(Image.fromarray(p.astype('uint8'),'RGBA').resize((128,128),Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); F.paste(Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA'),(i*128,0))
F.save(B+'virg18.webp',quality=95,method=6); V=Image.new('RGB',(768,256),(230,150,30)); 
for i in range(12): c=F.crop((i*128,0,i*128+128,128)); V.paste(c,((i%6)*128,(i//6)*128),c)
V.save(B+'v.jpg',quality=90)
