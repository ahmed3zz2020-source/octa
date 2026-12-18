# سجل أخطاء OCTA — ملف الأخطاء هو مصدر الحقيقة

آخر تحديث: جولة ٣٢ (١٨ ديسمبر ٢٠٢٦) · مرجع النسخة: fc5968f (سجل وتقرير جولة ٣٢ — تحقق نهائي · مفيش تغيير في الكود)
البنية: البند | الحالة | الوصف | الدليل | الـcommit

الحالات: fixed = اتصلح في commit · verified = اتراجع على النسخة الحيّة · skipped = خارج النطاق أو مفيش وصف · blocked = القرار في الباك octa-prices

## ملخص
- إجمالي البنود: ٩٠
- open: ٠
- fixed: ٧٤
- verified: ٥
- skipped: ٧
- blocked: ٤

تصحيح جولة ٢٧: يوميات الجولات ٢٣ و ٢٥ كانت بتعدّي F-009 و F-015..F-018 و
F-034..F-036 على إنها skipped، لكن git بيبيّن commit لكل واحد فيهم
(f132865 · feaac5d · 830b084 · c17a722) ⇒ اتصنّفت fixed هنا.
كل بنود fixed اتراجع على النسخة الحيّة في جولات ١٩..٢٧ (صفر أخطاء console).

## ١٤ ديسمبر ٢٠٢٦
- F-001 | fixed | فقاعة الشبكة (#octa-nethint) كانت بتغطي الشعار والبحث | assets/octa.css:7450 | f132865
- F-002 | fixed | مهلة fetchRetry ثابتة ٩ ث كانت بتقطع الطلبات التقيلة على ٣G | assets/js/octa-app.js:1044 | f132865
- F-003 | fixed | كارت السوق كان فاضي أبيض وقت التحميل (مفيش skeleton) | assets/js/octa-pages.js | f132865
- F-004 | fixed | الهيدر مكنش عايز safe-area ولا scroll-padding-top | assets/octa.css | f132865
- F-005 | fixed | check-sync.sh كان بيقارن market.html بدل index.html (فرق كاذب) | check-sync.sh:57 | f132865
- F-006 | fixed | check-sync.sh مكنش بيقارن ختم النسخة (BUILD) | check-sync.sh:120 | f132865
- F-007 | fixed | هيدر CSP report-only كان متجاهَل + خطأ console | assets/js/octa-csp.js:12 | f132865
- F-008 | fixed | #octa-nethint كان معرّف في css-gold.css مش octa.css | assets/css-gold.css:26 | f132865
- F-009 | fixed | مراقبة الكارت مكنتش ترجع تصاعدي ⇒ تكرار /api/rank (٨٠٠ ك.ب) | assets/js/octa-app.js | f132865
- F-010 | fixed | assetsFresh كانت تشيل الـquery من المسار ⇒ كاش الـedge سنة وبيقدّم نسخة قديمة | worker.js:assetsFresh | f132865
- F-011 | fixed | ١٧ سكربت فحص pointed على chromium-1243 (مش موجود) ⇒ كل أداة كانت تقع | tools/chrome_path.py | 027f409
- F-012 | fixed | /favicon.ico كان 404 على الإنتاج والمعاينة | worker.js (favicon route) | 027f409
- F-013 | fixed | check-sync.sh كان بيبلّغ «فرق وهمي» على assets/js/octa-sw.js كل جولة | check-sync.sh:96 | 027f409

## ١٥ ديسمبر ٢٠٢٦
- F-014 | skipped | مفيش أي وصف له في تاريخ git ولا في اليوميات ⇒ متسجّل بلا تخمين | — | —
- F-015 | fixed | عدّاد الصفحة العامة كان بيقول «مفيش بيانات» مع فلتر نشط (يفتكر إن السوق فاضي) | assets/js/octa-public-market.js:174 | feaac5d
- F-016 | fixed | بيئة الاختبار في test-data-routing.js ناقصة location و window.OCTA_DIRECT ⇒ ١٥ اختبار فاشل | tools/test-data-routing.js:1 | 830b084
- F-017 | fixed | test-index-ui.js و test-usd-ui.js بيعملوا سلسلة أخطاء مضللة ورا البوابة | tools/test-index-ui.js | 830b084
- F-018 | fixed | محارف تالفة (U+FFFD) في تعليقات ٤ ملفات | assets/js/*.js (تعليقات) | 830b084
- F-019 | fixed | package.json مربوط على wrangler 3.114.14 ⇒ 503 مع أي npm install | package.json:devDependencies | 6170488
- F-020 | fixed | ٨ CSS classes مستخدمة في HTML/JS من غير أي قاعدة CSS | assets/octa.css | 6170488
- F-021 | fixed | #intelPage كلاسه intel-page مش .page ⇒ من غير padding ولا max-width | index.html (intelPage) | 6170488
- F-022 | fixed | أسطر فيها U+FFFD في SESSION-NOTES.md و docs/SECURITY-AUDIT.md | SESSION-NOTES.md | 6170488
- F-023 | fixed | أزرار الصفحة العامة على الموبايل أقل من ٤٤ بكسل | assets/css-public-market.css | 6170488
- F-024 | fixed | لوحة «فرص مبكرة» بتستخدم كلاس opp-grid والقاعدة اسمها تاني | assets/css-opps.css | 924fd40
- F-025 | fixed | حالة تحميل الفلتر (sc-empty) من غير أي قاعدة CSS ⇒ «بنحمّل» للأبد | assets/css-screener.css | 924fd40
- F-026 | fixed | شرائح التصفية في الصفحة العامة (pm-chip) ٤١ بكسل ⇒ تحت ٤٤ | assets/css-public-market.css | 924fd40
- F-027 | fixed | تمرير أفقي ٤ بكسل في صفحة الشارت (ترويسة ocm-head) | assets/chart.html | 924fd40
- F-028 | fixed | أزرار شريط التطبيق (arm-btn · tool-btn · tb-btn) ٢٤-٣٢ بكسل على الموبايل | assets/octa.css | 61e6386
- F-029 | skipped | ٢٦ محرف تالف (U+FFFD) في أسماء القطاعات بـ data_full.json ⇒ بيانات سوق، ممنوع | octa-prices/data_full.json | —
- F-030 | skipped | U+FFFD في private-docs/SECURITY-PLAN.md:91 ⇒ مفيش نسخة نظيفة في تاريخ git | private-docs/SECURITY-PLAN.md:91 | —
- F-031 | fixed | شعار الصفحة العامة (pm-brand) ٣٥ بكسل ⇒ اتقفل بـ min-height: 44px | assets/css-public-market.css | 61e6386
- F-032 | fixed | عناصر تحكم تانية في التطبيق والبوابة تحت ٤٤ بكسل على الموبايل | assets/octa.css | 61e6386
- F-033 | fixed | ٣ كلاسات ميتة من غير قاعدة CSS (dev-hidden · ctx-us · gt-go-login) | assets/octa.css | e8b291e
- F-034 | fixed | حقول فلترة الصفحة العامة (pmQ/pmSect/pmSort) ٤١-٤٢ بكسل ⇒ ٤٤ | assets/css-public-market.css | c17a722
- F-035 | fixed | حقول الإدخال في التطبيق (٣٧ عنصر) ٣٦-٤٢ بكسل ⇒ ٤٤ | assets/octa.css | c17a722
- F-036 | fixed | slider النطاق smMin ١٦ بكسل ⇒ ٤٤ مع مسار رفيع ومقبض ٢٤ | assets/octa.css | c17a722
- F-037 | fixed | الإشارة بتنفصل عن رقمها ٣٠-٣٨ بكسل في RTL (bidi) | assets/octa.css:direction:ltr | d4f324e
- F-038 | fixed | أرقام المحرك والمدى وتاريخ الرادار و«ثقة 85%» بتتقلب في RTL | assets/octa.css | b063bdc
- F-039 | fixed | ٦١ عنصر لمس أقل من ٤٤ بكسل في ١٩ صفحة | assets/octa.css | d4f324e
- F-040 | fixed | كود الـticker الميت بيندفع /api/tvquote ٤ مرات لكل فتح + ٤ أخطاء console | assets/js/octa-app.js (initHomeTicker) | d4f324e
- F-041 | blocked | ٥٠٢ على ١٦ مسار لما التطبيق يفتح (burst ٢٠ طلب تقيل) ⇒ القرار في الباك octa-prices وممنوع الـpush | worker.js (proxy) | —
- F-042 | verified | مربعات الاختيار 13×13 جوّه label أكبر من ٤٤ ⇒ المقاس الفعلي للّمس هو الـlabel | assets/octa.css | d4f324e
- F-043 | verified | ترتيب الأرقام المختلفة جوّه جملة عربية (سلوك RTL طبيعي) | assets/octa.css | d4f324e
- F-044 | fixed | ١٣ هدف لمس تحت ٤٤ بكسل (قاعدة AGENTS.md) | assets/octa.css | b2c731b

## ١٦ ديسمبر ٢٠٢٦
- F-045 | blocked | /api/auth/me بيرجع 401 ⇒ المسار expects جلسة تسجيل دخول مش توكن إدارة | worker.js (session gate) | —
- F-046 | fixed | صفحة الشارت المستقلة (assets/chart.html): ٥ عناصر تحت ٤٤ بكسل | assets/chart.html | fb1e5e1
- F-047 | fixed | لوجو الهيدر (octa-logo) قابل للدوس وكان ٣٠ بكسل ارتفاعا | assets/octa.css | fb1e5e1
- F-048 | verified | كارت السوق فوق فلتر المحفظة: ذراع المحفظة فضل مكانه ١٦ ثانية بعد الفتح | assets/js/octa-app.js | 49809c5
- F-049 | fixed | ٧ عناصر تحت ٤٤ بكسل في ٧ صفحات (شرائح المحرك · السلة · زرارا الاختيار · شرائح البحث · قائمة القطاعات · عنوان التوزيعات · رابط المصدر · حقل بحث التوزيعات) | assets/octa.css:7994 | b2c731b
- F-050 | fixed | السيرفر المحلي (tools/devserver.py) مش بيبعت جسم الـPOST ⇒ ٤٠٥ و٥٠١ كاذبة | tools/devserver.py | 61e6386
- F-051 | fixed | /api/gold/history (١.٦٤ م.ب) كان بيتطلب ٣ مرات ⇒ قفل الـin-flight (٤٧ ⇒ ١٤ طلب · ١٠.٨ ⇒ ٧.٤ م.ب) | assets/js/octa-gold-egy.js | f7636f9
- F-052 | fixed | تبويب «الادخار» كان بيعيد تحميل ٤ مسارات كل فتح ⇒ كاش ٥ دقايق + قفل طلب جاري | assets/js/octa-gold-savings.js | f7636f9
- F-053 | fixed | بوابة الـWorker كانت بتتحقق من وجود كوكي octa_token مش صحته ⇒ أي كوكي عشوائي بيعدّي | worker.js:hasSession | a8c66d8
- F-054 | fixed | رسايل الخطأ والفاضي مكنتش جنبها سبينر تحميل بيلف للأبد | assets/js/octa-pages.js | 167e64f
- F-055 | fixed | صفحة الأسهم كانت بتقول «جاري تحميل» للأبد (٣ قطع) | assets/js/octa-pages.js | 57869bc
- F-056 | fixed | كلاس مفقود في زرار «ادخل بالباسورد» في البوابة (مسار ٤٠٩ «الإيميل موجود») | gate.html | 57869bc
- F-057 | fixed | كود الشريط المتحرك الميت كان بيندفع /api/ticker كل ٦٠ ثانية | assets/js/octa-app.js (ticker) | 25b0759

## ١٧ ديسمبر ٢٠٢٦
- F-058 | fixed | خريطة الأصول/القطاعات الميتة بالكامل (٦ دوال/ثوابت + ١٤ كلاس CSS) | assets/js/octa-pages.js (buildAssetHeatmap) | 8d342e7
- F-059 | fixed | /admin/ (بشرطة slash) كان بيرجع 404 فاضي ⇒ الصفحة الميتة | worker.js:1014 | 8bfff31
- F-060 | fixed | /admin (من غير slash) كان بيقدّم الصفحة على المسار /admin (مسارات نسبية غلط) | worker.js:1020 | 8bfff31
- F-061 | fixed | ٥٢ دالة JS ميتة في ١٢ ملف (≈٧٤٠ سطر) | assets/js/*.js | 8bfff31
- F-062 | fixed | اسم كلاس تالف (.dshتAlways) في تعليق | assets/octa.css:2720 | 8bfff31
- F-063 | fixed | assets/js/octa-indicators.js (٣٥ ك.ب · ٨٤٢ سطر) مش متحمّل في أي صفحة | (محذوف) | dff8f98
- F-064 | fixed | halan-bridge.js (٣٢٢ سطر) جسر MCP للهالان بقى ميت | (محذوف) | dff8f98
- F-065 | fixed | ٦٦ تعريف ميت في ٢٢ ملف (≈٤٧٣ سطر): دوال · ثوابت · window exports | assets/js/*.js | dff8f98
- F-066 | fixed | محرف صيني في تعليق | assets/tests/agent-name-guard.test.js:30 | dff8f98
- F-067 | fixed | محرف تالف (U+FFFD) في رسالة اختبار | assets/tests/dead-code-guard.test.js:82 | dff8f98
- F-068 | fixed | ١١٦ كلاس ميت (٢٤٥ قاعدة CSS) في octa.css (٤١٦ ⇒ ٣٨٤ ك.ب) | assets/octa.css | 4d89bbe
- F-069 | fixed | ١١ سطر في ٦ ملفات توثيق فيها حروف صينية/كورية متسرّبة | ARCHITECTURE.md · DOMAINS.md · docs/* | 4d89bbe
- F-070 | fixed | background: var(--card2) من غير قيمة بديلة (--card2 في صفحات الإدارة بس) ⇒ قاعدة hover ميتة | assets/css-screener.css:444 | 0427bdc
- F-071 | fixed | تعريفين لـ function octaEsc (٣٨٨ و ١٦٤٣) ⇒ التاني بيكتب فوق الأول بصمت | assets/js/octa-core.js:1643 | 0427bdc
- F-072 | skipped | ٧ إيميلات مستخدمين حقيقية في mgmt/public/index.html المتتبَّع في git (الملف مش منشور · 404 على الإنتاج) | mgmt/public/index.html | —
- F-073 | fixed | صفحة الفلتر (market.html) بتعرض «مفيش نتائج مطابقة» تحت ٤٠ سهم شغّالين ⇒ سمة hidden مكسورة | assets/css-public-market.css:127 | 6a776de
- F-074 | fixed | نفس العيب في زر «عرض المزيد»: .pm-more { display: block } كسرت [hidden] | assets/css-public-market.css:122 | 6a776de
- F-075 | fixed | حرفان كوريان جوّه تعليق عربي في .gitignore | .gitignore:21 | 6a776de
- F-076 | fixed | ٣ سطور صينية/يابانية في ملفين داخل .bak | .bak/octa-armsfilter.js:214 · .bak/octa-config.js:57,59 | 6a776de
- F-077 | fixed | جملة عربية معطوبة في لقطة Alpha (محرفان كوريان في criteria[6].what_ar) | data/alpha_snapshot.json | 64b7fb0
- F-078 | skipped | اسم شركة كوري حقيقي في بيانات السوق السعودية (الرمز 8010) ⇒ بيانات سوق، ممنوع | data/data_markets.js | —
- F-079 | fixed | /data/opp_snapshot.json كان بيرجع 200 على الإنتاج (١.٤٦ م.ب) + alpha_snapshot ⇒ تسريب | worker.js:1014 | 1e7f103
- F-080 | fixed | زوج محرف U+00B7 مكان حرف عربي في ٧ مواضع (٦ تعليقات + نص بيظهر للزائر في كارت المقارنة) | assets/js/octa-app.js:1983 · assets/js/octa-core.js:1369,1410,1544,1596 · assets/octa.css:3053 · assets/octa-public-base.css:305 | 3f3aef4
- F-081 | skipped | نفس خلل U+00B7 (١٣ زوج) في data/data_markets.js ⇒ بيانات سوق، ممنوع | data/data_markets.js | —
- F-082 | fixed | ملف الأخطاء والأدوات بيتفقدوا مع كل تصفير ساندوكس (١٤ مرة) ⇒ اتخزّنوا في الريبو (audit/) مع سكربت استرجاع | audit/LEDGER.md · audit/restore.sh | جولة ٢٧
- F-083 | verified | إصلاح «الاتصال بطيء» (بانر مبرَّر + تخفيف حمل الشبكة) اتنشر على الإنتاج (v=202612180513) والمعاينة (v=202612180511) | commit 7305e21 + 1158b9d · assets/js/octa-api.js:__octaNet | f1f5c85
  📌 تحقّق جولة ٢٨: بصمة البناء مطابقة على الإنتاج · check-sync صفر اختلافات حمرا · الفحص الحي بعد النشر: ٠ أخطاء console · ٠ pageerror · ٠ استجابة ٤٠٠ أو أعلى
  📌 الشجرة قبل النشر كانت ٣٤١/٣٤١ ⇒ بقت ٣٥٣/٣٥٣ (اختباران جديدان)

- F-084 | fixed | ReferenceError في كارت «أعلى 10»: سطر الكاش كان بيقرأ data.market_phase بس data متعرّف في فرع الـelse بس ⇒ في الفترة الافتراضية «يوم» كان بيطلع «⚠️ فشل الاتصال» بدل الأرقام | assets/js/octa-core.js:2621 | f1f5c85
  📌 السبب: commit bb0ee1a (ترتيب أولوية الطلبات) قسم renderTopMovers لفرعين — فرع «يوم» من /api/rank وفرع الباقي من /api/prices — وسطر TM_CACHE استعمل متغير الفرع التاني
  📌 ليه الفحص الحي ما كشفش: الصفحة العامة (market.html) مش بيفتح التطبيق، والتطبيق محمي بجلسة ⇒ ٤٠١ للزائر المجهول ⇒ الخطأ كان مخفي
  📌 اتراجع: الحارس الجديد top-movers-guard بيشغل الدالة فعليا ⇒ رجعنا الكود للنسخة المخربة ⇒ اختباران فشلوا (الكارت طلع «⚠️ فشل الاتصال») ⇒ رجعنا للإصلاح ⇒ نجحوا
- F-085 | skipped | كارت الذهب (الوضع الخفيف) بيطلب سلسلة المؤشر كاملة MAX = ٧٠٢٨ نقطة بدل سنة واحدة ⇒ زيادة ٦٨٫٥ ك.ب خام / ٢٢٫٧ ك.ب مضغوطة في كل فتح للصفحة (للمستخدم المسجّل) | assets/js/octa-gold-egy.js:227 · assets/tests/conn-guard.test.js:104 | —
  القياس: على data/index_history.json (باك octa-prices) بنفس منطق الباك ⇒ MAX = ١٤٠١ نقطة بعد التصغير · ٨٢٫٥ ك.ب خام / ٢٧٫١ ك.ب مضغوطة · 1Y = ٢٤٤ نقطة · ١٤٫٠ ك.ب خام / ٤٫٤ ك.ب مضغوطة (أداة القياس: audit/tools/egx30-payload.py)
  سبب عدم الإصلاح: لو طلبنا 1Y بدل MAX، رقم ميزان المؤشر في الكارت هيتغير من ١٧٫٢٪ (نقاط أسبوعية من السلسلة الكاملة) إلى ١٧٫٣٪ (نقاط يومية) ⇒ الكارت والمودال هيبانوا رقمين مختلفين، ودي بالظبط المشكلة اللي اتصلحت في 230e713 و 4bbe99f
  سبب إضافي: لو سلسلة المؤشر وقفت عن التحديث أكتر من سنة، نافذة 1Y ممكن تفقد نقطة البداية ⇒ الميزان يطلع «غير متاح»؛ مع MAX مستحيل
  القرار: نُبقي MAX. التوفير ٢٢٫٧ ك.ب مضغوطة (نحو ٠٫٥ ث على ٣G) مش هينفع يكلّفنا اختلاف رقمي ظاهر للمستخدم
  ملاحظة: التعليق القديم في octa-gold-egy.js كان يقول «سلسلة المؤشر لسنة واحدة (٣٥ ك.ب)» ⇒ اتصحح في 5a51d74 (تعليق + الأرقام المقيسة) — مفيش تغيير في السلوك

## ١٨ ديسمبر ٢٠٢٦
- F-086 | fixed | كلمة صينية (أربع حروف) متسرّبة في التقرير النهائي جوّه الريبو ⇒ حارس المحارف الصينية فشل واختبار واحد من ٣٥٣ بقى فاشل | audit/reports/FINAL-2026-12-18.md:40 | aab924c
  ليش الفحص الحي ما كشفش: الخطأ في ملف توثيق جوّه الريبو، مش في الكود اللي بيتخدم للمتصفح ⇒ الفحص الحي مش بيكشفه
  الأثر: npm test بقى ٣٥٢/٣٥٣ (واحد فاشل) ⇒ الحارس قال إن فيه حروف صينية في المشروع
  الإصلاح: اتبدّلت بـ«نظام الملفات» (عربي) ⇒ رجع الاختبار ينجح

- F-087 | fixed | أداة الفحص الحي (probe.py) كانت بتطلب الوضع إجباري ⇒ كل أمر موثّق من غير وضع (probe.py URL prod · probe.py URL preview) بيطلع بـexit 2 والفحص مش بيشتغل خالص | audit/tools/probe.py:121 | 7e36bb9
  السبب: في argparse الوضعpositional اللي ليه قيمة default بيفضل إجباري ⇒ mode كان لازم يتكتب بإيد · والأوامر الموثّقة في الـskill وفي رسالة الوكيل وفي رسالة الكرون كانت بتقع
  الإصلاح: label و mode بقوا nargs="?" · والوضع بيتستنتج من الـlabel (prodslow = slow) · والوضع اتكتب في ناتج الفحص (res["mode"]) عشان الدليل يبقى واضح
  الأثر: الأوامر الثلاثة الموثّقة بقت شغالة · والفحص اتعاد على الثلاثة بالأوامر الموثّقة كلها وطلع نضيف
  الأرقام: prod سريع 200 · FCP ٤٢٤ms · تحميل ١٫١٨ ث · ٢٦ طلب · ١٤٦٫٩ ك.ب · prod على ٣G 200 · FCP ١٧٨٠ms · تحميل ٧٫١١ ث · ٢٦ طلب · ١٤٩٫٣ ك.ب · preview 200 · FCP ٦٠٨ms · تحميل ١٫٦٢ ث · ٢٤ طلب · ١٤٦٫٦ ك.ب

- F-088 | blocked | حذف كرون المراجعة (المعرّف 473833588502771) بعد إغلاق النافذة ⇒ مفيش أداة cron_delete في البيئة | (على المضيف) | —
  التأكيد في جولة ٣١: البحث في فهرس الأدوات رجّع صفر نتيجة لكلمة cron ولـ schedule ولـ delete ولـ task · والكتالوج الكامل للـconnector فيه ١٧ أداة (matrix للصور والفيديو والصوت + email_workbench_credentials) مفيش فيهم إدارة مهام · ومفيش CLI ولا ملف cron في نظام الملفات

- F-089 | blocked | تحديث agent-registry.json (status: done) ⇒ الملف مش موجود على أي مسار في نظام الملفات ولا في تاريخ git | (على المضيف) | —
  التأكيد في جولة ٣١: البحث على كل المسارات رجّع صفر نتيجة · وتاريخ git مفيش فيه ملف بالاسم ده · ومفيش CLI لإدارة الوكلاء في البيئة

- جولة ٣١ (تحقق بعد الإغلاق + إصلاح أداة الفحص) | verified | الفحص الحي على الثلاثة بالأوامر الموثّقة كلها بعد إصلاح probe.py: prod سريع 200 · FCP ٤٢٤ms · تحميل ١٫١٨ ث · ٢٦ طلب · prod على ٣G 200 · FCP ١٧٨٠ms · تحميل ٧٫١١ ث · ٢٦ طلب · preview 200 · FCP ٦٠٨ms · تحميل ١٫٦٢ ث · ٢٤ طلب — صفر خطأ console · صفر pageerror · صفر استجابة ٤٠٠ أو أعلى · صفر طلب فاشل · مفيش تمرير أفقي ولا معرّفات مكرّرة ولا spinner عالق ولا هدف لمس تحت ٤٤ بكسل
  الفحص الثابت: npm test ٣٥٣/٣٥٣ · node --check على ٥٣ ملف نضيف · حارس المحارف ٢/٢ · npm run build ١٤٣ ملف (٧٫٥٣ م.ب) وحارس النشر نضيف · مصفوفة الـAPI على الإنتاج والمعاينة: PROBLEMS []
  البند الجديد: F-087 (إصلاح CLI أداة الفحص) · والبندين F-088 و F-089 اتسجّلوا كـblocked على المضيف
  النشر: commit 7e36bb9 · اتنشر على المعاينة وعلى الإنتاج v=202612181407 · check-sync بعد النشر: GitHub = الإنتاج (بصمة مطابقة · ٦٨ أصل · صفر اختلافات) · مصفوفة الـAPI بعد النشر: PROBLEMS []

- جولة ٣٠ (تحقق بعد الإغلاق) | verified | الفحص الحي على الثلاثة نضيف: prod 200 · FCP ٣٣٢ms · تحميل ٠٫٩٨ ث · ٢٦ طلب | probe round 30 | —
  prod على ٣G: 200 · FCP ١٨٢٨ms · تحميل ٧٫١٤ ث · ٢٦ طلب · preview: 200 · FCP ٣٦٠ms · تحميل ١٫١١ ث · ٢٤ طلب — صفر خطأ console · صفر pageerror · صفر استجابة ٤٠٠ أو أعلى · صفر طلب فاشل · مفيش تمرير أفقي ولا معرّفات مكرّرة ولا spinner عالق ولا هدف لمس تحت ٤٤ بكسل
  الفحص الثابت: npm test ٣٥٣/٣٥٣ · node --check على ٥٣ ملف نضيف · حارس المحارف ٢/٢ · npm run build ١٤٣ ملف (٧٫٥٣ م.ب) وحارس النشر نضيف · check-sync: GitHub = الإنتاج (v=202612180805) · مصفوفة الـAPI على الإنتاج والمعاينة: PROBLEMS [] (كل الصفحات ٢٠٠ وكل المسارات المحمية ٤٠٤)
  مفيش بند جديد في السجل (٨٦ بند · open ٠) ومفيش commit: مفيش تغيير في الكود، والـbuild غيّر ختم الكاش بس ورجّعناه تاني

- F-090 | verified | المعاينة متأخرة ختم كاش عن main والإنتاج (preview v=202612181406 · main/prod v=202612181658) ⇒ اتقارن المحتوى من غير تطبيع الختم: متطابق ١٠٠٪ (index.html · market.html · gate.html · chartkit · gold-savings · fonts.css) والفرق الوحيد هو نطاق og:url/og:image (صح للمعاينة) ⇒ مفيش انحراف وظيفي، والتباين ختم كاش بس | (المعاينة · main) | —
  سبب التباين: آخر نشر على الإنتاج (v=202612181658 · commit 4f8b77d من شات تاني) ماشي على الإنتاج على طول من غير نشر معاينة قبله ⇒ المعاينة فضلت على ختم النشر السابق
  ليه مفيش نشر في الجولة دي: مفيش أي تغيير في الكود (الفحص نضيف على الأربعة + المشاية التفاعلية + مصفوفة الـAPI + check-sync) ⇒ نشر جديد كان هيختم بس من غير أي فايدة؛ والمعاينة هتتظبط لوحدها مع أول نشر معاينة بعد أي تغيير
  التدقيق: check-sync على الإنتاج: GitHub = الإنتاج (v=202612181658 · ٦٨ أصل · صفر اختلافات)

- جولة ٣٢ (١٨ ديسمبر ٢٠٢٦ — ١٩:٠٠ القاهرة · تحقق نهائي بعد تصفير الساندوكس) | verified | الساندوكس اتصفّر ⇒ بوتستراب كامل (نسخ الريبوين بهوية git + استرجاع السجل والأدوات بـ audit/restore.sh) · git pull لقي commit جديدين من شات تاني (4f8b77d ختم v=202612181658 + 8f71330 يوميات) فاتسحبت · الشجرة نضيفة ⇒ مفيش جولة تانية شغالة
  الفحص الحي (الأوامر الموثّقة كلها + إضافات): prod سريع 200 · FCP ٥١٦ms · تحميل ١٫٤٠ ث · ٢٦ طلب · ١٤٧٫١ ك.ب · prod على ٣G 200 · FCP ١٦٦٠ms · تحميل ٧٫٠٤ ث · ٢٦ طلب · ١٤٩٫٥ ك.ب · preview 200 · FCP ٤٤٨ms · تحميل ١٫٦٢ ث · ٢٤ طلب · ١٤٦٫٦ ك.ب · prod موبايل ٣٩٠ 200 · FCP ٨٨٠ms · تحميل ١٫٧١ ث · ٢٦ طلب · ١٤٧٫٠ ك.ب — صفر خطأ console · صفر pageerror · صفر استجابة ٤٠٠ أو أعلى · صفر طلب فاشل في الأربعة · مفيش تمرير أفقي ولا معرّفات مكرّرة ولا spinner عالق ولا هدف لمس تحت ٤٤ بكسل
  المشاية التفاعلية (app-walk) على الإنتاج والمعاينة: نفس النتيجة بالظبط (٤٠ صف · ٢٩٨ سهم · ٨٩ صاعد · ١٤٢ هابط · بحث ٣ صفوف · فلتر ١٩ · عرض المزيد ٤٠←٨٠) · صفر خطأ · سمة الفاضي مخفية صح
  الفحص الثابت: npm test ٣٥٣/٣٥٣ · node --check على ٥٣ ملف نضيف · حارس المحارف ٢/٢ · npm run build ١٤٣ ملف (٧٫٥٣ م.ب) وحارس النشر نضيف · مصفوفة الـAPI على الإنتاج والمعاينة: PROBLEMS [] (كل الصفحات ٢٠٠ وكل المسارات المحمية ٤٠٤)
  مسح محارف مستقل على ٢١٩ ملف نصّي: صفر حرف CJK (عدا النمط في سطر الحارس نفسه) · U+FFFD في ٣ ملفات: data_full.json (بيانات سوق ممنوعة = F-029) · سطر الحارس نفسه · private-docs/SECURITY-PLAN.md:91 (= F-030 المسجّل قبل كده) ⇒ اتأكدت من F-030 من جديد: الـrepo اتفكّت (unshallow) واتشال سجل docs/SECURITY-PLAN.md تاريخياً وpickaxe على كل الـcommits ⇒ مفيش نسخة نظيفة في أي مكان (والملف مش معروض: /private-docs/ = 404) ⇒ قرار الـskipped السابق سليم
  فحص إضافي: شريط تبويبات الأسواق (#pmMk) على الموبايل = overflow-x:auto · محتوى ٤٦٣px في إطار ٣٣٨px ⇒ قابل للتمرير فمش قصّ ولا عطل، والتبويب التالت (الإمارات) بيوصل بالتمرير
  القرار: مفيش إصلاح ولا نشر (مفيش تغيير في الكود) · البند F-090 اتسجّل verified · commit السجل والتقرير: fc5968f · F-088 و F-089 لسه blocked على المضيف (تأكدت تاني: مفيش أداة cron في البيئة ولا ملف agent-registry.json على أي مسار)
