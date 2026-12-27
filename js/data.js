/* قراءة الشيت وتحويله لجداول. الأرقام المعروضة هي خلايا الشيت المحسوبة نفسها،
   وchecks() بتعيد الحساب من السجل علشان تكشف أي تعارض من غير ما تصلحه. */
const TABS = {
  summary: ['ملخص العهدة', 'A1:D'], moves: ['حركة العهدة', 'A1:O'], purchases: ['مشتريات الوحدات', 'A1:K'],
  personal: ['توزيع الشخصي', 'A1:E'], suppliers: ['الموردين', 'A1:E'], statics: ['البيانات الثابتة', 'A1:J'],
};
const LAST_ROW = 504; // معادلات الشيت بتجمع لحد الصف ده
const C = { date: 'التاريخ', time: 'الوقت', amount: 'المبلغ', status: 'الحالة', who: 'الحساب / الشخص', via: 'نوع التحويل', why: 'سبب التحويل', spent: 'المنصرف التراكمي', left: 'المتبقي', cat: 'التصنيف (تلقائي)', unit: 'اسم الوحدة (تلقائي)', notes: 'ملاحظات' };
const B = { date: 'التاريخ', unit: 'المنشأة', cat: 'البند', item: 'الصنف المشترى', qty: 'العدد', amount: 'إجمالي المبلغ', detail: 'تفاصيل المبالغ', supplier: 'اشتريت من (المورد)', notes: 'ملاحظات' };
const IN = 'وارد', OUT = 'صادر', MOVE = 'تحويل'; // تحويل = فلوس اتنقلت جوه العهدة، لا مصروف ولا وارد

const txt = v => v == null ? '' : String(v).trim();
const num = v => typeof v === 'number' && isFinite(v) ? v : null;
const cents = v => Math.round((v || 0) * 100);
const total = (rows, k) => rows.reduce((a, r) => a + (num(r[k]) || 0), 0);
const isoOf = v => num(v) != null && v > 20000 && v < 80000 ? new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5).toISOString().slice(0, 10) : '';
const timeOf = v => { if (num(v) == null) return txt(v); const m = Math.round((v % 1) * 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const todayISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: CONFIG.TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

class SheetError extends Error {}

function readTable(tab, values, need) {
  const h = values.findIndex(r => need.every(n => r.some(c => txt(c) === n)));
  if (h < 0) throw new SheetError(`عناوين الأعمدة في تابة «${tab}» اتغيرت. المتوقع: ${need.join('، ')}.`);
  const head = values[h].map(txt);
  const rows = values.slice(h + 1).map((r, i) => {
    const o = { _row: h + 2 + i }; head.forEach((k, j) => { if (k && !(k in o)) o[k] = r[j] ?? ''; }); return o;
  });
  return { head, rows };
}
function parse(raw) {
  const S = raw.summary, find = l => S.findIndex(r => txt(r[0]) === l);
  const one = l => { const i = find(l), v = i < 0 ? null : num(S[i][1]); if (v == null) throw new SheetError(`خانة «${l}» في تابة «${TABS.summary[0]}» مش موجودة أو فيها خطأ.`); return v; };
  const block = l => {
    const i = find(l); if (i < 0) throw new SheetError(`جدول «${l}» مش موجود في تابة «${TABS.summary[0]}».`);
    const out = [];
    for (const r of S.slice(i + 1)) { if (!txt(r[0])) break; out.push({ name: txt(r[0]), total: num(r[1]), count: num(r[2]), extra: num(r[3]) }); }
    return out;
  };
  const d = {
    start: one('رصيد البداية'), in: one('إجمالي الوارد'), out: one('إجمالي المنصرف'), left: one('المتبقي في العهدة'),
    cats: block('تحليل المصروفات'), units: block('تفصيل مصروفات الوحدات'), unmatched: one('عمليات وحدات اسمها مش في القائمة'),
  };
  // نفس تصنيف الشيت بالحروف: أول كلمة من اسم المنشأة
  for (const u of d.units) u.kind = /^مخزن/.test(u.name) ? 'store' : /^مبن[ىي]/.test(u.name) ? 'branch' : 'unit';

  const m = readTable(TABS.moves[0], raw.moves, Object.values(C)).rows.filter(r => [C.date, C.amount, C.status, C.who, C.why].some(k => txt(r[k])));
  m.forEach(r => { r._iso = isoOf(r[C.date]); });
  d.moves = m.filter(r => r._row <= LAST_ROW);
  const p = readTable(TABS.purchases[0], raw.purchases, Object.values(B)).rows.filter(r => [B.date, B.unit, B.item, B.amount].some(k => txt(r[k])));
  p.forEach(r => { r._iso = isoOf(r[B.date]); });
  d.purchases = p.filter(r => r._row <= LAST_ROW);
  d.beyond = m.length - d.moves.length + p.length - d.purchases.length;
  const cell = l => { for (const r of raw.purchases.slice(0, 4)) { const i = r.findIndex(c => txt(c) === l); if (i >= 0) return num(r[i + 1]); } return null; };
  d.buy = { total: cell('إجمالي المشتريات'), count: cell('عدد العمليات'), custody: cell('المنصرف للوحدات من العهدة'), diff: cell('الفرق') };

  const P = readTable(TABS.personal[0], raw.personal, ['المنشأة', 'مشترياتها', 'النسبة', 'نصيبها من المبلغ', 'الإجمالي بعد التوزيع']);
  const rows = P.rows.filter(r => txt(r['المنشأة']));
  d.personal = {
    amount: num((raw.personal.find(r => txt(r[0]) === 'المبلغ المطلوب توزيعه') || [])[1]),
    rows: rows.filter(r => txt(r['المنشأة']) !== 'الإجمالي'), sum: rows.find(r => txt(r['المنشأة']) === 'الإجمالي'),
  };
  const sup = readTable(TABS.suppliers[0], raw.suppliers, ['اسم المورد']);
  d.suppliers = { cols: sup.head.filter(Boolean), rows: sup.rows.filter(r => sup.head.some(h => h && txt(r[h]))) };
  const st = readTable(TABS.statics[0], raw.statics, ['المنشأة', 'الحالة', 'التصنيف']);
  d.lists = st.head.filter(h => h && h !== 'مفتاح المطابقة').map(h => ({ name: h, items: st.rows.map(r => txt(r[h])).filter(Boolean) })).filter(l => l.items.length);
  return d;
}

const spend = d => d.moves.filter(r => txt(r[C.status]) === OUT && num(r[C.amount]) != null);
/* آخر العمليات بنفس ترتيب الشيت: التاريخ من الأحدث، ونفس اليوم بترتيب الصفوف */
const latest = d => d.moves.filter(r => txt(r[C.amount])).sort((a, b) => (num(b[C.date]) || 0) - (num(a[C.date]) || 0) || a._row - b._row);
function byMonth(d) {
  const m = new Map();
  for (const r of spend(d)) { const k = r._iso.slice(0, 7); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }
  return [...m].sort((a, b) => a[0] < b[0] ? -1 : 1);
}
function unitGaps(d) {
  return d.units.map(u => ({ name: u.name, custody: u.total || 0, bought: total(d.purchases.filter(r => txt(r[B.unit]) === u.name), B.amount) }))
    .filter(x => cents(x.custody) !== cents(x.bought));
}

/* فرق صغير بالزيادة في المنصرف = رسوم سحب وتحويل، مش خطأ */
const isFee = (custody, bought) => { const x = cents(custody) - cents(bought); return x > 0 && x <= cents(CONFIG.FEE_MAX); };
const rowsRef = l => 'r' + l.map(r => r._row).join('-');

/* كل بند: العنوان، قيمة الشيت، القيمة المعاد حسابها، سليم؟، نوع: money|count، ولينكات لمكان البند */
function checks(d) {
  const L = [], out = spend(d), eq = (a, b) => cents(a) === cents(b);
  const add = (t, a, b, kind = 'money', links = []) => L.push({ t, a, b, kind, links: [links].flat().map(x => typeof x === 'string' ? { t: 'افتح', href: x } : x), ok: a != null && eq(a, b) });
  add('إجمالي الوارد', d.in, total(d.moves.filter(r => txt(r[C.status]) === IN), C.amount), 'money', '#/ops/in');
  add('إجمالي المنصرف', d.out, total(out, C.amount), 'money', '#/ops/out');
  add('المتبقي = البداية + الوارد − المنصرف', d.left, d.start + d.in - d.out, 'money', '#/home');
  const last = d.moves.filter(r => num(r[C.left]) != null).at(-1);
  if (last) add('المتبقي في الملخص = آخر متبقي في سجل الحركة', d.left, last[C.left], 'money', '#/ops/' + rowsRef([last]));
  d.cats.forEach((c, i) => add('تصنيف: ' + c.name, c.total, total(out.filter(r => txt(r[C.cat]) === c.name), C.amount), 'money', '#/cat/' + i));
  add('مجموع التصنيفات = إجمالي المنصرف', d.out, d.cats.reduce((a, c) => a + (c.total || 0), 0), 'money', '#/home');
  add('مجموع الشهور = إجمالي المنصرف', d.out, byMonth(d).reduce((a, [, r]) => a + total(r, C.amount), 0), 'money', '#/months');
  const wrong = d.units.filter(u => !eq(u.total, total(out.filter(r => txt(r[C.unit]) === u.name), C.amount)));
  add('منشآت مجموعها مختلف عن السجل', 0, wrong.length, 'count', wrong.length ? wrong.map(u => ({ t: u.name, href: '#/unit/' + d.units.indexOf(u) })) : '#/units');
  add('إجمالي المشتريات', d.buy.total, total(d.purchases, B.amount), 'money', '#/buys');
  const gaps = unitGaps(d);
  add('منصرف الوحدات من العهدة = إجمالي المشتريات', d.buy.custody, d.buy.total, 'money', gaps.length ? gaps.map(g => ({ t: g.name, href: '#/unit/' + d.units.findIndex(u => u.name === g.name) })) : '#/buys');
  const fee = L.at(-1); if (!fee.ok && fee.a != null && fee.b != null && isFee(fee.a, fee.b)) fee.ok = fee.fee = true;
  const n = (t, moves, buys = [], home = '#/ops') => add(t, 0, moves.length + buys.length, 'count', !moves.length && !buys.length ? home : [...(moves.length ? [{ t: 'افتح العمليات', href: '#/ops/' + rowsRef(moves) }] : []), ...(buys.length ? [{ t: 'افتح المشتريات', href: '#/buys/' + rowsRef(buys) }] : [])]);
  const known = r => d.units.some(u => u.name === txt(r[C.unit]));
  const lost = out.filter(r => txt(r[C.unit]) && !known(r)); add('عمليات وحدات اسمها مش في قائمة المنشآت', 0, d.unmatched, 'count', d.unmatched ? (lost.length ? '#/ops/' + rowsRef(lost) : '#/units') : '#/units');
  n('عمليات فيها مبلغ من غير حالة وارد أو صادر أو تحويل', d.moves.filter(r => txt(r[C.amount]) && ![IN, OUT, MOVE].includes(txt(r[C.status]))));
  n('عمليات أو مشتريات مبلغها مش رقم', d.moves.filter(r => txt(r[C.status]) && num(r[C.amount]) == null), d.purchases.filter(r => num(r[B.amount]) == null));
  n('عمليات أو مشتريات من غير تاريخ صحيح', d.moves.filter(r => !r._iso), d.purchases.filter(r => !r._iso));
  n('مشتريات لمنشأة مش في القائمة', [], d.purchases.filter(r => !d.units.some(u => u.name === txt(r[B.unit]))), '#/buys');
  add(`صفوف بعد الصف ${LAST_ROW} (معادلات الشيت مش بتحسبها)`, 0, d.beyond, 'count', '#/ops');
  return L;
}

function httpError(status) {
  const msg = { 400: 'اسم تابة في الشيت اتغير، أو الطلب غلط.', 401: 'جلسة الدخول انتهت. سجل دخولك تاني.', 403: 'الحساب ده مالوش صلاحية على الشيت، أو Google Sheets API مش متفعلة في المشروع.', 404: 'الشيت مش موجود أو الحساب ده مش شايفه.', 429: 'طلبات كتير على جوجل. استنى دقيقة وجرّب تاني.' }[status] || 'خطأ من جوجل رقم ' + status;
  return Object.assign(new Error(msg), { status });
}
async function fetchSheet(token, signal) {
  const ids = Object.keys(TABS), q = new URLSearchParams({ valueRenderOption: 'UNFORMATTED_VALUE', dateTimeRenderOption: 'SERIAL_NUMBER', majorDimension: 'ROWS' });
  ids.forEach(k => q.append('ranges', `'${TABS[k][0]}'!${TABS[k][1]}`));
  let r;
  try { r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId()}/values:batchGet?${q}`, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store', credentials: 'omit', signal }); }
  catch (e) { if (e.name === 'AbortError') throw e; throw new Error('مفيش اتصال بالإنترنت أو جوجل مش بترد.'); }
  if (!r.ok) throw httpError(r.status);
  const j = await r.json();
  return parse(Object.fromEntries(ids.map((k, i) => [k, j.valueRanges[i].values || []])));
}
