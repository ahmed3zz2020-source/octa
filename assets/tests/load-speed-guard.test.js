/* ══════════════════════════════════════════════════════════════
   ⚡ حارس سرعة التحميل + البوابة (١٨ ديسمبر ٢٠٢٦)
   ────────────────────────────────────────────────────────────────
   📌 القصة: المستخدم على الإنتاج شاف:
     (١) رسالة «⏳ بنحاول نتأكد من حسابك… (1/2) — استنى ثانية»
         فوق التطبيق المفتوح.
     (٢) «التحميل بياخد وقت أكتر من المعتاد».
   📌 السبب (مقاس على موبايل ٣G):
     (أ) استرجاع الجلسة كان XHR **متزامن** في الـhead ⇒ المتصفح
         بيوقف تحميل الصفحة كلها لحد ما السيرفر يرد (كول-ستارت
         ١٢–٣٠ ثانية) ⇒ **صفحة بيضا لثواني طويلة**.
     (ب) ٥٢ سكربت خارجي من غير defer ⇒ المتصفح بينزّلهم **واحد
         ورا التاني** ⇒ ~٢٤ ثانية قبل ما التطبيق يبدأ.
     (ج) الـgate كان بيقطع طلب التحقق بعد ٩ ثواني (وقت ما
         السيرفر يرد بالظبط) ⇒ يفشل ⇒ ويكتب رسالة فوق التطبيق.
   📌 الاختبار ده بيمنع الكارثة ترجع (حراسة على الكود نفسه).
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* ═══ 1) استرجاع الجلسة ما يحجبش الصفحة ═══ */
test('استرجاع الجلسة بقى async (مش XHR متزامن في الـhead)', () => {
  const h = read('index.html');
  const m = h.match(/<script id="octa-auth-bootstrap">([\s\S]*?)<\/script>/);
  assert.ok(m, 'مالقيناش سكربت الاسترجاع في index.html');
  const s = m[1];
  assert.ok(!/xhr\.open\([^)]*,\s*false\s*\)/.test(s),
    'لسه فيه XHR متزامن — ده بيحجب تحميل الصفحة كلها');
  assert.ok(s.indexOf('__octaAuthReady') >= 0,
    'لازم نصدّر promise للـbootstrap (window.__octaAuthReady)');
  assert.ok(s.indexOf('fetch(') >= 0, 'الطلب لازم يبقى async (fetch)');
});

/* ═══ 2) كل السكربتات الخارجية بتتحمّل بالتوازي (defer) ═══ */
test('كل السكربتات الخارجية في index.html عليها defer', () => {
  const h = read('index.html');
  const tags = h.match(/<script src="[^"]+"[^>]*>/g) || [];
  assert.ok(tags.length >= 40, 'عدد السكربتات الخارجية قلّ بشكل غريب: ' + tags.length);
  const noDefer = tags.filter((t) => t.indexOf('defer') < 0);
  assert.deepStrictEqual(noDefer, [],
    'سكربتات من غير defer ⇒ المتصفح بينزّلها واحد ورا التاني: ' + noDefer.join(' | '));
});

test('كل السكربتات الخارجية في gate.html عليها defer', () => {
  const h = read('gate.html');
  const tags = h.match(/<script src="[^"]+"[^>]*>/g) || [];
  const noDefer = tags.filter((t) => t.indexOf('defer') < 0);
  assert.deepStrictEqual(noDefer, [], 'سكربتات بوابة من غير defer');
});

/* ═══ 3) البوابة: ما نكتبش رسالة فوق التطبيق المفتوح ═══ */
test('البوابة ما تكتبش رسالة «بنحاول نتأكد» بعد فتح التطبيق', () => {
  const g = read('assets/js/octa-gate.js');
  const c = g.match(/\}\)\.catch\(function \(\) \{\s*clearTimeout\(to\);[\s\S]{0,800}?if \(RESOLVED\) return;/);
  assert.ok(c, 'فرع الـcatch في البوابة لازم يخرج فوراً لو RESOLVED '
    + '(وإلا الرسالة بتظهر فوق التطبيق المفتوح)');
});

test('مهلة طلب البوابة تغطي كول-ستارت السيرفر (٢٠ ثانية)', () => {
  const g = read('assets/js/octa-gate.js');
  const m = g.match(/function verifyOnce\(\)\s*\{[\s\S]*?var to = setTimeout\([^\n]*?\}, (\d+)\);/);
  assert.ok(m, 'مالقيناش مهلة طلب التحقق في البوابة');
  const ms = parseInt(m[1], 10);
  assert.ok(ms >= 20000, 'مهلة البوابة ' + ms + 'ms — أقل من كول-ستارت السيرفر (≈١٢–١٨ ثانية)');
});

/* ═══ 4) البوابة تستنى استرجاع الجلسة قبل ما تعرض شاشة الدخول ═══ */
test('البوابة تستنى الـbootstrap قبل ما تقفل المستخدم على شاشة الدخول', () => {
  const g = read('assets/js/octa-gate.js');
  assert.ok(g.indexOf('__octaAuthReady') >= 0,
    'البوابة لازم تستنى استرجاع الجلسة (async)');
  assert.ok(g.indexOf('_authPending') >= 0, 'مالقيناش _authPending في البوابة');
});

/* ═══ 5) الطلبات المحمية تستنى التوكن ═══ */
test('الـAPI يستنى التوكن قبل الطلبات المحمية', () => {
  const a = read('assets/js/octa-api.js');
  assert.ok(a.indexOf('__octaAuthReady') >= 0, 'الـAPI لازم يستنى الـbootstrap');
  assert.ok(a.indexOf('__octaAuthWaited') >= 0,
    'لازم علامة تمنع تكرار الاستدعاء (استرجاع لا نهائي)');
});

/* ═══ 6) حارس الشاشة البيضاء ما يتهمش الصفحة وسط تحميل ═══ */
test('حارس الشاشة البيضاء ما يحكمش قبل ما الصفحة تخلص تحميل', () => {
  const h = read('index.html');
  const m = h.match(/if \(boot !== '1' && t > \d+[^)]*\)/);
  assert.ok(m, 'مالقيناش شرط الحارس');
  assert.ok(m[0].indexOf('readyState') >= 0,
    'لازم نستنى readyState === complete قبل ما نحمّل المستخدم');
});

/* ═══ 7) ما نطلبش داتا لصفحة مش مفتوحة ═══ */
test('أسعار المحرك ما تتحمّلش وقت فتح الموقع (المحرك مخفي)', () => {
  const c = read('assets/js/octa-core.js');
  const fn = c.match(/function startEnginePriceAutoRefresh\(\)\s*\{[\s\S]*?\n\}/);
  assert.ok(fn, 'مالقيناش startEnginePriceAutoRefresh');
  const first = fn[0].indexOf('fetchLivePrices()');
  const guard = fn[0].indexOf('enginePricesVisible()');
  assert.ok(guard >= 0, 'لازم فحص enginePricesVisible جوّه الدالة');
  assert.ok(guard < first,
    'أول طلب للأسعار لازم يكون بعد فحص enginePricesVisible '
    + '(وإلا /api/prices = ٧٦٥ ك.ب بيقف قدّام كل طلبات الصفحة)');
});

test('كارت «أعلى 10» بيتأخر ⇒ داتا الذهب تطلع الأول', () => {
  const c = read('assets/js/octa-core.js');
  const fn = c.match(/function renderHome\(\)\s*\{[\s\S]*?\n\}/);
  assert.ok(fn, 'مالقيناش renderHome');
  assert.ok(/setTimeout\(\s*function \(\) \{ renderTopMovers\(\); \}/.test(fn[0]),
    'لازم نأجّل أول نداء لـrenderTopMovers (داتا الذهب فوق خط الطي)');
});
