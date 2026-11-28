# تفعيل «الصف والمعلم» في رفيق الفريد (Firebase مجاني)

خطوات لمرة واحدة، تستغرق نحو ١٠ دقائق:

1. افتح https://console.firebase.google.com وسجّل الدخول بحساب Google.
2. **Add project / إضافة مشروع** ← اكتب اسمًا مثل `rafiq-alfareed` ← يمكنك تعطيل Google Analytics ← Create.
3. في صفحة المشروع اضغط أيقونة الويب **</>** ← اكتب اسم التطبيق ← **Register app**.
   ستظهر شيفرة فيها `const firebaseConfig = { apiKey: ..., ... }` ← انسخ ما بين القوسين `{ }` وأرسله لي
   (أو الصقه بنفسك في `firebase-config.js` مكان `null`). هذه القيم عامة وليست كلمة مرور.
4. من القائمة: **Build ← Authentication ← Get started ← Sign-in method ← Email/Password ← Enable ← Save**.
5. **Authentication ← Settings ← Authorized domains ← Add domain** ← أضف `majd-a112.github.io`.
6. **Build ← Firestore Database ← Create database** ← اختر موقعًا قريبًا (مثل `europe-west`) ← **Start in production mode**.
7. في Firestore افتح تبويب **Rules** ← احذف الموجود والصق محتوى ملف `firestore.rules` كاملًا ← **Publish**.

بعدها:
- **المعلم**: يفتح «لوحة المعلم» ← حساب جديد (معلم) ← ينشئ صفًّا ← يشارك رمز الصف (٦ خانات) مع الطلاب.
- **الطالب**: يفتح «صفّي ومحادثة المعلم» ← حساب جديد (طالب) ← يكتب رمز الصف.
- يرى المعلم تقدّم كل طالب (نسبة الإنجاز، الدروس، الامتحانات التجريبية، الأخطاء، أيام النشاط)، ويراسله، وينشر إعلانات للصف.

الخطة المجانية (Spark) تكفي لصفوف كثيرة: ٥٠٬٠٠٠ قراءة و٢٠٬٠٠٠ كتابة يوميًّا.
