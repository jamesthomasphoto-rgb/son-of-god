#!/usr/bin/env python3
"""Shared pieces: ONE record, both sites written from it at release.

12/28, James: "they need to be synced. So if I edit the clothes on one, they update on the other."

The record is /mnt/project-files/silenzio/pieces.json (kept by the Silenzio side; one entry per
piece, keyed by item number: name, colour, description "line", pictures, Club Issue flag and order).
It is PRIVATE: it also holds pieces that are not for any store (held back, reference photos, first
looks). It is never copied into this repo. This script writes into catalog.js only

  - the pieces that are already on this store (matched by item number), and
  - the full-store pieces named in NEW below,

and never a piece from the sections in NEVER.

What it writes for a shared piece: its name, its details (the record's "line", one sentence per
row, internal notes dropped), and "club": its place in the Club Issue (absent = not in it). The small
crown marker on the store is drawn from "club", so a piece added to or taken off the Club Issue
changes its marker at the next release.

An edit to a shared piece is made in the record, then BOTH sites are written from it in the same pass:

  silenzio repo:    python3 /mnt/project-files/silenzio/tools-sync-pieces.py
  this repo:        python3 brand/sync-pieces.py --write && python3 brand/make-piece-pages.py --write

Pictures: a new piece takes <pics>/<NO>.jpg (and <NO>-back.jpg) through brand/sync-shared.py.
A Club Issue picture that changes on the Silenzio side is saved by that side to
/mnt/project-files/silenzio/products/ by item number and laid in with brand/sync-shared.py.

  python3 brand/sync-pieces.py [--write] [--record FILE] [--pics DIR]
"""
import json, os, re, sys, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RECORD = '/mnt/project-files/silenzio/pieces.json'
PICS = '/mnt/project-files/son-of-god/full-store-pictures'
NEVER = ('Held back', 'Realistic pictures', 'Asked for, first looks')
NOTE = re.compile(r'site store|kept here|added Dec|Members.? issue|comes next|^Shown ', re.I)
HEX = {'black': '#0f0d0d', 'oxblood': '#4a1318', 'ivory': '#efe9df', 'gold': '#b8975a'}

# full-store pieces put on this store 12/28 (v4.28). What the record does not hold (id, style code, type, sizes) is set here.
ONE = ['One size']; MEN = ['S', 'M', 'L', 'XL', 'XXL']
NEW = {
 'G01': dict(id='sz-signet-ring', story='Gold signet ring.', code='SZ-AC-018', cat='Accessories', sizes=['7', '8', '9', '10', '11', '12'], fit='Oval signet', fabric='Gold'),
 'G02': dict(id='sz-lighter', story='Black lacquer lighter.', code='SZ-AC-019', cat='Accessories', sizes=ONE, fit='Flip top', fabric='Black lacquer, fine gold line'),
 'G03': dict(id='sz-playing-cards', story='One deck of cards.', code='SZ-AC-020', cat='Accessories', sizes=ONE, fit='One deck', fabric='Black box, oxblood backs'),
 'G04': dict(id='sz-towel', story='Oxblood towel.', code='SZ-AC-021', cat='Accessories', sizes=ONE, fit='Large', fabric='Cotton terry'),
 'G05': dict(id='sz-club-sock', story='Rib crew sock, black or ivory.', code='SZ-AC-022', cat='Accessories', sizes=ONE, fit='Crew', fabric='Rib knit'),
 'U06': dict(id='sz-dad-cap', story='Ivory dad cap.', code='SZ-AC-023', cat='Accessories', sizes=ONE, fit='Soft, unstructured', fabric='Washed twill'),
 'U08': dict(id='sz-trucker-cap', story='Trucker cap, black or oxblood.', code='SZ-AC-024', cat='Accessories', sizes=ONE, fit='Foam front, mesh sides', fabric='Foam and mesh'),
 'W31': dict(id='sz-crown-rose-watch-cap', story='Crowns and roses on a watch cap.', code='SZ-AC-025', cat='Accessories', sizes=ONE, fit='Cuffed', fabric='Rib knit'),
 'W34': dict(id='sz-cap-set', mode='padtop', story='Four takes on one cap.', code='SZ-AC-026', cat='Accessories', sizes=ONE, fit='Cuffed', fabric='Rib knit'),
 'U10': dict(id='sz-w-crop-tank', story='Cropped rib tank, black or ivory.', code='SZ-TK-003', cat='Tees & tops', sizes=['XS', 'S', 'M', 'L', 'XL'], fit='Cropped', fabric='Rib knit'),
 'U13': dict(id='sz-swim-short-black', story='Black swim short.', code='SZ-SH-008', cat='Bottoms', sizes=MEN, fit='Mid length', fabric='Quick-dry nylon'),
 'U14': dict(id='sz-long-baggy-short', story='Long baggy short in black.', code='SZ-SH-009', cat='Bottoms', sizes=MEN, fit='Long and wide, below the knee', fabric='Heavyweight fleece'),
}
# the order of two pieces he named: W24, the pair he likes, stands ahead of W36
AHEAD = [('W24', 'W36')]
# pieces whose picture on this store is not the one the record describes: the name is synced, the words stay with the picture shown here
# U11: the store shows the plain string bikini, the record describes the crowns-and-roses one. U15: the store shows our tree camo (v4.25).
KEEP_DETAILS = ('U11', 'U15')

def sentences(line):
    out = [s.strip().rstrip('.') for s in re.split(r'(?<=[.])\s+', line or '') if s.strip()]
    return [s for s in out if not NOTE.search(s)]

def colour(c):
    parts = [x.strip() for x in c.split(',')]
    label = parts[0] if len(parts) == 1 else parts[0] + ' and ' + ' and '.join(x.lower() for x in parts[1:])
    return [label, HEX.get(parts[0].lower().split(' ')[0], '#0f0d0d')]

def main(argv):
    write = '--write' in argv
    rec = argv[argv.index('--record') + 1] if '--record' in argv else RECORD
    pics = argv[argv.index('--pics') + 1] if '--pics' in argv else PICS
    R = json.load(open(rec))['pieces']
    path = os.path.join(ROOT, 'catalog.js')
    src = open(path).read()
    head, body, tail = src[:src.index('{')], src[src.index('{'):src.rindex('}') + 1], src[src.rindex('}') + 1:]
    C = json.loads(body)
    by = {p['no']: p for p in C['products']}
    off = set(C.get('off', []))
    changed, added, skipped = [], [], []
    for r in R:
        no = r['no']
        if r.get('fullStoreSection') in NEVER:
            skipped.append(no); continue
        p = by.get(no)
        if p is None and no not in NEW:
            skipped.append(no); continue
        if p is not None and p['id'] in off:
            continue
        det = sentences(r.get('line'))
        if p is None:
            n = NEW[no]; col = colour(r['colour'])
            p = dict(id=n['id'], line='sz', code=n['code'], name=r['name'], cat=n['cat'], colour=col, sizes=n['sizes'], fit=n['fit'],
                     fabric=n['fabric'], details=det, art=det[-1] if det else '', story='', img=[n['id'] + '-p'], photo=n['id'] + '-p',
                     photo2='', close='', no=no)
            p['story'] = n['story']
            front = os.path.join(pics, no + '.jpg'); back = os.path.join(pics, no + '-back.jpg')
            if not os.path.exists(front):
                print('NO PICTURE, left off:', no); skipped.append(no); continue
            if write:
                subprocess.check_call([sys.executable, os.path.join(ROOT, 'brand/sync-shared.py'), front, n['id'] + '-p', n.get('mode', 'pad')])
                if os.path.exists(back):
                    subprocess.check_call([sys.executable, os.path.join(ROOT, 'brand/sync-shared.py'), back, n['id'] + '-o-p', 'pad'])
            have = set(C['have']); have.add(n['id'] + '-p')
            if os.path.exists(back):
                p['photo2'] = n['id'] + '-o-p'; p['photo2Drawn'] = 1; have.add(n['id'] + '-o-p')
            C['have'] = sorted(have)
            last = max(i for i, x in enumerate(C['products']) if x['line'] == 'sz')
            C['products'].insert(last + 1, p); by[no] = p
            added.append(no + ' ' + r['name'])
        else:
            was = (p['name'], list(p['details']), p.get('club'), p.get('unisex'))
            p['name'] = r['name']
            keep = [d for d in p['details'] if not re.match(r'Club Issue [A-Z]\d+$', d)]
            if no not in KEEP_DETAILS and det and [d.lower() for d in det] != [d.lower() for d in keep]:
                p['details'] = det
            else:
                p['details'] = keep
            now = (p['name'], list(p['details']), r.get('clubIssueOrder') if r.get('clubIssue') else None, 1 if r.get('unisex') else None)
            if was != now:
                changed.append('%s %s: %s' % (no, p['id'], '; '.join(x for x in [
                    ('name "%s" -> "%s"' % (was[0], now[0])) if was[0] != now[0] else '',
                    ('details %s -> %s' % (was[1], now[1])) if was[1] != now[1] else '',
                    ('club %s -> %s' % (was[2], now[2])) if was[2] != now[2] else '',
                    ('unisex %s -> %s' % (was[3], now[3])) if was[3] != now[3] else ''] if x)))
        if r.get('unisex'):
            p['unisex'] = 1                      # worn by anyone: shown in Women's and in Streetwear, one item, one number
        else:
            p.pop('unisex', None)
        if r.get('clubIssue'):
            p['club'] = r.get('clubIssueOrder') or 99
        else:
            p.pop('club', None)
    for a, b in AHEAD:
        ids = [x['no'] for x in C['products']]
        if a in ids and b in ids and ids.index(a) > ids.index(b):
            x = C['products'].pop(ids.index(a)); C['products'].insert([y['no'] for y in C['products']].index(b), x)
            changed.append('%s moved ahead of %s' % (a, b))
    print('\n'.join(['CHANGED %d' % len(changed)] + changed + ['ADDED %d' % len(added)] + added + ['NOT WRITTEN (not for the store) %d: %s' % (len(skipped), ' '.join(skipped))]))
    print('Club Issue pieces on the store:', sum(1 for p in C['products'] if p.get('club')))
    if write:
        open(path, 'w').write(head + json.dumps(C, ensure_ascii=False, separators=(',', ':')) + tail)
        print('catalog.js written')
    else:
        print('dry run: nothing written (add --write)')

if __name__ == '__main__':
    main(sys.argv[1:])
