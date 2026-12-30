# 0.1.15: rifà il disegno piccolo (1x) partendo dal grande (2x), tenendo occhi, bocche e contorni.
from PIL import Image
import numpy as np, os, sys, glob
from collections import Counter
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/')
def lum(c): return .3*c[0]+.59*c[1]+.11*c[2]
def pelle(c): return c[3]>127 and c[0]>200 and 130<c[1]<215 and 90<c[2]<190 and c[0]-c[2]>50
def fai(hd):
    a=np.array(hd.convert('RGBA')); H,W=a.shape[:2]; h,w=H//2,W//2; o=np.zeros((h,w,4),np.uint8)
    nero=(a[...,3]>127)&(a[...,:3].astype(int).sum(2)<34); vuoto=a[...,3]<128
    bianco=(~vuoto)&(a[...,:3].min(2)>225)
    pel=np.zeros((H,W),bool)
    for y in range(H):
        for x in range(W): pel[y,x]=pelle(a[y,x].astype(int))
    nb=lambda y,x:[(2*y+j,2*x+i) for j in (0,1) for i in (0,1)]
    pieno=np.zeros((h,w),bool); n=np.zeros((h,w),int)
    for y in range(h):
        for x in range(w):
            B=nb(y,x); v=sum(vuoto[b] for b in B); n[y,x]=sum(nero[b] for b in B); pieno[y,x]=v<=1 or (v==2 and n[y,x]>=1)
    ext=np.zeros((h,w),bool)
    for y in range(h):
        for x in range(w):
            if pieno[y,x]: ext[y,x]=any(not(0<=y+j<h and 0<=x+i<w) or not pieno[y+j,x+i] for j,i in ((0,1),(1,0),(0,-1),(-1,0)))
    def col(y,x,forte=False):
        P=[tuple(a[b]) for b in nb(y,x) if not vuoto[b]]; Q=[p for p in P if sum(map(int,p[:3]))>=34]
        return Counter(Q or P).most_common(1)[0][0] if P else (0,0,0,255)
    ne=np.zeros((h,w),bool)
    for y in range(h):
        for x in range(w):
            if not pieno[y,x]: continue
            if ext[y,x]: ne[y,x]=n[y,x]>=1; continue
            ne[y,x]=n[y,x]>=3
    # righe interne da due punti: solo se non raddoppiano un nero vicino
    for y in range(h):
        for x in range(w):
            if pieno[y,x] and not ext[y,x] and not ne[y,x] and n[y,x]==2:
                B=nb(y,x); k=[nero[b] for b in B]; vert=k in ([1,0,1,0],[0,1,0,1]) or list(map(int,k)) in ([1,0,1,0],[0,1,0,1]); oriz=list(map(int,k)) in ([1,1,0,0],[0,0,1,1])
                g=lambda j,i:0<=y+j<h and 0<=x+i<w and ne[y+j,x+i]
                if vert and (g(0,1) or g(0,-1)): continue
                if oriz and (g(1,0) or g(-1,0)): continue
                if not vert and not oriz and sum(g(j,i) for j,i in ((0,1),(1,0),(0,-1),(-1,0)))>1: continue
                ne[y,x]=True
    for y in range(h):
        for x in range(w):
            if pieno[y,x]: o[y,x]=(0,0,0,255) if ne[y,x] else col(y,x)
    # occhi: macchie bianche piccole nella testa che toccano pelle e nero
    top=np.argmax((~vuoto).any(1)); alt=H-top; visti=np.zeros((H,W),bool)
    for y in range(top,min(H,top+int(alt*.62))):
        for x in range(W):
            if not bianco[y,x] or visti[y,x]: continue
            st=[(y,x)]; comp=[]; visti[y,x]=1
            while st:
                p=st.pop(); comp.append(p)
                for d in ((0,1),(1,0),(0,-1),(-1,0)):
                    q=(p[0]+d[0],p[1]+d[1])
                    if 0<=q[0]<H and 0<=q[1]<W and bianco[q] and not visti[q]: visti[q]=1; st.append(q)
            if len(comp)>14: continue
            Y=[p[0] for p in comp]; X=[p[1] for p in comp]; y0,y1,x0,x1=min(Y),max(Y),min(X),max(X)
            zona=(slice(max(0,y0-2),y1+3),slice(max(0,x0-3),x1+4)); 
            if pel[zona].sum()<5 or nero[zona].sum()<2: continue
            # pupilla: il nero più vicino a destra o a sinistra della macchia, alla stessa altezza
            dx=nero[y0:y1+1,x1+1:x1+3].sum(); sx=nero[y0:y1+1,max(0,x0-2):x0].sum(); lato=1 if dx>=sx else -1
            if dx+sx==0: continue
            cy=(y0+y1)//2//2; cx=(x0+x1)//2//2; righe=[y0//2,y1//2] if y1-y0>=2 else [cy]
            for r in sorted(set(righe)):
                if 0<=r<h and 0<=cx<w and 0<=cx+lato<w: o[r,cx]=(252,252,252,255); o[r,cx+lato]=(0,0,0,255)
    return Image.fromarray(o)
if __name__=='__main__':
    # Uso: python3 tools/otto.py [cartelle]. Rifà assets/<cartella>/*.png dai disegni doppi di assets/hd/<cartella>.
    n=0
    for D in sys.argv[1:] or 'dante bea virgilio gemma nemici comparse celebri boss ospiti'.split():
        for p in sorted(glob.glob(A+'hd/'+D+'/*.png')):
            q=p.replace('hd/',''); hd=Image.open(p).convert('RGBA')
            if not os.path.exists(q): continue
            v=Image.open(q)
            if (v.width*2,v.height*2)!=hd.size: print('misura diversa',q); continue
            fai(hd).save(q); n+=1
    print(n,'disegni piccoli rifatti')
