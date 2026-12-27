/* أرقام التليفون: الضغط على أي رقم بيسأل «اتصال» ولا «واتساب بيزنس». واتساب العادي مش معروض عن قصد.
   فتح البيزنس بالتحديد ممكن على أندرويد بس (رابط intent بالحزمة com.whatsapp.w4b). */
const TEL_ANY = /(?<![\w\/=.+-])(?:(?:\+|00)20|0)(?:1[0125]\d{8}|[2-9]\d{7,8})(?!\d)/g;
const onAndroid = () => /Android/i.test(navigator.userAgent) || navigator.userAgentData?.platform === 'Android';
/* الرقم بصيغته المحلية: 01xxxxxxxxx أو أرضي بكود المحافظة */
const localTel = s => { const d = String(s).replace(/[^\d+]/g, '').replace(/^(\+|00)20/, '0'); return /^1[0125]\d{8}$/.test(d) ? '0' + d : d; };
const isMobile = d => /^01[0125]\d{8}$/.test(d);
const telButton = s => `<button type="button" class="tel n" dir="ltr" data-tel="${esc(localTel(s))}">${esc(s)}</button>`;
/* أي رقم جوه كلام (زي «انستا 010…» في الملاحظات) */
const withTels = html => { const out = html.replace(TEL_ANY, x => telButton(x)); return out === html ? html : `<span>${out}</span>`; };
const waBusiness = d => `intent://send/?phone=20${d.slice(1)}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;end`;

function closeTel() { const d = $('#telbox'); if (d) { d.close(); d.remove(); } }
function openTel(d) {
  closeTel();
  const mob = isMobile(d), wa = mob && onAndroid(), box = document.createElement('dialog'); box.id = 'telbox'; box.setAttribute('aria-labelledby', 'telh');
  box.innerHTML = `<header><h2 id="telh"><bdi dir="ltr">${esc(d)}</bdi></h2><button type="button" class="icon-btn" data-x aria-label="إغلاق">✕</button></header>
  <div class="telgo"><a class="btn" href="tel:${esc(d)}">${icon('call')}اتصال</a>${wa ? `<a class="btn wa" href="${esc(waBusiness(d))}">${icon('chat')}واتساب بيزنس</a>` : ''}</div>
  ${wa ? '' : `<p class="hint">${mob ? 'واتساب بيزنس بيتفتح من هنا على موبايل أندرويد بس.' : 'رقم أرضي: اتصال بس.'}</p>`}`;
  document.body.append(box); box.showModal();
  box.oncancel = () => setTimeout(closeTel);
  box.onclick = e => { if (e.target === box || e.target.closest('[data-x]')) closeTel(); else if (e.target.closest('a')) setTimeout(closeTel, 400); };
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-tel]'); if (b) openTel(b.dataset.tel); });
addEventListener('hashchange', closeTel);
