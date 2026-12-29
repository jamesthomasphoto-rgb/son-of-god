#!/usr/bin/env python3
"""W14 from W13: the same picture, the black fleece turned ivory, the cursive oxblood, gold and labels kept.
usage: recolour-ivory.py <src on gray plate.png/jpg> <out.png>"""
import sys, os, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage as nd
sp = importlib.util.spec_from_file_location('gb', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gray-backdrop.py'))
gb = importlib.util.module_from_spec(sp); sp.loader.exec_module(gb)
RELAY = True
LEANV = float(os.environ.get('LEAN', '1.4714'))
IVORY = np.array([238, 230, 213], np.float32); OX = np.array([112, 22, 34], np.float32)

def word(size=520):
    """'Silenzio' from the real font, stretched and leaned as the Silenzio script: a clean line-art mask"""
    from PIL import ImageFont, ImageDraw
    import math
    here = os.path.dirname(os.path.abspath(__file__))
    f = ImageFont.truetype(os.path.join(here, 'ImperialScript-Regular.ttf'), size)
    x0, y0, x1, y1 = f.getbbox('Silenzio')
    pad = size
    im = Image.new('L', (x1 - x0 + 2 * pad, y1 - y0 + 2 * pad), 0)
    ImageDraw.Draw(im).text((pad - x0, pad - y0), 'Silenzio', font=f, fill=255)
    ST, LEAN = 1.4, LEANV
    Wd, Hd = int(im.width * ST + im.height * LEAN) + 4, im.height
    base = Hd
    out = im.transform((Wd, Hd), Image.AFFINE, (1 / ST, LEAN / ST, -LEAN * base / ST, 0, 1, 0), Image.BICUBIC)
    return np.asarray(out.crop(out.getbbox()), np.float32) / 255

def axis(mask):
    ys, xs = np.nonzero(mask > .3)
    c = np.array([xs.mean(), ys.mean()])
    u, sv, vt = np.linalg.svd(np.stack([xs - c[0], ys - c[1]], 1), full_matrices=False)
    d = vt[0]; pr = (np.stack([xs, ys], 1) - c) @ d; pq = (np.stack([xs, ys], 1) - c) @ np.array([-d[1], d[0]])
    return c, d, np.percentile(pr, 99.5) - np.percentile(pr, .5), np.percentile(pq, 99.5) - np.percentile(pq, .5)

def relay(ink):
    """each photographed word is replaced by the clean one, same place, size and angle"""
    import math
    out = np.zeros_like(ink)
    big = nd.binary_dilation(ink > .3, iterations=9)
    lab, n = nd.label(big)
    sizes = nd.sum(big, lab, range(1, n + 1))
    wd = word()
    cw, dw, lw, tw = axis(wd)
    for i in [k + 1 for k, z in enumerate(sizes) if z > 0.2 * sizes.max()]:
        part = np.where(lab == i, ink, 0)
        c, d, l, t = axis(part)
        best = None
        for sign in (1, -1):
            dd = d * sign
            ang = math.atan2(dd[1], dd[0]) - math.atan2(dw[1], dw[0])
            sc = l / lw
            ca, sa = math.cos(ang) * sc, math.sin(ang) * sc
            # output (x, y) -> word coords: inverse of  p = c + R*s*(q - cw)
            det = sc * sc
            ia, ib, ic, id_ = ca / det, sa / det, -sa / det, ca / det
            mat = (ia, ib, cw[0] - ia * c[0] - ib * c[1], ic, id_, cw[1] - ic * c[0] - id_ * c[1])
            r = np.asarray(Image.fromarray((wd * 255).astype(np.uint8)).transform((ink.shape[1], ink.shape[0]), Image.AFFINE, mat, Image.BICUBIC), np.float32) / 255
            score = float((r * part).sum())
            if best is None or score > best[0]: best = (score, r)
        out = np.maximum(out, best[1])
    return out

def run(src, out):
    a = np.asarray(Image.open(src).convert('RGB'), np.float32)
    m = gb.matte_dark(a, gap=56)
    m = nd.gaussian_filter(nd.binary_fill_holes(m).astype(np.float32), 2.6) > 0.5   # one calm outline, no torn edge                                           # the cloth only, not its shadow
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    L = a.mean(2)
    red = np.clip(R - G - 6, 0, None) * ((G - B) < 12) * m
    ink = np.clip(red / max(np.percentile(red[red > 30], 90), 60), 0, 1) ** 0.85 if (red > 30).any() else red * 0   # how much of a pixel is ink; edges stay soft
    if RELAY and (ink > .3).sum() > 500: photo_ink = ink; ink = relay(ink) * m
    yel = np.clip(np.minimum(R - B - 14, (G - B - 6) * 2), 0, None) * nd.binary_erosion(m, iterations=3)
    gold = np.clip(yel / max(np.percentile(yel[yel > 20], 85), 30), 0, 1) if (yel > 20).any() else yel * 0          # gold thread and metal
    old = nd.binary_dilation(photo_ink > .04, iterations=2) if RELAY and 'photo_ink' in dir() else np.zeros_like(m)
    # a gold crown (wide, and big enough) is not kept as pixels: the cloth is closed under it and the locked crown file is laid fresh
    crown_at = None
    gl, gn = nd.label(nd.binary_dilation(gold > .25, iterations=4))
    for i in range(1, gn + 1):
        ys, xs = np.where(gl == i)
        if xs.max() - xs.min() > 70 and (xs.max() - xs.min()) > 1.05 * (ys.max() - ys.min()) and len(xs) > 2500:
            crown_at = (xs.min() + 4, ys.min() + 4, xs.max() - 4, ys.max() - 4); old = old | nd.binary_dilation(gl == i, iterations=3); gold = np.where(gl == i, 0, gold)
    plain = m & (ink < .04) & (gold < .04) & ~old
    w = nd.gaussian_filter(plain.astype(np.float32), 6) + 1e-4
    Lloc = nd.gaussian_filter(np.where(plain, np.minimum(L, 95), 0), 6) / w   # the cloth's own tone round each spot
    lab = np.clip((L - Lloc - 45) / 50, 0, 1) * nd.binary_erosion(m, iterations=5) * (gold < .04) * (ink < .04)   # the white neck label
    mark = np.maximum(gold, lab)
    fab = plain & (mark < .05)
    w2 = nd.gaussian_filter(fab.astype(np.float32), 2.0) + 1e-4
    w2 = nd.gaussian_filter(fab.astype(np.float32), 3.0) + 1e-4
    Ls = nd.gaussian_filter(np.where(fab, L, 0), 3.0) / w2
    w3 = nd.gaussian_filter(fab.astype(np.float32), 14.0) + 1e-4
    Ls = np.where(w2 > .45, Ls, nd.gaussian_filter(np.where(fab, L, 0), 14.0) / w3)   # under wide strokes: the tone from further out                 # the cloth under lettering and marks
    Lf = np.where(fab, L, Ls)
    ref = np.percentile(L[fab], 80)
    shade = (np.maximum(Lf, 4) / ref) ** 0.42
    shade = shade + 0.9 * (shade - nd.gaussian_filter(shade, 7)) + 0.5 * (shade - nd.gaussian_filter(shade, 1.6))   # seams, ribs and folds read as they do on W13
    shade = np.clip(shade, 0.50, 1.07) * 0.965
    new = IVORY[None, None] * shade[..., None]
    f = ink[..., None]
    new = new * (1 - f) + OX[None, None] * (0.92 + 0.12 * shade[..., None]) * f
    GOLD = np.array([176, 138, 66], np.float32)
    new = new * (1 - gold[..., None]) + GOLD[None, None] * (0.75 + 0.5 * np.clip(L / 190, 0, 1))[..., None] * gold[..., None]
    new = new * (1 - lab[..., None]) + a * lab[..., None]
    if crown_at:
        x0, y0, x1, y1 = crown_at
        cr = Image.open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets/logo/sz/crown.webp')).convert('RGBA')
        cw = x1 - x0; ch = int(round(cw * cr.height / cr.width)); cy = (y0 + y1) // 2 - ch // 2
        ca = np.asarray(cr.resize((cw, ch), Image.LANCZOS), np.float32); al = ca[..., 3:] / 255
        reg = new[cy:cy + ch, x0:x0 + cw]
        new[cy:cy + ch, x0:x0 + cw] = reg * (1 - al) + ca[..., :3] * 0.80 * al
    # the thin dark rim the black cloth left on the ground goes; the ground and its soft shadow stay
    far = nd.binary_dilation(m, iterations=12)
    wo = nd.gaussian_filter((~far).astype(np.float32), 8.0) + 1e-4
    ground = np.stack([nd.gaussian_filter(np.where(~far, a[..., c], 0), 8.0) / wo for c in range(3)], -1)
    ring = nd.binary_dilation(m, iterations=3) & ~m
    base = np.where(ring[..., None], np.maximum(a, ground * 0.70), a)     # a shadow may stay, the black cloth's edge may not
    A = np.clip((nd.gaussian_filter(m.astype(np.float32), 1.1) - 0.5) * 1.8 + 0.5, 0, 1)[..., None]   # one smooth outline
    Image.fromarray((base * (1 - A) + new * A).clip(0, 255).astype(np.uint8)).save(out)

if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2])
