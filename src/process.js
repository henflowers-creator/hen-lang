/* מעבד את תוצאות הסריקה (hen-scan.json) ל:
   pagemap.json – {מפתח-דף: [טקסטים בעברית שתורגמו בדף]} עבור build.js
   misses.json  – טקסטים שעדיין חסר להם תרגום: {טקסט: {n: מספר דפים, u: דוגמת כתובת, c: הקשר, a: מאפיין}}
   misses-report.txt – סיכום קריא                                                                      */
'use strict';
const fs = require('fs');
const S = JSON.parse(fs.readFileSync(process.argv[2] || 'hen-scan.json', 'utf8'));
const HE = /[\u0590-\u05FF]/;
const PM = {}, MS = {};
const pages = Object.entries(S.pages);
for (const [u, p] of pages) {
  if (!p || !p.k) continue;
  const set = new Set(PM[p.k] || []); (p.h || []).forEach(h => set.add(h)); PM[p.k] = [...set];
  const add = (t, extra) => { const m = MS[t] || (MS[t] = { n: 0, u: u, c: null, a: null }); m.n++; Object.assign(m, extra); };
  for (const [t, ctx] of Object.entries(p.m || {})) {
    if (t.startsWith('@')) { const i = t.indexOf(':'); add(t.slice(i + 1), { a: t.slice(1, i) }); }
    else add(t, { c: typeof ctx === 'string' && ctx !== t ? ctx : null });
  }
  if (p.t && HE.test(p.t)) add(p.t, { a: 'document.title' });
}
fs.writeFileSync('pagemap.json', JSON.stringify(PM));
fs.writeFileSync('misses.json', JSON.stringify(MS));
const list = Object.entries(MS).sort((a, b) => b[1].n - a[1].n);
const rep = [`pages scanned: ${pages.length}, page keys: ${Object.keys(PM).length}, missing texts: ${list.length}`,
  `not ok: ${pages.filter(([, p]) => !p.ok).length}, loader missing (injected): ${(S.noeng || []).length}, errors: ${(S.err || []).length}`, ''];
list.forEach(([t, m]) => rep.push(`${String(m.n).padStart(3)} | ${m.a ? '[' + m.a + '] ' : ''}${t.slice(0, 120)}${m.c ? '   ⟵ ' + m.c.slice(0, 80) : ''}   (${decodeURIComponent(m.u).slice(0, 50)})`));
fs.writeFileSync('misses-report.txt', rep.join('\n') + '\n');
console.log(rep.slice(0, 3).join('\n'));
