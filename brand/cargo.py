import sys, os, importlib.util, numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT='/home/claude/son-of-god'
sp=importlib.util.spec_from_file_location('gb',ROOT+'/brand/gray-backdrop.py'); gb=importlib.util.module_from_spec(sp); sp.loader.exec_module(gb)
def matte(a):
    L=a.mean(2)
    hp=L-nd.gaussian_filter(L,1.5)
    en=nd.gaussian_filter(hp*hp,2.5)**.5            # how fuzzy the surface is: the cloth is, the ground and its shadow are not
    m=en>1.15
    m=nd.binary_opening(m,iterations=2); m=nd.binary_closing(m,iterations=5); m=nd.binary_fill_holes(m)
    lab,n=nd.label(m); sizes=nd.sum(m,lab,range(1,n+1)); m=lab==(1+int(np.argmax(sizes)))
    m=nd.binary_erosion(m,iterations=3)             # the blur reaches a few pixels past the edge
    m=nd.gaussian_filter(m.astype(np.float32),1.6)>0.5
    return m,en
if __name__=='__main__':
    a=np.asarray(Image.open(sys.argv[1]).convert('RGB'),np.float32)
    m,en=matte(a); np.save('/tmp/gen/cargo-m.npy',m)
    print('bg energy',np.percentile(en[:120,:120],[50,99]),'garment',np.percentile(en[400:600,300:500],[1,50]), 'shadow',np.percentile(en[900:940,120:300],[50,99]))
    dbg=a.copy(); edge=m^nd.binary_erosion(m,iterations=2); dbg[edge]=[255,0,255]
    Image.fromarray(dbg.astype(np.uint8)).save('/tmp/gen/cargo-matte.jpg',quality=85)
