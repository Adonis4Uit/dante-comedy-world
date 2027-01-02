import json, os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
J=json.load(open('d16.json')); PAL=[(0,0,0),(252,252,252),(248,184,136),(200,112,72),(216,40,0),(136,20,0),(0,168,0),(0,88,0),(248,216,56),(228,132,24),(124,64,0),(200,128,64),(60,60,80),(160,160,168),(84,52,28)]; P=np.array(PAL,float); MAG=np.array([250,15,248.])
VERDE={(0,168,0),(0,88,0)}; ROSSO={(216,40,0),(136,20,0)}
out={}; log=[]
for s in sorted(J):
    f='y'+s[-1]+'.png'
    if not os.path.exists(f): continue
    a=np.array(Image.open(f).convert('RGBA')).astype(float); al=a[...,3:4]/255; N=a[...,:3]*al+MAG*(1-al); O=np.array(Image.open('x'+s[-1]+'.webp').convert('RGB')).astype(float); k=N.shape[1]/2048
    for nome,X,Y,z in J[s]:
        i=[q[0] for q in J[s]].index(nome); cw=512
        # misure vere del disegno: si cercano nel foglio di partenza
        sub=O[int(i//4*512):int(i//4*512+512), int(i%4*512):int(i%4*512+512)]; w=2*((256-(X-i%4*512))//z) if 0 else None
        h=(i//4*512+500-Y)//z; w=int(round((i%4*512+256-X)*2/z)); 
        o=np.zeros((h,w,4),np.uint8); n=np.zeros((h,w,4),np.uint8)
        for y in range(h):
            for x in range(w):
                c=O[int(Y+(y+.5)*z),int(X+(x+.5)*z)]
                if not(c[0]>240 and c[1]<15 and c[2]>240): o[y,x]=(*c.astype(int),255)
                y0,y1=(Y+(y+.25)*z)*k,(Y+(y+.75)*z)*k; x0,x1=(X+(x+.25)*z)*k,(X+(x+.75)*z)*k; q=N[int(y0):max(int(y0)+1,int(round(y1))),int(x0):max(int(x0)+1,int(round(x1)))].reshape(-1,3); m=np.median(q,0); dm=np.abs(m-MAG).sum(); dp=((m-P)**2*np.array([1,1.3,.8])).sum(1); j=int(dp.argmin())
                if min(m[0],m[2])-m[1]>110 and m[2]>120: continue
                n[y,x]=(*PAL[j],255)
        key=lambda a: np.array([[tuple(a[y,x]) for x in range(w)] for y in range(h)],dtype=object)
        ao=o[...,3]>0; vo=np.zeros((h,w),bool); ro=np.zeros((h,w),bool)
        for v in VERDE: vo|=(np.abs(o[...,:3].astype(int)-v).sum(-1)<30)&ao
        for v in ROSSO: ro|=(np.abs(o[...,:3].astype(int)-v).sum(-1)<40)&ao
        bi=(o[...,:3].min(-1)>215)&ao; br=np.zeros((h,w),bool)
        for v in ((124,64,0),(84,52,28)): br|=(np.abs(n[...,:3].astype(int)-v).sum(-1)<8)&(n[...,3]>0)
        # la zona della testa: dove prima c'erano cappuccio, alloro e lembo bianco e adesso ci sono capelli, orecchio, niente
        cambia=((vo|ro|bi)&(br|(n[...,3]==0)|((n[...,0]>190)&(n[...,1]>100)&(n[...,1]<200))|(n[...,:3].sum(-1)<40)))|(br&~ao)|(br&(o[...,:3].sum(-1)<40))
        if vo.any():
            ys,xs=np.nonzero(vo|(br&nd.binary_dilation(vo,iterations=8))); cy,cx=ys.mean(),xs.mean()
        else: ys,xs=np.nonzero(br); cy,cx=(ys.mean(),xs.mean()) if len(ys) else (0,0)
        C,q=nd.label(nd.binary_closing(cambia,iterations=1)|cambia,np.ones((3,3))); tieni=np.zeros((h,w),bool)
        for j in range(1,q+1):
            m=C==j; ys,xs=np.nonzero(m)
            if (m&(vo|br)).sum()>=3 and np.hypot(ys-cy,xs-cx).min()<16: tieni|=m
        M=nd.binary_dilation(tieni,np.ones((3,3)))
        # contorno: nella zona si prende tutto il disegno nuovo, tranne la pelle che era già pelle
        sk=lambda a:(a[...,0]>190)&(a[...,1]>100)&(a[...,1]<200)&(a[...,2]>60)&(a[...,2]<160)&(a[...,3]>0)
        r=o.copy(); usa=M&~(sk(o)&sk(n)); r[usa]=n[usa]
        M2=nd.binary_dilation(tieni,np.ones((3,3)),iterations=3); r[M2&(n[...,3]==0)&(o[...,:3].sum(-1)<40)]=0; out[nome]=Image.fromarray(r); log.append((nome,int(usa.sum())))
L=sorted(out); W=900; x=y=hh=0; pos={}; 
for n in L:
    w,h=out[n].size
    if x+w+2>W: x=0; y+=hh+2; hh=0
    pos[n]=[x,y,w,h]; x+=w+2; hh=max(hh,h)
S=Image.new('RGBA',(W,y+hh)); 
for n in L: S.paste(out[n],pos[n][:2])
os.makedirs('out',exist_ok=True); S.save('out/px.webp',lossless=True); json.dump(pos,open('out/px.json','w')); B=Image.new('RGBA',S.size,(120,130,190,255)); B.alpha_composite(S); B=B.convert('RGB'); B.resize((B.width*2,B.height*2),0).save('zpx.png'); print(B.size,log[:5])
