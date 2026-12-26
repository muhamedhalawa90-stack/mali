# مالي

موقع لمتابعة العهدة. بيقرا Google Sheet خاص، **قراءة فقط**، وبعد تسجيل الدخول بجوجل بس.

## الخصوصية

- مفيش أي بيانات من الشيت في المستودع ده، وملفات البيانات ممنوعة في `.gitignore`.
- جوجل هي اللي بتقرر مين يشوف: أي حساب مالوش صلاحية على الشيت بيترفض.
- مفيش client secret. الـ Client ID قيمة عامة، ومربوطة برابط الموقع بس.
- مفتاح الدخول في ذاكرة الصفحة فقط. تحديث الصفحة أو قفلها أو الخروج بيمسحه.

## تفعيل الدخول (مرة واحدة)

1. افتح <https://console.cloud.google.com/projectcreate> واعمل مشروع باسم `mali`، واتأكد إنه المختار فوق.
2. افتح <https://console.cloud.google.com/apis/library/sheets.googleapis.com> واضغط **Enable**.
3. افتح <https://console.cloud.google.com/auth/overview> واضغط **Get started**: اسم التطبيق `Mali`، وإيميلك، و **Audience: External**، وبعدين **Create**.
4. من **Audience**، تحت **Test users**، اضغط **Add users** وضيف كل إيميل هيدخل الموقع. سيب الحالة **Testing**.
5. من **Data access** اضغط **Add or remove scopes** وضيف `https://www.googleapis.com/auth/spreadsheets.readonly` بس، وبعدين **Save**.
6. من **Clients** اضغط **Create client**:
   - النوع: **Web application**
   - **Authorized JavaScript origins**: `https://muhamedhalawa90-stack.github.io` (من غير `/mali/` ومن غير شرطة في الآخر)
   - **Authorized redirect URIs**: سيبها فاضية
7. انسخ **Client ID** (آخره `.apps.googleusercontent.com`) وحطه في `CLIENT_ID` جوه `js/config.js`. متحطش الـ Client secret في أي مكان.

الإعداد ممكن ياخد من 5 دقايق لكام ساعة لحد ما يشتغل. أول دخول هيظهر «Google hasn't verified this app»، وده طبيعي لتطبيق خاص: اضغط **Continue**.

## إضافة شخص

شارك الشيت معاه **Viewer** من Google Sheets، وضيفه في **Test users**. الاتنين لازم.
