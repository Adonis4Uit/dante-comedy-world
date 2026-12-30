# facce19.py : ritratti 32x32 (128 px in 2.5D, 64 in 16 bit) ritagliati dalle figure intere dei fogli. Riusa celle() e i colori di foglio2d.py.
import sys,re,json; src=open('foglio2d.py').read().split("R=json.load")[0]; exec(src)
F=[('ladro',4,2,[(0,'ladro0',.24,-.02,.76),(4,'ladro1',.2,-.02,.76),(5,'ladro2',.3,.2,.7)]),('pittore',3,2,[(0,'pittore0',.18,-.03,.72),(1,'pittore1',-.02,-.02,1.04),(3,'pittore2',.0,.18,.62)])]
R9=json.load(open('ric19.json')); A=[];P=[]; K9=list(PAL)
for nome,c,r,L in F:
    a=np.array(Image.open(f'out/e_{nome}.png').convert('RGBA')); m=a[...,3]>50; lab,K=celle(m,c,r,400)
    q=np.array(Image.open(f'out/q_{nome}.png').convert('RGBA')).astype(int); q[q[...,3]<110]=255; q=q[...,:3]; ch=q.min(-1)>222; l2,_=nd.label(ch); est=set(np.unique(np.concatenate([l2[0],l2[-1],l2[:,0],l2[:,-1]])))-{0}; mp=nd.binary_opening(~np.isin(l2,list(est))); z=((q[:,:,None]-C[None,None])**2*np.array([1,1.25,.8])).sum(-1).argmin(-1); lp,Kp=celle(mp,c,r,900)
    for i,n,fx,fy,fw in L:
        ids,b=K[i]; w,h=b[2]-b[0],b[3]-b[1]; S=int(fw*w); x0=int(b[0]+fx*w); y0=int(b[1]+fy*h); im=a.copy(); im[~np.isin(lab,ids)]=0; t=premul(Image.fromarray(im).crop((x0,y0,x0+S,y0+S)),(128,128)); A.append(('ritratti/'+n,t))
        ids,b=Kp[i]; w,h=b[2]-b[0],b[3]-b[1]; S=fw*w; x0=b[0]+fx*w; y0=b[1]+fy*h; o=np.zeros((64,64,4),'uint8'); d=np.isin(lp,ids)&mp; s=64/S; cb={K9.index(u):K9.index(v) for u,v in (dict(s='w',S='l',e='w') if nome=='ladro' else {}).items()}
        for Y in range(64):
            for X in range(64):
                xa=x0+X/s; ya=y0+Y/s
                if xa<0 or ya<0: continue
                rr=slice(int(round(ya)),int(round(ya+1/s))),slice(int(round(xa)),int(round(xa+1/s))); mm=d[rr]
                if mm.size==0 or mm.mean()<.45: continue
                nn=np.bincount(z[rr][mm],minlength=len(C)).astype(float); nn[0]*=1.15; v=int(nn.argmax()); o[Y,X]=(*C[cb.get(v,v)],255)
        P.append(('ritratti/'+n,Image.fromarray(o)))
def posa(L,u,nome):
    W=Image.new('RGBA',(u*len(L),u)); J={}
    for i,(n,c) in enumerate(L): W.paste(c,(i*u,0)); J[n]=[i*u,0,u,u]
    W.save(nome+('.webp' if u==128 else '.png'),**(dict(quality=94,method=6) if u==128 else {})); json.dump(J,open(nome+'.json','w')); return W
a=posa(A,128,'fa19'); b=posa(P,64,'fa19_px'); V=Image.new('RGB',(768,256),(70,80,110)); V.paste(a,(0,0),a); b2=b.resize((768,128),0); V.paste(b2,(0,128),b2); V.save('v.png')
