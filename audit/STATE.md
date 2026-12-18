# حالة مراجعة OCTA

- الوكيل: OCTA-Doc-Doctor
- النافذة: ١٤ ← ١٨ ديسمبر ٢٠٢٦ (توقيت القاهرة)
- التكرار: كل ٣ ساعات
- رصيد الآلي: /workspace/octa-audit/state.json
- سجل الأخطاء: /workspace/octa-audit/LEDGER.md (٩١ بند · صفر open · آخر تحديث جولة ٣٤)
- أدوات الفحص: /workspace/octa-audit/tools/ (probe.py · api-matrix.py · report.py)
- نسخة في الريبو: audit/ (عشان تتفقدش مع تصفير الساندوكس)
- استرجاع بعد التصفير: bash audit/restore.sh

## آخر جولة
- جولة ٣٤ (١٩ ديسمبر ٢٠٢٦ — ٠١:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس (النافذة مقفولة).
  الساندوكس اتصفّر ⇒ بوتستراب كامل (نسخ الريبوين بهوية git + استرجاع السجل بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة.
  الفحص الحي: prod سريع ٢٠٠ (FCP ٦٤٤ms · ١٫٦٨ ث · ٢٦ طلب) · prod على ٣G ٢٠٠ (FCP ١٦١٢ms · ٧٫٠٥ ث · ٢٦ طلب) · preview ٢٠٠ (FCP ٥٤٨ms · ١٫٣٩ ث · ٢٤ طلب) · prod موبايل ٢٠٠ (FCP ٤٢٠ms · ١٫٢٥ ث · ٢٦ طلب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  قياس الطلبات لزائر بلا جلسة: prod ٣٢٫٣ طلب/دقيقة · preview ٣٢٫٢ · /api/analyze صفر ⇒ نفس أرقام ما بعد F-091 (مفيش رجوع).
  الفحص الثابت: npm test ٣٦٠/٣٦٠ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · build ١٤٤ ملف · مصفوفة الـAPI PROBLEMS [] · check-sync: GitHub = الإنتاج (v=202612182037).
  القرار: مفيش إصلاح ولا نشر (مفيش تغيير في الكود) · F-088 و F-089 لسه blocked على المضيف (مفيش أداة cron ولا ملف agent-registry.json).
  الحالة النهائية: ٣٤ جولة · ٩١ بند · open صفر · الإنتاج v=202612182037 · المعاينة v=202612182035.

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
