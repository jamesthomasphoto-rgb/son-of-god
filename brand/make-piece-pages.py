#!/usr/bin/env python3
"""Keeps what a SENT LINK shows in step with catalog.js (written December 28, 2026, v4.26).

For every piece of the store it looks after two things:
  - assets/share/<id>.jpg   the picture a phone shows when the link of the piece is sent: 1200 x 630, cut from the middle of the piece's
                            own product photo (the same cut the store has always used). Made when it is missing, made again when the
                            product photo has changed since.
  - p/<id>/index.html       the page the link opens. Its title, its one-line description and its picture come from catalog.js. A page
                            is written when it is missing or when its words no longer say what the catalogue says; the store's own code
                            then draws the piece into it, as it does on every page.
Collections (c/<id>/) get their one-line description refreshed the same way. Nothing else in the store is touched, no piece is renamed.

Run from the store's folder:   python3 brand/make-piece-pages.py            (says what it would do)
                               python3 brand/make-piece-pages.py --write    (does it)
"""
import html, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
WRITE = '--write' in sys.argv
C = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('./catalog.js');console.log(JSON.stringify(window.SOG_CATALOG))"]))
HAVE = set(C['have']); LINES = C['lines']; e = lambda s: html.escape(s, quote=True)
low = lambda s: s if s[:3].isupper() else s[0].lower() + s[1:]


def title(p): return '%s, %s · Son of God®' % (p['name'], p['colour'][0])      # v4.27: one brand, so the title names the piece and the brand, no line between them
def words(p):
    return '%s %s: %s, %s. Son of God, Drop 01.' % (p['story'], p['colour'][0], low(p['fabric']), low(p['fit']))
def photo(p): return p['photo'] if p.get('photo') and p['photo'] in HAVE and os.path.exists('assets/img/%s.jpg' % p['photo']) else ''
def meta(t, tag): m = re.search(r'<meta %s content="([^"]*)">' % re.escape(tag), t); return html.unescape(m.group(1)) if m else None
def put(t, tag, val): t, n = re.subn(r'<meta %s content="[^"]*">' % re.escape(tag), lambda m: '<meta %s content="%s">' % (tag, e(val)), t); assert n == 1, tag; return t


# ---------------------------------------------------------------- the pictures of a sent link
def cut(p):
    from PIL import Image
    s = Image.open('assets/img/%s.jpg' % photo(p)).convert('RGB'); r = max(1200 / s.width, 630 / s.height); s = s.resize((round(s.width * r + .4), round(s.height * r + .4)), Image.LANCZOS)
    x, y = (s.width - 1200) // 2, (s.height - 630) // 2; return s.crop((x, y, x + 1200, y + 630))

def differs(a, path):
    """True when the picture on disk no longer shows what the product photo shows: judged by the part that differs most, so a small mark that changed counts."""
    from PIL import Image
    import numpy as np
    b = Image.open(path).convert('L')
    if b.size != (1200, 630): return True, 999
    d = np.abs(np.asarray(a.convert('L'), 'float32') - np.asarray(b, 'float32'))[:600].reshape(10, 60, 20, 60).mean(axis=(1, 3)); return d.max() > 9, float(d.max())

share = {}; made = []; C['products'] = [p for p in C['products'] if p['id'] not in set(C.get('off', []))]      # pieces that are off the store get no page and no picture
for p in C['products']:
    path = 'assets/share/%s.jpg' % p['id']
    if not photo(p):
        if os.path.exists(path): share[p['id']] = path
        continue
    a = cut(p); new = not os.path.exists(path); ch, most = (True, 0) if new else differs(a, path)
    if ch:
        made.append('%s %s (%s)' % (p['no'], p['id'], 'new' if new else 'photo changed, most %.0f' % most))
        if WRITE: os.makedirs('assets/share', exist_ok=True); a.save(path, quality=86, optimize=True, progressive=True)
    if os.path.exists(path) or WRITE: share[p['id']] = path
print('%d shared-link pictures %s:' % (len(made), 'made' if WRITE else 'to make')); print('  ' + '\n  '.join(made) if made else '  none')

# ---------------------------------------------------------------- the pages
FRAME = open('p/sog-official-hoodie/index.html', encoding='utf-8').read(); FID = 'sog-official-hoodie'
def page(p):
    """The page of a piece, from the frame every page shares: its own words and picture in the head, the piece itself drawn by the store's code."""
    t = FRAME; d = words(p); img = '../../' + share.get(p['id'], 'assets/og.jpg' + (re.search(r'assets/og\.jpg(\?v=\d+)', open('index.html').read()) or [0, ''])[1])
    t = re.sub(r'<title>.*?</title>', lambda m: '<title>%s</title>' % e(title(p)), t, count=1)
    for tag, val in (('name="description"', d), ('property="og:title"', title(p)), ('property="og:description"', d), ('property="og:image"', img), ('name="twitter:image"', img)): t = put(t, tag, val)
    for a, b in (('window.SOG_AT="p/%s"' % FID, 'window.SOG_AT=%s' % json.dumps('p/' + p['id'])), ('href="p/%s/#app"' % FID, 'href="p/%s/#app"' % p['id'])): assert t.count(a) == 1, a; t = t.replace(a, b)
    ld = {'@context': 'https://schema.org', '@type': 'Product', 'name': p['name'], 'description': d, 'sku': p['no'], 'color': p['colour'][0], 'material': p['fabric'], 'category': p['cat'],
          'image': ['assets/img/%s.jpg' % i for i in [p['img'][0], photo(p)] if i and i in HAVE and os.path.exists('assets/img/%s.jpg' % i)], 'brand': {'@type': 'Brand', 'name': 'Son of God'}}
    t, n = re.subn(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "Product".*?</script>', lambda m: '<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False).replace('</', '<\\/'), t, flags=re.S); assert n == 1, 'product data'
    t, n = re.subn(r'<main id="app" tabindex="-1"[^>]*>.*?</main>', '<main id="app" tabindex="-1"></main>', t, flags=re.S); assert n == 1, 'main'
    assert FID not in t, 'the frame still names its own piece'; return t

wrote = []; fixed = []
for p in C['products']:
    path = 'p/%s/index.html' % p['id']; want = '../../' + share[p['id']] if p['id'] in share else None
    if not os.path.exists(path): why = 'new'
    else:
        t = open(path, encoding='utf-8').read(); tt = html.unescape(re.search(r'<title>(.*?)</title>', t).group(1))
        why = 'words changed' if (tt, meta(t, 'name="description"')) != (title(p), words(p)) else ''
        if not why and want and meta(t, 'property="og:image"') != want:
            fixed.append(p['no'] + ' ' + p['id'])
            if WRITE: open(path, 'w', encoding='utf-8').write(put(put(t, 'property="og:image"', want), 'name="twitter:image"', want))
    if why:
        wrote.append('%s %s (%s)' % (p['no'], p['id'], why))
        if WRITE: os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'w', encoding='utf-8').write(page(p))
print('%d pages %s:' % (len(wrote), 'written' if WRITE else 'to write')); print('  ' + '\n  '.join(wrote) if wrote else '  none')
print('%d pages given their own shared-link picture: %s' % (len(fixed), ', '.join(fixed) or 'none'))
for c in C['collections']:
    path = 'c/%s/index.html' % c['id']
    if not os.path.exists(path): continue
    t = open(path, encoding='utf-8').read(); d = '%s %d pieces from %s, Drop 01.' % (c['text'], len(c['items']), LINES[c['line']]['name'])
    if meta(t, 'name="description"') != d:
        print('collection %s: its line now reads "%s"' % (c['id'], d))
        if WRITE: open(path, 'w', encoding='utf-8').write(put(put(t, 'name="description"', d), 'property="og:description"', d))
