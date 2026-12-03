# Independent second parse of the answer key: poppler bbox words + column bins.
import re, json, html, sys
Z = str.maketrans('０１２３４５６７８９', '0123456789')
src = open('/home/claude/work/key_bbox.html', encoding='utf-8').read()
words = []  # (page, ycenter, xcenter, text)
for pi, page in enumerate(src.split('<page ')[1:]):
    for m in re.finditer(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', page):
        x0, y0, x1, y1 = map(float, m.groups()[:4])
        words.append((pi, (y0 + y1) / 2, (x0 + x1) / 2, html.unescape(m.group(5))))
# rows: group by page + y (tolerance 3)
rows = []
for w in sorted(words):
    if rows and rows[-1][0] == w[0] and abs(rows[-1][1] - w[1]) < 3:
        rows[-1][2].append(w)
    else:
        rows.append([w[0], w[1], [w]])
def toks(r):
    return [(w[2], w[3].translate(Z)) for w in sorted(r[2], key=lambda w: w[2])]
# split into exams
exams = {}
cur = None
for r in rows:
    t = ' '.join(x for _, x in toks(r))
    m = re.search(r'JLPT\s*N3\s*(\d{1,2})\s*/\s*(\d{4})', t)
    if m:
        cur = f'{m.group(2)}-{int(m.group(1)):02d}'; exams[cur] = []; continue
    if cur: exams[cur].append(r)

out = {}
problems = []
for eid, rs in exams.items():
    # stop at 読解
    for i, r in enumerate(rs):
        if any('読解' in x for _, x in toks(r)): rs = rs[:i]; break
    part = 'V'
    ans = {'V': {}, 'G': {}}
    i = 0
    while i < len(rs):
        tk = toks(rs[i])
        if any('文法' in x for _, x in tk): part = 'G'
        nums = [(x, int(v)) for x, v in tk if re.fullmatch(r'\d{1,2}', v)]
        vals = [v for _, v in nums]
        # header row = strictly increasing consecutive run of >=4 ints (label digits excluded by run check)
        runs = []
        for x, v in nums:
            if runs and v == runs[-1][-1][1] + 1: runs[-1].append((x, v))
            else: runs.append([(x, v)])
        hdr = [c for run in runs if len(run) >= 4 or (runs and len(run) >= 4) for c in run]
        # also accept short runs adjacent to a long run (e.g. 31-35 after 26-30)
        hdr = [c for run in runs if len(run) >= 4 for c in run]
        if len(hdr) >= 5 and max(v for _, v in hdr) > 4 or (len(hdr) >= 5 and hdr[0][1] == 1):
            # next row with digits
            j = i + 1
            while j < len(rs) and not any(re.fullmatch(r'\d', v) for _, v in toks(rs[j])): j += 1
            arow = [(x, int(v)) for x, v in toks(rs[j]) if re.fullmatch(r'\d', v)]
            xs = [x for x, _ in hdr]
            for k, (x, n) in enumerate(hdr):
                lo = (xs[k - 1] + x) / 2 if k else x - 15
                hi = (x + xs[k + 1]) / 2 if k + 1 < len(xs) else x + 15
                inbin = [a for ax, a in arow if lo <= ax < hi and abs(ax - x) < 15]
                if len(inbin) != 1:
                    problems.append((eid, part, n, inbin))
                    continue
                if n in ans[part]: problems.append((eid, part, n, 'dup'))
                ans[part][n] = inbin[0]
            i = j + 1
            continue
        i += 1
    out[eid] = ans
json.dump(out, open('/home/claude/work/key2.json', 'w'), indent=0)
for e, a in out.items():
    print(e, len(a['V']), len(a['G']))
print('problems', problems)
