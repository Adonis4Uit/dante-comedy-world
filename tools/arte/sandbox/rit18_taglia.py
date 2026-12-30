# rit18_taglia.py: i sei ritratti ripuliti, senza il fondo grigio, a 128x128 (rit18.webp in fila)
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); R=Image.open(B+'out/rit18.png').convert('RGB'); W,H=R.width/3,R.height/2; F=Image.new('RGBA',(128*6,128))
for i in range(6):
    x,y=(i%3)*W,(i//3)*H; im=R.crop((round(x),round(y),round(x+W),round(y+H))); a=np.array(im).astype(int); f=np.array([200,200,210]); d=np.abs(a-np.median(a[2:12,2:12].reshape(-1,3),0)).max(-1); piatto=d<20
    lab,_=nd.label(piatto); bordo=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])))-{0}; via=np.isin(lab,list(bordo)); via=nd.binary_dilation(via,iterations=2)
    al=nd.gaussian_filter((~via).astype(float),1.0); o=np.dstack([a,(al*255)]).clip(0,255).astype('uint8'); p=o.astype(np.float32); p[...,:3]*=p[...,3:]/255; t=np.array(Image.fromarray(p.astype('uint8'),'RGBA').resize((128,128),Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); F.paste(Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA'),(i*128,0))
F.save(B+'rit18.webp',quality=95,method=6); V=Image.new('RGB',F.size,(230,150,30)); V.paste(F,(0,0),F); V.save(B+'v.jpg',quality=90)
