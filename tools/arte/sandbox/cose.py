# cose.py: gli oggetti senza sprite (fogli fatti solo a parole). Taglia la griglia e porta ogni oggetto alla sua misura (punti logici x 4) in cosa/<nome>.png
import os, numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); os.makedirs(B+'cosa',exist_ok=True)
FOGLI={'cose0':(4,3,[('graffito0',30,28),('graffito1',30,28),('stalattite',14,25),('libro',20,24),('cartello',60,18),('pedana',50,11),('pedanablu',50,11),('altalena',38,22),('sbarre',18,32),('crollo',16,16),('cesta',35,15),('cornice',60,66)]),'cose1':(4,3,[('chiavona',30,14),('coda',66,18),('modulo',16,14),('bava',10,10),('pungolo',24,10),('masso',17,16),('caffe',12,11),('cialda',12,12),('pugno',40,114),('fiamma',11,13),('tasto',13,13),('fascicolo',18,14)])}
def premul(im,sz):
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; t=np.array(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(sz,Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); return Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA')
if __name__=='__main__':
    M=Image.new('RGB',(1000,420),(70,60,110)); X=8; Y=8; R=0
    for f,(c,r,L) in FOGLI.items():
        im=Image.open(B+f+'.png').convert('RGBA'); a=np.array(im)[...,3]; m=a>60; lab,k=nd.label(nd.binary_dilation(m,iterations=6)); cw,ch=im.width/c,im.height/r; per={}
        for i,s in enumerate(nd.find_objects(lab)):
            ar=int(((lab[s]==i+1)&m[s]).sum())
            if ar<200: continue
            x,y=(s[1].start+s[1].stop)/2,(s[0].start+s[0].stop)/2; per.setdefault(int(y/ch)*c+int(x/cw),[]).append((ar,s))
        for i,(n,w,h) in enumerate(L):
            K=per[i]; b=[min(s[1].start for _,s in K)+6,min(s[0].start for _,s in K)+6,max(s[1].stop for _,s in K)-6,max(s[0].stop for _,s in K)-6]; t=premul(im.crop(b),(w*4,h*4)); t.save(B+'cosa/'+n+'.png'); print(n,round((b[2]-b[0])/(b[3]-b[1]),2),'voluto',round(w/h,2))
            if X+w*4>990: X=8; Y+=R+8; R=0
            M.paste(t,(X,Y),t); X+=w*4+8; R=max(R,h*4)
    M.save(B+'v0.jpg',quality=85)
