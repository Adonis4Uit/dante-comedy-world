# Ridisegna gli occhi da capo, uno per uno: si svuota l'occhio e ci si mette una pupilla sola, staccata dal bordo, con una fetta pulita.
# uso: python3 occhi3.py ENTRATA.png USCITA.png colonne righe    env: NO="c,r#n c,r" (non sono occhi)  SU="c,r:-1" (verso della fetta)  TIENI="c,r" (si lascia com'è)
import sys, os, math, json, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
from scipy.spatial import ConvexHull
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from occhi import trova
g=os.environ.get; E,U,co,ri=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); im=Image.open(E).convert('RGBA'); A0=np.asarray(im); A=A0.astype(int); H,W=A.shape[:2]; cw,ch=W/co,H/ri; k=min(cw,ch)/512; SP=5*k
al=A[...,3]>128; mx=A[...,:3].max(2); mn=A[...,:3].min(2); B=(mn>180)&(mx-mn<58)&al; D=(mx<88)&al; COL=(mx-mn>58)&(mx>105)&al; dt=nd.distance_transform_edt(D); LB,nb=nd.label(B); SB=nd.find_objects(LB); AB=np.bincount(LB.ravel())
no=set(g('NO','').split()); tieni=set(g('TIENI','').split()); su={x.split(':')[0]:int(x.split(':')[1]) for x in g('SU','').split()}
S,_,_,_=trova(A0,co,ri,10); S.sort(key=lambda o:(o['r'],o['c'],o['x'])); cont={}; seme=[]
for o in S:
    t=f"{o['c']},{o['r']}"; i=cont.get(t,0); cont[t]=i+1; o['i']=i
    if t not in no and f'{t}#{i}' not in no: seme.append(o)
# l'occhio dietro, più piccolo: si cerca solo di fianco a uno già trovato
P,_,_,_=trova(A0,co,ri,4.2)
for o in P:
    if any(abs(o['x']-u['x'])<u['a']*.9 and abs(o['y']-u['y'])<u['b']*.9 for u in S): continue
    v=[u for u in seme if u['c']==o['c'] and u['r']==o['r'] and u['a']*1.1<abs(o['x']-u['x'])<u['a']*4.6 and abs(o['y']-u['y'])<u['b']*.8 and .3*u['b']<o['b']<1.35*u['b'] and o['a']<1.3*u['a']]
    if v and f"{o['c']},{o['r']}#9" not in no: o['i']=9; seme.append(o)
def zona(o):
    cx,cy,a,b=o['x'],o['y'],o['a'],o['b']; X0,X1,Y0,Y1=int(max(0,cx-a*3.4)),int(min(W,cx+a*3.4)),int(max(0,cy-b*2.2)),int(min(H,cy+b*2.2)); yy,xx=np.mgrid[Y0:Y1,X0:X1]; d=((xx-cx)/a)**2+((yy-cy)/b)**2; lb=LB[Y0:Y1,X0:X1]; w=np.zeros(lb.shape,bool)
    for j in np.unique(lb[(d<1.75)&(lb>0)]):
        sb=SB[j-1]; bw,bh=sb[1].stop-sb[1].start,sb[0].stop-sb[0].start; mx_,my_=(sb[1].start+sb[1].stop)/2,(sb[0].start+sb[0].stop)/2
        if AB[j]<5*k*k or bw>max(5.2*a,105*k) or bh>max(3.6*b,135*k) or AB[j]>max(5.5*math.pi*a*b,5200*k*k) or sb[0].start>cy+b*.5 or sb[0].stop>cy+max(b*1.8,60*k): continue
        vic=min(seme,key=lambda u:((mx_-u['x'])/u['a'])**2+((my_-u['y'])/u['b'])**2*.6)
        if vic is not o: continue
        w|=lb==j
    # la pupilla senza il suo bordo nero
    rr=min(dt[Y0:Y1,X0:X1][d<1].max() if (d<1).any() else 4*k,12*k); rr=max(3.2*k,rr*.62); core=(dt[Y0:Y1,X0:X1]>rr)&(d<1.5); pd=nd.distance_transform_edt(~core)<max(1,rr-SP*.9) if core.any() else d<.6
    q=w|(pd&(d<1.9)); ys,xs=np.where(q); p=np.c_[xs,ys]; h=ConvexHull(p); M=Image.new('L',(X1-X0,Y1-Y0),0); ImageDraw.Draw(M).polygon([tuple(map(float,p[i])) for i in h.vertices],fill=255); M=np.asarray(M)>0
    ys,xs=np.where(M); c=np.cov(np.c_[xs,ys].T); ev,V=np.linalg.eigh(c); mu=np.array([xs.mean(),ys.mean()]); z=np.einsum('ij,jk->ik',np.c_[(xx-X0).ravel(),(yy-Y0).ravel()]-mu,V)/(2*np.sqrt(np.maximum(ev,1e-6))); el=((z**2).sum(1)<1.07**2).reshape(M.shape); tonda=(M&~el).sum()/M.sum()<.055
    if tonda: M=nd.binary_dilation(M,iterations=max(1,int(1.2*k)))&el
    c=COL[Y0:Y1,X0:X1]&M; lc,nc=nd.label(c); ac=np.bincount(lc.ravel()); ac[0]=0; big=ac[lc]>max(12*k*k,.05*M.sum())
    if big.any(): M&=~(nd.distance_transform_edt(~big)<SP*.95)
    lm,nm=nd.label(M)
    if not nm: return False
    M=lm==(1+np.argmax(nd.sum(M,lm,range(1,nm+1)))); ys,xs=np.where(M); o.update(ox=X0,oy=Y0,M=M,cx=X0+(xs.min()+xs.max())/2,cy=Y0+(ys.min()+ys.max())/2,hw=(xs.max()-xs.min()+1)/2,hh=(ys.max()-ys.min()+1)/2,w=w); return True
def rifai(o,d):
    S=4; M=o['M']; p=int(SP)+4; h,w=M.shape; Q=Image.fromarray((np.pad(M,p)*255).astype(np.uint8)).resize(((w+2*p)*S,(h+2*p)*S),Image.BICUBIC).filter(ImageFilter.GaussianBlur(S*max(1.2,2.4*k))); q=np.asarray(Q)>127; x0,y0=o['ox']-p,o['oy']-p
    bordo=nd.distance_transform_edt(~q)<SP*S*.9; dentro=nd.distance_transform_edt(q); hw,hh=o['hw'],o['hh']; sx=max(-.22,min(.22,(o['x']-o['cx'])/hw*.6)); sy=max(-.08,min(.14,(o['y']-o['cy'])/hh*.6)); pa,pb=max(hw*.62,3*k),hh*.68; px,py=(o['cx']+sx*hw-x0)*S,(o['cy']+sy*hh-y0)*S; yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]]
    u,v=(xx-px)/(pa*S),(yy-py)/(pb*S); pup=(u*u+v*v<1)&(dentro>max(1.5*k,hw*.11)*S); an=np.degrees(np.arctan2(-(v-.1),(u+d*.12)*d)); fetta=(an>10)&(an<64)
    T=np.zeros((*q.shape,4),np.uint8); T[bordo]=(10,8,10,255); T[q]=(253,252,250,255); T[pup&q]=(10,8,10,255); T[pup&q&fetta]=(253,252,250,255); R=Image.fromarray(T); a2=np.asarray(R)[...,3:]/255.; pm=np.dstack([np.asarray(R)[...,:3]*a2,np.asarray(R)[...,3]]).astype(np.uint8); R=np.asarray(Image.fromarray(pm).resize((w+2*p,h+2*p),Image.BOX)).astype(float); af=R[...,3:]/255; rgb=np.where(af>0,R[...,:3]/np.maximum(af,1e-3),0)
    Z=np.asarray(im.crop((x0,y0,x0+w+2*p,y0+h+2*p))).astype(float); zx,zn=Z[...,:3].max(2),Z[...,:3].min(2); cop=nd.distance_transform_edt(~np.pad(M,p)); af=np.where(((zx-zn>58)&(zx>105)&(cop>SP*.6))[...,None],0,af); N=Image.fromarray(np.dstack([rgb,af[...,0]*255]).clip(0,255).astype(np.uint8)); im.alpha_composite(N,(max(0,x0),max(0,y0)),(max(0,-x0),max(0,-y0)))
seme=[o for o in seme if f"{o['c']},{o['r']}" not in tieni]; buoni=[]
for o in seme:
    try:
        if zona(o): buoni.append(o)
    except Exception as e: print('salto',o['c'],o['r'],e)
def pulisci(o):
    M=o['M']; r=max(1,int(.34*o['hw'])); yy,xx=np.mgrid[-r:r+1,-r:r+1]; K=xx*xx+yy*yy<=r*r; N=np.pad(M,r+1); N=nd.binary_closing(N,K); N=nd.binary_opening(N,K); N=N[r+1:-r-1,r+1:-r-1]
    if N.sum()>.7*M.sum(): o['M']=N
def intero(o):
    F=np.zeros((H,W),bool); h,w=o['M'].shape; F[o['oy']:o['oy']+h,o['ox']:o['ox']+w]=o['M']; return F
fuso=True
while fuso:
    fuso=False
    for i,a in enumerate(buoni):
        for b in buoni[i+1:]:
            if (a['c'],a['r'])!=(b['c'],b['r']) or abs(a['cx']-b['cx'])>a['hw']+b['hw'] or abs(a['cy']-b['cy'])>a['hh']+b['hh']: continue
            Fa,Fb=intero(a),intero(b); ov=(Fa&Fb).sum()/min(Fa.sum(),Fb.sum()); stesso=abs(a['cx']-b['cx'])<.75*max(a['hw'],b['hw'])
            if ov>.22 or (stesso and abs(a['cy']-b['cy'])<1.5*max(a['hh'],b['hh'])):
                X0,Y0=min(a['ox'],b['ox']),min(a['oy'],b['oy']); X1=max(a['ox']+a['M'].shape[1],b['ox']+b['M'].shape[1]); Y1=max(a['oy']+a['M'].shape[0],b['oy']+b['M'].shape[0]); u=(Fa|Fb)[Y0:Y1,X0:X1]; ys,xs=np.where(u); q=np.c_[xs,ys]; hh=ConvexHull(q); I=Image.new('L',(X1-X0,Y1-Y0),0); ImageDraw.Draw(I).polygon([tuple(map(float,q[j])) for j in hh.vertices],fill=255); M=np.asarray(I)>0; ys,xs=np.where(M)
                wa,wb=a['a']*a['b'],b['a']*b['b']; a.update(ox=X0,oy=Y0,M=M,x=(a['x']*wa+b['x']*wb)/(wa+wb),y=(a['y']*wa+b['y']*wb)/(wa+wb),cx=X0+(xs.min()+xs.max())/2,cy=Y0+(ys.min()+ys.max())/2,hw=(xs.max()-xs.min()+1)/2,hh=(ys.max()-ys.min()+1)/2); buoni.remove(b); fuso=True; break
        if fuso: break
def dividi(o):
    # due occhi presi per uno solo: una forma larga con due spicchi di bianco affiancati
    M=o['M']; h,w=M.shape; b=B[o['oy']:o['oy']+h,o['ox']:o['ox']+w]&M; l,n=nd.label(b)
    if o['hw']/o['hh']<.8 or n<2: return [o]
    ar=nd.sum(b,l,range(1,n+1)); ix=[i for i in range(n) if ar[i]>.07*M.sum()]
    if len(ix)<2: return [o]
    bx=sorted([(np.where(l==i+1)[1].min(),np.where(l==i+1)[1].max(),i) for i in ix]); c=[(u[0]+u[1])/2 for u in bx]; j=int(np.argmax(np.diff(c)))
    if c[j+1]-c[j]<.62*o['hw']: return [o]
    xs=np.where(M.any(0))[0]; sin=bx[0][0]-xs.min()<.16*o['hw']; t=bx[j+1][0]-SP*.5 if sin else bx[j][1]+SP*.6; out=[]
    for m in (M&(np.arange(w)[None]<t-SP*.5),M&(np.arange(w)[None]>t+SP*.5)):
        if m.sum()<.14*M.sum(): return [o]
        ys,xs=np.where(m); q=np.c_[xs,ys]; H9=ConvexHull(q); I=Image.new('L',(w,h),0); ImageDraw.Draw(I).polygon([tuple(map(float,q[i])) for i in H9.vertices],fill=255); m=(np.asarray(I)>0)&M; ys,xs=np.where(m); dd=D[o['oy']:o['oy']+h,o['ox']:o['ox']+w]&m; py,px=np.where(dd) if dd.any() else (ys,xs)
        out.append(dict(o,M=m,x=o['ox']+px.mean(),y=o['oy']+py.mean(),cx=o['ox']+(xs.min()+xs.max())/2,cy=o['oy']+(ys.min()+ys.max())/2,hw=(xs.max()-xs.min()+1)/2,hh=(ys.max()-ys.min()+1)/2))
    return out
buoni=[u for o in buoni for u in dividi(o)]
for o in buoni: pulisci(o)
G={}; n=0
for o in buoni: G.setdefault((o['c'],o['r']),[]).append(o)
for (c,r),L in G.items():
    F=[]
    for o in L:
        for f in F:
            if any(abs(o['cx']-u['cx'])<4*max(o['hw'],u['hw']) and abs(o['cy']-u['cy'])<1.1*max(o['hh'],u['hh']) for u in f): f.append(o); break
        else: F.append([o])
    for f in F:
        s=sum(o['cx']-o['x'] for o in f); d=su.get(f'{c},{r}') or (1 if s>=-.6*k else -1)
        for o in sorted(f,key=lambda o:o['hw']): rifai(o,d); n+=1
im.save(U); json.dump([dict(x=o['cx'],y=o['cy'],a=o['hw'],b=o['hh'],c=o['c'],r=o['r'],i=o['i']) for o in buoni],open(U[:-4]+'.json','w')); print(os.path.basename(E),'occhi',n)
