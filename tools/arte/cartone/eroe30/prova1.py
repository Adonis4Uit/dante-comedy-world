from pezzi30 import *
import math
S=[('cd0','dante0'),('cb0','bea0'),('cv0','virgilio0')]
R={}
for f,n in S+[('cd1','dante1'),('cd2','dante2'),('cd3','dante3'),('cb1','bea1'),('cb2','bea2'),('cb3','bea3'),('cv1','virgilio1'),('cv2','virgilio2')]:
    a=np.array(Image.open(f+'.png').convert('RGBA')); rg=a.copy(); rg[a[...,3]<8]=(255,0,255,255); o,p=chiave(rg,True); orig=np.array(Image.open(n+'.png').convert('RGB').resize((2336,1752) if 0 else (2336,1744)))
    for i,(ks,X,Y,w,h,z) in enumerate(G[n]):
        cx=i%4*584; cy=i//4*581; c=p[cy:cy+581,cx:cx+584]; ys,xs=np.nonzero(c)
        if len(xs)<500: print(f,i,ks,'NIENTE PALLA',len(xs)); continue
        (bx,by),br=cv2.minEnclosingCircle(np.stack([xs,ys],1).astype(np.int32)); ar=len(xs)/(math.pi*br*br)
        # confronto col disegno di partenza: dove sta, spostamento
        A=o[cy:cy+581,cx:cx+584,3]>120; O=orig[cy:cy+581,cx:cx+584].astype(int); Q=~((np.minimum(O[...,0],O[...,2])-O[...,1])>120)
        yy,xx=np.mgrid[0:581,0:584]; fuori=np.hypot(xx-bx,yy-by)>br*1.9
        best=None
        Af=(A&fuori).astype(np.float32); Qf=(Q&fuori).astype(np.float32)
        r=cv2.phaseCorrelate(Qf,Af); iou=(Af*Qf).sum()/max(1,np.maximum(Af,Qf).sum())
        R['|'.join(ks)]=[round(bx,1),round(by,1),round(br,1),round(ar,2),round(r[0][0],1),round(r[0][1],1),round(float(iou),2)]
json.dump(R,open('palle.json','w'))
for k,v in R.items(): print(k,v)
