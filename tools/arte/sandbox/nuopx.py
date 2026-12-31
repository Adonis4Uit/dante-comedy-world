# nuotate a 16 bit nello stile degli altri sprite (0.1.22): cornice comune per riga
import json,numpy as np
from PIL import Image
from scipy import ndimage as nd
src=open('foglio2d.py').read().split("R=json.load(open(sys.argv[1]))")[0]; exec(src)
q=np.array(Image.open(B+'outP/nuo_px.png').convert('RGB')).astype(int); ch=q.min(-1)>222; l2,_=nd.label(ch); est=set(np.unique(np.concatenate([l2[0],l2[-1],l2[:,0],l2[:,-1]])))-{0}; fuori=np.isin(l2,list(est)); sz=nd.sum(ch,l2,range(l2.max()+1))
EX=[((250,216,178),'s'),((255,226,190),'s'),((240,190,150),'s'),((232,168,128),'s'),((226,226,232),'w'),((200,150,110),'s')]; C2=np.concatenate([C,np.array([c for c,_ in EX])]); z=((q[:,:,None]-C2[None,None])**2*np.array([1,1.25,.8])).sum(-1).argmin(-1); lut=np.array(list(range(len(C)))+[list(PAL).index(k) for _,k in EX]); z=lut[z]; mp=nd.binary_opening(~fuori,iterations=1); lp,K=celle(mp,4,3,900); cw,chh=q.shape[1]/4,q.shape[0]/3; k9=list(PAL)
O=Image.new('RGBA',(4*78,3*62)); 
for r,(w,camb) in enumerate((('dante',{'S':'s','B':'b','o':'y','R':'r','p':'s','e':'s'}),('bea',{'S':'s','B':'b','o':'y','p':'s','n':'d','R':'r','e':'s'}),('virgilio',{'S':'s','B':'b','o':'y','p':'s','e':'s','R':'b'}))):
    bb=[K[r*4+i][1] for i in range(4)]; rel=[(b[0]-i*cw,b[1]-r*chh,b[2]-i*cw,b[3]-r*chh) for i,b in enumerate(bb)]; u=(min(x[0] for x in rel),min(x[1] for x in rel),max(x[2] for x in rel),max(x[3] for x in rel)); s=min(76/(u[2]-u[0]),60/(u[3]-u[1]))
    for i in range(4):
        x0,y0=u[0]+i*cw,u[1]+r*chh; W,H9=76,60; o=np.zeros((H9,W,4),'uint8'); d=np.isin(lp,K[r*4+i][0])&mp; px=(W/s-(u[2]-u[0]))/2; py=(H9/s-(u[3]-u[1]))/2
        for Y in range(H9):
            for X in range(W):
                xa=x0-px+X/s; ya=y0-py+Y/s; sl=slice(max(0,int(round(ya))),int(round(ya+1/s))),slice(max(0,int(round(xa))),int(round(xa+1/s))); mm=d[sl]
                if mm.size==0 or mm.mean()<.42: continue
                n=np.bincount(z[sl][mm],minlength=len(C)).astype(float); n[0]*=1.18; v=k9[int(n.argmax())]; o[Y,X]=(*C[k9.index(camb.get(v,v))],255)
        O.paste(Image.fromarray(o),(i*78,r*62))
O.save('nuo16.png'); V=Image.new('RGB',O.size,(90,110,140)); V.paste(O,(0,0),O); V.resize((V.width*3,V.height*3),0).save('v2.png')
