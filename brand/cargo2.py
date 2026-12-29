import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0,'/tmp/gen'); from cargo import matte
def cut(a):
    m0,en=matte(a)
    sure_fg=nd.binary_erosion(m0,iterations=14); sure_bg=~nd.binary_dilation(m0,iterations=10)
    mask=np.full(a.shape[:2],cv2.GC_PR_FGD,np.uint8); mask[~m0]=cv2.GC_PR_BGD; mask[sure_fg]=cv2.GC_FGD; mask[sure_bg]=cv2.GC_BGD
    bgd=np.zeros((1,65),np.float64); fgd=np.zeros((1,65),np.float64)
    img=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2BGR)
    cv2.grabCut(img,mask,None,bgd,fgd,6,cv2.GC_INIT_WITH_MASK)
    m=(mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD)
    m=nd.binary_fill_holes(nd.binary_opening(m,iterations=2))
    lab,n=nd.label(m); sizes=nd.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
    m=nd.gaussian_filter(m.astype(np.float32),1.8)>0.5
    return m
if __name__=='__main__':
    a=np.asarray(Image.open(sys.argv[1]).convert('RGB'),np.float32)
    m=cut(a); np.save('/tmp/gen/cargo-m.npy',m)
    dbg=a.copy(); edge=m^nd.binary_erosion(m,iterations=2); dbg[edge]=[255,0,255]
    Image.fromarray(dbg.astype(np.uint8)).save('/tmp/gen/cargo-matte.jpg',quality=85)
