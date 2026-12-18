/* ═══════════════════════════════════════════════════════════════════
   حارس كارت «أعلى 10» — جولة ٢٨ (١٨ ديسمبر ٢٠٢٦)
   ───────────────────────────────────────────────────────────────────
   📌 البند F-084: commit bb0ee1a (ترتيب أولوية الطلبات) عدّل
      renderTopMovers في assets/js/octa-core.js:
        · فرع «يوم» بقى يقرأ /api/rank (من غير /api/prices).
        · حالة السوق بقت من الساعة المحلية (tmPhaseLocal).
      وفي نفس التعديل اتكتب سطر الكاش وكان بيقرأ
      المتغير data — بس data متعرّف جوه فرع الـelse بس:
        const data = await res.json();   ← جوه الـelse
      ⇒ في فترة «يوم» (الافتراضية — TM_PERIOD = 'change')
        المتغير data مش موجود ⇒ ReferenceError: data is not defined
      ⇒ الـcatch كان بيمسك الخطأ ⇒ الكارت بيطلع «⚠️ فشل الاتصال»
        بدل قائمة أعلى/أسفل الأسهم.

   📌 ليه الفحص الحي ما كشفش ده:
      · فحص الصفحة العامة (market.html) مش بيفتح التطبيق.
      · التطبيق (index.html) محمي بجلسة ⇒ ٤٠١ للزائر المجهول.
      ⇒ الخطأ كان مخفي لحد ما اتقرا الكود سطر سطر.

   📌 الاختبار ده بيشغّل renderTopMovers فعليا (في بيئة معزولة)
      ويشوف إن الأرقام بتترسم و phase بيتحسب — مش بيقع.
   ═══════════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');
const CORE = fs.readFileSync(path.join(ROOT, 'assets/js/octa-core.js'), 'utf8');
const BT = String.fromCharCode(96);

/* 📌 طالع الدالة بقوسين متوازنين (مش regex) ⇒ مفيش قصّ في النص */
function extractFn(src, name) {
  let start = src.indexOf('function ' + name + '(');
  if (start < 0) return null;
  /* لو الدالة async نبدأ من كلمة async (مش من function) */
  if (/async\s+$/.test(src.slice(Math.max(0, start - 6), start))) start -= 6;
  const open = src.indexOf('{', src.indexOf('(', start));
  let depth = 0, i = open, quote = null;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === BT) { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  return null;
}

/* 📌 شيل التعليقات ⇒ مانتحملش نص التوضيح بتاعنا كأنه كود */
function stripComments(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ' ');
}

/* 📌 طالع آخر قوس يسيق قسم الـelse (النص اللي بعده = الذيل المشترك) */
function tailAfterElse(body) {
  const elseIdx = body.indexOf('} else {');
  if (elseIdx < 0) return null;
  let depth = 0;
  for (let i = elseIdx + 1; i < body.length; i++) {
    const ch = body[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return body.slice(i + 1);
    }
  }
  return null;
}

/* ═══ ١) فحص المصدر: مفيش مرجع لـdata في الذيل المشترك ═══ */
test('كاش كارت أعلى 10 ما يعتمدش على متغير من فرع تاني', () => {
  const raw = extractFn(CORE, 'renderTopMovers');
  assert.ok(raw, 'مالقيناش renderTopMovers في octa-core.js');
  const body = stripComments(raw);

  assert.ok(/const data\s*=/.test(body),
    'مالقيناش const data = ... جوه renderTopMovers');

  assert.ok(!/phase:\s*data\.market_phase/.test(body),
    'TM_CACHE لسه بيقرأ data.market_phase — data متعرّف في فرع الـelse بس');

  const tail = tailAfterElse(body);
  assert.ok(tail !== null, 'مالقيناش الذيل المشترك بعد فرع الـelse');
  assert.ok(!/\bdata\b/.test(tail),
    'الذيل المشترك (بعد فرع الـelse) بيستخدم data —ReferenceError وقت التشغيل');
});

/* ═══ ٢) تشغيل فعلي: الكارت لازم يرسم الأرقام وismaticعش ═══ */
test('renderTopMovers بترسم الأرقام في فترة «يوم» (من غير ReferenceError)', () => {
  const gainers = Array.from({ length: 12 }, (_, i) => ({
    code: 'EGX' + (i + 1), name: 'شركة ' + (i + 1),
    price: 10 + i, change: 5 - i * 0.5, sector: 'banks'
  }));

  const els = {};
  ['tm-gainers-list', 'tm-losers-list', 'tm-phase', 'tm-time'].forEach((id) => {
    els[id] = { id, innerHTML: '', textContent: '' };
  });

  let fetched = null;
  const sandbox = {
    document: { getElementById: (id) => els[id] || null },
    EGXClock: {
      state: () => ({ open: true, t: 'تداول مستمر' }),
      weekend: () => false
    },
    OCTA_API: '',
    TM_PERIOD: 'change',
    TM_PHASE: { open: 'مفتوح', pre: 'قبل الفتح', closed: 'مقفول', weekend: 'ويك إند' },
    dedupe: (list) => {
      const seen = new Set(); const out = [];
      for (const s of (list || [])) {
        if (!s || !s.code) continue;
        if (seen.has(s.code)) continue;
        seen.add(s.code); out.push(s);
      }
      return out;
    },
    tmRow: (s) => '<div class="tm-item">' + s.code + '</div>',
    stockLogo: () => '',
    tmPhaseLocal: () => 'open',
    analyzeStock: () => {},
    switchPage: () => {},
    fetch: async (u) => {
      fetched = u;
      return { ok: true, json: async () => ({ results: gainers }) };
    },
    console: { warn: () => {}, error: () => {}, log: () => {} },
    Number, Date, Math, JSON, String, Array, Object, isNaN, parseInt, parseFloat
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  const fnSrc = extractFn(CORE, 'renderTopMovers');
  const renderTopMovers = vm.runInContext('(' + fnSrc + ')', ctx);

  return renderTopMovers().then(() => {
    assert.ok(fetched && fetched.indexOf('/api/rank') >= 0,
      'فترة «يوم» لازم تقرأ /api/rank (مش /api/prices) — اللي اتطلب: ' + fetched);
    assert.ok(els['tm-gainers-list'].innerHTML.indexOf('tm-item') >= 0,
      'كارت أعلى الأسهم اترسم أو فاضي — نصوص: ' + els['tm-gainers-list'].innerHTML.slice(0, 120));
    assert.ok(els['tm-gainers-list'].innerHTML.indexOf('فشل الاتصال') < 0,
      'الكارت وقع في catch (فشل الاتصال) — فيه خطأ جوه renderTopMovers');
    assert.ok(els['tm-losers-list'].innerHTML.indexOf('tm-item') >= 0,
      'كارت أدنى الأسهم اترسم أو فاضي');
    assert.ok(els['tm-phase'].textContent.indexOf('مفتوح') >= 0,
      'حالة السوق ما اتحسبتش — نصوص: ' + els['tm-phase'].textContent);
    assert.ok(sandbox.TM_CACHE && sandbox.TM_CACHE.gainers.length === 10,
      'TM_CACHE ما اتسجلش صح');
    assert.ok(sandbox.TM_CACHE.phase === 'open',
      'phase في الكاش لازم يكون phase المحسوب — اللي اتسجل: ' + sandbox.TM_CACHE.phase);
  });
});
