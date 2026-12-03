"""Usage: python3 merge_trans.py EXAM_ID  -> merges /home/claude/work/trans/parts/EXAM_ID_*.json into /home/claude/work/trans/EXAM_ID.json"""
import json, glob, sys
eid = sys.argv[1]
items = {}
for f in sorted(glob.glob(f'/home/claude/work/trans/parts/{eid}_*.json')):
    d = json.load(open(f))
    items.update(d.get('items', d))
json.dump({'exam': eid, 'items': items}, open(f'/home/claude/work/trans/{eid}.json', 'w'), ensure_ascii=False, indent=1)
print(f'{eid}: merged {len(items)} items')
