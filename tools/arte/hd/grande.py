"""La rete è Real-ESRGAN animevideo v3 (licenza BSD): i pesi si scaricano da GitHub (xinntao/Real-ESRGAN, v0.2.5.0, realesr-animevideov3.pth) in /tmp/esr/v3.pth, poi python3 modello_leggero.py v3.pth v3.onnx.
Quella pesante (modello.py, anime 6B) ci mette dieci volte tanto e viene peggio: lascia puntini sui bordi. Non serve.
grande.py ENTRA ESCE SCALA(2) : raddoppia un foglio, trasparenza compresa. Il disegno si rifà quattro volte più grande e poi si rimpicciolisce a due: bordi puliti."""
import sys,numpy as np,onnxruntime as ort,time
from PIL import Image
import cv2
S=None
def ses(m='/tmp/esr/v3.onnx'):
    global S
    if S is None: o=ort.SessionOptions(); o.intra_op_num_threads=2; S=ort.InferenceSession(m,o,providers=['CPUExecutionProvider'])
    return S
def rete(a,k,T=256,P=12):   # a: float32 HxWx3 0..1 -> k volte
    s=ses(); H,W,_=a.shape; O=np.zeros((round(H*k),round(W*k),3),np.float32); b=np.pad(a,((P,P),(P,P),(0,0)),'edge')
    for y in range(0,H,T):
        for x in range(0,W,T):
            hh,ww=min(T,H-y),min(T,W-x); t=b[y:y+hh+2*P,x:x+ww+2*P]
            if t.max()-t.min()<.004: r=np.broadcast_to(t[:1,:1],(round(hh*k),round(ww*k),3))
            else: r=s.run(None,{'x':t.transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[P*4:(P+hh)*4,P*4:(P+ww)*4]; r=cv2.resize(r,(round(ww*k),round(hh*k)),interpolation=cv2.INTER_AREA)
            O[round(y*k):round(y*k)+r.shape[0],round(x*k):round(x*k)+r.shape[1]]=r
    return O.clip(0,1)
def spandi(a,al):   # dove è trasparente si mette il colore del bordo più vicino, così non nasce l'alone nero
    m=(al<200).astype(np.uint8); _,lab=cv2.distanceTransformWithLabels(m,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); idx=np.zeros(lab.max()+1,np.int64); p=np.flatnonzero(m.ravel()==0); idx[lab.ravel()[p]]=p; return a.reshape(-1,3)[idx[lab]].reshape(a.shape)
def grande(im,k=2):
    im=im.convert('RGBA'); a=np.asarray(im).astype(np.float32)/255; al=(a[...,3]*255); rgb=a[...,:3]; piena=al.min()>250
    if not piena: rgb=spandi(rgb.copy(),al)
    o=rete(rgb,k)
    if piena: return Image.fromarray((o*255+.5).astype(np.uint8))
    A=cv2.resize(al/255,(round(al.shape[1]*k),round(al.shape[0]*k)),interpolation=cv2.INTER_CUBIC); A=np.clip((A-.5)*1.45+.5,0,1); return Image.fromarray((np.dstack([o,A])*255+.5).astype(np.uint8),'RGBA')
if __name__=='__main__':
    t=time.time(); r=grande(Image.open(sys.argv[1]),float(sys.argv[3]) if len(sys.argv)>3 else 2); r.save(sys.argv[2],**(dict(quality=86,method=5,alpha_quality=92) if sys.argv[2].endswith('webp') else {})); print(r.size,round(time.time()-t),'s')
