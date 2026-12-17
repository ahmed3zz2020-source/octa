/* ═══════════════════════════════════════════════════════════════════
   حارس التعارضات — جولة ٢٢ (١٧ ديسمبر ٢٠٢٦)
   ───────────────────────────────────────────────────────────────────
   📌 البند F-070: assets/css-screener.css كان فيه
      `background: var(--card2)` من غير قيمة بديلة — و--card2
      متعرّفة بس في صفحات الإدارة (admin/*) مش في توكنات التطبيق
      ⇒ القاعدة كانت ميتة على موبايل: العمودان المثبّتان (الاسم
      والسعر) مش بيو-take أي خلفية عند الـhover.

   📌 البند F-071: assets/js/octa-core.js كان فيه تعريفين للـ
      `function octaEsc` (سطر ٣٨٨ و ١٦٤٣) ⇒ الثاني كان بيكتب
      فوق الأول بصمت. السلوك النهارده واحد، بس أي تعديل على
      الأول مالهوش أي أثر ⇒ فخ.

   📌 الحارس ده بيمنع رجوع الصنفين دول:
      ① اسم دالة عام مكرر في ملفات التطبيق (silently overridden).
      ② متغير CSS مستعمل من غير قيمة بديلة ومش متعرّف في CSS.
   ═══════════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');

function walk(dir, out, exts) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === 'dist') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out, exts);
    else if (exts.includes(path.extname(e.name))) out.push(p);
  }
  return out;
}

/* الملفات المحمّلة فعليًا في index.html — دي اللي بتتعارض مع بعض */
function loadedJs() {
  const idx = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const out = [];
  const re = /<script[^>]*src="([^"]+)"/g;
  let m;
  while ((m = re.exec(idx))) {
    const rel = m[1].split('?')[0];
    if (!rel.startsWith('assets/js/')) continue;
    const p = path.join(ROOT, rel);
    if (fs.existsSync(p)) out.push(rel);
  }
  return out;
}

test('🛡️ مفيش اسم دالة عام مكرر في ملفات التطبيق', () => {
  const seen = new Map();
  const bad = [];
  for (const rel of loadedJs()) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const re = /^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm;
    let m;
    while ((m = re.exec(text))) {
      const line = text.slice(0, m.index).split('\n').length;
      if (seen.has(m[1])) {
        bad.push(m[1] + ' → ' + seen.get(m[1]) + ' و ' + rel + ':' + line);
      } else {
        seen.set(m[1], rel + ':' + line);
      }
    }
  }
  assert.deepEqual(bad, [], '⛔ دالة عمومية مكررة (الكاتبة فوق الكاتبة):\n' + bad.join('\n'));
});

test('🛡️ كل متغير CSS من غير قيمة بديلة لازم يكون متعرّف في CSS', () => {
  const cssFiles = walk(path.join(ROOT, 'assets'), [], ['.css']);
  const defined = new Set();
  for (const f of cssFiles) {
    const t = fs.readFileSync(f, 'utf8');
    let m;
    const re = /(--[A-Za-z0-9_-]+)\s*:/g;
    while ((m = re.exec(t))) defined.add(m[1]);
  }
  const missing = [];
  for (const f of cssFiles) {
    const rel = path.relative(ROOT, f);
    const t = fs.readFileSync(f, 'utf8');
    let m;
    const re = /var\(\s*(--[A-Za-z0-9_-]+)\s*([,)])/g;
    while ((m = re.exec(t))) {
      const name = m[1];
      if (m[2] === ',') continue;            /* فيه قيمة بديلة ⇒ آمن */
      if (defined.has(name)) continue;        /* متعرّف في CSS ⇒ آمن */
      const line = t.slice(0, m.index).split('\n').length;
      missing.push(rel + ':' + line + ' → ' + name);
    }
  }
  assert.deepEqual(missing, [],
    '⛔ متغير CSS مش متعرّف وبلا قيمة بديلة (القاعدة ماتعملش):\n' + missing.join('\n'));
});
