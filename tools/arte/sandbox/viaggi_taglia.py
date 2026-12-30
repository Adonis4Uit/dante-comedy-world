# viaggi_taglia.py: i disegni della 0.1.17 a parole (viaggi.py) diventano fotogrammi. Ogni gruppo di caselle usa la stessa cornice, così le pose non ballano.
# Scrive ~/s25/v4/<nome con __ al posto di />.png a 4 punti per punto logico.
import os, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.expanduser('~/s25/'); O=B+'v4/'; os.makedirs(O,exist_ok=True)
# foglio: (colonne, righe, [ (nomi nelle caselle, larghezza logica voluta della cornice) ])
F={'nuota':(4,3,[(['dante/nuota%d'%i for i in range(4)],38),(['bea/nuota%d'%i for i in range(4)],38),(['virgilio/nuota%d'%i for i in range(4)],38)]),
 'vcose0':(4,3,[(['viaggi/scrittoio'],58),(['nemici/schedario0'],24),(['viaggi/segnale0','viaggi/segnale1'],24),(['nemici/medusina0','nemici/medusina1'],28),(['nemici/palombaro0','nemici/palombaro1'],34),(['nemici/oca0','nemici/oca1'],34),(['nemici/nuvolone0'],38),(['viaggi/corallo'],32)]),
 'vcose1':(2,3,[(['viaggi/gerione0','viaggi/gerione1'],116),(['nemici/salamandra0','nemici/salamandra1'],36),(['viaggi/bivio'],32),(['viaggi/respingente'],44)])}
def premul(im,sz):
    a=np.array(im).astype(np.float32); a[...,:3]*=a[...,3:]/255; t=np.array(Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(sz,Image.LANCZOS)).astype(np.float32); A=t[...,3:]; t[...,:3]=np.where(A>0,t[...,:3]*255/np.maximum(A,1),0); return Image.fromarray(t.clip(0,255).astype('uint8'),'RGBA')
M=Image.new('RGB',(1000,760),(70,60,110)); X=6; Y=6; R=0
for f in sys.argv[1:] or F:
    c,r,G=F[f]; im=Image.open(B+'out/'+f+'.png').convert('RGBA'); a=np.array(im); m=a[...,3]>50; lab,k=nd.label(nd.binary_dilation(m,iterations=5)); cw,ch=im.width/c,im.height/r; per={}
    for i,s in enumerate(nd.find_objects(lab)):
        mm=(lab[s]==i+1)&m[s]; ar=int(mm.sum())
        if ar<250: continue
        ys,xs=np.nonzero(mm); b=[s[1].start+xs.min(),s[0].start+ys.min(),s[1].start+xs.max()+1,s[0].start+ys.max()+1]; per.setdefault(int((b[1]+b[3])/2/ch)*c+int((b[0]+b[2])/2/cw),[]).append((i+1,b))
    i=0
    for nomi,w in G:
        q=[]
        for n in nomi:
            K=per[i]; ox,oy=(i%c)*cw,(i//c)*ch; q.append((n,ox,oy,[t[0] for t in K],[min(t[1][0] for t in K)-ox,min(t[1][1] for t in K)-oy,max(t[1][2] for t in K)-ox,max(t[1][3] for t in K)-oy])); i+=1
        u=[min(z[4][0] for z in q),min(z[4][1] for z in q),max(z[4][2] for z in q),max(z[4][3] for z in q)]; s=w*4/(u[2]-u[0]); h=int(np.ceil((u[3]-u[1])*s/8)*8)
        for n,ox,oy,ids,_ in q:
            x0,y0=int(ox+u[0]),int(oy+u[1]); x1,y1=int(ox+u[2]),int(oy+u[3]); reg=a[y0:y1,x0:x1].copy(); reg[~nd.binary_dilation(np.isin(lab[y0:y1,x0:x1],ids),iterations=1)]=0; t=premul(Image.fromarray(reg),(w*4,round((y1-y0)*s))); C=Image.new('RGBA',(w*4,h)); C.paste(t,(0,h-t.height)); C.save(O+n.replace('/','__')+'.png'); print(n,w,h//4,end='; ')
            if X+C.width>994: X=6; Y+=R+6; R=0
            M.paste(C,(X,Y),C); X+=C.width+6; R=max(R,C.height)
M.save(B+'v.jpg',quality=86)
