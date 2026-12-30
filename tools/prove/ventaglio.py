from PIL import Image
import glob,sys
c=int(sys.argv[1]); w=int(sys.argv[2]); L=sorted(glob.glob('/tmp/shots/*.png'))[int(sys.argv[3]):int(sys.argv[4])]
ims=[Image.open(f).convert('RGB') for f in L]; h=int(ims[0].height*w/ims[0].width); M=Image.new('RGB',(c*(w+4),-(-len(ims)//c)*(h+4)))
for i,im in enumerate(ims): M.paste(im.resize((w,h),Image.LANCZOS),(i%c*(w+4),i//c*(h+4)))
M.save('/tmp/z.jpg',quality=88)
