/* إعدادات عامة. مفيش هنا أي بيانات من الشيت ولا أي client secret. */
const CONFIG = {
  // الـ Client ID من Google Cloud (قيمة عامة مش سر). شكله: xxxxx.apps.googleusercontent.com
  CLIENT_ID: '676045613326-pulvbk30j5708irijhlmthdk1sn4k3fq.apps.googleusercontent.com',
  // رقم الشيت لوحده مابيفتحش حاجة: جوجل بترفض أي حساب مالوش صلاحية عليه.
  SHEET_ID: '1xUT9a7N2WAQLu9P2NcA19EJOJKuz76reVOUG9umuz2E',
  // نسخة تجريبية من الشيت: بتفتح بإضافة ?test لآخر رابط الموقع
  TEST_SHEET_ID: '1W_NFY4xWII9opCz7P6IjE0KwcEs30TRhXXbDNpplFZU',
  // الكتابة على الشيت الأصلي مقفولة لحد ما الإضافة والتعديل يتجربوا على النسخة التجريبية
  WRITE_LIVE: false,
  SCOPE: 'https://www.googleapis.com/auth/spreadsheets',
  TIMEZONE: 'Africa/Cairo',
};
const testMode = () => new URLSearchParams(location.search).has('test');
const sheetId = () => testMode() ? CONFIG.TEST_SHEET_ID : CONFIG.SHEET_ID;
