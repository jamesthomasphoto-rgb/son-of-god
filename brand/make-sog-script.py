#!/usr/bin/env python3
"""The one source of the house name "Son of God" in the Silenzio script (v4.18, 12/28).

Run:  python3 brand/make-sog-script.py        (needs: fonttools, skia-pathops)
Writes assets/logo/sz/sog-script.svg (the master, for large sizes) and
       assets/logo/sz/sog-script-small.svg (same drawing, heavier hairlines, for small sizes and cloth).

How the mark is made, so that nobody redraws it:
  * The letters are the real outlines of Imperial Script (Google Fonts, SIL Open Font License, the file beside this one).
  * They are stretched 1.4 wide and leaned 55.8 degrees: the same setting as the Silenzio script.
  * His word, 12/28: "it flows together as one print. Like one thing... they need to connect."
    - "Son" and "of" keep a small word space (so they read as two words) and the exit stroke of the n is carried
      across it into the o, the same way the font joins letters inside a word.
    - The exit stroke of the f is carried further to the right (a smooth shear of that one stroke, no redrawing)
      until it runs into the bowl of the G. The G stands 55 units further off so the loop of the f clears it.
  * All letters are merged into one outline (no overlapping pieces), then thickened evenly by a stroke of the same gold.
Change a number here, run it, and every use changes with it. Never edit the SVG by hand.
"""
import math, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
import pathops

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TT = TTFont(os.path.join(HERE, 'ImperialScript-Regular.ttf'))
GS, HM, CM = TT.getGlyphSet(), TT['hmtx'], TT.getBestCmap()

STRETCH = 1.4                                  # as the Silenzio script
LEAN = math.tan(math.radians(55.8))            # as the Silenzio script
GOLD = '#C9A56A'                               # the house gold
SPACE_SON_OF = 110                             # a small word space, so Son and of still read as two words
N_REACH = 110                                  # the exit stroke of the n is carried right by the same amount, so it still runs into the o
SPACE_OF_GOD = 55                              # the G stands off so the loop of the f clears its top loop
F_REACH = 135                                  # how far the exit stroke of the f is carried right, font units
WEIGHT = 13                                    # even thickening, large sizes
WEIGHT_SMALL = 26                              # even thickening, small sizes and cloth

def layout():
    seq = [('S', 0), ('o', 0), ('n', 0), ('o', SPACE_SON_OF), ('f', 0), ('G', SPACE_OF_GOD), ('o', 0), ('d', 0)]
    out, x = [], 0
    for ch, dx in seq:
        g = CM[ord(ch)]; x += dx; out.append((g, x)); x += HM[g][0]
    return out

def f_joined():
    """the f, with its exit stroke sheared further right so it meets the G"""
    rp = RecordingPen(); GS['f'].draw(rp)
    out = RecordingPen(); ci = -1
    y0, y1 = 20.0, 174.0
    def w(pt):
        x, y = pt
        if ci == 0 and x >= 165 and 10 <= y <= 200:
            u = min(1.0, max(0.0, (y - y0) / (y1 - y0)))
            return (x + F_REACH * u, y)
        return pt
    for op, args in rp.value:
        if op == 'moveTo': ci += 1
        out.value.append((op, tuple(w(a) for a in args)))
    return out

def n_joined():
    """the n of Son, with its exit stroke sheared further right so it still meets the o across the word space"""
    rp = RecordingPen(); GS['n'].draw(rp)
    out = RecordingPen()
    y0, y1 = 0.0, 172.0
    def w(pt):
        x, y = pt
        if x >= 245 and y <= 176 and (x >= 290 or y <= 40):
            u = min(1.0, max(0.0, (y - y0) / (y1 - y0)))
            return (x + N_REACH * u, y)
        return pt
    for op, args in rp.value:
        out.value.append((op, tuple(w(a) for a in args)))
    return out

def draw(pen):
    for g, x in layout():
        tp = TransformPen(pen, (STRETCH, 0, LEAN, -1, STRETCH * x, 0))
        if g == 'f': f_joined().replay(tp)
        elif g == 'n' and N_REACH: n_joined().replay(tp)
        else: GS[g].draw(tp)

def svg(weight, color=GOLD):
    p = pathops.Path(); draw(p.getPen(glyphSet=GS)); p.simplify(fix_winding=True, keep_starting_points=False)
    sp = SVGPathPen(GS, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.')); p.draw(sp)
    bp = BoundsPen(GS); draw(bp); x0, y0, x1, y1 = bp.bounds
    pad = weight / 2 + 6
    vb = (x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.1f %.1f %.1f %.1f" role="img" aria-label="Son of God">'
            '<path fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round" stroke-linecap="round" d="%s"/></svg>\n'
            % (vb + (color, color, weight, sp.getCommands()))), vb

def trial(son_of, n_reach, of_god, f_reach, weight):
    global SPACE_SON_OF, N_REACH, SPACE_OF_GOD, F_REACH
    keep = (SPACE_SON_OF, N_REACH, SPACE_OF_GOD, F_REACH)
    SPACE_SON_OF, N_REACH, SPACE_OF_GOD, F_REACH = son_of, n_reach, of_god, f_reach
    try: return svg(weight)
    finally: SPACE_SON_OF, N_REACH, SPACE_OF_GOD, F_REACH = keep

if __name__ == '__main__':
    for name, w in (('sog-script.svg', WEIGHT), ('sog-script-small.svg', WEIGHT_SMALL)):
        s, vb = svg(w)
        open(os.path.join(ROOT, 'assets/logo/sz', name), 'w').write(s)
        print(name, 'viewBox %.1f x %.1f' % (vb[2], vb[3]), len(s), 'bytes')
