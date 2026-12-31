# otto.py : gli eroi in 2.5D a 8 punti per punto logico (per il gigante e per gli schermi grandi, 0.1.22).
# Cerca da solo, nei fogli grezzi, la figura di ogni fotogramma già in uso (super.json, 4 punti) e la ritaglia al doppio con le stesse misure.
import json,sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); D=B+'hd8/'; S=json.load(open(D+'super.json')); FG={}
def foglio(i):
    if i not in FG: FG[i]=Image.open(D+f's{i}.webp').convert('RGBA')
    return FG[i]
def premul(im,sz):
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; t=np.array(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(sz,Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); return Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA')
def pezzi(f):
    a=np.array(Image.open(f).convert('RGBA')); m=a[...,3]>50; lab,_=nd.label(nd.binary_dilation(m,iterations=5)); O=[]
    for i,s in enumerate(nd.find_objects(lab)):
        mm=(lab[s]==i+1)&m[s]
        if mm.sum()<2500: continue
        ys,xs=np.nonzero(mm); y0,x0=s[0].start+ys.min(),s[1].start+xs.min(); y1,x1=s[0].start+ys.max()+1,s[1].start+xs.max()+1; reg=a[y0:y1,x0:x1].copy(); reg[~nd.binary_dilation(lab[y0:y1,x0:x1]==i+1,iterations=1)]=0; O.append((f,Image.fromarray(reg)))
    return O
def firma(im,w=40,h=48):
    q=np.array(premul(im,(w,h))).astype(np.float32); q[...,:3]*=q[...,3:]/255; return q
W={'dante':['out/dante0.png','out/dante1.png','out/dante2.png','out/dante3.png','out/mira_d.png','out/mira_g.png'],'bea':['out/bea0.png','out/bea1.png','out/bea2.png','out/bea3.png','out/mira_b.png','out/mira_g.png'],'virgilio':['outO/virg0.png','outO/virg1.png','outO/virg2.png','outO/mira_v.png','outO/nuota.png']}
out=[];brutti=[]
for w,L in W.items():
    P=[p for f in L for p in pezzi(B+f)]; F=[(f,im,firma(im),im.width/im.height) for f,im in P]; print(w,len(P),'pezzi')
    for k,v in S.items():
        if not k.startswith(w+'/') : continue
        i,x,y,ww,hh,l,t=v[:7]; c=foglio(i).crop((x,y,x+ww,y+hh)); bb=c.getchannel('A').point(lambda q:255 if q>50 else 0).getbbox(); c2=c.crop(bb); fr=firma(c2); r=c2.width/c2.height; best=None
        for f,im,g,rr in F:
            for spec in (0,1):
                e=np.abs((g[:,::-1] if spec else g)-fr).mean()+abs(np.log(rr/r))*60
                if best is None or e<best[0]: best=(e,f,im,spec)
        e,f,im,spec=best; (out if e<13 else brutti).append((k,round(float(e),1),os.path.basename(f),spec,im,bb,(ww,hh,l,t)))
print(len(out),'trovati'); print('no:',[(b[0],b[1],b[2]) for b in brutti]); print(sorted([(o[1],o[0]) for o in out])[-14:])
import pickle; pickle.dump(out,open(D+'out.pkl','wb'))
