# حالة مراجعة OCTA

- الوكيل: OCTA-Doc-Doctor
- النافذة: ١٤ ← ١٨ ديسمبر ٢٠٢٦ (توقيت القاهرة)
- التكرار: كل ٣ ساعات
- رصيد الآلي: /workspace/octa-audit/state.json
- سجل الأخطاء: /workspace/octa-audit/LEDGER.md (٩٠ بند · صفر open)
- أدوات الفحص: /workspace/octa-audit/tools/ (probe.py · api-matrix.py · report.py)
- نسخة في الريبو: audit/ (عشان تتفقدش مع تصفير الساندوكس)
- استرجاع بعد التصفير: bash audit/restore.sh

## آخر جولة
- جولة ٣٢ (١٨ ديسمبر ٢٠٢٦ — ١٩:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس.
  الفحص الحي على الأربعة (prod سريع · prod ٣G · preview · prod موبايل) نضيف · المشاية التفاعلية على الإنتاج والمعاينة نضيف.
  الفحص الثابت: npm test ٣٥٣/٣٥٣ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · build ١٤٣ ملف · مصفوفة الـAPI PROBLEMS [] · check-sync: GitHub = الإنتاج (v=202612181658).
  مفيش تغيير في الكود ⇒ مفيش نشر · البند F-090 (المعاينة متأخرة ختم كاش عن الإنتاج) verified · F-088 و F-089 لسه blocked على المضيف.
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
