import json,sys
sys.path.insert(0,'/home/claude/tools')
from qtype import classify
D=json.load(open('/home/claude/work/data.json'))
out=[]
for ex in D:
    secs=[]
    for s in ex['sections']:
        d={'id':s['id'],'qs':[[q['n'],q['q'],q['o'],q['a']]+([q['note']] if q.get('note') else []) for q in s['questions']]}
        if s.get('passage'): d['p']=s['passage']
        secs.append(d)
    R=json.load(open('/home/claude/work/reading.json')).get(ex['id'],[])
    for sec in R:
        gs=[]
        for g in sec['groups']:
            G={'qs':[[q['n'],q['q'],q['o'],q['a'],classify(sec['id'],q['q'])]+([q['note']] if q.get('note') else []) for q in g['qs']]}
            if g.get('img'): G['img']='img/'+g['img']; G['w']=g['w']; G['h']=g['h']
            else: G['p']=g['p']
            gs.append(G)
        secs.append({'id':sec['id'],'g':gs})
    out.append({'id':ex['id'],'label':ex['label'],'s':secs})
js='// Dữ liệu trích từ đề JLPT N3 (文字・語彙 + 文法). [số câu, đề bài, 4 lựa chọn, đáp án, ghi chú?]; đọc hiểu: g = nhóm câu theo bài đọc, [số câu, câu hỏi, lựa chọn, đáp án, dạng câu hỏi]\nwindow.EXAMS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/claude/site/data.js','w').write(js)
print(len(js)//1024,'KB')
