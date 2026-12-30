/* الواجهة. القاعدة: مفيش أي بيانات في الصفحة إلا بعد دخول ناجح، والخروج بيمسح كل حاجة. */
const $ = (s, el = document) => el.querySelector(s);
const main = $('#main');
const ICONS = {
  plus: 'M12 5v14M5 12h14', pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', save: 'M12 3v11M7.500 10l4.500 4.500 4.500-4.500M4 16v4h16v-4',
  home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01', calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', building: 'M5 21V4h10v17M15 10h4v11M3 21h18M8.500 8h3M8.500 12h3M8.500 16h3', box: 'M12 3l8.500 4.500v9L12 21l-8.500-4.500v-9zM3.500 7.500L12 12l8.500-4.500M12 12v9',
  wallet: 'M4 7v11a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H5.500a1.500 1.500 0 0 1 0-4H17v4M16 14h.01', down: 'M12 4v14M6 12l6 6 6-6', up: 'M12 20V6M6 12l6-6 6 6', call: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z', chat: 'M4 20l1.300-4A8 8 0 1 1 8 18.700z', move: 'M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4',
  cart: 'M3 4h3l2.500 11h9L20 8H7M10 20h.01M17 20h.01', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.500-6 8-6s8 2 8 6', split: 'M12 21v-8M12 13L5 6M12 13l7-7M5 11V6h5M14 6h5v5', tag: 'M4 4h8l8 8-8 8-8-8zM8.500 8.500h.01',
  truck: 'M2 6h12v11H2zM14 10h4l4 4v3h-8M6.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4', database: 'M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3M4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3',
  good: 'M5 12.500l4.500 4.500L19 7.500', warn: 'M12 7v6M12 17h.01', alert: 'M12 4l9 16H3zM12 10v4M12 17h.01', shield: 'M12 3l8 3v6c0 4.500-3.400 7.800-8 9-4.600-1.200-8-4.500-8-9V6zM9 12l2 2 4-4',
  menu: 'M4 6h16M4 12h16M4 18h16', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-4-4', refresh: 'M20 11a8 8 0 0 0-14.500-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.500 4l2.500-2.500M21 20v-5.500h-5.500',
  moon: 'M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500', exit: 'M10 4H5v16h5M10 12h11M17 8l4 4-4 4',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const monthName = k => k ? `${MONTHS[k.slice(5) - 1]} ${k.slice(0, 4)}` : 'من غير تاريخ';
const fmtDate = iso => iso.split('-').reverse().join('/');
const norm = s => txt(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْـ]/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ');
const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c7)', 'var(--c6)'];

const sheetLink = (id, gid, row) => `https://docs.google.com/spreadsheets/d/${id}/edit#gid=${gid}${row ? `&range=A${row}` : ''}`;
/* «r19-20» في الرابط = اعرض الصفوف دي بس */
const rowsArg = a => /^r\d+(-\d+)*$/.test(a || '') ? new Set(a.slice(1).split('-').map(Number)) : null;
const to = (href, html) => `<a href="${esc(href)}">${html}</a>`;
let NAV = 'home';
let DATA = null, fetchedAt = null, busy = false, ctl = null, UI = {};
const catColor = i => COLORS[i] || 'var(--mute)';
const catLink = n => { const i = DATA.cats.findIndex(c => c.name === n); return i < 0 ? '' : '#/cat/' + i; };
const unitLink = n => { const i = DATA.units.findIndex(u => u.name === n); return i < 0 ? '' : '#/unit/' + i; };
const KIND = { unit: 'وحدات', store: 'مخازن', branch: 'مبنى الفرع' };

/* ---------- عناصر مشتركة ---------- */
const egp = n => n == null ? '–' : `<bdi class="n">${money(n)}</bdi> <small>ج.م</small>`;
const kpi = (label, value, sub, ic, tone = '', href = '') => `<${href ? `a href="${href}"` : 'div'} class="kpi ${tone}"><span class="kl">${icon(ic)}${esc(label)}</span><strong>${value}</strong><span class="ks">${sub || ''}</span></${href ? 'a' : 'div'}>`;
const head = (t, s, x = '') => `<div class="phead"><div><h1>${esc(t)}</h1><p>${esc(s)}</p></div>${x}</div>`;
const empty = (t, s) => `<div class="empty">${icon('list')}<b>${esc(t)}</b><p>${esc(s)}</p></div>`;
const ops = n => n === 1 ? 'عملية واحدة' : n === 2 ? 'عمليتين' : n >= 3 && n <= 10 ? `${n} عمليات` : `${n || 0} عملية`;
/* hrefs: لينك لكل صف بيتفتح من أي مكان فاضي فيه */
const rowAttr = h => h ? ` class="go" data-href="${esc(h)}"` : '';
const plainTable = (cols, rows, hrefs = []) => `<div class="scroll"><table class="data"><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, n) => `<tr${rowAttr(hrefs[n])}>${r.map((c, i) => `<td data-l="${esc(cols[i])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const tableCard = (title, body) => `<section class="card tablecard"><header><h3>${title}</h3></header>${body}</section>`;

/* ---------- جدول ببحث وفلترة وترتيب ---------- */
const MOVE_COLS = [[C.date, 'date'], [C.time, 'time'], [C.amount, 'money'], [C.status, 'status'], [C.who, 'who'], [C.why, 'long'], [C.cat, 'cat', 'التصنيف'], [C.unit, 'unit', 'المنشأة'], [C.via], [C.left, 'money', 'المتبقي بعدها'], [C.notes]];
const BUY_COLS = [[B.date, 'date'], [B.unit, 'unit'], [B.item, 'long'], [B.qty, 'num'], [B.amount, 'money'], [B.cat], [B.detail], [B.supplier, 'seller'], [B.notes]];
const whoLink = n => '#/ops/w-' + encodeURIComponent(n), sellerLink = n => '#/buys/s-' + encodeURIComponent(n);
const shown = (r, [k, t]) => t === 'date' ? (r._iso ? fmtDate(r._iso) : txt(r[k])) : t === 'time' ? timeOf(r[k]) : t === 'money' && num(r[k]) != null ? money(r[k]) : t === 'iso' && r[k] ? fmtDate(r[k]) : t === 'plain' && num(r[k]) != null ? r[k].toLocaleString('en-US') : txt(r[k]);
function cell(r, col) {
  const [k, t] = col, v = shown(r, col), l = t === 'unit' ? unitLink(v) : t === 'cat' ? catLink(v) : '';
  if (!v) return '<span class="nil">–</span>';
  if (l) return `<a href="${l}">${esc(v)}</a>`;
  if (t === 'who' || t === 'seller') return to(t === 'who' ? whoLink(v) : sellerLink(v), esc(v));
  if (t === 'status') return `<span class="badge ${v === IN ? 'good' : v === OUT ? 'info' : v === MOVE ? 'mute' : 'warn'}">${icon(v === IN ? 'down' : v === OUT ? 'up' : v === MOVE ? 'move' : 'warn')}${esc(v)}</span>`;
  if (t === 'pic') return r._url[k] ? `<a href="${esc(r._url[k])}" target="_blank" rel="noopener noreferrer">افتح الصورة</a>` : esc(v);
  if (t === 'web') return `<a dir="ltr" href="${esc(/^https?:/.test(v) ? v : 'https://' + v)}" target="_blank" rel="noopener noreferrer">${esc(v)}</a>`;
  if (t === 'tel') return '<span>' + v.split('/').map(x => x.trim()).filter(Boolean).map(x => isPhone(localTel(x)) ? telButton(/^1/.test(x) ? localTel(x) : x) : withTels(esc(x))).join('<br>') + '</span>';
  if (t === 'long') return withTels(esc(v)).replace(/\n/g, '<br>');
  if (t === 'iso' || t === 'plain' || t === 'date' || t === 'time' || t === 'money' || t === 'num') return `<bdi class="n">${esc(v)}</bdi>`;
  return withTels(esc(v));
}
let LIST = null;
/* صفحة سجل واحد: كل خاناته، ومكان تعديله */
function recordHTML(r, cfg) {
  const btns = [cfg.edit && canWrite() ? `<button type="button" class="btn" data-edit="${r._row}">${icon('pen')}تعديل</button>` : '', cfg.sheet ? `<a class="btn ghost" href="${sheetLink(cfg.sheet[0], cfg.sheet[1], r._row)}" target="_blank" rel="noopener noreferrer">${icon('list')}${cfg.edit ? 'افتح في الشيت' : 'تعديل في الشيت'}</a>` : '', `<a class="btn ghost" href="${esc(cfg.all)}">عرض الكل</a>`].join('');
  return `<section class="card record"><header><h3>بيانات السجل <small>صف ${r._row} في الشيت</small></h3><div>${btns}</div></header><dl class="kv">${cfg.cols.map(c => `<div><dt>${esc(c[2] || c[0])}</dt><dd>${cell(r, c)}</dd></div>`).join('')}</dl></section>`;
}
function listPage(id, cfg) {
  let note = '';
  if (cfg.only?.size === 1) {
    const r = cfg.rows.find(r => cfg.only.has(r._row)); LIST = null;
    return r ? recordHTML(r, cfg) : empty('السجل ده مش موجود', 'ممكن يكون اتنقل في الشيت. دوس تحديث أو ارجع للقائمة.') + `<p class="note">${to(cfg.all, 'عرض الكل')}</p>`;
  }
  if (cfg.only) {
    const rows = cfg.rows.filter(r => cfg.only.has(r._row)); id += '-only' + [...cfg.only].join('-');
    note = `<p class="note">${rows.length ? `معروض ${rows.length === 1 ? 'سجل واحد' : rows.length + ' سجلات'} بس (${rows.length === 1 ? 'صف' : 'صفوف'} ${rows.map(r => r._row).join('، ')} في الشيت).` : 'السجل ده مابقاش موجود في مكانه في الشيت.'} ${to(cfg.all, 'عرض الكل')}</p>`;
    cfg = { ...cfg, rows, filters: [], date: '', sum: null };
  }
  const st = UI[id] ||= { q: '', f: {}, from: '', to: '', sort: [cfg.date || '', -1], page: 1 };
  LIST = { ...cfg, id, st };
  const sel = ([k, label]) => { const o = new Map(); cfg.rows.forEach(r => { const v = txt(r[k]); if (v) o.set(v, (o.get(v) || 0) + 1); }); return o.size ? `<label><span>${esc(label)}</span><select data-f="${esc(k)}"><option value="">الكل</option>${[...o].sort((a, b) => b[1] - a[1]).map(([v, n]) => `<option value="${esc(v)}"${st.f[k] === v ? ' selected' : ''}>${esc(v)} (${n})</option>`).join('')}</select></label>` : ''; };
  const day = (k, l) => `<label><span>${l}</span><input type="date" data-d="${k}" value="${st[k]}"></label>`;
  if (cfg.only) return note + '<div id="res"></div>';
  return cfg.rows.length ? `<div class="tools"><label class="grow"><span>بحث</span><input type="search" id="q" value="${esc(st.q)}" placeholder="كلمة أو مبلغ من أي عمود" autocomplete="off"></label>${(cfg.filters || []).map(sel).join('')}${cfg.date ? day('from', 'من تاريخ') + day('to', 'إلى تاريخ') : ''}<button class="btn ghost" id="clear" type="button">مسح الفلاتر</button></div><div id="res"></div>` : empty('مفيش سجلات', cfg.none || 'أول ما يتسجل حاجة في الشيت هتظهر هنا.');
}
function filtered({ rows, cols, st }) {
  const q = norm(st.q).split(' ').filter(Boolean);
  const out = rows.filter(r => Object.entries(st.f).every(([k, v]) => !v || txt(r[k]) === v) && (!st.from || r._iso && r._iso >= st.from) && (!st.to || r._iso && r._iso <= st.to)
    && (!q.length || (t => q.every(w => t.includes(w)))(norm(cols.map(c => shown(r, c) + ' ' + (num(r[c[0]]) ?? '')).join(' ')))));
  const [k, dir] = st.sort; if (!k) return out;
  return out.sort((a, b) => { const x = a[k] ?? '', y = b[k] ?? ''; if (x === '' || y === '') return (x === '') - (y === '') || a._row - b._row; return dir * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'ar')) || a._row - b._row; });
}
function drawList() {
  const box = $('#res'); if (!box || !LIST) return;
  const { st, rows, cols, sum } = LIST, edit = LIST.edit && canWrite(), list = filtered(LIST), PAGE = 25, pages = Math.max(1, Math.ceil(list.length / PAGE)); st.page = Math.min(st.page, pages);
  const used = cols.filter(([k]) => rows.some(r => txt(r[k]))), open = LIST.open, main1 = used.find(c => c[1] === 'long') || used.find(c => !c[1]) || used[0], part = list.slice((st.page - 1) * PAGE, st.page * PAGE);
  box.innerHTML = `${sum ? `<div class="kpis">${sum(list)}</div>` : ''}<section class="card tablecard"><header><h3>السجلات <small>${list.length}${list.length < rows.length ? ` من ${rows.length}` : ''}</small></h3></header>${list.length ? `<div class="scroll"><table class="data"><thead><tr>${used.map(([k, , l]) => `<th aria-sort="${st.sort[0] === k ? (st.sort[1] > 0 ? 'ascending' : 'descending') : 'none'}"><button type="button" data-sort="${esc(k)}">${esc(l || k)}</button></th>`).join('')}${edit ? '<th>تعديل</th>' : ''}${LIST.sheet ? '<th>الشيت</th>' : ''}</tr></thead><tbody>${part.map(r => `<tr${rowAttr(open && open(r))}>${used.map(c => { let h = cell(r, c); if (open && c === main1 && txt(r[c[0]]) && !/<(a|button)\b/.test(h)) h = to(open(r), h); return `<td data-l="${esc(c[2] || c[0])}"${c[1] === 'long' ? ' class="long"' : ''}${txt(r[c[0]]) ? '' : ' data-nil'}>${h}</td>`; }).join('')}${edit ? `<td data-l=""><button type="button" class="btn ghost sm" data-edit="${r._row}">${icon('pen')}تعديل</button></td>` : ''}${LIST.sheet ? `<td data-l=""><a class="btn ghost sm" href="${sheetLink(LIST.sheet[0], LIST.sheet[1], r._row)}" target="_blank" rel="noopener noreferrer">افتح الصف</a></td>` : ''}</tr>`).join('')}</tbody></table></div>${pages > 1 ? `<footer class="pager"><button class="btn ghost" data-page="${st.page - 1}" ${st.page < 2 ? 'disabled' : ''}>السابق</button><span>صفحة ${st.page} من ${pages}</span><button class="btn ghost" data-page="${st.page + 1}" ${st.page >= pages ? 'disabled' : ''}>التالي</button></footer>` : ''}` : empty('مفيش نتائج', 'جرّب كلمة تانية أو امسح الفلاتر.')}</section>`;
  fitScroll();
}
const moveSum = l => { const o = l.filter(r => txt(r[C.status]) === OUT), i = l.filter(r => txt(r[C.status]) === IN); return kpi('المصروف في النتائج', egp(total(o, C.amount)), ops(o.length), 'up') + kpi('الوارد في النتائج', egp(total(i, C.amount)), ops(i.length), 'down'); };
const moveFilters = [[C.cat, 'التصنيف'], [C.status, 'الحالة'], [C.unit, 'المنشأة'], [C.via, 'نوع التحويل']];

/* ---------- الصفحات ---------- */
function monthBins(rowsByMonth, limit) {
  const dated = rowsByMonth.filter(([k]) => k), keys = [];
  if (dated.length) { // الشهور الفاضية لازم تبان صفر
    let [y, m] = dated[0][0].split('-').map(Number); const last = dated.at(-1)[0];
    for (let i = 0; i < 240; i++) { const k = `${y}-${String(m).padStart(2, '0')}`; keys.push(k); if (k >= last) break; if (++m > 12) { m = 1; y++; } }
  }
  const map = new Map(dated);
  return keys.slice(-limit).map(k => ({ label: MONTHS[k.slice(5) - 1], tip: monthName(k), values: DATA.cats.map(c => total((map.get(k) || []).filter(r => txt(r[C.cat]) === c.name), C.amount)) }));
}
const catItems = () => DATA.cats.map((c, i) => ({ name: c.name, value: c.total || 0, color: catColor(i), href: '#/cat/' + i }));
const monthChart = rows => { const b = monthBins(rows, 12); return b.length ? columnChart('المصروف حسب الشهر', b, catItems()) : ''; };

function homePage() {
  const d = DATA, now = todayISO().slice(0, 7), month = spend(d).filter(r => r._iso.slice(0, 7) === now), base = d.start + d.in, bad = checks(d).filter(c => !c.ok);
  const kinds = k => { const u = d.units.filter(x => x.kind === k); return { value: u.reduce((a, x) => a + (x.total || 0), 0), n: u.reduce((a, x) => a + (x.count || 0), 0) }; };
  main.innerHTML = `<section class="hero"><div><h1>رصيد العهدة الحالي</h1><strong class="big">${egp(d.left)}</strong><p>من ${money(base)} ج.م (رصيد البداية${d.in ? ' + الوارد' : ''})</p><span class="meter" role="img" aria-label="اتصرف ${pct(d.out, base)}"><i style="width:${Math.max(0, Math.min(100, d.out / (base || 1) * 100))}%"></i></span><p>اتصرف ${pct(d.out, base)}</p></div><div class="clock"><b id="clock"></b><span id="today"></span></div></section>
  ${bad.length ? `<a class="notice" href="#/checks">${icon('alert')}<span>${bad.length === 1 ? 'فيه ملاحظة واحدة' : `فيه ${bad.length} ملاحظات`} على أرقام الشيت: ${esc(bad[0].t)}${bad.length > 1 ? ' وغيرها' : ''}</span><b>التفاصيل</b></a>` : ''}
  <div class="kpis">${kpi('رصيد البداية', egp(d.start), '', 'wallet')}${kpi('إجمالي الوارد', egp(d.in), 'غير رصيد البداية', 'down', '', '#/ops/in')}${kpi('إجمالي المصروف', egp(d.out), ops(spend(d).length), 'up', '', '#/ops')}${kpi('مصروف الشهر الحالي', egp(total(month, C.amount)), `${monthName(now)} · ${ops(month.length)}`, 'calendar', '', '#/months')}</div>
  <div class="kpis cats">${d.cats.map((c, i) => kpi(c.name, egp(c.total), `${ops(c.count)} · ${pct(c.total || 0, d.out)}`, 'tag', '', '#/cat/' + i)).join('')}</div>
  <div class="charts">${donutChart('المصروف حسب التصنيف', catItems())}${barChart('أعلى المنشآت صرفًا', d.units.map((u, i) => ({ name: u.name, value: u.total || 0, href: '#/unit/' + i })), { top: 8 })}${monthChart(byMonth(d))}</div>
  <div class="kpis">${['unit', 'store', 'branch'].map(k => { const x = kinds(k); return kpi(KIND[k], egp(x.value), ops(x.n), k === 'store' ? 'box' : 'building', '', '#/units'); }).join('')}</div>
  <section class="card"><header><h3>آخر العمليات</h3><div>${addButton()}<a class="btn ghost" href="#/ops">السجل الكامل</a></div></header><ul class="alist">${latest(d).slice(0, 7).map(r => `<li>${icon({ [IN]: 'down', [MOVE]: 'move' }[txt(r[C.status])] || 'up')}<div><b>${to('#/ops/r' + r._row, esc(txt(r[C.why]) || '–'))}</b><p>${esc([txt(r[C.who]), txt(r[C.cat])].filter(Boolean).join(' · '))}</p></div><div class="amt"><b class="n">${money(num(r[C.amount]))}</b><time dir="ltr">${esc(shown(r, [C.date, 'date']))}</time></div></li>`).join('') || '<li>مفيش عمليات لسه.</li>'}</ul></section>`;
  tick();
}
function catPage(i) {
  const c = DATA.cats[i]; if (!c) return missing();
  const rows = spend(DATA).filter(r => txt(r[C.cat]) === c.name), other = spend(DATA).filter(r => txt(r[C.cat]) !== c.name && norm(r[C.who]).includes(norm(c.name)));
  main.innerHTML = head(c.name, 'العمليات اللي الشيت مصنفها تحت البند ده') + `<div class="kpis">${kpi('الإجمالي', egp(c.total), pct(c.total || 0, DATA.out) + ' من المصروف', 'wallet')}${kpi('عدد العمليات', c.count ?? '–', '', 'list')}${kpi('مصروف الشهر الحالي', egp(total(rows.filter(r => r._iso.slice(0, 7) === todayISO().slice(0, 7)), C.amount)), monthName(todayISO().slice(0, 7)), 'calendar')}</div>`
    + listPage('cat' + i, { rows, edit: true, open: r => '#/ops/r' + r._row, cols: MOVE_COLS.filter(x => x[1] !== 'cat'), date: C.date, filters: [[C.unit, 'المنشأة'], [C.via, 'نوع التحويل']] })
    + (other.length ? tableCard(`عمليات تانية اسم الحساب فيها «${esc(c.name)}» <small>${ops(other.length)} بإجمالي ${money(total(other, C.amount))} ج.م، ومش داخلة في الإجمالي اللي فوق لأن الشيت مصنفها في بند تاني</small>`, plainTable([C.date, C.amount, C.who, C.why, 'التصنيف'], other.map(r => [[C.date, 'date'], [C.amount, 'money'], [C.who], [C.why], [C.cat, 'cat']].map(x => x[0] === C.why ? to('#/ops/r' + r._row, cell(r, x)) : cell(r, x))), other.map(r => '#/ops/r' + r._row))) : '');
  drawList();
}
function unitsPage() {
  const st = UI.units ||= { q: '', all: false }, q = norm(st.q);
  const known = new Set(DATA.units.map(u => u.name)), lost = spend(DATA).filter(r => txt(r[C.unit]) && !known.has(txt(r[C.unit])));
  const sec = k => {
    const all = DATA.units.map((u, i) => ({ ...u, i })).filter(u => u.kind === k), rows = all.filter(u => (st.all || q || u.count) && norm(u.name).includes(q)).sort((a, b) => (b.total || 0) - (a.total || 0));
    return tableCard(`${KIND[k]} <small>${money(all.reduce((a, u) => a + (u.total || 0), 0))} ج.م</small>`, rows.length ? plainTable(['المنشأة', 'إجمالي المنصرف', 'عدد العمليات', 'متوسط العملية'], rows.map(u => [`<a href="#/unit/${u.i}">${esc(u.name)}</a>`, `<bdi class="n">${money(u.total)}</bdi>`, u.count ?? '–', `<bdi class="n">${money(u.extra)}</bdi>`]), rows.map(u => '#/unit/' + u.i)) : `<p class="none">${q ? 'مفيش اسم مطابق.' : 'مفيش مصروف مسجل لسه.'}</p>`);
  };
  $('#ures').innerHTML = ['unit', 'store', 'branch'].map(sec).join('') + (lost.length ? tableCard('أسماء مش في قائمة المنشآت', plainTable([C.date, C.amount, C.unit, C.why], lost.map(r => [[C.date, 'date'], [C.amount, 'money'], [C.unit], [C.why]].map(x => x[0] === C.why ? to('#/ops/r' + r._row, cell(r, x)) : cell(r, x))), lost.map(r => '#/ops/r' + r._row))) : '');
  fitScroll();
}
function unitPage(i) {
  const u = DATA.units[i]; if (!u) return missing();
  const buys = DATA.purchases.filter(r => txt(r[B.unit]) === u.name), sum = total(buys, B.amount), gap = (cents(u.total) - cents(sum)) / 100, fee = isFee(u.total, sum);
  main.innerHTML = `<a class="crumb" href="#/units">كل المنشآت</a>` + head(u.name, KIND[u.kind]) + `<div class="kpis">${kpi('المنصرف من العهدة', egp(u.total), ops(u.count), 'up')}${kpi('المشتريات المسجلة', egp(sum), ops(buys.length), 'cart', '', '#/buys/u' + i)}${kpi('الفرق', egp(gap), fee ? 'فروقات تحويل' : gap ? 'المنصرف − المشتريات' : 'متطابق', 'shield', gap && !fee ? 'warn' : 'good')}</div>`
    + (buys.length ? tableCard('المشتريات', plainTable(BUY_COLS.map(c => c[2] || c[0]), buys.map(r => BUY_COLS.map(c => c[0] === B.item && txt(r[B.item]) ? to('#/buys/r' + r._row, cell(r, c)) : cell(r, c))), buys.map(r => '#/buys/r' + r._row))) : '')
    + '<h2 class="sub">حركة العهدة</h2>' + listPage('unit' + i, { open: r => '#/ops/r' + r._row, rows: DATA.moves.filter(r => txt(r[C.unit]) === u.name), edit: true, cols: MOVE_COLS.filter(x => x[1] !== 'unit'), date: C.date, none: 'مفيش حركة مسجلة للمنشأة دي.' });
  drawList();
}
function monthsPage() {
  const m = byMonth(DATA), cats = DATA.cats.filter(c => c.total);
  main.innerHTML = head('المصروف حسب الشهر', 'كل المنصرف مقسوم على الشهور والتصنيفات') + (m.length ? `<div class="charts">${monthChart(m)}</div>` + tableCard('تفصيل الشهور', plainTable(['الشهر', ...cats.map(c => c.name), 'الإجمالي', 'عدد العمليات'], [...m].reverse().map(([k, r]) => [to('#/ops/m' + k, esc(monthName(k))), ...cats.map(c => `<bdi class="n">${money(total(r.filter(x => txt(x[C.cat]) === c.name), C.amount))}</bdi>`), `<b class="n">${money(total(r, C.amount))}</b>`, r.length]), [...m].reverse().map(([k]) => '#/ops/m' + k))) : empty('مفيش مصروف لسه', 'أول ما يتسجل منصرف هيظهر هنا.'));
}
function buysPage(arg, keep) {
  const pre = /^(s-|u)(.+)$/s.exec(arg || ''), want = pre && (pre[1] === 'u' ? { [B.unit]: DATA.units[pre[2]]?.name } : { [B.supplier]: decodeURIComponent(pre[2]) });
  if (want && !keep) UI.buys = { q: '', f: want, from: '', to: '', sort: [B.date, -1], page: 1 };
  const b = DATA.buy, bySup = new Map(); DATA.purchases.forEach(r => { const s = txt(r[B.supplier]) || 'من غير مورد'; bySup.set(s, (bySup.get(s) || 0) + (num(r[B.amount]) || 0)); });
  main.innerHTML = head('مشتريات الوحدات', 'فواتير الشراء المسجلة في تابة المشتريات') + `<div class="kpis">${kpi('إجمالي المشتريات', egp(b.total), ops(b.count), 'cart')}${kpi('المنصرف للوحدات من العهدة', egp(b.custody), '', 'up', '', catLink('مصروفات الوحدات'))}${kpi('الفرق', egp(b.diff), isFee(b.custody, b.total) ? 'فروقات تحويل' : cents(b.diff) ? 'المنصرف − المشتريات' : 'متطابق', 'shield', cents(b.diff) && !isFee(b.custody, b.total) ? 'warn' : 'good', '#/checks')}</div><div class="charts">${barChart('المشتريات حسب المنشأة', DATA.units.map((u, i) => ({ name: u.name, value: total(DATA.purchases.filter(r => txt(r[B.unit]) === u.name), B.amount), href: '#/unit/' + i })))}${barChart('المشتريات حسب المورد', [...bySup].map(([name, value]) => ({ name, value, href: name === 'من غير مورد' ? '' : sellerLink(name) })))}</div>`
    + listPage('buys', { rows: DATA.purchases, cols: BUY_COLS, open: r => '#/buys/r' + r._row, only: rowsArg(arg), all: '#/buys', sheet: testMode() ? null : [CONFIG.SHEET_ID, CONFIG.GID.purchases], date: B.date, filters: [[B.unit, 'المنشأة'], [B.supplier, 'المورد']], sum: l => kpi('المشتريات في النتائج', egp(total(l, B.amount)), ops(l.length), 'cart') });
  drawList();
}
function sharePage() {
  const p = DATA.personal, K = ['مشترياتها', 'النسبة', 'نصيبها من المبلغ', 'الإجمالي بعد التوزيع'], line = r => K.map(k => k === 'النسبة' ? pct(num(r[k]) || 0, 1) : `<bdi class="n">${money(num(r[k]))}</bdi>`);
  const rows = p.rows.filter(r => K.some(k => num(r[k])));
  main.innerHTML = head('توزيع الشخصي', 'توزيع مبلغ على المنشآت بنسبة مشتريات كل منشأة') + `<div class="kpis">${kpi('المبلغ المطلوب توزيعه', egp(p.amount), p.amount ? '' : 'لسه مفيش مبلغ مكتوب في الشيت', 'split')}${kpi('إجمالي المشتريات', egp(p.sum && num(p.sum['مشترياتها'])), '', 'cart')}${kpi('الإجمالي بعد التوزيع', egp(p.sum && num(p.sum['الإجمالي بعد التوزيع'])), '', 'wallet')}</div>`
    + tableCard(`التوزيع <small>المنشآت اللي ليها مشتريات</small>`, rows.length ? plainTable(['المنشأة', ...K], [...rows.map(r => { const n = txt(r['المنشأة']), l = unitLink(n); return [l ? `<a href="${l}">${esc(n)}</a>` : esc(n), ...line(r)]; }), ...(p.sum ? [['<b>الإجمالي</b>', ...line(p.sum)]] : [])]) : '<p class="none">مفيش مشتريات لسه.</p>');
}
function suppliersPage() {
  main.innerHTML = head('الموردين', 'بيانات الموردين زي ما هي في الشيت') + listPage('suppliers', { rows: DATA.suppliers.rows, cols: DATA.suppliers.cols.map(c => RE_TEL.test(c) ? [c, 'tel'] : [c]) });
  drawList();
}
function listsPage() {
  main.innerHTML = head('البيانات الثابتة', 'القوائم اللي الشيت بيعتمد عليها') + `<div class="blocks">${DATA.lists.map(l => `<section class="card"><header><h3>${esc(l.name)} <small>${l.items.length}</small></h3></header><ul class="tags">${l.items.map(x => { const u = l.name === 'المنشأة' && unitLink(x); return `<li>${u ? `<a href="${u}">${esc(x)}</a>` : esc(x)}</li>`; }).join('')}</ul></section>`).join('')}</div>`;
}
function checksPage() {
  const L = checks(DATA), bad = L.filter(c => !c.ok), gaps = unitGaps(DATA), v = (x, c) => x == null ? '–' : c.kind === 'money' ? `<bdi class="n">${money(x)}</bdi>` : x;
  main.innerHTML = head('مطابقة الأرقام', 'الموقع بيعيد حساب أرقام الشيت من السجل ويقارن. بيعرض الفروق بس ومش بيصلح حاجة. دوس على أي بند يوديك لمكانه.') + `<div class="kpis">${kpi('بنود متطابقة', L.length - bad.length, 'من ' + L.length, 'good', 'good')}${kpi('ملاحظات', bad.length, '', 'alert', bad.length ? 'warn' : 'good')}</div>`
    + tableCard('نتيجة المراجعة', plainTable(['البند', 'الشيت / المتوقع', 'المحسوب', 'الفرق', 'النتيجة', 'المكان'], [...bad, ...L.filter(c => c.ok)].map(c => [c.links.length ? to(c.links[0].href, esc(c.t)) : esc(c.t), v(c.a, c), v(c.b, c), v(c.a == null ? null : c.kind === 'money' ? (cents(c.a) - cents(c.b)) / 100 : c.b - c.a, c), c.fee ? `<span class="badge good">${icon('good')}فروقات تحويل</span>` : c.ok ? `<span class="badge good">${icon('good')}متطابق</span>` : c.links.length ? `<a class="badge warn" href="${esc(c.links[0].href)}">${icon('warn')}راجعها</a>` : `<span class="badge warn">${icon('warn')}راجعها</span>`, c.links.map(l => to(l.href, esc(l.t))).join('، ') || '<span class="nil">–</span>']), [...bad, ...L.filter(c => c.ok)].map(c => c.links[0]?.href)))
    + (gaps.length ? tableCard('منشآت منصرفها غير مشترياتها', plainTable(['المنشأة', 'المنصرف من العهدة', 'المشتريات', 'الفرق', 'النوع'], gaps.map(g => [`<a href="${unitLink(g.name)}">${esc(g.name)}</a>`, ...[g.custody, g.bought, (cents(g.custody) - cents(g.bought)) / 100].map(x => `<bdi class="n">${money(x)}</bdi>`), isFee(g.custody, g.bought) ? 'فروقات تحويل' : `<a href="${unitLink(g.name)}">راجعها</a>`]), gaps.map(g => unitLink(g.name)))) : '');
}
const missing = () => { main.innerHTML = empty('الصفحة دي مش موجودة', 'اختار صفحة من القائمة.'); };

/* ---------- الدخول والتنقل ---------- */
function loginPage(err = '') {
  const noId = !CONFIG.CLIENT_ID || !sheetId();
  main.innerHTML = `<section class="login card"><img src="favicon.svg" alt="" width="64" height="64"><h1>مالي</h1><p>متابعة العهدة. سجل دخولك بحساب جوجل اللي ليه صلاحية على الشيت.</p>${err ? `<p class="err" role="alert">${icon('alert')}<span>${esc(err)}</span></p>` : ''}${noId ? `<p class="err" role="alert">${icon('alert')}<span>${CONFIG.CLIENT_ID ? 'النسخة التجريبية لسه مش متضافة.' : 'الدخول لسه متفعلش: الموقع محتاج OAuth Client ID.'}</span></p>` : ''}<button class="btn" id="login" type="button"${noId || busy ? ' disabled' : ''}>${busy ? 'جاري الدخول…' : 'تسجيل الدخول بجوجل'}</button><p class="hint">${icon('shield')}<span>البيانات بتيجي من جوجل لجهازك مباشرة ومش بتتحفظ في الموقع. التعديل للي ليه صلاحية تعديل على الشيت بس.</span></p></section>`;
}
function wipe() {
  closeForm(); readOnly = false; const t = $('#toast'); if (t) t.remove();
  ctl?.abort(); ctl = null; DATA = null; BOOK = null; CLAUSES = null; fetchedAt = null; busy = false; UI = {}; LIST = null;
  main.innerHTML = ''; $('#nav').innerHTML = ''; $('#sync').innerHTML = ''; $('#gq').value = ''; $('#tip').hidden = true; $('#tip').innerHTML = ''; $('#banner').hidden = true; $('#banner').innerHTML = '';
  document.body.className = 'out'; document.title = 'مالي';
}
function drawNav(active) {
  NAV = active;
  const it = (h, t, ic) => `<a href="#/${h}"${h === active ? ' aria-current="page"' : ''}>${icon(ic)}<span>${esc(t)}</span></a>`;
  const bad = checks(DATA).filter(c => !c.ok).length;
  $('#nav').innerHTML = it('home', 'الرئيسية', 'home') + it('ops', 'سجل العمليات', 'list') + it('units', 'الوحدات والمخازن', 'building') + it('months', 'حسب الشهر', 'calendar')
    + '<h2>التصنيفات</h2>' + DATA.cats.map((c, i) => it('cat/' + i, c.name, 'tag')).join('')
    + '<h2>تابات الشيت</h2>' + it('buys', 'مشتريات الوحدات', 'cart') + it('share', 'توزيع الشخصي', 'split') + it('suppliers', 'الموردين', 'truck') + it('lists', 'البيانات الثابتة', 'database')
    + (CONFIG.SUPPLIERS_ID ? bookNav(it) : '')
    + (CONFIG.CONTRACT_ID ? '<h2>مستندات</h2>' + it('contract', 'العقد وأمر الإسناد', 'list') : '')
    + '<h2>مراجعة</h2>' + it('checks', 'مطابقة الأرقام', 'shield').replace('</a>', bad ? `<b>${bad}</b></a>` : '</a>');
}
function drawSync() {
  $('#refresh').classList.toggle('spin', busy); $('#refresh').disabled = busy;
  $('#sync').innerHTML = !DATA ? '' : busy ? '<i class="dot busy"></i>جاري التحديث…' : `<i class="dot"></i><span>آخر تحديث ${fetchedAt.toLocaleTimeString('ar-EG-u-nu-latn', { hour: 'numeric', minute: '2-digit', timeZone: CONFIG.TIMEZONE })}</span>`;
}
function route(keep) {
  if (!DATA) return;
  LIST = null; $('#tip').hidden = true; if (keep !== true) closeForm();
  const [id = 'home', arg, sub] = (location.hash.replace(/^#\/?/, '') || 'home').split('/'), i = /^\d+$/.test(arg || '') ? +arg : -1;
  const pages = { home: homePage, months: monthsPage, buys: () => buysPage(arg, keep === true), sup: () => supPage(i, sub, keep === true), share: sharePage, suppliers: suppliersPage, lists: listsPage, checks: checksPage, contract: contractPage, cat: () => catPage(i), unit: () => unitPage(i),
    ops: () => { const only = rowsArg(arg), pre = { in: { [C.status]: IN }, out: { [C.status]: OUT } }[arg], mon = /^m(\d{4}-\d{2})$/.exec(arg || ''), who = /^w-(.+)$/s.exec(arg || ''); if ((pre || mon || who) && keep !== true) UI.ops = { q: who ? decodeURIComponent(who[1]) : '', f: pre || {}, from: mon ? mon[1] + '-01' : '', to: mon ? new Date(Date.UTC(+mon[1].slice(0, 4), +mon[1].slice(5), 0)).toISOString().slice(0, 10) : '', sort: [C.date, -1], page: 1 }; main.innerHTML = head('سجل العمليات', 'كل حركة العهدة من تابة «حركة العهدة»', addButton()) + listPage('ops', { open: r => '#/ops/r' + r._row, only, all: '#/ops', sheet: only && !testMode() ? [CONFIG.SHEET_ID, CONFIG.GID.moves] : null, rows: DATA.moves, edit: true, cols: MOVE_COLS, date: C.date, filters: moveFilters, sum: moveSum }); drawList(); },
    units: () => { const st = UI.units ||= { q: '', all: false }; main.innerHTML = head('الوحدات والمخازن ومبنى الفرع', 'المنصرف من العهدة لكل منشأة حسب الملخص') + `<div class="tools"><label class="grow"><span>بحث</span><input type="search" id="uq" value="${esc(st.q)}" placeholder="اسم المنشأة" autocomplete="off"></label><label class="check"><input type="checkbox" id="uall"${st.all ? ' checked' : ''}> إظهار اللي مالهاش مصروف</label></div><div id="ures"></div>`; unitsPage(); } };
  (pages[id] || missing)(); drawNav(id === 'unit' ? 'units' : id === 'cat' || id === 'sup' ? id + '/' + arg : id); fitScroll();
  if (keep !== true) { closeMenu(); window.scrollTo(0, 0); }
  document.title = 'مالي';
}
async function load() {
  const my = ctl = new AbortController(); busy = true; drawSync();
  try {
    const d = await fetchSheet(Auth.token, my.signal); if (ctl !== my) return;
    const first = !DATA; DATA = d; fetchedAt = new Date(); busy = false; document.body.classList.remove('out'); $('#banner').hidden = true; route(!first); drawSync(); loadBook(my); loadContract(my);
  } catch (e) {
    if (ctl !== my) return; busy = false;
    if (e.status === 401) Auth.token = '';
    // لو الصلاحية اتسحبت من الحساب، مايفضلش شايف أي بيانات قديمة
    if (e.status === 403 || e.status === 404) { Auth.signOut(); wipe(); return loginPage(e.message); }
    if (!DATA) { Auth.signOut(); return loginPage(e.message); }
    drawSync(); $('#banner').innerHTML = `${icon('alert')}<span>${esc(e.message)} المعروض آخر نسخة اتسحبت.</span>`; $('#banner').hidden = false;
  }
}
async function login() {
  if (busy) return; busy = true; if (!DATA) loginPage(); else drawSync();
  try { await Auth.signIn(); if (!Auth.ok) return; await load(); }
  catch (e) { busy = false; if (!DATA) loginPage(e.message); else { drawSync(); $('#banner').innerHTML = `${icon('alert')}<span>${esc(e.message)}</span>`; $('#banner').hidden = false; } }
}
function logout() { closeTel(); Auth.signOut(); wipe(); history.replaceState(null, '', location.pathname + location.search); loginPage(); }

/* على الشاشات الصغيرة الجدول اللي مايدخلش في العرض بيتحول لكروت */
function fitScroll() { document.querySelectorAll('.scroll').forEach(x => { x.classList.remove('cards'); if (x.clientWidth < 760 && x.scrollWidth > x.clientWidth + 1) x.classList.add('cards'); }); }
function closeMenu() { document.body.classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); }
function tick() {
  const c = $('#clock'); if (!c) return; const n = new Date(), o = { timeZone: CONFIG.TIMEZONE };
  c.textContent = n.toLocaleTimeString('ar-EG-u-nu-latn', { ...o, hour: 'numeric', minute: '2-digit', second: '2-digit' });
  $('#today').textContent = n.toLocaleDateString('ar-EG-u-nu-latn', { ...o, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}
main.addEventListener('input', e => {
  const el = e.target; if (!DATA) return;
  if (el.id === 'uq') { UI.units.q = el.value; return unitsPage(); }
  if (el.id === 'uall') { UI.units.all = el.checked; return unitsPage(); }
  if (!LIST) return; const st = LIST.st;
  if (el.id === 'q') st.q = el.value; else if (el.dataset.f) st.f[el.dataset.f] = el.value; else if (el.dataset.d) st[el.dataset.d] = el.value; else return;
  st.page = 1; drawList();
});
main.addEventListener('click', e => {
  const tr = e.target.closest('tr[data-href]'); if (tr && !e.target.closest('a,button,input') && !String(getSelection())) { location.hash = tr.dataset.href; return; }
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'login') return login();
  if (DATA && canWrite()) {
    if ('add' in b.dataset) return openForm(null);
    if (b.dataset.edit) { const r = DATA.moves.find(x => x._row === +b.dataset.edit); if (r) openForm(r); return; }
  }
  if (b.classList.contains('swap')) { const c = b.closest('.chart'), on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.textContent = on ? 'رسم' : 'جدول'; $('.plot', c).hidden = on; $('.alt', c).hidden = !on; return; }
  if (!LIST) return; const st = LIST.st;
  if (b.id === 'clear') { delete UI[LIST.id]; route(true); }
  else if (b.dataset.sort) { const k = b.dataset.sort; st.sort = [k, st.sort[0] === k ? -st.sort[1] : 1]; drawList(); [...document.querySelectorAll('[data-sort]')].find(x => x.dataset.sort === k)?.focus(); }
  else if (b.dataset.page) { st.page = +b.dataset.page; drawList(); $('#res .tablecard').scrollIntoView(); }
});
const tip = $('#tip');
function showTip(el, x, y) {
  const [a, ...r] = JSON.parse(el.dataset.tip); tip.innerHTML = `<b>${esc(a)}</b>${r.map(s => `<span>${esc(s)}</span>`).join('')}`; tip.hidden = false;
  const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px'; tip.style.top = (y - h - 14 < 8 ? y + 18 : y - h - 14) + 'px';
}
document.addEventListener('pointermove', e => { const el = e.target.closest?.('[data-tip]'); el ? showTip(el, e.clientX, e.clientY) : (tip.hidden = true); });
document.addEventListener('focusin', e => { const el = e.target.closest?.('[data-tip]'); if (el && el.matches(':focus-visible')) { const r = el.getBoundingClientRect(); showTip(el, r.left + r.width / 2, r.top); } else tip.hidden = true; });
document.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

$('#menu').innerHTML = icon('menu'); $('#refresh').innerHTML = icon('refresh'); $('#theme').innerHTML = icon('moon'); $('#logout').innerHTML = icon('exit'); $('#backup').innerHTML = icon('save'); $('#backup').onclick = backup; $('#testbar').hidden = !testMode(); $('.gs-ic').innerHTML = icon('search');
$('#menu').onclick = () => { const o = document.body.classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); if (o) $('#nav a')?.focus(); };
$('#scrim').onclick = closeMenu; document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); tip.hidden = true; } });
$('.skip').onclick = e => { e.preventDefault(); main.focus(); };
$('#refresh').onclick = () => { if (DATA && !busy) Auth.ok ? load() : login(); };
$('#logout').onclick = logout;
$('#theme').onclick = () => { const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; try { localStorage.setItem('mali:theme', r.dataset.theme); } catch (e) {} };
$('#gsearch').onsubmit = e => { e.preventDefault(); if (!DATA) return; UI.ops = { q: $('#gq').value.trim(), f: {}, from: '', to: '', sort: [C.date, -1], page: 1 }; location.hash === '#/ops' ? route() : location.hash = '#/ops'; };
addEventListener('hashchange', () => route()); addEventListener('resize', fitScroll);
setInterval(tick, 1000);

// ممنوع الموقع يشتغل جوه صفحة تانية (حماية من خداع الضغط)
if (window.top !== window.self) main.innerHTML = '<p>افتح الموقع في صفحة لوحده.</p>';
else { loginPage(); if (CONFIG.CLIENT_ID && sheetId()) Auth.load().catch(e => { if (!DATA) loginPage(e.message); }); }
