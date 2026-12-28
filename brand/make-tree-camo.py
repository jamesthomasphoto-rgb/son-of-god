#!/usr/bin/env python3
"""make-tree-camo.py: the house tree camouflage, drawn here from nothing (no maker's print, no photo, no picture model).

A cloth of layered trunks, branches and leaves in the house's earth browns, bone and deep greens, and its snow version for RFS.
Everything on it is built by rule in this file: bark from stretched noise, branches grown twig by twig, leaves from their own
outlines with midrib and veins. The tile repeats without a seam on all four sides.

Run:  python3 brand/make-tree-camo.py            -> brand/camo/tree-camo.png, tree-camo-snow.png (2400 x 2400) and small previews
The same seed gives the same cloth. Change the cloth here, never by hand in the pictures.
"""
import math, os, sys
import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'camo'); T = 2400


def rgb(h): return np.float32([int(h[i:i + 2], 16) for i in (1, 3, 5)])


def noise(seed, sx, sy=None):
    """Soft noise that wraps round at all four edges (made in the frequency domain), mean 0, spread 1."""
    sy = sx if sy is None else sy; r = np.random.default_rng(seed).normal(0, 1, (T, T)).astype(np.float32)
    fy = np.fft.fftfreq(T)[:, None]; fx = np.fft.rfftfreq(T)[None, :]
    g = np.exp(-2 * (np.pi ** 2) * ((sy * fy) ** 2 + (sx * fx) ** 2)); a = np.fft.irfft2(np.fft.rfft2(r) * g, s=(T, T)).astype(np.float32)
    return (a - a.mean()) / (a.std() + 1e-9)


def wblur(a, s):
    """Blur that wraps round the edges."""
    p = int(3 * s) + 2; b = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_WRAP); return cv2.GaussianBlur(b, (0, 0), s)[p:-p, p:-p]


def paste(C, rgbm, alpha, x0, y0):
    """Lay a sprite on the cloth; what runs over an edge comes back in at the other side."""
    h, w = alpha.shape; ys = (y0 + np.arange(h)) % T; xs = (x0 + np.arange(w)) % T; ix = np.ix_(ys, xs)
    a = alpha[..., None]; C[ix] = C[ix] * (1 - a) + rgbm * a


def shade(C, alpha, x0, y0, strength):
    h, w = alpha.shape; ys = (y0 + np.arange(h)) % T; xs = (x0 + np.arange(w)) % T; ix = np.ix_(ys, xs); C[ix] = C[ix] * (1 - strength * alpha[..., None])


# ---------------------------------------------------------------- leaves
def outline(kind, L, rng):
    """The upper half-width of a leaf along its midrib (t = 0 at the stalk, 1 at the tip), in pixels."""
    t = np.linspace(0, 1, 220); W = L * {'ovate': rng.uniform(.24, .31), 'oak': rng.uniform(.25, .32), 'long': rng.uniform(.09, .13), 'round': rng.uniform(.34, .40)}[kind]
    if kind == 'long': w = np.sin(np.pi * t ** .9) ** .8
    elif kind == 'round': w = (np.sin(np.pi * t ** .75)) ** .6 * (1 - .25 * t)
    else: w = (t ** .55) * ((1 - t) ** .85) * 2.25
    if kind == 'oak':
        n = rng.uniform(3.0, 4.2); ph = rng.uniform(0, 6.28); lob = (.5 + .5 * np.sin(2 * np.pi * n * t ** .9 + ph)) ** .42; w = w * (.40 + .60 * lob) * (1 + .05 * np.sin(31 * t + ph))
    else:
        n = rng.integers(14, 22); w = w * (1 - .045 * (((t * n) % 1.0)))            # a fine saw edge
    return t, np.clip(w, 0, None) * W


def leaf(kind, L, col, rng, vein=None, dry=0.0):
    """One leaf as (colour, alpha), midrib from left to right, drawn three times its size and brought down."""
    S = 3; t, wu = outline(kind, L, rng); _, wl = outline(kind, L, rng) if kind == 'oak' else (t, wu * rng.uniform(.9, 1.05))
    bend = rng.uniform(-.10, .10) * L; mid = bend * np.sin(np.pi * t)                 # the midrib is a little bowed
    pad = int(L * .08) + 6; Hh = int(max(wu.max(), wl.max()) + abs(bend)) + pad; Wd = int(L) + 2 * pad
    x = pad + t * L; up = np.stack([x, Hh - mid - wu], 1); lo = np.stack([x, Hh - mid + wl], 1)[::-1]
    stalk = np.float32([[pad - L * .10, Hh + 1.2], [pad, Hh - mid[0] - 1.6], [pad, Hh - mid[0] + 1.6], [pad - L * .10, Hh - 1.2]])
    m = np.zeros((2 * Hh * S, Wd * S), np.uint8); cv2.fillPoly(m, [np.round(np.concatenate([up, lo]) * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    cv2.fillPoly(m, [np.round(stalk * S * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    yy, xx = np.mgrid[0:2 * Hh * S, 0:Wd * S].astype(np.float32); yy /= S; xx /= S; tt = np.clip((xx - pad) / L, 0, 1)
    midy = Hh - np.interp(tt, t, mid); side = yy - midy                                   # below or above the midrib
    half = np.where(side < 0, np.interp(tt, t, wu), np.interp(tt, t, wl)) + 1e-3; across = np.clip(np.abs(side) / half, 0, 1)
    lum = 1.0 + np.where(side < 0, .06, -.06) * (0.3 + .7 * across) + .05 * np.cos(tt * 3.1 + rng.uniform(0, 3))      # the two halves catch the light differently
    g = rng.normal(0, 1, (2 * Hh * S // 8 + 2, Wd * S // 8 + 2)).astype(np.float32); g = cv2.resize(cv2.GaussianBlur(g, (0, 0), 1.6), (Wd * S, 2 * Hh * S), interpolation=cv2.INTER_CUBIC)
    g2 = rng.normal(0, 1, (2 * Hh * S // 3 + 2, Wd * S // 3 + 2)).astype(np.float32); g2 = cv2.resize(cv2.GaussianBlur(g2, (0, 0), 1.0), (Wd * S, 2 * Hh * S), interpolation=cv2.INTER_CUBIC)
    lum = lum + .09 * g / (g.std() + 1e-6) + .045 * g2 / (g2.std() + 1e-6)
    d = cv2.distanceTransform((m > 127).astype(np.uint8), cv2.DIST_L2, 3) / S; lum = lum * (1 - .22 * np.exp(-d / (L * .018)))                  # a darker rim
    colm = np.empty(m.shape + (3,), np.float32); colm[:] = col
    if dry > 0:                                                                          # a dry leaf: browner toward the edge, a few dark specks
        e = np.clip(across * 1.15 - .25, 0, 1)[..., None] * dry; colm = colm * (1 - e) + rgb('#5a3f24') * e
        sp = rng.normal(0, 1, m.shape).astype(np.float32); sp = cv2.GaussianBlur(sp, (0, 0), S * 1.4); lum = lum - .22 * dry * (sp > 1.9 * sp.std())
    colm = colm * lum[..., None]
    v = np.zeros(m.shape, np.uint8); P = lambda a: np.round(np.float32(a) * S * 16).astype(np.int32)
    ribx = pad + t * L; riby = Hh - mid; cv2.polylines(v, [P(np.stack([ribx, riby], 1))], False, 255, max(1, int(round(L / 110 * S))), cv2.LINE_AA, 4)
    k = int(rng.integers(5, 8)) if kind != 'long' else 0
    for i in range(1, k + 1):                                                            # side veins, leaving the midrib toward the tip
        t0 = i / (k + 1.4) * .92; x0 = pad + t0 * L; y0 = Hh - np.interp(t0, t, mid)
        for sgn, wv in ((-1, wu), (1, wl)):
            reach = np.interp(min(1, t0 + .16), t, wv) * .93; s_ = np.linspace(0, 1, 12); px = x0 + s_ * L * .17 + 0 * s_; py = y0 + sgn * reach * (s_ ** .8)
            cv2.polylines(v, [P(np.stack([px, py], 1))], False, 150, max(1, int(round(L / 190 * S))), cv2.LINE_AA, 4)
    v = (v.astype(np.float32) / 255.0)[..., None] * .40; vc = (np.float32(col) * 1.0 + 70) if vein is None else np.float32(vein); colm = colm * (1 - v) + vc * v
    a = cv2.resize(m.astype(np.float32) / 255.0, (Wd, 2 * Hh), interpolation=cv2.INTER_AREA); c = cv2.resize(colm, (Wd, 2 * Hh), interpolation=cv2.INTER_AREA)
    return np.clip(c, 0, 255), a


def turn(c, a, deg, scale=1.0):
    h, w = a.shape; d = int(math.ceil(math.hypot(h, w) * scale)) + 4; M = cv2.getRotationMatrix2D((w / 2, h / 2), deg, scale); M[:, 2] += (d / 2 - w / 2, d / 2 - h / 2)
    pc = cv2.warpAffine(c * a[..., None], M, (d, d), flags=cv2.INTER_CUBIC); pa = np.clip(cv2.warpAffine(a, M, (d, d), flags=cv2.INTER_CUBIC), 0, 1)
    return np.clip(pc / np.maximum(pa, 1e-3)[..., None], 0, 255), pa


def lay_leaf(C, kind, L, col, cx, cy, deg, rng, blur=0.0, shadow=.42, dry=0.0, vein=None, fade=1.0):
    c, a = leaf(kind, L, col, rng, vein, dry); c, a = turn(c, a, deg)
    if blur > 0:
        p = int(3 * blur) + 2; a = cv2.copyMakeBorder(a, p, p, p, p, cv2.BORDER_CONSTANT, value=0); c = cv2.copyMakeBorder(c, p, p, p, p, cv2.BORDER_REPLICATE)
        pc = cv2.GaussianBlur(c * a[..., None], (0, 0), blur); a = cv2.GaussianBlur(a, (0, 0), blur); c = pc / np.maximum(a, 1e-3)[..., None]
    h, w = a.shape; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    if shadow > 0:
        s = cv2.GaussianBlur(cv2.copyMakeBorder(a, 40, 40, 40, 40, cv2.BORDER_CONSTANT, value=0), (0, 0), 10 + blur); shade(C, s, x0 - 40 + 6, y0 - 40 + 9, shadow)
    paste(C, c, a * fade, x0, y0)


# ---------------------------------------------------------------- branches
def grow(rng, x, y, ang, length, th, depth, out, nodes):
    """A branch as a row of short pieces (x0, y0, x1, y1, thickness), with its side twigs."""
    step = 14.0; n = max(3, int(length / step)); a = ang; sway = rng.uniform(-.012, .012)
    for i in range(n):
        f = i / n; t0 = th * (1 - .62 * f); a += sway + rng.normal(0, .035); x1 = x + math.cos(a) * step; y1 = y + math.sin(a) * step
        out.append((x, y, x1, y1, max(1.2, t0))); x, y = x1, y1
        if depth > 0 and i > 2 and rng.random() < (.085 if depth > 1 else .11):
            side = rng.choice([-1, 1]); grow(rng, x, y, a + side * rng.uniform(.45, 1.0), length * rng.uniform(.35, .6) * (1 - .4 * f), t0 * rng.uniform(.5, .68), depth - 1, out, nodes)
        if th < 9 and rng.random() < .30: nodes.append((x, y, a + rng.choice([-1, 1]) * rng.uniform(.5, 1.3)))
    nodes.append((x, y, a))


def lay_branches(C, segs, dark, light, rng, blur=0.0, shadow=.38, tex=None, cap=None):
    m = np.zeros((T, T), np.uint8); hl = np.zeros((T, T), np.uint8); cp = np.zeros((T, T), np.uint8); Q = 16
    for (x0, y0, x1, y1, th) in segs:
        for dx in (-T, 0, T):
            for dy in (-T, 0, T):
                ax, ay, bx, by = x0 + dx, y0 + dy, x1 + dx, y1 + dy
                if max(ax, bx) < -40 or min(ax, bx) > T + 40 or max(ay, by) < -40 or min(ay, by) > T + 40: continue
                cv2.line(m, (int(ax * Q), int(ay * Q)), (int(bx * Q), int(by * Q)), 255, max(1, int(round(th))), cv2.LINE_AA, 4)
                if cap is not None and th > 3.2 and abs(bx - ax) > .8 * abs(by - ay): u = th * .42; cv2.line(cp, (int(ax * Q), int((ay - u) * Q)), (int(bx * Q), int((by - u) * Q)), 255, max(2, int(round(th * .62))), cv2.LINE_AA, 4)
                o = th * .22; cv2.line(hl, (int((ax - o) * Q), int((ay - o) * Q)), (int((bx - o) * Q), int((by - o) * Q)), 255, max(1, int(round(th * .34))), cv2.LINE_AA, 4)
    a = m.astype(np.float32) / 255.0; h = wblur(hl.astype(np.float32) / 255.0, 1.2) * a
    if blur > 0: a = wblur(a, blur); h = wblur(h, blur)
    if shadow > 0: s = np.roll(wblur(a, 9), (14, 10), (0, 1)); C *= (1 - shadow * s)[..., None]
    col = np.empty((T, T, 3), np.float32); col[:] = dark
    if tex is not None: col *= (1 + .11 * tex)[..., None]
    col = col * (1 - .55 * h[..., None]) + np.float32(light) * (.55 * h[..., None]); C[:] = C * (1 - a[..., None]) + col * a[..., None]
    if cap is not None:                                                                  # snow lying along the upper side of a branch, broken here and there
        c = wblur(cp.astype(np.float32) / 255.0, 1.1) * np.clip((cap + .55) * 3, 0, 1); c = np.clip(c * 1.25, 0, 1)[..., None]; C[:] = C * (1 - c) + np.float32([247, 248, 249]) * c


# ---------------------------------------------------------------- trunks
def lay_trunk(C, rng, x0, w0, bark, fissure, lit, lichen=None, seed=0):
    yy = np.arange(T, dtype=np.float32)[:, None]; xx = np.arange(T, dtype=np.float32)[None, :]
    xc = x0 + 46 * np.sin(2 * np.pi * yy / T + rng.uniform(0, 6.28)) + 16 * np.sin(2 * np.pi * 3 * yy / T + rng.uniform(0, 6.28)); hw = w0 * (1 + .10 * np.sin(2 * np.pi * 2 * yy / T + rng.uniform(0, 6.28)))
    dxw = (xx - xc + T / 2) % T - T / 2; n = dxw / hw; a = np.clip((1 - np.abs(n)) * hw / 1.6, 0, 1)
    edge = noise(seed + 1, 3, 26) * .035; a = np.clip((1 - np.abs(n) + edge) * hw / 1.6, 0, 1)                        # the outline of bark is never a ruled line
    r = np.abs(noise(seed + 2, 2.6, 70)); r2 = np.abs(noise(seed + 3, 1.3, 30)); fis = np.clip(1 - r / .55, 0, 1) ** 2.2 * .85 + np.clip(1 - r2 / .4, 0, 1) ** 2 * .35       # long fissures and fine ones
    plate = noise(seed + 4, 9, 46) * .10 + noise(seed + 5, 1.2, 5) * .05
    round_ = np.sqrt(np.clip(1 - n * n, 0, 1)); light = .50 + .62 * np.clip(round_ * (1 - .55 * (n + .25)), 0, 1.2)                 # round, lit from the upper left
    col = np.empty((T, T, 3), np.float32); col[:] = bark; col *= (light * (1 + plate))[..., None]
    f = np.clip(fis, 0, 1)[..., None]; col = col * (1 - f) + np.float32(fissure) * f
    hlm = (np.clip(light - 1.0, 0, 1) * 2.2 * (1 - np.clip(fis * 1.4, 0, 1)))[..., None]; col = col * (1 - hlm) + np.float32(lit) * hlm
    if lichen is not None:
        lm = (np.clip((noise(seed + 6, 22, 30) + .35 * noise(seed + 8, 5, 6) - 1.0) * 2.2, 0, 1) * np.clip(.5 + .5 * noise(seed + 7, 1.6, 2.4), 0, 1))[..., None] * .42; col = col * (1 - lm) + np.float32(lichen) * lm
    s = np.roll(wblur(a, 12), (10, 16), (0, 1)); C *= (1 - .40 * s)[..., None]; C[:] = C * (1 - a[..., None]) + np.clip(col, 0, 255) * a[..., None]


# ---------------------------------------------------------------- the cloths
WOOD = dict(
    ground=['#2a2218', '#463826', '#5f5238', '#3e4429', '#86734f', '#ad966c', '#d6c9a8'],
    trunk=('#75634b', '#17120c', '#cdbf9f', '#8f9478'), branch=('#2a2017', '#a8946e'), branch_far=('#3a2f22', '#7d6c50'),
    green=['#33432a', '#3e4d2d', '#4a5531', '#2a3823', '#585f31', '#3a4a33'], dry=['#7d6540', '#94794c', '#a89264', '#66502f', '#c2b08a', '#8a5f36', '#5a4630'],
    far=['#3a4424', '#57492c', '#6b5634', '#2f351d'], n=(150, 330, 250), dry_share=.68, snow=0.0)
SNOW = dict(
    ground=['#8d9498', '#aab1b5', '#c4cace', '#dfe3e5', '#eef0f1', '#f6f7f7', '#ffffff'],
    trunk=('#b9b4aa', '#2b2824', '#f4f2ec', '#d9dcd8'), branch=('#2c2824', '#b9b0a2'), branch_far=('#7d7c7a', '#c9c9c6'),
    green=['#5b6652', '#6f786a', '#4a5546'], dry=['#9c8463', '#b9a585', '#8a7558', '#cfc2a6', '#a58a66'],
    far=['#b4babc', '#c8cdd0', '#a2a9ad'], n=(70, 150, 110), dry_share=.85, snow=1.0)


def cloth(P, seed, name):
    rng = np.random.default_rng(seed); C = np.empty((T, T, 3), np.float32); g = [rgb(c) for c in P['ground']]
    # the ground: what lies out of focus behind the wood
    f1 = noise(seed + 10, 150, 110); f2 = noise(seed + 11, 60, 44); f3 = noise(seed + 12, 24, 18); v = f1 * .62 + f2 * .30 + f3 * .14
    q = np.clip((v - v.min()) / (v.max() - v.min()), 0, 1) * (len(g) - 1.001); i = q.astype(int); fr = (q - i)[..., None]; G = np.stack(g); C[:] = G[i] * (1 - fr) + G[i + 1] * fr
    C *= (1 + .05 * noise(seed + 13, 5, 4))[..., None]
    for k in range(P['n'][0]):                                                           # far leaves, soft
        col = rgb(P['far'][rng.integers(len(P['far']))]) * rng.uniform(.85, 1.15)
        lay_leaf(C, rng.choice(['ovate', 'oak', 'round']), rng.uniform(120, 250), col, rng.uniform(0, T), rng.uniform(0, T), rng.uniform(0, 360), rng, blur=rng.uniform(4, 8), shadow=.18, fade=.8)
    bt = noise(seed + 20, 1.5, 1.5)
    segs, nodes_far = [], []
    for k in range(11): grow(rng, rng.uniform(0, T), rng.uniform(0, T), rng.uniform(0, 6.28), rng.uniform(700, 1300), rng.uniform(8, 15), 3, segs, nodes_far)
    capn = noise(seed + 21, 60, 34) if P['snow'] > 0 else None
    lay_branches(C, segs, rgb(P['branch_far'][0]), rgb(P['branch_far'][1]), rng, blur=2.4, shadow=.22, tex=bt)
    tr = [rgb(c) for c in P['trunk']]
    for k, (x0, w0) in enumerate(((rng.uniform(250, 520), rng.uniform(150, 190)), (rng.uniform(1250, 1500), rng.uniform(105, 135)), (rng.uniform(1950, 2150), rng.uniform(62, 84)))):
        lay_trunk(C, rng, x0, w0, tr[0] * rng.uniform(.9, 1.08), tr[1], tr[2], tr[3], seed + 30 + 10 * k)
    def leaves(nodes, n, sizes, shadow, softly=0.0):
        soft = lambda: (rng.uniform(1.0, 2.6) if rng.random() < softly else 0.0)
        for k in range(n):
            if nodes and rng.random() < .72:
                x, y, a = nodes[rng.integers(len(nodes))]; d = rng.uniform(20, 70); deg = -math.degrees(a) + rng.uniform(-35, 35); L = rng.uniform(*sizes); cx = x + math.cos(a) * (d + L * .45); cy = y + math.sin(a) * (d + L * .45)
            else: cx, cy, deg, L = rng.uniform(0, T), rng.uniform(0, T), rng.uniform(0, 360), rng.uniform(*sizes)
            if rng.random() < P['dry_share']:
                col = rgb(P['dry'][rng.integers(len(P['dry']))]) * rng.uniform(.9, 1.1); lay_leaf(C, rng.choice(['oak', 'ovate', 'oak', 'round']), L, col, cx, cy, deg, rng, blur=soft(), shadow=shadow, dry=rng.uniform(.3, .8), vein=np.clip(col * .62, 0, 255))
            else:
                col = rgb(P['green'][rng.integers(len(P['green']))]) * rng.uniform(.9, 1.12); lay_leaf(C, rng.choice(['ovate', 'ovate', 'oak', 'long', 'round']), L, col, cx, cy, deg, rng, blur=soft(), shadow=shadow, vein=np.clip(col * 1.2 + 34, 0, 255))
    leaves(nodes_far, P['n'][1], (70, 165), .30, .45)
    segs, nodes = [], []
    for k in range(8): grow(rng, rng.uniform(0, T), rng.uniform(0, T), rng.uniform(0, 6.28), rng.uniform(900, 1700), rng.uniform(13, 26), 3, segs, nodes)
    for k in range(70): grow(rng, rng.uniform(0, T), rng.uniform(0, T), rng.uniform(0, 6.28), rng.uniform(120, 420), rng.uniform(2.2, 5), 1, segs, [])                 # loose twigs
    lay_branches(C, segs, rgb(P['branch'][0]), rgb(P['branch'][1]), rng, shadow=.40, tex=bt, cap=capn)
    leaves(nodes, P['n'][2], (95, 205), .36, .12)
    if P['snow'] > 0:                                                                    # snow fallen over it: soft drifts with a powdery edge, a little blue in their shade
        s = noise(seed + 60, 80, 50) * .75 + noise(seed + 61, 26, 17) * .38 + noise(seed + 63, 2.2, 1.8) * .10; m = wblur(np.clip((s - .50) * 2.6, 0, 1), 3.0) * .93
        sh = np.roll(wblur(m, 12), (10, 6), (0, 1)); cool = np.clip(sh - m, 0, 1)[..., None]; C[:] = C * (1 - .14 * cool) + np.float32([-4, -1, 6]) * cool
        sn = np.empty((T, T, 3), np.float32); sn[:] = rgb('#f8f9f9'); sn *= (1 - .035 * np.clip(noise(seed + 62, 34, 24), -1, 1) - .02 * np.clip(noise(seed + 64, 1.2, 1.2), -1, 1))[..., None]; sn[..., 0] *= .988
        C[:] = C * (1 - m[..., None]) + sn * m[..., None]
    C = np.clip(C, 0, 255); L_ = (C @ np.float32([.299, .587, .114]))[..., None]; C = L_ + (C - L_) * (.80 if P['snow'] == 0 else .9)
    if P['snow'] == 0: x = C / 255.0; C = 255.0 * np.clip(x + .16 * (x - .42) * (1 - np.abs(2 * x - 1)), 0, 1)                       # a little more depth between dark and light
    C = np.clip(C, 0, 255); out = os.path.join(OUT, name); os.makedirs(OUT, exist_ok=True)
    cv2.imwrite(out + '.png', C[..., ::-1].astype(np.uint8)); cv2.imwrite(out + '-small.jpg', cv2.resize(C[..., ::-1], (800, 800), interpolation=cv2.INTER_AREA).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 90]); print(out + '.png', flush=True)


if __name__ == '__main__':
    which = sys.argv[1:] or ['wood', 'snow']
    if 'wood' in which: cloth(WOOD, 7, 'tree-camo')
    if 'snow' in which: cloth(SNOW, 7, 'tree-camo-snow')
