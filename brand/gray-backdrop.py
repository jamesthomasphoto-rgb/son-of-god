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

def matte_white(a, lo=None):
    """white-ground cut-out: the ground is white, with a soft neutral shadow left under the piece. The ground is what is
    neutral, smooth and lighter than `lo` AND reaches the border through such pixels (an ivory cloth is not neutral, a white fur
    is not smooth). Under a dark piece the shadow runs darker, so `lo` drops. A closed patch of flat white inside the piece
    (between two handles, inside a loop) is ground too."""
    mn, mx = a.min(2), a.max(2)
    g = a.mean(2)
    sd = np.sqrt(np.maximum(nd.uniform_filter(g * g, 5) - nd.uniform_filter(g, 5) ** 2, 0))
    def run(lo):
        cand = (mn >= 247) | ((mn >= lo) & (mx - mn <= 9) & (sd < 3.2))
        lab, n = nd.label(cand)
        seed = np.unique(lab[(mn >= 250) & border_mask(a.shape[:2])])
        return np.isin(lab, seed[seed > 0])
    bg = run(196 if lo is None else lo)
    if lo is None:
        body = g[nd.binary_erosion(~bg, iterations=6)]
        if body.size and np.median(body) < 80:                       # a dark piece: its shadow is a darker gray
            bg = run(96)
    flat = (mn >= 222) & (mx - mn <= 5) & (sd < 1.3) & ~bg
    lab2, n2 = nd.label(flat)
    if n2:
        sizes = nd.sum(flat, lab2, range(1, n2 + 1))
        bg |= np.isin(lab2, [i + 1 for i, z in enumerate(sizes) if z >= 900])
    body = g[nd.binary_erosion(~bg, iterations=6)]
    dark = body.size and np.median(body) < 150
    rim = ((mn >= 140) & (mx - mn <= 18)) if dark else ((mn >= 238) & (mx - mn <= 7))   # a thin light rim along the ground is ground
    for _ in range(3):
        bg |= ~bg & rim & nd.binary_dilation(bg, iterations=3)
    return ~bg

def border_mask(shape):
    m = np.zeros(shape, bool); m[0] = m[-1] = True; m[:, 0] = True; m[:, -1] = True
    return m

def matte_flat(a):
    """a drawing on a dark ground with a lighter closed outline: the ground is the dark that reaches the border"""
    g = a.mean(2)
    border = np.concatenate([g[:6].ravel(), g[-6:].ravel(), g[:, :6].ravel(), g[:, -6:].ravel()])
    hi = np.percentile(border, 99) + 14
    dark = (g <= max(hi, 58)) & (a.max(2) - a.min(2) <= 16)       # the ground is neutral: a dark red or green cloth is not ground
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

def compose(rgb, m, inset=2):
    """rgb float HxWx3, m bool matte -> the piece on the plate, 1104x1472. The edge is pulled `inset` px inside the piece and its
    colour is taken from further inside, so nothing of the old ground comes along."""
    ys, xs = np.where(m)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    pad = 8
    x0, y0 = max(x0 - pad, 0), max(y0 - pad, 0); x1, y1 = min(x1 + pad, m.shape[1]), min(y1 + pad, m.shape[0])
    rgb, m = rgb[y0:y1, x0:x1], m[y0:y1, x0:x1]
    core = nd.binary_erosion(m, iterations=inset + 2)                      # what is surely the piece
    idx = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
    clean = rgb[idx[0], idx[1]]                                            # every pixel outside the core takes the nearest core colour
    near = nd.binary_dilation(core, iterations=inset + 3)
    rgb = np.where((m & ~core)[..., None] | (~m & near)[..., None], clean, rgb)
    al = nd.binary_erosion(m, iterations=inset).astype(np.float32)
    s = min(FILL * W / (x1 - x0), 0.80 * H / (y1 - y0))
    nw, nh = int(round((x1 - x0) * s)), int(round((y1 - y0) * s))
    piece = np.asarray(Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS), np.float32)
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).resize((nw, nh), Image.LANCZOS), np.float32) / 255
    al = np.clip((nd.gaussian_filter(al, 0.8) - 0.5) * 1.6 + 0.5, 0, 1)
    full = np.zeros((H, W), np.float32); col = np.zeros((H, W, 3), np.float32)
    ox, oy = (W - nw) // 2, (H - nh) // 2
    full[oy:oy + nh, ox:ox + nw] = al; col[oy:oy + nh, ox:ox + nw] = piece
    out = plate()
    def sh(blur, dy, dark):
        return 1 - dark * nd.shift(nd.gaussian_filter(full, blur * K), (dy * K, 0), order=1, mode='constant')[..., None]
    out = out * sh(4, 3, .25) * sh(18, 10, .15)
    out = out * (1 - full[..., None]) + col * full[..., None]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

def ground_fit(a, keep):
    """the smooth ground of a picture, as a cubic surface per channel fitted to the pixels in `keep`"""
    h, w = a.shape[:2]
    st = max(1, w // 200)
    yy, xx = np.mgrid[0:h:st, 0:w:st]
    def basis(x, y):
        x = x / w - .5; y = y / h - .5
        return np.stack([np.ones_like(x), x, y, x * x, x * y, y * y, x ** 3, x * x * y, x * y * y, y ** 3], -1)
    k = keep[::st, ::st].ravel()
    B = basis(xx.ravel().astype(np.float64), yy.ravel().astype(np.float64))
    co = [np.linalg.lstsq(B[k], a[::st, ::st, c].ravel()[k].astype(np.float64), rcond=None)[0] for c in range(3)]
    Y, X = np.mgrid[0:h, 0:w]
    Bf = basis(X.astype(np.float64), Y.astype(np.float64))
    return np.stack([Bf @ c for c in co], -1).astype(np.float32)

def replate(a, top=None):
    """a picture that already stands on a gray ground -> the same piece and its own shadow on the full plate, 1104x1472.
    Nothing of the old ground is kept: what differs from the fitted ground is carried over, the rest is the plate."""
    h, w = a.shape[:2]
    y0, y1 = 0, h
    if h * 3 == w * 4 or abs(h / w - 4 / 3) < .01:                       # a store file: find the rows of the real picture
        side = np.r_[0:int(w * .07), int(w * .93):w]
        g = nd.gaussian_filter(a[:, side].mean(2), (0, 1.2))
        act = nd.uniform_filter1d(np.abs(np.diff(a[:, side].mean(2), axis=0)).mean(1), 9)
        live = np.where(act > 0.45 * np.median(act[h // 3: 2 * h // 3]))[0]
        if len(live): y0, y1 = max(live.min() + 6, 0), min(live.max() - 5, h)
    pic = a[y0:y1]
    keep = border_mask(pic.shape[:2])
    base = np.asarray(Image.open(os.path.join(ROOT, 'brand/gray-plate.png')).convert('RGB').resize((w, y1 - y0), Image.BICUBIC), np.float32)
    for _ in range(4):
        fit = base + ground_fit(pic - base, keep)                         # the plate itself, plus whatever smooth drift this picture has
        d = pic - fit
        mag = nd.gaussian_filter(np.abs(d).max(2), 2.5 * w / 800)
        keep = mag < 2.2
    wgt = np.clip((mag - 1.0) / 2.0, 0, 1); wgt = wgt * wgt * (3 - 2 * wgt)
    wgt = nd.gaussian_filter(np.maximum(wgt, nd.maximum_filter(wgt, int(5 * w / 800))), 2 * w / 800)   # a little room round the piece and its shadow
    nh = int(round((y1 - y0) * W / w))
    def rs(x): return np.asarray(Image.fromarray(x.astype(np.float32), 'F').resize((W, nh), Image.LANCZOS), np.float32)
    D = np.stack([rs(d[..., c]) for c in range(3)], -1); Wg = np.clip(rs(wgt), 0, 1)[..., None]
    oy = int(round(y0 * W / w)) if (y0, y1) != (0, h) or abs(h / w - 4 / 3) < .01 else (H - nh) // 2
    if top is not None: oy = top
    clean = np.asarray(Image.open(os.path.join(ROOT, 'brand/gray-plate.png')).convert('RGB').resize((W, H), Image.BICUBIC), np.float32)
    out = plate()
    out[oy:oy + nh] = out[oy:oy + nh] * (1 - Wg) + (clean[oy:oy + nh] + D) * Wg
    return Image.fromarray(out.clip(0, 255).astype(np.uint8)), float(np.abs(d[keep]).mean())

def matte_dark(a, gap=22):
    """a dark piece on a gray ground that is not clean enough to keep: everything clearly darker than the ground, holes filled"""
    g = a.mean(2)
    keep = border_mask(g.shape)
    for _ in range(3):
        fit = ground_fit(a, keep).mean(2)
        keep = np.abs(nd.gaussian_filter(g - fit, 3)) < 4
    m = nd.gaussian_filter(fit - g, 1.0) > gap
    m = nd.binary_fill_holes(nd.binary_closing(m, iterations=3))
    lab, n = nd.label(m)
    sizes = nd.sum(m, lab, range(1, n + 1))
    return np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z >= 0.01 * sizes.max()])

def matte_light(a, lum=226, warm=8):
    """a light piece on white: the ground and its shadow are neutral and very light, ivory cloth is warm, gray cloth is darker.
    The outline is smoothed, so no torn edge comes along."""
    r = nd.gaussian_filter(a, (1.0, 1.0, 0))
    m = ((r[..., 0] - r[..., 2]) > warm) | (r.mean(2) < lum)
    m = nd.binary_fill_holes(nd.binary_closing(m, iterations=2))
    hole = m & (a.min(2) >= 246) & (a.max(2) - a.min(2) <= 5)             # plain white shut in by the piece (a handle's gap) is ground
    lab, n = nd.label(nd.binary_opening(hole, iterations=2))
    if n:
        sizes = nd.sum(hole, lab, range(1, n + 1))
        m &= ~nd.binary_dilation(np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z >= 900]), iterations=3)
    m = nd.gaussian_filter(m.astype(np.float32), 2.0) > 0.5
    lab, n = nd.label(m)
    sizes = nd.sum(m, lab, range(1, n + 1))
    return np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z >= 0.004 * sizes.max()])

def tighten(rgb, m, gap=0.06):
    """two pieces laid side by side with a wide empty band between them: the band is cut down, so both stand larger in the frame"""
    cols = m.any(0); xs = np.where(cols)[0]; x0, x1 = xs.min(), xs.max()
    want = int(gap * (x1 - x0)); keep = np.ones(m.shape[1], bool); run = []
    for x in range(x0, x1 + 1):
        if not cols[x]: run.append(x); continue
        if len(run) > want: keep[run[want // 2: len(run) - (want - want // 2)]] = False
        run = []
    return rgb[:, keep], m[:, keep]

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
