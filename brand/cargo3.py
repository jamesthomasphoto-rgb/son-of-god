import sys, os, importlib.util, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'/tmp/gen'); from cargo2 import cut
ROOT='/home/claude/son-of-god'
sp=importlib.util.spec_from_file_location('gb',ROOT+'/brand/gray-backdrop.py'); gb=importlib.util.module_from_spec(sp); sp.loader.exec_module(gb)
COL={'black':((40,39,41),1.55,0.30),'oxblood':((96,24,30),1.35,0.34),'ivory':((233,226,211),0.85,0.62),'heather':None}
def recolour(a,m,key):
    if COL[key] is None: return a
    base,g,lo=COL[key]; L=a.mean(2); ref=np.percentile(L[m],80)
    shade=np.clip((L/ref)**g,lo,1.22)
    out=np.array(base,np.float32)[None,None]*shade[...,None]
    if key=='ivory': out=out+ (L-nd.gaussian_filter(L,2))[...,None]*0.5
    return np.where(m[...,None],out,a)
def place(m,pt):   # where a point of the source lands on the 1104x1472 picture (the same sums as gray-backdrop.compose)
    ys,xs=np.where(m); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; pad=8
    x0,y0=max(x0-pad,0),max(y0-pad,0); x1,y1=min(x1+pad,m.shape[1]),min(y1+pad,m.shape[0])
    s=min(gb.FILL*gb.W/(x1-x0),0.80*gb.H/(y1-y0)); nw,nh=int(round((x1-x0)*s)),int(round((y1-y0)*s)); ox,oy=(gb.W-nw)//2,(gb.H-nh)//2
    return int(round(ox+(pt[0]-x0)*s)),int(round(oy+(pt[1]-y0)*s)),s
def crown(img,at,w,ang,tone=(1,1,1),al=0.95):
    c=Image.open(ROOT+'/assets/logo/sz/crown.webp').convert('RGBA')
    big=c.resize((w*4,int(w*4*c.height/c.width)),Image.LANCZOS).rotate(ang,resample=Image.BICUBIC,expand=True)
    c=big.resize((big.width//4,big.height//4),Image.LANCZOS)
    ca=np.asarray(c,np.float32); A=ca[...,3:]/255*al; x,y=at[0]-c.width//2,at[1]-c.height//2
    im=np.asarray(img,np.float32).copy(); reg=im[y:y+c.height,x:x+c.width]
    loc=nd.gaussian_filter(reg.mean(2),1.2)[...,None]; shade=np.clip(loc/max(float(np.median(loc)),1),0.86,1.12)
    im[y:y+c.height,x:x+c.width]=reg*(1-A)+ca[...,:3]*np.array(tone,np.float32)*shade*A
    return Image.fromarray(im.clip(0,255).astype(np.uint8))
if __name__=='__main__':
    src=sys.argv[1]; flap=(int(sys.argv[2]),int(sys.argv[3])); ang=float(sys.argv[4]); keys=sys.argv[5:]
    a=np.asarray(Image.open(src).convert('RGB'),np.float32); m=cut(a)
    for k in keys:
        im=gb.compose(recolour(a,m,k),m)
        x,y,s=place(m,flap)
        for tag,tone in ([('',(1,1,1))] if k!='heather' else [('-ox',None),('-blk',None)]):
            if tone is None:
                c=Image.open(ROOT+'/assets/logo/sz/crown.webp').convert('RGBA'); 
                out=crown(im,(x,y),44,ang,tone=(0.0,0.0,0.0))
                arr=np.asarray(out,np.float32)
                # one colour thread: paint the crown's own shape in oxblood or black
                cc=c.resize((44*4,int(44*4*c.height/c.width)),Image.LANCZOS).rotate(ang,resample=Image.BICUBIC,expand=True); cc=cc.resize((cc.width//4,cc.height//4),Image.LANCZOS)
                A=np.asarray(cc,np.float32)[...,3:]/255*0.95; col=np.array((96,24,30) if tag=='-ox' else (34,33,35),np.float32)
                base=np.asarray(im,np.float32).copy(); xx,yy=x-cc.width//2,y-cc.height//2
                base[yy:yy+cc.height,xx:xx+cc.width]=base[yy:yy+cc.height,xx:xx+cc.width]*(1-A)+col*A
                out=Image.fromarray(base.clip(0,255).astype(np.uint8))
            else: out=crown(im,(x,y),44,ang,tone=tone if k!='ivory' else (0.80,0.78,0.74))
            out.save('/tmp/gen/out-cargo-%s%s.png'%(k,tag)); print(k,tag,(x,y),round(s,3))
