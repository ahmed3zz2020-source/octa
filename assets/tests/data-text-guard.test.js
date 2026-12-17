/* ═══════════════════════════════════════════════════════════════════
   حارس محارف الشرائح في ملفات البيانات — جولة ٢٤ (١٧ ديسمبر ٢٠٢٦)
   ───────────────────────────────────────────────────────────────────
   القصة: في جولة ٢٤ اتقاس نص عربي في data/alpha_snapshot.json طلع فيه
   محرفين كوريين (U+B098 + U+BA38 = «الباقي») مكان كلمة «آخر».
   النتيجة: جملة معطوبة بتظهر للزائر في مختبر Alpha:
   «قيمة ارتباطه بال» + محرفين كوريين + «ين مقابل عائده المتوقع».
   📌 السبب: الترجمة الآلية حوّلت مقطع عربي لكيموري.
   📌 ملاحظة: ملفات data/*.json مفيهاش أسماء شركات ⇒ أي محرف غريب فيها تسرّب.
   ═══════════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const DATA = path.join(ROOT, 'data');

/* ⛔ المحارف المستبعدة عمداً:
   · data/data_markets.js و data/market_names.js — فيهما اسم شركة
     حقيقي بالاسم الكوري (سامسونج الإلكترونية مُدرجة في السعودية)
     وده قرار متّفق عليه ⇒ بيتفحص بـ JS مش JSON.
   · ملفات الكود نفسها — الحارس الموجود في agent-name-guard.test.js. */
const JSON_FILES = fs.readdirSync(DATA).filter(f => f.endsWith('.json'));

/* ideographs + kana + hangul + fullwidth forms */
const BAD = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uFF01-\uFF60\uFFE0-\uFFE6]/;

test('ملفات data/*.json مفيهاش محارف صينية أو كورية أو يابانية', () => {
  assert.ok(JSON_FILES.length > 0, 'مفيش ملفات JSON في data/ — الفحص اتلخبط');
  const bad = [];
  for (const f of JSON_FILES) {
    const txt = fs.readFileSync(path.join(DATA, f), 'utf8');
    txt.split(/\r?\n/).forEach((line, i) => {
      if (BAD.test(line)) {
        const m = line.match(BAD);
        bad.push(f + ':' + (i + 1) + ' => U+' + m[0].codePointAt(0).toString(16).toUpperCase());
      }
    });
  }
  assert.strictEqual(bad.length, 0,
    'محارف متسرّبة في ملفات البيانات:\n' + bad.join('\n') +
    '\n⇒ النص العربي بيطلع مشوّه على الصفحة.');
});

test('نصوص criteria في alpha_snapshot.json سليمة بالعربي', () => {
  const p = path.join(DATA, 'alpha_snapshot.json');
  if (!fs.existsSync(p)) return;
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  const crit = d.criteria || [];
  assert.ok(crit.length > 0, 'alpha_snapshot.json مفيهوش criteria');
  const bad = [];
  for (const c of crit) {
    for (const k of ['label_ar', 'what_ar']) {
      const v = c[k];
      if (typeof v !== 'string') continue;
      if (BAD.test(v)) bad.push(k + ' => ' + v);
      /* ⛔ كلمة «بال» بتلزق بالكلمة اللي بعدها في النص المتسرّب
         ⇒ «بال» + محرفين غريبين + «ير» = جملة مكسورة. */
      if (/\u0628\u0627\u0644\s/.test(v)) bad.push(k + ' => فيه «بال» متبوعة بمسافة: ' + v);
    }
  }
  assert.strictEqual(bad.length, 0,
    'نص معطوب في alpha_snapshot.json:\n' + bad.join('\n'));
});
