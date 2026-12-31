# ilp.py nome url [nome url]: scarica le illustrazioni e le chiude a 1280x720 (il/il_<cartella>__<nome>.webp)
import sys,os,subprocess
from PIL import Image
A=sys.argv[1:]; V=Image.new('RGB',(1004*(len(A)//2),565))
for i in range(0,len(A),2):
    n,u=A[i],A[i+1]; p=f'il/{n.split("__")[1]}.png'; subprocess.run(['curl','-s','-f','-o',p,u],check=True); m=Image.open(p).convert('RGB'); V.paste(m.resize((1000,563)),(i//2*1004,0)); r=m.resize((1280,720),Image.LANCZOS); q=82
    while True:
        r.save(f'il/il_{n}.webp',quality=q,method=5); k=os.path.getsize(f'il/il_{n}.webp')
        if k<205000 or q<60: break
        q-=5
    print(n,q,k//1024)
V.save('v0.jpg',quality=80)
