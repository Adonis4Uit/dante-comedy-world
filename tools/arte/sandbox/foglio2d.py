# foglio2d.py : taglio generico (0.1.19). Da un foglio 2.5D trasparente e dal suo gemello a pixel su fondo bianco, ai fotogrammi delle tre grafiche.
# Ricetta: python3 foglio2d.py ricetta.json uscita   -> uscita.webp + uscita.json (2.5D) e uscita_px.png + uscita_px.json (16 bit)
# ricetta: [{foglio, px, c, r, celle: [[nome, misura]...]}] ; misura = "hNN" alta NN punti logici, "wNN" larga NN, "=" stessa scala della cella precedente, null = salta
import os, sys, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); PAL=dict(k='#000000',w='#fcfcfc',s='#f8b888',S='#c87048',r='#d82800',R='#881400',g='#00a800',G='#005800',y='#f8d838',o='#e48418',b='#7c4000',B='#c88040',d='#3c3c50',l='#a0a0a8',c='#a4e4fc',u='#0078f8',n='#181868',p='#f878c8',m='#a80070',v='#6840ac',t='#008078',e='#f0e0b0')
C=np.array([[int(h[i:i+2],16) for i in (1,3,5)] for h in PAL.values()])
def premul(im,sz):
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; t=np.array(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(sz,Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); return Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA')
def celle(m,c,r,minimo):
    lab,_=nd.label(nd.binary_dilation(m,iterations=5)); cw,ch=m.shape[1]/c,m.shape[0]/r; per={}
    for i,s in enumerate(nd.find_objects(lab)):
        mm=(lab[s]==i+1)&m[s]
        if mm.sum()<minimo: continue
        ys,xs=np.nonzero(mm); b=[s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1]; per.setdefault(int(min(r-1,(b[1]+b[3])/2/ch))*c+int(min(c-1,(b[0]+b[2])/2/cw)),[]).append((i+1,b))
    return lab,{i:([t[0] for t in K],[min(t[1][0] for t in K),min(t[1][1] for t in K),max(t[1][2] for t in K),max(t[1][3] for t in K)]) for i,K in per.items()}
def pixel(a,m,lab,ids,b,W,Q,cb={}):
    x0,y0,x1,y1=b; s=min(W/(x1-x0),Q/(y1-y0)); px=(W/s-(x1-x0))/2; o=np.zeros((Q,W,4),'uint8'); d=np.isin(lab,ids)&m
    for Y in range(Q):
        for X in range(W):
            xa=x0-px+X/s; ya=y1-(Q-Y)/s; r=slice(max(0,int(round(ya))),int(round(ya+1/s))),slice(max(0,int(round(xa))),int(round(xa+1/s))); mm=d[r]
            if mm.size==0 or mm.mean()<.42: continue
            n=np.bincount(a[r][mm],minlength=len(C)).astype(float); n[0]*=1.18; v=int(n.argmax()); o[Y,X]=(*C[cb.get(v,v)],255)
    return Image.fromarray(o)
R=json.load(open(sys.argv[1])); U=sys.argv[2]; A=[]; P=[]
for f in R:
    im=Image.open(B+'out/'+f['foglio']+'.png').convert('RGBA'); a=np.array(im); m=a[...,3]>50; lab,K=celle(m,f['c'],f['r'],f.get('min',400)); px=None
    if f.get('px') and os.path.exists(B+'out/'+f['px']+'.png'):
        q=Image.open(B+'out/'+f['px']+'.png').convert('RGBA'); q=np.array(q).astype(int); q[q[...,3]<110]=255; q=q[...,:3]; ch=q.min(-1)>f.get('bianco',222); l2,_=nd.label(ch); est=set(np.unique(np.concatenate([l2[0],l2[-1],l2[:,0],l2[:,-1]])))-{0}; fuori=np.isin(l2,list(est))
        for nome,(sx,sy) in (f.get('buchi') or {}).items(): # dove il bianco chiuso è un buco (specchi, aureole): punto dentro la cella, da 0 a 1
            i=[n for n,_ in f['celle']].index(nome); X=int((i%f['c']+sx)*q.shape[1]/f['c']); Y=int((i//f['c']+sy)*q.shape[0]/f['r']); fuori|=l2==l2[Y,X] if l2[Y,X] else False
        E9=f.get('EXTRA9',[]); C2=np.concatenate([C,np.array([c for c,_ in E9]).reshape(-1,3)]) if E9 else C; z=((q[:,:,None]-C2[None,None])**2*np.array([1,1.25,.8])).sum(-1).argmin(-1); z=np.array(list(range(len(C)))+[list(PAL).index(k) for _,k in E9])[z]; mp=nd.binary_opening(~fuori,iterations=1); lp,Kp=celle(mp,f['c'],f['r'],900); px=(z,mp,lp,Kp)
    s=1
    for i,(n,mis) in enumerate(f['celle']):
        if not n: continue
        if i not in K: print('manca',n); continue
        ids,b=K[i]; w,h=b[2]-b[0],b[3]-b[1]
        if mis[0]=='h': s=float(mis[1:])*4/h
        elif mis[0]=='w': s=float(mis[1:])*4/w
        reg=a[b[1]:b[3],b[0]:b[2]].copy(); reg[~nd.binary_dilation(np.isin(lab[b[1]:b[3],b[0]:b[2]],ids),iterations=1)]=0; t=premul(Image.fromarray(reg),(max(1,round(w*s)),max(1,round(h*s)))); W=int(np.ceil(t.width/4)); Q=int(np.ceil(t.height/4)); c=Image.new('RGBA',(W*4,Q*4)); c.paste(t,((W*4-t.width)//2,Q*4-t.height)); A.append((n,c))
        if px and i in px[3]: K9=list(PAL); P.append((n,pixel(px[0],px[1],px[2],px[3][i][0],px[3][i][1],W*2,Q*2,{K9.index(a):K9.index(b) for a,b in ((f.get('cambia') or {}) if n not in f.get('tranne',[]) else {}).items()} | {K9.index(a):K9.index(b) for a,b in (f.get('uno') or {}).get(n,{}).items()})))
def posa(L,largo,nome):
    x=y=r=0; J={}; F=Image.new('RGBA',(largo,4000))
    for n,c in sorted(L,key=lambda q:-q[1].height):
        if x+c.width>largo: x=0; y+=r+2; r=0
        F.paste(c,(x,y)); J[n]=[x,y,c.width,c.height]; x+=c.width+2; r=max(r,c.height)
    F=F.crop((0,0,largo,y+r)); json.dump(J,open(nome.rsplit('.',1)[0]+'.json','w')); F.save(nome,**(dict(quality=93,method=6) if nome.endswith('webp') else dict(optimize=True))); return F
F=posa(A,1300,U+'.webp'); V=Image.new('RGB',F.size,(70,80,110)); V.paste(F,(0,0),F); V.save(B+'v.jpg',quality=86); print(len(A),F.size,{n:(c.width//4,c.height//4) for n,c in A})
if P: F=posa(P,512,U+'_px.png'); V=Image.new('RGB',F.size,(70,80,110)); V.paste(F,(0,0),F); V.resize((F.width*2,F.height*2),0).save(B+'v.png'); print(len(P),F.size)
