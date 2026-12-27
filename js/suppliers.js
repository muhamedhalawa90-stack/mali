/* شيت «الموردين» المستقل: قراءة بس. مفيش في الملف ده أي بيانات ولا أسماء تابات، كله بييجي من جوجل بعد الدخول،
   فأي تابة أو عمود جديد في الشيت بيظهر لوحده بعد زرار التحديث. */
let BOOK = null; // {tabs:[{title,gid,cols,rows}], error}

const RE_NUM = /^-?\d{1,3}(,?\d{3})*(\.\d+)?$/, RE_DAY = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, RE_TEL = /تليفون|واتساب|موبايل/;
const isPhone = s => /^0\d{7,10}$/.test(s.replace(/[\s-]/g, ''));

function parseBookTab({ title, gid }, values, formulas) {
  // صف العناوين = أول صف فيه أكتر عدد خانات نص من أول 10 صفوف
  const size = r => r.filter(c => txt(c)).length, top = values.slice(0, 10), most = Math.max(0, ...top.map(size)), h = most < 2 ? -1 : top.findIndex(r => size(r) === most);
  if (h < 0) return { title, gid, cols: [], rows: [] };
  const width = Math.max(...values.slice(h).map(r => r.length)), seen = {}, names = [];
  for (let j = 0; j < width; j++) { let n = txt(values[h][j]) || (values.slice(h + 1).some(r => txt(r[j])) ? `عمود ${j + 1}` : ''); if (n) { seen[n] = (seen[n] || 0) + 1; if (seen[n] > 1) n += ` (${seen[n]})`; } names.push(n); }
  const rows = []; let part = '', parts = false;
  values.slice(h + 1).forEach((r, i) => {
    const full = size(r); if (!full) return;
    if (full === 1 && names.filter(Boolean).length > 3 && txt(r[0]) && !RE_NUM.test(txt(r[0]))) { part = txt(r[0]); parts = true; return; } // عنوان قسم جوه الجدول
    const o = { _row: h + 2 + i, _url: {} }; if (part) o['القسم'] = part;
    names.forEach((n, j) => { if (!n) return; o[n] = txt(r[j]); const f = /^=\s*(?:IMAGE|HYPERLINK)\(\s*"(https?:\/\/[^"]+)"/i.exec(txt((formulas[h + 1 + i] || [])[j])); if (f) { o._url[n] = f[1]; o[n] ||= 'صورة'; } else if (!o[n] && /^=/.test(txt((formulas[h + 1 + i] || [])[j]))) o._url[n] = ''; });
    rows.push(o);
  });
  const cols = [...(parts && !names.includes('القسم') ? ['القسم'] : []), ...names.filter(Boolean)].map(n => {
    const v = rows.map(r => r[n]).filter(Boolean), all = re => v.length && v.every(x => re.test(x));
    if (rows.some(r => n in r._url && r._url[n])) return [n, 'pic'];
    if (RE_TEL.test(n)) return [n, 'tel'];
    if (all(RE_DAY)) { rows.forEach(r => { const m = RE_DAY.exec(r[n]); if (m) r[n] = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`; }); return [n, 'iso']; }
    if (all(RE_NUM) && !v.some(x => /^0\d/.test(x))) { rows.forEach(r => { if (r[n]) r[n] = Number(r[n].replace(/,/g, '')); }); return [n, 'plain']; }
    if (v.length && v.every(x => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(x))) return [n, 'web'];
    return v.some(x => x.length > 40 || x.includes('\n')) ? [n, 'long'] : [n];
  });
  return { title, gid, cols, rows };
}
/* خانة صورة جاية من تابة تانية بـ VLOOKUP: نجيب لينكها من صف نفس الموديل */
function linkPictures(tabs) {
  const key = 'الموديل', map = new Map();
  tabs.forEach(t => t.rows.forEach(r => Object.entries(r._url).forEach(([n, u]) => { if (u && r[key]) map.set(r[key] + '\n' + n, u); })));
  tabs.forEach(t => t.rows.forEach(r => Object.entries(r._url).forEach(([n, u]) => { const x = u || map.get(r[key] + '\n' + n); if (!x) return; r._url[n] = x; r[n] ||= 'صورة'; const c = t.cols.find(c => c[0] === n); if (c) c[1] = 'pic'; })));
  return tabs;
}
async function fetchBook(token, signal) {
  const get = async p => {
    const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${CONFIG.SUPPLIERS_ID}${p}`, { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store', credentials: 'omit', signal });
    if (!r.ok) throw httpError(r.status); return r.json();
  };
  const meta = (await get('?fields=sheets.properties(sheetId,title,hidden,sheetType)')).sheets.map(s => s.properties).filter(p => !p.hidden && (p.sheetType || 'GRID') === 'GRID');
  const q = o => { const p = new URLSearchParams({ majorDimension: 'ROWS', valueRenderOption: o }); meta.forEach(m => p.append('ranges', `'${m.title.replace(/'/g, "''")}'`)); return '/values:batchGet?' + p; };
  const [v, f] = await Promise.all([get(q('FORMATTED_VALUE')), get(q('FORMULA'))]);
  return { tabs: linkPictures(meta.map((m, i) => parseBookTab({ title: m.title, gid: m.sheetId }, v.valueRanges[i].values || [], f.valueRanges[i].values || []))) };
}
async function loadBook(my) {
  if (!CONFIG.SUPPLIERS_ID) return;
  let b; try { b = await fetchBook(Auth.token, my.signal); } catch (e) {
    // لو الصلاحية اتسحبت مايفضلش أي رقم قديم ظاهر
    b = { error: e.status ? e.message : 'تعذر تحميل شيت الموردين. اتأكد من الإنترنت ودوس تحديث.', tabs: e.status === 403 || e.status === 404 ? null : BOOK?.tabs };
  }
  if (ctl !== my || !DATA) return;
  BOOK = b; const id = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (id === 'sup') route(true); else drawNav(NAV);
}
const bookNav = it => '<h2>شيت الموردين</h2>' + (BOOK?.tabs ? BOOK.tabs.map((t, i) => it('sup/' + i, t.title, RE_TEL.test(t.cols.map(c => c[0]).join()) ? 'truck' : 'list')).join('') : it('sup/0', BOOK ? 'تعذر التحميل' : 'جاري التحميل…', BOOK ? 'alert' : 'refresh'));

/* أعمدة تنفع فلتر: قيم قصيرة ومتكررة */
function bookFacets(t) {
  return t.cols.filter(([n, k]) => !k && n !== 'م').map(([n]) => { const c = new Map(); t.rows.forEach(r => { if (r[n]) c.set(r[n], (c.get(r[n]) || 0) + 1); }); return { n, c }; })
    .filter(({ c }) => c.size > 1 && c.size <= 15 && [...c.values()].some(x => x > 1) && [...c.keys()].every(x => x.length <= 45));
}
function supPage(i, sub, keep) {
  const t = BOOK?.tabs?.[i];
  if (!t) { main.innerHTML = !BOOK ? empty('جاري تحميل شيت الموردين…', 'ثواني وهيظهر هنا.') : BOOK.error ? empty('شيت الموردين مش متاح', BOOK.error) : empty('التابة دي مش موجودة', 'اختار تابة من القائمة.'); return; }
  const id = 'sup' + i, facets = bookFacets(t), tel = t.cols.find(c => c[1] === 'tel')?.[0], only = rowsArg(sub), m = /^f-(\d+)-(.*)$/s.exec(sub || '');
  if (m && t.cols[m[1]] && !keep) UI[id] = { q: '', f: { [t.cols[m[1]][0]]: decodeURIComponent(m[2]) }, from: '', to: '', sort: ['', -1], page: 1 };
  const sum = t.cols.filter(c => c[1] === 'plain' && /شامل/.test(c[0])).at(-1) || t.cols.filter(c => c[1] === 'plain' && /^(ال)?إجمالي/.test(c[0])).at(-1), label = t.cols.filter(c => !c[1] && c[0] !== 'القسم').slice(0, 2).map(c => c[0]);
  const charts = only ? '' : facets.slice(0, 3).map(({ n, c }, k) => { const at = t.cols.findIndex(x => x[0] === n), items = [...c].sort((a, b) => b[1] - a[1]).map(([name, value], j) => ({ name, value, color: catColor(j), href: `#/sup/${i}/f-${at}-${encodeURIComponent(name)}` })); return k && items.length <= 6 ? donutChart(n, items, { count: true }) : barChart(n, items, { top: 8, count: true }); }).join('')
    + (sum ? barChart(sum[0], t.rows.map(r => ({ name: label.map(k => r[k]).filter(Boolean).join(' – ') || `صف ${r._row}`, value: num(r[sum[0]]) || 0, href: `#/sup/${i}/r${r._row}` }))) : '');
  main.innerHTML = head(t.title, 'من شيت الموردين، قراءة بس. التعديل من الشيت نفسه.', `<a class="btn ghost" href="${sheetLink(CONFIG.SUPPLIERS_ID, t.gid)}" target="_blank" rel="noopener noreferrer">${icon('pen')}افتح في الشيت</a>`)
    + (BOOK.error ? `<p class="note">${esc(BOOK.error)} المعروض آخر نسخة اتسحبت.</p>` : '') + (charts ? `<div class="charts">${charts}</div>` : '')
    + listPage(id, { rows: t.rows, cols: t.cols, open: r => `#/sup/${i}/r${r._row}`, only, all: '#/sup/' + i, sheet: [CONFIG.SUPPLIERS_ID, t.gid], filters: facets.slice(0, 4).map(f => [f.n, f.n]), none: 'التابة دي فاضية في الشيت.',
      sum: tel ? l => { const w = l.filter(r => (r[tel] || '').split('/').some(x => isPhone(x))).length; return kpi('موردين في النتائج', l.length, '', 'truck') + kpi('ليهم رقم', w, '', 'good', 'good') + kpi('من غير رقم', l.length - w, '', 'warn', l.length - w ? 'warn' : ''); } : null });
  drawList();
}
