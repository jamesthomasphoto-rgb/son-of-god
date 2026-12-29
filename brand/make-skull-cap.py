#!/usr/bin/env python3
"""W31, the skull cap: no cuff, no band at the bottom, the crown and rose pattern clean to the edge, fine knit, on the W35 gray.
Drawn by code. The crown and the rose are taken from the locked pattern tile (assets/logo/sz/pattern.webp), never redrawn.
usage: make-skull-cap.py <out.png>"""
import sys, os, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sp = importlib.util.spec_from_file_location('gb', os.path.join(HERE, 'gray-backdrop.py')); gb = importlib.util.module_from_spec(sp); sp.loader.exec_module(gb)
S = 3                                    # drawn three times the size, then brought down: no stair steps
CW, CH = 470, 430                        # one cap, final pixels before the picture is fitted to the card
GAP = 80

def cap(base, rose, seed):
    w, h = CW * S, CH * S
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx = w / 2; hd = h * 0.66
    t = np.clip((hd - yy) / hd, 0, 1)
    half = (w / 2 - 4 * S) * np.where(yy < hd, (1 - t ** 2.35) ** (1 / 2.35), 1 - 0.035 * ((yy - hd) / (h - hd)) ** 2)
    bottom = h - 6 * S - 10 * S * (1 - ((xx - cx) / (w / 2)) ** 2) * 0 - 7 * S * ((xx - cx) / (w / 2)) ** 2   # the hem dips a little in the middle
    m = (np.abs(xx - cx) < half) & (yy < bottom + 7 * S * 1.0) & (yy > 2 * S)
    m = nd.gaussian_filter(m.astype(np.float32), 5 * S) > 0.5               # the corners of the hem are round, as knit is
    u = np.clip((xx - cx) / np.maximum(half, 1), -1, 1)
    # the pattern: the tile as it is, flat on the cloth
    tile = Image.open(os.path.join(ROOT, 'assets/logo/sz/pattern.webp')).convert('RGBA')
    ts = int(tile.width * S * 0.62)
    tl = np.asarray(tile.resize((ts, ts), Image.LANCZOS), np.float32)
    reps = (h // ts + 2, w // ts + 2)
    T = np.tile(tl, reps + (1,))[int(ts * .35):int(ts * .35) + h, int(ts * .18):int(ts * .18) + w]
    rgb, al = T[..., :3], T[..., 3] / 255
    lum = rgb.mean(2); chroma = rgb.max(2) - rgb.min(2)
    mot = np.clip((chroma - 26) / 50, 0, 1) * al                          # crown (gold) and rose (red): the coloured parts of the tile
    isrose = (rgb[..., 0] - rgb[..., 1]) > (rgb[..., 1] - rgb[..., 2]) * 1.6
    col = np.where(isrose[..., None], np.array(rose, np.float32)[None, None] * (0.55 + lum[..., None] / 190), rgb * 1.08)
    cloth = np.ones((h, w, 3), np.float32) * np.array(base, np.float32)
    out = cloth * (1 - mot[..., None]) + col * mot[..., None]
    # fine knit: thin ribs that gather toward the top, a soft roundness, a little wool grain
    rib = np.sin((u * (w / 2) / S) * 2 * np.pi / 5.2 + 0.4 * np.sin(yy / S / 37))
    rng = np.random.default_rng(seed)
    grain = nd.gaussian_filter(rng.normal(0, 1, (h, w)).astype(np.float32), S * 0.7)
    course = np.sin(yy / S * 2 * np.pi / 3.1)                              # the rows of the knit
    shade = (0.80 + 0.24 * np.sqrt(np.clip(1 - u * u, 0, 1))) * (1 + 0.055 * rib + 0.02 * course + 0.05 * grain)
    shade *= 1 - 0.10 * np.clip((yy - (bottom - 9 * S)) / (9 * S), 0, 1) ** 2    # the edge rolls under, nothing more
    shade *= 1 - 0.07 * np.exp(-((xx - cx) / (9 * S)) ** 2) * np.clip(1 - yy / (h * 0.30), 0, 1)   # the seam at the top
    lift = 14 if sum(base) < 120 else 6                                    # black wool is never pure black
    out = (out + lift) * shade[..., None]
    img = Image.fromarray(out.clip(0, 255).astype(np.uint8)).resize((CW, CH), Image.LANCZOS)
    mk = Image.fromarray((m * 255).astype(np.uint8)).resize((CW, CH), Image.LANCZOS)
    return np.asarray(img, np.float32), np.asarray(mk, np.float32) / 255

def run(out):
    a1, m1 = cap((30, 29, 30), (128, 26, 40), 3)
    a2, m2 = cap((112, 24, 36), (26, 22, 24), 5)
    W = CW * 2 + GAP + 40; H = CH + 40
    rgb = np.full((H, W, 3), 255, np.float32); m = np.zeros((H, W), np.float32)
    for a, mm, x in ((a1, m1, 20), (a2, m2, 20 + CW + GAP)):
        rgb[20:20 + CH, x:x + CW] = a * mm[..., None] + rgb[20:20 + CH, x:x + CW] * (1 - mm[..., None]); m[20:20 + CH, x:x + CW] = mm
    gb.compose(rgb, m > .5, inset=1).save(out)

if __name__ == '__main__':
    run(sys.argv[1])
