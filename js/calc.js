/* آلة حاسبة: زرار ثابت في كل الصفحات. الأرقام في الذاكرة بس وبتتمسح مع القفل: مفيش تخزين ولا أي طلب للشيت. */
const Calc = (() => {
  let T = [], done = false, past = ''; // أرقام وعلامات بالتبادل، والرقم ممكن يخلص بـ %
  const isOp = t => /^[+−×÷]$/.test(t), last = () => T[T.length - 1], part = t => t === '-';
  const tidy = v => String(+v.toPrecision(12));
  /* الضرب والقسمة الأول. النسبة بعد + أو − بتتحسب من اللي قبلها: 200 + 10% = 220 */
  function value() {
    const t = T.slice(); while (t.length && (isOp(t[t.length - 1]) || part(t[t.length - 1]))) t.pop();
    if (!t.length) return null;
    let sum = 0, term = null, sign = 1;
    for (let i = 0; i < t.length; i += 2) {
      const op = t[i - 1], pc = t[i].endsWith('%'); let n = parseFloat(t[i]);
      if (op === '×' || op === '÷') { if (pc) n /= 100; if (op === '÷' && n === 0) return NaN; term = op === '×' ? term * n : term / n; continue; }
      if (term !== null) sum += sign * term;
      sign = op === '−' ? -1 : 1;
      term = pc ? (op && !/[×÷]/.test(t[i + 1] || '') ? sum * n / 100 : n / 100) : n;
    }
    return sum + sign * term;
  }
  function press(k) {
    const l = last();
    if (k === 'C') { T = []; done = false; past = ''; }
    else if (/^[\d.]$/.test(k)) {
      if (done) { T = []; done = false; past = ''; }
      const c = last();
      if (c === undefined || isOp(c)) T.push(k === '.' ? '0.' : k);
      else if (c.endsWith('%') || (k === '.' && c.includes('.')) || c.replace(/\D/g, '').length >= 15) return;
      else T[T.length - 1] = part(c) && k === '.' ? '-0.' : /^-?0$/.test(c) && k !== '.' ? c.replace('0', k) : c + k;
    }
    else if (k === '%') { if (l && !isOp(l) && !part(l) && !l.endsWith('%')) { T[T.length - 1] = l.replace(/\.$/, '') + '%'; done = false; past = ''; } }
    else if (k === 'B') {
      done = false; past = ''; if (!l) return;
      const c = isOp(l) || /e/.test(l) ? '' : l.slice(0, -1); if (c) T[T.length - 1] = c; else T.pop();
    }
    else if (k === '=') {
      const v = value(); if (v === null || done || T.length < 2 && !l.endsWith('%')) return;
      past = text(); done = true; T = Number.isFinite(v) ? [tidy(v)] : []; if (!T.length) { past = ''; done = false; return 'error'; }
    }
    else if (isOp(k)) {
      done = false; past = '';
      if (l === undefined || /^[×÷]$/.test(l)) { if (k === '−') T.push('-'); else if (l) T[T.length - 1] = k; }
      else if (part(l)) { if (T.length > 1) { T.pop(); T[T.length - 1] = k; } }
      else if (isOp(l)) T[T.length - 1] = k;
      else { T[T.length - 1] = l.replace(/\.$/, ''); T.push(k); }
    }
  }
  const show = n => /e/.test(n) ? n : n.replace(/^-?\d+/, x => x.replace(/\B(?=(\d{3})+$)/g, ',')).replace(/^-/, '−');
  const text = () => T.map(t => isOp(t) ? ` ${t} ` : show(t)).join('');
  const preview = () => { const v = value(); return done || T.length < 2 && !(last() || '').endsWith('%') || v === null || !Number.isFinite(v) ? '' : '= ' + show(tidy(v)); };
  return { press, text, preview, past: () => past };
})();

(() => {
  const KEYS = [['C', 'C', 'مسح الكل', 'fn'], ['B', '⌫', 'مسح آخر رقم', 'fn'], ['%', '%', 'نسبة مئوية', 'fn'], ['÷', '÷', 'قسمة', 'op'], ['7'], ['8'], ['9'], ['×', '×', 'ضرب', 'op'], ['4'], ['5'], ['6'], ['−', '−', 'طرح', 'op'], ['1'], ['2'], ['3'], ['+', '+', 'جمع', 'op'], ['0', '0', '', 'zero'], ['.', '.', 'علامة عشرية'], ['=', '=', 'يساوي', 'eq']];
  const fab = document.createElement('button'); fab.type = 'button'; fab.id = 'calcbtn'; fab.title = 'آلة حاسبة'; fab.setAttribute('aria-label', 'آلة حاسبة'); fab.setAttribute('aria-haspopup', 'dialog');
  fab.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.500 7h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16.500h.01M12 16.500h.01M15.500 16.500h.01"/></svg>';
  document.body.append(fab);
  let box = null;
  const close = () => { if (!box) return; const b = box; box = null; Calc.press('C'); b.close(); b.remove(); };
  const draw = err => {
    const big = box.querySelector('.cnow'); big.textContent = err ? 'مينفعش القسمة على صفر' : Calc.text() || '0'; big.classList.toggle('err', !!err);
    big.classList.toggle('small', !err && big.textContent.length > 13); box.querySelector('.cprev').textContent = err ? '' : Calc.past() ? Calc.past() + ' =' : Calc.preview(); big.scrollLeft = big.scrollWidth;
  };
  const hit = k => draw(Calc.press(k) === 'error');
  fab.onclick = () => {
    if (box) return; box = document.createElement('dialog'); box.id = 'calc'; box.setAttribute('aria-labelledby', 'calch');
    box.innerHTML = `<header><h2 id="calch">آلة حاسبة</h2><button type="button" class="icon-btn" data-x aria-label="إغلاق">✕</button></header>
    <div class="cscreen" dir="ltr" tabindex="-1" autofocus><div class="cprev"></div><div class="cnow" role="status"></div></div>
    <div class="ckeys" dir="ltr">${KEYS.map(([k, t = k, n = '', c = '']) => `<button type="button" class="${c}" data-calc="${k}"${n ? ` aria-label="${n}"` : ''}>${t}</button>`).join('')}</div>`;
    document.body.append(box); box.showModal(); draw();
    box.oncancel = () => setTimeout(close);
    box.onclick = e => {
      if (e.target === box || e.target.closest('[data-x]')) return close();
      const b = e.target.closest('[data-calc]'); if (!b) return; hit(b.dataset.calc); if (e.detail) box.querySelector('.cscreen').focus();
    };
    box.onkeydown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Enter' && e.target.closest('button')) return;
      const d = '٠١٢٣٤٥٦٧٨٩'.indexOf(e.key), k = d >= 0 ? String(d) : ({ '*': '×', x: '×', '/': '÷', '-': '−', '+': '+', '%': '%', '٪': '%', ',': '.', '٫': '.', '.': '.', '=': '=', Enter: '=', Backspace: 'B', Delete: 'C' })[e.key] || (/^\d$/.test(e.key) ? e.key : '');
      if (k) { e.preventDefault(); hit(k); }
    };
  };
  addEventListener('hashchange', close);
})();
