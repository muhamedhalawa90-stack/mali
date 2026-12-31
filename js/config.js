/* إعدادات عامة. مفيش هنا أي بيانات من الشيت ولا أي client secret. */
const CONFIG = {
  // الـ Client ID من Google Cloud (قيمة عامة مش سر). شكله: xxxxx.apps.googleusercontent.com
  CLIENT_ID: '676045613326-pulvbk30j5708irijhlmthdk1sn4k3fq.apps.googleusercontent.com',
  // رقم الشيت لوحده مابيفتحش حاجة: جوجل بترفض أي حساب مالوش صلاحية عليه.
  SHEET_ID: '1xUT9a7N2WAQLu9P2NcA19EJOJKuz76reVOUG9umuz2E',
  // شيت الموردين المستقل: الموقع بيقراه بس ومفيش أي كود بيكتب فيه
  SUPPLIERS_ID: '1uMY5n_2I3fQVbipXAdlu4tbN_sLkqz3aDRR4MOvyk8Y',
  // شيت خاص فيه ملخص بنود العقد : قراءة بس. الشيت خاص، وممنوع محتواه يتكتب هنا
  CONTRACT_ID: '1ZQdqAMkhw51i9Pl8aesWjn3rRfO4daWPWelXVgmziB4',
  // أرقام التابات علشان لينك «افتح في الشيت» يروح للصف نفسه
  GID: { moves: 1395457181, purchases: 941248559 },
  // فرق لحد كام جنيه بين المنصرف والمشتريات يتحسب رسوم تحويل عادية
  FEE_MAX: 5,
  // نسخة تجريبية من الشيت: بتفتح بإضافة ?test لآخر رابط الموقع
  TEST_SHEET_ID: '1W_NFY4xWII9opCz7P6IjE0KwcEs30TRhXXbDNpplFZU',
  // الكتابة على الشيت الأصلي مفتوحة بعد تجربة النسخة. false بيقفلها.
  WRITE_LIVE: true,
  SCOPE: 'https://www.googleapis.com/auth/spreadsheets',
  TIMEZONE: 'Africa/Cairo',
};
const testMode = () => new URLSearchParams(location.search).has('test');
const sheetId = () => testMode() ? CONFIG.TEST_SHEET_ID : CONFIG.SHEET_ID;
