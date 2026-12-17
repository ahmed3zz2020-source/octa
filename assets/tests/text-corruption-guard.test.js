/* ═══════════════════════════════════════════════════════════════════
   حارس تلف النص العربي — جولة ٢٥ (١٧ ديسمبر ٢٠٢٦)
   ───────────────────────────────────────────────────────────────────
   📌 القصة: في جولة ٢٥ اتقاس الكود كله على أوتار متسرّبة، وطلع
      نص عربي مكسور في كود بيخدم فعلاً:
      · assets/js/octa-app.js:1983 — «م··ذبذب» (النص اللي بيظهر
        للزائر في كارت المقارنة).
      · assets/js/octa-core.js (٤ مواضع) + octa.css + octa-public-base.css
        (تعليقات بتشرح الكود).
   📌 التوقيع: حرف عربي اتبدّل بزوج من محارف الاستبدال:
      · U+00B7 (نقطة متوسطة ··) في الكود.
      · U+FFFD (�) في ملفات البيانات.
      ⇒ زوج متتالي من نفس المحرف = علامة تلف، مش فاصل في النص.
   📌 الفاصل المشروع في المشروع: «·» منفرد حوالين مسافات
      (زي «الحقول الجديدة · من data_full») ⇒ مش خطأ.
   ═══════════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');

/* ⛔ الاستثناءات (كل واحدة متسجّلة بند في LEDGER.md):
   · data/ — بيانات سوق + فيها محارف مشروعة (اسم شركة كوري · F-078)
     ⇒ مش في نطاق الحارس.
   · private-docs/SECURITY-PLAN.md — فيه محرف تالف (U+FFFD ×٢) من
     أول نسخة في تاريخ git ومفيش نسخة نظيفة ⇒ F-030 متسجّل skipped.
   · ملفات الحارس نفسها — فيها النمط حرفياً. */
const SKIP_FILES = [
  path.join('private-docs', 'SECURITY-PLAN.md'),
  path.join('assets', 'tests', 'text-corruption-guard.test.js'),
  path.join('assets', 'tests', 'agent-name-guard.test.js'),
];

const EXTS = ['.js', '.css', '.html', '.md'];

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === 'dist'
      || e.name === 'vendor' || e.name === 'data' || e.name === 'output') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXTS.some(x => e.name.endsWith(x))) out.push(p);
  }
  return out;
}

test('🧯 مفيش نص عربي متلف (زوج U+00B7 أو U+FFFD) في كود المشروع', () => {
  const files = walk(ROOT, []);
  assert.ok(files.length > 20, 'الملفات اتقرت: ' + files.length);
  const bad = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f);
    if (SKIP_FILES.some(s => rel.endsWith(s))) continue;
    const text = fs.readFileSync(f, 'utf8');
    text.split(/\r?\n/).forEach((line, i) => {
      if (line.indexOf('\u00b7\u00b7') !== -1) {
        bad.push(rel + ':' + (i + 1) + ' → زوج U+00B7 (نص عربي متلف)');
      }
      if (line.indexOf('\ufffd') !== -1) {
        bad.push(rel + ':' + (i + 1) + ' → U+FFFD (محرف تالف)');
      }
    });
  }
  assert.deepEqual(bad, [], '⛔ نص عربي متلف في الكود:\n' + bad.join('\n'));
});

test('🧯 النص المكسور في كارت المقارنة اتظبط', () => {
  const p = path.join(ROOT, 'assets', 'js', 'octa-app.js');
  const t = fs.readFileSync(p, 'utf8');
  assert.ok(t.indexOf('متذبذب') !== -1, '«متذبذب» مفقود في octa-app.js');
  assert.ok(t.indexOf('\u00b7\u00b7') === -1,
    'لسه فيه زوج U+00B7 في octa-app.js ⇒ نص مكسور بيظهر للزائر');
});
