# مالي

موقع لمتابعة العهدة. بيقرا Google Sheet خاص بعد تسجيل الدخول بجوجل، وبيضيف ويعدل عمليات للي ليه صلاحية تعديل على الشيت.

## الخصوصية

- مفيش أي بيانات من الشيت في المستودع ده، وملفات البيانات ممنوعة في `.gitignore`.
- جوجل هي اللي بتقرر مين يشوف: أي حساب مالوش صلاحية على الشيت بيترفض.
- مفيش client secret. الـ Client ID قيمة عامة، ومربوطة برابط الموقع بس.
- مفتاح الدخول في ذاكرة الصفحة فقط. تحديث الصفحة أو قفلها أو الخروج بيمسحه.

## الكتابة في الشيت

- أعمدة الإدخال الـ8 في تابة الحركة بس. أعمدة المعادلات مش بتتكتب، ومفيش مسح صفوف.
- قبل الحفظ الموقع بيقرا الصف تاني، ولو اتغير بيرفض. وبعد الحفظ بيراجع اللي اتكتب.
- النسخة التجريبية: حط رقمها في `TEST_SHEET_ID` وافتح الموقع بـ `?test`.
- الكتابة على الأصلي بتتفتح بـ `WRITE_LIVE: true`.

## شيت الموردين

- شيت مستقل، رقمه في `SUPPLIERS_ID` جوه `js/config.js`، والكود بتاعه في `js/suppliers.js`.
- قراءة بس: مفيش أي كود بيكتب فيه. التعديل من الشيت نفسه عن طريق زرار «افتح الصف».
- كل التابات والأعمدة بتتقرا من جوجل بعد الدخول، فأي تابة أو عمود جديد بيظهر بعد زرار التحديث.
- اللي مالوش صلاحية على الشيت ده بيشوف العهدة عادي، ومش بيشوف الموردين.

## تفعيل الدخول (مرة واحدة)

1. افتح <https://console.cloud.google.com/projectcreate> واعمل مشروع باسم `mali`، واتأكد إنه المختار فوق.
2. افتح <https://console.cloud.google.com/apis/library/sheets.googleapis.com> واضغط **Enable**.
3. افتح <https://console.cloud.google.com/auth/overview> واضغط **Get started**: اسم التطبيق `Mali`، وإيميلك، و **Audience: External**، وبعدين **Create**.
4. من **Audience**، تحت **Test users**، اضغط **Add users** وضيف كل إيميل هيدخل الموقع. سيب الحالة **Testing**.
5. من **Data access** اضغط **Add or remove scopes** وضيف `https://www.googleapis.com/auth/spreadsheets` بس، وبعدين **Save**.
6. من **Clients** اضغط **Create client**:
   - النوع: **Web application**
   - **Authorized JavaScript origins**: `https://muhamedhalawa90-stack.github.io` (من غير `/mali/` ومن غير شرطة في الآخر)
   - **Authorized redirect URIs**: سيبها فاضية
7. انسخ **Client ID** (آخره `.apps.googleusercontent.com`) وحطه في `CLIENT_ID` جوه `js/config.js`. متحطش الـ Client secret في أي مكان.

الإعداد ممكن ياخد من 5 دقايق لكام ساعة لحد ما يشتغل. أول دخول هيظهر «Google hasn't verified this app»، وده طبيعي لتطبيق خاص: اضغط **Continue**.

## إضافة شخص

شارك الشيت معاه من Google Sheets (**Viewer** للمشاهدة أو **Editor** للإضافة والتعديل)، وضيفه في **Test users**. الاتنين لازم.
