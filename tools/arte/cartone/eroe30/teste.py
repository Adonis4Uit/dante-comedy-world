from pezzi30 import *
from teste30 import H
k=2336/1250; import os; os.makedirs('out/t',exist_ok=True); fogli={}
def testa(n):
    d=H[n]; f=d['f']
    if f not in fogli:
        a=np.array(Image.open(f+'.png').convert('RGBA')); a[a[...,3]<8]=(255,0,255,255); fogli[f]=chiave(a)[0]
    x0,y0,x1,y1=[int(v*k) for v in d['cell']]; o=fogli[f][y0:y1,x0:x1].copy()
    # via quello che viene dalle celle vicine: solo il pezzo grande (e quelli che gli stanno dentro)
    lab,m=nd.label(o[...,3]>40); s=nd.sum(o[...,3]>40,lab,range(1,m+1)); big=int(np.argmax(s))+1; keep=np.zeros(m+1,bool)
    for i in range(1,m+1):
        ys,xs=np.nonzero(lab==i)
        if i==big or (s[i-1]>60 and xs.min()>3 and ys.min()>3 and xs.max()<o.shape[1]-4 and ys.max()<o.shape[0]-4): keep[i]=True
    o[~keep[lab]]=0
    if d['collo']:
        c0,c1=d['collo']; lum=o[...,:3].max(-1); pieno=(lum>78)&(o[...,3]>200); L,q=nd.label(pieno); ar=nd.sum(pieno,L,range(1,q+1)); cm=nd.center_of_mass(pieno,L,range(1,q+1)); X0=(c0-6)*k-x0; X1=(c1+6)*k-x0; J=d['jaw']*k-y0
        ten=np.zeros(q+1,bool)
        for i in range(q):
            yy,xx=cm[i]; dentro=X0<xx<X1 and yy>J-14*k
            if ar[i]>250 and not dentro: ten[i+1]=True
        dist=nd.distance_transform_edt(~ten[L]); yy,xx=np.mgrid[0:o.shape[0],0:o.shape[1]]; zona=(xx>X0)&(xx<X1)&(yy>J-16*k); o[zona&(dist>11)]=0
    if n=='gatto': o[int((d['jaw']+2)*k-y0):]=0
    if n=='bea':
        a=o[:int(190*k*.5)].astype(int); via=(np.minimum(a[...,0],a[...,2])-a[...,1]>18)&(a[...,0]>150); via=nd.binary_dilation(via,iterations=2); o[:a.shape[0]][via]=0
    return o,(x0,y0)
if __name__=='__main__':
    L=list(H); S=Image.new('RGB',(7*330,4*330),(120,190,120))
    for i,n in enumerate(L):
        o,(x0,y0)=testa(n); im=Image.fromarray(o); d=H[n]; q=300/max(im.size); im=im.resize((int(im.width*q),int(im.height*q)),Image.LANCZOS); X,Y=i%7*330+10,i//7*330+10; S.paste(im,(X,Y),im)
        from PIL import ImageDraw; D=ImageDraw.Draw(S); P=lambda p:((p[0]*k-x0)*q+X,(p[1]*k-y0)*q+Y)
        cx,cy=P((d['cx'],d['jaw']-d['r'])); r=d['r']*k*q; D.ellipse((cx-r,cy-r,cx+r,cy+r),outline=(255,0,0),width=2)
        for p,c in [(d['o'][0],(0,0,255)),(d['o'][1],(0,0,255)),(d['n'],(255,0,255)),(d['b'],(0,255,255))]: a,b=P(p); D.ellipse((a-4,b-4,a+4,b+4),fill=c)
        D.text((X,Y),n,fill=(0,0,0))
    S.save('teste.jpg',quality=82); S.crop((0,0,2310,660)).resize((1386,396)).save('teA.jpg',quality=86); S.crop((0,660,2310,1320)).resize((1386,396)).save('teB.jpg',quality=86)
