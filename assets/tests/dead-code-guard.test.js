/* ══════════════════════════════════════════════════════════════
   حارس الكود الميت — F-061 (١٧ ديسمبر ٢٠٢٦)
   ──────────────────────────────────────────────────────────────
   📌 القصة: ٥٢ دالة في ١٢ ملف JS اتعرّفت من زمان وما اتنادى
      ليها ولا مرة (ولا من HTML ولا من string ولا من window).
      ⇒ كود ميت بياخد حجم وبيضلّك فيه.
   📌 القياس: كل اسم في القايمة دي كان ليه **ظهور واحد بس**
      (سطر التعريف نفسه) في كل ملفات الكود والـHTML.
   📌 الحل: الكود اتشال. الحارس ده بيمنع رجوعه.
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const JS_DIR = path.join(ROOT, 'assets/js');

/* ⚠️ لازم تفضل متطابقة مع أدوات الفحص (dead-code.py) */
const DEAD_FN = [
  'abR', 'advPanel', 'applyDivFilters', 'arN', 'armStats', 'bioOff',
  'calculateOctopusScore', 'cmpF', 'dvAr', 'dvRatio',
  'fetchLiveFromTradingView', 'filterStocks', 'fzHeroAxisChip', 'fzHeroWhy',
  'grpBar', 'hasBio', 'isTouch', 'keyVal', 'lastCloseCell', 'leftTries',
  'loadPeriodData', 'lockedOld', 'nzBestCount', 'nzItemsBox', 'nzMoney',
  'nzSortKey', 'nzStockCard', 'nzTripleCount', 'openDivModal',
  'openIntelLegacy', 'openQuoteOfWeek', 'openToolEditor', 'openTradingView',
  'pctN', 'pctOf', 'pickDecision', 'pickLabel', 'renderEnginePicker',
  'renderGlobalAssets', 'renderHomeDividends', 'renderSearchUI',
  'renderTvSearchBox', 'round0', 'runCompare', 'shortDay', 'softRender',
  'sortDivBy', 'sref', 'stopNewsAutoRefresh', 'switchTopMovers',
  'toggleMobileTools', 'updateEnginePriceBox'
];

function jsFiles() {
  return fs.readdirSync(JS_DIR)
    .filter(n => n.endsWith('.js'))
    .map(n => path.join(JS_DIR, n));
}

function cssFiles() {
  return fs.readdirSync(path.join(ROOT, 'assets'))
    .filter(n => n.endsWith('.css'))
    .map(n => path.join(ROOT, 'assets', n));
}

/* 📌 match بالكلمة الكاملة: 'arN' جوّه 'arName' ماتحسبش */
function hasWord(src, name) {
  return new RegExp('(?<![\\w$-])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    + '(?![\\w$-])').test(src);
}

test('🧹 الدوال الميتة اتشالت من كل ملفات الـJS', () => {
  const files = jsFiles();
  assert.ok(files.length > 20, 'ملفات الـJS اتقرت: ' + files.length);
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    for (const fn of DEAD_FN) {
      assert.ok(!hasWord(src, fn), path.basename(f) + ' لسه فيه ' + fn);
    }
  }
});

test('🧹 مفيش اسم كلاس تالف (حرف عربي جوّه اسم لاتيني)', () => {
  /* 📌 الحروف العربية بس (U+0621..U+064A) — الفواصل (، ؛ ؟) تتفسّر
     زي الكلام العادي، بس الحرف جوه اسم الكلاس = تلف. */
  const bad = [];
  for (const f of cssFiles()) {
    const css = fs.readFileSync(f, 'utf8');
    css.split('\n').forEach((line, i) => {
      const m = line.match(/\.([A-Za-z][A-Za-z0-9_-]*[\u0621-\u064A][\w\u0600-\u06FF-]*)/);
      if (m) bad.push(path.basename(f) + ':' + (i + 1) + ' → ' + m[1]);
    });
  }
  assert.deepEqual(bad, [], '⛔ اسم كلاس تالف في CSS:\n' + bad.join('\n'));
});

test('🧹 لوحة الإدارة: مساراتها نسبية (عشان تشتغل من الملف كمان)', () => {
  const idx = fs.readFileSync(path.join(ROOT, 'admin/index.html'), 'utf8');
  assert.ok(!/fetch\('\/admin\//.test(idx),
    'admin/index.html لسه فيه مسار مطلق — المسار الن��بي لازم يفضل');
  assert.ok(/fetch\('data\.json'\)/.test(idx),
    'admin/index.html لازم يقرأ data.json بمسار نسبي');
  assert.ok(/location\.href='users\.html'/.test(idx),
    'admin/index.html لازم يربط users.html بمسار نسبي');
});

test('🧹 /admin بيرجّع اللوحة (مش 404) والمسارات النسبية صح', () => {
  const w = fs.readFileSync(path.join(ROOT, 'worker.js'), 'utf8');
  /* 📌 '/admin' ⇒ 302 لـ'/admin/' ⇒ المسارات النسبية بتتحسب صح */
  assert.ok(/status: 302/.test(w) && /new URL\('\/admin\/', url\)/.test(w),
    'worker.js مفيهوش إعادة توجيه (302) من /admin لـ/admin/');
  /* 📌 '/admin/' ⇒ '/admin/index.html' (عشان html_handling=none) */
  assert.ok(/new URL\('\/admin\/index\.html', url\)/.test(w),
    'worker.js مفيهوش توجيه لـ/admin/ ⇒ /admin/index.html');
});
