# pezzi.py file n : taglia un file in pezzi da 370 KB in ~/pz/<nome>.<i>
import sys,os
f=sys.argv[1]; b=open(f,'rb').read(); N=498000; os.makedirs('/home/user/pz',exist_ok=True); n=os.path.basename(f); k=0
for i in range(0,len(b),N): open(f'/home/user/pz/{n}.{k:02d}','wb').write(b[i:i+N]); k+=1
print(n,k)
