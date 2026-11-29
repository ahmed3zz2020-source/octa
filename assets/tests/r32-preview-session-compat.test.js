/* ═══════════════════════════════════════════════════════════════════════
   🔐 R32-e4 · توافق جلسة المعاينة ⭐ — فيWorker ⭐
   ───────────────────────────────────────────────────────────────────────
   📌 المطلوب ⭐: الـworker في المعاينة كان بيخزّن **الحكم السالب** ⭐
      (جلسة مرفوضة ⭐) **٣٠ ثانية** ⭐ ⇒ لو الجلسة اتقفلت بعد ثانية ⭐
      ⇒ العامل بيرفض تاني ⭐ ٣٠ ثانية ⭐ ⇒ ⇒ ⇒ رحلة المعاينة بتتعطّل ⭐
      ⇒ ⇒ ⇒ عرض «3/32» ⭐ ⇒ ⇒ ⇒ السبب مش في الكود ⭐.

   📌 الحل ⭐: في **المعاينة بس** ⭐ ⇒ مدد الحكم السالب **٣ ثوانٍ** ⭐
      ⇒ ⇒ ⇒ الإنتاج **زي ما هو** ⭐ (٣٠ ثانية ⭐ ما اتغيّرش ⭐).

   📌 الاختبار ⭐: بيقرأ المصدر الحقيقي ⭐ وبينفّذ **تعبير الاختيار** ⭐
      جوه معرّف ⭐ ⇒ ⇒ ⇒ سلوك مش نص ⭐ (السلوك مش مربوط بنص ⭐).
   📌 التشغيل: node --test assets/tests/r32-preview-session-compat.test.js
   ⛔ مافيش أسرار ⭐ · ⛔ مافيش كتابة ⭐
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const ROOT = process.env.OCTA_FE_ROOT || path.resolve(__dirname, '..', '..');
const SRC = fs.readFileSync(path.join(ROOT, 'worker.js'), 'utf8');

function constOf(name) {
  const m = SRC.match(new RegExp('const\\s+' + name + '\\s*=\\s*(\\d+)'));
  assert.ok(m, 'العقدة ' + name + ' مش موجودة في worker.js');
  return parseInt(m[1], 10);
}

/* ⭐ استخراج كتلة اختيار المدد ⭐ (من isPreview لآخر سطر في ttl) ⭐ */
function ttlBlock() {
  const i = SRC.indexOf('const ttl = v.ok ?');
  assert.ok(i > 0, 'تعبير اختيار المدد مش موجود في worker.js');
  /* نرجع للوراية لبداية isPreview ⭐ */
  const j = SRC.lastIndexOf('const isPreview', i);
  assert.ok(j > 0 && j < i, 'سطر isPreview مش موجود قبل اختيار المدد');
  /* نمسح الأقواس لحد السطر الفاصل ⭐ */
  let depth = 0, end = -1;
  for (let k = i; k < SRC.length; k++) {
    const c = SRC[k];
    if (c === '(') depth++;
    else if (c === ')') { depth--; if (depth === 0) { const semi = SRC.indexOf(';', k); end = semi > 0 ? semi + 1 : k + 1; break; } }
  }
  assert.ok(end > 0, 'مش قادرين نحدّد نهاية تعبير اختيار المدد');
  return SRC.slice(j, end);
}

const OK_TTL = constOf('SESSION_OK_TTL_MS');
const NO_TTL = constOf('SESSION_NO_TTL_MS');
const NO_TTL_PREVIEW = constOf('SESSION_NO_TTL_MS_PREVIEW');

/* ⭐⭐⭐ منطق الاختيار الحقيقي ⭐ من المصدر ⭐ (سلوك ⭐ مش نص ⭐) */
function chooseTtl(v, env) {
  const body = ttlBlock();
  const fn = new Function('v', 'env',
    'SESSION_OK_TTL_MS', 'SESSION_NO_TTL_MS', 'SESSION_NO_TTL_MS_PREVIEW',
    body + '\nreturn ttl;');
  return fn(v, env, OK_TTL, NO_TTL, NO_TTL_PREVIEW);
}

const PROD_ENV = {};                                        /* ⛔ إنتاج ⭐ */
const PREVIEW_ENV = { OCTA_PREVIEW_SELF_API: 'on' };       /* ⭐ معاينة ⭐ */

test('R32-e4 · الإنتاج: مدد الحكم السالب ٣٠ ثانية زي ما هو ⭐', () => {
  assert.equal(NO_TTL, 30000, 'مدد الحكم السالب في الإنتاج اتغيّر ⭐ — ⛔ ممنوع');
  assert.equal(OK_TTL, 300000, 'مدد الحكم الصالح اتغيّر ⭐ — ⛔ ممنوع');
  assert.equal(chooseTtl({ ok: false, state: 'invalid' }, PROD_ENV), 30000);
  assert.equal(chooseTtl({ ok: true, state: 'valid' }, PROD_ENV), 300000);
});

test('R32-e4 · المعاينة: الحكم السالب ٣ ثوانٍ ⭐ والحكم الصالح زي ما هو ⭐', () => {
  assert.equal(NO_TTL_PREVIEW, 3000, 'مدد الحكم السالب في المعاينة مش ٣ ثوانٍ ⭐');
  assert.equal(chooseTtl({ ok: false, state: 'invalid' }, PREVIEW_ENV), 3000);
  assert.equal(chooseTtl({ ok: true, state: 'valid' }, PREVIEW_ENV), 300000);
  /* ⛔ «غير معروف» ⭐ ⇒ مفيش تخزين ⭐ (ttl=0) ⭐ ⇒ ⛔مفيش تخزين ⭐ */
  assert.equal(chooseTtl({ ok: false, state: 'unknown' }, PREVIEW_ENV), 0);
});

test('R32-e4 · المفتاح مربوط بالمعاينة بس ⭐ (on ⭐ وبس ⭐)', () => {
  assert.equal(chooseTtl({ ok: false, state: 'invalid' }, { OCTA_PREVIEW_SELF_API: 'off' }), 30000);
  assert.equal(chooseTtl({ ok: false, state: 'invalid' }, { OCTA_PREVIEW_SELF_API: 'true' }), 30000);
  assert.equal(chooseTtl({ ok: false, state: 'invalid' }, { OCTA_PREVIEW_SELF_API: 'on' }), 3000);
});
