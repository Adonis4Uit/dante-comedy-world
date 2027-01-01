import json,numpy as np
from PIL import Image
from scipy import ndimage as nd
PAL=dict(k='#000000',w='#fcfcfc',s='#f8b888',S='#c87048',r='#d82800',R='#881400',g='#00a800',G='#005800',y='#f8d838',o='#e48418',b='#7c4000',B='#c88040',d='#3c3c50',l='#a0a0a8',c='#a4e4fc',u='#0078f8',n='#181868',e='#f0e0b0')
K=list(PAL); C=np.array([[int(v[i:i+2],16) for i in (1,3,5)] for v in PAL.values()])
EX=[((250,216,178),'s'),((240,170,130),'s'),((225,140,100),'S'),((240,120,90),'r'),((215,70,40),'r'),((230,220,200),'w'),((200,185,160),'e'),((90,130,50),'g'),((70,110,35),'g'),((40,70,20),'G'),((110,70,35),'b'),((60,35,15),'b'),((24,16,10),'k'),((150,100,60),'B'),((225,110,30),'o'),((20,30,60),'n'),((170,170,172),'l'),((120,120,125),'d')]
C2=np.concatenate([C,np.array([c for c,_ in EX])]); L=np.array(list(range(len(K)))+[K.index(k) for _,k in EX])
def picc(im,w,h):
    a=np.asarray(im).astype(int); q=a[...,:3]; z=((q[:,:,None]-C2[None,None])**2*np.array([1,1.25,.8])).sum(-1).argmin(-1); z=L[z]; s=im.width/w; o=np.zeros((h,w,4),'uint8'); m=a[...,3]>127
    for Y in range(h):
        for X in range(w):
            sl=slice(int(Y*s),max(int(Y*s)+1,int((Y+1)*s))),slice(int(X*s),max(int(X*s)+1,int((X+1)*s))); mm=m[sl]
            if mm.size==0 or mm.mean()<.45: continue
            n=np.bincount(z[sl][mm],minlength=len(K)).astype(float); n[0]*=1.25; n[1]*=1.1; o[Y,X]=(*C[int(n.argmax())],255)
    p=np.pad(o,((1,1),(1,1),(0,0))); pieno=p[...,3]>0; bordo=nd.binary_dilation(pieno)&~pieno; p[bordo]=(0,0,0,255); return Image.fromarray(p)

im=Image.open('scala.png').convert('RGBA'); A=np.asarray(im).copy(); al=A[...,3]; A[...,3]=np.where(al>235,255,np.where(al<20,0,al)); im=Image.fromarray(A); A=A.astype(int); lab,n=nd.label(nd.binary_dilation(A[...,3]>90,iterations=5)); S=[(s,(lab[s]==i+1).sum()) for i,s in enumerate(nd.find_objects(lab))]; S=[s for s,a in S if a>3000]; S.sort(key=lambda s:(s[0].start//400,s[1].start)); print([(s[1].start,s[0].start,s[1].stop,s[0].stop) for s in S])
def cr(s):
    a=np.asarray(im)[s]; ys,xs=np.where(a[...,3]>90); return im.crop((s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1))
fogli={}; px={}; posts=[cr(s) for s in S[:3]]; mid=cr(S[3]); belt=cr(S[4]); q=104/posts[0].height; print([p.size for p in posts],mid.size,belt.size,q)
for i,p in enumerate(posts):
    p=p.crop((14,0,p.width,p.height)); w=round(p.width*q); w+=w%2; g=p.resize((w,104),3); fogli['cosa29/scala%d'%i]=g; o=picc(p,w//2-2,50); px['cosa29/scala%d'%i]=o
# un pezzo di mezzo: da giglio a giglio
mw=mid.width; u=mw/942.; x0=int((451-130)*u); x1=int((751-130)*u); m=mid.crop((x0,0,x1,mid.height)); h=round(mid.height*q); h+=h%2; fogli['cosa29/scalam']=m.resize((128,h),3); o=picc(m,64,h//2-2); px['cosa29/scalam']=o.crop((1,0,65,o.height))
b=belt.crop((60,0,60+int(128/q)+80,belt.height)); hb=round(belt.height*q); hb+=hb%2; bb=b.resize((round(b.width*q),hb),3); z=np.asarray(bb).astype(float); ov=bb.width-128; r=z[:,:128].copy(); 
for x in range(ov): t=x/ov; r[:,x]=z[:,x]*t+z[:,128+x]*(1-t)
bb=Image.fromarray(r.astype('uint8')); fogli['cosa29/scalan']=bb; o=picc(bb,64,hb//2); px['cosa29/scalan']=o.crop((1,1,65,1+hb//2)); print({k:v.size for k,v in fogli.items()},{k:v.size for k,v in px.items()})
def imp(D,f,**o):
    x=0; J={}; hh=max(i.height for i in D.values()); S=Image.new('RGBA',(sum(i.width+2 for i in D.values()),hh))
    for n,i in D.items(): S.paste(i,(x,0)); J[n]=[x,0,i.width,i.height]; x+=i.width+2
    S.save(f,**o); return J,S
J,S=imp(fogli,'m29b.webp',quality=92,method=6,alpha_quality=95); json.dump(J,open('m29b.json','w')); J2,S2=imp(px,'m29b_px.png',optimize=True); json.dump(J2,open('m29b_px.json','w'))
V=Image.new('RGB',(1300,560),(90,120,150)); V.paste(S,(0,0),S); q=S2.resize((S2.width*3,S2.height*3),0); V.paste(q.crop((0,0,1300,280)),(0,170),q.crop((0,0,1300,280))); V.save('v.png')
