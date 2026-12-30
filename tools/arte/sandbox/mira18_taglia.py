# mira18_taglia.py: dai tre fogli di mira18.py ai fotogrammi a 4 punti per punto logico (mira.webp + mira.json con l'ancora), più i ritratti ripuliti (128x128).
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); N=['mirasu0','mirasu1','miradiag0','miradiag1','miragiu','guardasu']; H={'d':('dante',122),'v':('virgilio',124),'b':('bea',146),'g':('gemma',126)}
def premul(im,sz):
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; t=np.array(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(sz,Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); return Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA')
O=[]; 
for k,(w,alt) in H.items():
    im=Image.open(B+f'out/mira_{k}.png').convert('RGBA'); a=np.array(im); m=a[...,3]>50; lab,_=nd.label(nd.binary_dilation(m,iterations=4)); cw,ch=im.width/3,im.height/2; per={}
    for i,s in enumerate(nd.find_objects(lab)):
        mm=(lab[s]==i+1)&m[s]; ar=int(mm.sum())
        if ar<400: continue
        ys,xs=np.nonzero(mm); b=[s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1]; per.setdefault(int(min(1,(b[1]+b[3])/2/ch))*3+int(min(2,(b[0]+b[2])/2/cw)),[]).append((i+1,b))
    bx={i:[min(t[1][0] for t in K),min(t[1][1] for t in K),max(t[1][2] for t in K),max(t[1][3] for t in K)] for i,K in per.items()}
    s=alt/(bx[5][3]-bx[5][1])
    for i in range(6):
        x0,y0,x1,y1=bx[i]; reg=a[y0:y1,x0:x1].copy(); reg[~nd.binary_dilation(np.isin(lab[y0:y1,x0:x1],[t[0] for t in per[i]]),iterations=1)]=0
        W=int(np.ceil((x1-x0)*s/4)*4); Q=int(np.ceil((y1-y0)*s/4)*4); t=premul(Image.fromarray(reg),(round((x1-x0)*s),round((y1-y0)*s))); C=Image.new('RGBA',(W,Q)); C.paste(t,((W-t.width)//2,Q-t.height)); al=np.array(C)[...,3]>90; h=al.shape[0]
        # ancora: il centro del busto (la fascia della cintura), non quello del disegno col braccio teso
        f=al[int(h*(.62 if i<2 or i==5 else .55)):int(h*.8)] if i!=4 else al; ax=float(np.nonzero(f)[1].mean())/4; O.append((f'{w}/{N[i]}',C,round(ax))); print(w,N[i],W//4,Q//4,round(ax,1))
R=Image.open(B+'out/rit18.png').convert('RGBA'); print(R.size)
x=y=r=0; J={}; F=Image.new('RGBA',(900,1200)); 
for n,C,ax in O:
    if x+C.width>900: x=0; y+=r+2; r=0
    F.paste(C,(x,y)); J[n]=[x,y,C.width,C.height,ax]; x+=C.width+2; r=max(r,C.height)
F=F.crop((0,0,900,y+r)); F.save(B+'mira.webp',quality=94,method=6,exact=False); json.dump(J,open(B+'mira.json','w'))
V=Image.new('RGB',(900,F.height),(90,100,120)); V.paste(F,(0,0),F); V.save(B+'v.jpg',quality=88); R.convert('RGB').resize((1200,round(1200*R.height/R.width))).save(B+'v1.jpg',quality=85); print(F.size,os.path.getsize(B+'mira.webp'))
