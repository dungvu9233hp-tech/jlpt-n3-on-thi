import re

QTYPES = {
    'lydo':    ('Hỏi lý do', '理由'),
    'gachchan': ('Ý nghĩa phần gạch chân, từ chỉ thị', '下線部・指示語'),
    'ychinh':  ('Ý chính, quan điểm tác giả', '主張・筆者の考え'),
    'vieclam': ('Việc cần làm, lời nhờ trong thư/thông báo', '依頼・すべきこと'),
    'dien':    ('Điền vào chỗ trống', '空欄補充'),
    'chitiet': ('Chi tiết, nội dung đúng', '内容一致'),
    'tracuu':  ('Tìm thông tin', '情報検索'),
}


def classify(sid, stem):
    s = re.sub(r'[⟦⟧\s]', '', stem)
    if sid == 'R7':
        return 'tracuu'
    if re.search(r'（）に入|「（）」に入|に入ることば|に入れる', s):
        return 'dien'
    if re.search(r'なぜ|どうして|理由は何|その理由|理由として|のはなぜ', s) and not re.search(r'理由とあるが', s):
        return 'lydo'
    if re.search(r'しなければならない|しなけばならない|どうすれば|どうすればよい|どうしなければ|頼まれて|頼んだ|してほしい|呼びかけ|気をつけなければ|協力をしてほしい|まず何を', s):
        return 'vieclam'
    if re.search(r'テーマ|言いたい|伝えたい|知らせたい|目的は|どう考えて|と考えているか|どう思って|と思っているか|どう感じて|と言っているか|どう言って|と考えて|についてどう|どのように考え|どんな気持ち|何だと言って|どう思った|どのようなことを考え|どのように言って|どう思うか', s):
        return 'ychinh'
    if re.search(r'とあるが|とは、?どのよう|とは何|を指して|にあたるのは|それは何', s):
        return 'gachchan'
    return 'chitiet'


if __name__ == '__main__':
    import json, collections
    R = json.load(open('/home/claude/work/reading.json'))
    c = collections.Counter(); ex = collections.defaultdict(list)
    for eid, secs in R.items():
        for sec in secs:
            for g in sec['groups']:
                for q in g['qs']:
                    t = classify(sec['id'], q['q']); c[(sec['id'], t)] += 1; ex[t].append(re.sub(r'\s+', ' ', q['q'])[:70])
    for k in sorted(c): print(k, c[k])
    import random; random.seed(1)
    for t in QTYPES:
        print('=====', t, len(ex[t]))
        for x in random.sample(ex[t], min(12, len(ex[t]))): print('   ', x)
