from corpi import *
from zone_t import testa,zona_testa,H,LU,k as KT
from teste30 import Z as ZT
import base64, math
ANG=json.load(open('ang.json')); R1={'dante':68,'bea':66,'virgilio':72}; PX=10.84; SC=8; OUTF={}; fogli={}
def ramba(c): return np.array(c,np.float32)
def grigio(o,w,AB):
    """la base grigia: rovescio della rampa del gioco coi colori di serie, così con quelli torna il disegno vero"""
    p=o[...,:3].astype(np.float32); out=p.copy(); m=np.zeros(o.shape[:2]+(4,),np.uint8); tot=w.sum(-1)
    for j in range(3):
        if AB[j] is None: continue
        A,B=[float(ramba(c)@LU) for c in AB[j]]; L=p@LU; kk=L/A; kb=min(.9,B/A); s=np.where(kk<kb,.5*np.power(np.clip(kk/kb,0,1),1/1.15),np.where(kk<=1,.5+.5*(kk-kb)/(1-kb),1+(L-A)/max(8,(255-A)*.72))); g=np.clip(s*127,0,255); q=w[...,j]>=np.maximum(.01,w.max(-1)-1e-6)
        out[q]=np.where((w[...,j]>.5)[...,None],g[...,None],g[...,None]*w[...,j:j+1]+p*0+g[...,None]*(1-w[...,j:j+1]))[q]
    return out
def due(o,w,j):
    """colore in luce e in ombra di una zona"""
    p=o[...,:3].astype(np.float32)[w[...,j]>.85]; 
    if len(p)<60: return None
    L=p@LU; h,e=np.histogram(L,bins=40); i=int(np.argmax(np.convolve(h*(e[:-1]+e[1:]),[1,1,1],'same'))); cen=(e[i]+e[i+1])/2; A=np.median(p[abs(L-cen)<cen*.08+2],0); q=p[(L>cen*.42)&(L<cen*.74)]; B=np.median(q,0) if len(q)>40 else A*.6
    return [A,B]
hexa=lambda c:'#%02x%02x%02x'%tuple(int(min(255,max(0,round(float(v))))) for v in c)
def scala(a,s):
    a=a.astype(np.float32); al=a[...,3:4]/255; pm=np.concatenate([a[...,:3]*al,a[...,3:4]],-1); W,Hh=max(1,round(a.shape[1]*s)),max(1,round(a.shape[0]*s)); r=cv2.resize(pm,(W,Hh),interpolation=cv2.INTER_AREA); z=np.maximum(r[...,3:4]/255,1e-3); r[...,:3]=np.clip(r[...,:3]/z,0,255); return np.clip(np.round(r),0,255).astype(np.uint8)
def scalaM(m,al,s):
    W,Hh=max(1,round(m.shape[1]*s)),max(1,round(m.shape[0]*s)); return np.clip(np.round(cv2.resize((m*255).astype(np.float32),(W,Hh),interpolation=cv2.INTER_AREA)),0,255).astype(np.uint8)
def impila(nome,pezzi,larg=1400):
    """mette i pezzi in un foglio (a scaffali)"""
    L=sorted(pezzi,key=lambda q:-q[1].shape[0]); x=y=hh=0; pos=[]; W=0
    for n,a,m in L:
        h,w=a.shape[:2]
        if x+w+2>larg: x=0; y+=hh+2; hh=0
        pos.append((n,x,y,w,h)); x+=w+2; hh=max(hh,h); W=max(W,x)
    Hh=y+hh; F=np.zeros((Hh,W,4),np.uint8); Mm=np.zeros((Hh,W,3),np.uint8); d={n:(a,m) for n,a,m in L}
    for n,x,y,w,h in pos:
        a,m=d[n]; F[y:y+h,x:x+w]=a
        if m is not None: Mm[y:y+h,x:x+w]=m
        OUTF[n]=[nome,x,y,w,h]
    fogli[nome]=(F,Mm if any(m is not None for _,_,m in L) else None)
def ritaglia(o,*al):
    C,q=nd.label(o[...,3]>10); idx=range(1,q+1); a9=nd.sum(o[...,3]>10,C,idx); m9=nd.maximum(o[...,3],C,idx); kp=np.ones(q+1,bool); kp[1:]=(np.array(a9)>45)&(np.array(m9)>110); o[~kp[C]]=0
    ys,xs=np.nonzero(o[...,3]>10); a,b,c,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1; return (c,a),o[a:b,c:d],[q[a:b,c:d] if q is not None else None for q in al]
RAME={}; POSE={}; CORPI={}; COL={}
def corpi_tutti():
    for w in ('dante','bea','virgilio'):
        L=[]; tutto=[[],[],[]]
        for ks,o,pal,(X,Y,z),f,i in celle(w):
            n=ks[0].split('/')[1]; bx,by,br=P['|'.join(ks)][:3]; H_,W_=o.shape[:2]; yy,xx=np.mgrid[0:H_,0:W_]; al=o[...,3]>100; fondo=np.nonzero(al)[0].max(); u=584/161; rx,ry=xx/u,yy/u
            ds=np.hypot(xx-bx,yy-by); p=o[...,:3].astype(int)
            # avanzi di faccia
            if w=='virgilio' and n=='guarda':
                via=(ds<br*1.34)&(xx>bx)&(yy>by-br*.3)&(yy<by+br*1.25); guanto=nd.binary_dilation(nd.binary_opening(p.min(-1)>205,iterations=4),iterations=12)&(yy<by+4); o[via&~guanto]=0; bordo=(abs(ds-br*1.34)<4.5)&(xx>bx+10)&(yy>by-br*.2)&(yy<by+br*1.3)&nd.binary_dilation(o[...,3]>200,iterations=7); o[bordo]=(14,10,10,255)
            if w=='virgilio' and n=='megafono':
                via=(ds<br*1.36)&(xx>bx)&(yy<by+br*1.02)&(p[...,0]>0)&~((xx>bx+br*1.13)&(yy>by-br*.1)); ro=nd.binary_dilation((p[...,1]>120)&(p[...,2]<110)&(p[...,0]>190),iterations=6)&(xx>bx+br*1.05); o[via&~ro]=0
            if n=='occhi' and w=='virgilio': o[(rx>86)&(ry<92)]=0
            # briciole staccate intorno alla palla
            C,q=nd.label(o[...,3]>60); ar=nd.sum(o[...,3]>60,C,range(1,q+1)); 
            for j in range(q):
                if ar[j]<160 and ds[C==j+1].min()<br*1.12: o[C==j+1]=0
            Zn=zone(w,o,pal,ks); al=o[...,3]>100; L_=p@LU
            if w=='dante':
                if n in('martello0',): Zn[...,2]*=ry>128
                if n=='martello1': Zn[...,2]*=rx<78
                if n=='zaino': Zn[...,2]*=ry>131
                if n=='aereo': Zn[...,2]*=ry<112
                if n.startswith('gallina'): Zn[ry<78]=0
            if w=='virgilio':
                th={'corsa0':121,'corsa1':126,'passo0':129,'passo1':131,'passo2':130,'passo3':131,'lanterna':128,'salto':112,'picnic':119,'plana':120,'svenuto':115,'vortice':124,'balla0':108,'balla1':108,'abbassa':110,'nuota0':100,'nuota2':100}.get(n,130); Zn[...,2]*=ry>th
                if n=='corsa1': Zn[...,2]*=(rx<108)|(ry>130)
                if n in('nuota0','nuota2'): Zn[...,2]*=rx<58; Zn[...,1]=0
                # una zona chiusa dall'inchiostro è tutta pelle o tutta stoffa
                pieno=(L_>100)&al; C,q=nd.label(pieno); idx=range(1,q+1); a0=nd.sum(Zn[...,0],C,idx); a1=nd.sum(Zn[...,1],C,idx); vince=np.zeros(q+1); vince[1:]=np.where(a0>a1*1.15,1,2); V=vince[C]; i0,i1=nd.distance_transform_edt(~pieno,return_distances=False,return_indices=True); V=V[i0,i1]; su=np.maximum(Zn[...,0],Zn[...,1]); Zn[...,0]=np.where(V==1,su,0); Zn[...,1]=np.where(V==2,su,0)
                if n in('picnic','clessidra','scudo','megafono','tira'): # le cose in mano non si tingono
                    fuori={'picnic':(rx>66)&(ry<122)&(ry>88),'clessidra':(rx>72)&(ry<105),'scudo':(rx>82),'megafono':(rx>82)&(ry<80),'tira':(rx>74)&(ry<100)&(rx>100)}[n]; Zn[...,1]*=~fuori; Zn[...,0]*=~(fuori&(n!='scudo'))
                if n in('corsa0','corsa1','passo0','passo1','passo2','passo3','fermo0','lancia','lanterna','miradiag0','mirasu0','salto','bandiera'):
                    lx={'fermo0':96,'passo0':100,'passo1':96,'passo2':103,'passo3':96,'corsa0':110,'corsa1':110,'lancia':112,'lanterna':98,'miradiag0':86,'mirasu0':0,'salto':106,'bandiera':108}[n]; ly={'mirasu0':76,'miradiag0':92,'bandiera':92}.get(n,128); Zn[(rx>lx)&(ry<ly)&(Zn[...,1]>0)]=0
            if w=='bea':
                M=p.max(-1); m=p.min(-1); nero=sal(M,13,27)*sal(M,112,92)*sal(M-m,36,24)*al; su=(yy>by+2.2*br) if n not in('striscia0','striscia1','abbassa','nuota0','nuota1','nuota2','nuota3','sfreccia') else np.zeros_like(al); st=(xx<bx-1.5*br)&(yy>by-.1*br) if n in('striscia0','striscia1','abbassa','nuota0','nuota1','nuota2','nuota3','sfreccia') else (xx<bx-1.9*br)&(yy>by+1.5*br)&(n in('vola0','vola1','corsa0','corsa1','corsa2','corsa3','salto'))
                if n=='gira': su=(yy>by+.9*br)&(rx>70)
                if n=='asta1': nero*=(rx<100)
                if n=='duello1': su=su&(rx<87)
                sti=su|st; Zn[...,1]=nero*~sti; Zn[...,2]=nero*sti
            for j in range(3): 
                q=Zn[...,j]>.85
                if q.sum()>200: tutto[j].append(o[...,:3][q][::7])
            L.append((ks,n,o,Zn,(X,Y,z),bx,by,br))
        AB=[]
        for j in range(3):
            if not tutto[j]: AB.append(None); continue
            pp=np.concatenate(tutto[j])[None]; AB.append(due(np.concatenate([pp,np.full((1,pp.shape[1],1),255,np.uint8)],-1),np.ones((1,pp.shape[1],3),np.float32),0))
        if w=='bea': AB[1]=AB[2]=[np.array([44,42,44]),np.array([22,20,22])]
        COL[w]=[None if q is None else [hexa(q[0]),hexa(q[1])] for q in AB]; print(w,COL[w]); pezzi=[]; s=SC/PX
        for ks,n,o,Zn,(X,Y,z),bx,by,br in L:
            b=o.copy(); b[...,:3]=np.clip(grigio(o,Zn,AB),0,255); (cx0,cy0),b1,(z1,)=ritaglia(b,Zn); name=ks[0]; pezzi.append((name,scala(b1,s),scalaM(z1,None,s)))
            # mani davanti alla testa
            p=o[...,:3].astype(int); guanti=nd.binary_opening((p.min(-1)>185)&(o[...,3]>200),iterations=3); C,q=nd.label(nd.binary_dilation(guanti,iterations=3)); yy,xx=np.mgrid[0:o.shape[0],0:o.shape[1]]; ds=np.hypot(xx-bx,yy-by); dav=np.zeros(ds.shape,bool)
            for j in range(1,q+1):
                c=C==j
                if (c&(ds<br*.93)).sum()>260: dav|=nd.binary_dilation(c,iterations=9)&(o[...,3]>60)
            if n.startswith('gallina'): dav|=(yy/u<80)&(o[...,3]>20)
            if dav.any():
                d=b.copy(); d[~dav]=0; d1=d[cy0:cy0+b1.shape[0],cx0:cx0+b1.shape[1]]; pezzi.append((name+'#',scala(d1,s),scalaM(z1*dav[cy0:cy0+b1.shape[0],cx0:cx0+b1.shape[1],None],None,s)))
            for kk in ks:
                nn=kk.split('/')[1]; m5,m6=ANG['marg'][kk]; ox=((cx0-X)/PX-m5/5)*4; oy=((cy0-Y)/PX-m6/5)*4; a=ANG['ang'].get(kk,0); r1=R1[w]; hx,hy=bx,by
                # il mento resta dov'era: la testa nuova è un po' più grande della palla
                th=math.radians(a); dd=(br if w!='virgilio' else 76)-r1; hx+=-math.sin(th)*dd; hy+=math.cos(th)*dd
                POSE[kk]=[round(((hx-X)/PX-m5/5)*4,1),round(((hy-Y)/PX-m6/5)*4,1),a,0,1]; CORPI[kk]=[round(ox,1),round(oy,1)]
        impila(w,pezzi)
        for ks,n,*_ in L:
            for kk in ks[1:]:
                OUTF[kk]=OUTF[ks[0]]
                if ks[0]+'#' in OUTF: OUTF[kk+'#']=OUTF[ks[0]+'#']
TE={}; COLT={}
def teste_tutte():
    pezzi=[]
    for n,d in H.items():
        o,(x0,y0)=testa(n); w,rf=zona_testa(n,o,x0,y0); AB=[due(o,w,j) for j in range(3)]
        b=o.copy(); b[...,:3]=np.clip(grigio(o,w,AB),0,255); COLT[n]=[None if q is None else [hexa(q[0]),hexa(q[1])] for q in AB]; (cx0,cy0),b1,(z1,)=ritaglia(b,w); r1=d['r']*KT; s=64/r1; pezzi.append((n,scala(b1,s),scalaM(z1,None,s)))
        cx,cy=d['cx']*KT,(d['jaw']-d['r'])*KT; U=lambda q:[round((q[0]*KT-cx)/r1,3),round((q[1]*KT-cy)/r1,3)]
        TE[n]=dict(p=d['p'],f=[[round((cx0+x0-cx)/r1,3),round((cy0+y0-cy)/r1,3),round(b1.shape[1]/r1,3),round(b1.shape[0]/r1,3)]]*3,o=[U(q) for q in d['o']],n=U(d['n']),b=U(d['b']),c=d['c'] or [[-1.0,-.34],[.97,-.62]],t=d['t'] or [-1.03,-1.03,1.03,1.03])
    for n in 'spettinato nudo ragazza ragazzo punk principessa nonna saggio cavaliere pulcinella dante bea virgilio'.split(): COLT[n][0]=['#f4b88e','#a8714f']
    # le teste vere dei tre eroi, quelle disegnate nelle pose: dove hanno occhi, naso e bocca (misurati a occhio su cinque pose)
    for n,o,nz,b in (('dante',[[.36,-.1],[.76,-.16]],[1.25,.08],[.55,.58]),('bea',[[.2,.14],[.68,.09]],[.78,.3],[.36,.6]),('virgilio',[[.47,-.12],[.86,-.14]],[1.3,.18],[.66,.5])): TE[n+'_']=dict(TE[n],o=o,n=nz,b=b)
    impila('teste',pezzi)
COSE=json.load(open('cose_v.json')); CO={}
def cose_tutte():
    NO=[['c_'+h for h in 'cowboy cilindro corona mago pirata elica cuffie astronauta cuoco cresta fiocco paglia'.split()],['c_'+h for h in 'natale guardia cono alloro corna basco turbante elmo coniglio secchio aureola pentola'.split()],['v_'+h for h in 'sole tondi cuori visore maschera benda monocolo baffi barba naso bandana pipa'.split()]]; pezzi=[]
    for j,l in enumerate(NO):
        a=np.array(Image.open(f'ca{j}.png').convert('RGBA')); tr=a[...,3]<250; rg=a.copy().astype(np.float32); al=rg[...,3:4]/255; rg[...,:3]=rg[...,:3]*al+np.array([250,10,245])*(1-al); o,_=chiave(rg.astype(np.uint8))
        for i,n in enumerate(l):
            c=o[i//4*581:i//4*581+581,i%4*584:i%4*584+584].copy(); C,q=nd.label(c[...,3]>60); ar=nd.sum(c[...,3]>60,C,range(1,q+1)); kp=np.zeros(q+1,bool); kp[1:]=ar>300; c[~kp[C]]=0; (cx0,cy0),b1,_2=ritaglia(c); s=176/b1.shape[1]; b2=scala(b1,s); pezzi.append((n,b2,None)); q=dict(COSE[n]); q['r']=round(b1.shape[0]/b1.shape[1],4); CO[n]=q; q['box']=[cx0,cy0,b1.shape[1],b1.shape[0]]
    impila('cose',pezzi,1100)
if __name__=='__main__':
    corpi_tutti(); teste_tutte(); cose_tutte(); os.makedirs('out/p',exist_ok=True)
    for n,(F,M) in fogli.items():
        Image.fromarray(F).save(f'out/p/{n}.webp',quality=82,method=6); 
        if M is not None: Image.fromarray(M).save(f'out/p/{n}_m.webp',quality=70,method=6)
        print(n,F.shape,os.path.getsize(f'out/p/{n}.webp')//1024,os.path.getsize(f'out/p/{n}_m.webp')//1024 if M is not None else '')
    json.dump(dict(f=OUTF,corpi=CORPI,pose=POSE,raggio={w:round(R1[w]/PX*4,2) for w in R1},teste=TE,cose=CO,col=COL,colT=COLT,sc=SC/4),open('out/p/pezzi.json','w'),separators=(',',':'),default=lambda v:v.item()); print(len(OUTF),COLT)
