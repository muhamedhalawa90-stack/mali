/* تسجيل الدخول بجوجل. التوكن في الذاكرة بس: قفل الصفحة أو تحديثها بيمسحه. */
const Auth = {
  token: '', expires: 0, client: null, waiting: null,
  get ok() { return !!this.token && Date.now() < this.expires - 30000; },
  get ready() { return !!(window.google && google.accounts && google.accounts.oauth2); },
  load() {
    return this.loading ||= new Promise((res, rej) => {
      if (this.ready) return res();
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = () => res();
      s.onerror = () => { this.loading = null; s.remove(); rej(new Error('تعذر تحميل خدمة دخول جوجل. اتأكد من الإنترنت أو من مانع الإعلانات.')); };
      document.head.append(s);
    });
  },
  // لازم تتنادى من ضغطة زر علشان المتصفح مايمنعش النافذة
  signIn() {
    if (!this.ready) return this.load().then(() => { throw new Error('خدمة جوجل جهزت. اضغط تاني.'); });
    this.waiting?.rej(new Error('بدأت محاولة دخول جديدة.'));
    return new Promise((res, rej) => {
      this.waiting = { res, rej };
      this.client ||= google.accounts.oauth2.initTokenClient({
        client_id: CONFIG.CLIENT_ID, scope: CONFIG.SCOPE, include_granted_scopes: false,
        callback: r => {
          const w = this.waiting; this.waiting = null; if (!w) return;
          if (r.error) return w.rej(new Error(r.error === 'access_denied' ? 'الدخول اترفض. لازم توافق على صلاحية جداول بيانات Google.' : 'جوجل رفضت الدخول: ' + r.error));
          if (!google.accounts.oauth2.hasGrantedAllScopes(r, CONFIG.SCOPE)) return w.rej(new Error('لازم تعلّم على صلاحية جداول بيانات Google وانت بتسجل.'));
          this.token = r.access_token; this.expires = Date.now() + Number(r.expires_in) * 1000; w.res();
        },
        error_callback: e => {
          const w = this.waiting; this.waiting = null; if (!w) return;
          w.rej(new Error(e.type === 'popup_closed' ? 'نافذة الدخول اتقفلت قبل ما تكمّل.' : e.type === 'popup_failed_to_open' ? 'المتصفح منع نافذة الدخول. اسمح بالنوافذ المنبثقة للموقع.' : 'تعذر تسجيل الدخول.'));
        },
      });
      this.client.requestAccessToken({ prompt: '' });
    });
  },
  signOut() {
    const t = this.token; this.token = ''; this.expires = 0; this.waiting = null;
    if (t && this.ready) try { google.accounts.oauth2.revoke(t, () => {}); } catch (e) {}
  },
};
