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
  'toggleMobileTools', 'updateEnginePriceBox',
  /* ── جولة ٢٠ (١٧ ديسمبر ٢٠٢٦): دفعة تانية ──
     📌 القياس: كل اسم في القايمة دي كان ليه ظهور واحد بس في كل
        ملفات الكود (JS + HTML) ⇒ تعريف بلا نداء ولا string literal.
     📌 ٦٦ تعريف في ٢٢ ملف اتشالوا + ملفين كاملين (مكتبة المؤشرات
        وجسر هالان) اتشالوا. */
  '__alphaState', 'OCTA_HITS', '__octaMktLast', 'PICK_HINT_T',
  '__octaNav', 'octaCopyOpen', 'octaCopyClose', 'octaCopyMount',
  'ENGINE_BARS', 'EGX_COLS', 'updateCompareTVWidgets', 'TM_LABEL',
  'screenerMarket', 'ENGINE_AXES_UNUSED_GUARD', 'ENGINE_AXES',
  'renderDecision', 'withEbitda', 'NZ_FV', 'nzAxisRow', 'bioOn',
  'OCTAAuthFail', 'openEgyGold', 'OCTAGOLDCOPY', 'safeTime',
  'DIV_DATA', 'DIV_FILTERS', 'DIV_SORT', 'DIV_LOADING', 'daysUntil',
  'statusBadge', 'typeBadge', 'valueCell', 'yieldCell', 'LOGO_HAVE',
  'armS', 'tvSearch', 'tvKey', 'OS_LIGHT', 'ssSearch', 'ssKey',
  'GA_WANT', 'PAR', 'OCTA_ORDER', 'GRPS', 'GRPS_O', 'scGrp', 'scGrpO',
  'scSel', 'scInp', 'CUR_RATE', 'sbOpenBtn', 'OCTAAuthFailShown',
  'avVol', 'OCTAStats', 'usArmBuilders', 'REGIME_AR', 'SC_AR',
  'watchIsOn', 'watchToggle', 'watchSave'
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
    'admin/index.html لسه فيه مسار مطلق — المسار النسبي لازم يفضل');
  assert.ok(/fetch\('data\.json'\)/.test(idx),
    'admin/index.html لازم يقرأ data.json بمسار نسبي');
  assert.ok(/location\.href='users\.html'/.test(idx),
    'admin/index.html لازم يربط users.html بمسار نسبي');
});


test('🧹 مفيش ملف JS ميت (مش متحمّل في أي صفحة)', () => {
  /* 📌 القصة: assets/js/octa-indicators.js (35 ك.ب) كان في الريبو
     من أكتوبر بس مفيش أي صفحة بتحمّله (الوسم اتشال في مزامنة) ⇒
     كود ميت بيتنشر مع كل نسخة. الحارس ده بيمنع رجوعه.
     📌 نفس الحاجة لمكتبة المؤشرات ولجسر هالان (اتشالوا جولة ٢٠). */
  const HTML = ['index.html', 'market.html', 'gate.html', 'reset.html',
    'admin/index.html', 'admin/users.html', 'assets/chart.html'];
  const corpus = HTML.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8'))
    .concat(fs.readdirSync(JS_DIR).filter(n => n.endsWith('.js'))
      .map(n => fs.readFileSync(path.join(JS_DIR, n), 'utf8')))
    .join('\n');
  const dead = fs.readdirSync(JS_DIR)
    .filter(n => n.endsWith('.js'))
    .filter(n => !corpus.includes(n));
  assert.deepEqual(dead, [], 'ملفات JS مش متحمّلة في أي صفحة:\n' + dead.join('\n'));
});

test('🧹 جسر هالان القديم مش راجع (عامل halan-feed بيملّي الـKV)', () => {
  assert.ok(!fs.existsSync(path.join(ROOT, 'halan-bridge.js')),
    'halan-bridge.js رجع تاني — اتقفل بعد ما الـKV بقى المصدر الوحيد');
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
