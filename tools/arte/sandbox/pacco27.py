# pacco27.py stile … : taglia i due fogli di uno stile (ic/<stile>_az.png 6x4, ic/<stile>_ar.png 7x5) e li chiude in d_<stile>.webp, celle da 160, otto per riga; misure in misure.json. I corpi: pacco27.py +gelatina …
import sys,json,os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from base27 import AZ,AR
N=AZ+AR; C=160; M=json.load(open('misure.json')) if os.path.exists('misure.json') else {}
def taglia(f,cols,rows,names,soglia=40,it=5):
    im=Image.open(f).convert('RGBA'); al=np.array(im)[...,3]; H,W=al.shape; m=al>soglia; lab,n=nd.label(nd.binary_dilation(m,iterations=it) if it>0 else nd.binary_erosion(m,iterations=-it) if it else m); per={}
    for i,s in enumerate(nd.find_objects(lab)):
        k=(lab[s]==i+1)&m[s]; ar=int(k.sum())
        if ar<150: continue
        ys,xs=np.nonzero(k); b=[s[1].start+int(xs.min()),s[0].start+int(ys.min()),s[1].start+int(xs.max())+1,s[0].start+int(ys.max())+1]; c=min(cols-1,int((b[0]+b[2])/2/W*cols)); r=min(rows-1,int((b[1]+b[3])/2/H*rows)); per.setdefault(r*cols+c,[]).append((ar,b))
    o={}
    for k,nm in enumerate(names):
        if k not in per: print('manca',nm); continue
        L=sorted(per[k],reverse=True); L=[q for q in L if q[0]>L[0][0]*.015]; g=max(0,-it); b=[min(q[1][0] for q in L)-g,min(q[1][1] for q in L)-g,max(q[1][2] for q in L)+g,max(q[1][3] for q in L)+g]; o[nm]=im.crop(b)
    return o
for st in sys.argv[1:]:
    if st[0]=='+':
        st=st[1:]; im=Image.open(f'ic/{st}.png').convert('RGBA'); W,H=im.size; al=np.array(im)[...,3]>60; o=Image.new('RGBA',(4*220,2*220)); w,h=W/4,H/2
        for i in range(8):
            x0,y0=int(i%4*w),int(i//4*h); z=al[y0:int(y0+h),x0:int(x0+w)]; lab,n=nd.label(z); k=np.argmax(nd.sum(z,lab,range(1,n+1)))+1; ys,xs=np.nonzero(lab==k); b=(x0+int(xs.min()),y0+int(ys.min()),x0+int(xs.max())+1,y0+int(ys.max())+1); print(st,i,b[2]-b[0],b[3]-b[1],end=' | '); o.paste(im.crop(b).resize((220,220),Image.LANCZOS),(i%4*220,i//4*220))
        o.save(f'c_{st}.webp',quality=86,method=6); print(os.path.getsize(f'c_{st}.webp')//1024,'KB'); continue
    K={'adesivi':(215,-4)}.get(st,(40,5)); I={**taglia(f'ic/{st}_az.png',6,4,AZ,*K),**taglia(f'ic/{st}_ar.png',7,5,AR,*K)}; o=Image.new('RGBA',(8*C,-(-len(N)//8)*C)); mi=[]
    for i,n in enumerate(N):
        if n not in I: mi.append(0); continue
        t=I[n]; z=(C-4)/max(t.size); w,h=max(1,round(t.width*z)),max(1,round(t.height*z))
        if st=='pixel': p=t.resize((max(1,round(w/4)),max(1,round(h/4))),Image.BOX); a=p.getchannel('A').point(lambda v:255 if v>110 else 0); p=p.convert('RGB').convert('RGBA'); p.putalpha(a); w,h=p.width*4,p.height*4; t=p.resize((w,h),Image.NEAREST)
        else: t=t.resize((w,h),Image.LANCZOS)
        x,y=(C-w)//2,(C-h)//2; o.paste(t,(i%8*C+x,i//8*C+y)); mi.append([x,y,w,h])
    o.save(f'd_{st}.webp',quality={'fumetto':46,'vetrata':74,'neon':74,'incisioni':56}.get(st,82),method=6,alpha_quality=70); M[st]=mi; print(st,os.path.getsize(f'd_{st}.webp')//1024,'KB',sum(1 for v in mi if v))
json.dump(M,open('misure.json','w'),separators=(',',':')); json.dump(N,open('nomi.json','w'))
