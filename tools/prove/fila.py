from PIL import Image
import glob,sys
L=sorted(glob.glob('/tmp/shots/*.png')); a,b=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,4); L=L[a:b]; w=int(sys.argv[3]) if len(sys.argv)>3 else 556
ims=[Image.open(l).convert('RGB') for l in L]; h=max(int(i.height*w/i.width) for i in ims); M=Image.new('RGB',((w+4)*len(L),h))
for i,im in enumerate(ims): M.paste(im.resize((w,int(im.height*w/im.width)),Image.LANCZOS),(i*(w+4),0))
M.save('/tmp/z.jpg',quality=88)
