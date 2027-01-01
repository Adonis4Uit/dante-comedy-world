import json,numpy as np
from PIL import Image
from scipy import ndimage as nd
PAL=dict(k='#000000',w='#fcfcfc',s='#f8b888',S='#c87048',r='#d82800',R='#881400',g='#00a800',G='#005800',y='#f8d838',o='#e48418',b='#7c4000',B='#c88040',d='#3c3c50',l='#a0a0a8',c='#a4e4fc',u='#0078f8',n='#181868',e='#f0e0b0')
K=list(PAL); C=np.array([[int(v[i:i+2],16) for i in (1,3,5)] for v in PAL.values()])
EX=[((250,216,178),'s'),((240,170,130),'s'),((225,140,100),'S'),((240,120,90),'r'),((215,70,40),'r'),((230,220,200),'w'),((200,185,160),'e'),((90,130,50),'g'),((70,110,35),'g'),((40,70,20),'G'),((110,70,35),'b'),((60,35,15),'b'),((24,16,10),'k'),((150,100,60),'B'),((225,110,30),'o'),((20,30,60),'n'),((170,170,172),'l'),((120,120,125),'d')]
C2=np.concatenate([C,np.array([c for c,_ in EX])]); L=np.array(list(range(len(K)))+[K.index(k) for _,k in EX])
im=Image.open('zia.png').convert('RGBA'); A=np.asarray(im).astype(int); lab,n=nd.label(nd.binary_dilation(A[...,3]>90,iterations=5)); ob=[(s,(lab[s]==i+1).sum(),i+1) for i,s in enumerate(nd.find_objects(lab))]; ob=[o for o in ob if o[1]>3000]
H,W=A.shape[:2]; cel={}
for s,a,i in ob:
    cy=(s[0].start+s[0].stop)/2; cx=(s[1].start+s[1].stop)/2; cel.setdefault((int(cy>H/2),int(cx//(W/4))),[]).append(i)
print({k:len(v) for k,v in cel.items()})
N={(0,0):('comparse/zia0',0),(0,1):('comparse/zia1',0),(0,2):('comparse/zia2',0),(0,3):('comparse/zia3',0),(1,0):('cosa29/ciambella0',0),(1,1):('cosa29/ciambella1',0),(1,2):('icone/scarpe29',1),(1,3):('icone/ombra29',1)}
Z=.203; fogli={}; px={}
def taglia(k):
    m=np.isin(lab,cel[k]); ys,xs=np.where(m&(A[...,3]>90)); b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1); c=A.copy(); c[...,3]=np.where(m,np.where(c[...,3]>235,255,np.where(c[...,3]<20,0,c[...,3])),0); return Image.fromarray(c.astype('uint8')).crop(b)
def picc(im,w,h):
    a=np.asarray(im).astype(int); q=a[...,:3]; z=((q[:,:,None]-C2[None,None])**2*np.array([1,1.25,.8])).sum(-1).argmin(-1); z=L[z]; s=im.width/w; o=np.zeros((h,w,4),'uint8'); m=a[...,3]>127
    for Y in range(h):
        for X in range(w):
            sl=slice(int(Y*s),max(int(Y*s)+1,int((Y+1)*s))),slice(int(X*s),max(int(X*s)+1,int((X+1)*s))); mm=m[sl]
            if mm.size==0 or mm.mean()<.45: continue
            n=np.bincount(z[sl][mm],minlength=len(K)).astype(float); n[0]*=1.25; n[1]*=1.1; o[Y,X]=(*C[int(n.argmax())],255)
    p=np.pad(o,((1,1),(1,1),(0,0))); pieno=p[...,3]>0; bordo=nd.binary_dilation(pieno)&~pieno; p[bordo]=(0,0,0,255); return Image.fromarray(p)
for k,(nome,ic) in N.items():
    t=taglia(k); 
    if ic: z=64/max(t.size); q=Image.new('RGBA',(64,64)); r=t.resize((max(1,round(t.width*z)),max(1,round(t.height*z))),3); q.paste(r,((64-r.width)//2,(64-r.height)//2)); g=q; p0=picc(t,round(t.width*z/2)-2,round(t.height*z/2)-2); P=Image.new('RGBA',(32,32)); P.paste(p0,((32-p0.width)//2,(32-p0.height)//2))
    else:
        zz=Z if 'zia' in nome else Z*.82; g=t.resize((round(t.width*zz),round(t.height*zz)),3); P=picc(t,round(g.width/2)-2,round(g.height/2)-2); w2,h2=P.width+P.width%2,P.height+P.height%2; Q=Image.new('RGBA',(w2,h2)); Q.paste(P,(0,h2-P.height)); P=Q
    fogli[nome]=g; px[nome]=P; print(nome,t.size,g.size,P.size)
def imp(D,f,**o):
    x=0; J={}; hh=max(i.height for i in D.values()); S=Image.new('RGBA',(sum(i.width+2 for i in D.values()),hh))
    for n,i in D.items(): S.paste(i,(x,0)); J[n]=[x,0,i.width,i.height]; x+=i.width+2
    S.save(f,**o); return J,S
J,S=imp(fogli,'m29.webp',quality=92,method=6,alpha_quality=95); json.dump(J,open('m29.json','w')); J2,S2=imp(px,'m29_px.png',optimize=True); json.dump(J2,open('m29_px.json','w'))
V=Image.new('RGB',(1300,560),(90,120,150)); V.paste(S,(0,0),S); q=S2.resize((S2.width*3,S2.height*3),0); V.paste(q.crop((0,0,1300,280)),(0,170),q.crop((0,0,1300,280))); q=q.crop((780,0,S2.width*3,280)); V.paste(q,(0,380),q); V.save('v.png')
