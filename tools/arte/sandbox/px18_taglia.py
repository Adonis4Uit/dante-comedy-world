# px18_taglia.py: le pose a 16 bit (px_d, px_v, px_b) ridotte ai pixel veri del gioco. Per ogni pixel vince il colore più presente, con un occhio di riguardo al contorno nero. Scrive px18.png + px18.json (nome, ancora logica)
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); N=['mirasu0','mirasu1','miradiag0','miradiag1','miragiu','guardasu']; H={'d':('dante',62),'v':('virgilio',62),'b':('bea',73),'g':('gemma',64)}
T=dict(nero=(0,0,0),rosso=(216,40,0),foglia=(0,168,0),pelle=(248,184,136),bianco=(252,252,252),cuoio=(124,64,0),grigio=(160,160,168),oro=(248,216,56),pece=(60,60,80),arancio=(228,132,24)); USA=dict(d=['nero','rosso','foglia','pelle','bianco','cuoio'],v=['nero','foglia','pelle','bianco','cuoio','grigio','oro'],b=['nero','pelle','bianco','oro','pece'],g=['nero','foglia','pelle','bianco','cuoio','arancio'])
O=[]
for k,(w,alt) in H.items():
    a=np.array(Image.open(B+f'out/px_{k}.png').convert('RGB')).astype(int); P=[T[n] for n in USA[k]]; vera=np.array(P); mis=vera.copy()
    d=((a[:,:,None]-mis[None,None])**2*np.array([1,1.3,.8])).sum(-1); z=d.argmin(-1); bi=USA[k].index('bianco'); ne=0; chiaro=a.min(-1)>214
    lab,_=nd.label(chiaro); est=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}; fuori=np.isin(lab,list(est)); 
    if k=='b': # il buco dell'aureola: bianco chiuso solo tra nero e oro
        oro=USA[k].index('oro')
        for i,s in enumerate(nd.find_objects(lab)):
            if i+1 in est: continue
            m=lab[s]==i+1
            if m.sum()<60: continue
            s2=tuple(slice(max(0,q.start-26),q.stop+26) for q in s); m2=lab[s2]==i+1; an=nd.binary_dilation(m2,iterations=24)&~nd.binary_dilation(m2,iterations=3)&~fuori[s2]; q=z[s2][an]; q=q[q!=0]
            if len(q) and (q==oro).mean()>.86: fuori|=lab==i+1
    pieno=nd.binary_opening(~fuori,iterations=1); L2,_=nd.label(nd.binary_dilation(pieno,iterations=4)); ch,cw=a.shape[0]/2,a.shape[1]/3; per={}
    for i,s in enumerate(nd.find_objects(L2)):
        mm=(L2[s]==i+1)&pieno[s]
        if mm.sum()<900: continue
        ys,xs=np.nonzero(mm); b=[s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1]; per.setdefault(int(min(1,(b[1]+b[3])/2/ch))*3+int(min(2,(b[0]+b[2])/2/cw)),[]).append((i+1,b))
    bx={i:[min(t[1][0] for t in K),min(t[1][1] for t in K),max(t[1][2] for t in K),max(t[1][3] for t in K)] for i,K in per.items()}; s=alt/(bx[5][3]-bx[5][1])
    for i in range(6):
        x0,y0,x1,y1=bx[i]; W=int(np.ceil((x1-x0)*s/2)*2); Q=int(np.ceil((y1-y0)*s/2)*2); px=(W/s-(x1-x0))/2; o=np.zeros((Q,W,4),'uint8'); dentro=np.isin(L2,[t[0] for t in per[i]])&pieno
        for Y in range(Q):
            for X in range(W):
                xa=x0-px+X/s; ya=y1-(Q-Y)/s; r=slice(max(0,int(round(ya))),int(round(ya+1/s))),slice(max(0,int(round(xa))),int(round(xa+1/s))); m=dentro[r]
                if m.size==0 or m.mean()<.42: continue
                n=np.bincount(z[r][m],minlength=len(P)).astype(float); n[0]*=1.18; o[Y,X]=(*P[int(n.argmax())],255)
        al=o[...,3]>0; h=Q; f=al[int(h*(.62 if i<2 or i==5 else .55)):int(h*.8)] if i!=4 else al; ax=float(np.nonzero(f)[1].mean())/2; O.append((f'{w}/{N[i]}',Image.fromarray(o),round(ax)))
x=y=r=0; F=Image.new('RGBA',(512,1200)); J={}
for n,C,ax in O:
    if x+C.width>512: x=0; y+=r+2; r=0
    F.paste(C,(x,y)); J[n]=[x,y,C.width,C.height,ax]; x+=C.width+2; r=max(r,C.height)
F=F.crop((0,0,512,y+r)); F.save(B+'px18.png',optimize=True); json.dump(J,open(B+'px18.json','w')); V=Image.new('RGB',F.size,(60,90,140)); V.paste(F,(0,0),F); V.resize((F.width*3,F.height*3),0).save(B+'v.png'); print(F.size,{k:(v[2]//2,v[3]//2,v[4]) for k,v in J.items()})
