# tit22.py: figure della schermata iniziale (0.1.22) a 6 punti per punto logico: t22.webp + t22.json; fondo 1600x900
import json,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
def premul(im,sz):
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; t=np.array(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(sz,Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); return Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA')
def celle(f,c,r):
    a=np.array(Image.open(f).convert('RGBA')); H,W=a.shape[:2]; m=a[...,3]>50; lab,_=nd.label(nd.binary_dilation(m,iterations=5)); per={}
    for i,s in enumerate(nd.find_objects(lab)):
        mm=(lab[s]==i+1)&m[s]
        if mm.sum()<400: continue
        ys,xs=np.nonzero(mm); b=[s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1]; per.setdefault(int(min(r-1,(b[1]+b[3])/2/(H/r)))*c+int(min(c-1,(b[0]+b[2])/2/(W/c))),[]).append((i+1,b))
    O={}
    for i,K in per.items():
        b=[min(t[1][0] for t in K),min(t[1][1] for t in K),max(t[1][2] for t in K),max(t[1][3] for t in K)]; reg=a[b[1]:b[3],b[0]:b[2]].copy(); reg[~nd.binary_dilation(np.isin(lab[b[1]:b[3],b[0]:b[2]],[t[0] for t in K]),iterations=1)]=0; O[i]=Image.fromarray(reg)
    return O
L=[]; C=celle('tit/eroi.png',3,2); print({i:c.size for i,c in C.items()}); hh=max(c.height for c in C.values()); s=100*6/hh
for i in sorted(C): c=C[i]; L.append(('titolo/eroi%d'%i,premul(c,(round(c.width*s),round(c.height*s)))))
C=celle('tit/luci.png',1,1)[0]; s=250*6/C.width; L.append(('titolo/luci',premul(C,(1500,round(C.height*s))))); print('luci',C.size)
x=y=r=0; J={}; F=Image.new('RGBA',(1504,3000))
for n,c in L[-1:]+L[:-1]:
    W6,H6=-(-c.width//6)*6,-(-c.height//6)*6; d=Image.new('RGBA',(W6,H6)); d.paste(c,((W6-c.width)//2,H6-c.height))
    if x+W6>1504: x=0;y+=r+2;r=0
    F.paste(d,(x,y)); J[n]=[x,y,W6,H6]; x+=W6+2; r=max(r,H6)
F=F.crop((0,0,1504,y+r)); q=84
while True:
    F.save('t22.webp',quality=q,method=4); k=os.path.getsize('t22.webp')
    if k<1400000: break
    q-=7
json.dump(J,open('t22.json','w')); print(F.size,q,k//1024,J); m=Image.open('tit/fondo.png').convert('RGB').resize((1600,900),Image.LANCZOS); q=88
while True:
    m.save('t22f.webp',quality=q,method=4); k=os.path.getsize('t22f.webp')
    if k<430000: break
    q-=7
print('fondo',q,k//1024); V=Image.new('RGB',F.size,(60,40,90)); V.paste(F,(0,0),F); V.thumbnail((1100,1400)); V.save('v.jpg',quality=84)
