# حالة مراجعة OCTA

- الوكيل: OCTA-Doc-Doctor
- النافذة: ١٤ ← ١٨ ديسمبر ٢٠٢٦ (توقيت القاهرة)
- التكرار: كل ٣ ساعات
- رصيد الآلي: /workspace/octa-audit/state.json
- سجل الأخطاء: /workspace/octa-audit/LEDGER.md (٩٤ بند · صفر open · آخر تحديث جولة ٤٢)
- أدوات الفحص: /workspace/octa-audit/tools/ (probe.py · api-matrix.py · report.py)
- نسخة في الريبو: audit/ (عشان تتفقدش مع تصفير الساندوكس)
- استرجاع بعد التصفير: bash audit/restore.sh

## آخر جولة

- جولة ٤٢ (٢٠ ديسمبر ٢٠٢٦ — 01:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس.
  بوتستراب كامل (نسخ الريبو بهوية git + استرجاع السجل والأدوات بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = 026139e · السجل رجع ٩٤ بند · open صفر.
  الفحص الحي: prod سريع ٢٠٠ (FCP ٦٩٢ms · تحميل ١٫٦٣ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب) · prod على ٣G ٢٠٠ (FCP ١٦٤٤ms · تحميل ٧٫٠٧ ث · ٢٦ طلب · ١٤٩٫٤ ك.ب) · preview ٢٠٠ (FCP ٤٨٤ms · تحميل ١٫٢٨ ث · ٢٤ طلب · ١٤٦٫٦ ك.ب) · prod موبايل ٣٩٠ ٢٠٠ (FCP ٦٩٢ms · تحميل ١٫٤٥ ث · ٢٦ طلب · ١٤٧٫١ ك.ب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  app-walk على الإنتاج والمعاينة: صفر خطأ · measure-poll: prod ٢٢ طلب API (٣٢٫١/دقيقة) · preview ٢٢ طلب API (٣٢٫٣/دقيقة) · ١٩ خطأ console (٤٠١ المتوقّع) ⇒ نفس أرقام F-091 ⇒ مفيش رجوع.
  الفحص الثابت: npm test ٣٦٥/٣٦٥ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · grep -c '<script' index.html = ٦٠ · build ١٤٥ ملف (٧٫٥٥ م.ب) وحارس النشر نظيف · الفرق ختم الكاش بس (١٠٢ سطر) واترجع ⇒ مفيش تغيير في الكود · مصفوفة الـAPI PROBLEMS [] على الإنتاج والمعاينة · check-sync: GitHub = الإنتاج (٦٨ أصل · بصمة v=202612190542 مطابقة).
  فحص إضافي: سطور robots الحية ⇒ / و /market.html و /markets و /stocks = index, follow · /tools = noindex, follow · /gate.html = noindex, nofollow (ثبات F-094) · sitemap.xml ٢٠٠ · robots.txt ٢٠٠ · /api/health ٢٠٠ · version.json على الإنتاج والمعاينة v=202612190542.
  القرار: مفيش إصلاح في كود الموقع ولا نشر · F-088 لسه blocked على المضيف (مفيش أداة cron_delete في البيئة — قياس متجدد في جولة ٤٢: tool_search صفر نتيجة حتى للـregex catch-all · ١٧ أداة connector مفيش إدارة مهام · مفيش port ولا ملف cron).
  الحالة: ٤٢ جولة · ٩٤ بند (٧٩ fixed · ٥ verified · ٧ skipped · ٣ blocked) · open صفر · الإنتاج v=202612190542 · المعاينة v=202612190542 · التقرير النهائي audit/reports/FINAL-2026-12-18.md.

- جولة ٤١ (١٩ ديسمبر ٢٠٢٦ — 22:05 القاهرة): تحقق نهائي بعد تصفير الساندوكس.
  بوتستراب كامل (نسخ الريبوين بهوية git + استرجاع السجل والأدوات بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = 7bb3fce · السجل رجع ٩٤ بند · open صفر.
  الفحص الحي: prod سريع ٢٠٠ (FCP ١٠٢٠ms · تحميل ٢٫٤٣ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب) · prod على ٣G ٢٠٠ (FCP ١٥٩٦ms · تحميل ٧٫٠١ ث · ٢٦ طلب · ١٤٩٫٤ ك.ب) · preview ٢٠٠ (FCP ٤٤٤ms · تحميل ١٫١٥ ث · ٢٤ طلب · ١٤٦٫٧ ك.ب) · prod موبايل ٣٩٠ ٢٠٠ (FCP ٥٦٤ms · تحميل ١٫٣٨ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  app-walk على الإنتاج والمعاينة: صفر خطأ · measure-poll: prod ٢٢ طلب API · preview ٢٢ طلب API · ١٩ خطأ console (٤٠١ المتوقّع) ⇒ نفس أرقام F-091 ⇒ مفيش رجوع.
  الفحص الثابت: npm test ٣٦٥/٣٦٥ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · build ١٤٥ ملف (٧٫٥٥ م.ب) وحارس النشر نظيف · الفرق ختم الكاش بس واترجع ⇒ مفيش تغيير في الكود · مصفوفة الـAPI PROBLEMS [] على الإنتاج والمعاينة · check-sync: GitHub = الإنتاج (٦٨ أصل · بصمة v=202612190542 مطابقة).
  فحص إضافي: سطور robots الحية ⇒ / و /market.html و /markets و /stocks = index, follow · /tools = noindex, follow · /gate.html = noindex, nofollow (ثبات F-094) · sitemap.xml ٢٠٠ · robots.txt ٢٠٠ · /api/health ٢٠٠ · صفر محرف صيني حقيقي.
  القرار: مفيش إصلاح في كود الموقع ولا نشر · F-088 لسه blocked على المضيف (مفيش أداة cron_delete في البيئة — قياس متجدد: tool_search صفر حتى للـregex catch-all · ١٧ أداة connector مفيش إدارة مهام · مفيش CLI ولا ملف cron).
  الحالة: ٤١ جولة · ٩٤ بند (٧٩ fixed · ٥ verified · ٧ skipped · ٣ blocked) · open صفر · الإنتاج v=202612190542 · المعاينة v=202612190542.

- جولة ٤٠ (١٩ ديسمبر ٢٠٢٦ — ١٩:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس.
  بوتستراب كامل (نسخ الريبوين بهوية git + استرجاع السجل والأدوات بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = 261a95e · السجل رجع ٩٤ بند · open صفر.
  الفحص الحي: prod سريع ٢٠٠ (FCP ٣٩٢ms · تحميل ١٫١٣ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب) · prod على ٣G ٢٠٠ (FCP ١٦٢٤ms · تحميل ٧٫٠١ ث · ٢٦ طلب · ١٤٩٫٤ ك.ب) · preview ٢٠٠ (FCP ٥٢٨ms · تحميل ١٫٣٦ ث · ٢٤ طلب · ١٤٦٫٧ ك.ب) · prod موبايل ٣٩٠ ٢٠٠ (FCP ٣٤٤ms · تحميل ١٫٠٧ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  app-walk على الإنتاج والمعاينة: صفر خطأ · measure-poll: prod ٢٢ طلب API (٣٢٫٣/دقيقة) · preview ٢٢ (٣٢٫٣/دقيقة) · ١٩ خطأ console (٤٠١ المتوقّع) ⇒ نفس أرقام F-091 ⇒ مفيش رجوع.
  الفحص الثابت: npm test ٣٦٥/٣٦٥ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · build ١٤٥ ملف (٧٫٥٥ م.ب) وحارس النشر نظيف · الفرق ختم الكاش بس واترجع ⇒ مفيش تغيير في الكود · مصفوفة الـAPI PROBLEMS [] على الإنتاج والمعاينة · check-sync: GitHub = الإنتاج (٦٨ أصل · بصمة v=202612190542 مطابقة).
  فحص إضافي: سطور robots الحية ⇒ / و /market.html و /markets و /stocks = index, follow · /tools = noindex, follow · /gate.html = noindex, nofollow (ثبات F-094) · sitemap.xml ٢٠٠ · /api/health ٢٠٠ · مسح CJK صفر في الملفات النصية.
  القرار: مفيش إصلاح في كود الموقع ولا نشر · F-088 لسه blocked على المضيف (مفيش أداة cron_delete في البيئة — قياس نهائي بالاستعلام بالكلمات المفتاحية: cron و schedule و job و timer ⇒ مصفوفة فاضية).
  الحالة: ٤٠ جولة · ٩٤ بند (٧٩ fixed · ٥ verified · ٧ skipped · ٣ blocked) · open صفر · الإنتاج v=202612190542 · المعاينة v=202612190542.

- جولة ٣٩ (١٩ ديسمبر ٢٠٢٦ — ١٦:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس + إغلاق F-089 (سجل الوكلاء على المضيف).
  بوتستراب كامل (نسخ الريبوين بهوية git + استرجاع السجل والأدوات بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = 0a943a2 · السجل رجع ٩٤ بند · open صفر.
  الفحص الحي: prod سريع ٢٠٠ (FCP ٣٦٠ms · تحميل ١٫١٣ ث · ٢٦ طلب · ١٤٧٫٠ ك.ب) · prod على ٣G ٢٠٠ (FCP ١٥٨٨ms · تحميل ٦٫٩٧ ث · ٢٦ طلب · ١٤٩٫٣ ك.ب) · preview ٢٠٠ (FCP ٤٠٤ms · تحميل ١٫١٢ ث · ٢٤ طلب · ١٤٦٫٦ ك.ب) · prod موبايل ٣٩٠ ٢٠٠ (FCP ٣٣٢ms · تحميل ١٫٠١ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  app-walk على الإنتاج والمعاينة: صفر خطأ في الاتنين · measure-poll: prod ٢٢ طلب API (٣٢٫٤/دقيقة) · preview ٢٢ (٣٢٫٤/دقيقة) · ١٩ خطأ console (٤٠١ المتوقّع) ⇒ نفس أرقام F-091 ⇒ مفيش رجوع.
  الفحص الثابت: npm test ٣٦٥/٣٦٥ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · build ١٤٥ ملف (٧٫٥٥ م.ب) وحارس النشر نظيف · الفرق ختم الكاش بس واترجع ⇒ مفيش تغيير في الكود · مصفوفة الـAPI PROBLEMS [] على الإنتاج والمعاينة · check-sync: GitHub = الإنتاج (٦٨ أصل · بصمة v=202612190542 مطابقة).
  فحص إضافي: سطور robots الحية ⇒ / و /market.html و /markets و /stocks = index, follow · /tools = noindex, follow · /gate.html = noindex, nofollow (ثبات F-094) · sitemap.xml ٢٠٠ · /api/health ٢٠٠.
  القرار: مفيش إصلاح في كود الموقع ولا نشر · F-089 اتقفل (ملف سجل الوكلاء اتحدّث على المضيف) · F-088 لسه blocked على المضيف (مفيش أداة cron_delete في البيئة).
  الحالة: ٣٩ جولة · ٩٤ بند (٧٩ fixed · ٥ verified · ٧ skipped · ٣ blocked) · open صفر · الإنتاج v=202612190542 · المعاينة v=202612190542.

- جولة ٣٨ (١٩ ديسمبر ٢٠٢٦ — ١٣:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس (النافذة مقفولة).
  بوتستراب كامل (نسخ الريبوين بهوية git + استرجاع السجل والأدوات بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = dab090d · السجل رجع ٩٤ بند · open صفر.
  الفحص الحي: prod سريع ٢٠٠ (FCP ٣٥٢ms · تحميل ١٫١٥ ث · ٢٦ طلب · ١٤٧٫٠ ك.ب) · prod على ٣G ٢٠٠ (FCP ١٦٦٠ms · تحميل ٧٫٠٧ ث · ٢٦ طلب · ١٤٩٫٣ ك.ب) · preview ٢٠٠ (FCP ٥٢٨ms · تحميل ١٫٢٨ ث · ٢٤ طلب · ١٤٦٫٦ ك.ب) · prod موبايل ٣٩٠ ٢٠٠ (FCP ٥٥٢ms · تحميل ١٫٨٢ ث · ٢٦ طلب · ١٤٧٫٢ ك.ب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  app-walk على الإنتاج والمعاينة: صفر خطأ في الاتنين (٤٠ صف · ٢٩٨ سهم · ٨٩ صاعد · ١٤٢ هابط · بحث ٣ صفوف · فلتر ١٩ · عرض المزيد ٤٠←٨٠) · measure-poll: prod ٢٢ طلب API (٣٢٫٢/دقيقة) · preview ٢٢ (٣٢٫٣/دقيقة) · ١٩ خطأ console (٤٠١ المتوقّع) ⇒ نفس أرقام F-091 ⇒ مفيش رجوع.
  الفحص الثابت: npm test ٣٦٥/٣٦٥ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · build ١٤٥ ملف (٧٫٥٥ م.ب) وحارس النشر نظيف · مصفوفة الـAPI PROBLEMS [] على الإنتاج والمعاينة · check-sync: GitHub = الإنتاج (٦٨ أصل · بصمة v=202612190542 مطابقة).
  فحص إضافي: سطور robots الحية ⇒ / و /market.html = index, follow · /tools = noindex, follow · /gate.html = noindex, nofollow (ثبات F-094) · sitemap.xml ٢٠٠ · /api/health ٢٠٠.
  القرار: مفيش إصلاح في كود الموقع ولا نشر (مفيش تغيير في الكود — الـbuild غيّر ختم الكاش بس ورجعناه) · F-088 و F-089 لسه blocked على المضيف (قياس متجدد: فهرس الأدوات صفر حتى للـregex catch-all · ١٧ أداة connector مفيش إدارة مهام · مفيش أمر cron في CLI · agent-registry.json مش موجود على أي مسار).
  الحالة: ٣٨ جولة · ٩٤ بند (٧٨ fixed · ٥ verified · ٧ skipped · ٤ blocked) · open صفر · الإنتاج v=202612190542 · المعاينة v=202612190542.

- جولة ٣٧ (١٩ ديسمبر ٢٠٢٦ — ١٠:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس (النافذة مقفولة).
  بوتستراب كامل (نسخ الريبوين بهوية git + استرجاع السجل والأدوات بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = 1585428 · السجل رجع ٩٤ بند · open صفر.
  الفحص الحي: prod سريع ٢٠٠ (FCP ٣٣٢ms · تحميل ١٫٠٨ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب) · prod على ٣G ٢٠٠ (FCP ١٦٢٨ms · تحميل ٧٫٠٤ ث · ٢٦ طلب · ١٤٩٫٤ ك.ب) · preview ٢٠٠ (FCP ٤٦٨ms · تحميل ١٫١٥ ث · ٢٤ طلب · ١٤٦٫٧ ك.ب) · prod موبايل ٣٩٠ ٢٠٠ (FCP ٣٨٨ms · تحميل ١٫١٣ ث · ٢٦ طلب · ١٤٧٫٠ ك.ب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  app-walk على الإنتاج والمعاينة: صفر خطأ · measure-poll: prod ٢٢ طلب API (٣٢٫٣/دقيقة) · preview ٢٢ (٣٢٫٣/دقيقة) · /api/analyze صفر · ١٩ خطأ console ⇒ نفس أرقام F-091 ⇒ مفيش رجوع.
  الفحص الثابت: npm test ٣٦٥/٣٦٥ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · حارس الفهرسة ٥/٥ · build ١٤٥ ملف · مصفوفة الـAPI PROBLEMS [] على الإنتاج والمعاينة · check-sync: GitHub = الإنتاج (٦٨ أصل · بصمة v=202612190542 مطابقة).
  فحص إضافي: سطور robots الحية على الإنتاج ⇒ / و /markets و /stocks و /market.html = index, follow · /tools = noindex, follow · /gate.html = noindex, nofollow (ثبات F-094) · sitemap.xml مدخلين ٢٠٠ · robots.txt متطابق بين الريبو والإنتاج.
  القرار: مفيش إصلاح في كود الموقع ولا نشر (مفيش تغيير في الكود — الـbuild غيّر ختم الكاش بس ورجعناه تاني) · F-088 و F-089 لسه blocked على المضيف (مفيش أداة cron ولا ملف agent-registry.json في البيئة).
  الحالة: ٣٧ جولة · ٩٤ بند (٧٨ fixed · ٥ verified · ٧ skipped · ٤ blocked) · open صفر · الإنتاج v=202612190542 · المعاينة v=202612190542.

- جولة ٣٦ (١٩ ديسمبر ٢٠٢٦ — ٠٥:٤٥ القاهرة): إصلاح الفهرسة (F-094) + نشر على المعاينة والإنتاج.
  git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = c3911f1 · السجل ٩٣ بند · open صفر.
  الفحص الحي قبل الإصلاح: prod سريع ٢٠٠ (FCP ١١٨٨ms · ٢٫٢٦ ث · ٢٦ طلب) · prod على ٣G ٢٠٠ (FCP ١٦٦٤ms · ٧٫٠٨ ث · ٢٦ طلب) · preview ٢٠٠ (FCP ٦٥٦ms · ١٫٣٧ ث · ٢٤ طلب) · prod موبايل ٢٠٠ (FCP ٥٢٤ms · ١٫٣١ ث · ٢٦ طلب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  الفحص الثابت قبل الإصلاح: npm test ٣٦٠/٣٦٠ · node --check ٥٣ ملف · build ١٤٤ ملف · مصفوفة الـAPI PROBLEMS [] على الإنتاج والمعاينة · check-sync: GitHub = الإنتاج (٦٨ أصل).
  البند الجديد: F-094 — الصفحة العامة (فلتر السوق) كانت محجوبة عن الفهرسة بسطر noindex, nofollow اتزرق في commit 81c9210 (١٤ نوفمبر) بالنسخ من index.html، ورسالة الـcommit ما فيهاوش ذكر للفهرسة. القرار في commit 1941b25 (٩ نوفمبر) كان إن الصفحة العامة بتتفهرس والتطبيق (index.html) هو اللي محمي، وrobots.txt و sitemap.xml متسقين معاه.
  الإصلاح (commit e18b767): market.html بقى index, follow + حارس جديد assets/tests/seo-robots-guard.test.js (٥ اختبارات) · npm test ٣٦٥/٣٦٥ · node --check ٥٣ ملف + الحارس · build ١٤٥ ملف (٧٫٥٥ م.ب) وحارس النشر نظيف.
  النشر: المعاينة أولاً (ختم v=202612190542 · فحص ٢٠٠ · ٢٤ طلب · FCP ٣٦٠ms · بصمة مطابقة) ⇒ بعدين الإنتاج (ختم v=202612190542 · / ٢٠٠ · /api/health ٢٠٠ · /api/rank ٤٠١ · بصمة مطابقة).
  الفحص الحي بعد النشر: prod سريع ٢٠٠ (FCP ٣٧٦ms · ١٫١٥ ث · ٢٦ طلب) · prod على ٣G ٢٠٠ (FCP ١٦٤٨ms · ٧٫٠٧ ث · ٢٦ طلب) · preview ٢٠٠ (FCP ٣٦٠ms · ١٫١٤ ث · ٢٤ طلب) · prod موبايل ٢٠٠ (FCP ٣٦٤ms · ١٫٠٤ ث · ٢٦ طلب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل · app-walk على الإنتاج والمعاينة: صفر خطأ · measure-poll: ٣٢٫٤/دقيقة و/analyze صفر ⇒ مفيش رجوع.
  مصفوفة الـAPI بعد النشر: PROBLEMS [] على الإنتاج والمعاينة · F-088 و F-089 لسه blocked على المضيف (مفيش أداة cron في البيئة ولا ملف agent-registry.json).
  الحالة: ٣٦ جولة · ٩٤ بند (٧٨ fixed · ٥ verified · ٧ skipped · ٤ blocked) · open صفر · الإنتاج v=202612190542 · المعاينة v=202612190542.

- جولة ٣٥ (١٩ ديسمبر ٢٠٢٦ — ٠٤:٠٠ القاهرة): تحقق نهائي بعد تصفير الساندوكس + تصحيح عدّاد التقرير النهائي.
  بوتستراب كامل (نسخ الريبو + استرجاع السجل بـ audit/restore.sh) · git pull ⇒ Already up to date · git status فاضي ⇒ مفيش جولة تانية شغالة · HEAD = bb9ed21 · السجل رجع ٩٢ بند · open صفر.
  الفحص الحي: prod سريع ٢٠٠ (FCP ٥٤٠ms · ١٫٣٢ ث · ٢٦ طلب) · prod على ٣G ٢٠٠ (FCP ١٧٠٠ms · ٧٫١٧ ث · ٢٦ طلب) · preview ٢٠٠ (FCP ٣٩٢ms · ١٫٠٧ ث · ٢٤ طلب) · prod موبايل ٢٠٠ (FCP ٥٧٢ms · ١٫٤١ ث · ٢٦ طلب) — الأربعة بصفر خطأ console وصفر pageerror وصفر ٤٠٠+ وصفر طلب فاشل.
  المشاية التفاعلية على الإنتاج والمعاينة: صفر خطأ · قياس الطلبات لزائر بلا جلسة: prod ٣١٫٦ طلب/دقيقة · preview ٣١٫٤ · /api/analyze صفر ⇒ نفس أرقام ما بعد F-091 (مفيش رجوع).
  الفحص الثابت: npm test ٣٦٠/٣٦٠ · node --check ٥٣ ملف · حارس المحارف ٢/٢ · build ١٤٤ ملف · مصفوفة الـAPI PROBLEMS [] · check-sync: GitHub = الإنتاج (v=202612182037).
  القرار: مفيش إصلاح في كود الموقع ولا نشر · البند F-093 اتصلح (عدّاد التقرير النهائي وSTATE.md كان قديم) · F-088 و F-089 لسه blocked على المضيف (مفيش أداة cron ولا ملف agent-registry.json في البيئة).
  الحالة: ٣٥ جولة · ٩٣ بند · open صفر · الإنتاج v=202612182037 · المعاينة v=202612182035.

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
