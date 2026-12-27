/* إضافة وتعديل عمليات «حركة العهدة».
   الكتابة في أعمدة الإدخال المذكورة هنا بس، خانة بخانة. أعمدة المعادلات مستحيل تتكتب من هنا، ومفيش أي مسح صفوف. */
const INPUTS = [C.date, C.time, C.amount, C.status, C.who, C.via, C.why, C.notes];
const FIRST_ROW = 5;
const colLetter = i => String.fromCharCode(65 + i);
const sameCell = (a, b) => typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-7 : txt(a) === txt(b);
const serialOf = iso => Math.round((Date.parse(iso + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 864e5);
const api = (path, opt = {}) => fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId()}${path}`, { ...opt, headers: { Authorization: 'Bearer ' + Auth.token, ...(opt.body ? { 'Content-Type': 'application/json' } : {}) }, cache: 'no-store', credentials: 'omit' });

/* قراءة طازة لتابة الحركة، مع التأكد إن العناوين في مكانها */
async function readMoves() {
  let r; try { r = await api(`/values/${encodeURIComponent(`'${TABS.moves[0]}'!A1:O${LAST_ROW}`)}?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=SERIAL_NUMBER`); } catch (e) { throw new Error('مفيش اتصال. ماتحفظش حاجة.'); }
  if (!r.ok) throw httpError(r.status);
  const v = (await r.json()).values || [], h = v.findIndex(x => INPUTS.every(n => x.some(c => txt(c) === n)));
  if (h !== FIRST_ROW - 2) throw new Error('شكل تابة الحركة اتغير، فالحفظ وقف حماية للشيت.');
  const head = v[h].map(txt), at = {};
  for (const n of INPUTS) { if (head.filter(x => x === n).length !== 1) throw new Error(`عمود «${n}» متكرر في الشيت، فالحفظ وقف.`); at[n] = head.indexOf(n); }
  return { at, get: (row, n) => (v[row - 1] || [])[at[n]] ?? '', size: v.length };
}
/* row = رقم الصف للتعديل، أو 0 للإضافة. before = القيم اللي المستخدم شافها */
async function saveMove(row, before, after, sent = () => {}) {
  const now = await readMoves(); let changed = INPUTS;
  if (row) {
    if (row < FIRST_ROW || row > LAST_ROW) throw new Error('الصف ده بره نطاق الشيت.');
    if (INPUTS.some(n => !sameCell(now.get(row, n), before[n] ?? ''))) throw Object.assign(new Error('العملية دي اتغيرت في الشيت بعد ما فتحتها. ماتحفظش حاجة. حدّث البيانات وعدّل تاني.'), { conflict: true });
    changed = INPUTS.filter(n => !sameCell(before[n] ?? '', after[n]));
    if (!changed.length) throw new Error('مفيش أي تغيير علشان يتحفظ.');
  } else {
    let last = FIRST_ROW - 1;
    for (let r = FIRST_ROW; r <= now.size; r++) if (INPUTS.some(n => txt(now.get(r, n)))) last = r;
    row = last + 1; if (row > LAST_ROW) throw new Error(`الشيت اتملى لحد الصف ${LAST_ROW} اللي المعادلات بتحسبه. زوّد المعادلات في الشيت الأول.`);
    changed = INPUTS.filter(n => txt(after[n]));
  }
  // RAW: النص بيتكتب نص، فلو حد كتب = في الأول مش هيبقى معادلة
  const data = changed.map(n => ({ range: `'${TABS.moves[0]}'!${colLetter(now.at[n])}${row}`, values: [[after[n]]] }));
  let r; sent();
  try { r = await api('/values:batchUpdate', { method: 'POST', body: JSON.stringify({ valueInputOption: 'RAW', data }) }); }
  catch (e) { throw Object.assign(new Error('الاتصال قطع وقت الحفظ، ومش مؤكد اتحفظ ولا لأ. حدّث البيانات وراجع السجل قبل ما تحاول تاني.'), { unsure: true }); }
  if (!r.ok) throw r.status === 403 ? Object.assign(new Error('حسابك مالوش صلاحية تعديل على الشيت. ماتحفظش حاجة.'), { readOnly: true }) : r.status >= 500 ? Object.assign(new Error('جوجل رجعت خطأ وقت الحفظ، ومش مؤكد اتحفظ ولا لأ. حدّث البيانات وراجع السجل.'), { unsure: true }) : httpError(r.status);
  let check; try { check = await readMoves(); } catch (e) { throw Object.assign(new Error('الحفظ اتبعت بس تعذر التأكد منه. حدّث البيانات وراجع السجل.'), { unsure: true }); }
  if (changed.some(n => !sameCell(check.get(row, n), after[n]))) throw Object.assign(new Error(`الصف ${row} في الشيت مش مطابق للي اتكتب. ممكن حد عدّل في نفس اللحظة. حدّث البيانات وراجعه.`), { unsure: true });
  return row;
}

/* ---------- الفورم ---------- */
const listOf = n => DATA.lists.find(l => l.name === n)?.items || [];
let readOnly = false;
const canWrite = () => !readOnly && (testMode() || CONFIG.WRITE_LIVE);
const addButton = () => canWrite() ? `<button class="btn" type="button" data-add>${icon('plus')}إضافة عملية</button>` : '';
function closeForm() { const d = $('#dlg'); if (d) { d.close(); d.remove(); } }

function openForm(r) {
  closeForm();
  const before = r ? Object.fromEntries(INPUTS.map(n => [n, r[n] ?? ''])) : null, d = document.createElement('dialog'); d.id = 'dlg';
  const nowT = new Intl.DateTimeFormat('en-GB', { timeZone: CONFIG.TIMEZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
  const v0 = { date: r ? r._iso : todayISO(), time: r ? (num(r[C.time]) != null ? timeOf(r[C.time]) : '') : nowT, amount: r ? num(r[C.amount]) ?? '' : '', status: r ? txt(r[C.status]) : OUT, who: r ? txt(r[C.who]) : '', via: r ? txt(r[C.via]) : '', why: r ? txt(r[C.why]) : '', notes: r ? txt(r[C.notes]) : '' };
  const opts = (l, cur, blank) => `${blank ? `<option value="">${blank}</option>` : ''}${(cur && !l.includes(cur) ? [cur, ...l] : l).map(x => `<option${x === cur ? ' selected' : ''}>${esc(x)}</option>`).join('')}`;
  const people = listOf('الأشخاص'), other = v0.who && !people.includes(v0.who);
  d.innerHTML = `<form novalidate autocomplete="off"><header><h2>${r ? 'تعديل عملية' : 'إضافة عملية'}</h2><button type="button" class="icon-btn" data-x aria-label="إغلاق">✕</button></header>
  <div class="fgrid" id="fields">
    <label><span>التاريخ *</span><input type="date" name="date" value="${v0.date}" required></label>
    <label><span>الوقت</span><input type="time" name="time" value="${v0.time}"></label>
    <label><span>المبلغ (ج.م) *</span><input name="amount" inputmode="decimal" dir="ltr" value="${v0.amount}" required></label>
    <label><span>الحالة *</span><select name="status">${opts(listOf(C.status), v0.status, 'اختار')}</select></label>
    <label><span>الحساب / الشخص</span><select name="who">${opts(people, other ? '' : v0.who, 'اختار')}<option value="*"${other ? ' selected' : ''}>اسم تاني…</option></select><input name="who2" value="${esc(other ? v0.who : '')}" placeholder="اكتب الاسم" aria-label="اسم تاني"${other ? '' : ' hidden'}></label>
    <label><span>نوع التحويل</span><select name="via">${opts(listOf(C.via), v0.via, 'اختار')}</select></label>
    <label class="full"><span>المنشأة (بتكتب أول السبب بالصيغة اللي الشيت بيفهمها)</span><select name="unit"><option value="">من غير</option>${listOf('المنشأة').map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
    <label class="full"><span>سبب التحويل *</span><textarea name="why" rows="2" required>${esc(v0.why)}</textarea></label>
    <label class="full"><span>الملاحظات</span><textarea name="notes" rows="2">${esc(v0.notes)}</textarea></label>
  </div><div id="review" hidden></div><p class="err" id="ferr" role="alert" hidden></p>
  <footer><button class="btn" type="submit" data-go>مراجعة قبل الحفظ</button><button class="btn ghost" type="button" data-back>إلغاء</button></footer></form>`;
  document.body.append(d); d.showModal();
  const f = $('form', d), F = n => f.elements[n], go = $('[data-go]', d), back = $('[data-back]', d), err = $('#ferr', d); let after = null, saving = false, locked = false;
  const fail = m => { err.textContent = m; err.hidden = !m; };
  const step = on => { $('#fields', d).hidden = on; $('#review', d).hidden = !on; go.textContent = on ? 'تأكيد الحفظ في الشيت' : 'مراجعة قبل الحفظ'; back.textContent = on ? 'رجوع للتعديل' : 'إلغاء'; if (!on) after = null; };
  F('who').onchange = () => { F('who2').hidden = F('who').value !== '*'; if (!F('who2').hidden) F('who2').focus(); };
  F('unit').onchange = () => {
    const u = F('unit').value; if (!u) return; const lead = DATA.units.find(x => x.name === u)?.kind === 'unit' ? 'وحدة ' + u : u, t = F('why').value.trim();
    const inner = /^\S.*?\((.*)\)$/s.exec(t); F('why').value = `${lead} (${inner ? inner[1] : t})`; F('why').focus(); const p = F('why').value.length - 1; F('why').setSelectionRange(p, p);
  };
  const collect = () => {
    const g = n => F(n).value.trim(), raw = g('amount').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace('٫', '.').replace(/[,٬\s]/g, '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g('date')) || g('date') < '2000' || g('date') > '2100') throw ['date', 'اختار تاريخ صحيح.'];
    if (!/^\d+(\.\d{1,2})?$/.test(raw) || !(+raw > 0)) throw ['amount', 'المبلغ لازم يكون رقم أكبر من صفر، وبحد أقصى قرشين بعد العلامة.'];
    if (![IN, OUT].includes(g('status')) && !(v0.status === MOVE && g('status') === MOVE)) throw ['status', 'اختار الحالة: وارد أو صادر.'];
    if (F('who').value === '*' && !g('who2')) throw ['who2', 'اكتب الاسم أو اختار من القايمة.'];
    if (!g('why')) throw ['why', 'اكتب سبب التحويل، لأن الشيت بيصنف العملية منه.'];
    const o = { [C.date]: serialOf(g('date')), [C.time]: g('time') ? (([h, m]) => (h * 60 + +m) / 1440)(g('time').split(':')) : '', [C.amount]: +raw, [C.status]: g('status'), [C.who]: F('who').value === '*' ? g('who2') : g('who'), [C.via]: g('via'), [C.why]: g('why'), [C.notes]: g('notes') };
    if (before) { // اللي ماتغيرش في الفورم يفضل بقيمته الأصلية بالحرف
      if (g('date') === v0.date) o[C.date] = before[C.date]; if (g('time') === v0.time) o[C.time] = before[C.time];
      for (const [k, n] of [['status', C.status], ['via', C.via], ['why', C.why], ['notes', C.notes]]) if (g(k) === v0[k]) o[n] = before[n];
      if (o[C.who] === v0.who) o[C.who] = before[C.who];
    }
    return o;
  };
  const show = (n, v) => { const x = n === C.date ? (isoOf(v) ? fmtDate(isoOf(v)) : txt(v)) : n === C.time ? timeOf(v) : n === C.amount && num(v) != null ? money(v) + ' ج.م' : txt(v); return x ? `<bdi>${esc(x)}</bdi>` : '<span class="nil">فاضي</span>'; };
  d.oncancel = e => { if (saving) e.preventDefault(); else setTimeout(closeForm); };
  $('[data-x]', d).onclick = () => { if (!saving) closeForm(); };
  back.onclick = () => { if (saving) return; if (after && !locked) { fail(''); step(false); } else closeForm(); };
  f.onsubmit = async e => {
    e.preventDefault(); if (saving || locked) return; fail('');
    if (!after) {
      let a; try { a = collect(); } catch (x) { if (!Array.isArray(x)) throw x; fail(x[1]); F(x[0]).focus(); return; }
      const ch = before ? INPUTS.filter(n => !sameCell(before[n], a[n])) : INPUTS; if (!ch.length) return fail('مفيش أي تغيير علشان يتحفظ.');
      $('#review', d).innerHTML = `<p>${before ? `هيتغير ${ch.length === 1 ? 'خانة واحدة' : ch.length + ' خانات'} في الصف ${r._row}:` : 'هتتضاف عملية جديدة آخر السجل:'}</p><dl class="kv">${ch.map(n => `<div><dt>${esc(n)}</dt><dd>${before ? `<s>${show(n, before[n])}</s> ← ` : ''}${show(n, a[n])}</dd></div>`).join('')}</dl><p class="hint">متأكد إن البيانات صح؟ الحفظ بيتكتب في الشيت مباشرة.</p>`;
      step(true); after = a; go.focus(); return;
    }
    const label = go.textContent, mine = DATA; saving = true; go.disabled = back.disabled = true; go.textContent = 'جاري الحفظ…';
    try {
      if (!Auth.ok) await Auth.signIn();
      const row = await saveMove(r ? r._row : 0, before, after); if (!DATA) return;
      saving = false; closeForm(); await load();
      const s = DATA?.moves.find(x => x._row === row); if (s) toast(`اتحفظت في الصف ${row}.${txt(s[C.cat]) ? ` الشيت صنفها «${txt(s[C.cat])}»${txt(s[C.unit]) ? ` – ${txt(s[C.unit])}` : ''}.` : ''} الرصيد ${money(DATA.left)} ج.م`);
    } catch (x) {
      saving = false; if (!DATA || !d.isConnected) return; back.disabled = false; go.disabled = false; go.textContent = label; fail(x.message);
      if (x.status === 401) Auth.token = '';
      if (x.readOnly) readOnly = true;
      if (x.readOnly || x.conflict || x.unsure) { locked = true; go.hidden = true; back.textContent = 'إغلاق'; if (mine === DATA) load(); }
    }
  };
  if (matchMedia('(min-width:700px)').matches) F('amount').focus();
}
let toastT;
function toast(m) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); } t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; t.textContent = ''; }, 7000); }
