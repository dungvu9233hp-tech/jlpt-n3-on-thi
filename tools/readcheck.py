import json,re,fugashi
T=fugashi.Tagger()
def hira(s): return ''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
def span_reading(sent,start,end):
    toks=[];pos=0
    for w in T(sent):
        i=sent.index(w.surface,pos); j=i+len(w.surface); pos=j
        if j>start and i<end:
            k=w.feature.kana or w.surface
            toks.append((i,j,hira(k)))
    if not toks: return None, True
    exact = toks[0][0]==start and toks[-1][1]==end
    return ''.join(t[2] for t in toks), exact
D=json.load(open('/home/claude/work/data.json'))
res={'ok':0,'flag':[],'unk':[]}
for ex in D:
  for s in ex['sections']:
    if s['id'] not in('V1','V2'): continue
    for q in s['questions']:
        m=re.search(r'⟦(.*?)⟧',q['q'])
        plain=q['q'].replace('⟦','').replace('⟧','')
        st=m.start(); tgt=m.group(1); en=st+len(tgt)
        opts=[o.replace(' ','') for o in q['o']]
        if s['id']=='V1':
            r,exact=span_reading(plain,st,en)
            match=[i+1 for i,o in enumerate(opts) if r==o or (not exact and o in (r or ''))]
        else:
            match=[]
            for i,o in enumerate(opts):
                sent=plain[:st]+o+plain[en:]
                r,exact=span_reading(sent,st,st+len(o))
                if r==tgt or (not exact and tgt in (r or '')): match.append(i+1)
        tag=(ex['id'],s['id'],q['n'],q['q'],q['o'],q['a'],match)
        if match==[q['a']]: res['ok']+=1
        elif match and q['a'] not in match: res['flag'].append(tag)
        else: res['unk'].append(tag)
print('ok',res['ok'],'flag',len(res['flag']),'unknown',len(res['unk']))
for t in res['flag']: print('FLAG',t)
print()
for t in res['unk']: print('UNK',t)
