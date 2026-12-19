/* حارس robots للفهرسة — F-094 (19 ديسمبر 2026)
   القصة: الصفحة العامة (market.html) اتشالت منها تروب noindex ونfollow
   بالغلط في commit 81c9210 (14 نوفمبر) — والرسالة بتاعته كانت عن كارت
   لوحة المتحرّكين ومنع الترجمة التلقائية، فيهاوش أي ذكر للفهرسة.
   النتيجة: robots.txt و sitemap.xml بيقولوا إن الصفحة العامة بتتفهرس
   والتطبيق (index.html) هو اللي محمي، بس سطر robots كان بيمنع الفهرسة
   فعلياً على / و /markets و /stocks و /market.html.
   قرار المالك (commit 1941b25، 9 نوفمبر): الصفحة العامة = فلتر السوق +
   فهرسة جوجل · والتطبيق بعد الدخول ما يتفهرسش.
   الحارس ده بيمنع رجوع الخلل ده:
   1) market.html لازم فيه index, follow (مش noindex).
   2) index.html (التطبيق) لازم يفضل noindex, follow.
   3) gate.html (بوابة الدخول) لازم يفضل noindex, nofollow.
   4) robots.txt لازم يسمح بمسارات الصفحة العامة ويمنع /api/.
   5) sitemap.xml لازم يبقى فيه الصفحة العامة. */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

function robotsMeta(file) {
  const m = read(file).match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
  return m ? m[1].trim().toLowerCase() : null;
}

test('الصفحة العامة (market.html) بتتفهرس — index, follow', () => {
  const v = robotsMeta('market.html');
  assert.ok(v, 'مالقيناش meta robots في market.html');
  assert.ok(!v.includes('noindex'),
    'market.html رجعت noindex تاني — الصفحة العامة مش هتتفهرس زي قرار المالك (F-094)');
  assert.ok(v.includes('index'),
    'market.html مفهاش index — الصفحة العامة مش هتتفهرس (F-094)');
});

test('التطبيق (index.html) ما يتفهرسش — noindex, follow', () => {
  const v = robotsMeta('index.html');
  assert.ok(v, 'مالقيناش meta robots في index.html');
  assert.ok(v.includes('noindex'),
    'index.html اتفتحت للفهرسة — التطبيق بعد الدخول لازم يفضل محمي (قرار المالك)');
  assert.ok(v.includes('follow'),
    'index.html لازم follow — عشان روابط الصفحة العامة تتفهرس');
});

test('بوابة الدخول (gate.html) ما تتفهرسش', () => {
  const v = robotsMeta('gate.html');
  assert.ok(v, 'مالقيناش meta robots في gate.html');
  assert.ok(v.includes('noindex'),
    'gate.html اتفتحت للفهرسة — صفحة الدخول لازم تفضل مستبعدة');
});

test('robots.txt يسمح بمسارات الصفحة العامة ويمنع المسارات الحسّاسة', () => {
  const t = read('robots.txt');
  for (const p of ['/$', '/market.html', '/markets', '/stocks']) {
    assert.ok(t.includes('Allow: ' + p),
      'robots.txt ناقصه Allow: ' + p + ' — الصفحة العامة لازم تتفهرس');
  }
  for (const p of ['/api/', '/admin', '/gate.html']) {
    assert.ok(t.includes('Disallow: ' + p),
      'robots.txt ناقصه Disallow: ' + p);
  }
});

test('sitemap.xml فيه الصفحة العامة', () => {
  const s = read('sitemap.xml');
  assert.ok(s.includes('https://octashares.com/'),
    'sitemap.xml ناقصه جذر الموقع — الصفحة العامة لازم تكون في خريطة الموقع');
});
