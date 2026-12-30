# icone.py foglio url nome1,nome2,... [4x3] [160] : taglia un foglio di icone con trasparenza in ic/ic_<nome>.webp
import sys,os,subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as nd
os.makedirs('ic',exist_ok=True); f,u,names=sys.argv[1],sys.argv[2],sys.argv[3].split(','); cols,rows=(int(v) for v in (sys.argv[4] if len(sys.argv)>4 else '4x3').split('x')); S=int(sys.argv[5]) if len(sys.argv)>5 else 160
if u: subprocess.run(['curl','-sL','-o',f'ic/{f}.png',u],check=True)
im=Image.open(f'ic/{f}.png').convert('RGBA'); al=np.array(im)[...,3]; H,W=al.shape; m=al>40; lab,n=nd.label(nd.binary_dilation(m,iterations=6)); per={}
for i,s in enumerate(nd.find_objects(lab)):
    k=(lab[s]==i+1)&m[s]; ar=k.sum()
    if ar<200: continue
    ys,xs=np.nonzero(k); b=[s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1]; c=min(cols-1,int((b[0]+b[2])/2/W*cols)); r=min(rows-1,int((b[1]+b[3])/2/H*rows)); per.setdefault(r*cols+c,[]).append((ar,b))
for k,nm in enumerate(names):
    if not nm or k not in per: print('manca',nm); continue
    L=sorted(per[k],reverse=True); L=[q for q in L if q[0]>L[0][0]*.02]; b=[min(q[1][0] for q in L),min(q[1][1] for q in L),max(q[1][2] for q in L),max(q[1][3] for q in L)]; t=im.crop(b); z=S/max(t.size); t.resize((max(1,round(t.width*z)),max(1,round(t.height*z))),Image.LANCZOS).save(f'ic/ic_{nm}.webp',quality=86,method=6)
