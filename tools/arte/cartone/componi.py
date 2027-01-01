# Monta i fogli finali: parte dal foglio rigenerato e mette, casella per casella, il disegno rifatto meglio in un altro foglio.
# uso: python3 componi.py   (legge r/, scrive f/)   SOST: 'foglio:i,j': 'sorgente:i,j[:scala]'
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
S='''n1:0,2=rc:0,0 n1:1,2=rc:1,0 n1:2,2=rc:0,1 n1:3,2=rc:1,1 n1:0,3=ry:0,0 n1:1,3=ry:1,0 n1:2,3=ry:0,1
n2:2,0=rz:0,0 n2:3,3=rz:1,0 n2:1,3=ra:0,0 n2:2,3=ra:1,0 n2:1,2=rd:1,1 n2:2,2=rd:2,1 n2:3,2=rh:0,0 n2:0,3=rh:1,0
n3:3,1=ra:0,1 n3:2,1=ra:1,1 n3:1,1=rw:0,2 n3:0,1=rw:2,1
n5:0,1=ri:0,0 n5:1,1=ri:1,0 n5:0,2=ri:2,0 n5:1,2=ri:0,1 n5:2,2=ri:1,1 n5:3,2=ri:2,1 n5:2,3=ra:2,0 n5:3,3=ra:3,0
n6:0,3=ra:2,1 n6:1,3=ra:3,1 n6:3,3=ra:0,2 n6:2,3=ra:1,2 n6:3,0=rb:0,3 n6:2,0=rb:1,3
n7:1,1=ra:2,2 n7:0,1=ra:3,2 n7:3,3=ra:0,3 n7:2,3=ra:1,3 n7:0,3=rm:0,0 n7:1,3=rz:1,2 n9:0,2=rz:2,0
g1:0,0=rg:0,0 g1:3,0=rg:1,0 g1:2,1=rg:2,0 g1:1,2=rg:0,1 g1:2,2=rl:0,2 g1:0,1=rl:1,2 g1:1,3=rm:0,2 g1:2,3=rm:1,2
g3:3,0=rd:0,0 g3:2,0=rd:1,0 g3:2,1=rb:0,1 g3:3,1=rb:1,1 g3:0,3=rl:1,1 g3:1,3=rl:2,1 g4:2,1=rb:2,1 g4:3,1=rb:3,1
g5:0,3=rd:2,0 g5:1,3=rd:0,1 g5:2,0=rl:0,0 g5:3,0=rl:1,0 g5:2,2=rz:2,1 g5:3,2=rz:0,2
g6:2,0=rn:1,0 g6:3,0=rn:0,0 g6:2,2=rn:0,1 g6:3,2=rn:1,1 g6:2,3=rh:0,2 g6:3,3=rh:1,2 g7:0,0=rh:1,1 g7:1,0=rh:2,1
g8:0,1=rh:2,0 g8:1,1=rh:0,1 g8:0,0=rm:1,1 g8:1,0=rm:2,1 g8:1,2=rb:2,3 g8:0,2=rb:3,3 g8:3,3=rl:2,2 g10:3,0=rd:0,2
k3:0,0=re:0,0 k3:1,0=re:1,0 k3:2,0=rz:1,1 k3:0,1=re:0,1 k3:2,1=ri:2,2 k3:0,2=re:2,1 k3:1,2=re:0,2 k5:2,0=re:1,2 k9:0,2=re:2,2
w3:0,0=rm:2,0 w3:1,0=rm:0,1 w3:3,1=ri:0,2 w3:0,2=ri:1,2 o2:2,2=rw:1,2 o6:1,1=rm:2,2
q2:0,1=rf:0,0 q2:0,2=rf:1,0 q2:2,2=rf:2,0 q2:1,3=rf:0,1 q3:3,1=rf:1,1 q3:1,3=rf:2,1 q3:2,3=rf:0,2 q3:3,3=rf:1,2
b1:1,0=hr:0,0 b1:1,2=hr:1,0:1:-46 d1:3,2=hr:2,0 d3:0,0=hr:3,0 d3:1,2=hr:0,1 d1:0,2=hr:1,1 d1:1,0=hr:2,1 d1:0,0=hr:3,1 d2:3,1=hr:0,2 v2:3,1=hr:1,2 v2:1,0=hr:3,2
x1:0,0=rw:0,0 x1:0,1=rw:1,0 x1:0,2=rw:2,0 x1:1,1=rw:2,2 v3:1,2=rw:0,1 v3:3,2=rw:1,1'''
GR={'rc':(2,2),'rn':(2,2),'ry':(2,2),'g10':(4,2),'hr':(4,3)}
ALTI=('hr','rw')   # fogli da cui si prende la figura alta come quella che c'era
def gri(f): return GR.get(f) or ((3,3) if f[0]=='k' or f in ('rd','re','rf','rg','rh','ri','rl','rm','rz','rw') else (4,3) if f[0] in 'bdvxp' else (4,4))
C={}
def apri(f):
    if f in C: return C[f]
    im=Image.open(f"r/{BASE.get(f,f)}.png").convert('RGBA'); A=np.asarray(im).copy(); a=A[...,3]; c,r=gri(f); H,W=a.shape; l,n=nd.label(nd.binary_dilation(a>60,iterations=2)); ob=nd.find_objects(l); ar=nd.sum(a>60,l,range(1,n+1)); ce=[((o[1].start+o[1].stop)/2,(o[0].start+o[0].stop)/2) for o in ob]; ix=[i for i in range(n) if ar[i]>60]
    G={}
    for j in range(r):
        for i in range(c):
            L=[k for k in ix if int(ce[k][0]//(W/c))==i and int(ce[k][1]//(H/r))==j]
            if L: G[i,j]=[max(L,key=lambda k:ar[k])]
    pr={v[0] for v in G.values()}
    for k in ix:
        if k in pr: continue
        x,y=ce[k]; d=lambda g:max(ob[g][1].start-x,0,x-ob[g][1].stop)**2+max(ob[g][0].start-y,0,y-ob[g][0].stop)**2; t=min(G,key=lambda t:d(G[t][0])+(0 if t==(int(x//(W/c)),int(y//(H/r))) else 400)); G[t].append(k)
    C[f]=[A,l,ob,G,c,r]; return C[f]
BASE={'n1':'n1c','j1':'hg2'}
T=[t.split('=') for t in S.split()]; fin={}
def prendi(f,i,j):
    A,l,ob,G,c,r=apri(f); m=np.isin(l,[k+1 for k in G[i,j]]); ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; q=A[y0:y1,x0:x1].copy(); q[~m[y0:y1,x0:x1]]=0; return Image.fromarray(q),x0-i*A.shape[1]/c,y0-j*A.shape[0]/r,A.shape[1]/c
os.makedirs('f',exist_ok=True)
TUTTI='n1 n2 n3 n4 n5 n6 n7 n8 n9 g1 g2 g3 g4 g5 g6 g7 g8 g9 g10 k1 k2 k3 k4 k5 k6 k7 k8 k9 w3 o2 o5 o6 q1 q2 q3 q4 j1 b1 b2 b3 d1 d2 d3 v1 v2 v3 x1 pb pd pv'.split()
for f in (sys.argv[1:] or TUTTI):
    A,l,ob,G,c,r=apri(f); B=A.copy(); M=[t for t in T if t[0].split(':')[0]==f]
    for d,s in M:
        i,j=map(int,d.split(':')[1].split(','));  B[np.isin(l,[k+1 for k in G.get((i,j),[])])]=0
    V=Image.fromarray(B); cw,ch=V.width/c,V.height/r
    for d,s in M:
        i,j=map(int,d.split(':')[1].split(',')); p=s.split(':'); si,sj=map(int,p[1].split(',')); 
        if not os.path.exists(f'r/{p[0]}.png'): print('manca',p[0]); continue
        q,x,y,sw=prendi(p[0],si,sj); z=cw/sw*(float(p[2]) if len(p)>2 else 1); alto=p[0] in ALTI and (i,j) in G
        if alto: a2=apri(p[0]); m1=ob[G[i,j][0]][0]; m2=a2[2][a2[3][si,sj][0]][0]; z=(m1.stop-m1.start)/(m2.stop-m2.start)
        q=q.resize((max(1,round(q.width*z)),max(1,round(q.height*z))),Image.LANCZOS); px,py=x*z,y*z
        if alto: px,py=(cw-q.width)/2,m1.stop-j*ch-(m2.stop-m2.start)*z-(m2.start-(y+sj*apri(p[0])[0].shape[0]/apri(p[0])[5]))*z
        px=min(max(px,4),max(4,cw-q.width-4))+(float(p[3]) if len(p)>3 else 0); py=py if alto else min(max(py,4),max(4,ch-q.height-4)); V.alpha_composite(q,(round(i*cw+px),round(j*ch+py)))
    V.save(f'f/{f}.png')
for f in [] if sys.argv[1:] else 'i1 i2 i3 i4 w2 w5 w6 w7 o1 o3 o4 o7 o9 o10 luna'.split(): os.path.exists(f'o/{f}.png') and Image.open(f'o/{f}.png').save(f'f/{f}.png')
print(len(os.listdir('f')))
