import sys; sys.path.insert(0,'/home/user/t34')
from pezzi30 import *
import os
A=json.load(open('/home/user/t34/ang.json'))['marg']; D=json.load(open('d25.json')); SM=json.load(open('sm.json')) if os.path.exists('sm.json') else {}
def carica(f): a=np.array(Image.open(f).convert('RGBA')).astype(np.float32); al=a[...,3:4]/255; a[...,:3]=a[...,:3]*al+np.array([250,10,245])*(1-al); return chiave(a.astype(np.uint8))[0]
def sc(a,s):
    a=a.astype(np.float32); al=a[...,3:4]/255; pm=np.concatenate([a[...,:3]*al,a[...,3:4]],-1); W,H=max(1,round(a.shape[1]*s)),max(1,round(a.shape[0]*s)); r=cv2.resize(pm,(W,H),interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); z=np.maximum(r[...,3:4]/255,1e-3); r[...,:3]=np.clip(r[...,:3]/z,0,255); return np.clip(np.round(r),0,255).astype(np.uint8)
def celle(fogli,G9):
    for f,g in fogli:
        o=carica(f); H,W=o.shape[:2]; k=W/2048
        for i,v in enumerate(G9[g]):
            x0,y0=int(i%4*512*k),int(i//4*512*k); c=o[y0:int((i//4+1)*512*k),x0:int((i%4+1)*512*k)].copy(); C,q=nd.label(c[...,3]>12); idx=range(1,q+1); ar=np.array(nd.sum(c[...,3]>12,C,idx)); mx=np.array(nd.maximum(c[...,3],C,idx)); kp=np.zeros(q+1,bool); kp[1:]=(ar>40)&(mx>110); c[~kp[C]]=0
            ys,xs=np.nonzero(c[...,3]>12); a,b,l,r=ys.min(),ys.max()+1,xs.min(),xs.max()+1; yield v,c[a:b,l:r],l+x0-v[1]*k,a+y0-v[2]*k,k
def impila(L,larg):
    L=sorted(L,key=lambda q:-q[1].shape[0]); x=y=hh=0; P=[]; W=0
    for n,a in L:
        h,w=a.shape[:2]
        if x+w+2>larg: x=0; y+=hh+2; hh=0
        P.append((n,x,y,w,h)); x+=w+2; hh=max(hh,h); W=max(W,x+x%2)
    F=np.zeros((y+hh+(y+hh)%2,W,4),np.uint8); d=dict(L)
    for n,x,y,w,h in P: F[y:y+h,x:x+w]=d[n]
    return F,{n:(x,y,w,h) for n,x,y,w,h in P}
if __name__=='__main__':
    os.makedirs('out',exist_ok=True); L=[]; M={}
    for v,c,dx,dy,k in celle([('n0.png','dante0'),('n1.png','dante1'),('n2d.png','dante2'),('n3.png','dante3')],G):
        px=v[5]*5*k; n=v[0][0]; h=sc(c,10/px); h=h[:h.shape[0]//2*2,:h.shape[1]//2*2]; L.append((n,h)); M[n]=(v[0],[A[q] for q in v[0]],dx/px*5,dy/px*5)
    F,P=impila(L,2000); Image.fromarray(F).save('out/c_senza.webp',quality=88,method=6); f5=sc(F,.5); Image.fromarray(f5).save('out/senza.webp',quality=90,method=6); J={}
    for n,(x,y,w,h) in P.items():
        ks,ms,dx,dy=M[n]
        for q,m in zip(ks,ms): J['senza/'+q.split('/')[1]]=[x/2,y/2,w/2,h/2,round(m[0]-dx),round(m[1]-dy),5]
    json.dump(J,open('out/c.json','w')); L=[]; M={}
    for v,c,dx,dy,k in celle([(f'p{i}.png',f'd25_{i}') for i in range(4)],D):
        px=v[5]*v[6]*k; n=v[0][0]; h=sc(c,8/px); h=h[:h.shape[0]//2*2,:h.shape[1]//2*2]; L.append((n,h)); M[n]=(dx/px*4,dy/px*4)
    F,P=impila(L,1900); Image.fromarray(F).save('out/s8.webp',quality=90,method=6); Image.fromarray(sc(F,.5)).save('out/s4.webp',quality=92,method=6); json.dump({n:[*P[n],*M[n]] for n in P},open('out/s.json','w'))
    for f in os.listdir('out'): print(f,os.path.getsize('out/'+f)//1024)
    # la posa col cappuccio a cui mancava il naso
    for v,c,dx,dy,k in celle([('h2c.png','dante2')],G):
        if v[0][0]=='dante/nuota3':
            px=v[5]*5*k; h=sc(c,10/px); h=h[:h.shape[0]//2*2,:h.shape[1]//2*2]; Image.fromarray(h).save('out/nuota3.webp',quality=92,method=6); m=A['dante/nuota3']; json.dump([h.shape[1],h.shape[0],round(m[0]-dx/px*5),round(m[1]-dy/px*5)],open('out/nuota3.json','w'))
