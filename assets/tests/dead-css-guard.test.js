/* ═══════════════════════════════════════════════════════════════════
   حارس الكلاسات الميتة في CSS — جولة ٢١ (١٧ ديسمبر ٢٠٢٦)
   ───────────────────────────────────────────────────────────────
   القصة: assets/octa.css كان فيه ١١٦ كلاس ميت (قواعد CSS كاملة مفيش
   أي HTML/JS بيستخدمها) = ٣١ ك.ب بتتنزّل مع كل تحميل.
   قواعد مركّبة (شيلها يغيّر المطابقة ⇒ اتسابت). (٠ تطابق)،
   ومفيش تركيب ديناميكي بالاسم ده (اتراجع بالبحث عن النمط ده).
   ومفيش تركيب ديناميكي بالاسم ده.، والحارس ده بيمنع رجوعها.
   ⛔ لو محتاج كلاس ⇒ اكتبه في HTML/JS الأول وبعدين سيبه.
   ═══════════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');

const DEAD = [
  'af-back', 'arms-radar', 'bb-card', 'bb-center', 'bb-sub',
  'bp5-goals', 'bp5-h', 'bp5-nm', 'bp5-pr', 'compare-picker',
  'compare-pickers', 'compare-table', 'compare-tv-card', 'compare-tv-title', 'dc-stocks',
  'df-chips', 'df-group', 'di-amount', 'di-date', 'di-left',
  'di-yield', 'div-company', 'div-filters', 'div-last-close', 'div-logo-slot',
  'div-name', 'div-stat-sub', 'div-table-wrap', 'div-tv-btn', 'div-val-cash',
  'div-val-stock', 'div-yield', 'div-yield-na', 'dividend-item', 'dividend-list',
  'ds-badge', 'ds-empty', 'ds-info', 'ds-name', 'ds-p',
  'ds-price', 'ds-results', 'engine-price-box', 'engine-stock-logo', 'engine-stock-row-icon',
  'fz-hc-ax', 'fz-hc-fv', 'fz-hc-p', 'fz-hc-why', 'fz-hero-w',
  'g-l', 'heatmap-grid', 'hm-sector', 'live-tick', 'mbig',
  'nav-inner', 'ob-demo', 'oc-disc-f', 'octa-why-bg', 'octa-why-shut',
  'octa-why-wrap', 'omb', 'pick-card', 'pick-card-add', 'pick-card-hd',
  'pick-cards', 'pick-code', 'pick-hint', 'pick-mets', 'pick-n',
  'pick-px', 'pick-rm', 'pick-sect', 'pick-suggest', 'pick-sum-h',
  'pick-when', 'pick-why', 'price-main', 'price-meta', 'price-name',
  'price-symbol', 'price-value', 'pt-quick-h', 'quote-author', 'quote-card',
  'quote-mark', 'quote-text', 'r-ico', 'r-num', 'r-stat',
  'radar-card', 'rights', 'row-label', 'screener-hero', 'screener-tabs',
  'srch-h', 'srch-s', 'ss-badge', 'ss-c', 'ss-code',
  'ss-hint', 'ss-ico', 'ss-info', 'ss-input', 'ss-input-wrap',
  'ss-name', 'ss-p', 'ss-price', 'ticker-row', 'tkm-c',
  'tkm-n', 'tkm-v', 'tm-change', 'top-mover-row', 'top-movers-tabs',
  'uc-tabs',
];

function cssFiles() {
  const out = [];
  for (const rel of ['assets/octa.css', 'assets/css']) {
    const p = path.join(ROOT, rel);
    if (!fs.existsSync(p)) continue;
    if (fs.statSync(p).isDirectory()) {
      for (const n of fs.readdirSync(p)) {
        if (n.endsWith('.css')) out.push(path.join(p, n));
      }
    } else out.push(p);
  }
  return out;
}

/* ⛔ بحث حرفي (من غير regex) — عشان ما نلخبطش في أسماء فيها رموز */
function usesClass(txt, name) {
  const needle = '.' + name;
  let i = txt.indexOf(needle);
  while (i !== -1) {
    const next = txt.charAt(i + needle.length);
    if (!next || !/[A-Za-z0-9_-]/.test(next)) return true;
    i = txt.indexOf(needle, i + 1);
  }
  return false;
}

test('🧹 مفيش كلاس ميت راجع في CSS', () => {
  const files = cssFiles();
  assert.ok(files.length > 0, 'مفيش ملفات CSS');
  const bad = [];
  for (const f of files) {
    const rel = path.relative(ROOT, f);
    const txt = fs.readFileSync(f, 'utf8');
    for (const name of DEAD) {
      if (usesClass(txt, name)) bad.push(rel + ' → .' + name);
    }
  }
  assert.deepEqual(bad, [], '⛔ كلاسات ميتة رجعت في CSS:\n' + bad.join('\n'),
    'الكميات: ' + DEAD.length);
});
