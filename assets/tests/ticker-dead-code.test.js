/* ══════════════════════════════════════════════════════════════
   حارس الشريط المتحرك — مفيش طلب كل دقيقة من غير فايدة (F-057)
   ──────────────────────────────────────────────────────────────
   القصة: شريط ticker-wrap اتشال من ملف HTML في 17 أكتوبر 2026
   ⇒ عناصر tickerCtl و tickerTape و tickerRow مبقتش موجودة.
   بس الكود فضل شغال: loadTicker كان بيندفع /api/ticker كل 60 ثانية
   و renderTicker كان بيكتب في عناصر مش موجودة ⇒ طلب لا نهائي
   من غير أي فايدة على الشاشة.
   الحل: الكود اتشال. الحارس ده بيمنع رجوعه.
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const JS_DIR = path.join(ROOT, 'assets/js');
const PAGES = fs.readFileSync(path.join(JS_DIR, 'octa-pages.js'), 'utf8');
const CORE = fs.readFileSync(path.join(JS_DIR, 'octa-core.js'), 'utf8');
const HTML_FILES = ['index.html', 'market.html', 'gate.html']
  .map(f => path.join(ROOT, f))
  .filter(f => fs.existsSync(f));

test('كود الشريط المتحرك الميت مش موجود', () => {
  const dead = [
    [/let TICKER_PAUSED/, 'TICKER_PAUSED'],
    [/let TICKER_DATA/, 'TICKER_DATA'],
    [/function toggleTicker/, 'toggleTicker'],
    [/function renderTicker/, 'renderTicker'],
    [/function loadTicker/, 'loadTicker'],
    [/const TICKER_WANT/, 'TICKER_WANT'],
    [/function initMarketTicker/, 'initMarketTicker'],
  ];
  for (const [re, name] of dead) {
    assert.ok(!re.test(PAGES), 'octa-pages.js لسه فيه ' + name);
  }
  assert.ok(!/loadTicker/.test(CORE), 'octa-core.js لسه فيه loadTicker');
  assert.ok(!/TICKER_PAUSED/.test(CORE), 'octa-core.js لسه فيه TICKER_PAUSED');
});

test('مفيش عنصر ticker ميت في أي صفحة', () => {
  for (const f of HTML_FILES) {
    const html = fs.readFileSync(f, 'utf8');
    assert.ok(!/id="ticker(Row|Tape|Ctl)"/.test(html),
      path.basename(f) + ' لسه فيها عنصر ticker ميت');
  }
  for (const name of fs.readdirSync(JS_DIR)) {
    if (!name.endsWith('.js')) continue;
    const src = fs.readFileSync(path.join(JS_DIR, name), 'utf8');
    assert.ok(!/getElementById\('(tickerRow|tickerTape|tickerCtl)'\)/.test(src),
      name + ' بيكتب في عنصر ticker مش موجود');
  }
});

test('مفيش استطلاع دائم على /api/ticker', () => {
  const all = [PAGES, CORE].join('\n');
  assert.ok(!/setInterval\([^)]*api\/ticker/.test(all),
    'فيه setInterval بيعمل poll على /api/ticker');
});
