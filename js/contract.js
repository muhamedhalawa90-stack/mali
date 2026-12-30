/* «العقد وأمر الإسناد»: ملخص البنود بييجي من شيت خاص بعد الدخول. الريبو عام، فممنوع أي بند أو مبلغ أو لينك للأصول يتكتب هنا. */
let CLAUSES = null; // {rows, error}
const CLAUSE_COLS = ['البند', 'الموضوع', 'الملخص', 'الصفحة'];
async function loadContract(my) {
  if (!CONFIG.CONTRACT_ID) return;
  let c; try {
    const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${CONFIG.CONTRACT_ID}/values/A1:E1000?valueRenderOption=FORMATTED_VALUE`, { headers: { Authorization: 'Bearer ' + Auth.token }, cache: 'no-store', credentials: 'omit', signal: my.signal });
    if (!r.ok) throw httpError(r.status);
    c = { rows: readTable('العقد وأمر الإسناد', (await r.json()).values || [], ['المستند', ...CLAUSE_COLS]).rows.filter(r => txt(r['الملخص'])) };
  } catch (e) {
    // لو الصلاحية اتسحبت مايفضلش أي بند قديم ظاهر
    c = { error: e.status === 403 || e.status === 404 ? 'الحساب ده مالوش صلاحية على ملخص العقد.' : e.status || e instanceof SheetError ? e.message : 'تعذر تحميل ملخص العقد. اتأكد من الإنترنت ودوس تحديث.', rows: e.status === 403 || e.status === 404 ? null : CLAUSES?.rows };
  }
  if (ctl !== my || !DATA) return;
  CLAUSES = c; if (NAV === 'contract') route(true);
}
function contractPage() {
  const title = 'العقد وأمر الإسناد';
  if (!CLAUSES?.rows) { main.innerHTML = head(title, 'ملخص البنود') + (CLAUSES ? empty('الملخص مش متاح', CLAUSES.error) : empty('جاري التحميل…', 'ثواني وهيظهر هنا.')); return; }
  const st = UI.contract ||= { q: '' };
  main.innerHTML = head(title, 'ملخص البنود بالرقم والصفحة. مكان كل مبلغ أو رقم حساب مكتوب XXXX.') + (CLAUSES.error ? `<p class="note">${esc(CLAUSES.error)} المعروض آخر نسخة اتسحبت.</p>` : '')
    + `<div class="tools"><label class="grow"><span>بحث</span><input type="search" id="cq" value="${esc(st.q)}" placeholder="رقم بند أو كلمة زي غرامة أو مقايسة" autocomplete="off"></label></div><div id="cres"></div>`;
  const draw = () => { // من غير التاء المربوطة في الآخر، علشان «غرامة» تجيب «غرامات»
    const w = norm(st.q).split(' ').map(x => x.length > 3 ? x.replace(/ه$/, '') : x).filter(Boolean), docs = new Map();
    CLAUSES.rows.forEach(r => { const s = norm(['المستند', ...CLAUSE_COLS].map(k => r[k]).join(' ') + ' بند'); if (w.every(x => s.includes(x))) { const d = txt(r['المستند']); if (!docs.has(d)) docs.set(d, []); docs.get(d).push(r); } });
    $('#cres').innerHTML = [...docs].map(([d, rows]) => tableCard(`${esc(d)} <small>${rows.length} بند</small>`, plainTable(CLAUSE_COLS, rows.map(r => [`<bdi>${esc(r['البند'])}</bdi>`, `<b>${esc(r['الموضوع'])}</b>`, esc(r['الملخص']), esc(r['الصفحة'])])))).join('') || empty('مفيش بند بالكلمة دي', 'جرّب كلمة أقصر أو رقم البند.');
    fitScroll();
  };
  $('#cq').oninput = e => { st.q = e.target.value; draw(); }; draw();
}
