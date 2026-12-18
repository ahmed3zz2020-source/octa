# حالة مراجعة OCTA

- الوكيل: OCTA-Doc-Doctor
- النافذة: ١٤ ← ١٨ ديسمبر ٢٠٢٦ (توقيت القاهرة)
- التكرار: كل ٣ ساعات
- رصيد الآلي: /workspace/octa-audit/state.json
- سجل الأخطاء: /workspace/octa-audit/LEDGER.md (٩١ بند · صفر open)
- أدوات الفحص: /workspace/octa-audit/tools/ (probe.py · api-matrix.py · report.py)
- نسخة في الريبو: audit/ (عشان تتفقدش مع تصفير الساندوكس)
- استرجاع بعد التصفير: bash audit/restore.sh

## آخر جولة
- جولة ٣٣ (١٨ ديسمبر ٢٠٢٦ — ٢٢:٠٠ القاهرة): إصلاح طلبات محمية بلا جلسة (F-091).
  الاكتشاف: زائر بلا جلسة كان بيولّد طلبات محمية للأبد (~١٫٧ طلب/ثانية) بسبب إعادة محاولة لا نهائية في fetchAiAnalysis وإعادة بناء كل ٧ ثواني في armMarket ومراقب الـ٨ ثواني وكارت الذهب.
  الإصلاح: مساعد octaHasSession() واحد في octa-auth.js يتقفل بيه كل نداء على مسار محمي من غير جلسة · سقف محاولة واحدة في fetchAiAnalysis · سقف ٨ محاولات في armMarket · إعادة تهيئة المحرك والذهب بعد octa:authed · حارس جديد (٧ اختبارات).
  القياس: طلبات API للزائر في ٤١ ثانية ٧٥ ⇒ ٢٢ (١٠٩٫٥ ⇒ ٣٢٫١ في الدقيقة) · /api/analyze ٢٦ ⇒ ٠ · أخطاء console ٧٢ ⇒ ١٩.
  الفحص الثابت: npm test ٣٦٠/٣٦٠ · node --check ٥٣ ملف · build ١٤٤ ملف · مصفوفة الـAPI PROBLEMS [].
  النشر: commit 9d69824 (الكود) + ee26979 (مزامنة الختم) ⇒ المعاينة v=202612182035 · الإنتاج v=202612182037.
  F-088 و F-089 لسه blocked على المضيف.
## أوامر الفحص الحي (بعد إصلاح F-087)
- `python3 /workspace/octa-audit/tools/probe.py https://octashares.com prod` (سريع)
- `python3 /workspace/octa-audit/tools/probe.py https://octashares.com prodslow slow` (٣G)
- `python3 /workspace/octa-audit/tools/probe.py https://octa-preview.ahmed3zz2020.workers.dev preview`
- الوضع دلوقتي اختياري (nargs="?") وبيتستنتج من الـlabel · لو ظهر exit 2 ⇒ الأداة قديمة، استرجع بـ bash audit/restore.sh

## الإنتاج والمعاينة
- الإنتاج: https://octashares.com
- المعاينة: https://octa-preview.ahmed3zz2020.workers.dev
- جذر الإنتاج للزائر المجهول = market.html (مش index.html) ⇒ للمقارنة الصحيحة استخدم /tools

## ترتيب النشر (إجباري)
1. عدّل على main في /workspace/octa
2. npm run build (قبل الـcommit)
3. npm test + node --check assets/js/*.js + grep -c '<script' index.html
4. bash tools/deploy.sh preview
5. فحص المعاينة حيّا (probe + version.json)
6. PUBLISH_PROD='ارفع على الدومين' bash tools/deploy.sh prod
7. bash check-sync.sh + probe على الإنتاج

## ممنوعات
أوزان المحرك · العتبات · أرقام الإنتاج · بيانات سوق · نصوص قانونية · مسارات /api/admin/* ·
users.json · الأسرار · أي مشروع تاني (EZZ · WASL · gold-signal-bot · office) ·
الـpush على octa-prices · commit efaa692 (إصلاح الصفحة الفاضية على الموبايل — اتصلح ونزل، ما يرجعش)
