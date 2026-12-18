/* ══════════════════════════════════════════════════════════════
   📡 حارس الاتصال والوزن (١٨ ديسمبر ٢٠٢٦)
   ────────────────────────────────────────────────────────────────
   📌 القصة: المستخدم شاف بانر «⚠️ الاتصال بطيء» والبيانات قدامه
     شغّالة. القياس على الإنتاج:
     · الصفحة بتنزّل ~٢٫٨ م.ب API + ~٠٫٨ م.ب ثابت لكل فتح.
     · /api/gold/history لوحده = ١٫٦٤ م.ب (٢٢٨ ك.ب مضغوطة).
     · poll /api/prices كل ٣٠ ثانية = ٢٠٦ م.ب/ساعة.
     · الباك gunicorn --workers 1 ⇒ الطلبات بتتطابور.
     ⇒ الفحص الصحي (/api/health) كان بيوقّف ٢٠ ثانية في الطابور
       ⇒ ٣ فشل متتاليين ⇒ بانر **كاذب** + كارت الذهب «غير متاح».
   📌 القاعدة: البانر لازم يكون **مبرَّر** (دليل حقيقي إن الداتا
     مبقتش بتوصل)، والصفحة ما تنزّلش إلا اللي محتاجه.
   📌 الاختبار ده بيمنع الكارثة ترجع (حراسة على الكود نفسه).
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* ═══ 1) البانر لازم يكون مبرَّر — مش لمجرد فشل فحص ═══ */
test('البانر مش بيظهر من غير دليل حقيقي إن الداتا مبقتش بتوصل', () => {
  const h = read('index.html');
  const g = h.match(/window\.octaGuardApi = function\(\)\{[\s\S]*?\n    round\(\);\n    \}/);
  assert.ok(g, 'مالقيناش الحارس في index.html');
  const s = g[0];
  assert.ok(s.indexOf('__octaNet') >= 0,
    'الحارس لازم يقرأ حالة الشبكة الحقيقية (__octaNet)');
  assert.ok(s.indexOf('dataFresh') >= 0,
    'الحارس لازم يتحقق إن الداتا فعلاً واقفة قبل ما يعرض بانر');
  assert.ok(s.indexOf('GRACE') >= 0,
    'لازم فيه مهلة سماح بعد فتح الصفحة (الداتا بتبان الأول)');
  /* المحاولة الواحدة مش دليل ⇒ لازم تعايد */
  const probe = s.match(/function probe\(\)\s*\{[\s\S]*?\n    \}/);
  assert.ok(probe, 'مالقيناش probe()');
  assert.ok(probe[0].indexOf('probeOnce') >= 0 &&
    (probe[0].match(/probeOnce/g) || []).length >= 2,
    'الفحص لازم يتعاد ×٢ في الجولة (محاولة واحدة مش دليل)');
  /* تفريق السبب */
  assert.ok(s.indexOf("429") >= 0, 'لازم نفرّق 429 (طلبات كتير)');
  assert.ok(s.indexOf("'down'") >= 0 && s.indexOf("'busy'") >= 0 && s.indexOf("'slow'") >= 0,
    'لازم تلاتة أسباب (السيرفر واقع · طلبات كتير · الاتصال بطيء)');
});

/* ═══ 2) حالة الشبكة بتتسجّل من الـfetch نفسه ═══ */
test('حالة الشبكة بتتحدّث من ردود الـAPI الحقيقية', () => {
  const a = read('assets/js/octa-api.js');
  assert.ok(a.indexOf('window.__octaNet') >= 0,
    'لازم __octaNet يتعمل في octa-api.js');
  assert.ok(a.indexOf('_netOk()') >= 0 && a.indexOf('_netFail()') >= 0,
    'لازم نحدّث الحالة عند النجاح والفشل');
  assert.ok(a.indexOf('window.OCTA_RAW_FETCH = ORIG_FETCH') >= 0,
    'الـfetch الخام لازم يفضل متاح (البوابة + الحارس)');
});

/* ═══ 3) poll الأسعار مايشتغلش في الفاضي ═══ */
test('poll الأسعار مايشتغلش إلا لما يكون فيه حاجة بتتحدّث', () => {
  const c = read('assets/js/octa-core.js');
  const vis = c.match(/function enginePricesVisible\(\)\s*\{[\s\S]*?\n\}/);
  assert.ok(vis, 'مالقيناش enginePricesVisible');
  assert.ok(vis[0].indexOf('document.hidden') >= 0,
    'لازم نقف الـpoll لما التبويب مخفي');
  assert.ok(vis[0].indexOf('live-price-') >= 0,
    'لازم نقف الـpoll لما جدول المحرك مش ظاهر');
  assert.ok(vis[0].indexOf('getBoundingClientRect') >= 0,
    'العنصر موجود في الـDOM مش معناه ظاهر ⇒ لازم نقيس الارتفاع');
  assert.ok(vis[0].indexOf("display === 'none'") >= 0,
    'لازم نفحص الأب المتخفي (جدول المحرك في صفحة تانية)');
  const poll = c.match(/function startLivePriceUpdates\(\)\s*\{[\s\S]*?\n\}/);
  assert.ok(poll, 'مالقيناش startLivePriceUpdates');
  assert.ok(poll[0].indexOf('enginePricesVisible()') >= 0,
    'الـpoll لازم يتفحص بـenginePricesVisible');
});

/* ═══ 4) الصفحة الرئيسية: مصدر واحد خفيف ═══ */
test('الصفحة الرئيسية ما تنزّلش /api/prices (٨٦٤ ك.ب) مع كل فتح', () => {
  const a = read('assets/js/octa-app.js');
  const fn = a.match(/async function loadEgypt\(\)\{[\s\S]*?\n\}/);
  assert.ok(fn, 'مالقيناش loadEgypt');
  const s = fn[0];
  /* ⛔ نحسب مواضع الـ**نداء** نفسه (مش الكلام في التعليق) */
  const iRank = s.indexOf("'/api/rank?limit=400'");
  const iPrices = s.indexOf("fetchRetry(B+'/api/prices'");
  assert.ok(iRank >= 0, 'لازم /api/rank يبقى المصدر الأساسي');
  assert.ok(iPrices >= 0, 'fallback لـ/api/prices لازم يفضل موجود');
  assert.ok(iRank < iPrices,
    'المصدر الأساسي لازم يكون /api/rank (الخفيف) و /api/prices fallback بس');
  /* القيمة السوقية: لازم يتوحّد الاسم (mkt_cap ⇄ market_cap_basic) */
  assert.ok(s.indexOf('market_cap_basic') >= 0,
    'لازم نوحّد القيمة السوقية بين المصدرين');
});

/* ═══ 5) كارت الذهب: بيانات خفيفة — السلسلة الكاملة بس على الطلب ═══ */
test('كارت الذهب ما بيطلبش السلسلة الكاملة (١٫٦ م.ب) مع كل فتح', () => {
  const g = read('assets/js/octa-gold-egy.js');
  const light = g.match(/function loadLight\(force\)\s*\{[\s\S]*?\n  \}/);
  assert.ok(light, 'مالقيناش loadLight');
  assert.ok(light[0].indexOf('/api/gold/history?stats=1') >= 0,
    'الوضع الخفيف لازم يطلب الملخّص (stats=1) مش السلسلة');
  assert.ok(light[0].indexOf('/api/indices/EGX30/analysis') >= 0,
    'المؤشر: نفس السلسلة اللي المودال بيستخدمها (عشان الميزان يطلع بنفس الرقم)');
  assert.ok(light[0].indexOf('?period=') < 0,
    'لازم نفس السلسلة الكاملة للمؤشر — نافذة مختلفة بتدي رقم مختلف');
  assert.ok(light[0].indexOf('/api/gold/history\'') < 0 &&
    light[0].indexOf("/api/gold/history'") < 0,
    'الوضع الخفيف ما بيطلبش السلسلة الكاملة');
  /* الكارت نفسه لازم يبقى على الوضع الخفيف */
  const tile = g.match(/function paintTile\(\)\s*\{[\s\S]*?\n  \}/);
  assert.ok(tile, 'مالقيناش paintTile');
  assert.ok(tile[0].indexOf('loadLight(false)') >= 0,
    'الكارت لازم يبقى على الوضع الخفيف');
  assert.ok(tile[0].indexOf('badgeLight(D)') >= 0,
    'الميزان الخفيف لازم يتحسب من الداتا الخفيفة');
  /* المودال (السلسلة الكاملة) لازم يفضل زي ما هو */
  assert.ok(g.indexOf('load(false).then(function (d)') >= 0,
    'مودال الذهب لازم يفضل يطلب السلسلة الكاملة');
});

/* ═══ 6) الميزان الخفيف = نفس رقم الميزان الكامل ═══
   📌 متحقَّق بالأرقام على الإنتاج: صفّ «ادخار» سنة واحدة فيه
   nominal_pct = −2.6 والسلسلة الكاملة بتطلع −2.599127 ⇒ نفس الرقم. */
test('الميزان الخفيف بيحسب من صفّ الادخار (نفس نافذة السنة)', () => {
  const g = read('assets/js/octa-gold-egy.js');
  const b = g.match(/function badgeLight\(D\)\s*\{[\s\S]*?\n  \}/);
  assert.ok(b, 'مالقيناش badgeLight');
  assert.ok(b[0].indexOf('years') >= 0,
    'لازم نجيب صفّ الادخار لدورة سنة واحدة');
  assert.ok(b[0].indexOf('nominal_pct') >= 0,
    'لازم نقرأ العائد الاسمي من صفّ الادخار');
  assert.ok(b[0].indexOf('retPct(D.egx') >= 0,
    'لازم نقارن بسلسلة المؤشر على نفس النافذة');
  assert.ok(b[0].indexOf('buildPeriods(D)') >= 0,
    'لازم نستخدم نفس دالة الفترات ⇒ نفس commonTo ⇒ نفس رقم المودال');
});
