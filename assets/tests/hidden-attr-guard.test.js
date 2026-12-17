/* ═══════════════════════════════════════════════════════════════════
   حارس سمة hidden — جولة ٢٣ (١٧ ديسمبر ٢٠٢٦)
   ───────────────────────────────────────────────────────────────────
   القصة: عناصر HTML عليها سمة hidden بتتخفي بس القاعدة [hidden]{display:none}
   بتاعة المتصفح (UA) بس أي قاعدة display في CSS بت authorship بتكسرها.
   ⇒ «مفيش نتائج مطابقة» في صفحة الفلتر كانت بتظهر فوق ٤٠ سهم شغّالين،
     وزر «عرض المزيد (٠ باقي)» كان بيفضل ظاهر وهو مخفي في الـDOM.
   📌 الحل: قاعدة عالمية [hidden]{display:none !important} في octa-tokens.css
     (الملف اللي بتحمّله كل صفحة فيها CSS خارجي).
   ⛔ الحارس ده بيمنع رجوع العيب + بيمنع إن أي قاعدة component تعمل
      display بـ !important وتتخطى القاعدة العالمية.
   ═══════════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const ASSETS = path.join(ROOT, 'assets');
const TOKENS = path.join(ASSETS, 'octa-tokens.css');

const HTML_FILES = ['index.html', 'market.html', 'gate.html', 'reset.html',
  'admin/index.html', 'admin/users.html'];

/*Css */
function parseCss(text) {
  const clean = text.replace(/\/\*[\s\S]*?\*\//g, '');
  const out = [];
  let buf = '', stack = [];
  for (const ch of clean) {
    if (ch === '{') { stack.push(buf.trim()); buf = ''; }
    else if (ch === '}') {
      const sel = stack.pop() || '';
      const body = buf.trim();
      buf = '';
      if (body && sel && !sel.startsWith('@')) out.push({ sel, body });
    } else buf += ch;
  }
  return out;
}

const cssFiles = fs.readdirSync(ASSETS).filter(f => f.endsWith('.css'));
const rules = [];
for (const f of cssFiles) {
  const txt = fs.readFileSync(path.join(ASSETS, f), 'utf8');
  for (const r of parseCss(txt)) rules.push({ file: 'assets/' + f, sel: r.sel, body: r.body });
}

const GLOBAL_SEL = '[hidden]';
const isGlobalHiddenRule = (r) =>
  r.sel.split(',').some(s => s.trim() === GLOBAL_SEL) &&
  /display\s*:\s*none\s*!important/.test(r.body);

test('القاعدة العالمية [hidden] موجودة بـ !important في octa-tokens.css', () => {
  const txt = fs.readFileSync(TOKENS, 'utf8');
  const found = parseCss(txt).some(isGlobalHiddenRule);
  assert.ok(found,
    'مفيش قاعدة [hidden]{display:none !important} في assets/octa-tokens.css\n' +
    '⇒ أي عنصر عليه hidden ممكن يظهر تاني لو أي CSS فيه display.');
});

test('مفيش قاعدة display بـ !important تتفوق على القاعدة العالمية', () => {
  const hiddenEls = [];
  for (const hf of HTML_FILES) {
    const p = path.join(ROOT, hf);
    if (!fs.existsSync(p)) continue;
    const txt = fs.readFileSync(p, 'utf8');
    const re = /<([a-zA-Z][\w-]*)([^>]*\bhidden\b[^>]*)>/g;
    let m;
    while ((m = re.exec(txt))) {
      const attrs = m[2];
      const id = (attrs.match(/id="([^"]+)"/) || [])[1];
      const cls = (attrs.match(/class="([^"]+)"/) || [])[1];
      hiddenEls.push({
        file: hf,
        id: id || '',
        classes: cls ? cls.split(/\s+/) : []
      });
    }
  }
  assert.ok(hiddenEls.length > 0, 'مفيش عناصر hidden في HTML — الحارس محتاج مراجعة');

  const bad = [];
  for (const r of rules) {
    if (!/display\s*:[^;]*!important/.test(r.body)) continue;
    if (r.sel.includes('[hidden]')) continue;
    for (const el of hiddenEls) {
      const tokens = [];
      if (el.id) tokens.push('#' + el.id);
      el.classes.forEach(c => tokens.push('.' + c));
      const hit = tokens.some(tk => new RegExp('(^|[^\\w-])' + tk + '([^\\w-]|$)').test(r.sel));
      if (hit) bad.push(el.file + ' × ' + r.file + ' ⇒ ' + r.sel.slice(0, 80));
    }
  }
  assert.deepStrictEqual(bad, [],
    'قواعد display بـ !important على عناصر hidden بتتكسر مع القاعدة العالمية:\n' + bad.join('\n'));
});

test('كل صفحة فيها عناصر hidden بتحمّل CSS فيه القاعدة العالمية', () => {
  const missing = [];
  for (const hf of HTML_FILES) {
    const p = path.join(ROOT, hf);
    if (!fs.existsSync(p)) continue;
    const txt = fs.readFileSync(p, 'utf8');
    if (!/\bhidden\b[^>]*>/.test(txt)) continue;
    const links = [...txt.matchAll(/<link[^>]*href="([^"]+\.css[^"]*)"/g)].map(m => m[1]);
    if (!links.length) continue;
    const hasGlobal = links.some(href => {
      const f = path.join(ROOT, href.replace(/^\//, '').split('?')[0]);
      if (!fs.existsSync(f)) return false;
      return parseCss(fs.readFileSync(f, 'utf8')).some(isGlobalHiddenRule);
    });
    if (!hasGlobal) missing.push(hf + ' ⇒ ' + links.join(' , '));
  }
  assert.deepStrictEqual(missing, [],
    'صفحات فيها عناصر hidden من غير CSS فيه القاعدة العالمية:\n' + missing.join('\n'));
});
