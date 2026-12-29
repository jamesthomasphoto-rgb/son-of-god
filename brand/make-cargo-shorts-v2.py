"""The cargo short from the picture maker's blank: legs shortened, widened between the pockets, cut out with a soft edge at twice the size,
hems evened, the black lifted, set on the W35 gray plate with the locked crown on the wearer's left pocket flap.
usage: shorts2.py <blank.jpg> <out.png> [colour]"""
import sys, numpy as np, cv2, importlib.util
from PIL import Image
from scipy import ndimage as nd
ROOT='/home/claude/son-of-god'
sp=importlib.util.spec_from_file_location('gb',ROOT+'/brand/gray-backdrop.py'); gb=importlib.util.module_from_spec(sp); sp.loader.exec_module(gb)
K=2
def prepare(src):
    a=Image.open(src).convert('RGB'); W0,H0=a.size
    a=np.asarray(a.resize((W0*K,H0*K),Image.LANCZOS),np.float32); H,W=a.shape[:2]
    bgc=np.median(a[:30].reshape(-1,3),0)
    # 1. the legs shortened: the stretch from the crotch to the hem band keeps 59% of its length
    Y0,Y1,KEEP=600*K,890*K,171*K
    mid=np.asarray(Image.fromarray(a[Y0:Y1].astype(np.uint8)).resize((W,KEEP),Image.LANCZOS),np.float32)
    a=np.vstack([a[:Y0],mid,a[Y1:]]); a=np.vstack([a,np.tile(bgc,(H-a.shape[0],W,1))]).astype(np.float32)
    # 2. wider between the pockets: two bands beside the fly are stretched, the pockets, the cords and the fly are not
    s=np.ones(W,np.float32)
    for x0,x1 in ((272*K,392*K),(474*K,594*K)):
        xs=np.arange(x0,x1); s[x0:x1]=1+0.34*np.sin(np.pi*(xs-x0)/(x1-x0))**2*1.6   # a smooth rise and fall, about 1.27 on average
    u=np.concatenate([[0],np.cumsum(s)])[:-1]; newW=int(np.ceil(u[-1]+1))
    mapx=np.interp(np.arange(newW),u,np.arange(W)).astype(np.float32)
    a=cv2.remap(a,np.tile(mapx,(H,1)),np.tile(np.arange(H,dtype=np.float32)[:,None],(1,newW)),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return a,(lambda x:float(np.interp(x*K,np.arange(W),u)))
def alpha_of(a):
    L=nd.gaussian_filter(a.mean(2),1.2)
    al=np.clip((104-L)/36,0,1)                                   # the cloth is dark, the ground light: the edge keeps its own soft step
    solid=al>0.5; lab,n=nd.label(solid); sizes=nd.sum(solid,lab,range(1,n+1)); solid=lab==(1+int(np.argmax(sizes)))
    holes=nd.binary_fill_holes(solid)&~solid; hl,hn=nd.label(holes)                    # only small holes are closed (a rivet, a cord tip): the gap between the legs stays open
    if hn: hs=nd.sum(holes,hl,range(1,hn+1)); solid=solid|np.isin(hl,[i+1 for i,z in enumerate(hs) if z<300*K*K])
    al=np.where(nd.binary_dilation(solid,iterations=4),al,0); al=np.maximum(al,nd.binary_erosion(solid,iterations=5))
    return al,solid
def even_hems(a,al,solid):
    """each hem pulled toward one straight line: the columns of the last stretch of each leg slide up or down a little"""
    H,W=solid.shape; ys=np.where(solid.any(1))[0]; yb=ys.max()
    bot=np.array([np.where(solid[:,x])[0].max() if solid[:,x].any() else -1 for x in range(W)])
    legs=bot>yb-90*K                                                # columns that end in a hem
    cx=int(np.where(solid.any(0))[0].mean()); legs[cx-6*K:cx+6*K]=False        # two legs, two hems, also where they touch
    lab,n=nd.label(legs); dy=np.zeros(W,np.float32)
    for i in range(1,n+1):
        xs=np.where(lab==i)[0]
        if len(xs)<80*K: continue
        core=xs[12*K:-12*K]; p=np.polyfit(core,bot[core],1); line=np.polyval(p,xs)
        d=line-bot[xs]; d[:12*K]*=np.linspace(0,1,12*K); d[-12*K:]*=np.linspace(1,0,12*K)   # the corners keep their roundness
        dy[xs]=nd.gaussian_filter1d(d*0.85,14*K)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    ramp=np.clip((yy-(bot[None,:]-110*K))/(110*K),0,1.4)           # nothing moves above the hem's last stretch
    mapy=(yy-dy[None,:]*ramp).astype(np.float32); xx=xx.astype(np.float32)
    a2=cv2.remap(a,xx,mapy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); al2=cv2.remap(al.astype(np.float32),xx,mapy,cv2.INTER_LINEAR)
    return a2,al2
def tidy_gap(al):
    """between the legs: each inseam one straight line from a rounded crotch to a square hem corner, each hem one line; cloth is only trimmed, bar a few pixels at the very top"""
    sol=al>0.5; H,W=sol.shape; cols=np.where(sol.any(0))[0]; cx=int(cols.mean())
    bot=np.array([np.where(sol[:,x])[0].max() if sol[:,x].any() else -1 for x in range(W)])
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    # the gap as it is: per row the ground run that holds the centre line
    rows={}
    gy=np.where(sol.any(1))[0]
    for y in range(int(gy.mean()),H):
        if sol[y,cx] or not sol[y,:cx].any() or not sol[y,cx:].any(): continue
        l=cx-np.argmax(sol[y,cx::-1]); r=cx+np.argmax(sol[y,cx:]); rows[y]=(l,r)            # l = last cloth column on the left, r = first on the right
    ys=np.array(sorted(rows)); yap=ys.min(); xl=np.array([rows[y][0] for y in ys],np.float32); xr=np.array([rows[y][1] for y in ys],np.float32)
    # the hems: one line per leg, fitted on the leg's middle, cloth below it trimmed
    below=np.zeros((H,W),bool); hem={}
    for side,(c0,c1) in (('l',(cols.min(),int(xl[-1]))),('r',(int(xr[-1]),cols.max()))):
        xs=np.arange(c0+30*K,c1-45*K); p=np.polyfit(xs,bot[xs],1); p[1]+=np.percentile(bot[xs]-np.polyval(p,xs),20); hem[side]=p
        sel=(xx>=(c0 if side=='l' else cx))&(xx<=(cx if side=='l' else c1)); below|=sel&(yy>np.polyval(p,xx)+0.5)
    yh=int(min(np.polyval(hem['l'],xl[-1]),np.polyval(hem['r'],xr[-1])))
    fit=(ys>yap+55*K)&(ys<yh-14*K)                                   # the straight run: below the crotch's curve, above the hem corners
    pl=np.polyfit(ys[fit],xl[fit],1); pl[1]-=np.max(np.polyval(pl,ys[fit])-xl[fit])+1.5     # shifted into the cloth, so the line only trims
    pr=np.polyfit(ys[fit],xr[fit],1); pr[1]+=np.max(xr[fit]-np.polyval(pr,ys[fit]))+1.5
    ytop=yap+5*K; yj=yap+60*K; t=np.clip((yy-ytop)/(yj-ytop),0,1); arch=np.sqrt(np.clip(2*t-t*t,0,1))   # a rounded top, no thin sliver
    cen=(np.polyval(pl,yy)+np.polyval(pr,yy))/2; half=(np.polyval(pr,yy)-np.polyval(pl,yy))/2*arch
    G=(np.abs(xx-cen)<half)&(yy>ytop)
    band=(np.abs(xx-cen)<(np.polyval(pr,yy)-np.polyval(pl,yy))/2+14*K)&(yy>yap-8*K)&(yy<yh+60*K)
    new=np.where(band,~G,sol)&~below&~G
    lab,n=nd.label(new); sizes=nd.sum(new,lab,range(1,n+1)); new=lab==(1+int(np.argmax(sizes)))
    zone=nd.binary_dilation(new!=sol,iterations=5*K)
    al2=np.where(zone,np.clip((nd.gaussian_filter(new.astype(np.float32),1.4)-0.5)*2.2+0.5,0,1),al)
    print('gap: trimmed',int((sol&~new).sum()),'filled',int((new&~sol).sum()),'px at 2x; apex',yap,'->',ytop,'hem y',yh)
    return al2.astype(np.float32),dict(G=G,cen=cen,lin=(np.polyval(pr,yy)-np.polyval(pl,yy))/2,yap=yap,yj=yj)
COL={'black':None,'oxblood':(104,26,33),'ivory':(232,225,210),'heather':(168,166,163)}
def cloth(a,al,key):
    L=a.mean(2,keepdims=True)
    if key=='black':
        c=255*((np.clip(a,0,255)/255)**0.84)*1.04                   # the black lifted a little: folds and seams read
        Lc=c.mean(2,keepdims=True); c=Lc*np.array([1.03,1.0,0.975],np.float32)+1   # W13's warm charcoal, no blue cast
    else:
        core=al>0.9; ref=np.percentile(L[...,0][core],75); t=np.clip(L/ref,0,1.5)
        if key=='oxblood': sh=np.clip(t**0.75,0.30,1.25)
        elif key=='ivory': sh=np.clip(0.60+0.42*t**0.55,0.5,1.06)
        else: sh=np.clip(0.50+0.52*t**0.6,0.42,1.10)
        c=np.array(COL[key],np.float32)[None,None]*sh
        if key=='heather':                                           # a marl: fine light and dark flecks
            rng=np.random.default_rng(5); fl=nd.gaussian_filter(rng.normal(0,1,L.shape[:2]),(0.9*K,0.5*K))*26; c=c+fl[...,None]
    return c
def build(src,key='black'):
    a,fx=prepare(src); al,solid=alpha_of(a); a,al=even_hems(a,al,solid); al0=al
    al,g=tidy_gap(al)
    # above the crotch's curve the blank shows a pocket of shaded ground between the legs: cloth from just beside it is laid over it
    L=nd.gaussian_filter(a.mean(2),1.5); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
    near=(np.abs(xx-g['cen'])<np.maximum(g['lin'],0)+10*K)&(yy>g['yap']-90*K)&(yy<g['yj']+10*K)&~g['G']
    med=np.median(L[(al0>0.97)&~near]); pocket=nd.binary_fill_holes(nd.binary_dilation(near&((L>med+8)|(al0<0.97)),iterations=4*K))&~nd.binary_erosion(g['G'],iterations=2)
    spot=nd.binary_dilation(near,iterations=20*K); md=cv2.medianBlur(a.clip(0,255).astype(np.uint8),13).astype(np.float32)   # a fleck of lint beside the crotch
    fleck=nd.binary_dilation(spot&(np.abs(a-md).max(2)>11)&(al0>0.97)&~nd.binary_dilation(al0<0.9,iterations=8*K),iterations=3); a=np.where(fleck[...,None],md,a)
    if pocket.any():
        xs=np.where(pocket.any(0))[0]; dx=int(xs.max()-xs.min()+26*K); src=np.roll(a,-dx,axis=1)
        w=((al0>0.97)&~nd.binary_dilation(pocket|g['G'],iterations=4*K)).astype(np.float32)[...,None]         # the light of the cloth around the pocket, the ground left out
        low=nd.gaussian_filter(a*w,(14*K,14*K,0))/np.maximum(nd.gaussian_filter(w,(14*K,14*K,0)),1e-3)
        new=np.minimum(src-nd.gaussian_filter(src,(6*K,6*K,0)),10)+low
        f=nd.gaussian_filter(nd.binary_dilation(pocket,iterations=K).astype(np.float32),1.5*K)[...,None]; a=a*(1-f)+new*f
        al0=np.where(nd.binary_dilation(pocket,iterations=3*K)&~g['G'],1.0,al0); print('pocket',int(pocket.sum()),'px, cloth taken from',dx,'px to the right')
    al=np.clip((nd.gaussian_filter(al,0.9)-0.2)/0.6,0,1)
    al=np.maximum(al,nd.grey_closing(al,size=(5,5)))               # no pinhole in the cloth
    c=cloth(a,al,key)
    core=nd.binary_erosion((al>0.97)&(al0>0.97),iterations=3); idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True)
    c=np.where(core[...,None],c,nd.gaussian_filter(c[idx[0],idx[1]],(1,1,0)))                # no ground colour in the edge
    if key!='heather':                                               # one last look for a fleck beside the crotch, in the finished colour
        cu=c.clip(0,255).astype(np.uint8); md=cv2.medianBlur(cu,13).astype(np.float32); dev=np.abs(c-md).max(2)
        fl=spot&(dev>16)&nd.binary_erosion(al>0.97,iterations=6*K); lab,n=nd.label(fl)
        if n:
            sz=nd.sum(fl,lab,range(1,n+1)); fl=nd.binary_dilation(np.isin(lab,[i+1 for i,z in enumerate(sz) if z<60*K*K]),iterations=3)
            c=np.where(fl[...,None],md,c); print('flecks closed',int(fl.sum()),'px')
    ys,xs=np.where(al>0.5); x0,x1,y0,y1=xs.min()-16,xs.max()+17,ys.min()-16,ys.max()+17
    c,al=c[y0:y1,x0:x1],al[y0:y1,x0:x1]
    Wp,Hp=gb.W,gb.H; s=min(0.80*Wp/(x1-x0),0.80*Hp/(y1-y0)); nw,nh=int(round((x1-x0)*s)),int(round((y1-y0)*s))
    piece=np.asarray(Image.fromarray(c.clip(0,255).astype(np.uint8)).resize((nw,nh),Image.LANCZOS),np.float32)
    A=np.asarray(Image.fromarray((al*255).astype(np.uint8)).resize((nw,nh),Image.LANCZOS),np.float32)/255
    full=np.zeros((Hp,Wp),np.float32); col=np.zeros((Hp,Wp,3),np.float32); ox,oy=(Wp-nw)//2,(Hp-nh)//2
    full[oy:oy+nh,ox:ox+nw]=A; col[oy:oy+nh,ox:ox+nw]=piece
    out=np.asarray(gb.plate(),np.float32); KK=gb.K
    sh=lambda blur,dy,dark:1-dark*nd.shift(nd.gaussian_filter(full,blur*KK),(dy*KK,0),order=1,mode='constant')[...,None]
    out=out*sh(4,3,.25)*sh(18,10,.15); out=out*(1-full[...,None])+col*full[...,None]
    place=lambda px,py:(int(round(ox+(fx(px)-x0)*s)),int(round(oy+(py*K-y0)*s)))
    return Image.fromarray(out.clip(0,255).astype(np.uint8)),place,s
def crown(img,at,w,ang,tone=None,al=0.95):
    c=Image.open(ROOT+'/assets/logo/sz/crown.webp').convert('RGBA')
    big=c.resize((w*4,int(w*4*c.height/c.width)),Image.LANCZOS).rotate(ang,resample=Image.BICUBIC,expand=True); c=big.resize((big.width//4,big.height//4),Image.LANCZOS)
    ca=np.asarray(c,np.float32); A=ca[...,3:]/255*al; x,y=at[0]-c.width//2,at[1]-c.height//2
    im=np.asarray(img,np.float32).copy(); reg=im[y:y+c.height,x:x+c.width]
    loc=nd.gaussian_filter(reg.mean(2),1.2)[...,None]; shade=np.clip(loc/max(float(np.median(loc)),1),0.88,1.10)
    ink=ca[...,:3]*shade if tone is None else np.array(tone,np.float32)[None,None]*np.clip(ca[...,:3].mean(2,keepdims=True)/150,0.75,1.15)
    im[y:y+c.height,x:x+c.width]=reg*(1-A)+ink*A
    return Image.fromarray(im.clip(0,255).astype(np.uint8))
if __name__=='__main__':
    src,out=sys.argv[1],sys.argv[2]; key=sys.argv[3] if len(sys.argv)>3 else 'black'; tone=sys.argv[4] if len(sys.argv)>4 else ''
    im,place,s=build(src,key); x,y=place(641,516); print(key,'crown at',x,y,'scale from 2x',round(s,3))
    T={'':None,'ox':(104,26,33),'blk':(38,37,38),'deep':(150,112,48)}[tone]
    im=crown(im,(x,y),40,-10,T); im.save(out)
