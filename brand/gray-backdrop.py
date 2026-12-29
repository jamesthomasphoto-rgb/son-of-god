#!/usr/bin/env python3
"""Every product on one gray: the W35 backdrop (12/28, James: "They need to have that gray background like on W35").

Recipe: /mnt/project-files/silenzio/gray-backdrop.md (the Silenzio side's measurements of the real backdrop).
The plate is brand/gray-plate.png, a smooth fit of that backdrop. A piece is lifted off its old ground and laid on
the plate with a contact shadow and a soft shadow; the piece itself is not redrawn or recoloured.

  python3 brand/gray-backdrop.py cut   <piece-id> <photo-id>      from the white-ground cut-out assets/cut/<piece-id>.webp
  python3 brand/gray-backdrop.py flat  <source.jpg> <photo-id>    from a drawing on a dark ground (closed outline)
  python3 brand/gray-backdrop.py key   <source.jpg> <photo-id>    from a photo on an even light ground

Writes assets/img/<photo-id>.jpg (1104x1472) and assets/img/s/<photo-id>.jpg (640x853); the picture it replaces is
first copied to assets/img/backup-<date>/. Look at every result before release; hold one that is not clean.
"""
import os, sys, shutil
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1104, 1472
K = W / 800.0            # the recipe's values are given at 800 px wide
STAMP = '2026-12-29'
FILL = 0.78              # the piece fills about this much of the width, like W35

def plate(seed=7):
    p = np.asarray(Image.open(os.path.join(ROOT, 'brand/gray-plate.png')).convert('RGB').resize((W, H), Image.BICUBIC), np.float32)
    return p + np.random.default_rng(seed).normal(0, 0.7, (H, W, 3)).astype(np.float32)

def matte_white(a):
    """white-ground cut-out: the ground is white, with a soft neutral shadow left under the piece. The ground is what is
    light, neutral and smooth AND reaches the border through such pixels (an ivory cloth is not neutral, a white fur is not smooth)."""
    mn, mx = a.min(2), a.max(2)
    g = a.mean(2)
    sd = np.sqrt(np.maximum(nd.uniform_filter(g * g, 5) - nd.uniform_filter(g, 5) ** 2, 0))
    cand = (mn >= 247) | ((mn >= 196) & (mx - mn <= 9) & (sd < 3.2))
    lab, n = nd.label(cand)
    seed = np.unique(lab[(mn >= 250) & border_mask(a.shape[:2])])
    bg = np.isin(lab, seed[seed > 0])
    return ~bg

def border_mask(shape):
    m = np.zeros(shape, bool); m[0] = m[-1] = True; m[:, 0] = True; m[:, -1] = True
    return m

def matte_flat(a):
    """a drawing on a dark ground with a lighter closed outline: the ground is the dark that reaches the border"""
    g = a.mean(2)
    border = np.concatenate([g[:6].ravel(), g[-6:].ravel(), g[:, :6].ravel(), g[:, -6:].ravel()])
    hi = np.percentile(border, 99) + 14
    dark = g <= max(hi, 58)
    lab, n = nd.label(dark)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    return ~bg

def matte_key(a):
    """a photo on an even light ground: the ground is what is close to the border colour and reaches the border"""
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    m = np.zeros(a.shape[:2], bool); m[:10] = m[-10:] = True; m[:, :10] = True; m[:, -10:] = True
    A = np.stack([np.ones(m.sum()), xx[m], yy[m]], 1)
    model = np.stack([(np.linalg.lstsq(A, a[..., c][m], rcond=None)[0] * np.stack([np.ones_like(xx), xx, yy], -1)).sum(-1) for c in range(3)], -1)
    near = np.abs(a - model).max(2) < 13
    lab, n = nd.label(near)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    return ~np.isin(lab, edge[edge > 0])

def compose(rgb, m, shrink=1.2):
    """rgb float HxWx3, m bool matte -> the piece on the plate, 1104x1472"""
    m = nd.binary_fill_holes(m) if False else m
    ys, xs = np.where(m)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    pad = 6
    x0, y0 = max(x0 - pad, 0), max(y0 - pad, 0); x1, y1 = min(x1 + pad, m.shape[1]), min(y1 + pad, m.shape[0])
    rgb, m = rgb[y0:y1, x0:x1], m[y0:y1, x0:x1]
    s = min(FILL * W / (x1 - x0), 0.80 * H / (y1 - y0))
    nw, nh = int(round((x1 - x0) * s)), int(round((y1 - y0) * s))
    al = nd.binary_erosion(m, iterations=1).astype(np.float32)
    piece = np.asarray(Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS), np.float32)
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS), np.float32) / 255
    al = np.clip((nd.gaussian_filter(al, shrink) - 0.5) * 2.2 + 0.5, 0, 1)          # a firm edge pulled a little inside the piece: no halo of the old ground
    full = np.zeros((H, W), np.float32); col = np.zeros((H, W, 3), np.float32)
    ox, oy = (W - nw) // 2, (H - nh) // 2
    full[oy:oy + nh, ox:ox + nw] = al; col[oy:oy + nh, ox:ox + nw] = piece
    out = plate()
    def sh(blur, dy, dark):
        return 1 - dark * nd.shift(nd.gaussian_filter(full, blur * K), (dy * K, 0), order=1, mode='constant')[..., None]
    out = out * sh(4, 3, .25) * sh(18, 10, .15)
    out = out * (1 - full[..., None]) + col * full[..., None]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

def save(im, pid):
    for sub, size, q in (('', (W, H), 90), ('s/', (640, 853), 86)):
        dst = os.path.join(ROOT, 'assets/img', sub + pid + '.jpg')
        if os.path.exists(dst):
            b = os.path.join(ROOT, 'assets/img/backup-' + STAMP, sub, pid + '.jpg')
            os.makedirs(os.path.dirname(b), exist_ok=True)
            if not os.path.exists(b): shutil.copy2(dst, b)
        (im if size == (W, H) else im.resize(size, Image.LANCZOS)).save(dst, quality=q, optimize=True, progressive=True)

def main(mode, src, pid):
    if mode == 'cut': src = os.path.join(ROOT, 'assets/cut', src + '.webp')
    a = np.asarray(Image.open(src).convert('RGB'), np.float32)
    m = {'cut': matte_white, 'flat': matte_flat, 'key': matte_key}[mode](a)
    m = nd.binary_opening(m, iterations=1)
    lab, n = nd.label(m)                                             # drop specks
    if n > 1:
        sizes = nd.sum(m, lab, range(1, n + 1)); keep = [i + 1 for i, s in enumerate(sizes) if s >= max(80, 0.0015 * sizes.max())]
        m = np.isin(lab, keep)
    cover = m.mean()
    save(compose(a, m), pid)
    print('%s %s cover %.2f parts %d' % (mode, pid, cover, n))

if __name__ == '__main__':
    main(*sys.argv[1:4])
