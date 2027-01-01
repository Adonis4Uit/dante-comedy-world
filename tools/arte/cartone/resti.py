# foglio dei resti: coppie di pose prese dai fogli finiti, coi ritocchi che servono solo da bozza. uso: python3 resti.py NOME col righe "foglio:i,j[:x,y,a,b,verso ...]" …
import sys, subprocess
from PIL import Image
N,c,r=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); V=Image.new('RGBA',(c*512,r*512),(0,0,0,0)); E=[]
for n,w in enumerate(sys.argv[4:]):
    if w=='-': continue
    p=w.split(':'); D='r'; f=p[0]
    if '/' in f: D,f=f.split('/')
    i,j=map(int,p[1].split(',')); cc=3 if f[0]=='k' or f in ('rd','re','rf','rg','rh','ri','rl','rm','rz') else 2 if f in ('rc','rn') else 4; im=Image.open(f'{D}/{f}.png').convert('RGBA'); cw=im.width/cc; q=im.crop((round(i*cw),round(j*cw),round((i+1)*cw),round((j+1)*cw))).resize((512,512),Image.LANCZOS); V.paste(q,(n%c*512,n//c*512)); E+=[f'{n%c},{n//c}:{e}' for e in p[2:]]
V.save(f'oc/{N}.png')
if E: subprocess.run(['python3','r30/nuovi.py',N,str(c),str(r)]+E)
