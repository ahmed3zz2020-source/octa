/* ══════════════════════════════════════════════════════════════
   🔕 حارس حالات التحميل — رسايل الخطأ من غير سببينر لازم يلف
   ──────────────────────────────────────────────────────────────
   📌 القصة: .opps-loading بيتستخدم للحالات كلها (تحميل · خطأ · فاضي ·
      سجّل دخول) وعنده ::before فيه سبينر oppsSpin بيلف للأبد.
      ⇒ المستخدم كان بيشوف رسايل زي «⛔ تعذر تحميل بيانات السهم» وجنبها
         لفة ما بتخلصش ⇒ معنى الرسالة غلط.
   📌 الحل: حالة التحميل الحقيقية بتفضل .opps-loading لوحدها، وأي حالة
      نهائية (خطأ · فاضي · سجّل دخول) بتاخد .opps-msg كمان ⇒ الـCSS
      بيخفي السبينر ليها.
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const FILES = [
  'assets/js/octa-alpha.js',
  'assets/js/octa-core.js',
  'assets/js/octa-opps.js',
  'assets/js/octa-pages.js',
  'assets/js/octa-us-arms.js',
  'index.html',
];
const TERMINAL = ['تعذر', 'لا توجد', 'سجّل دخولك', 'مواتية', 'راقب'];

test('🔕 رسايل الخطأ والفاضي مفيهاش سببينر تحميل لازم يلف', () => {
  const bad = [];
  for (const rel of FILES) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, 'utf8');
    text.split('\n').forEach((line, i) => {
      if (line.indexOf('class="opps-loading"') === -1) return;
      if (line.indexOf('opps-msg') !== -1) return;
      const msg = line.split('class="opps-loading"')[1] || '';
      for (const k of TERMINAL) {
        if (msg.indexOf(k) !== -1) {
          bad.push(rel + ':' + (i + 1) + ' → ' + msg.trim().slice(0, 70));
          break;
        }
      }
    });
  }
  assert.deepStrictEqual(bad, [],
    'رسايل نهائية من غير .opps-msg:\n' + bad.join('\n'));
});

test('🔕 قاعدة CSS بتخفي السبينر للحالات النهائية', () => {
  const css = fs.readFileSync(path.join(ROOT, 'assets/css-opps.css'), 'utf8');
  assert.ok(css.indexOf('.opps-loading.opps-msg::before') !== -1,
    'القاعدة .opps-loading.opps-msg::before مش موجودة في assets/css-opps.css');
  const m = css.match(/\.opps-loading\.opps-msg::before\s*\{([^}]*)\}/);
  assert.ok(m, 'القاعدة ناقصة');
  assert.ok(/display:\s*none/.test(m[1]),
    'لازم display:none في القاعدة: ' + m[1].trim());
});
