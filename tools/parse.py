import json, os, re, sys, statistics

SRC = '/home/claude/work/r'
SECTIONS = [  # id, title, first, last
    ('V1', 'Đọc Kanji (漢字読み)', 1, 8),
    ('V2', 'Viết Kanji (表記)', 9, 14),
    ('V3', 'Điền từ (文脈規定)', 15, 25),
    ('V4', 'Từ đồng nghĩa (言い換え類義)', 26, 30),
    ('V5', 'Cách dùng từ (用法)', 31, 35),
    ('G1', 'Chọn ngữ pháp (文法形式の判断)', 1, 13),
    ('G2', 'Sắp xếp câu ★ (文の組み立て)', 14, 18),
    ('G3', 'Ngữ pháp đoạn văn (文章の文法)', 19, 23),
]
Z2H = str.maketrans('０１２３４５６７８９', '0123456789')
HDR = re.compile(r'^[問間]\s*題\s*([0-9０-９IＩ])')
NOISE = re.compile(r'(JLPT|^N3\s*\d+\s*/\s*\d+|^\d+\s*$)')
QSTART = re.compile(r'^(?:＿＿[\t ]*)*(?:⟦([0-9０-９]{1,2})\s*⟧[\t ．.]*|([0-9０-９]{1,2})(?:[\t ]+|$))(.*)$')
MARK = re.compile(r'^⟦?([1-4１-４])⟧?[\t ．.]*')
CJK = r'[　-ヿ㐀-鿿＀-￯「」『』（）、。]'


def num(s):
    return int(s.translate(Z2H))


def qnum(m):
    return num(m.group(1) or m.group(2))


def clean(s, keep_ul=True):
    s = s.replace('　', ' ')
    s = re.sub(r'[（(]\s*[\t ]*\s*[)）]', '（　　）', s)
    s = re.sub(r'⟦\s*★\s*⟧', '★', s)
    if not keep_ul:
        s = s.replace('⟦', '').replace('⟧', '')
    s = s.replace('\t', ' ')
    # drop spaces between CJK chars (ruby gaps)
    for _ in range(2):
        s = re.sub(rf'(?<={CJK}|[⟦⟧]) (?={CJK}|[⟦⟧])', '', s)
    s = re.sub(r'⟧\s*⟦', '', s)       # merge adjacent underline runs
    s = re.sub(r'⟦\s*⟧', '', s)
    s = re.sub(r' {2,}', ' ', s)
    return s.strip()


def split_options(line, expect, one_per_line):
    """Return list of (n, text) for a line that starts with option marker `expect`."""
    line = re.sub(r'^(＿＿[\t ]*)+', '', line.strip())
    m = MARK.match(line)
    if not m or num(m.group(1)) != expect:
        return None
    if one_per_line:
        return [(expect, line[m.end():])]
    parts = [p.strip() for p in line.split('\t') if p.strip()]
    opts = []
    prev_text = False
    for p in parts:
        mm = re.match(r'^⟦?([1-4１-４])⟧?(?:[ ．.]+|(?=[^0-9０-９,.:/])|$)(.*)$', p) if len(opts) < 4 else None
        if mm and (not opts or opts[-1][1]):
            opts.append([len(opts) + expect, mm.group(2).strip()])
            prev_text = False
            continue
        if opts and opts[-1][1] and prev_text and len(opts) + expect <= 4:
            opts.append([len(opts) + expect, p])  # missing marker in source
        elif opts:
            opts[-1][1] = (opts[-1][1] + ' ' + p).strip()
        else:
            return None
        prev_text = True
    # glued markers inside a chunk e.g. "観光２観察３歓光４歓察"
    i = 0
    while i < len(opts):
        n = opts[i][0]
        if n < 4:
            nx = n + 1
            mm = re.search('(?<=\\S)[' + '１２３４'[nx-1] + '](?=\\S)|(?:^|\\s)[' + str(nx) + '１２３４'[nx-1] + ']\\s+(?=\\S)', opts[i][1])
            nxt_ch = opts[i][1][mm.end():mm.end() + 1] if mm else ''
            if mm and (i + 1 == len(opts)) and mm.start() > 0 and nxt_ch not in '月日時年分回人歳個枚本円週か万千箱冊台杯匹件名階度番つ号kKgGmMc０１２３４５６７８９0123456789%％':
                t = opts[i][1]
                opts[i][1] = t[:mm.start()].strip()
                opts.insert(i + 1, [nx, t[mm.end():].strip()])
        i += 1
    return [(n, t) for n, t in opts]


def parse_exam(fname, g_last=23):
    lines = json.load(open(os.path.join(SRC, fname)))
    # locate section headers
    hdr_idx = []
    for i, L in enumerate(lines):
        s = L['s'].strip()
        if HDR.match(s) and len(hdr_idx) < 8:
            hdr_idx.append(i)
    assert len(hdr_idx) == 8, (fname, len(hdr_idx))
    hdr_idx.append(None)
    out = {}
    errors = []
    for k, (sid, title, a, b) in enumerate(SECTIONS):
        seg = lines[hdr_idx[k]:hdr_idx[k + 1]] if hdr_idx[k + 1] else lines[hdr_idx[k]:]
        if sid == 'G3':
            # cut at next header (読解 問題4) — find it
            for j, L in enumerate(seg[1:], 1):
                if HDR.match(L['s'].strip()):
                    seg = seg[:j]
                    break
            # also cut at 読解 title
            for j, L in enumerate(seg):
                if L['s'].strip().strip('⟦⟧') in ('読解',):
                    seg = seg[:j]
                    break
        # skip header instruction
        j = 0
        while j < len(seg) and j < 4:
            if seg[j]['s'].rstrip().endswith('なさい。') or seg[j]['s'].rstrip().endswith('なさい'):
                j += 1
                break
            j += 1
        else:
            j = 1
        body = [L for L in seg[j:] if not (NOISE.search(L['s'].strip()) and not (re.fullmatch(r'\d{1,2}', L['s'].strip()) and L['x'] < 200))
                and L['s'].strip().strip('⟦⟧') not in ('文法', '文字・語彙', '言語知識（文法）・読解', '読解')]
        qs = []
        passage_lines = []
        expect = a
        state = 'pre'  # pre / qtext / opts
        cur = None
        one_per_line = sid == 'V5'
        for L in body:
            s = L['s'].rstrip()
            st = s.strip()
            m = QSTART.match(st)
            if sid == 'G3':
                b = g_last
            is_q = m and expect <= b and qnum(m) == expect and (
                state in ('pre', 'done') or (cur and len(cur['opts']) == 4) or
                (state == 'qtext' and False))
            if sid == 'G3' and is_q:
                # must be followed by option marker 1
                r2 = m.group(3).strip()
                if r2 and not MARK.match(r2):
                    is_q = False
            if is_q:
                if cur:
                    qs.append(cur)
                cur = {'n': expect, 'text': [], 'opts': [], 'x': L['x']}
                expect += 1
                rest = m.group(3)
                if sid == 'G3':
                    o = split_options(rest.strip(), 1, False) if rest.strip() else None
                    cur['opts'].extend(o or [])
                    state = 'opts'
                else:
                    if rest.strip():
                        cur['text'].append((L['x'], rest))
                    state = 'qtext'
                continue
            if state == 'pre':
                if sid == 'G3':
                    passage_lines.append(L)
                continue
            if cur is None:
                continue
            need = len(cur['opts']) + 1
            if need <= 4:
                o = split_options(st, need, one_per_line)
                if o:
                    cur['opts'].extend(o)
                    state = 'opts'
                    continue
            if state == 'qtext':
                cur['text'].append((L['x'], st))
            elif state == 'opts' and len(cur['opts']) < 4 and cur['opts']:
                # continuation of last option (wrapped)
                cur['opts'][-1] = (cur['opts'][-1][0], cur['opts'][-1][1] + st)
            elif state == 'opts' and len(cur['opts']) == 4 and one_per_line and not QSTART.match(st):
                cur['opts'][-1] = (cur['opts'][-1][0], cur['opts'][-1][1] + st)
        if cur:
            qs.append(cur)
        # build
        keep_ul = sid in ('V1', 'V2', 'V4', 'V5')
        res = []
        for q in qs:
            # join text lines: newline before speaker lines
            parts = []
            for x, t in q['text']:
                if sid == 'G2':
                    t = re.sub(r'⟦\s*★\s*⟧|★', '\ue001', re.sub(r'＿{2,}', '\ue000', t))
                t2 = clean(t, keep_ul).replace('\ue001', '★')
                if parts and (re.match(r'^[^「」\s]{1,8}\s?「', t2) or re.match(r'^[（(][^）)]{1,10}[）)]$', t2)
                              or re.match(r'^[（(][^）)]{1,10}[）)]$', parts[-1].split('\n')[-1])):
                    parts.append('\n' + t2)
                elif parts:
                    sep = ' ' if re.match(r'[A-Za-z0-9]', t2[:1] or '') and re.search(r'[A-Za-z0-9]$', parts[-1]) else ''
                    parts.append(sep + t2)
                else:
                    parts.append(t2)
            text = ''.join(parts).strip()
            opts = [clean(t, keep_ul) for n, t in q['opts']]
            item = {'n': q['n'], 'q': text, 'o': opts}
            ov = OVERRIDES.get((EXAM_ID, sid, q['n']))
            if ov:
                item.update(ov)
            if sid == 'G2':
                t = item['q']
                B = '[\ue000★]'
                t = re.sub(rf'(?<={B})\s*[A-Za-zＡ-Ｚａ-ｚ.．、]+\s*(?={B})', ' ', t)   # stray char between blanks
                t = re.sub(rf'(?<={B})[A-Za-zＡ-Ｚａ-ｚ.．]+', '', t)                     # glued after a blank
                t = re.sub(rf'[A-Za-zＡ-Ｚａ-ｚ](?={B})', '', t)                          # glued before a blank
                t = re.sub(r'^\d{1,2}\s+', '', t)
                item['q'] = re.sub(r' {2,}', ' ', t)
                nb = item['q'].count('\ue000') + item['q'].count('★')
                if nb != 4:
                    errors.append(f'{sid} q{q["n"]} blanks={nb}')
            if len(opts) != 4 or any(not o for o in opts):
                errors.append(f'{sid} q{q["n"]} opts={len(opts)} {opts}')
            if sid != 'G3' and not text:
                errors.append(f'{sid} q{q["n"]} empty text')
            if keep_ul and sid in ('V1', 'V2', 'V4') and '⟦' not in text:
                errors.append(f'{sid} q{q["n"]} no underline: {text}')
            res.append(item)
        nums = [r['n'] for r in res]
        if nums != list(range(a, b + 1)):
            errors.append(f'{sid} numbers {nums}')
        sec = {'id': sid, 'title': title, 'questions': res}
        if sid == 'G3':
            sec['passage'] = build_passage(passage_lines)
        out[sid] = sec
    return out, errors


def build_passage(pl):
    if not pl:
        return ''
    xs = [round(L['x']) for L in pl]
    base = statistics.mode(xs) if xs else 0
    base = min(x for x in xs if xs.count(x) >= 2) if any(xs.count(x) >= 2 for x in xs) else base
    paras = []
    for L in pl:
        t = clean(re.sub(r'⟦\s*([0-9０-９]{2})\s*⟧', lambda m: '（' + str(num(m.group(1))) + '）', L['s']), False)
        if not paras or L['x'] > base + 8 or re.match(r'^[（(]注', t) or re.match(r'^[「『]', t) and False:
            paras.append(t)
        else:
            sep = ' ' if re.match(r'[A-Za-z0-9]', t[:1] or '') and re.search(r'[A-Za-z0-9]$', paras[-1]) else ''
            paras[-1] += sep + t
    p = '\n'.join(paras)
    p = re.sub(r'「\s*(19|2[0-3])\s*」', lambda m: f'（{m.group(1)}）', p)
    p = re.sub(r'[（(]\s*([0-9０-９]{2})\s*[)）]', lambda m: f'（{num(m.group(1))}）', p)
    return p


OVERRIDES = {
    # --- fixes verified against page images (typos / layout errors in the source PDFs) ---
    ('2010-07', 'G3', 19): {'o': ['ａ ところが／ｂ あるのです', 'ａ なぜなら／ｂ あるからです', 'ａ でも／ｂ あるでしょうか', 'ａ たとえば／ｂ あるとしましょう']},
    ('2015-07', 'G2', 17): {'q': '一人暮らしを始めて 3 か月が過ぎたが、家に\ue000 \ue000 ★ \ue000といつも思う。'},
    ('2015-07', 'G2', 18): {'q': '30 日以上\ue000 \ue000 ★ \ue000。',
                             'note': 'Trong file đề, câu này bị dán nhầm đuôi câu khác ("が、すぐ気にならなくなった"). Câu đúng: 30日以上雨の降らない日が続いている。'},
    ('2023-07', 'G2', 15): {'q': '私は子供のとき、ピアノを習っていたが、3 年でやめてしまった。何回\ue000 \ue000 ★ \ue000嫌になってしまったのだ。',
                             'note': 'File đề đặt ★ ở ô thứ 2 (khi đó đáp án sẽ là 3 なかなか), nhưng file đáp án ghi 1. Ở đây ★ được đặt ở ô thứ 3 cho khớp với đáp án: 練習しても → なかなか → ★上手に弾けない → 曲があって.'},
    ('2021-07', 'V1', 4): {'q': 'このあたりに⟦駐車⟧しましょう。', 'o': ['しゅしゃ', 'しゅうし', 'ちゅしゃ', 'ちゅうしゃ']},
    ('2016-07', 'V2', 10): {'o': ['成積', '成績', '整績', '整積']},
    ('2017-07', 'G1', 4): {'o': ['便利である一方で', '便利なのだから', '便利だとすると', '便利であるように']},
    # stray '、' drawn over an underline in the source PDF; verified with key (★ = option 1)
    ('2023-12', 'G2', 18): {'q': '読書が趣味の友人は、いつどんな本を読んだかを、\ue000 \ue000 ★ \ue000 そうだ。'},
}
EXAM_ID = None


def exam_id(fname):
    m = re.search(r'(\d{1,2})\s*[-.]\s*(\d{4})', fname) or re.search(r'[Tt]háng\s*(\d{1,2})[\s-]+(\d{4})', fname)
    return f'{m.group(2)}-{int(m.group(1)):02d}'


if __name__ == '__main__':
    key = json.load(open('/home/claude/work/key.json'))
    files = sorted(f for f in os.listdir(SRC) if f.endswith('.json'))
    exams = []
    total_err = 0
    for f in files:
        eid = exam_id(f)
        k = key[eid]
        g_last = max(int(n) for n in k['G'])
        EXAM_ID = eid
        r, e = parse_exam(f, g_last)
        for sid, sec in r.items():
            kk = k['V' if sid[0] == 'V' else 'G']
            for q in sec['questions']:
                a = kk.get(str(q['n']))
                if a is None:
                    e.append(f'{sid} q{q["n"]} no answer')
                q['a'] = a
        n = sum(len(s['questions']) for s in r.values())
        exp = 35 + g_last
        if n != exp:
            e.append(f'count {n} != {exp}')
        total_err += len(e)
        print(f'== {eid} ({f}): {n} q, {len(e)} errors')
        for x in e[:30]:
            print('   ', x)
        y, mo = eid.split('-')
        exams.append({'id': eid, 'label': f'{int(mo)}/{y}', 'sections': [r[s[0]] for s in SECTIONS if s[0] in r]})
    exams.sort(key=lambda x: x['id'])
    json.dump(exams, open('/home/claude/work/data.json', 'w'), ensure_ascii=False, indent=1)
    print('TOTAL ERRORS', total_err, 'exams', len(exams), 'questions', sum(len(s['questions']) for x in exams for s in x['sections']))
