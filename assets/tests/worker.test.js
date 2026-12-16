/* ═══════════════════════════════════════════════════════════════
   🧪 اختبار بوابة الـWorker — assets/tests/worker.test.js
   ───────────────────────────────────────────────────────────────
   التشغيل:  cd /workspace/octa && node --test assets/tests/worker.test.js
   ⛔ مافيش framework تاني — node:test + node:assert/strict بس

   📌 ليه الملف ده؟
      الـWorker بقى بيقدّم صفحة البوابة للزائر المجهول
      (٥٠ ك.ب بدل ١٫٨ ميجا)، وبيـproxy للـAPI بترويسة
      Authorization + جسم الطلب + Set-Cookie.

      الأخطاء في الـWorker مش بتظهر في الكود — بتظهر كـ404
      أو ٥٠١ في المتصفح. فلازم نختبره وهو stand-alone.
   ═══════════════════════════════════════════════════════════════ */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const SRC = fs.readFileSync(path.join(ROOT, 'worker.js'), 'utf8');

/* ═══════════════════════════════════════════════════════════
   🛠بيئة التشغيل — بنعمل بيئة Worker وهمية
   ═══════════════════════════════════════════════════════════ */
function makeWorker() {
  /* بنصدّر الـdefault عن طريق eval — عشان الـworker موديل ESM
     و مفيش package type: module في المشروع.
     ⛔ بنحوّل `export default` لـ `module.exports` عشان new Function
        يقبلها. */
  const mod = { exports: {} };
  /* ⭐⭐⭐ ١٤ نوفمبر ٢٠٢٦ — ⭐ الـworker بقى ESM فيه import (هالان)
  📌 السبب: worker.js بقى بيعمل
  📌   import { newsEngine, mergeEvents, eventsByCode } from './halan-news.js';
  📌   ⛔ `new Function` مش بيفهم import ⇒ «Cannot use import statement»
  📌   ⇒ كل اختبارات الـworker كانت بتفشل (١٢ فشل).
  📌 ✅ الحل: نحطّط سطر الـimport ونحقن كود halan-news.js (بتصديراته
  📌   محوّلة لمتغيرات) في نفس الـscope ⇒ نفس السلوك بالظبط.
  📌 (الـwrangler بيعمل bundling حقيقي ⇒ السلوك في الإنتاج سليم.) */
  const halanSrc = fs.readFileSync(path.join(ROOT, 'halan-news.js'), 'utf8')
    .replace(/export\s+(function|const|let|var)\s+/g, '$1 ')
    .replace(/export\s*\{[^}]*\}\s*;?/g, '')
    .replace(/export\s+default\s+/g, '');
  const body = SRC
    .replace(/^\s*import\s+\{[^}]*\}\s+from\s+['"][^'"]+['"];?\s*$/m, '')
    /* ⭐ ١٤ ديسمبر ٢٠٢٦ — الـworker بقى يصدّر صنف PreviewStore
       (حارس النشر — شغل ١٤ ديسمبر). الـexport class جوه
       new Function = SyntaxError ⇒ كل الاختبارات كانت هتقع. */
    .replace(/export\s+class\s+([A-Za-z0-9_$]+)/g, 'class $1')
    .replace('export default', 'module.exports =');
  const fn = new Function('module', 'exports', 'Request', 'Response',
    'Headers', 'URL', 'fetch', 'setTimeout', halanSrc + '\n' + body);
  fn(mod, mod.exports, Request, Response, Headers, URL,
    globalThis.fetch, globalThis.setTimeout);
  return mod.exports;
}

/* طلب وهمية */
function req(url, opts = {}) {
  const h = new Headers(opts.headers || {});
  return new Request(url, {
    method: opts.method || 'GET',
    headers: h,
    body: opts.body,
  });
}

/* Serve وهمية للـassets */
function makeAssets(files) {
  return {
    async fetch(request) {
      const u = new URL(request.url);
      const name = u.pathname.replace(/^\//, '') || 'index.html';
      const body = files[name];
      if (body === undefined) {
        return new Response('not found', { status: 404 });
      }
      return new Response(body, {
        status: 200,
        headers: { 'Content-Type': name.endsWith('.html')
          ? 'text/html; charset=utf-8' : 'application/octet-stream' },
      });
    },
  };
}

const FILES = {
  'index.html': '<html>التطبيق الكامل</html>',
  'gate.html': '<html>صفحة البوابة</html>',
  'assets/js/octa-gate.js': '/* gate */',
};

/* ══════════════════════════════════════════════════════════════
  🔐 جلسة وهمية
  📌 ١٤ ديسمبر ٢٠٢٦ — الـworker بقى يحمي **كل** مسارات الـAPI
     غير العامة بـ401 (زائر من غير جلسة). ⇒ الاختبارات اللي
     كانت بتطلب /api/prices من غير كوكي كانت بترجع 401 قبل ما
     توصل للـmock ⇒ ٤ اختبارات كانت فاشلة (مش من الـmock).
  ✅ الحل: نضيف كوكي جلسة للاختبارات دي (والاختبار اللي كان
     فاشل «من غير سبب» كمان — كان بيمر بالصدفة).
  ══════════════════════════════════════════════════════════════ */
const SESSION = { 'Cookie': 'octa_token=test.session.token' };
function withSession(headers) {
  return Object.assign({}, SESSION, headers || {});
}

/* ═══════════════════════════════════════════════════════════
   🧪 محاكي الباك — ١٦ ديسمبر ٢٠٢٦ (F-053)
   ───────────────────────────────────────────────────────────
   📌 الـWorker بقى يسأل الباك «مين أنا؟» (/api/auth/me) عشان
      يتأكد إن الجلسة **صحيحة** — مش مجرد كوكي موجود.
   📌 فكل اختبار فيه كوكي لازم يكون عنده ردّ للـauth/me.
   📌 opts.authStatus = 401 ⇒ توكن غلط (كوكي مزوّر)
   📌 opts.authThrows = true ⇒ الباك واقع (شبكة/تايم-أوت)
   ═══════════════════════════════════════════════════════════ */
function mockBackend(opts = {}) {
  const calls = [];
  globalThis.fetch = async (target, init) => {
    const url = String(target);
    calls.push({ target: url, init });
    if (url.indexOf('/api/auth/me') >= 0) {
      if (opts.authThrows) throw new Error('connection refused');
      const st = opts.authStatus || 200;
      return new Response(
        st === 200 ? '{"ok":true,"user":{"id":"u1"}}' : '{"error":"unauthorized"}',
        { status: st, headers: { 'Content-Type': 'application/json' } });
    }
    if (opts.handler) return opts.handler(url, init, calls);
    return new Response('{"ok":true}', {
      status: 200, headers: { 'Content-Type': 'application/json' },
    });
  };
  return calls;
}

/* عدد طلبات التحقق (auth/me) بس */
function authCalls(calls) {
  return calls.filter(c => c.target.indexOf('/api/auth/me') >= 0).length;
}

/* ═══════════════════════════════════════════════════════════
   🚪 ① البوابة
   ═══════════════════════════════════════════════════════════ */
test('زائر مجهول (مفيش كوكي) → صفحة البوابة', async () => {
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/'), env);
  assert.equal(r.status, 200);
  const t = await r.text();
  assert.ok(t.includes('صفحة البوابة'), 'مش صفحة البوابة: ' + t.slice(0, 80));
  assert.ok(!t.includes('التطبيق الكامل'));
});

test('زائر عنده كوكي → التطبيق', async () => {
  mockBackend();                      /* الباك: الجلسة صحيحة */
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/', {
    headers: { 'Cookie': 'octa_token=abc.def; other=1' },
  }), env);
  const t = await r.text();
  assert.ok(t.includes('التطبيق الكامل'), 'مش التطبيق: ' + t.slice(0, 80));
});

test('كوكي فاضي (-octa_token=) →treated كأن مفيش جلسة', async () => {
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/', {
    headers: { 'Cookie': 'octa_token=; x=1' },
  }), env);
  const t = await r.text();
  assert.ok(t.includes('صفحة البوابة'));
});

test('الكوكي في middle مش أول واحد → بيتعرف عليه', async () => {
  mockBackend();                      /* الباك: الجلسة صحيحة */
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/', {
    headers: { 'Cookie': 'a=1; octa_token=xyz; b=2' },
  }), env);
  const t = await r.text();
  assert.ok(t.includes('التطبيق الكامل'));
});

test('صفحة الشارت كمان بتتقفل', async () => {
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/chart'), env);
  const t = await r.text();
  assert.ok(t.includes('صفحة البوابة'));
});

test('OCTA_GATE=off ⇐ البوابة مقفولة (المعاينة قبل نشر الـAPI)', async () => {
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES), OCTA_GATE: 'off' };
  const r = await w.fetch(req('https://octashares.com/'), env);
  const t = await r.text();
  assert.ok(t.includes('التطبيق الكامل'),
    'البوابة لسه مقفولة رغم OCTA_GATE=off: ' + t.slice(0, 80));
});

test('صفحة البوابة (/gate.html) متاحة دايماً حتى والبوابة مقفولة', async () => {
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES), OCTA_GATE: 'off' };
  const r = await w.fetch(req('https://octashares.com/gate.html'), env);
  assert.equal(r.status, 200);
  assert.ok((await r.text()).includes('صفحة البوابة'));
});

test('الـassets (js/css) بتتنفع من غير جلسة', async () => {
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/assets/js/octa-gate.js'), env);
  assert.equal(r.status, 200);
  assert.ok((await r.text()).includes('gate'));
});

/* ═══════════════════════════════════════════════════════════
   🔌 ② الـproxy
   ═══════════════════════════════════════════════════════════ */
test('الـproxy بيبعت Authorization والكوكي وجسم الطلب', async () => {
  /* ⛔ الـmock لازم يتبعت *قبل* عمل الـworker — عشان الـworker
     ياخد دالة fetch وقت الإنشاء. */
  let seen = null;
  mockBackend({
    handler: (target, init) => {
      /* الطلب اللي بيتحقق منه (auth/me) مش هو اللي بنفحصه */
      if (String(target).indexOf('/api/auth/me') < 0) seen = { target, init };
      return new Response('{"ok":true}', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  });
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/chat', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer TOK',
      'Cookie': 'octa_token=COOKIE',
      'Content-Type': 'application/json',
    },
    body: '{"q":"hi"}',
  }), env);
  assert.equal(r.status, 200);
  assert.ok(seen.target.includes('/api/chat'), seen.target);
  assert.equal(seen.init.headers.get('Authorization'), 'Bearer TOK');
  assert.equal(seen.init.headers.get('Cookie'), 'octa_token=COOKIE');
  assert.equal(seen.init.headers.get('Content-Type'), 'application/json');
  assert.ok(seen.init.body, 'مافيش جسم للطلب!');
  const bodyText = Buffer.from(seen.init.body).toString('utf8');
  assert.ok(bodyText.includes('"q":"hi"'), 'الجسم غلط: ' + bodyText);
});

test('Set-Cookie بيرجع للصفحة (كوكي الجلسة)', async () => {
  globalThis.fetch = async () => new Response('{"ok":true}', {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': 'octa_token=abc; HttpOnly; Secure; SameSite=Lax; Path=/',
    },
  });
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/auth/pin/login', {
    method: 'POST', body: '{"pin":"1234"}',
  }), env);
  const sc = r.headers.get('Set-Cookie');
  assert.ok(sc, 'مافيش Set-Cookie في الرد!');
  assert.ok(sc.includes('octa_token='), sc);
  assert.ok(sc.includes('HttpOnly'), sc);
});

test('الـproxy بيرجّع حالة الـAPI زي ما هي', async () => {
  mockBackend({
    handler: () => new Response('{"why":"unauthorized"}', {
      status: 401, headers: { 'Content-Type': 'application/json' },
    })
  });
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/prices', { headers: withSession() }), env);
  assert.equal(r.status, 401);
});

test('الـquery string بيوصل للـAPI زي ما هو', async () => {
  let seen = null;
  mockBackend({
    handler: (target) => {
      if (String(target).indexOf('/api/auth/me') < 0) seen = target;
      return new Response('{}', { status: 200,
        headers: { 'Content-Type': 'application/json' } });
    }
  });
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  await w.fetch(req('https://octashares.com/api/markets?market=egypt', { headers: withSession() }), env);
  assert.ok(seen.includes('market=egypt'), seen);
});

/* ═══════════════════════════════════════════════════════════
   📄 ③ ملفات الحزمة
   ═══════════════════════════════════════════════════════════ */
test('gate.html موجود في المستودع', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'gate.html')));
});
test('ستايل البوابة مستقل موجود', () => {
  const f = path.join(ROOT, 'assets/css-gate.css');
  assert.ok(fs.existsSync(f));
  const s = fs.readFileSync(f, 'utf8');
  assert.ok(s.includes('.gt-wrap'), 'ستايل البوابة ناقص');
  assert.ok(s.includes('.gt-pad'), 'لوحة الأرقام ناقصة');
});
test('الواجهة بتبعت التوكن على كل مسارات الـAPI', () => {
  const s = fs.readFileSync(path.join(ROOT, 'assets/js/octa-api.js'), 'utf8');
  assert.ok(s.includes("o.headers = h"), 'مافيش الحقن');
  assert.ok(s.includes('same-origin'), 'مافيش credentials');
});
test('مافيش اسم أداة ذكاء اصطناعي في ملفات الواجهة الجديدة', () => {
  for (const f of ['gate.html', 'assets/css-gate.css', 'assets/js/octa-api.js',
                   'worker.js']) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
    assert.ok(!/gemini|claude|chatgpt|copilot/i.test(s), f);
  }
});

/* ═══════════════════════════════════════════════════════════
   ⏱️ ④ مهلة الـproxy — الفخ اللي كان بيعمل ٥٠٢
   ───────────────────────────────────────────────────────────
   📌 القياس (١٤ نوفمبر ٢٠٢٦): ردّ الـAPI وهو بارد = **٦٫٣٤ ثانية**
      ومهلة الـworker كانت **٦٫٠٠ ثانية** ⇒ أول طلب بعد أي خمول
      بيتقطع ⇒ ٥٠٢ ⇒ «⚠️ السيرفر بينزل» + بيانات محمية فاضية.
   ⛔ والاختبار ده حارس: لو رجعنا لـ٦ ثواني ⇒ بيفشل فوراً.
   ═══════════════════════════════════════════════════════════ */
test('مهلة المحاولة الأولى ≥ ١٥ ثانية والمحاولات بعديها ٦ ثواني', () => {
  const m1 = SRC.match(/const PROXY_TIMEOUT_FIRST_MS\s*=\s*(\d+)/);
  const m2 = SRC.match(/const PROXY_TIMEOUT_MS\s*=\s*(\d+)/);
  assert.ok(m1, 'PROXY_TIMEOUT_FIRST_MS مش موجود في worker.js');
  assert.ok(m2, 'PROXY_TIMEOUT_MS مش موجود في worker.js');
  const first = Number(m1[1]);
  const base = Number(m2[1]);
  assert.ok(first >= 15000,
    'المحاولة الأولى لازم ≥ ١٥٠٠٠ عشان الـcold start (٦٫٣٤ث) يوصل — دلوقتي: ' + first);
  assert.equal(base, 6000, 'مهلة المحاولات بعد الأولى لازم تفضل ٦٠٠٠');
  assert.ok(SRC.includes('i === 0 ? PROXY_TIMEOUT_FIRST_MS : PROXY_TIMEOUT_MS'),
    'المهلة الأولى مش مطبّقة على المحاولة الأولى');
});

test('⛔ سيرفر بطيء (٧ ثواني) ⇒ الـworker يرجّع ٢٠٠ مش ٥٠٢', async () => {
  /* ⛔ ده هو سيناريو الـcold start بالظبط: السيرفر شغال بس بطيء.
     ⛔ الكود القديم (مهلة ٦ ثواني) كان بيقطع ويحوّل ل٥٠٢. */
  let calls = 0;
  globalThis.fetch = (target, init) => {
    /* ⛔ F-053 — التحقق من الجلسة بيرد فورًا (الباك دافي) */
    if (String(target).indexOf('/api/auth/me') >= 0) {
      return Promise.resolve(new Response('{"ok":true}', {
        status: 200, headers: { 'Content-Type': 'application/json' },
      }));
    }
    return new Promise((resolve, reject) => {
      calls++;
      const t = setTimeout(() => resolve(new Response('{"ok":true}', {
        status: 200, headers: { 'Content-Type': 'application/json' },
      })), 7000);
      if (init && init.signal) {
        init.signal.addEventListener('abort', () => {
          clearTimeout(t);
          reject(new Error('The operation was aborted'));
        });
      }
    });
  };
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const t0 = Date.now();
  const r = await w.fetch(req('https://octashares.com/api/prices', { headers: withSession() }), env);
  const dt = Date.now() - t0;
  assert.equal(r.status, 200,
    'السيرفر البطيء اتحوّل لخطأ بدل ما يرد — الرجوع: ' + r.status);
  assert.equal(calls, 1, 'المحاولة الأولى كان المفروض تنجح (نداءات: ' + calls + ')');
  assert.ok(dt < 14000, 'استنى وقت طويل أوي: ' + dt + 'ms');
});

test('السيرفر واقع فعلاً ⇒ ٥٠٢ بعد ٣ محاولات (مش indefinite)', async () => {
  let calls = 0;
  globalThis.fetch = async (target) => {
    /* ⛔ F-053 — التحقق بيفشل كمان (الباك واقع) ⇒ fail-open */
    if (String(target).indexOf('/api/auth/me') >= 0) {
      throw new Error('connection refused');
    }
    calls++;
    throw new Error('connection refused');
  };
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/prices', { headers: withSession() }), env);
  assert.equal(r.status, 502);
  const body = await r.text();
  assert.ok(body.includes('api-proxy-failed'), body.slice(0, 120));
  assert.equal(calls, 3, 'عدد المحاولات لازم ٣ (PROXY_TRIES) — دلوقتي: ' + calls);
});

test('السيرفر بيرجّع ٥٠٠ مرتين وبعدين ٢٠٠ ⇒ الـworker بيرجّع ٢٠٠', async () => {
  let calls = 0;
  globalThis.fetch = async (target) => {
    /* ⛔ F-053 — التحقق بيرد فورًا؛ العدّاد للداتا بس */
    if (String(target).indexOf('/api/auth/me') >= 0) {
      return new Response('{"ok":true}', {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }
    calls++;
    if (calls < 3) return new Response('{"error":"boom"}', {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
    return new Response('{"ok":true}', {
      status: 200, headers: { 'Content-Type': 'application/json' },
    });
  };
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/prices', { headers: withSession() }), env);
  assert.equal(r.status, 200, 'الـworker محاولش يرجع من الـ500');
  assert.equal(calls, 3, 'عدد المحاولات: ' + calls);
});

/* ═══════════════════════════════════════════════════════════
   🔐 F-053 — ١٦ ديسمبر ٢٠٢٦ — بوابة الـWorker كانت بتتحقق من
   ───────────────────────────────────────────────────────────
   📌 **وجود** الكوكي بس ⇒ أي زائر يبعث «Cookie: octa_token=أي-
      حاجة» كان بيعدّي وبيوصل لبيانات محمية.
   📌 الحل: التحقق من صح الجلسة عبر /api/auth/me في الباك.
   ═══════════════════════════════════════════════════════════ */

test('F-053: كوكي مزوّر ⇒ 401 على المسار المحمي (والباك قال 401)', async () => {
  mockBackend({ authStatus: 401 });
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/prices', {
    headers: { 'Cookie': 'octa_token=forged.token' },
  }), env);
  assert.equal(r.status, 401, 'الكوكي المزوّر عدّى البوابة!');
  const body = await r.json();
  assert.equal(body.code, 'auth_required');
  assert.equal(r.headers.get('X-OCTA-Session'), 'invalid');
});

test('F-053: كوكي مزوّر ⇒ صفحة البوابة مش التطبيق', async () => {
  mockBackend({ authStatus: 401 });
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/', {
    headers: { 'Cookie': 'octa_token=forged.token' },
  }), env);
  const t = await r.text();
  assert.ok(!t.includes('التطبيق الكامل'),
    'التطبيق اتفتح بكوكي مزوّر: ' + t.slice(0, 80));
});

test('F-053: زائر من غير كوكي ⇒ 401 من غير أي طلب للباك', async () => {
  const calls = mockBackend();
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/prices'), env);
  assert.equal(r.status, 401);
  assert.equal(calls.length, 0,
    'المفروض مفيش طلب للباك أصلاً (زائر مجهول): ' + calls.length);
});

test('F-053: الباك واقع ⇒ بنسمح (مفيش 401 كاذب بيطرد المستخدم)', async () => {
  mockBackend({ authThrows: true });
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/prices', {
    headers: withSession(),
  }), env);
  assert.equal(r.status, 200,
    'الباك واقع والـworker قفل المستخدم — رجوع: ' + r.status);
});

test('F-053: التحقق بيبعت نفس الترويسات (Bearer + الكوكي)', async () => {
  const calls = mockBackend();
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  await w.fetch(req('https://octashares.com/api/prices', {
    headers: { 'Authorization': 'Bearer ABC123', 'Cookie': 'octa_token=XYZ' },
  }), env);
  const auth = calls.find(c => c.target.indexOf('/api/auth/me') >= 0);
  assert.ok(auth, 'مفيش طلب تحقق للباك');
  assert.equal(auth.init.headers.get('Authorization'), 'Bearer ABC123');
  assert.equal(auth.init.headers.get('Cookie'), 'octa_token=XYZ');
});

test('F-053: التحقق بيتعمل مرة واحدة بس في الدقيقة (كاش)', async () => {
  const calls = mockBackend();
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const h = { 'Cookie': 'octa_token=cached.token' };
  await w.fetch(req('https://octashares.com/api/prices', { headers: h }), env);
  await w.fetch(req('https://octashares.com/api/prices', { headers: h }), env);
  assert.equal(authCalls(calls), 1,
    'التحقق اتكرّر أكتر من مرة: ' + authCalls(calls));
});

test('F-053: تسجيل الخروج بيمسح التوكن من كاش التحقق فورًا', async () => {
  const calls = mockBackend();
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const h = { 'Cookie': 'octa_token=logout.token' };
  await w.fetch(req('https://octashares.com/api/prices', { headers: h }), env);
  const r = await w.fetch(req('https://octashares.com/api/auth/logout', {
    headers: h,
  }), env);
  assert.equal(r.status, 302);
  /* ⛔ بعد الخروج: نفس التوكن لازم يتحقق تاني (الكاش اتمسح) */
  await w.fetch(req('https://octashares.com/api/prices', { headers: h }), env);
  assert.equal(authCalls(calls), 2,
    'التوكن ما اتمسحش من الكاش — طلبات التحقق: ' + authCalls(calls));
});

test('F-053: المسارات العامة لسه مفتوحة (زائر مجهول)', async () => {
  const calls = mockBackend();
  const w = makeWorker();
  const env = { ASSETS: makeAssets(FILES) };
  const r = await w.fetch(req('https://octashares.com/api/quotes?market=egypt'), env);
  assert.equal(r.status, 200);
  assert.equal(authCalls(calls), 0, 'المسار العام مش محتاج تحقق');
});
