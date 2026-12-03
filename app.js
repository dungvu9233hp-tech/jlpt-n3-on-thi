'use strict';
/* ================= data ================= */
const SEC = {
  V1: { name: 'Đọc Kanji', jp: '漢字読み', part: 'V', k: 8, instr: '＿＿のことばの読み方として最もよいものを、1・2・3・4から一つえらびなさい。' },
  V2: { name: 'Viết Kanji', jp: '表記', part: 'V', k: 6, instr: '＿＿のことばを漢字で書くとき、最もよいものを、1・2・3・4から一つえらびなさい。' },
  V3: { name: 'Điền từ theo ngữ cảnh', jp: '文脈規定', part: 'V', k: 11, instr: '（　　）に入れるのに最もよいものを、1・2・3・4から一つえらびなさい。' },
  V4: { name: 'Từ gần nghĩa', jp: '言い換え類義', part: 'V', k: 5, instr: '＿＿に意味が最も近いものを、1・2・3・4から一つえらびなさい。' },
  V5: { name: 'Cách dùng từ', jp: '用法', part: 'V', k: 5, instr: 'つぎのことばの使い方として最もよいものを、1・2・3・4から一つえらびなさい。' },
  G1: { name: 'Chọn mẫu ngữ pháp', jp: '文法形式の判断', part: 'G', k: 13, instr: 'つぎの文の（　　）に入れるのに最もよいものを、1・2・3・4から一つえらびなさい。' },
  G2: { name: 'Sắp xếp câu ★', jp: '文の組み立て', part: 'G', k: 5, instr: 'つぎの文の ★ に入る最もよいものを、1・2・3・4から一つえらびなさい。' },
  G3: { name: 'Ngữ pháp đoạn văn', jp: '文章の文法', part: 'G', k: 0, instr: 'つぎの文章を読んで、文章全体の内容を考えて、空欄に入る最もよいものを、1・2・3・4から一つえらびなさい。' },
  R4: { name: 'Đoạn văn ngắn', jp: '内容理解（短文）', part: 'R', groups: 4, instr: 'つぎの文章を読んで、質問に答えなさい。答えは、1・2・3・4から最もよいものを一つえらびなさい。' },
  R5: { name: 'Đoạn văn vừa', jp: '内容理解（中文）', part: 'R', groups: 2, instr: 'つぎの文章を読んで、質問に答えなさい。答えは、1・2・3・4から最もよいものを一つえらびなさい。' },
  R6: { name: 'Đoạn văn dài', jp: '内容理解（長文）', part: 'R', groups: 1, instr: 'つぎの文章を読んで、質問に答えなさい。答えは、1・2・3・4から最もよいものを一つえらびなさい。' },
  R7: { name: 'Tìm thông tin', jp: '情報検索', part: 'R', groups: 1, instr: '右のページを読んで、下の質問に答えなさい。答えは、1・2・3・4から最もよいものを一つえらびなさい。' },
};
const SIDS = Object.keys(SEC);
const PART = {
  V: { name: 'Từ vựng', jp: '文字・語彙', min: 30 },
  G: { name: 'Ngữ pháp', jp: '文法', min: 25 },
  R: { name: 'Đọc hiểu', jp: '読解', min: 45 },
};
const QT = {
  lydo: { name: 'Hỏi lý do', jp: '理由', pat: '〜とあるが、なぜか／どうしてか', tip: 'Tìm đúng câu được gạch chân rồi đọc kỹ 1–2 câu ngay trước và sau nó. Lý do thường đi kèm 〜から, 〜ので, 〜ため, 〜のだ hoặc nằm ở câu giải thích ngay sau.' },
  gachchan: { name: 'Ý nghĩa phần gạch chân, từ chỉ thị', jp: '下線部・指示語', pat: '〜とあるが、何か／どのようなことか／何を指しているか', tip: 'Từ chỉ thị こ・そ (この, その, そういう…) hầu như luôn chỉ nội dung ngay phía trước. Thử thay lựa chọn vào chỗ gạch chân xem câu có còn đúng nghĩa không.' },
  ychinh: { name: 'Ý chính, quan điểm tác giả', jp: '主張・筆者の考え', pat: '筆者が一番言いたいことは何か／「私」はどう考えているか／テーマは何か', tip: 'Đọc kỹ đoạn cuối và các câu có 〜と思う, 〜のではないだろうか, 〜べきだ, 〜大切だ. Loại các lựa chọn chỉ đúng một chi tiết nhỏ nhưng không phải ý chính.' },
  vieclam: { name: 'Việc cần làm, lời nhờ trong thư/thông báo', jp: '依頼・すべきこと', pat: '〜しなければならないことは何か／このメールで頼まれていることは何か', tip: 'Tìm các câu 〜てください, 〜てほしい, 〜なければならない, お願いします. Để ý hạn chót, chữ まず (trước tiên) và ai là người phải làm.' },
  dien: { name: 'Điền vào chỗ trống', jp: '空欄補充', pat: '（　）に入れるのに最もよいものはどれか', tip: 'Xem quan hệ logic giữa câu trước và câu sau chỗ trống (nguyên nhân, đối lập, ví dụ) và ý của cả đoạn.' },
  chitiet: { name: 'Chi tiết, nội dung đúng', jp: '内容一致', pat: '〜について、正しいもの／合っているものはどれか', tip: 'Đối chiếu từng lựa chọn với bài, gạch chỗ tương ứng. Cẩn thận lựa chọn nói quá (いつも, 必ず, 全部) hoặc đảo ngược chủ thể.' },
  tracuu: { name: 'Tìm thông tin', jp: '情報検索', pat: '〜さんの希望に合うものはどれか／いくら払うか', tip: 'Đọc câu hỏi trước, gạch hết điều kiện (ngày, giờ, đối tượng, số người, giá). Dò bảng theo từng điều kiện và đừng bỏ qua các dòng ghi chú ※ ở cuối.' },
};
const QTS = Object.keys(QT);

const Q = [];
const GROUPS = new Map(); // gid -> [question ids]
for (const ex of window.EXAMS) {
  for (const s of ex.s) {
    if (s.g) {
      s.g.forEach((g, gi) => {
        const gid = `${ex.id}/${s.id}/g${gi}`;
        GROUPS.set(gid, []);
        for (const [n, q, o, a, t, note] of g.qs) {
          const id = `${ex.id}/${s.id}/${n}`;
          Q.push({ id, ex: ex.id, label: ex.label, sid: s.id, n, q, o, a, t, note: note || null, p: g.p || null, img: g.img || null, w: g.w, h: g.h, gid });
          GROUPS.get(gid).push(id);
        }
      });
    } else {
      for (const [n, q, o, a, note] of s.qs) {
        const gid = s.id === 'G3' ? `${ex.id}/G3` : null;
        const id = `${ex.id}/${s.id}/${n}`;
        Q.push({ id, ex: ex.id, label: ex.label, sid: s.id, n, q, o, a, note: note || null, p: s.p || null, gid });
        if (gid) { if (!GROUPS.has(gid)) GROUPS.set(gid, []); GROUPS.get(gid).push(id); }
      }
    }
  }
}
const QM = new Map(Q.map(q => [q.id, q]));
const EXAMS = [...window.EXAMS].sort((a, b) => b.id.localeCompare(a.id));
const isR = sid => SEC[sid].part === 'R';

/* ================= storage ================= */
const store = {
  get(k, d) { try { const v = localStorage.getItem('n3:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('n3:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
};
let stats = store.get('stats', {});          // id -> [ok, ng, lastOk]
let history = store.get('history', []);      // mock results
function record(id, ok) {
  const s = stats[id] || [0, 0, 0];
  if (ok) s[0]++; else s[1]++;
  s[2] = ok ? 1 : 0;
  stats[id] = s;
  store.set('stats', stats);
  updateBadge();
}
const wrongIds = () => Object.keys(stats).filter(id => stats[id][2] === 0 && QM.has(id));
function updateBadge() { const n = wrongIds().length; document.getElementById('wrongBadge').textContent = n ? n : ''; }

/* ================= helpers ================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const app = document.getElementById('app');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const num = n => n.toLocaleString('vi-VN');
/** shuffle but keep questions of the same passage together and in order */
function groupShuffle(list) {
  const buckets = new Map();
  for (const q of list) { const k = q.gid || q.id; if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(q); }
  return shuffle([...buckets.values()]).flatMap(b => b.sort((a, c) => a.n - c.n));
}

function fmt(s) {
  let h = esc(s);
  h = h.replace(/^([（(][^）)\n]{1,8}[）)])(?=[^\n])/, '$1\n');
  h = h.replace(/⟦([^⟧]*)⟧/g, '<u>$1</u>');
  h = h.replace(//g, '<span class="bl"></span>').replace(/★/g, '<span class="bl star">★</span>');
  return h.replace(/\n/g, '<br>');
}
function fmtPassage(p, cur) {
  return esc(p).split('\n').map(par => '<p>' + par.replace(/[（(](\d{2})([ab]?)[）)]/g, (m, n, s) =>
    `<span class="gap${+n === cur ? ' cur' : ''}" data-gap="${n}">（${n}${s}）</span>`) + '</p>').join('');
}
/** render reading text; ranges = [[start, end), ...] raw-index ranges to highlight as evidence */
function fmtReading(p, ranges = []) {
  const inR = i => ranges.some(([a, b]) => i >= a && i < b);
  let out = '<p>', u = false, m = false, cu = false, cm = false;
  const close = () => { if (cm) out += '</mark>'; if (cu) out += '</u>'; cu = cm = false; };
  for (let i = 0; i < p.length; i++) {
    const c = p[i];
    if (c === '⟦') { u = true; continue; }
    if (c === '⟧') { u = false; continue; }
    if (c === '\n') { close(); out += '</p><p>'; continue; }
    m = inR(i);
    if (u !== cu || m !== cm) { close(); if (u) out += '<u>'; if (m) out += '<mark class="ev">'; cu = u; cm = m; }
    out += esc(c);
  }
  close();
  return out + '</p>';
}
/** find quotes in raw text ignoring whitespace and underline markers; returns raw index ranges */
function findRanges(raw, quotes) {
  const map = [], skip = /[\s　⟦⟧【】]/;
  let norm = '';
  for (let i = 0; i < raw.length; i++) if (!skip.test(raw[i])) { norm += raw[i]; map.push(i); }
  const out = [];
  for (const qt of quotes || []) {
    const nq = [...qt].filter(c => !skip.test(c)).join('');
    if (!nq) continue;
    const at = norm.indexOf(nq);
    if (at >= 0) out.push([map[at], map[at + nq.length - 1] + 1]);
  }
  return out;
}
/* ---------- translations (loaded per exam on demand) ---------- */
const VI = {};
function loadVI(ex) {
  if (!VI[ex]) VI[ex] = fetch(`vi/${ex}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  return VI[ex];
}
function trHTML(q, it) {
  if (!it) return '<p class="muted small">Câu này chưa có bản dịch.</p>';
  const ov = (it.ov || []).map((o, i) => `<li class="${i + 1 === q.a ? 'ok' : ''}"><b>${i + 1}.</b> ${esc(o)}</li>`).join('');
  let h = `<div class="tr-row"><span class="tr-k">Dịch đề</span><div>${esc(it.qv || '–')}</div></div>
    <div class="tr-row"><span class="tr-k">Đáp án</span><ol class="tr-ov">${ov}</ol></div>`;
  if (it.ev && it.ev.length) {
    h += `<div class="tr-row"><span class="tr-k">Căn cứ ${q.img ? 'trong tài liệu' : 'trong bài'}</span><div>${it.ev.map(e => `<blockquote class="jp">${esc(e)}</blockquote>`).join('')}<div class="tr-evv">${esc(it.evv || '')}</div></div></div>`;
    if (it.voc && it.voc.length) h += `<div class="tr-row"><span class="tr-k">Từ vựng</span><table class="voc"><tbody>${it.voc.map(v => `<tr><td class="jp">${esc(v[0])}</td><td class="jp muted">${esc(v[1])}</td><td>${esc(v[2])}</td></tr>`).join('')}</tbody></table></div>`;
  }
  h += `<div class="tr-row"><span class="tr-k">Giải thích</span><div>${esc(it.ex || '–')}</div></div>`;
  return h;
}
/** fill a translation box and highlight evidence in the given passage element */
function showTranslation(q, box, passageEl) {
  box.innerHTML = '<p class="muted small">Đang tải bản dịch…</p>';
  loadVI(q.ex).then(d => {
    const it = (d.items || d)[`${q.sid}/${q.n}`];
    box.innerHTML = trHTML(q, it);
    if (it && it.ev && passageEl && q.p) {
      const rs = findRanges(q.p, it.ev);
      if (rs.length) {
        passageEl.innerHTML = fmtReading(q.p, rs);
        const mk = passageEl.querySelector('mark.ev');
        if (mk && passageEl.scrollHeight > passageEl.clientHeight) passageEl.scrollTop = Math.max(0, mk.offsetTop - passageEl.offsetTop - 40);
      }
    }
  });
}
function srcHTML(q) {
  if (q.img) return `<figure class="doc"><a href="${q.img}" target="_blank" rel="noopener" title="Mở ảnh cỡ lớn"><img src="${q.img}" width="${q.w}" height="${q.h}" alt="Tài liệu của câu hỏi tìm thông tin, đề tháng ${q.label}" loading="lazy"></a><figcaption>Bấm vào ảnh để xem cỡ lớn.</figcaption></figure>`;
  return `<div class="reading">${fmtReading(q.p || '')}</div>`;
}
const isCols = q => q.sid !== 'V5' && !isR(q.sid) && q.o.every(o => o.replace(/⟦|⟧/g, '').length <= 12);

function optsHTML(q, key = '') {
  const cols = isCols(q) || (isR(q.sid) && q.o.every(o => o.length <= 8));
  return `<ol class="opts${cols ? ' cols' : ''}">` + q.o.map((o, i) =>
    `<li><button class="opt" data-k="${key}" data-i="${i + 1}" aria-label="Lựa chọn ${i + 1}: ${esc(o.replace(/⟦|⟧/g, ''))}">` +
    `<span class="bub" aria-hidden="true">${i + 1}</span><span class="t">${fmt(o)}</span></button></li>`).join('') + '</ol>';
}
const PEN_O = '<svg class="pen draw" viewBox="0 0 34 44" aria-hidden="true"><ellipse cx="17" cy="22" rx="15" ry="19" transform="rotate(-8 17 22)"/></svg>';
const PEN_X = '<svg class="pen draw" viewBox="0 0 34 44" aria-hidden="true"><path d="M5 38 L30 5"/></svg>';
function grade(container, chosen, answer, animate = true) {
  $$('.opt', container).forEach(b => {
    const i = +b.dataset.i;
    b.disabled = true;
    b.classList.toggle('sel', i === chosen);
    $$('.pen', b).forEach(p => p.remove());
    let pen = '';
    if (i === answer) { pen = PEN_O; b.classList.add('right'); }
    if (i === chosen && chosen !== answer) pen += PEN_X;
    if (pen) b.insertAdjacentHTML('beforeend', animate ? pen : pen.replace(/pen draw/g, 'pen'));
  });
}
function typeTag(q) { return q.t ? `<span class="qtype">${esc(QT[q.t].name)}</span>` : ''; }
function qMeta(q) {
  return `<div class="qmeta"><span class="type">${esc(SEC[q.sid].name)} <span class="jp">${SEC[q.sid].jp}</span>${typeTag(q)}</span><span>Đề tháng ${q.label}, câu ${q.n}</span></div>`;
}
function qBody(q, withInstr = true) {
  let h = withInstr ? `<div class="instr">${SEC[q.sid].instr}</div>` : '';
  if (q.sid === 'G3' && q.p) h += `<div class="passage">${fmtPassage(q.p, q.n)}</div>`;
  if (q.sid === 'G3') h += `<div class="qtext"><span class="qnum">${q.n}</span>Chọn từ điền vào chỗ trống (${q.n}).</div>`;
  else h += `<div class="qtext">${isR(q.sid) ? `<span class="qnum">${q.n}</span>` : ''}${fmt(q.q)}</div>`;
  return h;
}
function scrollGap(root) {
  const box = $('.passage', root), g = $('.gap.cur', root);
  if (box && g) box.scrollTop = Math.max(0, g.offsetTop - box.offsetTop - 60);
}

/* ================= router ================= */
let practice = null, mock = null, lastResult = null, timerId = null;
function go(h) { if (location.hash === h) route(); else location.hash = h; }
window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', e => { if (mock && !mock.done) { e.preventDefault(); e.returnValue = ''; } });
function route() {
  const h = location.hash.replace(/^#/, '') || '/';
  if (timerId && !h.startsWith('/mock/run')) { clearInterval(timerId); timerId = null; }
  app.classList.remove('has-sheet');
  $$('.top nav a').forEach(a => a.classList.toggle('on', h === '/' ? a.dataset.nav === 'home' : h.startsWith('/' + a.dataset.nav)));
  document.onkeydown = null;
  app.onclick = null;
  if (h === '/practice') viewPracticeSetup();
  else if (h === '/practice/run') practice ? viewPracticeRun() : go('#/practice');
  else if (h === '/reading') viewReading();
  else if (h.startsWith('/mock/run')) mock ? viewMockRun() : go('#/mock');
  else if (h.startsWith('/mock')) viewMockSetup(new URLSearchParams(h.split('?')[1] || '').get('exam'));
  else if (h === '/result') lastResult ? viewResult() : go('#/mock');
  else if (h === '/notebook') viewNotebook();
  else viewHome();
  window.scrollTo(0, 0);
}

/* ================= home ================= */
function bestLabel(b) {
  if (!b) return '<span class="muted">–</span>';
  const parts = Object.entries(b).sort((x, y) => y[0].length - x[0].length);
  const [k, v] = parts[0];
  const names = { VGR: 'cả 3 phần', VG: 'từ vựng + ngữ pháp', V: 'từ vựng', G: 'ngữ pháp', R: 'đọc hiểu' };
  return `<span class="score-pill">${v}%</span> <span class="muted small">${names[k] || ''}</span>`;
}
function viewHome() {
  const done = Object.keys(stats).filter(id => QM.has(id));
  const ok = done.reduce((s, id) => s + stats[id][0], 0), all = done.reduce((s, id) => s + stats[id][0] + stats[id][1], 0);
  let best = store.get('best', {});
  const day = Math.floor(Date.now() / 864e5);
  const pool = Q.filter(q => !q.gid);
  const dq = pool[(day * 7919) % pool.length];
  const first = EXAMS[EXAMS.length - 1].label, last = EXAMS[0].label;
  const nR = Q.filter(q => isR(q.sid)).length;

  app.innerHTML = `
  <section class="home-hero">
    <div>
      <h1>Luyện đề N3 bằng đề thi thật</h1>
      <p class="lede">${num(Q.length)} câu hỏi từ ${EXAMS.length} đề JLPT N3, tháng ${first} đến tháng ${last}: từ vựng, ngữ pháp và ${num(nR)} câu đọc hiểu chia theo dạng. Ôn từng dạng với đáp án ngay, hoặc làm cả đề có tính giờ.</p>
      <div class="row">
        <a class="btn primary" href="#/practice">Bắt đầu ôn tập</a>
        <a class="btn" href="#/reading">Luyện đọc hiểu theo dạng</a>
        <a class="btn ghost" href="#/mock">Làm đề thi thử</a>
      </div>
      <div class="stat-line">
        <div><b>${num(done.length)}</b>câu đã làm</div>
        <div><b>${all ? Math.round(ok / all * 100) + '%' : '–'}</b>tỉ lệ trả lời đúng</div>
        <div><b>${num(wrongIds().length)}</b>câu cần ôn lại</div>
      </div>
    </div>
    <div>
      <div class="daily-label">Câu hỏi hôm nay</div>
      <div class="qcard" id="daily">${qMeta(dq)}${qBody(dq)}${optsHTML(dq)}<div id="dailyFb"></div></div>
    </div>
  </section>
  ${history.length ? `<section style="margin-bottom:40px"><h2>Lần thi thử gần đây</h2><div class="table-wrap"><table class="exams"><thead><tr><th>Ngày</th><th>Đề</th><th>Phần</th><th>Điểm</th></tr></thead><tbody>
    ${history.slice(0, 5).map(r => `<tr><td>${new Date(r.t).toLocaleDateString('vi-VN')}</td><td>${esc(r.title)}</td><td>${esc(r.parts)}</td><td class="num"><span class="score-pill">${r.ok}/${r.total}</span></td></tr>`).join('')}
  </tbody></table></div></section>` : ''}
  <section>
    <h2>Các đề trong bộ</h2>
    <div class="table-wrap"><table class="exams">
      <thead><tr><th>Đề thi</th><th>Số câu</th><th>Đã làm</th><th>Điểm thi thử cao nhất</th><th></th></tr></thead>
      <tbody>${EXAMS.map(ex => {
        const ids = Q.filter(q => q.ex === ex.id);
        const d = ids.filter(q => stats[q.id]).length;
        const b = typeof best[ex.id] === 'number' ? { VG: best[ex.id] } : best[ex.id];
        return `<tr><td>Tháng ${ex.label}</td><td class="num">${ids.length}</td><td class="num">${d}/${ids.length}</td>
          <td class="num">${bestLabel(b)}</td>
          <td><a class="btn ghost small" href="#/mock?exam=${ex.id}">Thi thử</a></td></tr>`;
      }).join('')}</tbody>
    </table></div>
  </section>`;
  const card = $('#daily');
  card.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    const i = +b.dataset.i; const okk = i === dq.a;
    grade(card, i, dq.a); record(dq.id, okk);
    $('#dailyFb').innerHTML = `<div class="feedback"><span class="verdict ${okk ? 'ok' : 'ng'}">${okk ? 'Chính xác.' : `Chưa đúng. Đáp án là ${dq.a}.`}</span><a class="btn small" href="#/practice">Ôn thêm</a></div>`;
  });
}

/* ================= reading overview ================= */
function viewReading() {
  const R = Q.filter(q => isR(q.sid));
  const cnt = f => R.filter(f).length;
  const doneRate = f => { const xs = R.filter(f).filter(q => stats[q.id]); if (!xs.length) return ''; const ok = xs.filter(q => stats[q.id][2] === 1).length; return `${xs.length} câu đã làm, đúng ${Math.round(ok / xs.length * 100)}% ở lần gần nhất`; };
  const PARTINFO = {
    R4: 'Bốn bài đọc ngắn (khoảng 150–200 chữ), mỗi bài 1 câu hỏi. Hay gặp thư, email, bản ghi nhớ, thông báo và các đoạn ý kiến ngắn.',
    R5: 'Hai bài khoảng 350 chữ, mỗi bài 3 câu hỏi. Thường là bài kể chuyện hoặc giải thích; câu hỏi đi theo thứ tự của bài.',
    R6: 'Một bài dài khoảng 550 chữ với 4 câu hỏi. Câu cuối thường hỏi ý chính hoặc quan điểm của người viết.',
    R7: 'Một tài liệu thông tin (thông báo, bảng giá, lịch, tờ quảng cáo) với 2 câu hỏi. Cần dò điều kiện trong bảng, không cần đọc hết.',
  };
  app.innerHTML = `
  <h1>Đọc hiểu theo dạng</h1>
  <p class="lede">${num(R.length)} câu đọc hiểu từ ${EXAMS.length} đề, chia theo 4 dạng bài trong đề và 7 dạng câu hỏi. Chọn một dạng để luyện; bài đọc sẽ hiện bên cạnh câu hỏi.</p>
  <h2 class="mt">Theo dạng bài trong đề</h2>
  <div class="tgrid">${['R4', 'R5', 'R6', 'R7'].map(s => `
    <article class="tcard">
      <h3><span class="jp mark">問題${s.slice(1)}</span> ${SEC[s].name} <span class="jp muted small">${SEC[s].jp}</span></h3>
      <p>${PARTINFO[s]}</p>
      <p class="small muted">${cnt(q => q.sid === s)} câu trong bộ đề.${doneRate(q => q.sid === s) ? ' ' + doneRate(q => q.sid === s) + '.' : ''}</p>
      <button class="btn" data-sid="${s}">Luyện dạng bài này</button>
    </article>`).join('')}</div>
  <h2 class="mt">Theo dạng câu hỏi</h2>
  <div class="tgrid">${QTS.map(t => `
    <article class="tcard">
      <h3>${QT[t].name} <span class="jp muted small">${QT[t].jp}</span></h3>
      <p class="jp pat">${esc(QT[t].pat)}</p>
      <p>${QT[t].tip}</p>
      <p class="small muted">${cnt(q => q.t === t)} câu trong bộ đề.${doneRate(q => q.t === t) ? ' ' + doneRate(q => q.t === t) + '.' : ''}</p>
      <button class="btn" data-t="${t}">Luyện dạng câu hỏi này</button>
    </article>`).join('')}</div>`;
  app.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const list = R.filter(q => b.dataset.sid ? q.sid === b.dataset.sid : q.t === b.dataset.t);
    startPractice(groupShuffle(list).slice(0, 20).map(q => q.id));
  };
}

/* ================= practice ================= */
function viewPracticeSetup() {
  const cfg = Object.assign({ types: SIDS.filter(s => !isR(s)), qtypes: QTS, exams: EXAMS.map(e => e.id), count: 20, src: 'all', order: 'random' }, store.get('pcfg', {}));
  let types = new Set(cfg.types.filter(s => SEC[s])), qtypes = new Set(cfg.qtypes.filter(t => QT[t])), exams = new Set(cfg.exams.filter(id => EXAMS.some(e => e.id === id)));
  if (!exams.size) exams = new Set(EXAMS.map(e => e.id));
  if (!qtypes.size) qtypes = new Set(QTS);
  let { count, src, order } = cfg;

  const pool = () => Q.filter(q => types.has(q.sid) && exams.has(q.ex) && (!q.t || qtypes.has(q.t)) &&
    (src === 'all' || (src === 'new' && !stats[q.id]) || (src === 'wrong' && stats[q.id] && stats[q.id][2] === 0)));
  const seg = (name, val, items) => `<div class="seg" role="group" data-seg="${name}">${items.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(val)}">${l}</button>`).join('')}</div>`;
  const chip = s => `<button type="button" class="chip" data-type="${s}" aria-pressed="${types.has(s)}">${SEC[s].name}<small><span class="jp">${SEC[s].jp}</span>, ${Q.filter(q => q.sid === s).length} câu</small></button>`;

  function render() {
    const n = pool().length;
    const take = count === 0 ? n : Math.min(count, n);
    const anyR = [...types].some(isR);
    app.innerHTML = `
    <h1>Ôn tập</h1>
    <p class="lede">Chọn dạng bài và đề muốn luyện. Mỗi câu có đáp án ngay sau khi chọn.</p>
    <div class="panel">
      ${['V', 'G', 'R'].map(p => `
        <div class="group-title"><h3>${PART[p].name} <span class="jp muted">${PART[p].jp}</span></h3>
          <button class="link" data-allp="${p}">${SIDS.filter(s => SEC[s].part === p).every(s => types.has(s)) ? 'Bỏ chọn cả phần' : 'Chọn cả phần'}</button></div>
        <div class="chips">${SIDS.filter(s => SEC[s].part === p).map(chip).join('')}</div>`).join('')}
      ${anyR ? `<div class="group-title"><h3>Dạng câu hỏi đọc hiểu</h3><button class="link" data-allqt>${qtypes.size === QTS.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}</button></div>
        <div class="chips">${QTS.map(t => `<button type="button" class="chip" data-qt="${t}" aria-pressed="${qtypes.has(t)}">${QT[t].name}<small><span class="jp">${QT[t].jp}</span>, ${Q.filter(q => q.t === t).length} câu</small></button>`).join('')}</div>` : ''}
    </div>
    <div class="panel">
      <div class="group-title"><h3>Đề thi</h3><button class="link" data-allex>${exams.size === EXAMS.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}</button></div>
      <div class="chips">${EXAMS.map(e => `<button type="button" class="chip year" data-ex="${e.id}" aria-pressed="${exams.has(e.id)}">${e.label}</button>`).join('')}</div>
    </div>
    <div class="panel">
      <div class="row" style="gap:28px;align-items:flex-start">
        <div><h3>Lấy câu hỏi từ</h3>${seg('src', src, [['all', 'Tất cả'], ['new', 'Chưa làm'], ['wrong', 'Đã làm sai']])}</div>
        <div><h3>Số câu</h3>${seg('count', count, [[10, '10'], [20, '20'], [50, '50'], [0, 'Tất cả']])}</div>
        <div><h3>Thứ tự</h3>${seg('order', order, [['random', 'Ngẫu nhiên'], ['exam', 'Theo đề']])}</div>
      </div>
      ${anyR ? '<p class="muted small" style="margin:14px 0 0">Các câu cùng một bài đọc luôn đi liền nhau.</p>' : ''}
    </div>
    <div class="setup-foot">
      <span class="muted">${n ? `Có ${num(n)} câu phù hợp.` : 'Không có câu nào phù hợp. Hãy chọn thêm dạng bài hoặc đề.'}</span>
      <button class="btn primary" id="start" ${take ? '' : 'disabled'}>Bắt đầu ${take ? `${num(take)} câu` : ''}</button>
    </div>`;
  }
  render();
  app.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.type) { types.has(t.dataset.type) ? types.delete(t.dataset.type) : types.add(t.dataset.type); }
    else if (t.dataset.qt) { qtypes.has(t.dataset.qt) ? qtypes.delete(t.dataset.qt) : qtypes.add(t.dataset.qt); }
    else if ('allqt' in t.dataset) { qtypes = qtypes.size === QTS.length ? new Set() : new Set(QTS); }
    else if (t.dataset.allp) { const ss = SIDS.filter(s => SEC[s].part === t.dataset.allp); const all = ss.every(s => types.has(s)); ss.forEach(s => all ? types.delete(s) : types.add(s)); }
    else if (t.dataset.ex) { exams.has(t.dataset.ex) ? exams.delete(t.dataset.ex) : exams.add(t.dataset.ex); }
    else if ('allex' in t.dataset) { exams = exams.size === EXAMS.length ? new Set() : new Set(EXAMS.map(e => e.id)); }
    else if (t.closest('[data-seg]')) {
      const k = t.closest('[data-seg]').dataset.seg, v = t.dataset.v;
      if (k === 'count') count = +v; if (k === 'src') src = v; if (k === 'order') order = v;
    } else if (t.id === 'start') {
      store.set('pcfg', { types: [...types], qtypes: [...qtypes], exams: [...exams], count, src, order });
      let list = pool();
      list = order === 'random' ? groupShuffle(list) : list.sort((a, b) => a.ex.localeCompare(b.ex) || SIDS.indexOf(a.sid) - SIDS.indexOf(b.sid) || a.n - b.n);
      if (count) list = list.slice(0, count);
      startPractice(list.map(q => q.id));
      return;
    } else return;
    render();
  };
}
function startPractice(ids) {
  app.onclick = null;
  practice = { ids, i: 0, ans: {} };
  go('#/practice/run');
}
function viewPracticeRun() {
  app.onclick = null;
  const P = practice;
  if (P.i >= P.ids.length) return viewPracticeDone();
  const q = QM.get(P.ids[P.i]);
  const answered = P.ans[q.id];
  const R = isR(q.sid);
  const prevSame = P.i > 0 && QM.get(P.ids[P.i - 1]).gid && QM.get(P.ids[P.i - 1]).gid === q.gid;
  const qPart = `${qBody(q, !R)}${optsHTML(q)}<div id="fb"></div>`;
  app.innerHTML = `<div class="${R ? 'practice-wide' : 'practice-wrap'}">
    <div class="row" style="justify-content:space-between;margin-bottom:10px"><span class="muted">Câu ${P.i + 1} / ${P.ids.length}</span>
      <button class="btn ghost small" id="quit">Kết thúc lượt ôn</button></div>
    <div class="progress"><i style="width:${P.i / P.ids.length * 100}%"></i></div>
    <div class="qcard" id="card">${qMeta(q)}${R ? `<div class="rd"><div class="rd-src" id="src">${srcHTML(q)}</div><div class="rd-q">${qPart}</div></div>` : qPart}</div>
    <p class="kbd" style="margin-top:12px">Phím tắt: 1–4 để chọn, Enter để sang câu tiếp.</p></div>`;
  const card = $('#card');
  scrollGap(card);
  if (R && prevSame && P.srcScroll != null) { const s = $('#src .reading'); if (s) s.scrollTop = P.srcScroll; }
  const next = () => { const s = $('#src .reading'); P.srcScroll = s ? s.scrollTop : null; P.i++; viewPracticeRun(); if (!R) window.scrollTo(0, 0); };
  const answer = i => {
    if (P.ans[q.id]) return;
    P.ans[q.id] = i;
    const ok = i === q.a;
    grade(card, i, q.a); record(q.id, ok);
    $('#fb').innerHTML = (q.note ? `<p class="note">${esc(q.note)}</p>` : '') + `<div class="feedback"><span class="verdict ${ok ? 'ok' : 'ng'}">${ok ? 'Chính xác.' : `Chưa đúng. Đáp án là ${q.a}.`}</span>
      <button class="btn primary" id="next">${P.i + 1 < P.ids.length ? 'Câu tiếp theo' : 'Xem kết quả'}</button></div>`;
    $('#next').onclick = next; $('#next').focus({ preventScroll: true });
    const box = document.createElement('div'); box.className = 'tr'; $('#fb').appendChild(box);
    showTranslation(q, box, R ? $('#src .reading') : null);
  };
  if (answered) answer(answered);
  card.addEventListener('click', e => { const b = e.target.closest('.opt'); if (b && !b.disabled) answer(+b.dataset.i); });
  $('#quit').onclick = () => { P.ids = P.ids.slice(0, P.i + (P.ans[q.id] ? 1 : 0)); P.i = P.ids.length; viewPracticeRun(); };
  document.onkeydown = e => {
    if (e.target.closest('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[1-4]$/.test(e.key)) answer(+e.key);
    else if ((e.key === 'Enter' || e.key === 'ArrowRight') && P.ans[q.id] && e.target.id !== 'next') { e.preventDefault(); next(); }
  };
}
function breakdown(ids, ans) {
  const bySec = SIDS.map(s => { const xs = ids.filter(id => QM.get(id).sid === s); return [s, xs.filter(id => ans[id] === QM.get(id).a).length, xs.length]; }).filter(x => x[2]);
  const byType = QTS.map(t => { const xs = ids.filter(id => QM.get(id).t === t); return [t, xs.filter(id => ans[id] === QM.get(id).a).length, xs.length]; }).filter(x => x[2]);
  return { bySec, byType };
}
function viewPracticeDone() {
  const P = practice;
  const ids = P.ids.filter(id => P.ans[id]);
  const ok = ids.filter(id => P.ans[id] === QM.get(id).a).length;
  const wrong = ids.filter(id => P.ans[id] !== QM.get(id).a);
  const { bySec, byType } = breakdown(ids, P.ans);
  app.innerHTML = `<div class="practice-wrap">
    <div class="result-top">${scoreCircle(ok, ids.length)}
      <div><h1>${ids.length ? (ok === ids.length ? 'Đúng hết. Rất tốt.' : `Đúng ${ok} trên ${ids.length} câu`) : 'Lượt ôn đã kết thúc'}</h1>
        ${secTable(bySec)}${byType.length ? `<h3 class="mt-s">Theo dạng câu hỏi đọc hiểu</h3>${typeTable(byType)}` : ''}</div></div>
    <div class="row">
      ${wrong.length ? `<button class="btn primary" id="redo">Làm lại ${wrong.length} câu sai</button>` : ''}
      <a class="btn" href="#/practice">Lượt ôn mới</a>
    </div></div>`;
  if (wrong.length) $('#redo').onclick = () => startPractice(groupShuffle(wrong.map(id => QM.get(id))).map(q => q.id));
}
function scoreCircle(ok, total) {
  return `<div class="big-score"><svg viewBox="0 0 168 168" aria-hidden="true"><ellipse cx="84" cy="84" rx="78" ry="74" transform="rotate(-12 84 84)"/></svg>
    <div><b>${total ? Math.round(ok / total * 100) : 0}</b><span>điểm / 100</span></div></div>`;
}
const barRow = (name, jp, ok, n) => `<tr><td>${name} <span class="jp muted small">${jp}</span><div class="bar"><i style="width:${n ? ok / n * 100 : 0}%"></i></div></td><td>${ok}/${n}</td></tr>`;
const secTable = rows => `<table class="sec-table"><tbody>${rows.map(([s, ok, n]) => barRow(SEC[s].name, SEC[s].jp, ok, n)).join('')}</tbody></table>`;
const typeTable = rows => `<table class="sec-table"><tbody>${rows.map(([t, ok, n]) => barRow(QT[t].name, QT[t].jp, ok, n)).join('')}</tbody></table>`;

/* ================= mock exam ================= */
const PARTS_OPT = [['VGR', 'Cả 3 phần'], ['VG', 'Từ vựng + Ngữ pháp'], ['V', 'Chỉ từ vựng'], ['G', 'Chỉ ngữ pháp'], ['R', 'Chỉ đọc hiểu']];
const partsName = p => (PARTS_OPT.find(x => x[0] === p) || [, p])[1];
function viewMockSetup(preset) {
  const mc = store.get('mcfg', {});
  let exam = preset && EXAMS.some(e => e.id === preset) ? preset : (mc.exam || 'random');
  let parts = PARTS_OPT.some(x => x[0] === mc.parts) ? mc.parts : 'VGR';
  let timed = mc.timed ?? true;
  function render() {
    const mins = [...parts].reduce((s, p) => s + PART[p].min, 0);
    app.innerHTML = `
    <h1>Thi thử</h1>
    <p class="lede">Làm bài như trong phòng thi: tô đáp án trên phiếu, nộp bài rồi xem điểm theo từng dạng câu hỏi.</p>
    <div class="panel">
      <h3>Chọn đề</h3>
      <div class="chips">
        <button type="button" class="chip" data-exam="random" aria-pressed="${exam === 'random'}">Đề tổng hợp ngẫu nhiên<small>Trộn câu và bài đọc từ ${EXAMS.length} đề, đúng cấu trúc đề thật</small></button>
      </div>
      <div class="chips" style="margin-top:10px">${EXAMS.map(e => `<button type="button" class="chip year" data-exam="${e.id}" aria-pressed="${exam === e.id}">Tháng ${e.label}</button>`).join('')}</div>
    </div>
    <div class="panel"><div class="row" style="gap:28px;align-items:flex-start">
      <div><h3>Phần thi</h3><div class="seg seg-wrap" data-seg="parts">
        ${PARTS_OPT.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === parts}">${l}</button>`).join('')}</div></div>
      <div><h3>Thời gian</h3><div class="seg" data-seg="timed">
        <button type="button" data-v="1" aria-pressed="${timed}">${mins} phút</button><button type="button" data-v="0" aria-pressed="${!timed}">Không giới hạn</button></div></div>
    </div><p class="muted small" style="margin:14px 0 0">Theo đề thật: 30 phút cho từ vựng và 70 phút cho ngữ pháp + đọc hiểu (ở đây chia 25 phút ngữ pháp, 45 phút đọc hiểu).</p></div>
    <div class="setup-foot"><span class="muted">${describeMock(exam, parts)}</span><button class="btn primary" id="start">Bắt đầu làm bài</button></div>`;
  }
  render();
  app.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.exam) exam = t.dataset.exam;
    else if (t.closest('[data-seg="parts"]')) parts = t.dataset.v;
    else if (t.closest('[data-seg="timed"]')) timed = t.dataset.v === '1';
    else if (t.id === 'start') { store.set('mcfg', { exam, parts, timed }); app.onclick = null; startMock(exam, parts, timed); return; }
    else return;
    render();
  };
}
function describeMock(exam, parts) {
  if (exam !== 'random') return `${Q.filter(q => q.ex === exam && parts.includes(SEC[q.sid].part)).length} câu.`;
  const n = SIDS.filter(s => parts.includes(SEC[s].part)).reduce((s, x) => s + (x === 'G3' ? 5 : isR(x) ? ({ R4: 4, R5: 6, R6: 4, R7: 2 })[x] : SEC[x].k), 0);
  return `Khoảng ${n} câu.`;
}
function startMock(exam, parts, timed) {
  const secs = [];
  for (const s of SIDS) {
    if (!parts.includes(SEC[s].part)) continue;
    let qs;
    if (exam !== 'random') qs = Q.filter(q => q.ex === exam && q.sid === s);
    else if (s === 'G3') { const ex = EXAMS[Math.floor(Math.random() * EXAMS.length)].id; qs = Q.filter(q => q.ex === ex && q.sid === 'G3'); }
    else if (isR(s)) {
      const gids = shuffle([...new Set(Q.filter(q => q.sid === s).map(q => q.gid))]).slice(0, SEC[s].groups);
      qs = gids.flatMap(g => GROUPS.get(g).map(id => QM.get(id)));
    }
    else qs = shuffle(Q.filter(q => q.sid === s)).slice(0, SEC[s].k);
    secs.push({ sid: s, qs: qs.map(q => q.id) });
  }
  const dn = {}; const c = { V: 0, G: 0, R: 0 };
  for (const s of secs) for (const id of s.qs) dn[id] = ++c[SEC[s.sid].part];
  const total = secs.reduce((a, s) => a + s.qs.length, 0);
  const mins = [...parts].reduce((s, p) => s + PART[p].min, 0);
  const title = exam === 'random' ? 'Đề tổng hợp' : `Đề tháng ${EXAMS.find(e => e.id === exam).label}`;
  mock = { exam, parts, title, secs, dn, total, ans: {}, timed, left: mins * 60, start: Date.now(), done: false, confirm: false };
  go('#/mock/run');
}
function booklet(M, graded) {
  let h = '', part = null;
  for (const s of M.secs) {
    if (SEC[s.sid].part !== part) {
      part = SEC[s.sid].part;
      h += `<div class="part-head">${PART[part].name}<span class="jp">${PART[part].jp}</span></div>`;
    }
    const idx = s.sid.startsWith('R') ? +s.sid.slice(1) : SIDS.filter(x => SEC[x].part === part).indexOf(s.sid) + 1;
    h += `<div class="sec-head"><h2><span class="jp">問題${idx}</span>${SEC[s.sid].name}</h2><div class="instr">${SEC[s.sid].instr.replace('空欄', s.qs.length ? `（${M.dn[s.qs[0]]}）から（${M.dn[s.qs[s.qs.length - 1]]}）` : '空欄')}</div></div>`;
    if (s.sid === 'G3' && s.qs.length) {
      const q0 = QM.get(s.qs[0]);
      let p = q0.p || '';
      p = p.replace(/[（(](\d{2})([ab]?)[）)]/g, (m, n, x) => { const id = s.qs.find(id => QM.get(id).n === +n); return id ? `（${M.dn[id]}${x}）` : m; });
      h += `<div class="passage" style="max-height:none">${fmtPassage(p, -1)}</div>`;
    }
    let lastGid = null;
    for (const id of s.qs) {
      const q = QM.get(id), a = M.ans[id];
      if (isR(q.sid) && q.gid !== lastGid) {
        lastGid = q.gid;
        h += `<div class="mq-src">${srcHTML(q)}</div>`;
      }
      const wrong = graded && a !== q.a;
      h += `<div class="mq${wrong ? ' wrong' : ''}" id="mq-${M.dn[id]}${part}" data-id="${id}" ${graded && !wrong ? 'data-ok="1"' : ''}>
        <div class="qtext"><span class="qnum">${M.dn[id]}</span>${s.sid === 'G3' ? '' : fmt(q.q)}</div>
        ${optsHTML(q, id)}
        ${graded ? `${q.note ? `<p class="note">${esc(q.note)}</p>` : ''}<div class="kbd" style="margin-top:8px">${a ? '' : 'Chưa trả lời. '}Đề tháng ${q.label}, câu ${q.n}${q.t ? `. Dạng: ${esc(QT[q.t].name)}` : ''}</div>
          <details class="tr-d"><summary>Dịch và giải thích</summary><div class="tr"></div></details>` : ''}</div>`;
    }
  }
  return h;
}
function viewMockRun() {
  const M = mock;
  if (M.done) return go('#/result');
  app.classList.add('has-sheet');
  app.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:18px"><h1 style="margin:0">${esc(M.title)}</h1></div>
  <div class="mock"><div class="booklet" id="booklet">${booklet(M, false)}</div>
  <aside class="sheet" id="sheet" aria-label="Phiếu trả lời">
    <button class="sheet-toggle" id="sheetToggle" aria-expanded="false"><span class="timer" id="timer"></span><span class="count" id="count2"></span></button>
    <div class="timer only-desk" id="timerD"></div>
    <div class="count" id="count"></div>
    <div class="grid">${M.secs.map(s => `<div class="gsec">${SEC[s.sid].name}</div>` + s.qs.map(id => {
      const p = SEC[s.sid].part;
      return `<div class="line"><a href="#mq-${M.dn[id]}${p}" data-jump="mq-${M.dn[id]}${p}">${M.dn[id]}</a>${[1, 2, 3, 4].map(i => `<button class="b" data-k="${id}" data-i="${i}" aria-label="Câu ${M.dn[id]}, chọn ${i}">${i}</button>`).join('')}</div>`;
    }).join('')).join('')}</div>
    <button class="btn primary" id="submit">Nộp bài</button>
  </aside></div>`;
  const sync = id => {
    const a = M.ans[id];
    $$(`[data-k="${CSS.escape(id)}"]`).forEach(b => b.classList.toggle('sel', +b.dataset.i === a));
  };
  Object.keys(M.ans).forEach(sync);
  const updCount = () => {
    const n = Object.keys(M.ans).length;
    $('#count').textContent = `Đã làm ${n}/${M.total} câu`;
    $('#count2').textContent = `Phiếu trả lời (${n}/${M.total})`;
    if (M.confirm) { M.confirm = false; $('#submit').textContent = 'Nộp bài'; }
  };
  updCount();
  app.onclick = e => {
    const j = e.target.closest('[data-jump]');
    if (j) { e.preventDefault(); document.getElementById(j.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' }); $('#sheet').classList.remove('open'); return; }
    const b = e.target.closest('.opt,.b');
    if (b && b.dataset.k) { const id = b.dataset.k, i = +b.dataset.i; M.ans[id] = M.ans[id] === i && b.classList.contains('b') ? undefined : i; if (!M.ans[id]) delete M.ans[id]; sync(id); updCount(); return; }
    if (e.target.closest('#sheetToggle')) { const s = $('#sheet'); s.classList.toggle('open'); $('#sheetToggle').setAttribute('aria-expanded', s.classList.contains('open')); return; }
    if (e.target.closest('#submit')) {
      const left = M.total - Object.keys(M.ans).length;
      if (left && !M.confirm) { M.confirm = true; $('#submit').textContent = `Còn ${left} câu trống. Bấm lần nữa để nộp`; return; }
      finishMock();
    }
  };
  const tick = () => {
    let t;
    if (M.timed) { M.left = Math.max(0, M.left - (tick.last ? (Date.now() - tick.last) / 1000 : 0)); t = M.left; }
    else t = (Date.now() - M.start) / 1000;
    tick.last = Date.now();
    const s = Math.round(t), txt = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    $('#timer').textContent = txt; $('#timerD').textContent = txt;
    $('#timer').classList.toggle('low', M.timed && s < 300); $('#timerD').classList.toggle('low', M.timed && s < 300);
    if (M.timed && s <= 0) finishMock();
  };
  tick.last = 0; tick();
  clearInterval(timerId); timerId = setInterval(tick, 1000);
}
function finishMock() {
  const M = mock;
  clearInterval(timerId); timerId = null;
  M.done = true;
  const all = M.secs.flatMap(s => s.qs);
  let ok = 0;
  for (const id of all) { const q = QM.get(id); if (M.ans[id]) record(id, M.ans[id] === q.a); if (M.ans[id] === q.a) ok++; }
  const { bySec, byType } = breakdown(all, M.ans);
  history.unshift({ t: Date.now(), title: M.title, parts: partsName(M.parts), ok, total: M.total });
  history = history.slice(0, 30); store.set('history', history);
  if (M.exam !== 'random') {
    let best = store.get('best', {});
    let b = best[M.exam]; if (typeof b === 'number') b = { VG: b }; b = b || {};
    const pct = Math.round(ok / M.total * 100);
    if (b[M.parts] == null || pct > b[M.parts]) { b[M.parts] = pct; best[M.exam] = b; store.set('best', best); }
  }
  lastResult = { M, ok, bySec, byType };
  go('#/result');
}
function viewResult() {
  const { M, ok, bySec, byType } = lastResult;
  const wrong = M.secs.flatMap(s => s.qs).filter(id => M.ans[id] !== QM.get(id).a);
  app.innerHTML = `
  <div class="result-top">${scoreCircle(ok, M.total)}
    <div><h1>${esc(M.title)}: đúng ${ok}/${M.total} câu</h1>${secTable(bySec)}${byType && byType.length ? `<h3 class="mt-s">Đọc hiểu theo dạng câu hỏi</h3>${typeTable(byType)}` : ''}</div></div>
  <div class="row" style="margin-bottom:28px">
    ${wrong.length ? `<button class="btn primary" id="redo">Ôn lại ${wrong.length} câu sai</button>` : ''}
    <button class="btn" id="again">Làm lại đề này</button>
    <a class="btn ghost" href="#/mock">Chọn đề khác</a>
  </div>
  <div class="row" style="justify-content:space-between;margin-bottom:14px"><h2 style="margin:0">Xem lại bài làm</h2>
    <div class="seg" id="filter"><button aria-pressed="true" data-v="all">Tất cả</button><button aria-pressed="false" data-v="wrong">Chỉ câu sai</button></div></div>
  <div class="booklet" id="booklet">${booklet(M, true)}</div>`;
  $$('#booklet .mq').forEach(el => grade(el, M.ans[el.dataset.id] || null, QM.get(el.dataset.id).a, false));
  $$('#booklet details.tr-d').forEach(d => d.addEventListener('toggle', () => {
    if (!d.open || d.dataset.done) return;
    d.dataset.done = '1';
    const mq = d.closest('.mq'), q = QM.get(mq.dataset.id);
    let src = mq.previousElementSibling;
    while (src && !src.classList.contains('mq-src')) src = src.previousElementSibling;
    showTranslation(q, $('.tr', d), isR(q.sid) && src ? $('.reading', src) : null);
  }));
  if (wrong.length) $('#redo').onclick = () => startPractice(wrong);
  $('#again').onclick = () => startMock(M.exam === 'random' ? 'random' : M.exam, M.parts, M.timed);
  $('#filter').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#filter button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const only = b.dataset.v === 'wrong';
    $$('#booklet .mq').forEach(el => { el.hidden = only && el.dataset.ok === '1'; });
    $$('#booklet .mq-src').forEach(el => {
      let n = el.nextElementSibling, any = false;
      while (n && n.classList.contains('mq')) { if (!n.hidden) any = true; n = n.nextElementSibling; }
      el.hidden = only && !any;
    });
  };
}

/* ================= notebook ================= */
function viewNotebook() {
  const ids = wrongIds();
  if (!ids.length) {
    app.innerHTML = `<div class="empty"><h1>Sổ câu sai đang trống</h1><p class="lede">Câu nào bạn trả lời sai khi ôn tập hoặc thi thử sẽ được ghi vào đây. Làm đúng lại thì câu đó tự rời khỏi sổ.</p><div class="row" style="margin-top:20px"><a class="btn primary" href="#/practice">Bắt đầu ôn tập</a></div></div>`;
    return;
  }
  const by = SIDS.map(s => [s, ids.filter(id => QM.get(id).sid === s)]).filter(x => x[1].length);
  app.innerHTML = `<div class="practice-wrap">
    <h1>Sổ câu sai</h1>
    <p class="lede">${ids.length} câu bạn làm sai ở lần gần nhất. Trả lời đúng khi ôn lại thì câu đó sẽ rời khỏi sổ.</p>
    <div class="row" style="margin:20px 0 32px"><button class="btn primary" data-redo="all">Ôn lại cả ${ids.length} câu</button></div>
    ${by.map(([s, xs]) => `<section style="margin-bottom:32px"><div class="group-title"><h2 style="margin:0">${SEC[s].name} <span class="jp muted" style="font-weight:400">${SEC[s].jp}</span></h2><button class="link" data-redo="${s}">Ôn ${xs.length} câu này</button></div>
      ${xs.map(id => { const q = QM.get(id); return `<div class="nb-item"><div><div class="jp">${q.sid === 'G3' ? `Chỗ trống (${q.n}) trong đoạn văn` : fmt(q.q)}</div>
        <div class="small muted">Đề tháng ${q.label}, câu ${q.n}${q.t ? `, ${esc(QT[q.t].name.toLowerCase())}` : ''}. Đáp án: ${q.a}. ${esc(q.o[q.a - 1].replace(/⟦|⟧/g, ''))}. Sai ${stats[id][1]} lần.</div></div>
        <button class="btn ghost small" data-rm="${id}">Bỏ khỏi sổ</button></div>`; }).join('')}</section>`).join('')}</div>`;
  app.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.redo) { app.onclick = null; const list = (t.dataset.redo === 'all' ? ids : ids.filter(id => QM.get(id).sid === t.dataset.redo)).map(id => QM.get(id)); startPractice(groupShuffle(list).map(q => q.id)); }
    if (t.dataset.rm) { stats[t.dataset.rm][2] = 1; store.set('stats', stats); updateBadge(); viewNotebook(); }
  };
}

updateBadge();
route();
