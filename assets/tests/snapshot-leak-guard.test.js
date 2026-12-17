/* ═══════════════════════════════════════════════════════════════════
   حارس تسريب لقطات المعاينة — جولة ٢٤ (١٧ ديسمبر ٢٠٢٦)
   ───────────────────────────────────────────────────────────────────
   القصة: في جولة ٢٤ اتقاس /data/opp_snapshot.json على الإنتاج ورجع
   ٢٠٠ بحجم ١.٤٦ م.ب (أسعار وأساسيات ٢٨٧ سهم) — من غير أي توكن.
   الملف ده مبنيّ للمعاينة بس (copy-data.js: PREVIEW_ONLY)، والقرار
   في المشروع إنه ما ينزلش على الإنتاج.
   📌 سبب الفتح: البناء (build:strict) بينسخ الملفين في الـdist
      (عشان الـworker يجيبهم من ASSETS داخلياً)، والمسار العام كان
      مكشوف ⇒ أي زائر ياخد الداتا من غير session.
   📌 الحل: بلوك المسارين في worker.js قبل أي خدمة للأصول.
   ⛔ الـworker لسه بيجيب الملفين داخلياً (oppSnapshot · alphaSnapshot)
      ⇒ مختبر Alpha ولقطات الفرص شغالين زي ما هم.
   ═══════════════════════════════════════════════════════════════════ */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const WORKER = path.join(ROOT, 'worker.js');
const SNAPSHOTS = ['/data/opp_snapshot.json', '/data/alpha_snapshot.json'];

const workerSrc = fs.readFileSync(WORKER, 'utf8');

test('🔒 المسار العام للقطات المعاينة مقفول بـ 404 في الـworker', () => {
  /* 📌 لازم نلاقي بلوك في handle() فيه المسار وردة 404 جوه — mere
     وجود المسار في الملف مش كافي، لأن الـworker بيقرأ الملفين
     داخلياً كمان (وهو ده المطلوب). */
  const fallback = workerSrc.lastIndexOf('return env.ASSETS.fetch(request);');
  assert.ok(fallback > 0, 'مالقيناش السقوط النهائي للأصول في worker.js');
  const handler = workerSrc.slice(0, fallback);
  for (const p of SNAPSHOTS) {
    const re = new RegExp("if\\s*\\([^\\)]*" + p.replace(/[/.]/g, '\\$&') + "[\\s\\S]{0,600}?status:\\s*404");
    assert.ok(re.test(handler),
      'مفيش بلوك بيرجّع 404 للمسار ' + p + ' قبل خدمة الأصول.');
  }
});

test('🔒 الـworker لسه بيقرأ الملفين داخلياً (المزايا شغالة)', () => {
  for (const p of SNAPSHOTS) {
    assert.ok(workerSrc.includes(p),
      'القراءة الداخلية لـ ' + p + ' اتشالت — المزايا هتبوظ.');
  }
  assert.ok(/env\.ASSETS\.fetch\(new Request\(\s*new URL\('\/data\//.test(workerSrc),
    'مفيش أي قراءة داخلية للقطات بـ env.ASSETS.fetch');
});

test('🔒 مفيش كود عميل بيطلب المسار العام للقطات', () => {
  const dir = path.join(ROOT, 'assets', 'js');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  const hits = [];
  for (const f of files) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8');
    for (const p of SNAPSHOTS) {
      if (t.includes(p)) hits.push(f + ' => ' + p);
    }
  }
  for (const f of ['sw.js', 'index.html', 'market.html', 'gate.html']) {
    const fp = path.join(ROOT, f);
    if (!fs.existsSync(fp)) continue;
    const t = fs.readFileSync(fp, 'utf8');
    for (const p of SNAPSHOTS) {
      if (t.includes(p)) hits.push(f + ' => ' + p);
    }
  }
  assert.deepEqual(hits, [],
    'في كود عميل بيطلب المسارات المقفولة:\n' + hits.join('\n'));
});
