from pezzi30 import *
import os
FG={'dante':['cd0','cd1','cd2','cd3'],'bea':['cb0','cb1','cb2','cb3'],'virgilio':['cv0','cv1','cv2']}
P=json.load(open('palle.json')); R0={'dante':59.6,'bea':56,'virgilio':76}
def sal(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def celle(w):
    for j,f in enumerate(FG[w]):
        a=np.array(Image.open(f+'.png').convert('RGBA')); a[a[...,3]<8]=(255,0,255,255); o,p=chiave(a,True)
        for i,(ks,X,Y,ww,hh,z) in enumerate(G[f'{w}{j}']):
            cx=i%4*584; cy=i//4*581; yield ks,o[cy:cy+581,cx:cx+584].copy(),p[cy:cy+581,cx:cx+584],(X*K-cx,Y*K-cy,z),f,i
def zone(w,o,palla,ks):
    r,g,b=[o[...,i].astype(np.float32) for i in range(3)]; M=np.maximum(np.maximum(r,g),b); m=np.minimum(np.minimum(r,g),b); al=o[...,3]>100; Z=np.zeros(o.shape[:2]+(3,),np.float32); bx,by,br=P['|'.join(ks)][:3]; H,W=al.shape; yy,xx=np.mgrid[0:H,0:W]; ys=np.nonzero(al)[0]; fondo=ys.max()
    cuoio=sal(r,40,62)*sal(r/(g+1),1.12,1.26)*sal(g/(r+1),.48,.56)*sal(r,205,185)*sal(b/(r+1),.75,.62)
    if w=='dante': Z[...,1]=sal(r/(np.maximum(g,b)+6),1.75,2.2)*sal(r,45,80); Z[...,2]=cuoio
    elif w=='virgilio':
        Z[...,1]=sal(r,110,140)*sal(g/(r+1),.83,.87)*sal(b/(r+1),.9,.85)*sal(b/(r+1),.5,.6); Z[...,0]=sal(r,110,140)*sal(g/(r+1),.86,.82)*sal(g/(r+1),.6,.66)*sal(b/(r+1),.4,.48); Z[...,2]=cuoio*sal(b/(r+1),.1,.2)
    else:
        nero=sal(M,26,40)*sal(M,105,85)*sal(M-m,34,22); Z[...,0]=sal(r,150,175)*sal(g/(r+1),.86,.82)*sal(g/(r+1),.6,.66)*sal(b/(r+1),.4,.48); Z[...,1]=nero
    return Z*al[...,None]
if __name__=='__main__':
    import sys; w=sys.argv[1]; L=list(celle(w)); n=len(L); cols=10; righe=-(-n//cols); S=Image.new('RGB',(cols*230,righe*460),(120,190,120))
    for i,(ks,o,p,_,f,j) in enumerate(L):
        Z=zone(w,o,p,ks); im=Image.fromarray(o).resize((230,229),Image.LANCZOS); S.paste(im,(i%cols*230,i//cols*460),im)
        q=(Z*255).astype(np.uint8); q=np.where(o[...,3:4]>60,np.maximum(q,40),[120,190,120]).astype(np.uint8); S.paste(Image.fromarray(q).resize((230,229)),(i%cols*230,i//cols*460+229))
        from PIL import ImageDraw; ImageDraw.Draw(S).text((i%cols*230+4,i//cols*460+2),f'{f}.{j} '+ks[0].split('/')[1],fill=(0,0,0))
    S.resize((1610,int(righe*460*.7))).save('corpi_'+w+'.jpg',quality=72)
