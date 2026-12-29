import sys, os, importlib.util, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
ROOT='/home/claude/son-of-god'; GF='/mnt/project-files/son-of-god/gray-finals/'
def mod(n,f):
    sp=importlib.util.spec_from_file_location(n,ROOT+'/brand/'+f); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
gb=mod('gb','gray-backdrop.py'); ri=mod('ri','recolour-ivory.py')
def load(n): return np.asarray(Image.open(GF+n).convert('RGB'),np.float32)
def piece(a):
    plate=np.asarray(gb.plate(),np.float32) if not isinstance(gb.plate(),np.ndarray) else gb.plate()
    d=nd.gaussian_filter(np.abs(a-plate).max(2),1.5); m=nd.binary_fill_holes(nd.binary_closing(d>24,iterations=3))
    lab,n=nd.label(m); sizes=nd.sum(m,lab,range(1,n+1)); return lab==(1+int(np.argmax(sizes)))
def bbox(m): ys,xs=np.where(m); return xs.min(),ys.min(),xs.max(),ys.max()
def warp(src,mb_from,mb_to,shape):
    fx0,fy0,fx1,fy1=mb_from; tx0,ty0,tx1,ty1=mb_to; sx=(tx1-tx0)/(fx1-fx0); sy=(ty1-ty0)/(fy1-fy0)
    M=np.float32([[sx,0,tx0-fx0*sx],[0,sy,ty0-fy0*sy]])
    return cv2.warpAffine(src,M,(shape[1],shape[0]),flags=cv2.INTER_CUBIC)
def unprint(a,ink_mask):
    """the cloth closed under a print: the fleece just above it is laid over the whole patch, with the patch's own light"""
    ys,xs=np.where(ink_mask); y0,y1,x0,x1=ys.min()-12,ys.max()+12,xs.min()-12,xs.max()+12; h=y1-y0
    k=np.zeros(ink_mask.shape,bool); k[y0:y1,x0:x1]=True
    low=cv2.inpaint(a.clip(0,255).astype(np.uint8),(nd.binary_dilation(ink_mask,iterations=6)*255).astype(np.uint8),7,cv2.INPAINT_TELEA).astype(np.float32)
    low=nd.gaussian_filter(low,(7,7,0))
    src=np.roll(a,236,axis=1); new=src-nd.gaussian_filter(src,(7,7,0))+low
    f=nd.gaussian_filter(k.astype(np.float32),4)[...,None]
    return a*(1-f)+new*f
def paint(a,ink,col,m):
    L=a.mean(2); ref=nd.gaussian_filter(L,6); shade=np.clip(L/np.maximum(ref,1),0.9,1.06)[...,None]
    f=(ink*m)[...,None]
    return a*(1-f)+np.array(col,np.float32)[None,None]*shade*f
if __name__=='__main__':
    A=load('W35.jpg'); B=load('W02.jpg'); mA=piece(A); mB=piece(B)
    R,G,Bc=A[...,0],A[...,1],A[...,2]
    yel=np.clip(np.minimum(R-Bc-14,(G-Bc-6)*2),0,None)*nd.binary_erosion(mA,iterations=3)
    gold=np.clip(yel/max(np.percentile(yel[yel>20],85),30),0,1)
    lab,n=nd.label(nd.binary_dilation(gold>.25,iterations=6)); sizes=nd.sum(gold>.25,lab,range(1,n+1)); print('gold parts',sorted(sizes.astype(int))[-5:])
    big=lab==(1+int(np.argmax(sizes))); ink=np.where(big,gold,0)
    inkB0=warp(ink.astype(np.float32),bbox(mA),bbox(mB),B.shape); inkB0=np.roll(inkB0,(8,-30),axis=(0,1))
    K=3                                                  # the word is set at three times the size and brought down, so its hairlines stay smooth
    up=np.asarray(Image.fromarray((np.clip(inkB0,0,1)*255).astype(np.uint8)).resize((B.shape[1]*K,B.shape[0]*K),Image.BICUBIC),np.float32)/255
    big=ri.relay(up); big=np.maximum(big,nd.grey_dilation(big,size=(4,4))*0.7)
    clean=np.asarray(Image.fromarray((np.clip(big,0,1)*255).astype(np.uint8)).resize((B.shape[1],B.shape[0]),Image.LANCZOS),np.float32)/255
    Image.fromarray((np.clip(np.stack([inkB0,clean,inkB0],2),0,1)*255).astype(np.uint8)).save('/tmp/gen/w35-ink-check.png')
    inkB=clean
    Rb,Gb,Bb=B[...,0],B[...,1],B[...,2]
    Lb=B.mean(2); rect=np.zeros(Lb.shape,bool); rect[700:796,590:728]=True
    chest=rect&(((Rb-Gb)>14)|((nd.gaussian_filter(Lb,10)-Lb)>14)); print('chest px',chest.sum())
    base=unprint(B,chest)
    for name,col in (('gold',(170,131,58)),('oxblood',(112,22,34))):
        out=paint(base,np.clip(inkB,0,1),col,mB)
        Image.fromarray(out.clip(0,255).astype(np.uint8)).save('/tmp/gen/W35-ivory-%s.png'%name)
    a=Image.open('/tmp/gen/W35-ivory-gold.png'); b=Image.open('/tmp/gen/W35-ivory-oxblood.png'); c=Image.open(GF+'W35.jpg')
    sh=Image.new('RGB',(1656,736)); [sh.paste(im.resize((552,736)),(i*552,0)) for i,im in enumerate((c,a,b))]; sh.save('/tmp/gen/v-w35ivory.jpg',quality=90)
    b.crop((300,500,800,1100)).save('/tmp/gen/v-w35ivory-crop.jpg',quality=92)
