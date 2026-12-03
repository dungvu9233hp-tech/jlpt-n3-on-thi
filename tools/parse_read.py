# Parse 読解 (reading) sections 問題4–7 from rendered exam lines.
import json, os, re, statistics, subprocess, sys
sys.path.insert(0, '/home/claude/tools')
from parse import HDR, NOISE, QSTART, MARK, clean, split_options, qnum, num, exam_id
from PIL import Image

SRC = '/home/claude/work/r'
PDF = '/home/claude/extract/JLPTN3'
IMG = '/home/claude/site/img'
os.makedirs(IMG, exist_ok=True)
LABEL = re.compile(r'^[（(]\s*[0-9０-９]\s*[)）]\s*')
RSEC = ['R4', 'R5', 'R6', 'R7']


def is_noise(L):
    st = L['s'].strip()
    if re.fullmatch(r'\d{1,2}', st) and L['x'] > 200:
        return True
    return bool(re.search(r'JLPT|^N3\s*\d+\s*/\s*\d+', st))


def join_lines(lines, keep_ul=True, stem=False):
    """Join PDF lines into text, keeping real line breaks (short lines) and paragraph indents."""
    if not lines:
        return ''
    right = {}
    for L in lines:
        right[L['p']] = max(right.get(L['p'], 0), L['x1'])
    xs = [round(L['x']) for L in lines]
    base = statistics.mode(xs)
    out = ''
    prev = None
    for L in lines:
        t = clean(L['s'], keep_ul)
        t = LABEL.sub('', t) if prev is None and LABEL.match(t) else t
        if not t:
            continue
        if prev is None:
            out = ('　' if L['x'] > base + 8 and L['x'] < base + 40 else '') + t
        else:
            wrapped = prev['x1'] >= right[prev['p']] - 22 and (stem or L['x'] <= base + 30)
            if wrapped:
                sep = ' ' if re.search(r'[A-Za-z0-9]$', out) and re.match(r'[A-Za-z0-9]', t) else ''
                out += sep + t
            else:
                ind = '　' if base + 8 < L['x'] < base + 40 and not stem else ''
                out += '\n' + ind + t
        prev = L
    out = re.sub(r'⟧(\n?)⟦', r'\1', out)
    return out.strip()


def crop_doc(fname, lines, outname):
    """Render the given lines' area (per page) to one stacked image."""
    pages = {}
    for L in lines:
        pages.setdefault(L['p'], []).append(L)
    parts = []
    dpi = 150
    s = dpi / 72
    for p, ls in sorted(pages.items()):
        subprocess.run(['pdftoppm', '-f', str(p + 1), '-l', str(p + 1), '-r', str(dpi), '-png', '-singlefile',
                        os.path.join(PDF, fname[:-5]), '/tmp/rp'], check=True)
        im = Image.open('/tmp/rp.png').convert('RGB')
        y0 = min(L['y'] for L in ls) - 8
        y1 = max(L['b'] for L in ls) + 10
        x0 = min(L['x'] for L in ls) - 14
        x1 = max(L['x1'] for L in ls) + 14
        import pdfplumber
        pg = pdfplumber.open(os.path.join(PDF, fname[:-5])).pages[p]
        gr = [g for g in pg.rects + pg.lines + pg.curves + pg.images if g['bottom'] >= y0 and g['top'] <= y1 and (g['x1'] - g['x0']) < pg.width * 0.95]
        if gr:
            x0 = min(x0, min(g['x0'] for g in gr) - 6); x1 = max(x1, max(g['x1'] for g in gr) + 6)
            y0 = min(y0, min(g['top'] for g in gr if g['top'] >= y0 - 30) - 4) if any(g['top'] >= y0 - 30 for g in gr) else y0
            y1 = max(y1, max(g['bottom'] for g in gr if g['bottom'] <= y1 + 30) + 4) if any(g['bottom'] <= y1 + 30 for g in gr) else y1
        parts.append(im.crop((max(0, int(x0 * s)), max(0, int(y0 * s)), min(im.width, int(x1 * s)), min(im.height, int(y1 * s)))))
    W = max(p.width for p in parts)
    H = sum(p.height for p in parts) + 20 * (len(parts) - 1)
    out = Image.new('RGB', (W, H), 'white')
    y = 0
    for p in parts:
        out.paste(p, (0, y)); y += p.height + 20
    out.save(os.path.join(IMG, outname), 'WEBP', quality=80, method=6)
    return outname, W, H


def parse_reading(fname, first_q):
    lines = json.load(open(os.path.join(SRC, fname)))
    hdr = [i for i, L in enumerate(lines) if HDR.match(L['s'].strip())]
    # reading headers are the 9th..12th headers
    rh = hdr[8:12]
    end = None
    for i in range(rh[3] + 1, len(lines)):
        st = lines[i]['s'].strip().strip('⟦⟧')
        if st == '聴解' or HDR.match(st):
            end = i; break
    bounds = rh + [end]
    ranges = {'R4': (first_q, first_q + 3), 'R5': (first_q + 4, first_q + 9),
              'R6': (first_q + 10, first_q + 13), 'R7': (first_q + 14, first_q + 15)}
    eid = exam_id(fname)
    secs, errors = [], []
    for k, sid in enumerate(RSEC):
        seg = lines[bounds[k]:bounds[k + 1]]
        # skip instruction header
        j, acc = 0, ''
        while j < min(4, len(seg)):
            acc += seg[j]['s']; j += 1
            if re.search(r'(なさい|さない|ください)い?。?\s*$', acc.strip()):
                break
        # a second instruction line ("答えは、1・2・3・4から最もよいものを…")
        while j < len(seg) and re.search(r'^答えは|最もよいものを一つ|^から最もよいもの|^を一つ選びなさい', seg[j]['s'].strip()):
            j += 1
        body = [L for L in seg[j:] if not is_noise(L) and L['s'].strip().strip('⟦⟧') not in ('読解',)]
        a, b = ranges[sid]
        expect = a
        groups, cur_q, buf, doc = [], None, [], []
        state = 'buf'
        last_opt = None
        for L in body:
            st = L['s'].strip()
            m = QSTART.match(st)
            if m and expect <= b and qnum(m) == expect + 1 and state in ('buf', 'done') and re.search(r'(とあるが|か。|はどれか)', m.group(3) or ''):
                errors.append(f'{sid}: question printed as {qnum(m)} in PDF, treated as {expect}')
                m = QSTART.match(re.sub(r'\d+', str(expect), st, count=1))
            if m and expect <= b and qnum(m) == expect and state in ('buf', 'done'):
                if buf or not groups:
                    if sid == 'R7':
                        doc += buf
                        if not groups: groups.append({'lines': [], 'qs': []})
                    else:
                        groups.append({'lines': buf, 'qs': []})
                    buf = []
                cur_q = {'n': expect, 'stem': [], 'opts': []}
                groups[-1]['qs'].append(cur_q)
                expect += 1
                rest = m.group(3).strip()
                if rest:
                    cur_q['stem'].append(dict(L, s=rest))
                state = 'stem'
                continue
            if state in ('stem', 'opts') and cur_q:
                need = len(cur_q['opts']) + 1
                o = split_options(st, need, False) if need <= 4 else None
                if not o and state == 'opts' and need <= 4:
                    mk = MARK.match(st)
                    if mk:  # option numbered wrongly in the source (e.g. "1" twice): take it positionally
                        o = split_options(st, num(mk.group(1)), False)
                        if o: o = [(need + i, t) for i, (_, t) in enumerate(o)][:5 - need]
                if o:
                    cur_q['opts'].extend([list(x) for x in o])
                    state = 'opts' if len(cur_q['opts']) < 4 else 'done'
                    last_opt = L
                    continue
                if state == 'stem':
                    cur_q['stem'].append(L); continue
                # wrapped option line
                cur_q['opts'][-1][1] += clean(st)
                last_opt = L
                if len(cur_q['opts']) == 4: state = 'done'
                continue
            if state == 'done' and last_opt and L['p'] == last_opt['p'] and L['x'] > last_opt['x'] + 15 \
                    and L['y'] - last_opt['b'] < 12 and not LABEL.match(st) and sid != 'R7' or \
                    (state == 'done' and sid == 'R7' and last_opt and L['p'] == last_opt['p'] and L['x'] > last_opt['x'] + 15 and L['y'] - last_opt['b'] < 8 and not re.match(r'^[①-⑳]', st)):
                cur_q['opts'][-1][1] += clean(st)
                last_opt = L
                continue
            state = 'buf' if state == 'done' else state
            buf.append(L)
        if sid == 'R7':
            doc += buf
            buf = []
        if buf:
            errors.append(f'{sid}: {len(buf)} trailing lines: ' + ' / '.join(x['s'][:30] for x in buf[:3]))
        out_groups = []
        for gi, g in enumerate(groups):
            G = {'qs': []}
            if sid == 'R7':
                if doc:
                    name, W, H = crop_doc(fname, doc, f'{eid}-R7.webp')
                    G['img'] = name; G['w'] = W; G['h'] = H; G['doc'] = join_lines(doc)
                else:
                    errors.append('R7: no document lines')
            else:
                G['p'] = join_lines(g['lines'])
                if len(G['p']) < 40:
                    errors.append(f'{sid} g{gi}: short passage {G["p"]!r}')
            for q in g['qs']:
                stem = join_lines(q['stem'], stem=True)
                opts = [clean(t) for n, t in q['opts']]
                if len(opts) != 4 or not all(opts):
                    errors.append(f'{sid} q{q["n"]}: opts {opts}')
                if not stem:
                    errors.append(f'{sid} q{q["n"]}: empty stem')
                G['qs'].append({'n': q['n'], 'q': stem, 'o': opts})
            out_groups.append(G)
        nums = [q['n'] for g in out_groups for q in g['qs']]
        if nums != list(range(a, b + 1)):
            errors.append(f'{sid} numbers {nums}')
        exp_groups = {'R4': 4, 'R5': 2, 'R6': 1, 'R7': 1}[sid]
        if len(out_groups) != exp_groups:
            errors.append(f'{sid} groups {len(out_groups)} != {exp_groups}: ' + str([[q["n"] for q in g["qs"]] for g in out_groups]))
        secs.append({'id': sid, 'groups': out_groups})
    return secs, errors


READ_OVERRIDES = {
    ('2011-12', 'R7', 38): {'a': 2, 'note': 'File đáp án ghi 3 (1200円), nhưng tài liệu có ghi chú: tháng 1, 2 dùng sân ban ngày và buổi tối được giảm 200円. Người không phải thị dân, Chủ nhật, ban ngày: 1200円 − 200円 = 1000円, nên đáp án đúng là 2.'},
    ('2013-12', 'R7', 39): {'o': ['①', '②', '③', '④'], 'note': 'File đề in các lựa chọn theo thứ tự ①③②④ (lỗi in). Đã xếp lại thành ①②③④ để khớp với đáp án 2 (② さくら屋).'},
    ('2021-07', 'R5', 31): {'a': 4, 'note': 'File đáp án ghi 1, nhưng bài viết: 町までは遠く、運ぶ間に少しずつとけて小さくなりますから、氷はとても大事なものでした, khớp với lựa chọn 4. Lựa chọn 1 sai vì băng được làm vào mùa đông rồi mới cất vào 氷室, không phải làm trong phòng đặc biệt.'},
}


if __name__ == '__main__':
    key = json.load(open('/home/claude/work/key_read.json'))
    res, total = {}, 0
    for f in sorted(x for x in os.listdir(SRC) if x.endswith('.json')):
        eid = exam_id(f)
        first = min(int(k) for k in key[eid])
        secs, errs = parse_reading(f, first)
        for s in secs:
            for g in s['groups']:
                for q in g['qs']:
                    q['a'] = key[eid].get(str(q['n']))
                    q.update(READ_OVERRIDES.get((eid, s['id'], q['n']), {}))
        res[eid] = secs
        total += len(errs)
        print(f'== {eid}: {sum(len(g["qs"]) for s in secs for g in s["groups"])} q, {len(errs)} errors')
        for e in errs[:12]:
            print('   ', e)
    json.dump(res, open('/home/claude/work/reading.json', 'w'), ensure_ascii=False, indent=1)
    print('TOTAL ERRORS', total)
