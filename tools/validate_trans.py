"""Usage: python3 validate_trans.py EXAM_ID  -> checks /home/claude/work/trans/EXAM_ID.json"""
import json, re, sys
eid = sys.argv[1]
task = json.load(open(f'/home/claude/work/tasks/{eid}.json'))
try:
    out = json.load(open(f'/home/claude/work/trans/{eid}.json'))
except Exception as e:
    sys.exit(f'CANNOT READ OUTPUT: {e}')
items = out.get('items', out)
norm = lambda s: re.sub(r'[\s　【】]', '', s)
errs = []
keys = []
for sec in task['sections']:
    qs = sec.get('questions') or [(q, g) for g in sec.get('groups', []) for q in g['questions']]
    for x in qs:
        q, g = (x if isinstance(x, tuple) else (x, None))
        k = q['key']; keys.append(k)
        it = items.get(k)
        if not it: errs.append(f'{k}: missing'); continue
        if not isinstance(it.get('qv'), str) or (not it['qv'].strip() and sec['sid'] != 'G3'):
            errs.append(f'{k}: qv missing')
        ov = it.get('ov')
        if not isinstance(ov, list) or len(ov) != 4 or not all(isinstance(o, str) and o.strip() for o in ov):
            errs.append(f'{k}: ov must be 4 non-empty strings')
        if not isinstance(it.get('ex'), str) or not it['ex'].strip():
            errs.append(f'{k}: ex missing')
        if g is not None:
            ev = it.get('ev')
            if not isinstance(ev, list) or not ev or not all(isinstance(e, str) and e.strip() for e in ev):
                errs.append(f'{k}: ev must be a non-empty list of quotes'); continue
            P = norm(g['passage'] + q['q'])
            for e in ev:
                if norm(e) not in P:
                    errs.append(f'{k}: quote not found verbatim in passage/question: {e[:40]}')
            if not isinstance(it.get('evv'), str) or not it['evv'].strip():
                errs.append(f'{k}: evv missing')
            voc = it.get('voc')
            if not isinstance(voc, list) or len(voc) < 2 or not all(isinstance(v, list) and len(v) == 3 for v in voc):
                errs.append(f'{k}: voc must be a list of [word, reading, meaning] (at least 2)')
extra = set(items) - set(keys)
if extra: errs.append(f'unexpected keys: {sorted(extra)[:5]}')
print(f'{eid}: {len(keys)} questions, {len(errs)} problems')
for e in errs[:40]: print('  ', e)
sys.exit(1 if errs else 0)
