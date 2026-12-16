/* ══════════════════════════════════════════════════════════════
   حارس خريطة الأصول/القطاعات الميتة — F-058 (١٧ ديسمبر ٢٠٢٦)
   ──────────────────────────────────────────────────────────────
   القصة: خريطة الأصول (الذهب/الدولار/النفط) وخريطة القطاعات الحرارية
   ومقالة «إزاي الأصول بتأثر على بعض» كانت في octa-pages.js من زمان
   بس مفيش أي نداء ليها ⇒ كود ميت بياخد حجم وبيضلّك فيه.
   الفحص بالـgrep (١٧ ديسمبر ٢٠٢٦): صفر نداء خارج التعريف نفسه.
   الحل: الكود والـCSS بتاعه اتشالوا. الحارس ده بيمنع رجوعه.
   ══════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const JS_DIR = path.join(ROOT, 'assets/js');
const DEAD_FN = ['ASSET_META', 'heatColor', 'buildAssetHeatmap',
  'buildAssetArticle', 'buildSectorHeatmap', 'sectorColor'];
const DEAD_CLS = ['heat-grid', 'heat-cell', 'hc-n', 'hc-v', 'hc-c', 'hc-s',
  'heat-scale', 'heat-scale-bar', 'read-box', 'read-h', 'read-p',
  'read-rel', 'rr-a', 'rr-t'];
const HTML_FILES = ['index.html', 'market.html', 'gate.html', 'assets/chart.html',
  'assets/reset.html', 'reset.html']
  .map(f => path.join(ROOT, f))
  .filter(f => fs.existsSync(f));

function cssFiles() {
  const out = [];
  for (const rel of ['assets/octa.css', 'assets/css']) {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p)) continue;
    if (fs.statSync(p).isDirectory()) {
      for (const n of fs.readdirSync(p)) {
        if (n.endsWith('.css')) out.push(path.join(p, n));
      }
    } else {
      out.push(p);
    }
  }
  return out;
}

test('دوال خريطة الأصول/القطاعات الميتة مش موجودة', () => {
  for (const name of fs.readdirSync(JS_DIR)) {
    if (!name.endsWith('.js')) continue;
    const src = fs.readFileSync(path.join(JS_DIR, name), 'utf8');
    for (const fn of DEAD_FN) {
      assert.ok(!src.includes(fn), name + ' لسه فيه ' + fn);
    }
  }
});

test('كلاسات الخريطة الحرارية الميتة مش موجودة في CSS', () => {
  for (const f of cssFiles()) {
    const css = fs.readFileSync(f, 'utf8');
    for (const c of DEAD_CLS) {
      assert.ok(!css.includes('.' + c), path.basename(f) + ' لسه فيه .' + c);
    }
  }
});

test('مفيش صفحة بتستخدم كلاسات الخريطة الميتة', () => {
  for (const f of HTML_FILES) {
    const html = fs.readFileSync(f, 'utf8');
    for (const c of DEAD_CLS) {
      assert.ok(!html.includes(c), path.basename(f) + ' لسه فيه كلاس ' + c);
    }
  }
});
