/* ══════════════════════════════════════════════════════════════
   🛡️ حارس رابعة — حروف صينية/كورية/يابانية داخل نص عربي
   ──────────────────────────────────────────────────────────────
   📌 القصة: تسلّلت حروف صينية/كورية (CJK) جوّه تعليقات عربية في
      أكتر من ملف — «المؤشرات التقنية» و«القاع الهابط».
      مش بتكسر الكود، بس بتبوّخ الكود وتخلي الكود شكله غريب.
   📌 الـguard الموجود في radar.test.js بيغطي المحرك بس ⇒
      وسّعناه هنا لكل ملفات الكود بالمشروع.
      ومن ١٧ ديسمبر ٢٠٢٦: ملفات .md كمان — التسرّبة كانت في التوثيق.
   ──────────────────────────────────────────────────────────────
   ⛔ اللي مش بنمسّه (ومقصود):
      · `data/` — فيها أسماء شركات فعلية (سامسونج الإلكترونية
        مُدرجة في السعودية باسم كوري) ⇒ بيانات مش كود.
      · سطور الـguard نفسها (فيها النمط حرفياً).
      · الإيموجي (〰️ = U+3030) — رمز مش حرف.
   ⛔ ملاحظة: «Gemini» كاسم **مؤشر سوقي** (LS3 Banker Fund
      Oscillator Gemini) مش اسم أداة ذكاء اصطناعي — فممنوعش
      نعمل عليه guard. الـguard الموجود في worker.test.js بيكفي
      لأنه بيسيب سطح المستخدم (index.html) بس.
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
/* ⛔ ١٧ ديسمبر ٢٠٢٦ — وسّعنا المسح لملفات التوثيق (.md) كمان.
   📌 السبب:Measured على المستودع — فيه ١٠ أسطر في ٦ ملفات .md
   📌   (ARCHITECTURE · DOMAINS · docs/*) كان فيها حروف صينية متسرّبة.
   📌   الـguard القديم كان بيسكن الكود بس ⇒ رجعت التسرّبة في التوثيق.
   📌 الـMarkdown مش كود ⇒ ما بيأثّرش على التشغيل، بس بيبوّخ الشكل. */
const EXTS = ['.js', '.css', '.html', '.md'];

/* ⛔ ideographs + kana + hangul + fullwidth forms
   (مستبعدين الـemoji وعلامات الترقيم الصينية) */
const BAD = /[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uFF01-\uFF60\uFFE0-\uFFE6]/;

/* ⛔ ١٧ ديسمبر ٢٠٢٦ (جولة ٢٣) — وسّعنا المسح كمان:
   · ملفات .bak — اسمها بيتلخبط بـ‎.bak1791851057 أو .1791862955
     ⇒ الامتداد بيطلع مش من EXTS ⇒ كانت بتفوت المسح كله.
   · الملفات من غير امتداد (.gitignore و _headers).
   📌 المقاس: حروف كورية اتسرّبت في .gitignore:21 (تعليق عربي)
     وحروف صينية/يابانية في ملفين جوّه .bak (3 سطور). */
function isCodeFile(name) {
  if (EXTS.some(e => name.endsWith(e))) return true;
  if (EXTS.some(e => name.includes(e + '.'))) return true;
  if (!path.extname(name)) return true;
  return false;
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === 'dist'
      || e.name === 'vendor' || e.name === 'data' || e.name === 'output') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (isCodeFile(e.name)) out.push(p);
  }
  return out;
}

/* ⛔ سطور الـguard نفسها فيها النمط حرفياً — نستثنيها */
function isGuardFile(rel) {
  return rel.endsWith(path.join('assets', 'tests', 'agent-name-guard.test.js'))
    || rel.endsWith(path.join('assets', 'tests', 'radar.test.js'))
    || rel.endsWith(path.join('assets', 'tests', 'worker.test.js'));
}

test('🛡️ مفيش حروف صينية/كورية/يابانية في كود المشروع', () => {
  const files = walk(ROOT, []);
  assert.ok(files.length > 20, 'الملفات اتقرت: ' + files.length);
  const bad = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f);
    if (isGuardFile(rel)) continue;
    const text = fs.readFileSync(f, 'utf8');
    text.split('\n').forEach((line, i) => {
      if (BAD.test(line)) bad.push(rel + ':' + (i + 1) + ' → ' + line.trim().slice(0, 80));
    });
  }
  assert.deepEqual(bad, [], '⛔ حروف CJK داخل النص العربي:\n' + bad.join('\n'));
});

test('🛡️ مفيش قوس إغلاق زيادة في CSS (الملف يفضل متوازن)', () => {
  const bad = [];
  for (const f of walk(ROOT, []).filter(x => x.endsWith('.css'))) {
    const rel = path.relative(ROOT, f);
    const t = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const o = (t.match(/\{/g) || []).length, c = (t.match(/\}/g) || []).length;
    if (o !== c) bad.push(rel + ' → ' + o + ' فتح / ' + c + ' إغلاق');
  }
  assert.deepEqual(bad, [], '⛔ CSS غير متوازن:\n' + bad.join('\n'));
});
