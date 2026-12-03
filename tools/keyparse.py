import pdfplumber, re, json, sys
Z2H = str.maketrans('０１２３４５６７８９', '0123456789')
path = sys.argv[1]
pdf = pdfplumber.open(path)
rows = []  # (globaly, [(x, text)])
off = 0
for p in pdf.pages:
    ws = p.extract_words(keep_blank_chars=False, x_tolerance=1.5)
    lines = []
    for w in sorted(ws, key=lambda w: (w['top'], w['x0'])):
        cy = (w['top'] + w['bottom']) / 2
        for L in lines:
            if abs(L['cy'] - cy) < 4:
                L['w'].append(w); break
        else:
            lines.append({'cy': cy, 'w': [w]})
    for L in sorted(lines, key=lambda L: L['cy']):
        rows.append((off + L['cy'], [((w['x0'] + w['x1']) / 2, w['text']) for w in sorted(L['w'], key=lambda w: w['x0'])]))
    off += p.height + 10

# split into exam blocks
blocks = []
for i, (y, ws) in enumerate(rows):
    t = ' '.join(x[1] for x in ws)
    m = re.search(r'N3\s*(\d{1,2})\s*/\s*(\d{4})', t)
    if m and 'JLPT' in t:
        blocks.append({'id': f'{m.group(2)}-{int(m.group(1)):02d}', 'start': i})
for k, b in enumerate(blocks):
    b['end'] = blocks[k + 1]['start'] if k + 1 < len(blocks) else len(rows)


def ints(ws):
    out = []
    for x, t in ws:
        t2 = t.translate(Z2H)
        if re.fullmatch(r'\d{1,2}', t2):
            out.append((x, int(t2)))
    return out


EXPECT = [('V', list(range(1, 9))), ('V', list(range(9, 15))), ('V', list(range(15, 26))),
          ('V', list(range(26, 36))), ('G', list(range(1, 14))), ('G', None)]
result = {}
for b in blocks:
    rs = rows[b['start']:b['end']]
    # cut at 読解
    for j, (y, ws) in enumerate(rs):
        if any('読解' in t for x, t in ws):
            rs = rs[:j]; break
    ans = {'V': {}, 'G': {}}
    j = 0
    for sec, seq in EXPECT:
        found = False
        while j < len(rs):
            nums = ints(rs[j][1])
            vals = [n for x, n in nums]
            ok = False
            if seq is None:
                ok = vals[:5] == [14, 15, 16, 17, 18] and len(vals) >= 8
            else:
                ok = [v for v in vals if v in seq] == seq and vals[0] == seq[0] or vals == seq
            if ok:
                numcols = [(x, n) for x, n in nums if n >= (14 if seq is None else seq[0])]
                # next row with ints
                k = j + 1
                while k < len(rs) and not ints(rs[k][1]):
                    k += 1
                arow = [(x, n) for x, n in ints(rs[k][1]) if 1 <= n <= 4]
                for x, n in numcols:
                    best = min(arow, key=lambda a: abs(a[0] - x))
                    if abs(best[0] - x) < 14:
                        ans[sec][n] = best[1]
                    else:
                        ans[sec][n] = None
                j = k + 1
                found = True
                break
            j += 1
        if not found:
            print('MISSING', b['id'], sec, seq, file=sys.stderr)
    result[b['id']] = ans
for k, v in result.items():
    miss = [f'{s}{n}' for s in v for n, a in v[s].items() if a is None]
    print(k, len(v['V']), len(v['G']), 'missing:', miss, file=sys.stderr)
json.dump(result, open('/home/claude/work/key.json', 'w'), indent=0)
