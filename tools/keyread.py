# Reading (読解) answers from the key, two independent ways.
import re, html, json, pdfplumber
Z = str.maketrans('０１２３４５６７８９', '0123456789')
KEY = '/home/claude/extract/JLPTN3/ĐÁP ÁN JLPT N3 (update 27.10.2026).pdf'

def from_words(pages):
    """pages: list of lists of (x, ymid, text). Returns {exam: {q: a}}"""
    out = {}
    for words in pages:
        heads = sorted([(y, re.search(r'(\d{1,2})/(\d{4})', t)) for x, y, t in words if re.fullmatch(r'\d{1,2}/\d{4}', t)], key=lambda h: h[0])
        for k, (hy, m) in enumerate(heads):
            eid = f'{m.group(2)}-{int(m.group(1)):02d}'
            ny = heads[k + 1][0] if k + 1 < len(heads) else 1e9
            blk = [w for w in words if hy < w[1] < ny]
            dok = [w for w in blk if '読解' in w[2]]
            cho = [w for w in blk if '聴解' in w[2]]
            if not dok: continue
            y0 = dok[0][1]; xlim = cho[0][0] - 5 if cho else 250
            rows = {}
            for x, y, t in blk:
                t2 = t.translate(Z)
                if y > y0 + 3 and x < xlim and re.fullmatch(r'\d{1,2}', t2):
                    rows.setdefault(round(y), []).append((x, int(t2)))
            ans = {}
            for y, r in rows.items():
                r.sort()
                i = 0
                while i < len(r) - 1:
                    (x, q), (x2, a) = r[i], r[i + 1]
                    if q >= 20 and 1 <= a <= 4 and 20 < x2 - x < 70:
                        ans[q] = a; i += 2
                    else:
                        i += 1
            out.setdefault(eid, {}).update(ans)
    return out

# method A: poppler bbox
src = open('/home/claude/work/key_bbox.html', encoding='utf-8').read()
pagesA = []
for pg in src.split('<page ')[1:]:
    ws = [(float(a), (float(b) + float(d)) / 2, html.unescape(t)) for a, b, c, d, t in
          re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', pg)]
    pagesA.append(ws)
A = from_words(pagesA)
# method B: pdfplumber chars -> words with different tolerance
pagesB = []
for p in pdfplumber.open(KEY).pages:
    ws = p.extract_words(x_tolerance=2, y_tolerance=2)
    pagesB.append([(w['x0'], (w['top'] + w['bottom']) / 2, w['text']) for w in ws])
B = from_words(pagesB)
diff = 0
for e in sorted(set(A) | set(B)):
    a, b = A.get(e, {}), B.get(e, {})
    if a != b:
        diff += 1; print('DIFF', e, {k: (a.get(k), b.get(k)) for k in set(a) | set(b) if a.get(k) != b.get(k)})
for e in sorted(A): print(e, len(A[e]), min(A[e]), max(A[e]))
print('diffs', diff)
json.dump({e: {str(k): v for k, v in d.items()} for e, d in A.items()}, open('/home/claude/work/key_read.json', 'w'))
