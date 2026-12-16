/* ══════════════════════════════════════════════════════════════
   🔕 حارس صفحة الأسهم — حالة التحميل ما تفضلش «جاري» للأبد
   ──────────────────────────────────────────────────────────────
   📌 القصة: لما طلب الأسهم يفشل (٤٠١ بعد انتهاء الجلسة · ٥٠٢ لما
      الباك بيتقطّع) ⇒ OS_DB بيفضل فاضي ⇒ spRender كان بيرجع
      «⏳ جاري تحميل الأسهم…» للأبد ومن غير أي رسالة ⇒ المستخدم
      بيقعد مستني بيانات مش هتيجي أبداً.
   📌 الحل: بنفرّق بين «لسه بيحمّل» (SP_ERR فاضي) و«فشل» (SP_ERR
      متعبّي) ⇒ رسالة خطأ + زرار «جرّب تاني» (spReload).
   📌 كمان: الكاش (OS_READY) مينقفلش على نتيجة فاضية ⇒ التطبيق
      يقدر يعيد المحاولة في نفس الجلسة.
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const PAGES = fs.readFileSync(path.join(ROOT, 'assets/js/octa-pages.js'), 'utf8');
const CORE = fs.readFileSync(path.join(ROOT, 'assets/js/octa-core.js'), 'utf8');

test('🔕 صفحة الأسهم بتفرّق بين التحميل والفشل', () => {
  assert.ok(/let SP_ERR = ''/.test(PAGES),
    'مفيش متغير SP_ERR في octa-pages.js');
  assert.ok(/SP_ERR/.test(PAGES) && /sp-empty/.test(PAGES),
    'spRender لازم ترسم حالة خطأ (sp-empty) لما التحميل يفشل');
});

test('🔕 زرار «جرّب تاني» موجود وبيصفّر الكاش', () => {
  assert.ok(/function spReload()/.test(PAGES),
    'مفيش دالة spReload في octa-pages.js');
  assert.ok(/EGX_DB = null/.test(PAGES),
    'spReload لازم تصفّر EGX_DB');
  assert.ok(/OS_READY = false/.test(PAGES),
    'spReload لازم تصفّر OS_READY');
});

test('🔕 الكاش ما بيتقفلش على نتيجة فاضية', () => {
  assert.ok(/OS_READY = OS_DB.length > 0/.test(CORE),
    'OS_READY لازم يتقفل بس لما يكون فيه بيانات فعلاً في octa-core.js');
  assert.ok(!/OS_READY = !!localStorage.getItem('octa_token')/.test(CORE),
    'لسه بيقفل الكاش على وجود التوكن (مش على وجود البيانات)');
});

test('🔕 صفحة البوابة بتستخدم كلاس موجود في الـCSS', () => {
  const gate = fs.readFileSync(path.join(ROOT, 'assets/js/octa-gate.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'assets/css-gate.css'), 'utf8');
  /* بنفحص أسطر الكود بس (من غير التعليقات سطر سطر و بلوك بلوك) */
  const code = gate
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((l) => !/^\s*\/\//.test(l))
    .join('\n');
  assert.ok(!/gt-go-alt/.test(code),
    'اسم الكلاس gt-go-alt مش موجود في الـCSS — الـCSS بيعرّف .gt-go.alt');
  assert.ok(/className = 'gt-go alt'/.test(code),
    'زرار «ادخل بالباسورد» لازم يستخدم .gt-go.alt');
  assert.ok(/\.gt-go\.alt\b/.test(css),
    'مفيش قاعدة .gt-go.alt في assets/css-gate.css');
});

test('🔕 زرار إعادة المحاولة ليه قاعدة CSS بارتفاع ٤٤ بكسل', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/octa.css'), 'utf8');
  const m = css.match(/\.sp-retry\s*\{([^}]*)\}/);
  assert.ok(m, 'مفيش قاعدة .sp-retry في assets/octa.css');
  assert.ok(/min-height:\s*44px/.test(m[1]),
    'لازم min-height: 44px في .sp-retry: ' + m[1].trim());
});
