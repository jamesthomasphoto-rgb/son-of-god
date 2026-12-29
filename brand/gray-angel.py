import importlib.util, numpy as np, os, sys, cv2
from PIL import Image
from scipy import ndimage as nd
ROOT='/home/claude/son-of-god'
sp=importlib.util.spec_from_file_location('gb',ROOT+'/brand/gray-backdrop.py'); gb=importlib.util.module_from_spec(sp); sp.loader.exec_module(gb)
PINK=['ang-velour-jacket','ang-velour-pant']
ids=['ang-heaven-ringer','ang-rib-tank','ang-velour-jacket','ang-velour-pant','ang-sweatpant','ang-cloud-hoodie','ang-cloud-flare','ang-racing-jacket','ang-denim-mini','ang-flare-jean','ang-sweetheart-pant','ang-crop-tank','ang-snow-set','ang-crop-tank-black','ang-snow-set-black']
def key_pink(a):
    """the piece on the pink ground: the ground, its glow and its shadow are pink of middling strength; the pieces are white, gray, blue, black or deep red"""
    mx=a.max(2); mn=a.min(2); sat=(mx-mn)/np.maximum(mx,1); val=mx/255
    r,g,b=a[...,0],a[...,1],a[...,2]
    hue=np.degrees(np.arctan2(np.sqrt(3)*(g-b),2*r-g-b))%360
    bg=((hue>318)|(hue<4))&(sat>0.075)&(sat<0.47)&(val>0.45)
    bg=nd.binary_opening(bg,iterations=1)
    m=~bg
    m=nd.binary_closing(m,iterations=2); m=nd.binary_fill_holes(m); m=nd.binary_opening(m,iterations=3)
    lab,k=nd.label(m); sizes=nd.sum(m,lab,range(1,k+1)); keep=[j+1 for j,s in enumerate(sizes) if s>=0.02*sizes.max()]; m=np.isin(lab,keep)
    m=nd.binary_fill_holes(m)
    m=nd.gaussian_filter(m.astype(np.float32),1.4)>0.5
    return m
def refine(a,m):
    """the edge settled by colour: what is surely the piece and surely the ground teach it the two, a band between is decided"""
    fg=nd.binary_erosion(m,iterations=9); bgs=~nd.binary_dilation(m,iterations=7)
    mask=np.full(a.shape[:2],cv2.GC_PR_FGD,np.uint8); mask[~m]=cv2.GC_PR_BGD; mask[fg]=cv2.GC_FGD; mask[bgs]=cv2.GC_BGD
    bgd=np.zeros((1,65),np.float64); fgd=np.zeros((1,65),np.float64)
    cv2.grabCut(cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2BGR),mask,None,bgd,fgd,5,cv2.GC_INIT_WITH_MASK)
    r=(mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD)
    r=nd.binary_fill_holes(nd.binary_opening(r,iterations=2))
    lab,k=nd.label(r); sizes=nd.sum(r,lab,range(1,k+1)); keep=[j+1 for j,s in enumerate(sizes) if s>=0.02*sizes.max()]; r=np.isin(lab,keep)
    mx=a.max(2); mn=a.min(2); sat=(mx-mn)/np.maximum(mx,1); hue=np.degrees(np.arctan2(np.sqrt(3)*(a[...,1]-a[...,2]),2*a[...,0]-a[...,1]-a[...,2]))%360
    left=nd.binary_opening(r&((hue>318)|(hue<4))&(sat>0.10)&(sat<0.47)&(mx>115),iterations=3)      # ground left inside the outline: between two legs, under an arm
    lab,k=nd.label(left)
    if k:
        ink=nd.binary_dilation(r&(sat>0.55)&((hue>325)|(hue<12)),iterations=5)                     # the lettering: its soft pink edge is not ground
        rim=nd.binary_dilation(~r,iterations=10)
        sizes=nd.sum(left,lab,range(1,k+1)); inky=nd.sum(ink,lab,range(1,k+1)); edge=nd.sum(rim,lab,range(1,k+1))
        big=np.isin(lab,[j+1 for j in range(k) if sizes[j]>=200 and inky[j]<0.12*sizes[j] and edge[j]>0])
        r=r&~nd.binary_dilation(big,iterations=3)
    return nd.gaussian_filter(r.astype(np.float32),2.0)>0.5
def white_cut(a):
    m=gb.matte_white(a); m=nd.binary_opening(m,iterations=1); lab,k=nd.label(m)
    if k>1:
        sizes=nd.sum(m,lab,range(1,k+1)); keep=[j+1 for j,s in enumerate(sizes) if s>=max(80,0.0015*sizes.max())]; m=np.isin(lab,keep)
    return m
def one(i):
    if i in PINK:
        a=np.asarray(Image.open(ROOT+'/assets/cut/'+i+'.webp').convert('RGB'),np.float32); m=white_cut(a)
    else:
        f=ROOT+'/assets/img/backup-2026-12-29/'+i+'-p.jpg'
        if not os.path.exists(f): f=ROOT+'/assets/img/'+i+'-p.jpg'
        a=np.asarray(Image.open(f).convert('RGB'),np.float32); m=refine(a,key_pink(a))
    return gb.compose(a,m,inset=3),m.mean()
if __name__=='__main__':
    os.makedirs('/tmp/ang-gray',exist_ok=True)
    sh=Image.new('RGB',(5*300,3*400),(255,0,255))
    for n,i in enumerate(ids):
        im,c=one(i); im.save('/tmp/ang-gray/'+i+'.png'); print(i,'%.2f'%c)
        t=im.copy(); t.thumbnail((296,396)); sh.paste(t,((n%5)*300+2,(n//5)*400+2))
    sh.save('/tmp/ang-grayel-gray.jpg',quality=88)
