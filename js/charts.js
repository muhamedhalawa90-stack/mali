/* رسوم بيانية بدون أي مكتبة خارجية */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => n == null ? '–' : Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = n => Number(n).toLocaleString('en-US', { maximumFractionDigits: 1, notation: n >= 10000 ? 'compact' : 'standard' });
const pct = (a, b) => (b ? a / b * 100 : 0).toFixed(1) + '%';
const tipOf = (...l) => esc(JSON.stringify(l));

const dataTable = (head, rows) => `<table class="mini"><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(typeof c === 'number' ? money(c) : c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const chartCard = (title, body, table, wide) => `<section class="card chart${wide ? ' wide' : ''}"><header><h3>${esc(title)}</h3><button type="button" class="swap" aria-pressed="false">جدول</button></header><div class="plot">${body}</div><div class="alt" hidden>${table}</div></section>`;
/* items: [{name, value, color, href}] */
const legend = (items, vals) => `<ul class="legend">${items.map(x => `<li><i style="background:${x.color}"></i>${x.href ? `<a href="${x.href}">${esc(x.name)}</a>` : `<span>${esc(x.name)}</span>`}${vals ? `<b>${vals(x.value)}</b>` : ''}</li>`).join('')}</ul>`;

const amount = count => count ? n => Number(n).toLocaleString('en-US') : money;
function barChart(title, items, { top = 10, count = false } = {}) {
  const val = amount(count), unit = count ? ' سجل' : ' ج.م';
  const s = [...items].filter(x => x.value > 0).sort((a, b) => b.value - a.value), max = s[0]?.value || 1, sum = s.reduce((a, x) => a + x.value, 0);
  if (!s.length) return '';
  const body = `<div class="hbars">${s.slice(0, top).map(x => `<${x.href ? `a href="${x.href}"` : 'div tabindex="0"'} class="hbar" data-tip="${tipOf(x.name, val(x.value) + unit, pct(x.value, sum))}"><span class="hl">${esc(x.name)}</span><span class="ht"><i style="width:${x.value / max * 100}%"></i></span><b>${val(x.value)}</b></${x.href ? 'a' : 'div'}>`).join('')}</div>${s.length > top ? `<p class="hint">أعلى ${top} من ${s.length}. الباقي في الجدول.</p>` : ''}`;
  return chartCard(title, body, dataTable(['البند', count ? 'العدد' : 'المبلغ', 'النسبة'], s.map(x => [x.name, val(x.value), pct(x.value, sum)])));
}
function donutChart(title, all, { count = false } = {}) {
  const val = amount(count), unit = count ? ' سجل' : ' ج.م';
  const items = all.filter(x => x.value > 0), sum = items.reduce((a, x) => a + x.value, 0), R = 42, P = 2 * Math.PI * R; let off = 0;
  if (!items.length) return '';
  const arcs = items.map(x => {
    const len = x.value / sum * P, s = `<circle r="${R}" cx="60" cy="60" fill="none" style="stroke:${x.color}" stroke-width="15" stroke-dasharray="${Math.max(len - (items.length > 1 ? 1.6 : 0), .8)} ${P}" stroke-dashoffset="${-off}" tabindex="0" data-tip="${tipOf(x.name, val(x.value) + unit, pct(x.value, sum))}"/>`;
    off += len; return s;
  }).join('');
  const body = `<div class="donut"><div class="ring"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(title)}"><g transform="rotate(-90 60 60)">${arcs}</g></svg><div class="mid"><b>${short(sum)}</b><small>${unit}</small></div></div>${legend(items, val)}</div>`;
  return chartCard(title, body, dataTable(['البند', count ? 'العدد' : 'المبلغ', 'النسبة'], items.map(x => [x.name, val(x.value), pct(x.value, sum)])));
}
function niceMax(m) { const p = 10 ** Math.floor(Math.log10(Math.max(m, 1))); return [1, 2, 4, 6, 8, 10].map(k => k * p).find(v => v >= m); }
/* bins: [{label, tip, values:[]}] بنفس ترتيب series */
function columnChart(title, bins, series) {
  const sum = b => b.values.reduce((a, v) => a + v, 0), max = niceMax(Math.max(...bins.map(sum), 1));
  const used = series.filter((_, i) => bins.some(b => b.values[i] > 0));
  const grid = [1, .75, .5, .25, 0].map(f => `<span style="bottom:${f * 100}%"><em>${short(max * f)}</em></span>`).join('');
  const cols = bins.map(b => {
    const parts = series.map((s, i) => [s, b.values[i]]).filter(x => x[1] > 0);
    return `<div class="col" tabindex="0" data-tip="${tipOf(b.tip, ...(parts.length ? [...parts.map(([s, v]) => `${s.name}: ${money(v)}`), ...(parts.length > 1 ? ['الإجمالي: ' + money(sum(b))] : [])] : ['مفيش مصروف']))}"><div class="stack" style="height:${sum(b) / max * 100}%">${parts.reverse().map(([s, v]) => `<i style="flex:${v};background:${s.color}"></i>`).join('')}</div><span class="cl">${esc(b.label)}</span></div>`;
  }).join('');
  const body = `${used.length > 1 ? legend(used) : ''}<div class="columns${bins.length > 6 ? ' many' : ''}"><div class="grid">${grid}</div>${cols}</div>`;
  return chartCard(title, body, dataTable(['الشهر', ...used.map(s => s.name), 'الإجمالي'], bins.map(b => [b.tip, ...used.map(s => b.values[series.indexOf(s)]), sum(b)])), true);
}
