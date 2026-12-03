"""Pack translations into site/vi/<exam>.json (only fields the site uses)."""
import json, glob, os, collections
os.makedirs('/home/claude/site/vi', exist_ok=True)
by = collections.defaultdict(dict)
for f in sorted(glob.glob('/home/claude/work/trans/parts/*.json')):
    eid = os.path.basename(f).split('_')[0]
    try:
        d = json.load(open(f))
    except Exception as e:
        print('skip', f, e); continue
    by[eid].update(d.get('items', d))
keep = ('qv', 'ov', 'ex', 'ev', 'evv', 'voc')
for eid, items in sorted(by.items()):
    out = {k: {f: v[f] for f in keep if f in v} for k, v in items.items()}
    json.dump(out, open(f'/home/claude/site/vi/{eid}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(eid, len(out))
