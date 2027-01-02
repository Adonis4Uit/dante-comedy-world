from teste import *
from teste30 import Z,CAPP
from corpi import sal
LU=np.array([.3,.55,.15],np.float32)
def campione(n,o,pt,x0,y0):
    x,y=int(pt[0]*k-x0),int(pt[1]*k-y0); q=o[y-16:y+17,x-16:x+17].reshape(-1,4).astype(np.float32); q=q[q[:,3]>250][:,:3]; l=q@LU; return np.median(q[l>=np.percentile(l,55)],0)
def zona_testa(n,o,x0,y0):
    p=o[...,:3].astype(np.float32); al=o[...,3]>30; H_,W_=al.shape; sk,ha=Z[n]; d=H[n]; cp=lambda q: None if q is None else np.array(q,np.float32) if len(q)==3 else campione(n,o,q,x0,y0)
    rf=[cp(sk),cp(CAPP.get(n)),cp(ha)]; L=p@LU; D=[]; R=[]; K9=[]
    for c in rf:
        if c is None: D.append(np.full(L.shape,1e9)); R.append(np.full(L.shape,1e9)); K9.append(np.full(L.shape,9.)); continue
        kk=(p@c)/(c@c); r=np.linalg.norm(p-kk[...,None]*c,axis=-1); D.append(r+34*np.abs(np.log(np.clip(kk,.02,3)))); R.append(r/np.clip(kk,.45,1)); K9.append(kk)
    D=np.stack(D,-1); R=np.stack(R,-1); K9=np.stack(K9,-1); yy,xx=np.mgrid[0:H_,0:W_]; cx,cy=d['cx']*k-x0,(d['jaw']-d['r'])*k-y0; r1=d['r']*k
    if n=='medusa': fc=(np.hypot(xx-cx,yy-cy)<r1*1.04)&(yy>436*k-y0+(xx-(480*k-x0))*-.06)|(np.hypot(xx-(422*k-x0),yy-(522*k-y0))<24*k); D[...,0]=np.where(fc,0,1e8); D[...,2]=np.where(fc,1e8,0)
    best=D.argmin(-1)
    pieno=(L>70)&al; C,q=nd.label(pieno); idx=range(1,q+1); ar=nd.sum(pieno,C,idx)
    if n not in('gatto','medusa','pulcinella'):
        for j in (0,1,2):
            s=nd.sum(best==j,C,idx)/np.maximum(ar,1); via=np.zeros(q+1,bool); via[1:]=(s>.62)&(ar>150); best=np.where(via[C],j,best)
    w=np.zeros(p.shape,np.float32); lim={'fantasma':(70,45),'toro':(62,36),'cavaliere':(22,13),'medusa':(64,40)}.get(n,(42,25))
    for j in range(3): w[...,j]=np.where(best==j,sal(R[...,j],*lim)*(sal(K9[...,j],1.34,1.16) if n=='gatto' else sal(K9[...,j],1.95,1.6)),0)
    scuro=min(float(c@LU) for c in rf if c is not None)<75; w*=(sal(L,*((9,24) if scuro and n in('pinguino',) else (20,46)))*al)[...,None]
    cc=nd.maximum(pieno,C,idx); re=d['r']*k*.34
    for (ex,ey),f in [(d['o'][0],1.45),(d['o'][1],1.45)]+([] if n in('scheletro','saggio','nonna','bea','virgilio','dante','principessa','robot') else [(d['b'],.8)]):
        X,Y=ex*k-x0,ey*k-y0; e=np.hypot(xx-X,(yy-Y)/f)<re*(1 if f>1 else 1.35)
        ce=(p.min(-1)>135); C2,q2=nd.label(ce&al); 
        for i in np.unique(C2[e&ce]):
            if i and (C2==i).sum()<re*re*3.6*f: w[nd.binary_dilation(C2==i,iterations=3)]=0
    return w,rf
if __name__=='__main__':
    L=list(H); S=Image.new('RGB',(7*330,4*330),(120,190,120))
    for i,n in enumerate(L):
        o,(x0,y0)=testa(n); w,rf=zona_testa(n,o,x0,y0); q=np.where(o[...,3:4]>60,np.maximum((w*255).astype(np.uint8),40),[120,190,120]).astype(np.uint8); im=Image.fromarray(q); z=320/max(im.size); im=im.resize((int(im.width*z),int(im.height*z))); S.paste(im,(i%7*330+5,i//7*330+5)); print(n,[None if c is None else [int(v) for v in c] for c in rf])
    S.resize((1386,792)).save('teZ.jpg',quality=82)
