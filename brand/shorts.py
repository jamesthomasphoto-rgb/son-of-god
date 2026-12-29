import sys, numpy as np, importlib.util
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'/tmp/gen'); from cargo3 import crown, place, gb
SRC=sys.argv.pop(1)
a=np.asarray(Image.open('/tmp/gen/'+SRC).convert('RGB'),np.float32)
H,W=a.shape[:2]
Y0,Y1,KEEP=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3])     # the stretch of leg that is shortened, and what is left of it
top=a[:Y0]; mid=a[Y0:Y1]; bot=a[Y1:]
mid=np.asarray(Image.fromarray(mid.astype(np.uint8)).resize((W,KEEP),Image.LANCZOS),np.float32)
# the squeezed cloth gets its grain back from the cloth above it
grain=a[Y0-KEEP:Y0]-nd.gaussian_filter(a[Y0-KEEP:Y0],(2,2,0))
mid=nd.gaussian_filter(mid,(0.6,0,0))+grain*0.0
b=np.vstack([top,mid,bot])
bgc=np.median(a[:20].reshape(-1,3),0)
pad=np.tile(bgc,(H-b.shape[0],W,1)); b=np.vstack([b,pad]).astype(np.float32)
Image.fromarray(b.astype(np.uint8)).save('/tmp/gen/shorts-src.png')
L=b.mean(2); m=nd.gaussian_filter(L,1.0)<118
lab,n=nd.label(m); sizes=nd.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
m=nd.binary_fill_holes(m)&(nd.gaussian_filter(L,0.8)<150)
m=nd.gaussian_filter(m.astype(np.float32),1.2)>0.5
np.save('/tmp/gen/shorts-m.npy',m)
im=gb.compose(b,m)
fx,fy,ang=int(sys.argv[4]),int(sys.argv[5]),float(sys.argv[6])
x,y,s=place(m,(fx,fy)); print('crown at',x,y,'scale',round(s,3))
im.save('/tmp/gen/shorts-black-plain.png')
out=crown(im,(x,y),int(sys.argv[7]) if len(sys.argv)>7 else 44,ang); out.save('/tmp/gen/shorts-black.png')
out.convert('RGB').save('/tmp/gen/v-shorts.jpg',quality=90)
sh=Image.new('RGB',(1800,600)); sh.paste(out.crop((x-300,y-300,x+300,y+300)),(0,0)); sh.paste(out.crop((300,820,900,1420)),(600,0)); sh.paste(out.crop((200,200,800,800)),(1200,0)); sh.save('/tmp/gen/v-shorts-crop.jpg',quality=92)
