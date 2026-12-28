#!/usr/bin/env python3
"""Shared pieces: one picture everywhere (BRAND-LOCK.md, "One piece, one picture, everywhere").

Takes the final picture of a shared piece as the Silenzio side saved it
(/mnt/project-files/silenzio/products/, or img/atelier/ in the silenzio repo) and writes this
store's two sizes of it: assets/img/<id>.jpg (1104x1472) and assets/img/s/<id>.jpg (640x853).
The picture itself is not redrawn: it is scaled to the card width and the ground is carried on
above and below ("pad"), or it is cut to the card shape ("crop") when the ground is a photograph.
A picture that is replaced is first copied to assets/img/backup-<date>/.

  python3 brand/sync-shared.py <source.jpg> <photo-id> [pad|padtop|crop] [backup-date]
"""
import os, sys, shutil
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 1104, 1472

def pad(im, mode='pad'):
    w, h = im.size
    nh = round(h * W / w)
    im = im.resize((W, nh), Image.LANCZOS)
    a = np.asarray(im, np.float32)
    top = (H - nh) // 2 if mode != 'padtop' else H - nh      # padtop: the picture runs off its lower edge, so it stands on the bottom of the card
    bot = H - nh - top
    rng = np.random.default_rng(7)
    def band(rows, n):
        row = rows.mean(0)                                      # the ground at the edge, smoothed wide so no
        k = 121; x = np.arange(k) - k // 2; g = np.exp(-x * x / (2 * 30.0 ** 2)); g /= g.sum()   # block edges carry on
        row = np.stack([np.convolve(np.pad(row[:, c], k // 2, mode='reflect'), g, 'valid') for c in range(3)], 1)[None]
        grain = float(np.clip((rows - rows.mean(0, keepdims=True)).std(), .6, 1.6))
        return np.repeat(row, n, 0) + rng.normal(0, grain, (n, W, 1))
    out = np.concatenate([band(a[:4], top), a] + ([band(a[-4:], bot)] if bot else []), 0)
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

def crop(im):
    w, h = im.size
    cw = round(h * W / H)
    x0 = (w - cw) // 2
    return im.crop((x0, 0, x0 + cw, h)).resize((W, H), Image.LANCZOS)

def main(src, pid, mode='pad', stamp='2026-12-28'):
    im = Image.open(src).convert('RGB')
    out = pad(im, mode) if mode in ('pad', 'padtop') else crop(im)
    for sub, size, q in (('', (W, H), 90), ('s/', (640, 853), 86)):
        dst = os.path.join(ROOT, 'assets/img', sub + pid + '.jpg')
        if os.path.exists(dst):
            bdir = os.path.join(ROOT, 'assets/img/backup-' + stamp, sub)
            os.makedirs(bdir, exist_ok=True)
            b = os.path.join(bdir, pid + '.jpg')
            if not os.path.exists(b): shutil.copy2(dst, b)
        (out if size == (W, H) else out.resize(size, Image.LANCZOS)).save(dst, quality=q, optimize=True, progressive=True)
        print('wrote', dst)

if __name__ == '__main__':
    main(*sys.argv[1:])
