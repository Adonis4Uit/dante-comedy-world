# pr18_taglia.py: i ritratti a 16 bit (pr_virg 4x3, pr_dan 3x2) ridotti a 64x64 coi colori di sempre. Scrive pr_<nome>.png
import os, numpy as np
from PIL import Image
B=os.path.expanduser('~/s25/'); T=dict(nero=(0,0,0),blu=(24,24,104),pelle=(248,184,136),rosso=(216,40,0),bianco=(252,252,252),foglia=(0,168,0),grigio=(160,160,168),oro=(248,216,56),cielo=(164,228,252),arancio=(228,132,24),rosa=(248,120,200)); K=list(T); P=np.array([T[k] for k in K])
O=[]
def fai(f,c,r,nomi,m0,q0):
    a=np.array(Image.open(B+'out/'+f+'.png').convert('RGB')).astype(int); d=((a[:,:,None]-P[None,None])**2*np.array([1,1.3,.8])).sum(-1); z=d.argmin(-1); W,H=a.shape[1]/c,a.shape[0]/r
    for i,n in enumerate(nomi):
        if not n: continue
        x0=(i%c)*W+W*(m0+(12/512 if n=='virgilio5' else 0)); y0=(i//c)*H+H*(2*m0); s=W*q0/64; o=np.zeros((64,64,3),'uint8')
        for Y in range(64):
            for X in range(64):
                q=z[max(0,int(round(y0+Y*s))):int(round(y0+(Y+1)*s)),max(0,int(round(x0+X*s))):int(round(x0+(X+1)*s))]
                if q.size==0: o[Y,X]=T['blu']; continue
                n9=np.bincount(q.ravel(),minlength=len(K)).astype(float); n9[0]*=1.15; o[Y,X]=P[int(n9.argmax())]
        im=Image.fromarray(o).convert('RGBA'); im.save(B+f'pr_{n}.png',optimize=True); O.append(im)
fai('pr_virg',4,3,['virgilio%d'%i for i in range(12)],16/512,480/512); fai('pr_dan',3,2,['dante2','dante3','dante5','dante10',None,'dante7'],0,1)
V=Image.new('RGB',(6*192,3*192))
for i,im in enumerate(O): V.paste(im.resize((192,192),0),((i%6)*192,(i//6)*192))
V.save(B+'v.png')
