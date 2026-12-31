# le punte dei rami: dove attaccare le fronde
import trimesh, numpy as np, sys
A=trimesh.load('/home/user/m3/out/quercia/forma.ply'); v=np.asarray(A.vertices); lo,hi=v.min(0),v.max(0); k=4.6/(hi[1]-lo[1]); v=(v-[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])*k
r=np.hypot(v[:,0],v[:,2]); d=np.linalg.norm(v-[0,2.0,0],axis=1); d[v[:,1]<1.6]=0; P=[]
while len(P)<14:
    i=d.argmax()
    if d[i]<1.35: break
    P.append(v[i].round(2).tolist()); d[np.linalg.norm(v-v[i],axis=1)<.62]=0
print(P)
