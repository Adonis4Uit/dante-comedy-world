# virgN_taglia.py: il nuovo Virgilio col nasone (0.1.22). Dai fogli outN/ al foglio unico vn.webp + vn.json (nome -> x,y,w,h,margine sinistro,margine sopra), a 4 punti per punto logico.
# Il corpo si allinea coi PIEDI (non col centro del disegno: il naso sporge tutto da una parte).
import os, json, numpy as np
from PIL import Image
from scipy import ndimage as nd
OUT=__import__('sys').argv[2] if len(__import__('sys').argv)>2 else 'vn'
B=os.path.expanduser('~/s25/'); H=os.path.expanduser('~/repo/assets/hd/'); IND=json.load(open(B+'fogli.json')); O=[]
def premul(im,sz):
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; t=np.array(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(sz,Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); return Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA')
def celle(f,c,r):
    a=np.array(Image.open(B+(__import__('sys').argv[1] if len(__import__('sys').argv)>1 else 'outN')+'/'+f+'.png').convert('RGBA')); Hh,W=a.shape[:2]; m=a[...,3]>50; lab,_=nd.label(nd.binary_dilation(m,iterations=4)); per={}
    for i,s in enumerate(nd.find_objects(lab)):
        mm=(lab[s]==i+1)&m[s]; ar=int(mm.sum())
        if ar<250: continue
        ys,xs=np.nonzero(mm); b=[s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1]; per.setdefault(int(min(r-1,(b[1]+b[3])/2/(Hh/r)))*c+int(min(c-1,(b[0]+b[2])/2/(W/c))),[]).append((i+1,b))
    out={}
    for i,K in per.items():
        b=[min(t[1][0] for t in K),min(t[1][1] for t in K),max(t[1][2] for t in K),max(t[1][3] for t in K)]; reg=a[b[1]:b[3],b[0]:b[2]].copy(); reg[~nd.binary_dilation(np.isin(lab[b[1]:b[3],b[0]:b[2]],[t[0] for t in K]),iterations=1)]=0; out[i]=reg
    return out
def piedi(al,q=.12): h=al.shape[0]; xs=np.nonzero(al[int(h*(1-q)):])[1]; return (xs.min()+xs.max()+1)/2
SENZA={'virgilio/svenuto','virgilio/picnic','virgilio/plana','virgilio/abbassa'}
for f in ('virg0','virg1','virg2'):
    q=IND[f]; C=celle(f,q['col'],q['rig'])
    for i,n in enumerate(q['l']):
        reg=C[i]; o=np.array(Image.open(H+n+'.png').convert('RGBA'))[...,3]>0; ys,xs=np.nonzero(o); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; gh,gw=reg.shape[:2]; fw,fh=o.shape[1]*2,o.shape[0]*2
        s=(y1-y0)*2/gh
        if n in ('virgilio/svenuto','virgilio/picnic'): s=(x1-x0)*2/gw
        t=premul(Image.fromarray(reg),(round(gw*s),round(gh*s))); al=np.array(t)[...,3]>90
        cn=(t.width/2 if n in SENZA else piedi(al)); cv=((x0+x1)/2 if n in SENZA else x0+piedi(o[y0:y1,x0:x1]))*2
        ox,oy=round(cv-cn),round(y1*2-t.height); l,T,r,b=min(0,ox),min(0,oy),max(fw,ox+t.width),max(fh,oy+t.height); c=Image.new('RGBA',(r-l,b-T)); c.paste(t,(ox-l,oy-T)); O.append((n,c,-l,-T))
C=celle('mira_v',3,2); s=float(__import__('os').environ.get('ALT','124'))/C[5].shape[0]
for i,n in enumerate(['mirasu0','mirasu1','miradiag0','miradiag1','miragiu','guardasu']):
    reg=C[i]; gh,gw=reg.shape[:2]; t=premul(Image.fromarray(reg),(round(gw*s),round(gh*s))); W,Q=int(np.ceil(t.width/4)*4),int(np.ceil(t.height/4)*4); c=Image.new('RGBA',(W,Q)); c.paste(t,((W-t.width)//2,Q-t.height)); al=np.array(c)[...,3]>90; h=al.shape[0]; f=al[int(h*(.62 if i<2 or i==5 else .55)):int(h*.8)] if i!=4 else al; O.append(('virgilio/'+n,c,'a',round(float(np.nonzero(f)[1].mean())/4)))
C=celle('nuota',2,2); w=max(C[i].shape[1] for i in range(4)); s=38*4/w; hh=max(int(np.ceil(C[i].shape[0]*s/8)*8) for i in range(4))
for i in range(4): t=premul(Image.fromarray(C[i]),(round(C[i].shape[1]*s),round(C[i].shape[0]*s))); c=Image.new('RGBA',(152,hh)); c.paste(t,(152-t.width,(hh-t.height)//2)); O.append(('virgilio/nuota%d'%i,c,0,0))
O.sort(key=lambda z:-z[1].height); F=Image.new('RGBA',(1536,1600)); J={}; x=y=r=0
for n,c,l,t in O:
    if x+c.width>1536: x=0;y+=r+2;r=0
    F.paste(c,(x,y)); J[n]=[x,y,c.width,c.height,l,t]; x+=c.width+2; r=max(r,c.height)
F=F.crop((0,0,1536,y+r+2)); F.save(B+OUT+'.webp',quality=90,method=6,alpha_quality=90); json.dump(J,open(B+OUT+'.json','w')); print(F.size,os.path.getsize(B+OUT+'.webp')//1024,'KB',len(J)); V=Image.new('RGB',F.size,(90,110,140)); V.paste(F,(0,0),F); V.save(B+'v.jpg',quality=85)
