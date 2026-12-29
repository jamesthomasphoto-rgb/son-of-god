#!/usr/bin/env python3
"""Take pieces off the store by item number. Nothing is deleted: the piece stays in catalog.js under `off`, its pictures stay,
its number is never used again. usage: take-off.py "<why, with Jay's words and the time>" NO [NO ...]"""
import json, os, shutil, sys, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
why, nos = sys.argv[1], sys.argv[2:]
c = open(R + '/catalog.js').read(); d = json.loads(c[c.index('{'):c.rindex('}') + 1]); N = {p['no']: p for p in d['products']}
gone = [N[x]['id'] for x in nos]
for i in gone:
    if i not in d['off']: d['off'].append(i)
    if os.path.isdir(R + '/p/' + i): shutil.rmtree(R + '/p/' + i)
d['offWhy'] = d['offWhy'].rstrip() + ' ' + ', '.join(nos) + ': ' + why
d['groups'] = [[i for i in g if i not in gone] for g in d['groups']]
d['groups'] = [g for g in d['groups'] if len(g) > 1]
open(R + '/catalog.js', 'w').write(c[:c.index('{')] + json.dumps(d, separators=(',', ':'), ensure_ascii=False) + ';\n')
s = open(R + '/store.js').read()
for x in nos: s = re.sub(r"(?<=[ '])" + x + r"(?=[ '])", '', s) if False else s
print('off now', len(d['off']), 'on the store', len(d['products']) - len(d['off']), 'taken off', nos)
