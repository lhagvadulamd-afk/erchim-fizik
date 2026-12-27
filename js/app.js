/* Эрчим: дэлгэцүүд (сурагч). Чиглүүлэлт нь #нэр, үйлдэл нь data-a="нэр" data-x="утга". */
const FRAMED = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const V = {}, A = {}, root = $('#app');
let UI = {}, tick = null;   // UI: зөвхөн дэлгэцийн түр төлөв
const go = h => { if (location.hash.slice(1) === h) show(); else location.hash = h; };
const I = { home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z', learn: 'M4 4h7a2 2 0 012 2v14a2 2 0 00-2-2H4zM20 4h-5a2 2 0 00-2 2', practice: 'M4 20l4-1L20 7l-3-3L5 16zM14 7l3 3', exam: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3', teach: 'M12 11a4 4 0 100-8 4 4 0 000 8zM4 21c0-5 3.500-7 8-7s8 2 8 7' };
const icon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const NAV = [['home', 'Нүүр'], ['learn', 'Хичээл'], ['practice', 'Дасгал'], ['exam', 'Шалгалт'], ['teach', 'Багш']];
const OWN = { errors: 'practice', formulas: 'learn', progress: 'home', run: 'exam', result: 'exam', paper: 'exam', sheet: 'exam', data: 'home', test: 'exam', mykey: 'exam', about: 'home' };

/* ---------- лого: гэрлийн туяа зургаан өнгийн нумаар дамжиж "Э" үүсгэнэ ---------- */
const arcD = (cx, cy, r) => { const k = r * Math.SQRT1_2; return `M${(cx - k).toFixed(1)} ${(cy - k).toFixed(1)}A${r} ${r} 0 1 1 ${(cx - k).toFixed(1)} ${(cy + k).toFixed(1)}`; };
const logo = () => `<svg viewBox="40 30 440 452" aria-hidden="true"><g fill="none" stroke-width="25">${SECTIONS.map((s, i) => `<path d="${arcD(264, 256, 200 - i * 30)}" stroke="${s.c}"/>`).join('')}<path d="M112 256H304" stroke="currentColor" stroke-width="25"/></g></svg>`;
function heroPic() {
  const done = TOPICS.some(t => S.t[t.id]);
  return `<svg viewBox="${innerWidth < 861 ? '165 0 490 490' : '0 0 650 490'}" role="img" aria-label="Зургаан хэсгийн түвшин">${SECTIONS.map((s, i) => { const r = 224 - i * 33, len = r * Math.PI * 1.5, m = secLevel(s.id), k = r * Math.SQRT1_2, x = 405 - k, y = 245 - k; return `<g fill="none" stroke-width="27"><path d="${arcD(405, 245, r)}" stroke="${s.c}" opacity="${done ? .26 : 1}"/>${done && m > .01 ? `<path class="arc" d="${arcD(405, 245, r)}" stroke="${s.c}" stroke-dasharray="${(len * m).toFixed(0)} 9999"/>` : ''}</g><text x="${(x - 18).toFixed(0)}" y="${(y + 10).toFixed(0)}" text-anchor="end">${s.name}${done ? ' ' + pct(m) : ''}</text>`; }).join('')}<path d="M232 245H452" stroke="#fff" stroke-width="27"/></svg>`;
}

/* ---------- жижиг хэсгүүд ---------- */
const tag = t => `<span class="tag" style="${cv(t)}">${TOP[t].name}</span>`;
const bar = (m, t) => `<div class="bar"${t ? ` style="${cv(t)}"` : ''}><i style="width:${Math.round(m * 100)}%"></i></div>`;
const btn = (a, x, l, c = '') => `<button class="b ${c}" data-a="${a}" data-x="${esc(x)}">${l}</button>`;
const lnk = (h, l, c = '') => `<a class="b ${c}" href="#${h}">${l}</a>`;
const back = (h, l) => `<a class="b t" style="justify-self:start;padding-left:0" href="#${h}">← ${l}</a>`;
function toast(m) { $('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = m; document.body.append(d); setTimeout(() => d.remove(), 3500); }
function ask(title, text, yes, fn) { const d = $('#dlg'); d.innerHTML = `<div class="st"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button class="b" id="dy">${esc(yes)}</button><button class="b g" id="dn">Болих</button></div></div>`; d.showModal(); $('#dn').onclick = () => d.close(); $('#dy').onclick = () => { d.close(); fn(); }; }
async function copy(t, m = 'Хуулагдлаа') { try { await navigator.clipboard.writeText(t); toast(m); } catch (e) { const d = $('#dlg'); d.innerHTML = `<div class="st"><h2>Гараар хуулна уу</h2><textarea rows="6" readonly>${esc(t)}</textarea><button class="b" onclick="this.closest('dialog').close()">Хаах</button></div>`; d.showModal(); $('textarea', d).select(); } }
const topicBars = by => Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [a, b]]) => `<div class="hb"><span>${TOP[t].name}</span>${bar(a / b, t)}<span>${nm(a)}/${b}</span></div>`).join('');

/* ---------- НҮҮР ---------- */
V.home = () => {
  const due = dueNow().length, w = weakest()[0], days = S.goal.date ? Math.ceil((new Date(S.goal.date + 'T00:00') - new Date()) / 864e5) : null, n = streak(), started = TOPICS.some(t => S.t[t.id]);
  const todo = [];
  if (S.cur) todo.push(['run', '#17181c', 'Дуусаагүй шалгалт', S.cur.name]);
  if (due) todo.push(['errors', '#cf2338', `${due} алдаагаа давтах`, 'Өнөөдөр давтах ёстой бодлогууд']);
  if (w) todo.push(['practice-' + w.id, SEC[w.s].c, 'Сул сэдвээ бататгах: ' + w.name, `Одоогийн түвшин ${pct(level(w.id))}`]);
  todo.push(['exam', '#1662c4', 'Жишиг шалгалт өгөх', '46 сонгох, 4 нөхөх даалгавар, 100 минут']);
  todo.push(['formulas', '#1b7f45', 'Томъёоны хуудас', '19 сэдвийн томъёо нэг дор']);
  return `<section class="hero"><div class="w"><div class="st"><h1>${days > 0 ? `ЭШ хүртэл ${days} хоног` : 'ЭШ-ийн физикт бэлтгэ'}</h1><p>${started ? 'Нум бүр нэг бүлэг. Бодлого бодох тусам дүүрнэ.' : '19 асуултаар аль сэдэв дээр суралцах хэрэгтэйгээ мэдээд эхэл.'}</p><div class="row">${started ? lnk('practice', 'Дасгал үргэлжлүүлэх') + lnk('progress', 'Ахиц харах', 'g') : btn('diag', '', 'Оношлох сорил') + lnk('practice', 'Шууд дасгал хийх', 'g')}</div></div><div class="pic">${heroPic()}<div class="leg">${SECTIONS.map(s => `<span class="tag" style="--c:${s.c}">${s.name}${started ? ' ' + pct(secLevel(s.id)) : ''}</span>`).join('')}</div></div></div></section>
  <div class="w st l" style="padding-top:32px"><div class="two"><section class="st"><h2>Өнөөдөр</h2><div class="list">${todo.slice(0, 4).map(([h, c, a, b]) => `<a href="#${h}"><span class="sw" style="--c:${c}"></span><span class="gw"><strong>${esc(a)}</strong><br><span class="mut sm">${esc(b)}</span></span><span aria-hidden="true">→</span></a>`).join('')}</div></section>
  <section class="st"><h2>Зорилго</h2><div class="stats"><div><div class="fig-n">${S.days[dayKey()] || 0}</div><span class="mut sm">өнөөдөр бодсон</span></div><div><div class="fig-n">${n}</div><span class="mut sm">хоног дараалан</span></div><div><div class="fig-n">${Object.values(S.days).reduce((a, b) => a + b, 0)}</div><span class="mut sm">нийт хариулт</span></div></div><div class="form"><label>Шалгалтын өдөр<input type="date" id="gd" data-c="goal" value="${esc(S.goal.date)}"></label><label>Зорьж буй хувь<input type="number" id="gp" data-c="goal" min="10" max="100" value="${esc(S.goal.pct)}"></label></div><p class="mut sm">2027 оны ЭШ-ын өдөр зарлагдсаны дараа энд оруулбал үлдсэн хоног гарна.</p></section></div>
  <section class="st"><div class="row sp"><h2>Өмнөх оны даалгавар</h2>${lnk('exam', 'Бүгдийг харах', 'g')}</div><div class="secs">${[2026, 2025, 2024, 2023, 2022, 2020].map((y, i) => `<div class="sec" style="--c:${SECTIONS[i].c};--ci:${SECTIONS[i].ink}"><h3 style="font-size:26px">${y}</h3>${PAPERS.filter(p => p.y === y).map(p => `<a href="#paper-${p.id}"><span>${p.v} хувилбар</span><span>${bestOf(p.id)}</span></a>`).join('')}</div>`).join('')}</div></section></div>`;
};
const bestOf = id => { const e = S.ex.filter(x => x.pid === id); return e.length ? pct(Math.max(...e.map(x => x.s / x.m))) : '→'; };
A.diag = () => startExam({ kind: 'short', name: 'Оношлох сорил', items: TOPICS.map(t => makeShort([t.id], 1)[0]), fills: [], min: 0 });

/* ---------- ХИЧЭЭЛ ---------- */
V.learn = () => `<div class="w st l"><div class="row sp"><h1>Хичээл</h1>${lnk('formulas', 'Томъёоны хуудас', 'g')}</div><div class="secs">${SECTIONS.map(s => `<section class="sec" style="--c:${s.c};--ci:${s.ink}"><h2>${s.name}</h2><div>${TOPICS.filter(t => t.s === s.id).map(t => `<a href="#learn-${t.id}"><span>${t.name}${LESSONS[t.id].sim ? ' <span class="sm">· загвартай</span>' : ''}</span><span>${S.read[t.id] ? '✓' : '→'}</span></a>`).join('')}</div></section>`).join('')}</div></div>`;
V['learn-'] = id => {
  const t = TOP[id], L = LESSONS[id]; if (!t) return V.learn();
  const k = TOPICS.indexOf(t), nx = TOPICS[k + 1];
  return `<article class="w st l" style="${cv(id)}">${back('learn', 'Хичээлүүд')}<div class="st"><span class="tag">${SEC[t.s].name}</span><h1>${t.name}</h1></div>
  ${L.sim ? `<section class="st"><h2>${SIMS[L.sim].name}</h2>${simBox(L.sim)}</section>` : ''}
  <div class="two"><section class="st"><h2>Гол санаа</h2><ul>${L.ideas.map(x => `<li>${tx(x)}</li>`).join('')}</ul></section><section class="st"><h2>Түгээмэл алдаа</h2><ul>${L.err.map(x => `<li>${tx(x)}</li>`).join('')}</ul></section></div>
  <section class="st"><h2>Томъёо</h2>${fList(id)}</section>
  <section class="st box"><h2>Жишээ бодлого</h2><p>${tx(L.ex[0])}</p><details><summary><strong>Бодолтыг харах</strong></summary><div>${L.ex[1].map(x => `<p>${tx(x)}</p>`).join('')}</div></details></section>
  <div class="row">${btn('read', id, S.read[id] ? '✓ Үзсэн' : 'Үзсэн гэж тэмдэглэх', 'g')}${lnk('practice-' + id, 'Энэ сэдвээр дасгал хийх')}${nx ? lnk('learn-' + nx.id, 'Дараагийнх: ' + nx.name, 't') : ''}</div></article>`;
};
const fList = id => `<div class="fl">${LESSONS[id].f.map(([f, d]) => `<div>${fx(f)}<span class="mut sm">${d}</span></div>`).join('')}</div>`;
A.read = id => { S.read[id] = !S.read[id]; save(); show(true); };
V.formulas = () => `<div class="w st l">${back('learn', 'Хичээл')}<h1>Томъёоны хуудас</h1><label style="max-width:420px">Сэдвээр хайх<input type="search" id="fq" data-i="ff" placeholder="Жишээ нь: долгион"></label>${TOPICS.map(t => `<section class="st ff" data-n="${(t.name + ' ' + LESSONS[t.id].f.map(f => f[1]).join(' ')).toLowerCase()}"><h2 class="tag" style="${cv(t.id)};font-size:21px">${t.name}</h2>${fList(t.id)}</section>`).join('')}</div>`;
A.ff = (x, el) => $$('.ff').forEach(s => { s.hidden = !s.dataset.n.includes(el.value.trim().toLowerCase()); s.style.display = s.hidden ? 'none' : ''; });

/* ---------- ЗАГВАР ---------- */
const simBox = k => { const s = SIMS[k], p = UI.sim?.k === k ? UI.sim.p : Object.fromEntries(s.c.map(c => [c[0], c[5]])); UI.sim = { k, p }; const [g, t] = s.d(p); return `<div class="sim"><svg viewBox="0 0 600 330" role="img" aria-label="${s.name}">${g}</svg><div class="st"><div>${s.c.map(([n, l, a, b, st, , u]) => `<label class="sl" for="s-${n}"><span>${l}</span><output id="o-${n}" class="num">${simVal(n, p[n], u)}</output><input type="range" id="s-${n}" data-i="sim" data-x="${n}" min="${a}" max="${b}" step="${st}" value="${p[n]}"></label>`).join('')}</div>${s.play ? btn('play', '', UI.play ? 'Зогсоох' : 'Хөдөлгөх', 'g') : ''}<p id="simt" class="box sm">${esc(t)}</p></div></div>`; };
const simVal = (n, v, u) => n === 'q' ? (v > 0 ? 'эерэг' : 'сөрөг') : `${f1(v)} ${u}`;
const simDraw = () => { const s = SIMS[UI.sim.k], [g, t] = s.d(UI.sim.p); $('.sim svg').innerHTML = g; $('#simt').textContent = t; };
A.sim = (n, el) => { UI.sim.p[n] = +el.value; $('#o-' + n).textContent = simVal(n, +el.value, SIMS[UI.sim.k].c.find(c => c[0] === n)[6]); simDraw(); };
A.play = (x, el) => {
  UI.play = !UI.play; el.textContent = UI.play ? 'Зогсоох' : 'Хөдөлгөх'; const k = SIMS[UI.sim.k].play, inp = $('#s-' + k); let last = performance.now();
  const step = t => { if (!UI.play || !inp.isConnected) { UI.play = false; return; } UI.sim.p[k] = (UI.sim.p[k] + (t - last) / 40) % 100; last = t; inp.value = UI.sim.p[k]; $('#o-' + k).textContent = Math.round(UI.sim.p[k]) + ' %'; simDraw(); requestAnimationFrame(step); };
  requestAnimationFrame(step);
};

/* ---------- ДАСГАЛ ---------- */
const PF = () => (S.pf ||= { t: '', l: 0, m: '' });
const poolOf = f => V1.filter(id => (!f.t || BANK[id].t === f.t) && (!f.l || BANK[id].lvl === +f.l) && (f.m !== 'mark' || S.marks.includes(id)) && (f.m !== 'new' || !(S.seen || {})[id]));
function nextQ(f) { const seen = S.seen || {}, p = poolOf(f).filter(id => id !== S.pr?.id); const all = p.length ? p : poolOf(f); if (!all.length) return null; const m = Math.min(...all.map(id => seen[id] || 0)), c = all.filter(id => (seen[id] || 0) === m); return { id: c[Math.floor(Math.random() * c.length)], v: 1 + Math.floor(Math.random() * 9000) }; }
V['practice-'] = id => { if (TOP[id]) { PF().t = id; PF().m = ''; PF().l = 0; S.pr = null; save(); } history.replaceState(null, '', '#practice'); return V.practice(); };
V.practice = () => {
  const f = PF(); if (S.pr && (!BANK[S.pr.id] || (!S.pr.p && !poolOf(f).includes(S.pr.id)))) S.pr = null; if (!S.pr) { const q = nextQ(f); S.pr = q && { ...q, p: null }; save(); }
  return `<div class="w st l"><div class="row sp"><h1>Дасгал</h1>${lnk('errors', `Алдааны дэвтэр (${Object.keys(S.due).length})`, 'g')}</div>
  <div class="form"><label>Сэдэв<select id="ft" data-c="pf"><option value="">Бүх сэдэв</option>${SECTIONS.map(s => `<optgroup label="${s.name}">${TOPICS.filter(t => t.s === s.id).map(t => `<option value="${t.id}"${f.t === t.id ? ' selected' : ''}>${t.name}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <label>Түвшин<select id="fl" data-c="pf">${['Бүгд', 'Хялбар', 'Дунд', 'Хүнд'].map((x, i) => `<option value="${i}"${+f.l === i ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
  <label>Харуулах<select id="fm" data-c="pf">${[['', 'Бүх бодлого'], ['new', 'Бодож үзээгүй'], ['mark', 'Хадгалсан']].map(([v, x]) => `<option value="${v}"${f.m === v ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
  ${S.pr ? qCard(S.pr, 'pr') : '<p class="box">Энэ шүүлтүүрт тохирох бодлого алга. Түвшин эсвэл сэдвээ өөрчлөөрэй.</p>'}
  <p class="mut sm">Дасгалын бодлогууд эх зохиомол, албан ёсны ЭШ-ын даалгавар биш. Тоо нь дахин бодох бүрд өөрчлөгдөнө.</p></div>`;
};
A.pf = () => { S.pf = { t: $('#ft').value, l: +$('#fl').value, m: $('#fm').value }; S.pr = null; save(); show(true); };
function qCard(st, box) {
  const q = makeQ(st.id, st.v), done = st.p !== null && st.p !== undefined, ok = done && (st.open ? numOk(q, st.p) : st.p === q.key);
  const wrong = done && !ok && !st.open && q.opts[st.p]?.why;
  return `<article class="q" style="${cv(q.t)}"><div class="row sp">${tag(q.t)}<span class="mut sm">${['', 'Хялбар', 'Дунд', 'Хүнд'][q.lvl]}, ${q.pts} оноо</span></div>
  <p class="qt">${tx(q.q)}</p>${q.fig}
  ${st.open ? `<form data-s="num" class="row"><label style="flex:1">Хариу${q.unit ? ', ' + q.unit : ''}<input id="qn" inputmode="decimal" autocomplete="off" value="${done ? esc(st.p) : ''}"${done ? ' disabled' : ''}></label>${done ? '' : '<button class="b" style="align-self:end">Шалгах</button>'}</form>` : `<div class="ops">${q.opts.map((o, i) => `<button class="op ${done ? (i === q.key ? 'ok' : i === st.p ? 'no' : '') : ''}" data-a="pick" data-x="${i}"${done ? ' disabled' : ''}><b>${L5[i]}</b><span>${tx(o.s)}${o.u ? ' ' + o.u : ''}</span></button>`).join('')}</div>`}
  ${done ? `<div class="box st" role="status"><p class="${ok ? 'okt' : 'not'}">${ok ? 'Зөв' : `Буруу. Зөв хариу: ${st.open ? tx(q.opts[q.key].s) + ' ' + q.unit : L5[q.key]}`}</p>${wrong ? `<p>${tx(wrong)}</p>` : ''}<div class="st" style="gap:6px"><h3>Бодолт</h3>${q.sol.map(s => `<p>${tx(s)}</p>`).join('')}</div></div>
  <div class="row">${btn('next', box, 'Дараагийнх')}${q.kind === 'n' ? btn('again', '', 'Ижил бодлого, шинэ тоо', 'g') : ''}${lnk('learn-' + q.t, 'Хичээлийг үзэх', 't')}</div>`
      : `${st.h ? `<p class="box">${tx(q.hint)}</p>` : ''}<div class="row">${st.h ? '' : btn('hint', '', 'Сануулга', 'g')}${q.kind === 'n' && !st.open ? btn('open', '', 'Сонголтгүй бодох', 'g') : ''}${btn('mark', q.id, S.marks.includes(q.id) ? '★ Хадгалсан' : '☆ Хадгалах', 'g')}${btn('next', box, 'Алгасах', 't')}</div>`}</article>`;
}
const curBox = () => location.hash.slice(1) === 'errors' ? 'er' : 'pr';
function answer(p) {
  const b = curBox(), st = S[b]; if (!st || (st.p !== null && st.p !== undefined)) return; const q = makeQ(st.id, st.v); st.p = p; const ok = st.open ? numOk(q, p) : p === q.key;
  (S.seen ||= {})[st.id] = (S.seen[st.id] || 0) + 1; record(q.t, ok); if (b === 'er' || !ok) reviewed(st.id, ok); save(); show(true);
}
A.pick = x => location.hash.startsWith('#run') ? examPick(+x) : answer(+x);
A.num = (x, el) => { const s = $('#qn').value; if (isNaN(parseNum(s))) return toast('Тоо оруулна уу, жишээ нь 2.5'); answer(s); };
A.hint = () => { S[curBox()].h = 1; save(); show(true); };
A.open = () => { S[curBox()].open = 1; save(); show(true); $('#qn')?.focus(); };
A.again = () => { const b = curBox(); S[b] = { id: S[b].id, v: 1 + Math.floor(Math.random() * 9000), p: null }; save(); show(true); };
A.next = b => { if (b === 'er') S.er = null; else { const q = nextQ(PF()); S.pr = q && { ...q, p: null }; } save(); show(true); scrollTo(0, 0); };
A.mark = id => { id = +id; S.marks = S.marks.includes(id) ? S.marks.filter(x => x !== id) : [...S.marks, id]; save(); show(true); };
V.errors = () => {
  const due = dueNow(), all = Object.keys(S.due).length; if (S.er && !BANK[S.er.id]) S.er = null; if (!S.er && due.length) S.er = { id: +due[0], v: 1 + Math.floor(Math.random() * 9000), p: null };
  const later = Object.entries(S.due).filter(([id]) => !due.includes(id));
  return `<div class="w st l">${back('practice', 'Дасгал')}<h1>Алдааны дэвтэр</h1><p>Алдсан бодлого энд шинэ тоотойгоор буцаж ирнэ. Зөв бодох бүрд дараагийн давталт 3, 7, 16 хоногоор холдож, дөрөв дэх зөв хариултаар дэвтрээс гарна.</p>
  ${S.er ? `<p class="mut">Өнөөдөр үлдсэн: ${due.length}</p>${qCard(S.er, 'er')}` : `<p class="box">${all ? 'Өнөөдрийн давталт дууслаа.' : 'Одоогоор алдсан бодлого алга. Дасгал хийхэд алдсан бодлого автоматаар нэмэгдэнэ.'}</p>`}
  ${later.length ? `<section class="st"><h2>Дараа давтах</h2><div class="list">${later.sort((a, b) => a[1].d < b[1].d ? -1 : 1).map(([id, e]) => `<div>${tag(BANK[id].t)}<span class="gw"></span><span class="mut num">${niceDate(e.d)}</span></div>`).join('')}</div></section>` : ''}</div>`;
};

/* ---------- ШАЛГАЛТ: эхлэх дэлгэц ---------- */
const SRC = { official: 'Түлхүүр: ЕБТГ-ын онооны өгөгдөл', checked: 'Түлхүүр: шалгаж зассан', solved: 'Түлхүүр: бодож гаргасан, албан ёсных биш', mine: 'Түлхүүр: өөрийн оруулсан' };
V.exam = () => `<div class="w st l"><h1>Шалгалт</h1>${S.cur ? `<div class="box row sp"><div><strong>${esc(S.cur.name)}</strong><br><span class="mut sm">Дуусаагүй байна. Хариултууд хадгалагдсан.</span></div>${lnk('run', 'Үргэлжлүүлэх')}</div>` : ''}
  <div class="two"><section class="st"><h2>Бүтэн жишиг шалгалт</h2><p>2026 оны ЭШ-ын бүтэц, онооны хуваарилалтаар шинэ хувилбар үүсгэнэ: 46 сонгох (76 оноо), 4 нөхөх (24 оноо), 100 минут.</p><div class="row">${btn('mock', '', 'Шалгалт эхлэх')}</div></section>
  <section class="st"><h2>Богино сорил</h2><div class="form"><label>Бүлэг<select id="ms"><option value="">Бүх бүлэг</option>${SECTIONS.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label><label>Асуулт<select id="mn"><option>10</option><option selected>20</option><option>30</option></select></label></div><div class="row">${btn('short', '', 'Сорил эхлэх', 'g')}</div></section></div>
  <section class="st"><h2>Багшийн өгсөн код</h2><form data-s="join" class="row"><label style="flex:1;max-width:420px">Тестийн код<input id="jc" autocomplete="off" autocapitalize="characters" placeholder="Жишээ нь: P26A"></label><button class="b g" style="align-self:end">Нээх</button></form></section>
  <section class="st"><div class="row sp"><h2>Өмнөх оны ЭШ</h2>${lnk('mykey', 'Өөрийн материал нэмэх', 'g')}</div><div class="list">${[...PAPERS, ...S.mine.map(minePaper)].map((p, i) => `<a href="#paper-${p.id}"><span class="sw" style="--c:${p.y ? SECTIONS[[2026, 2025, 2024, 2023, 2022, 2020].indexOf(p.y)].c : '#777'}"></span><span class="gw"><strong>${esc(paperName(p))}</strong><br><span class="mut sm">${SRC[p.src]}</span></span><span>${bestOf(p.id)}</span></a>`).join('')}</div><p class="mut sm">2021 оны материал олдоогүй байна.</p></section>
  ${S.ex.length ? `<section class="st"><h2>Өгсөн шалгалтууд</h2><div class="list">${S.ex.slice().reverse().slice(0, 12).map(e => `<a href="#result-${e.id}"><span class="gw"><strong>${esc(e.name)}</strong><br><span class="mut sm">${niceDate(e.d)}</span></span><span class="num">${nm(e.s)}/${e.m} · ${pct(e.s / e.m)}</span></a>`).join('')}</div></section>` : ''}</div>`;
function startExam(o) { const run = () => { S.cur = { ans: [], fa: {}, flag: [], i: 0, st: Date.now(), ...o }; save(); go('run'); }; if (S.cur) ask('Дуусаагүй шалгалт байна', `«${S.cur.name}» шалгалтын хариулт устаж, шинэ шалгалт эхэлнэ.`, 'Шинээр эхлэх', run); else run(); }
A.mock = () => startExam({ kind: 'mock', name: 'Жишиг шалгалт', min: 100, ...makeMock() });
A.short = () => { const s = $('#ms').value, n = +$('#mn').value; startExam({ kind: 'short', name: 'Богино сорил' + (s ? ': ' + SEC[s].name : ''), min: n * 2, items: makeShort(TOPICS.filter(t => !s || t.s === s).map(t => t.id), n), fills: [] }); };
A.join = () => { const c = cleanCode($('#jc').value), m = c.match(/^P(\d\d[A-D])$/); if (m && PAPER[m[1].toLowerCase()]) return go('sheet-' + m[1].toLowerCase()); if (!decTest(c)) return toast('Код буруу байна. Багшаасаа дахин хуулж аваарай.'); UI.code = c; go('test'); };
V.test = () => { const sp = UI.code && decTest(UI.code); if (!sp) return V.exam(); const n = testIds(sp).length; return `<div class="w st l">${back('exam', 'Шалгалт')}<h1>Багшийн тест</h1><p>${n} асуулт, ${sp.min ? sp.min + ' минут' : 'хугацаагүй'}. Дууссаны дараа гарах хариуны кодыг багшдаа явуулна.</p><form data-s="startTest" class="st" style="max-width:420px"><label>Чиний нэр<input id="tn" maxlength="40" required value="${esc(S.name)}"></label><button class="b">Тест эхлэх</button></form></div>`; };
A.startTest = () => { const n = $('#tn').value.trim(); if (!n) return toast('Нэрээ оруулна уу'); S.name = n; const sp = decTest(UI.code); startExam({ kind: 'test', code: dash(UI.code), name: 'Багшийн тест', min: sp.min, items: testItems(sp).map(x => ({ ...x, pts: Math.min(2, BANK[x.id].lvl) })), fills: [] }); };

/* ---------- ШАЛГАЛТ: явц ---------- */
const allN = c => c.items.length + c.fills.length;
const answered = (c, i) => i < c.items.length ? c.ans[i] != null : c.fills[i - c.items.length].parts.every((_, j) => c.fa[(i - c.items.length) + '.' + j]);
const left = c => c.min ? Math.max(0, c.st + c.min * 6e4 - Date.now()) : null;
const clock = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600); return `${h ? h + ':' : ''}${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
const tbar = c => `<div class="tb">${c.min ? `<span class="clock" id="ck" role="timer" aria-label="Үлдсэн хугацаа">${clock(left(c))}</span>` : `<span class="clock" id="ck" data-up="1">${clock(Date.now() - c.st)}</span>`}<span class="mut sm" style="flex:1">${esc(c.name)}</span>${c.pid ? `<div class="row tabs">${['q', 'a'].map(t => `<button class="b g" data-a="ptab" data-x="${t}" aria-pressed="${(UI.tab || 'q') === t}">${t === 'q' ? 'Даалгавар' : 'Хариулт'}</button>`).join('')}</div>` : ''}${btn('finish', '', 'Дуусгах')}</div>`;
V.run = () => {
  const c = S.cur; if (!c) return V.exam(); if (c.pid) return V['sheet-'](c.pid);
  const i = c.i, isF = i >= c.items.length; let body;
  if (!isF) { const it = c.items[i], q = makeQ(it.id, it.v); body = `<article class="q" style="${cv(q.t)}"><h2>${i + 1}-р асуулт <span class="mut sm">(${it.pts} оноо)</span></h2><p class="qt">${tx(q.q)}</p>${q.fig}<div class="ops">${q.opts.map((o, k) => `<button class="op ${c.ans[i] === k ? 'sel' : ''}" aria-pressed="${c.ans[i] === k}" data-a="pick" data-x="${k}"><b>${L5[k]}</b><span>${tx(o.s)}${o.u ? ' ' + o.u : ''}</span></button>`).join('')}</div></article>`; }
  else { const k = i - c.items.length, F = c.fills[k]; body = `<article class="q" style="${cv(F.t)}"><h2>2.${k + 1}. Нөхөх даалгавар <span class="mut sm">(${F.parts.reduce((a, p) => a + p.pts, 0)} оноо)</span></h2>${F.parts.map((p, j) => { const q = makeQ(p.id, p.v); return `<div class="st" style="gap:10px"><p class="qt">${j + 1}. ${tx(q.q)}</p>${q.fig}<label style="max-width:280px">Хариу${q.unit ? ', ' + q.unit : ''}<input id="f-${k}-${j}" inputmode="decimal" autocomplete="off" data-i="fill" data-x="${k}.${j}" value="${esc(c.fa[k + '.' + j] || '')}"></label></div>`; }).join('')}</article>`; }
  const N = allN(c);
  return `<div class="w">${tbar(c)}<div class="ex"><div class="st l">${body}<div class="row">${btn('mv', -1, 'Өмнөх', 'g').replace('<button', i ? '<button' : '<button disabled')}${btn('flag', '', c.flag.includes(i) ? '● Тэмдэглэсэн' : 'Дараа эргэж харах', 'g')}${i < N - 1 ? btn('mv', 1, 'Дараагийнх') : btn('finish', '', 'Дуусгах')}</div></div>
  <aside class="st"><h3>${Array.from({ length: N }, (_, j) => j).filter(j => answered(c, j)).length}/${N} хариулсан</h3><div class="grid">${Array.from({ length: N }, (_, j) => `<button data-a="jump" data-x="${j}" class="${answered(c, j) ? 'an' : ''} ${j === i ? 'cu' : ''} ${c.flag.includes(j) ? 'fg' : ''}" aria-label="${j + 1}-р асуулт${answered(c, j) ? ', хариулсан' : ''}">${j < c.items.length ? j + 1 : '2.' + (j - c.items.length + 1)}</button>`).join('')}</div></aside></div></div>`;
};
const examPick = k => { const c = S.cur; c.ans[c.i] = c.ans[c.i] === k ? null : k; save(); show(true); };
A.mv = d => { S.cur.i = Math.max(0, Math.min(allN(S.cur) - 1, S.cur.i + +d)); save(); show(true); scrollTo(0, 0); };
A.jump = i => { S.cur.i = +i; save(); show(true); scrollTo(0, 0); };
A.flag = () => { const c = S.cur; c.flag = c.flag.includes(c.i) ? c.flag.filter(x => x !== c.i) : [...c.flag, c.i]; save(); show(true); };
A.fill = (k, el) => { S.cur.fa[k] = el.value; save(); };
A.finish = () => { const c = S.cur, n = c.pid ? getPaper(c.pid).key.length : allN(c); const un = c.pid ? n - c.ans.filter(Boolean).length : Array.from({ length: n }, (_, j) => j).filter(j => !answered(c, j)).length; ask('Шалгалтыг дуусгах уу?', un ? `${un} асуулт хариулаагүй байна.` : 'Бүх асуултад хариулсан байна.', 'Дуусгах', finish); };
function finish() {
  const c = S.cur; if (!c) return; let s = 0, m = 0; const by = {}, add = (t, ok, p) => { m += p; if (ok) s += p; if (t) { (by[t] ||= [0, 0])[1] += p; if (ok) by[t][0] += p; } };
  const e = { id: uid(), kind: c.kind, name: c.name, d: dayKey(), pid: c.pid, code: c.code, min: Math.min(c.min || 1e9, (Date.now() - c.st) / 6e4), ans: c.ans, fa: c.fa };
  if (c.pid) {
    const p = getPaper(c.pid); [...p.key].forEach((_, i) => { const ok = paperOk(p, i, c.ans[i]), t = p.exp?.[i].t; add(t, ok, +p.pts[i]); if (t && c.ans[i]) record(t, ok); });
    fillParts(p).forEach(f => { const a = c.fa[f.k]; add(f.t, fillOk(f.ans, a), f.pts); });
  } else {
    e.items = c.items; e.fills = c.fills;
    c.items.forEach((it, i) => { const q = makeQ(it.id, it.v), ok = c.ans[i] === q.key; add(q.t, ok, it.pts); if (c.ans[i] != null) { record(q.t, ok); if (!ok) missed(it.id); } });
    c.fills.forEach((F, k) => F.parts.forEach((p, j) => { const q = makeQ(p.id, p.v), a = c.fa[k + '.' + j], ok = !!a && numOk(q, a); add(q.t, ok, p.pts); if (a) { record(q.t, ok); if (!ok) missed(p.id); } }));
  }
  Object.assign(e, { s, m, by }); S.ex.push(e); S.ex = S.ex.slice(-60); S.cur = null; save(); UI.tab = 'q'; go('result-' + e.id);
}

/* ---------- ДҮН ---------- */
V['result-'] = id => {
  const e = S.ex.find(x => x.id === id); if (!e) return V.exam(); const p = e.pid && getPaper(e.pid), ok1 = [], rows = [];
  if (p) {
    [...p.key].forEach((k, i) => { const ok = paperOk(p, i, e.ans[i]); ok1.push(ok); rows.push(row(i + 1, ok, e.ans[i] || '–', p.any?.[i + 1] ? [...p.any[i + 1]].join(' эсвэл ') : k, p.exp ? `<p>${tag(p.exp[i].t)}</p><p>${tx(p.exp[i].x)}</p>` : '')); });
    fillParts(p).forEach(f => { const a = e.fa[f.k], ok = fillOk(f.ans, a); ok1.push(ok); rows.push(row(`${f.n}-${f.l}`, ok, (a || []).join(', ') || '–', [].concat(f.ans).join(' эсвэл '), `<p>${tx(f.why)}</p>`)); });
  } else if (e.items) {
    e.items.forEach((it, i) => { const q = makeQ(it.id, it.v), a = e.ans[i], ok = a === q.key; ok1.push(ok); rows.push(row(i + 1, ok, a != null ? L5[a] : '–', L5[q.key], `<div class="st" style="${cv(q.t)}"><p>${tx(q.q)}</p>${q.fig}<p class="okt">${tx(q.opts[q.key].s)} ${q.unit}</p>${!ok && a != null && q.opts[a].why ? `<p>${L5[a]}: ${tx(q.opts[a].why)}</p>` : ''}${q.sol.map(x => `<p>${tx(x)}</p>`).join('')}</div>`)); });
    e.fills.forEach((F, k) => F.parts.forEach((pt, j) => { const q = makeQ(pt.id, pt.v), a = e.fa[k + '.' + j], ok = !!a && numOk(q, a); ok1.push(ok); rows.push(row(`2.${k + 1}-${j + 1}`, ok, a || '–', num(q.value) + ' ' + q.unit, `<div class="st" style="${cv(q.t)}"><p>${tx(q.q)}</p>${q.fig}${q.sol.map(x => `<p>${tx(x)}</p>`).join('')}</div>`)); }));
  }
  const code = e.code ? encRes(e.code, e.pid ? Array.from(p.key, (_, i) => e.ans[i] || '-').join('') : e.items.map((_, i) => e.ans[i] == null ? '-' : L5[e.ans[i]]).join(''), p ? fillParts(p).map(f => fillOk(f.ans, e.fa[f.k]) ? '1' : '0').join('') : '', e.min, S.name || 'Нэргүй') : '';
  const r = e.s / e.m, weak = Object.entries(e.by).filter(([, [a, b]]) => a / b < .6).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).slice(0, 3);
  return `<div class="w st l">${back('exam', 'Шалгалт')}<h1>${pct(r)} авлаа</h1><div class="stats"><div><div class="fig-n">${nm(e.s)}/${e.m}</div><span class="mut sm">оноо</span></div><div><div class="fig-n">${ok1.filter(Boolean).length}/${ok1.length}</div><span class="mut sm">зөв хариулт</span></div><div><div class="fig-n">${Math.max(1, Math.round(e.min))}</div><span class="mut sm">минут</span></div><div><div class="fig-n">${S.goal.pct}%</div><span class="mut sm">зорилго</span></div></div>
  ${code ? `<section class="box st"><h2>Багшид явуулах хариуны код</h2>${e.pid && !UI.nmok ? `<label style="max-width:420px">Чиний нэр<input id="rn" maxlength="40" data-c="rname" value="${esc(S.name)}"></label>` : ''}<p class="code" style="font-size:16px">${esc(code)}</p><div class="row">${btn('copyx', code, 'Код хуулах')}</div></section>` : ''}
  <div class="two">${Object.keys(e.by).length ? `<section class="st"><h2>Сэдвээр</h2><div class="st" style="gap:10px">${topicBars(e.by)}</div></section>` : ''}<section class="st"><h2>Дараагийн алхам</h2><div class="list">${weak.map(([t]) => `<a href="#learn-${t}"><span class="sw" style="${cv(t)}"></span><span class="gw">${TOP[t].name} давтах</span><span>→</span></a>`).join('')}<a href="#errors"><span class="sw" style="--c:#cf2338"></span><span class="gw">Алдааны дэвтэр</span><span>→</span></a></div></section></div>
  <section class="st"><div class="row sp"><h2>Хариулт ба бодолт</h2>${btn('onlybad', '', UI.bad ? 'Бүгдийг харах' : 'Зөвхөн алдсан', 'g')}</div><div${UI.bad ? ' class="ob"' : ''}>${rows.filter((_, i) => !UI.bad || !ok1[i]).join('')}</div></section></div>`;
};
const row = (n, ok, a, k, body) => `<details><summary><strong style="min-width:52px">${esc(n)}</strong><span class="${ok ? 'okt' : 'not'}" style="min-width:58px">${ok ? 'Зөв' : 'Буруу'}</span><span class="num">Чинийх: ${esc(a)}${ok ? '' : ` · Зөв нь: ${esc(k)}`}</span></summary><div class="st" style="gap:8px">${body}</div></details>`;
A.onlybad = () => { UI.bad = !UI.bad; show(true); };
A.copyx = x => copy(x, 'Код хуулагдлаа. Багшдаа явуулаарай.');
A.rname = (x, el) => { S.name = el.value.trim(); save(); show(true); };

/* ---------- ӨМНӨХ ОНЫ МАТЕРИАЛ ---------- */
V['paper-'] = id => {
  const p = getPaper(id); if (!p) return V.exam();
  return `<div class="w st l">${back('exam', 'Шалгалт')}<h1>${esc(paperName(p))}</h1><p>${p.key.length} сонгох${p.part2.length ? ', 4 нөхөх' : ''} даалгавар, нийт ${p.max} оноо. ${SRC[p.src]}.</p>
  <div class="row">${lnk('sheet-' + id, 'Хугацаатай бодох')}${p.url ? `<a class="b g" href="${p.url}" target="_blank" rel="noopener">${p.src === 'official' ? 'eec.mn дээр үзэх' : 'Даалгаврын PDF (eec.mn)'}</a>` : ''}${p.src === 'mine' ? btn('delMine', id, 'Устгах', 'g') : ''}</div>
  ${!p.pages && !p.url && p.src !== 'mine' ? '<p class="box">Энэ хувилбарын хуудсыг аппад оруулаагүй. Өөрт байгаа даалгавраасаа хараад хариултаа энд шалгана.</p>' : ''}
  ${(PAPER_NOTES[id] || []).map(x => `<p class="mut sm">${x}</p>`).join('')}
  <details><summary><h2>Түлхүүр${p.exp ? ' ба бодолт' : ''}</h2></summary><div><p class="mut sm">Эхлээд өөрөө бодоод дараа нь нээгээрэй.</p>${[...p.key].map((k, i) => { const kk = p.any?.[i + 1] ? [...p.any[i + 1]].join(' / ') : k; return p.exp ? `<div class="kx"><strong class="num">${i + 1}. ${kk}</strong><span>${tx(p.exp[i].x)}</span></div>` : `<span class="num" style="display:inline-block;width:64px">${i + 1}. ${kk}</span>`; }).join('')}${fillParts(p).map(f => `<div class="kx"><strong class="num">${f.n}-${esc(f.l)} = ${[].concat(f.ans).join(' / ')}</strong><span>${tx(f.why)}</span></div>`).join('')}</div></details>
  ${p.src !== 'mine' && p.y ? `<p class="mut sm">Эх сурвалж: ЭШ ${p.y}, физик, ${p.v} хувилбар. Даалгаврын эрх зохиогч байгууллагад нь хадгалагдана. Бодолтыг Эрчимд зориулж бичсэн.</p>` : ''}</div>`;
};
V['sheet-'] = id => {
  const p = getPaper(id); if (!p) return V.exam(); let c = S.cur;
  if (!c || c.pid !== id) return `<div class="w st l">${back('paper-' + id, 'Буцах')}<h1>${esc(paperName(p))}</h1><p>Хугацаа эхэлмэгц тоолно. Хариулт автоматаар хадгалагдана.</p><div class="row">${btn('startPaper', id + '|100', '100 минуттай эхлэх')}${btn('startPaper', id + '|0', 'Хугацаагүй бодох', 'g')}</div></div>`;
  const pages = p.pages ? Array.from({ length: p.pages }, (_, i) => `<img src="${IMG(`${id}-${i + 1}`)}" alt="${paperName(p)}, ${i + 1}-р хуудас" loading="lazy">`).join('') : `<div class="box st"><p>${p.url ? 'Даалгавраа албан ёсны хуудаснаас нээгээд хариултаа энд тэмдэглээрэй.' : 'Өөрт байгаа даалгавраасаа хараад хариултаа энд тэмдэглээрэй.'}</p>${p.url ? `<div class="row"><a class="b" href="${p.url}" target="_blank" rel="noopener">Даалгавар нээх</a></div>` : ''}</div>`;
  return `<div class="w">${tbar(c)}<div class="ps" data-tab="${UI.tab || 'q'}"><div class="pages">${pages}</div><div class="shw st"><h3 id="cnt">${c.ans.filter(Boolean).length}/${p.key.length} тэмдэглэсэн</h3><div class="sheet">${[...p.key].map((_, i) => `<div class="r"><strong class="num">${i + 1}</strong>${[...L5].map(l => `<button data-a="bub" data-x="${i}${l}" aria-pressed="${c.ans[i] === l}" aria-label="${i + 1}-р асуулт, ${l}">${l}</button>`).join('')}</div>`).join('')}</div>
  ${p.part2.length ? `<h3>Нөхөх даалгавар</h3>${fillParts(p).map(f => { const n = typeof f.ans === 'string' ? f.ans.split(', ').length : 1; return `<div class="hb" style="grid-template-columns:1fr 1.2fr"><span>${f.n}-${esc(f.l)}</span><span class="row" style="flex-wrap:nowrap">${Array.from({ length: n }, (_, j) => `<input inputmode="decimal" autocomplete="off" id="p-${f.k.replace('.', '-')}-${j}" aria-label="${f.n}-${esc(f.l)}" data-i="pfill" data-x="${f.k}.${j}" value="${esc(c.fa[f.k]?.[j] || '')}">`).join('')}</span></div>`; }).join('')}` : ''}${btn('finish', '', 'Дуусгах')}</div></div></div>`;
};
const IMG = n => (window.PAGES && window.PAGES[n]) || `img/${n}.jpg`;
A.startPaper = x => { const [id, m] = x.split('|'), p = getPaper(id); UI.tab = 'q'; startExam({ kind: 'paper', pid: id, code: PAPER[id] ? 'P' + id.toUpperCase() : null, name: paperName(p), min: +m, items: [], fills: [] }); };
A.bub = x => { const c = S.cur, i = parseInt(x), l = x.slice(-1); c.ans[i] = c.ans[i] === l ? null : l; save(); $$(`[data-x^="${i}"][data-a=bub]`).filter(b => parseInt(b.dataset.x) === i).forEach(b => b.setAttribute('aria-pressed', b.dataset.x.slice(-1) === c.ans[i])); $('#cnt').textContent = `${c.ans.filter(Boolean).length}/${getPaper(c.pid).key.length} тэмдэглэсэн`; };
A.pfill = (x, el) => { const [a, b, j] = x.split('.'), c = S.cur; (c.fa[a + '.' + b] ||= [])[+j] = el.value; save(); };
A.ptab = t => { UI.tab = t; $('.ps').dataset.tab = t; $$('[data-a=ptab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === t)); scrollTo(0, 0); };
V.mykey = () => `<div class="w st l">${back('exam', 'Шалгалт')}<h1>Өөрийн материал нэмэх</h1><p>Аппад байхгүй хувилбар эсвэл өөрийн тестийн түлхүүрийг оруулбал хариултын хуудас, дүнг аппаар шалгаж болно.</p><form data-s="addMine" class="st" style="max-width:620px"><label>Нэр<input id="mk-n" maxlength="60" required placeholder="Жишээ нь: ЭШ 2021, A хувилбар"></label><label>Түлхүүр (зөвхөн A–E үсэг, дарааллаар)<textarea id="mk-k" rows="3" required placeholder="ABCDE ABCDE ..."></textarea></label><label>Оноо (заавал биш, асуулт бүрд нэг цифр)<textarea id="mk-p" rows="2" placeholder="1221..."></textarea></label><button class="b" style="justify-self:start">Хадгалах</button></form></div>`;
A.addMine = () => { const map = { А: 'A', В: 'B', С: 'C', Е: 'E' }, k = $('#mk-k').value.toUpperCase().replace(/[АВСЕ]/g, c => map[c]).replace(/[^A-E]/g, ''), p = $('#mk-p').value.replace(/\D/g, ''); if (k.length < 2) return toast('Түлхүүрт A–E үсэг оруулна уу'); if (p && p.length !== k.length) return toast(`Түлхүүр ${k.length}, оноо ${p.length} байна. Тоо нь тэнцүү байх ёстой.`); const m = { id: 'm' + uid(), name: $('#mk-n').value.trim(), key: k, pts: p }; S.mine.push(m); save(); go('paper-' + m.id); };
A.delMine = id => ask('Материалыг устгах уу?', 'Түлхүүр устана. Өмнө нь өгсөн дүн үлдэнэ.', 'Устгах', () => { S.mine = S.mine.filter(m => m.id !== id); save(); go('exam'); });

/* ---------- АХИЦ, ӨГӨГДӨЛ ---------- */
V.progress = () => `<div class="w st l">${back('home', 'Нүүр')}<h1>Ахиц</h1><div class="two">${SECTIONS.map(s => `<section class="st" style="gap:10px"><h2>${s.name}</h2>${TOPICS.filter(t => t.s === s.id).map(t => `<a class="hb" href="#practice-${t.id}" style="min-height:44px;text-decoration:none"><span>${t.name}</span>${bar(level(t.id), t.id)}<span>${S.t[t.id] ? pct(level(t.id)) : '–'}</span></a>`).join('')}</section>`).join('')}</div>
  <p class="mut sm">Түвшин нь сэдэв бүрийн сүүлийн 20 хариултын зөв хувь. 10-аас цөөн хариулттай үед бага харагдана.</p>
  ${S.ex.length ? `<section class="st"><h2>Шалгалтын дүн</h2>${S.ex.slice(-12).map(e => `<div class="hb"><span class="sm">${niceDate(e.d).slice(5)} ${esc(e.name)}</span>${bar(e.s / e.m)}<span>${pct(e.s / e.m)}</span></div>`).join('')}</section>` : ''}
  <div class="row">${lnk('data', 'Өгөгдөл хадгалах, шилжүүлэх', 'g')}</div></div>`;
V.data = () => `<div class="w st l">${back('home', 'Нүүр')}<h1>Өгөгдөл</h1><p>Ахиц, анги, дүн зөвхөн энэ төхөөрөмжийн хөтөч дээр хадгалагдана. Хөтчийн өгөгдлийг цэвэрлэвэл устах тул үе үе нөөцлөөрэй.</p><div class="row">${btn('expCopy', '', 'Нөөцийг хуулах')}${FRAMED ? '' : btn('expFile', '', 'Файлаар татах', 'g')}</div><form data-s="imp" class="st" style="max-width:620px"><label>Нөөцөөс сэргээх<textarea id="im" rows="4" placeholder="Нөөцлөсөн текстийг энд буулгана"></textarea></label><label>эсвэл файл сонгох<input type="file" id="imf" accept=".json" data-c="impf"></label><button class="b g" style="justify-self:start">Сэргээх</button></form><div class="row">${btn('wipe', '', 'Бүх өгөгдлийг устгах', 'g')}</div></div>`;
A.expCopy = () => copy(JSON.stringify(S), 'Нөөц хуулагдлаа. Тэмдэглэлдээ хадгалаарай.');
const download = (n, t, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type })); a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
A.expFile = () => download(`erchim-${dayKey()}.json`, JSON.stringify(S), 'application/json');
A.impf = async (x, el) => { const f = el.files[0]; if (f) $('#im').value = await f.text(); };
A.imp = () => { let o; try { o = JSON.parse($('#im').value); } catch (e) { return toast('Нөөцийн текст уншигдсангүй'); } if (!o || typeof o !== 'object' || !o.t || !Array.isArray(o.ex) || !Array.isArray(o.cls)) return toast('Энэ Эрчимийн нөөц биш байна'); ask('Одоогийн өгөгдлийг солих уу?', 'Энэ төхөөрөмж дээрх ахиц, анги нөөцийнхөөр солигдоно.', 'Солих', () => { S = Object.assign(blank(), o); save(); toast('Сэргээлээ'); go('home'); }); };
A.wipe = () => ask('Бүх өгөгдлийг устгах уу?', 'Ахиц, шалгалт, анги, дүн бүгд устна. Буцаах боломжгүй.', 'Устгах', () => { S = blank(); save(); go('home'); });
A.goal = () => { const p = +$('#gp').value; S.goal = { date: $('#gd').value, pct: p >= 10 && p <= 100 ? p : 70 }; save(); show(true); };
V.about = () => `<div class="w st l"><h1>Эрчимийн тухай</h1><p>Элсэлтийн шалгалтын физикт бэлтгэх сурагч, багшид зориулсан апп.</p><div class="two"><section class="st"><h2>Агуулга</h2><ul><li>Дасгалын ${V1.length} бодлого эх зохиомол. Албан ёсны даалгавар биш.</li><li>Өмнөх оны даалгаврыг жил, хувилбараар нь нэрлэсэн. Эрх нь зохиогч байгууллагад хадгалагдана.</li><li>Түлхүүр бүрийн гарал үүслийг тухайн хувилбарын хуудсанд бичсэн.</li></ul></section><section class="st"><h2>Хязгаарлалт</h2><ul><li>Бүртгэл, сервер байхгүй. Өгөгдөл энэ төхөөрөмж дээр үлдэнэ.</li><li>Багш, сурагчийн дүн кодоор солилцоно.</li><li>Хувь, оноо нь 200–800-гийн хэмжээст оноо биш.</li></ul></section></div></div>`;

/* ---------- чиглүүлэгч ---------- */
function show(keep) {
  let h = decodeURIComponent(location.hash.slice(1)) || 'home'; const fresh = !keep; if (fresh) { UI.play = false; UI.sim = null; UI.bad = false; }
  if (S.cur?.min && left(S.cur) <= 0 && h !== 'result') { toast('Шалгалтын хугацаа дууссан. Дүнг гаргалаа.'); return finish(); }
  const m = h.match(/^([a-z]+)-(.+)$/), foc = keep && document.activeElement?.id, k = V[h] ? h : m && V[m[1] + '-'] ? m[1] + '-' : 'home';
  root.innerHTML = k.endsWith('-') ? V[k](m[2]) : V[k]();
  const b = h.split('-')[0], cur = NAV.some(n => n[0] === b) ? b : OWN[b] || (b.startsWith('t') ? 'teach' : 'home');
  $('#nav').innerHTML = NAV.map(([n, l]) => `<a href="#${n}"${n === cur ? ' aria-current="page"' : ''}>${icon(n)}${l}</a>`).join('');
  $('footer').hidden = k === 'run' || k === 'sheet-';
  if (fresh) { scrollTo(0, 0); root.focus({ preventScroll: true }); } else if (foc) document.getElementById(foc)?.focus({ preventScroll: true });
  clearInterval(tick); if ($('#ck')) tick = setInterval(() => { const c = S.cur, e = $('#ck'); if (!c || !e) return clearInterval(tick); if (e.dataset.up) { e.textContent = clock(Date.now() - c.st); return; } const ms = left(c); e.textContent = clock(ms); e.classList.toggle('hot', ms < 3e5); if (ms <= 0) { clearInterval(tick); $('#dlg').open && $('#dlg').close(); toast('Хугацаа дууслаа'); finish(); } }, 1000);
  if (!saveOk && !UI.warn) { UI.warn = 1; toast('Энэ хөтөч өгөгдөл хадгалахыг зөвшөөрөхгүй байна. Ахиц үлдэхгүй.'); }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.x, b); });
document.addEventListener('input', e => { const b = e.target.closest('[data-i]'); if (b) A[b.dataset.i]?.(b.dataset.x, b); });
document.addEventListener('change', e => { const b = e.target.closest('[data-c]'); if (b) A[b.dataset.c]?.(b.dataset.x, b); });
document.addEventListener('submit', e => { e.preventDefault(); const b = e.target.closest('[data-s]'); if (b) A[b.dataset.s]?.(b.dataset.x, b); });
document.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('#dlg').open) return; const h = location.hash.slice(1).split('-')[0], k = 'abcde12345'.indexOf(e.key.toLowerCase()) % 5; if (!['practice', 'errors', 'run'].includes(h)) return; if ('abcde12345'.includes(e.key.toLowerCase()) && e.key.length === 1) $$('.op')[k]?.click(); if (h === 'run' && e.key === 'ArrowRight') $('[data-a=mv][data-x="1"]')?.click(); if (h === 'run' && e.key === 'ArrowLeft') $('[data-a=mv][data-x="-1"]')?.click(); });
addEventListener('hashchange', () => show());
