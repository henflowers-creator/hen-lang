/* HEN-LANG v2 build
   קלט:  dict.json      – המילון המשולב (כמו בהייבריד 314549): sections {he:[en,ru,fr]}, towns, sizes, days, tpl, rules
         pagemap.json   – (רשות) {מפתח-דף: [טקסטים בעברית שמופיעים בדף]} – נוצר בסריקה המלאה
   פלט:  out/engine.min.js, out/d/{en,ru,fr}/core.json, all.json, p/<מפתח>.json, out/report.txt
   הרצה: node build.js                                                                                  */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const DIR = __dirname, OUT = path.join(DIR, 'out');
const LANGS = ['en', 'ru', 'fr'];
const SHARED_MIN = 3;            // טקסט שמופיע ב-3 דפים או יותר עובר לליבה
const fail = (m) => { console.error('BUILD FAILED: ' + m); process.exit(1); };

const C = JSON.parse(fs.readFileSync(path.join(DIR, 'dict.json'), 'utf8'));
/* תוספות למילון (add.json): אותו מבנה כמו המילון; גוברות על המילון הקיים */
if (fs.existsSync(path.join(DIR, 'add.json'))) {
  const A = JSON.parse(fs.readFileSync(path.join(DIR, 'add.json'), 'utf8'));
  for (const sec in A) {
    if (Array.isArray(A[sec])) C[sec] = (C[sec] || []).concat(A[sec]);
    else { C[sec] = C[sec] || {}; Object.assign(C[sec], A[sec]); }
  }
}
const PM = fs.existsSync(path.join(DIR, 'pagemap.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'pagemap.json'), 'utf8')) : null;

/* ---- בדיקות תקינות המילון ---- */
const SECS = ['exact', 'titles', 'addons', 'filters', 'ui', 'hyb'];
const problems = [];
SECS.forEach(sec => Object.entries(C[sec] || {}).forEach(([k, v]) => {
  if (!Array.isArray(v) || v.length < 3) return problems.push(`${sec}: ${k.slice(0, 40)} – מבנה שגוי`);
  v.slice(0, 3).forEach((t, i) => {
    if (!t || typeof t !== 'string') problems.push(`${sec}/${LANGS[i]}: חסר תרגום ל"${k.slice(0, 40)}"`);
    else if (/undefined|\[object/.test(t)) problems.push(`${sec}/${LANGS[i]}: ערך שבור ל"${k.slice(0, 40)}"`);
  });
}));

/* ---- פיצול לפי שפה (כמו pick() בגרסה הקודמת) ---- */
function exactFor(LI, keys) {
  const o = {};
  for (const sec of SECS) { const src = C[sec] || {}; for (const k in src) { if (keys && !keys.has(k)) continue; const t = src[k] && src[k][LI]; if (t && !(k in o)) o[k] = t; } }
  return o;
}
function coreFor(LI, sharedKeys) {
  const d = { exact: {}, towns: {}, sizes: {}, days: {}, addons: {} };
  // ליבה: כל הסעיפים מלבד exact, ומתוך exact רק טקסטים משותפים לדפים רבים
  for (const sec of SECS) { if (sec === 'exact') continue; const src = C[sec] || {}; for (const k in src) { const t = src[k] && src[k][LI]; if (t && !(k in d.exact)) d.exact[k] = t; } }
  for (const k of sharedKeys) { const t = C.exact[k] && C.exact[k][LI]; if (t) d.exact[k] = t; }
  for (const k in C.towns) { const t = C.towns[k]; d.towns[k] = LI === 1 ? t[1] : { n: t[LI] }; }
  for (const k in C.sizes) d.sizes[k] = C.sizes[k][LI];
  for (const k in C.days) d.days[k] = C.days[k][LI];
  for (const k in (C.addons || {})) d.addons[k] = C.addons[k][LI];
  d.tpl = C.tpl.map(t => [t[0], t[LI + 1]]);
  d.rules = C.rules.map(r => r[1] ? [r[0], r[1], r[5 + LI]] : [r[0], r[2 + LI], null]);
  return d;
}

/* ---- טקסטים משותפים ומפת דפים ---- */
const cnt = {};
if (PM) for (const k in PM) for (const h of new Set(PM[k])) cnt[h] = (cnt[h] || 0) + 1;
const shared = new Set(Object.keys(cnt).filter(h => cnt[h] >= SHARED_MIN && C.exact[h]));

/* ---- כתיבה ---- */
fs.rmSync(OUT, { recursive: true, force: true });
const size = { };
function write(rel, obj) {
  const f = path.join(OUT, rel), s = JSON.stringify(obj);
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s);
  return [Buffer.byteLength(s), zlib.brotliCompressSync(s).length];
}
const rep = [];
LANGS.forEach((L, LI) => {
  const c = write(`d/${L}/core.json`, coreFor(LI, shared));
  const a = write(`d/${L}/all.json`, { exact: exactFor(LI) });
  let pages = 0, pmax = 0, ptot = 0;
  if (PM) for (const k in PM) {
    if (!/^[a-z0-9_]{1,41}$/i.test(k)) continue;
    const keys = new Set(PM[k].filter(h => C.exact[h] && !shared.has(h)));
    const r = write(`d/${L}/p/${k}.json`, { exact: exactFor(LI, keys) });
    pages++; ptot += r[1]; pmax = Math.max(pmax, r[1]);
  }
  rep.push(`${L}: core ${(c[1] / 1024).toFixed(1)}K br | all ${(a[1] / 1024).toFixed(1)}K br | ${pages} page files, avg ${pages ? (ptot / pages / 1024).toFixed(2) : 0}K, max ${(pmax / 1024).toFixed(1)}K`);
});

/* ---- המנוע: מיזעור + בדיקות ---- */
const src = fs.readFileSync(path.join(DIR, 'engine.src.js'), 'utf8');
let min;
try { min = require('terser').minify_sync ? require('terser').minify_sync(src).code : null; } catch (e) { min = null; }
if (!min) min = src;
new Function(min); // בדיקת תחביר
fs.writeFileSync(path.join(OUT, 'engine.min.js'), min);
rep.push(`engine.min.js: ${(Buffer.byteLength(min) / 1024).toFixed(1)}K, ${(zlib.brotliCompressSync(min).length / 1024).toFixed(1)}K br`);

/* ---- הטוען (נכנס לקונימבו, inline): אסור </script> באמצע, אסור תווי 4-בייט ---- */
const loader = fs.readFileSync(path.join(DIR, 'loader.html'), 'utf8');
const inner = loader.replace(/^\s*<script>/, '').replace(/<\/script>\s*$/, '');
if (/<\/script/i.test(inner)) fail('loader contains </script> inside the code');
if (/[\u{10000}-\u{10FFFF}]/u.test(loader)) fail('loader contains 4-byte characters (Konimbo truncates them)');
new Function(inner);
rep.push(`loader: ${loader.length} chars, OK`);
rep.push(`shared texts moved to core: ${shared.size}${PM ? '' : ' (no pagemap yet)'}`);
rep.push(`dictionary problems: ${problems.length}`); problems.slice(0, 50).forEach(p => rep.push('  ' + p));
fs.writeFileSync(path.join(OUT, 'report.txt'), rep.join('\n') + '\n');
console.log(rep.join('\n'));
