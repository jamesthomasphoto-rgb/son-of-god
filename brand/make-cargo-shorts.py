#!/usr/bin/env python3
"""The cargo shorts in every colour from ONE master (the oxblood, cream and heather pictures share it): the black is made from
the cream picture, and a small gold crown (the locked crown file) is stitched on the wearer's left pocket flap.
usage: make-cargo-shorts.py <outdir>   -> U09.png SZ01.png SZ02.png SZ03.png (1104x1472, on the W35 gray)"""
import sys, os, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
def mod(n, f):
    sp = importlib.util.spec_from_file_location(n, os.path.join(HERE, f)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
gb = mod('gb', 'gray-backdrop.py'); ri = mod('ri', 'recolour-ivory.py')
SRC = {'SZ01': 'sz-cargo-short-oxblood-p', 'SZ02': 'sz-cargo-short-cream-p', 'SZ03': 'sz-cargo-short-heather-p'}
CROWN_W = 40

def garment(a):
    plate = gb.plate()
    d = nd.gaussian_filter(np.abs(a - plate).max(2), 1.2)
    m = nd.binary_fill_holes(nd.binary_closing(d > 26, iterations=3))
    lab, n = nd.label(m); sizes = nd.sum(m, lab, range(1, n + 1))
    return lab == (1 + int(np.argmax(sizes)))

FLAP = {'SZ01': (905, 671), 'SZ02': (902, 791), 'SZ03': (900, 786), 'U09': (902, 791)}   # the middle of the wearer's left pocket flap, by eye on each picture
def flap(m, k=None):
    return FLAP[k]

def crown(img, m, at, tone=1.0):
    c = Image.open(os.path.join(ROOT, 'assets/logo/sz/crown.webp')).convert('RGBA')
    c = c.resize((CROWN_W, int(CROWN_W * c.height / c.width)), Image.LANCZOS)
    ca = np.asarray(c, np.float32); al = ca[..., 3:] / 255 * 0.94
    x, y = at[0] - c.width // 2, at[1] - c.height // 2
    reg = img[y:y + c.height, x:x + c.width]
    loc = reg.mean(2, keepdims=True); shade = np.clip(loc / max(float(np.median(loc)), 1), 0.85, 1.12)   # the thread follows the cloth's light
    img[y:y + c.height, x:x + c.width] = reg * (1 - al) + ca[..., :3] * tone * shade * al
    return img

def black_from(a, m):
    L = a.mean(2); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    red = np.clip(R - G - 14, 0, None) * m
    ink = (np.clip(red / max(np.percentile(red[red > 20], 90), 40), 0, 1) if (red > 20).any() else red * 0)
    ink_clean = ri.relay(ink) * m if (ink > .3).sum() > 300 else ink
    old = nd.binary_dilation(ink > .04, iterations=2)
    fab = m & ~old
    w = nd.gaussian_filter(fab.astype(np.float32), 5) + 1e-4
    Lf = np.where(fab, L, nd.gaussian_filter(np.where(fab, L, 0), 5) / w)
    ref = np.percentile(L[fab], 85)
    shade = np.clip((Lf / ref) ** 2.3, 0.32, 1.25)
    new = np.array([40, 39, 40], np.float32)[None, None] * shade[..., None] + 3
    f = ink_clean[..., None]
    new = new * (1 - f) + np.array([232, 226, 212], np.float32)[None, None] * f
    A = np.clip((nd.gaussian_filter(m.astype(np.float32), 1.2) - 0.5) * 2.2 + 0.5, 0, 1)[..., None]
    return a * (1 - A) + new * A

def run(outdir):
    os.makedirs(outdir, exist_ok=True)
    pics = {k: np.asarray(Image.open(os.path.join(ROOT, 'assets/img', v + '.jpg')).convert('RGB'), np.float32) for k, v in SRC.items()}
    for k, a in list(pics.items()):
        m = garment(a)
        if k == 'SZ02': pics['U09'] = black_from(a.copy(), m); mU = m
        pics[k] = crown(a, m, flap(m, k), 1.0 if k == 'SZ01' else 0.74)   # on light cloth the gold thread is a shade deeper, so it reads
    pics['U09'] = crown(pics['U09'], mU, flap(mU, 'U09'))
    for k, a in pics.items(): Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(outdir, k + '.png'))

if __name__ == '__main__':
    run(sys.argv[1])
