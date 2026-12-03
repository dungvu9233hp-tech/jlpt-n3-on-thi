# Render PDF pages into lines with underline markers.
# Underlined chars wrapped in ⟦ ⟧ ; empty underline (blank) -> ＿＿ ; big gap -> \t
import pdfplumber,sys,json,statistics
def render(path, start_page=0, end_page=None):
    out=[]
    pdf=pdfplumber.open(path)
    pages=pdf.pages[start_page:end_page]
    for pi,p in enumerate(pages):
        H=p.height
        chars=[c for c in p.chars if c['text'].strip()!='' ]
        # drop tiny furigana-like chars
        sizes=[c['size'] for c in chars] or [10]
        med=statistics.median(sizes)
        chars=[c for c in chars if c['size']>=med*0.62]
        uls=[r for r in p.rects+p.lines if (r['bottom']-r['top'])<2.2 and (r['x1']-r['x0'])>4]
        # cluster lines by vertical center
        chars.sort(key=lambda c:(round((c['top']+c['bottom'])/2),c['x0']))
        lines=[]
        for c in chars:
            cy=(c['top']+c['bottom'])/2
            for L in lines:
                if abs(L['cy']-cy)<= max(3, c['size']*0.35):
                    L['ch'].append(c);break
            else:
                lines.append({'cy':cy,'ch':[c]})
        used=set()
        items=[]
        for L in lines:
            ch=sorted(L['ch'],key=lambda c:c['x0'])
            top=min(c['top'] for c in ch); bot=max(c['bottom'] for c in ch)
            toks=[]
            for c in ch:
                mx=(c['x0']+c['x1'])/2
                u=False
                for i,r in enumerate(uls):
                    if r['x0']-1<=mx<=r['x1']+1 and bot-3<=r['top']<=bot+5:
                        u=True;used.add(i);break
                toks.append((c['x0'],c['x1'],c['text'],u))
            # underline rects partly covered by chars: uncovered part >15pt -> extra blank
            for i,r in enumerate(uls):
                if i not in used or not (bot-3<=r['top']<=bot+5): continue
                cov=[t for t in toks if t[3] and r['x0']-1<=(t[0]+t[1])/2<=r['x1']+1 and t[2] not in '.。、,']
                if not cov and (r['x1']-r['x0'])>8:
                    toks.append((r['x0'],r['x1'],'＿＿',None)); continue
                if not cov or (r['x1']-r['x0'])<55: continue
                lo=min(t[0] for t in cov); hi=max(t[1] for t in cov)
                if lo-r['x0']>15: toks.append((r['x0'],lo-3,'＿＿',None))
                if r['x1']-hi>15: toks.append((hi+3,r['x1'],'＿＿',None))
            # blank underlines on this line
            for i,r in enumerate(uls):
                if i in used: continue
                if bot-3<=r['top']<=bot+5 and (r['x1']-r['x0'])>8:
                    # no chars above?
                    if not any(t[0]<r['x1']-2 and t[1]>r['x0']+2 for t in toks):
                        toks.append((r['x0'],r['x1'],'＿＿',None)); used.add(i)
            toks.sort(key=lambda t:t[0])
            s='';prev=None;inu=False
            for x0,x1,t,u in toks:
                if prev is not None:
                    gap=x0-prev
                    if gap>8: s+=('⟧' if inu else '')+'\t'; inu=False if inu else inu
                    elif gap>2.5: s+=' '
                if u and not inu: s+='⟦';inu=True
                if not u and inu and u is not None: s+='⟧';inu=False
                if u is None and inu: s+='⟧';inu=False
                s+=t; prev=x1
            if inu: s+='⟧'
            items.append({'p':start_page+pi,'y':round(top,1),'b':round(bot,1),'x':round(ch[0]['x0'],1),'x1':round(max(c['x1'] for c in ch),1),'s':s})
        items.sort(key=lambda i:i['y'])
        out.extend(items)
    return out
if __name__=='__main__':
    for it in render(sys.argv[1], int(sys.argv[2]) if len(sys.argv)>2 else 0, int(sys.argv[3]) if len(sys.argv)>3 else None):
        print(f"{it['p']:>2} {it['x']:>6} | {it['s']}")
