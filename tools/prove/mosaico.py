import sys,glob
from PIL import Image
d,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[f for i in range(a,b+1) for f in sorted(glob.glob(f'{d}/{i}_*.jpg'))]
c=4; w=470; h=w*9//16; M=Image.new('RGB',(c*(w+4),-(-len(L)//c)*(h+4)))
for i,f in enumerate(L): M.paste(Image.open(f).resize((w,h),Image.LANCZOS),((i%c)*(w+4),(i//c)*(h+4)))
M.save('/tmp/z.jpg',quality=82); print(M.size)
