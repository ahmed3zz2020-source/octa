/* ============================================================
   حارس الجلسة والطلبات المحمية — جولة ٣٣ (١٨ ديسمبر ٢٠٢٦)
   ------------------------------------------------------------
   البند F-091: زائر بلا جلسة كان بيولّد طلبات محمية للأبد:
   · fetchAiAnalysis: إعادة محاولة لا نهائية (التعليق بيقول «مرة
     واحدة بعد ٣ ثواني» بس الكود كان بيعيد الجدولة للأبد)
     ⇒ طلب /api/analyze كل ٣ ثواني.
   · armMarket: إعادة بناء كل ٧ ثواني للأبد ⇒ ٣ طلبات كل ٧ ثواني.
   · مراقب الـ٨ ثواني في octa-app.js: بيعيد البناء وهو زائر.
   · كارت الذهب: طلب كل ٢٠ ثانية وهو زائر.
   الحل: كل نداء على مسار محمي يتقفل على وجود جلسة
   (octaHasSession)، وسقف محاولات محدود، وإعادة التشغيل بعد
   الدخول (حدث octa:authed) عشان المستخدم المسجّل ما يتأثرش.
   ============================================================ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const AUTH = read('assets/js/octa-auth.js');
const CORE = read('assets/js/octa-core.js');
const PAGES = read('assets/js/octa-pages.js');
const APP = read('assets/js/octa-app.js');
const GOLD = read('assets/js/octa-gold.js');

const BT = String.fromCharCode(96);

/* 📌 طالع الدالة بقوسين متوازنين (مش regex) ⇒ مفيش قصّ في النص */
function extractFn(src, name) {
  let start = src.indexOf('function ' + name + '(');
  if (start < 0) return null;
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

/* 📌 تشغيل fetchAiAnalysis في بيئة معزولة وتتبّع المؤقّتات */
function runEngine(hasSession) {
  const raw = extractFn(CORE, 'fetchAiAnalysis');
  assert.ok(raw, 'مالقيناش fetchAiAnalysis في octa-core.js');
  const timers = [];
  const state = { fetches: 0 };
  const ctx = {
    console: { log() {}, warn() {}, error() {} },
    JSON, Error, Promise, Date, Math, String, Number, Object, Array,
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    clearTimeout: () => {},
    OCTA_API: '',
    currentEngineSymbol: 'COMI',
    renderAiLoading: () => {},
    renderAiError: () => {},
    renderAiResult: () => {},
    fetch: () => {
      state.fetches++;
      return Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({}) });
    },
  };
  ctx.window = ctx;
  ctx.octaHasSession = () => hasSession;
  vm.createContext(ctx);
  vm.runInContext(
    'let AI_LOADING = false; let _aiRetryFor = ""; let _aiRetryCount = 0; const AI_RETRY_MAX = 1;\n' +
    raw + '\nglobalThis.__call = fetchAiAnalysis;', ctx);
  return { ctx, timers, state };
}

test('الجلسة: مساعد واحد متاح لكل الملفات', () => {
  assert.ok(/function hasSession\s*\(\)/.test(AUTH), 'مفيش hasSession في octa-auth.js');
  assert.ok(/window\.octaHasSession\s*=\s*hasSession/.test(AUTH), 'مفيش window.octaHasSession');
  assert.ok(/hasSession:\s*hasSession/.test(AUTH), 'OCTAAuth.hasSession مش متسجّل');
});

test('المحرك: إعادة المحاولة متقيّدة بسقف واحد', () => {
  const raw = extractFn(CORE, 'fetchAiAnalysis');
  assert.ok(raw, 'مالقيناش fetchAiAnalysis في octa-core.js');
  assert.ok(/AI_RETRY_MAX/.test(raw), 'مفيش سقف AI_RETRY_MAX جوه fetchAiAnalysis');
  assert.ok(/_aiRetryCount\s*<\s*AI_RETRY_MAX/.test(raw), 'إعادة المحاولة مش متقيّدة بالسقف');
  assert.ok(/octaHasSession/.test(raw), 'fetchAiAnalysis مش متقيّد بوجود الجلسة');
});

test('المحرك: فشل متتالي بيطلب مرتين بس (سلوك فعلي)', async () => {
  const { ctx, timers, state } = runEngine(true);
  await ctx.__call('COMI');
  assert.equal(state.fetches, 1, 'المحاولة الأولى لازم تطلب مرة واحدة');
  assert.equal(timers.length, 1, 'المحاولة الأولى لازمجدولة محاولة واحدة بس');
  await timers[0]();
  await new Promise((r) => setImmediate(r));
  assert.equal(state.fetches, 2, 'المحاولة التانية لازم تطلب');
  assert.equal(timers.length, 1, 'بعد فشل المحاولة التانية مفيش جدولة جديدة');
});

test('المحرك: زائر بلا جلسة مفيشش طلب خالص', async () => {
  const { ctx, timers, state } = runEngine(false);
  await ctx.__call('COMI');
  assert.equal(state.fetches, 0, 'ما ينفعش نطلب مسار محمي من غير جلسة');
  assert.equal(timers.length, 0, 'ما ينفعش نجدول إعادة محاولة لزائر');
});

test('سوق الأذرع: إعادة البناء بسقف محاولات ومتقفلة بوجود الجلسة', () => {
  const raw = extractFn(PAGES, '_armMarketRun');
  assert.ok(raw, 'مالقيناش _armMarketRun في octa-pages.js');
  assert.ok(/ARM_MARKET_MAX_RETRY/.test(raw), 'مفيش سقف ARM_MARKET_MAX_RETRY');
  assert.ok(/octaHasSession/.test(raw), 'إعادة البناء مش متقيّدة بوجود الجلسة');
  assert.ok(/const ARM_MARKET_MAX_RETRY = \d+/.test(PAGES), 'السقف نفسه مش معرّف');
});

test('المراقب والذهب: متقفلين من غير جلسة', () => {
  const mStart = APP.indexOf('setInterval(function () {');
  assert.ok(mStart > 0, 'مالقيناش المراقب في octa-app.js');
  assert.ok(APP.indexOf('octaHasSession', mStart) > mStart, 'المراقب مش متقيّد بوجود الجلسة');
  const goldTick = extractFn(GOLD, 'tick');
  assert.ok(goldTick, 'مالقيناش tick في octa-gold.js');
  assert.ok(/octaHasSession/.test(goldTick), 'كارت الذهب مش متقيّد بوجود الجلسة');
});

test('بعد الدخول: المحرك بيرجع يشتغل (المستخدم المسجّل ما يتأثرش)', () => {
  const idx = CORE.indexOf("document.addEventListener('octa:authed'");
  assert.ok(idx > 0, 'مفيش مستمع octa:authed في octa-core.js');
  const chunk = CORE.slice(idx, idx + 1600);
  assert.ok(/renderEngine/.test(chunk), 'المحرك مش بيتعاد تشغيله بعد الدخول');
  assert.ok(/octaHasSession/.test(read('assets/js/octa-auth.js')), 'مساعد الجلسة مفقود');
});
