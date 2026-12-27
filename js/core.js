/* Эрчим: төлөв, томъёо бичих, тестийн код. Бүх өгөгдөл зөвхөн энэ төхөөрөмжийн localStorage-д хадгалагдана. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TOP = Object.fromEntries(TOPICS.map(t => [t.id, t])), SEC = Object.fromEntries(SECTIONS.map(s => [s.id, s]));
const cv = t => { const s = SEC[TOP[t].s]; return `--c:${s.c};--ci:${s.ink}`; };
const L5 = 'ABCDE';

/* ---------- төлөв ---------- */
const KEY = 'erchim1';
const blank = () => ({ t: {}, due: {}, marks: [], ex: [], cur: null, days: {}, cls: [], mine: [], read: {}, goal: { date: '', pct: 70 }, nt: null, pr: null, name: '' });
let S = blank(), saveOk = true;
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(blank(), JSON.parse(raw)); } catch (e) { saveOk = false; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); saveOk = true; } catch (e) { saveOk = false; } };
const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const niceDate = k => { const [y, m, d] = k.split('-'); return `${y}.${m}.${d}`; };
const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);

/* Сэдвийн түвшин: сүүлийн 20 хариултын хувь. 10-аас цөөн хариулттай бол хувийг буулгана. */
const record = (t, ok) => { S.t[t] = ((S.t[t] || '') + (ok ? '1' : '0')).slice(-20); const k = dayKey(); S.days[k] = (S.days[k] || 0) + 1; };
const acc = t => { const s = S.t[t] || ''; return s ? [...s].filter(c => c === '1').length / s.length : null; };
const level = t => { const s = S.t[t] || ''; return s ? acc(t) * Math.min(1, s.length / 10) : 0; };
const secLevel = id => { const ts = TOPICS.filter(t => t.s === id); return ts.reduce((a, t) => a + level(t.id), 0) / ts.length; };
const weakest = () => TOPICS.filter(t => S.t[t.id]).sort((a, b) => level(a.id) - level(b.id));
/* Алдааны дэвтэр: зөв хариулах бүрд дараагийн давталт холдоно (1, 3, 7, 16 хоног) */
const GAP = [1, 3, 7, 16];
const missed = id => { S.due[id] = { b: 0, d: dayKey() }; };
const reviewed = (id, ok) => { const e = S.due[id]; if (!ok) return missed(id); if (!e) return; if (e.b >= 3) delete S.due[id]; else S.due[id] = { b: e.b + 1, d: addDays(GAP[e.b + 1]) }; };
const dueNow = () => { const k = dayKey(); return Object.keys(S.due).filter(id => BANK[id] && S.due[id].d <= k); };
const streak = () => { let n = 0; for (let i = S.days[dayKey()] ? 0 : 1; S.days[addDays(-i)]; i++) n++; return n; };

/* ---------- томъёо: $...$ доторх жижиг тэмдэглэгээ ---------- */
function math(s) {
  let i = 0;
  const group = () => { if (s[i] === '{') { i++; const r = run('}'); i++; return r; } return atom(); };
  const atom = () => {
    const c = s[i++];
    if (c === '\\') {
      const k = s.slice(i).match(/^(bar|cos|sin|tan|f|r|~|,|%)/);
      if (!k) return ''; i += k[0].length;
      if (k[0] === 'f') { const a = group(), b = group(); return `<span class="fr"><span>${a}</span><span>${b}</span></span>`; }
      if (k[0] === 'r') return `√<span class="rt">${group()}</span>`;
      if (k[0] === 'bar') return `<span class="rt">${group()}</span>`;
      if (k[0] === '~') return ' ∝ '; if (k[0] === ',') return '\u2009'; if (k[0] === '%') return '%';
      return k[0];
    }
    if (c === '_') return `<sub>${group()}</sub>`;
    if (c === '^') return `<sup>${group()}</sup>`;
    if (c === '-') return '−';
    if (c === '=' || c === '≈' || c === '<' || c === '>') return ` ${esc(c)} `;
    if (/[a-zα-ωΑ-Ω]/i.test(c)) { const w = s.slice(i - 1).match(/^(sin|cos|tan)/); if (w) { i += 2; return w[0]; } return /[Α-Ω]/.test(c) ? c : `<i>${c}</i>`; }
    return esc(c);
  };
  const run = end => { let o = ''; while (i < s.length && s[i] !== end) o += atom(); return o; };
  return run('\0');
}
const tx = s => String(s).split('$').map((p, i) => i % 2 ? `<span class="m${p.length > 26 ? ' w2' : ''}">${math(p)}</span>` : esc(p)).join('');
const fx = s => `<span class="m w2">${math(s)}</span>`;
const nm = x => String(Math.round(x * 100) / 100);
const pct = x => Math.round(x * 100) + '%';

/* ---------- тестийн код ---------- */
const A32 = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const h32 = (s, n) => { let h = hash(s), o = ''; for (let i = 0; i < n; i++) { o += A32[h & 31]; h = Math.imul(h ^ (h >>> 5), 2654435761) >>> 0; } return o; };
const bits = () => { let a = ''; return { put(v, n) { a += (v >>> 0).toString(2).padStart(n, '0').slice(-n); return this; }, out() { let o = ''; const p = a.padEnd(Math.ceil(a.length / 5) * 5, '0'); for (let i = 0; i < p.length; i += 5) o += A32[parseInt(p.slice(i, i + 5), 2)]; return o; } }; };
const unbits = s => { const a = [...s].map(c => A32.indexOf(c).toString(2).padStart(5, '0')).join(''); let i = 0; return n => { const v = parseInt(a.slice(i, i + n) || '0', 2); i += n; return v; }; };
const cleanCode = s => String(s).toUpperCase().replace(/[^0-9A-Z]/g, '');
const dash = s => s.replace(/(.{4})(?=.)/g, '$1-');
function encTest(sp, vr = 0) {
  const b = bits().put(sp.ids ? 2 : 1, 2).put(vr, 2).put(sp.min / 5, 6).put(sp.seed, 20);
  if (sp.ids) { b.put(sp.ids.length, 6); sp.ids.forEach(id => b.put(V1.indexOf(id), 8)); } else b.put(sp.mask, 19).put(sp.n, 6).put(sp.lvl, 2);
  const s = b.out(); return dash(s + h32(s, 2));
}
function decTest(code) {
  const c = cleanCode(code); if (c.length < 10 || [...c].some(x => !A32.includes(x))) return null;
  const s = c.slice(0, -2); if (h32(s, 2) !== c.slice(-2)) return null;
  const g = unbits(s), k = g(2), sp = { vr: g(2), min: g(6) * 5, seed: g(20) };
  if (k === 1) { sp.mask = g(19); sp.n = g(6); sp.lvl = g(2); } else if (k === 2) { const n = g(6); sp.ids = Array.from({ length: n }, () => V1[g(8)]); if (sp.ids.some(x => !x)) return null; } else return null;
  return sp;
}
function testIds(sp) {
  if (sp.ids) return sp.ids;
  const r = rng(sp.seed), okL = l => sp.lvl === 0 || (sp.lvl === 1 ? l === 1 : l >= 2);
  const gs = TOPICS.map((t, i) => sp.mask >> i & 1 ? r.shuffle(V1.filter(id => BANK[id].t === t.id && okL(BANK[id].lvl))) : []).filter(g => g.length);
  const order = r.shuffle(gs), out = []; for (let k = 0; out.length < sp.n && order.some(g => g[k]); k++) for (const g of order) if (g[k] && out.length < sp.n) out.push(g[k]);
  return V1.filter(id => out.includes(id)).sort((a, b) => TOPICS.findIndex(t => t.id === BANK[a].t) - TOPICS.findIndex(t => t.id === BANK[b].t) || BANK[a].lvl - BANK[b].lvl);
}
const testItems = (sp, vr = sp.vr || 0) => { const a = testIds(sp).map((id, i) => ({ id, v: (sp.seed * 7 + i * 31 + vr * 997) % 9000 + 1, slot: i })); return vr ? rng(sp.seed + vr).shuffle(a) : a; };

/* ---------- хариуны код: сурагчаас багшид ---------- */
const b64 = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const ub64 = s => new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
const testHash = code => h32(cleanCode(code), 4);
function encRes(code, ans, fills, min, name) {
  let a = ''; for (let i = 0; i < ans.length; i += 2) a += ((L5.indexOf(ans[i] || '-') + 1) * 6 + L5.indexOf(ans[i + 1] || '-') + 1).toString(36);
  let f = ''; for (let i = 0; i < fills.length; i += 5) f += parseInt(fills.slice(i, i + 5).padEnd(5, '0'), 2).toString(32);
  const s = ['R', testHash(code), ans.length.toString(36), a, f || '0', Math.min(999, Math.round(min)).toString(36), b64(name.trim().slice(0, 40))].join('.');
  return s + '.' + h32(s, 2);
}
function decRes(line) {
  const p = line.trim().split('.'); if (p.length !== 8 || p[0] !== 'R' || h32(p.slice(0, 7).join('.'), 2) !== p[7]) return null;
  try {
    const n = parseInt(p[2], 36); let ans = ''; for (const c of p[3]) { const x = parseInt(c, 36); ans += (L5[Math.floor(x / 6) - 1] || '-') + (L5[x % 6 - 1] || '-'); }
    return { h: p[1], ans: ans.slice(0, n), fills: [...p[4]].map(c => parseInt(c, 32).toString(2).padStart(5, '0')).join(''), min: parseInt(p[5], 36), name: ub64(p[6]) };
  } catch (e) { return null; }
}

/* ---------- өмнөх оны материал ---------- */
const PAPER = Object.fromEntries(PAPERS.map(p => [p.id, p]));
const paperOk = (p, i, a) => !!a && (a === p.key[i] || (p.any?.[i + 1] || '').includes(a));
const fillParts = p => p.part2.flatMap(([t, qs], a) => qs.map(([l, ans, pts, why], b) => ({ t, n: `2.${a + 1}`, l, ans, pts, why, k: `${a}.${b}` })));
const fillOk = (ans, inp) => { const v = (inp || []).map(parseNum); if (typeof ans === 'string') return ans.split(', ').every((x, i) => Math.abs(v[i] - +x) < 1e-9); return [].concat(ans).some(x => Math.abs(v[0] - x) < 1e-9); };
const minePaper = m => ({ id: m.id, name: m.name, key: m.key, pts: m.pts || '1'.repeat(m.key.length), part2: [], exp: null, src: 'mine', max: [...(m.pts || '1'.repeat(m.key.length))].reduce((a, b) => a + +b, 0) });
const getPaper = id => PAPER[id] || (S.mine.find(m => m.id === id) && minePaper(S.mine.find(m => m.id === id)));
const paperName = p => p.name || `ЭШ ${p.y}, ${p.v} хувилбар`;

/* ---------- жишиг шалгалт: 2026 оны бүтцээр ---------- */
const BP = 'mea kin kin sta sta dyn ene ene ene ene ene thd thd thd thd thd thd mkt mkt thd ele ele ele ele mag ind est est dc dc wav wav wav wav osc osc wav wav opt opt opt wop atm atm nuc nuc'.split(' ');
function makeMock() {
  const r = rng(Date.now() % 1e9), used = new Set(), rv = () => 1 + Math.floor(r() * 9000);
  const take = (t, ok) => { const all = V1.filter(id => BANK[id].t === t && !used.has(id)); const good = all.filter(ok); const id = r.pick(good.length ? good : all.length ? all : V1.filter(x => !used.has(x) && TOP[BANK[x].t].s === TOP[t].s)); used.add(id); return id; };
  const fills = [['dyn'], ['mkt', 'thd'], ['mag', 'ind'], ['osc']].map(ts => ({ t: ts[0], parts: [0, 1, 2].map(j => { const t = ts[j % ts.length]; let id, v, g = 0; do { if (id) used.delete(id); id = take(t, x => BANK[x].kind === 'n' && BANK[x].lvl >= 2); v = rv(); } while (!canFill(id, v) && g++ < 40); return { id, v, pts: 2 }; }) }));
  const items = BP.map((t, i) => { const p = +PT26[i]; return { id: take(t, x => Math.min(2, BANK[x].lvl) === p), v: rv(), pts: p }; });
  return { items, fills };
}
function makeShort(topics, n) {
  const r = rng(Date.now() % 1e9), out = []; const pools = r.shuffle(topics).map(t => r.shuffle(V1.filter(id => BANK[id].t === t)));
  for (let k = 0; out.length < n && pools.some(p => p[k]); k++) for (const p of pools) if (p[k] && out.length < n) out.push({ id: p[k], v: 1 + Math.floor(r() * 9000), pts: Math.min(2, BANK[p[k]].lvl) });
  return out;
}
