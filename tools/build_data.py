import json
D=json.load(open('/home/claude/work/data.json'))
out=[]
for ex in D:
    secs=[]
    for s in ex['sections']:
        d={'id':s['id'],'qs':[[q['n'],q['q'],q['o'],q['a']]+([q['note']] if q.get('note') else []) for q in s['questions']]}
        if s.get('passage'): d['p']=s['passage']
        secs.append(d)
    out.append({'id':ex['id'],'label':ex['label'],'s':secs})
js='// Dữ liệu trích từ đề JLPT N3 (文字・語彙 + 文法). [số câu, đề bài, 4 lựa chọn, đáp án, ghi chú?]\nwindow.EXAMS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/claude/site/data.js','w').write(js)
print(len(js)//1024,'KB')
