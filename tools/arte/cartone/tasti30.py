# I 59 disegni dei tasti del cartone in celle da 160, come gli altri pacchetti. uso: python3 tasti30.py foglio_trasparente.png
import json, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
im=Image.open(sys.argv[1]).convert('RGBA'); A=np.asarray(im).copy(); al=A[...,3].astype(float); H,W=al.shape; cw,ch=W//8,H//8; B=al>60
for r in range(8):   # dove due vicini si toccano si taglia nel punto più sottile
    for c in range(1,8):
        x0,x1=c*cw-34,c*cw+34; e=al[r*ch:(r+1)*ch,x0:x1]+np.abs(np.arange(68)-34)*.4; C=e.copy()
        for y in range(1,ch): p=np.pad(C[y-1],3,constant_values=1e9); C[y]+=np.min([p[i:i+68] for i in range(7)],0)
        q=C[-1].argmin()
        for y in range(ch-1,-1,-1):
            if y<ch-1: s=max(0,q-3); q=s+C[y,s:q+4].argmin()
            B[r*ch+y,x0+q-1:x0+q+2]=False
l,n=nd.label(B); ob=nd.find_objects(l); ar=nd.sum(B,l,range(1,n+1)); cel={}
for i,o in enumerate(ob):
    if ar[i]>=120: cel.setdefault((int((o[0].start+o[0].stop)/2//ch),int((o[1].start+o[1].stop)/2//cw)),[]).append(i)
O=Image.new('RGBA',(1280,1280)); M=[]
for k in range(59):
    L=cel.get((k//8,k%8))
    if not L: M.append(0); print('manca',k); continue
    g=max(ar[i] for i in L); L=[i for i in L if ar[i]>g*.006]; m=nd.binary_dilation(np.isin(l,[i+1 for i in L]),iterations=1); ys,xs=np.where(m&(al>20)); c=A[ys.min():ys.max()+1,xs.min():xs.max()+1].copy(); c[...,3]=np.where(m[ys.min():ys.max()+1,xs.min():xs.max()+1],c[...,3],0); t=Image.fromarray(c); z=156/max(t.size); t=t.resize((max(1,round(t.width*z)),max(1,round(t.height*z))),Image.LANCZOS); x,y=(160-t.width)//2,(160-t.height)//2; O.paste(t,(k%8*160+x,k//8*160+y)); M.append([x,y,t.width,t.height])
O.save('d_cartone.webp',quality=74,method=6,alpha_quality=88); json.dump(M,open('mis_cartone.json','w')); V=Image.new('RGB',(1280,1280),(150,200,185)); V.paste(O,(0,0),O); V.resize((800,800)).save('/tmp/dc.jpg',quality=62)
