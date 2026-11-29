/* ═══════════════════════════════════════════════════════════════════════
   📊 R32-e4 · جدول «لكل ملف» ⭐ — من سجل TAP ⭐
   ───────────────────────────────────────────────────────────────────────
   📌 المشكلة ⭐⭐⭐: جدول «لكل ملف» ⭐ كان بيتعمل **بمطابقة بادئة الاسم** ⭐
      ⇒ ⭐ ملف r26-ux-perf.test.js ⭐ (اختباراته بتبدأ بـ«R26 ·» ⭐) ⭐
      ⇒ ⭐ مابيتربطش ⭐ ⇒ ⭐ سجل الاعتماد كان بيقول **«0 ناجح»** ⭐
      ⇒ ⇒ ⇒ والبند AC-26-1 ⭐ كان شايف **صفر** ⭐ ⭐⇢ مع إن الاختبار **نجح** ⭐.

   📌 الحل ⭐⭐⭐: ربط **بالاسم الكامل** ⭐ ⇒ ⭐ كل اسم اختبار ⭐
      ⇒ ⭐ له **ملف واحد** ⭐ ⇒ ⭐ ⇒ ⇒ مفيش laps ولا تقدير ⭐.

   📌 التشغيل ⭐:
      node tools/r32_fe_per_file_tsv.mjs --fe-root <جذر الواجهة> --log <سجل TAP> --out <tsv>
   ⛔ مافيش كتابة في المستودع ⭐ · ⛔ مافيش أسرار ⭐
   ═══════════════════════════════════════════════════════════════════════ */
'use strict';

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
function argOf(name, def) {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}
const FE_ROOT = argOf('fe-root', process.cwd());
const LOG = argOf('log', '');
const OUT = argOf('out', '');
if (!LOG || !OUT) {
  console.error('⛔ لازم --log و --out ⭐');
  process.exit(2);
}

/* ── ① كل ملفات الاختبار ⭐ + عناوينها ⭐ ─────────────────────── */
function walk(dir, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith('.test.js')) acc.push(p);
  }
  return acc;
}
const files = walk(path.join(FE_ROOT, 'assets', 'tests'), []);
/* ⭐ ملفات الاختبار بره assets/tests ⭐ (mgmt ⭐管理等) ⭐ */
for (const extra of ['mgmt/tests', 'tests']) {
  const d = path.join(FE_ROOT, extra);
  if (fs.existsSync(d)) walk(d, files);
}

/* 📌 استخراج العناوين ⭐ — من كل `test(` / `it(` ⭐
   📌 التطبيع ⭐: قصّ الأطراف ⭐ + فكّ هروب TAP ⭐ (\# و\\) ⭐ */
function normalizeTitle(t) {
  return String(t)
    .replace(/\\n/g, ' ')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\#/g, '#')
    .replace(/\\\\/g, '\\')
    .trim();
}
const RE = /(?:^|[^\w.])(?:test|it)\s*\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g;
const titleToFiles = new Map();
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  let m;
  while ((m = RE.exec(src)) !== null) {
    const t = normalizeTitle(m[2]);
    if (!titleToFiles.has(t)) titleToFiles.set(t, new Set());
    titleToFiles.get(t).add(path.relative(FE_ROOT, f));
  }
}

/* ── ② قراءة السجل ⭐ ────────────────────────────────────────── */
const lines = fs.readFileSync(LOG, 'utf8').split('\n');
const perFile = new Map();
for (const f of files) perFile.set(path.relative(FE_ROOT, f), { pass: 0, fail: 0 });

/* 📌 ترتيب الملفات ⭐ = ترتيب الـglob ⭐ (node --test بيشغّلها بالتسلسل ⭐) ⭐ */
const ordered = files
  .map((f) => path.relative(FE_ROOT, f))
  .sort((a, b) => a.localeCompare(b));

/* 📌 عناوين كل ملف بالترتيب ⭐ */
const titlesOf = new Map();
for (const rel of ordered) {
  const src = fs.readFileSync(path.join(FE_ROOT, rel), 'utf8');
  const list = [];
  let m;
  const re = new RegExp(RE.source, 'g');
  while ((m = re.exec(src)) !== null) {
    list.push(normalizeTitle(m[2]));
  }
  titlesOf.set(rel, list);
}

const ambiguous = [];
let unattributed = 0, total = 0;
/* 📌 ربط **بالترتيب** ⭐: node --test بيشغّل الملفات بالتسلسل ⭐
   ⇒ ⇒ ⇒ كل سطر في السجل بينتمي لأول ملف بعده ⭐ عنوانه مطابق ⭐. */
let fi = 0;
for (const ln of lines) {
  const m = /^ok (\d+) - (.*)$/.exec(ln) || /^not ok (\d+) - (.*)$/.exec(ln);
  if (!m) continue;
  total++;
  const title = normalizeTitle(m[2]);
  let placed = false;
  for (let k = fi; k < ordered.length && !placed; k++) {
    const list = titlesOf.get(ordered[k]) || [];
    const idx = list.indexOf(title);
    if (idx >= 0) {
      const rec = perFile.get(ordered[k]);
      if (ln.startsWith('ok ')) rec.pass++; else rec.fail++;
      /* ⭐ الملف اللي بعده ⭐ (لأن الاختبار ده خلص ⭐) ⭐ */
      fi = k;
      placed = true;
    }
  }
  if (!placed) {
    const owners = titleToFiles.get(title);
    if (owners && owners.size > 1) ambiguous.push({ title, owners: [...owners] });
    else unattributed++;
  }
}

/* ── ③ الكتابة ⭐ ────────────────────────────────────────────── */
const rows = [...perFile.entries()].sort((a, b) => a[0].localeCompare(b[0]));
const out = rows.map(([f, r]) => `${f}\t${r.pass}\t${r.fail}\t${r.pass + r.fail}`).join('\n') + '\n';
fs.writeFileSync(OUT, out, 'utf8');

/* ── ④ التقرير ⭐ ───────────────────────────────────────────── */
const sumPass = rows.reduce((a, [, r]) => a + r.pass, 0);
const sumFail = rows.reduce((a, [, r]) => a + r.fail, 0);
console.log('📄 ' + OUT);
console.log(`ملفات=${rows.length} · ناجح=${sumPass} · فاشل=${sumFail} · في السجل=${total}`);
if (unattributed) console.log(`⛔ مش مربوط باسم ملف: ${unattributed}`);
if (ambiguous.length) {
  console.log(`⛔ أسماء ملتبسة: ${ambiguous.length}`);
  for (const a of ambiguous.slice(0, 5)) console.log('   · ' + a.title + ' ⇒ ' + a.owners.join(' , '));
}
if (sumPass + sumFail !== total) {
  console.log(`⛔ الحساب ما بيقفلش ⭐: ${sumPass}+${sumFail} ≠ ${total}`);
  process.exit(1);
}
console.log('✅ الحساب قا�� ⭐');
