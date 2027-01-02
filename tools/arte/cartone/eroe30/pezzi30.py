import json, sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
G=json.load(open('griglie.json')); K=2336/2048
def chiave(a, verde=False):
    """RGB -> RGBA senza magenta (e senza palla verde). Torna (rgba, maschera della palla)."""
    a=a[...,:3].astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]; m=np.minimum(r,b)-g
    fondo=m>150; ef=nd.binary_dilation(fondo,iterations=4); al=np.ones(r.shape,np.float32)
    al=np.where(ef,1-np.clip((m-30)/190,0,1),al); palla=None
    if verde:
        v=g-np.maximum(r,b); pv=v>110; lab,n=nd.label(pv)
        if n:
            s=nd.sum(pv,lab,range(1,n+1)); pv=np.isin(lab,[i+1 for i,q in enumerate(s) if q>900])
        palla=pv; ev=nd.binary_dilation(pv,iterations=4); al=np.where(ev,np.minimum(al,1-np.clip((v-20)/170,0,1)),al); al[ev&ef]=0; al[pv]=0
    o=np.zeros((*r.shape,4),np.float32); A=np.maximum(al,.02)[...,None]; M=np.array([250,10,245],np.float32)
    c=np.where((al<.999)[...,None]&ef[...,None],(a-(1-A)*M)/A,a)
    c=np.clip(c,0,255); bordo=ef&(al<.999); t=c[...,1]+18
    c[...,0]=np.where(bordo,np.minimum(c[...,0],t),c[...,0]); c[...,2]=np.where(bordo,np.minimum(c[...,2],t),c[...,2])
    if verde:
        be=nd.binary_dilation(palla,iterations=5); t=np.maximum(c[...,0],c[...,2])+6; c[...,1]=np.where(be,np.minimum(c[...,1],t),c[...,1])
    o[...,:3]=c; o[...,3]=al*255; o[al<.06]=0; return o.astype(np.uint8),palla
