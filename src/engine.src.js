(function () {
  'use strict';
  try {
  /* HEN-LANG v2 – תוסף חיצוני. נטען ע"י ההייבריד הקטן (loader) בלבד; הבדיקה מי מקבל את התוסף נמצאת שם. */
  if (window.__henLang) return; window.__henLang = 1;
  var CFG = window.__henCfg || {};
  var BASE = CFG.d || '';            // כתובת תיקיית המילונים (כולל גרסה)
  var LS = window.localStorage, Q = new URLSearchParams(location.search);
  function ls(k, v) { try { if (v === undefined) return LS.getItem(k); if (v === null) LS.removeItem(k); else LS.setItem(k, v); } catch (e) { return null; } }
  if (!BASE) return;

  var NAMES = { he: '\u05E2\u05D1\u05E8\u05D9\u05EA', en: 'English', ru: '\u0420\u0443\u0441\u0441\u043A\u0438\u0439', fr: 'Fran\u00E7ais' };
  /* שפה מהכתובת: רק בקישורים שלנו (אותיות קטנות: ?lang=en|ru|fr|he). חזרה מחברת האשראי מגיעה עם lang=EN/HE – לא בחירה של הגולש, מתעלמים */
  var q = Q.get('lang') || '', payRet = /^\/success/.test(location.pathname) || Q.has('uniqueID') || Q.has('txId') || Q.has('cgUid');
  if (!payRet && /^(en|ru|fr|he)$/.test(q)) { ls('hen_lang', q); ls('hen_lang_src', 'u'); }
  /* תיקון חד-פעמי (25/12/2026): שפה זרה שנשמרה בלי בחירה אמיתית (באג החזרה מהתשלום 22-25/12) – חוזרים לעברית */
  if (!ls('hen_fix1')) { var l0 = ls('hen_lang'); if (l0 && l0 !== 'he' && ls('hen_lang_src') !== 'u') ls('hen_lang', null); ls('hen_fix1', '1'); }
  var lang = ls('hen_lang') || 'he'; if (!NAMES[lang]) lang = 'he';
  var LI = { en: 0, ru: 1, fr: 2 }[lang];
  var HE = /[\u0590-\u05FF]/;
  /* קיצורים: טקסטים שבתרגום המלא ארוכים מדי למקום שלהם (שורת הטלפון בהדר, תפריט הקטגוריות העליון) */
  var OVR = {
    '\u05DC\u05DB\u05DC \u05E9\u05D0\u05DC\u05D4, \u05E6\u05D5\u05D5\u05EA \u05D4\u05E9\u05D5\u05D6\u05E8\u05D9\u05DD:': ['Questions? Our florists:', '\u0412\u043E\u043F\u0440\u043E\u0441\u044B? \u0424\u043B\u043E\u0440\u0438\u0441\u0442\u044B:', 'Questions ? Fleuristes :'],
    '\u05DC\u05DB\u05DC \u05E9\u05D0\u05DC\u05D4, \u05E6\u05D5\u05D5\u05EA \u05D4\u05E9\u05D5\u05D6\u05E8\u05D9\u05DD: 09-9745678': ['Questions? Our florists: 09-9745678', '\u0412\u043E\u043F\u0440\u043E\u0441\u044B? \u0424\u043B\u043E\u0440\u0438\u0441\u0442\u044B: 09-9745678', 'Questions ? Fleuristes : 09-9745678']
  };
  var NAVSEL = '.element_general_prime_categories ul.store_categories > li > a';
  var NAV = {
    '\u05D6\u05E8\u05D9 \u05E4\u05E8\u05D7\u05D9\u05DD': ['Bouquets', '\u0411\u0443\u043A\u0435\u0442\u044B', 'Bouquets'],
    '\u05E1\u05D9\u05D3\u05D5\u05E8\u05D9 \u05E4\u05E8\u05D7\u05D9\u05DD': ['Arrangements', '\u041A\u043E\u043C\u043F\u043E\u0437\u0438\u0446\u0438\u0438', 'Compositions'],
    '\u05D6\u05E8 \u05DE\u05EA\u05D5\u05E7': ['Sweet', '\u0421\u043B\u0430\u0434\u043A\u0438\u0435', 'Gourmands'],
    '\u05D4\u05DE\u05D9\u05D5\u05D7\u05D3\u05D9\u05DD \u05E9\u05DC\u05E0\u05D5': ['Specials', '\u041E\u0441\u043E\u0431\u044B\u0435', 'Sp\u00E9cial'],
    '\u05E2\u05E6\u05D9\u05E6\u05D9\u05DD': ['Plants', '\u0420\u0430\u0441\u0442\u0435\u043D\u0438\u044F', 'Plantes'],
    '\u05E9\u05D5\u05E7\u05D5\u05DC\u05D3': ['Chocolate', '\u0428\u043E\u043A\u043E\u043B\u0430\u0434', 'Chocolat'],
    '\u05D6\u05E8\u05D9 \u05DB\u05DC\u05D4': ['Bridal', '\u0421\u0432\u0430\u0434\u0435\u0431\u043D\u044B\u0435', 'Mari\u00E9e'],
    '\u05D6\u05E8\u05D9 \u05D0\u05D1\u05DC': ['Funeral', '\u0422\u0440\u0430\u0443\u0440\u043D\u044B\u0435', 'Deuil'],
    '\u05EA\u05D5\u05E1\u05E4\u05D5\u05EA': ['Add-ons', '\u0414\u043E\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F', 'Extras']
  };

  /* בלי מסך ריק: הדף מוצג מיד, והטקסט מתחלף כשהתרגום מוכן */

  /* ---------- dictionary ----------
     הקבצים בנויים מראש לשפה אחת (build.js):
       core.json – {exact, towns, sizes, days, addons, tpl, rules}: ממשק, תפריטים, עגלה, יישובים, שמות מוצרים, טקסטים משותפים
       p/<מפתח-דף>.json – {exact}: הטקסטים של הדף הספציפי (מוצר / קטגוריה / דף תוכן)
       all.json – {exact}: כל הטקסטים, נטען ברקע אחרי שהדף כבר מתורגם (ונשמר במטמון הדפדפן) */
  var D = null, TPL = [], RUL = [], EP = 1;
  /* יומן מקור: לכל טקסט/מאפיין/בלוק שתורגם נשמר המקור העברי – כך מחליפים שפה במקום, בלי טעינה מחדש */
  var REG = [], PAUSE = false;
  function keepText(t) { if (t.__heo === undefined) { t.__heo = t.nodeValue; REG.push(t); } }
  function keepAttr(el, a, v) { if (!el.__hea) { el.__hea = {}; REG.push(el); } if (!(a in el.__hea)) el.__hea[a] = v; }
  function origClone(n) {
    if (n.nodeType === 3) return document.createTextNode(n.__heo !== undefined ? n.__heo : n.nodeValue);
    var c = n.cloneNode(false); if (n.__hea) for (var a in n.__hea) { if (a === '#text') continue; if (a === '#value') c.value = n.__hea[a]; else c.setAttribute(a, n.__hea[a]); }
    if (n.__hea && '#text' in n.__hea) { c.textContent = n.__hea['#text']; return c; }
    for (var ch = n.firstChild; ch; ch = ch.nextSibling) c.appendChild(origClone(ch)); return c;
  }
  /* text-indent מימין במקור (מקום לאייקון/תמונה) מתהפך לשמאל כשהטקסט משמאל לימין – מעבירים אותו לריווח מימין (הפיך) */
  function fixIndent(el) {
    try {
      var s = getComputedStyle(el); if (s.direction !== 'rtl' || s.display === 'inline') return;
      var v = parseFloat(s.textIndent); if (!(v > 0)) return;
      keepAttr(el, 'style', el.getAttribute('style') || '');
      el.style.setProperty('padding-right', (parseFloat(s.paddingRight) || 0) + v + 'px', 'important'); el.style.setProperty('text-indent', '0', 'important');
    } catch (e) { }
  }
  function keepBlock(el) { if (!el.__heb) { el.__heb = Array.prototype.map.call(el.childNodes, origClone); REG.push(el); } }
  function restoreAll() {
    for (var i = REG.length - 1; i >= 0; i--) {
      var n = REG[i];
      if (n.nodeType === 3) { if (n.__heo !== undefined) { n.nodeValue = n.__heo; delete n.__heo; } continue; }
      if (n.__heb) { while (n.firstChild) n.removeChild(n.firstChild); n.__heb.forEach(function (c) { n.appendChild(c); }); delete n.__heb; }
      if (n.__hea) { for (var a in n.__hea) { if (a === '#text') n.textContent = n.__hea[a]; else if (a === '#value') n.value = n.__hea[a]; else if (a === 'style' && !n.__hea[a]) n.removeAttribute('style'); else n.setAttribute(a, n.__hea[a]); } delete n.__hea; }
      delete n.__henDone; n.__hen = 0; n.__henB = 0;
    }
    REG = [];
    Array.prototype.forEach.call(document.querySelectorAll('[data-hen-bd]'), function (e) { e.removeAttribute('data-hen-bd'); });
  }
  /* מצב תיעוד לסריקה בלבד (hen_rec=1 בדפדפן הבודק): אילו טקסטים תורגמו בדף ואילו חסרים */
  var REC = ls('hen_rec') === '1' ? (window.__henRec = { h: {}, m: {} }) : null;
  function hit(k) { if (REC) REC.h[k] = 1; }
  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function addExact(o) { var n = 0; if (o && o.exact) for (var k in o.exact) { if (o.exact[k] && D.exact[k] !== o.exact[k]) { D.exact[k] = o.exact[k]; n++; } } return n; }
  var XTRA = {",\u05dc\u05db\u05dc \u05e9\u05d0\u05dc\u05d4": ["Any questions?", "\u0415\u0441\u0442\u044c \u0432\u043e\u043f\u0440\u043e\u0441\u044b?", "Des questions ?"], "\u05d8\u05dc\u05e4\u05d5\u05df:": ["Phone:", "\u0422\u0435\u043b\u0435\u0444\u043e\u043d:", "T\u00e9l\u00e9phone :"], "\u05e0\u05d9\u05d9\u05d3:": ["Mobile:", "\u041c\u043e\u0431\u0438\u043b\u044c\u043d\u044b\u0439:", "Portable :"], "\u05e4\u05e7\u05e1:": ["Fax:", "\u0424\u0430\u043a\u0441:", "Fax :"], "\u05d3\u05dc\u05d2 \u05dc\u05ea\u05d5\u05db\u05df \u05de\u05e8\u05db\u05d6\u05d9": ["Skip to main content", "\u041f\u0435\u0440\u0435\u0439\u0442\u0438 \u043a \u043e\u0441\u043d\u043e\u0432\u043d\u043e\u043c\u0443 \u0441\u043e\u0434\u0435\u0440\u0436\u0430\u043d\u0438\u044e", "Aller au contenu principal"], "\u05d3\u05dc\u05d2 \u05dc\u05ea\u05d7\u05d9\u05dc\u05ea \u05d4\u05d3\u05e3": ["Back to top", "\u041d\u0430\u0432\u0435\u0440\u0445", "Retour en haut de page"], "\u05dc\u05db\u05dc \u05e9\u05d0\u05dc\u05d4,": ["Any questions?", "\u0415\u0441\u0442\u044c \u0432\u043e\u043f\u0440\u043e\u0441\u044b?", "Des questions ?"], "\u05de\u05d7\u05d9\u05e8:": ["Price:", "\u0426\u0435\u043d\u0430:", "Prix :"], "\u05de\u05d7\u05d9\u05e8 \u05dc\u05d9\u05d7\u05f3": ["Unit price", "\u0426\u0435\u043d\u0430 \u0437\u0430 \u0448\u0442.", "Prix unitaire"], "\u05d4\u05d8\u05d1\u05d5\u05ea \u05dc\u05e9\u05d3\u05e8\u05d5\u05d2 \u05d7\u05d1\u05d9\u05dc\u05d4": ["Package upgrade", "\u0423\u043b\u0443\u0447\u0448\u0435\u043d\u0438\u0435 \u043f\u0430\u043a\u0435\u0442\u0430", "Option du pack"], "\u05d4\u05d8\u05d1\u05d5\u05ea \u05dc\u05e9\u05d3\u05e8\u05d5\u05d2 \u05d7\u05d1\u05d9\u05dc\u05d4:": ["Package upgrade:", "\u0423\u043b\u0443\u0447\u0448\u0435\u043d\u0438\u0435 \u043f\u0430\u043a\u0435\u0442\u0430:", "Option du pack :"], "\u05d4\u05d8\u05d1\u05d5\u05ea \u05dc\u05e9\u05d3\u05e8\u05d5\u05d2 \u05d7\u05d1\u05d9\u05dc\u05d4: \u05de\u05e9\u05dc\u05d5\u05d7 \u05d7\u05d9\u05e0\u05dd": ["Package upgrade: free delivery", "\u0423\u043b\u0443\u0447\u0448\u0435\u043d\u0438\u0435 \u043f\u0430\u043a\u0435\u0442\u0430: \u0431\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u0430\u044f \u0434\u043e\u0441\u0442\u0430\u0432\u043a\u0430", "Option du pack : livraison offerte"], "\u05d4\u05de\u05e9\u05da \u05dc\u05d4\u05d6\u05de\u05e0\u05d4": ["Continue to checkout", "\u041e\u0444\u043e\u0440\u043c\u0438\u0442\u044c \u0437\u0430\u043a\u0430\u0437", "Passer la commande"], "\u05de\u05de\u05e9\u05d9\u05db\u05d9\u05dd \u05dc\u05d1\u05d9\u05e6\u05d5\u05e2 \u05d4\u05d6\u05de\u05e0\u05d4": ["Continue to checkout", "\u041e\u0444\u043e\u0440\u043c\u0438\u0442\u044c \u0437\u0430\u043a\u0430\u0437", "Passer la commande"], "\u05de\u05de\u05e9\u05d9\u05db\u05d9\u05dd \u05dc\u05d4\u05d5\u05e1\u05d9\u05e3 \u05de\u05d5\u05e6\u05e8\u05d9\u05dd": ["Continue shopping", "\u041f\u0440\u043e\u0434\u043e\u043b\u0436\u0438\u0442\u044c \u043f\u043e\u043a\u0443\u043f\u043a\u0438", "Continuer mes achats"], "\u05ea\u05d0\u05e8\u05d9\u05da \u05de\u05e9\u05dc\u05d5\u05d7": ["Delivery date", "\u0414\u0430\u0442\u0430 \u0434\u043e\u0441\u0442\u0430\u0432\u043a\u0438", "Date de livraison"], "\u05ea\u05d5\u05e1\u05e4\u05d5\u05ea \u05d5\u05e9\u05d3\u05e8\u05d5\u05d2\u05d9\u05dd": ["Add-ons & upgrades", "\u0414\u043e\u043f\u043e\u043b\u043d\u0435\u043d\u0438\u044f \u0438 \u0443\u043b\u0443\u0447\u0448\u0435\u043d\u0438\u044f", "Suppl\u00e9ments et options"], "\u05d1\u05d7\u05e8 \u05ea\u05d5\u05e1\u05e4\u05d5\u05ea": ["Choose add-ons", "\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0434\u043e\u043f\u043e\u043b\u043d\u0435\u043d\u0438\u044f", "Choisissez des suppl\u00e9ments"], "\u05e7\u05e8\u05d0 \u05e2\u05d5\u05d3...": ["Read more...", "\u0427\u0438\u0442\u0430\u0442\u044c \u0434\u0430\u043b\u0435\u0435...", "Lire la suite..."], "\u05d7\u05d5\u05d5\u05ea \u05d3\u05e2\u05ea": ["Reviews", "\u041e\u0442\u0437\u044b\u0432\u044b", "Avis"], "\u05de\u05d9\u05d3\u05e2 \u05e0\u05d5\u05e1\u05e3": ["More info", "\u041f\u043e\u0434\u0440\u043e\u0431\u043d\u0435\u0435", "Plus d'infos"], "\u05de\u05e9\u05dc\u05d5\u05d7 \u05d7\u05d9\u05e0\u05dd \u05d1\u05db\u05dc \u05d4\u05d6\u05de\u05e0\u05d4 \u05d1\u05d0\u05ea\u05e8!": ["Free delivery on every online order!", "\u0411\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u0430\u044f \u0434\u043e\u0441\u0442\u0430\u0432\u043a\u0430 \u043f\u0440\u0438 \u043b\u044e\u0431\u043e\u043c \u0437\u0430\u043a\u0430\u0437\u0435 \u043d\u0430 \u0441\u0430\u0439\u0442\u0435!", "Livraison offerte pour toute commande en ligne !"], "\u05de\u05ea\u05d0\u05e8\u05d9\u05da:": ["From date:", "\u0421 \u0434\u0430\u0442\u044b:", "\u00c0 partir du :"], "\u05ea\u05e9\u05d5\u05d1\u05d4": ["Answer", "\u041e\u0442\u0432\u0435\u0442", "R\u00e9ponse"], "\u05de\u05d0\u05ea \u05de\u05e0\u05d4\u05dc \u05d4\u05d0\u05ea\u05e8": ["by the site manager", "\u043e\u0442 \u0430\u0434\u043c\u0438\u043d\u0438\u0441\u0442\u0440\u0430\u0442\u043e\u0440\u0430 \u0441\u0430\u0439\u0442\u0430", "par l'administrateur du site"]};
  var XRUL = [["^\u05d4\u05d6\u05de\u05e0\u05d5\u05ea \u05dc\u05d0\u05e1\u05e4\u05e7\u05d4 \u05de\u05d4\u05d9\u05d5\u05dd \u05dc\u05d4\u05d9\u05d5\u05dd \u05e2\u05d3 \u05d4\u05e9\u05e2\u05d4 (\\d{1,2}:\\d{2})$", null, "Same-day delivery for orders placed by $1", "\u0414\u043e\u0441\u0442\u0430\u0432\u043a\u0430 \u0432 \u0434\u0435\u043d\u044c \u0437\u0430\u043a\u0430\u0437\u0430 \u2014 \u043f\u0440\u0438 \u0437\u0430\u043a\u0430\u0437\u0435 \u0434\u043e $1", "Livraison le jour m\u00eame pour toute commande pass\u00e9e avant $1"], ["^\u05d0\u05d7\u05e8\u05d9 (\\d{1,2}:\\d{2}) \u2013 \u05e0\u05e1\u05e4\u05e7 \u05d0\u05ea \u05d4\u05d6\u05de\u05e0\u05ea\u05db\u05dd \u05de\u05d7\u05e8 \u05d0\u05d5 \u05d1\u05db\u05dc \u05ea\u05d0\u05e8\u05d9\u05da \u05e9\u05ea\u05d1\u05d7\u05e8\u05d5$", null, "After $1 \u2013 we'll deliver your order tomorrow or on any date you choose", "\u041f\u043e\u0441\u043b\u0435 $1 \u2014 \u0434\u043e\u0441\u0442\u0430\u0432\u0438\u043c \u0432\u0430\u0448 \u0437\u0430\u043a\u0430\u0437 \u0437\u0430\u0432\u0442\u0440\u0430 \u0438\u043b\u0438 \u0432 \u043b\u044e\u0431\u043e\u0439 \u0432\u044b\u0431\u0440\u0430\u043d\u043d\u044b\u0439 \u0432\u0430\u043c\u0438 \u0434\u0435\u043d\u044c", "Apr\u00e8s $1 \u2013 nous livrerons votre commande demain ou \u00e0 la date de votre choix"], ["^\u05de\u05e9\u05dc\u05d5\u05d7 \u05d7\u05d9\u05e0\u05dd \u05d1\u05e7\u05e0\u05d9\u05d4 \u05de\u05e2\u05dc \u20aa(\\d+) ?:$", null, "Free delivery on orders over \u20aa$1:", "\u0411\u0435\u0441\u043f\u043b\u0430\u0442\u043d\u0430\u044f \u0434\u043e\u0441\u0442\u0430\u0432\u043a\u0430 \u043f\u0440\u0438 \u0437\u0430\u043a\u0430\u0437\u0435 \u043e\u0442 \u20aa$1:", "Livraison offerte d\u00e8s \u20aa$1 d'achat :"], ["^(\\d) \u05db\u05d5\u05db\u05d1\u05d9\u05dd$", null, "$1 stars", "\u0417\u0432\u0451\u0437\u0434: $1", "$1 \u00e9toiles"], ["^(\\d+) \u05e9\u05d0\u05dc\u05d5\u05ea$", null, "$1 questions", "\u0412\u043e\u043f\u0440\u043e\u0441\u043e\u0432: $1", "$1 questions"], ["^\u05de\u05d0\u05ea (.+)$", null, "by $1", "\u043e\u0442 $1", "par $1"]];
  function prep() {
    var k0; for (k0 in XTRA) if (!D.exact[k0]) D.exact[k0] = XTRA[k0][LI];
    XRUL.forEach(function (r) { try { RUL.push([new RegExp(r[0]), r[2 + LI], null]); } catch (e) { } });
    var names = Object.keys(D.towns).sort(function (a, b) { return b.length - a.length; });
    var alt = '(' + names.map(esc).join('|') + ')';
    D.tpl.forEach(function (t) { TPL.push([new RegExp('^' + esc(t[0]).split('\\{T\\}').join(alt) + '$'), t[1]]); });
    D.rules.forEach(function (r) { try { RUL.push([new RegExp(r[0]), r[1], r[2]]); } catch (e) { } });
  }
  function town(h, k) { var o = D.towns[h]; if (!o) return h; return k === 'L' ? (o.l || o.n) : k === 'A' ? (o.a || o.n) : o.n; }
  var DAYFS = [{ 'ב': 'on {d}', 'ל': 'for {d}' }, { 'ב': 'в {d}', 'ל': 'на {d}' }, { 'ב': '{d}', 'ל': 'pour {d}' }];

  function tr(s) { var r = tr0(s); return (typeof r === 'string' && r && r.indexOf('undefined') < 0) ? r : null; }
  function tr0(s) {
    var k = norm(s); if (!k || !HE.test(k)) return null;
    if (OVR[k]) return OVR[k][LI];
    var v = D.exact[k]; if (v) { hit(k); return v; }
    if (D.towns[k]) return D.towns[k].n;
    var m = k.match(/^(.+?)\s?\((\d+)\)$/); if (m && D.exact[m[1]]) return D.exact[m[1]] + ' (' + m[2] + ')';
    var sp = k.match(/^(.+?) ([+\-]?[\d,.]+ ?\u20AA)$/); if (sp && (D.sizes[sp[1]] || D.exact[sp[1]])) return (D.sizes[sp[1]] || D.exact[sp[1]]) + ' ' + sp[2];
    for (var i = 0; i < TPL.length; i++) { var mm = k.match(TPL[i][0]); if (mm) { var tw = mm.slice(1); return TPL[i][1].replace(/\{([NLA]?)(\d)\}/g, function (x, kk, n) { return town(tw[+n], kk); }); } }
    for (var j = 0; j < RUL.length; j++) {
      var r = RUL[j], g = k.match(r[0]); if (!g) continue;
      switch (r[1]) {
        case 'TOWN': if (D.towns[g[1]]) return r[2].replace(/\{([NLA]?)0\}/, function (x, kk) { return town(g[1], kk || 'N'); }); continue;
        case 'TITLE': if (D.exact[g[1]]) { hit(g[1]); return r[2].replace('{0}', D.exact[g[1]]); } continue;
        case 'LABEL': if (D.exact[g[1]]) hit(g[1]); return r[2].replace('{0}', D.exact[g[1]] || g[1]);
        case 'TOWNMSG': return r[2].replace('{0}', D.towns[g[1]] ? town(g[1], 'A') : g[1]);
        case 'SIZE': return (D.exact['\u05D1\u05D7\u05E8 \u05D2\u05D5\u05D3\u05DC'] || 'Size') + ': ' + (D.sizes[g[1]] || g[1]);
        case 'DAYNAME': return r[2].replace('{0}', D.days[g[1]] || g[1]);
        case 'DAY': return DAYFS[LI][g[1]].replace('{d}', D.days[g[2]] || g[2]) + (g[3] || '');
        default: return k.replace(r[0], r[1]);
      }
    }
    return null;
  }
  function trMulti(s) { // multi-line text (cart notice box)
    if (s.indexOf('\n') < 0) return tr(s);
    var ch = false, out = s.split('\n').map(function (l) { var r = tr(l); if (r) { ch = true; return l.match(/^\s*/)[0] + r; } return l; });
    return ch ? out.join('\n') : null;
  }

  /* ---------- DOM ---------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, OPTION: 1 };
  /* לא מתרגמים: צ'אט, ביקורות ושאלות-תשובות של לקוחות, כלי הצוות (העתקת קישור), מילון שמות הפרחים */
  var NOTR = '#hen-chat,.hc-leave,.hen-notr,[contenteditable],.FlipClockWrapper_285055 .title,#item_reviews_content,#item_qa_content,.answer_content,#hen-send,[class*="elfsight-app"],#__EAAPS_PORTAL,[class*="eapps-"]' + (CFG.k === 'p20162' ? ',#longMessageMEM' : '') + (CFG.k === 'p54534' ? ',#page_show_content' : ''); /* דף BouquetMate – יש לו אתר בינלאומי משלו */
  /* בלוקים: טקסט שמפוצל בין כמה צמתים (למשל <strong>כותרת –</strong> המשך) מתורגם כשלם */
  var BLK = 'p,li,h1,h2,h3,h4,h5,h6,td,th,dt,dd,blockquote,figcaption,label,a,strong,b,em,span';
  var BAD = /^(INPUT|SELECT|TEXTAREA|BUTTON|IMG|svg|IFRAME|UL|OL|DIV|P|TABLE|SCRIPT|STYLE)$/;
  function btext(el) { var o = ''; for (var c = el.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3) o += c.nodeValue; else if (c.nodeType === 1) o += (c.nodeName === 'BR' ? ' ' : btext(c)); } return o; }
  function heCount(el) { var n = 0, w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), t; while ((t = w.nextNode())) if (HE.test(t.nodeValue)) n++; return n; }
  function inlineOnly(el) { var all = el.getElementsByTagName('*'); for (var i = 0; i < all.length; i++) if (BAD.test(all[i].nodeName)) return false; return true; }
  function setBlock(el, r) {
    /* שומר קישורים/הדגשות: אלמנט פנימי שתרגומו מופיע בטקסט המתורגם נעטף מחדש באותו אלמנט */
    var marks = [], used = [];
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 1 || c.nodeName === 'BR') continue;
      var t = norm(btext(c)); if (!t) continue;
      var tt = HE.test(t) ? (D.exact[t] || (D.towns[t] && D.towns[t].n) || null) : t;
      if (tt && D.exact[t]) hit(t);
      if (!tt) continue;
      var from = 0, p = -1;
      while ((p = r.indexOf(tt, from)) > -1) { var ok = true; for (var i = 0; i < used.length; i++) if (p < used[i][1] && p + tt.length > used[i][0]) { ok = false; break; } if (ok) break; from = p + 1; }
      if (p > -1) { used.push([p, p + tt.length]); marks.push([p, tt, c]); }
    }
    if (!marks.length) {
      var f = el.firstElementChild, lead = el.firstChild;
      while (lead && lead.nodeType === 3 && !lead.nodeValue.trim()) lead = lead.nextSibling;
      if (f && lead === f && /^(STRONG|B)$/.test(f.nodeName) && norm(f.textContent) !== norm(btext(el))) {
        var m = r.match(/^(.+?\s*[\u2013\u2014\-:])\s+([\s\S]+)$/) || r.match(/^(.+?[.?!])\s+([\s\S]+)$/);
        if (m) marks.push([0, m[1], f]);
      }
    }
    el.setAttribute('data-hen-bd', '1'); fixIndent(el);
    /* "\n" בתרגום = ירידת שורה (<br>) כמו במקור */
    function txt(fr, t) { t.split('\n').forEach(function (p, i) { if (i) fr.appendChild(document.createElement('br')); if (p) fr.appendChild(document.createTextNode(p)); }); }
    marks.sort(function (x, y) { return x[0] - y[0]; });
    var frag = document.createDocumentFragment(), pos = 0;
    marks.forEach(function (mk) {
      if (mk[0] > pos) txt(frag, r.slice(pos, mk[0]));
      var cl = mk[2]; cl.textContent = mk[1]; frag.appendChild(cl); pos = mk[0] + mk[1].length;
    });
    if (pos < r.length) txt(frag, r.slice(pos));
    while (el.firstChild) el.removeChild(el.firstChild); el.appendChild(frag);
  }
  function blocks(root) {
    var list = root.matches && root.matches(BLK) ? [root] : [];
    list = list.concat(Array.prototype.slice.call(root.querySelectorAll(BLK)));
    list.forEach(function (el) {
      if (el.__henB === EP || el.__henDone || !el.firstElementChild || el.closest(NOTR)) return;
      var raw = btext(el); if (raw.length > 3000 || !HE.test(raw)) return;
      var k = norm(raw), r = D.exact[k]; el.__henB = EP;
      if (!r && REC && inlineOnly(el) && heCount(el) >= 2) { /* בסריקה: פסקה שלמה בלי תרגום – נרשמת כיחידה אחת, בדיוק כמו שהמנוע מחפש */
        for (var an = el.parentElement; an; an = an.parentElement) if (an.__henRB) break;
        if (!an) { el.__henRB = 1; REC.b = REC.b || {}; REC.b[k] = 1; }
      }
      if (!r || !inlineOnly(el) || heCount(el) < 2) return;
      hit(k);
      el.__henDone = 1; keepBlock(el); setBlock(el, r);
    });
  }
  /* קיצורים לטקסטים במקומות צרים: [סלקטור, תרגום מלא, קיצור] */
  /* כותרות השלבים בדף המוצר (פס ירוק צר – 156px): גרסה קצרה */
  var TOPIC = {
    '\u05D1\u05D7\u05E8 \u05D2\u05D5\u05D3\u05DC': ['Size', '\u0420\u0430\u0437\u043C\u0435\u0440', 'Taille'],
    '\u05D1\u05D7\u05E8 \u05EA\u05D5\u05E1\u05E4\u05D5\u05EA': ['Add-ons', '\u0414\u043E\u043F\u043E\u043B\u043D\u0435\u043D\u0438\u044F', 'Extras'],
    '\u05EA\u05D0\u05E8\u05D9\u05DA \u05DE\u05E9\u05DC\u05D5\u05D7': ['Date', '\u0414\u0430\u0442\u0430', 'Date']
  };
  var SHORT = [['a.float_icon', '\u041F\u043E\u0434\u0430\u0440\u043E\u0447\u043D\u044B\u0435 \u043D\u0430\u0431\u043E\u0440\u044B', '\u041D\u0430\u0431\u043E\u0440\u044B'], ['.fixed_buy_now', 'Ajouter au panier', 'Au panier']];
  var BDOK = /^(BR|B|STRONG|I|EM|SMALL|SUP|SUB|U|SPAN)$/;
  function bd(p) {
    if (!p || p.nodeType !== 1 || p.closest('#hen-menu')) return; for (var i = 0; i < p.children.length; i++) if (!BDOK.test(p.children[i].nodeName)) return; p.setAttribute('data-hen-bd', '1'); fixIndent(p);
    /* כותרת/פסקה שכל התוכן שלה הוא הטקסט המתורגם (למשל <h2><strong>…</strong></h2>) – גם היא מיושרת לפי השפה */
    var q = p.parentElement; if (q && /^(H[1-6]|P|LI|TD|DT|DD)$/.test(q.nodeName) && q.closest('[id^="category_bottomDesc_"],.category_desc,#page_show_content') && norm(q.textContent) === norm(p.textContent)) q.setAttribute('data-hen-bd', '1');
  }
  function walk(root) {
    if (!root || !root.querySelectorAll || (root.closest && root.closest(NOTR))) return;
    Array.prototype.forEach.call(root.querySelectorAll('.item_desc'), function (el) { if (el.__henDone || el.__hen === EP) return; var r = D.addons[norm(el.textContent)]; if (r) { keepAttr(el, '#text', el.textContent); el.textContent = r; el.__henDone = 1; } el.__hen = EP; el.__henB = EP; });
    try { blocks(root); } catch (e) { }
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return (!p || SKIP[p.nodeName] || p === document.body || (p.nodeName === 'LABEL' && /\bchoose_size\b/.test(p.className)) || (p.closest && p.closest(NOTR))) ? 2 : 1; } });
    var n, list = []; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      if ((t.__hen === t.nodeValue && t.__henE === EP) || !HE.test(t.nodeValue)) return;
      var nk = norm(t.nodeValue), pa = t.parentNode;
      var r = (NAV[nk] && pa.closest && pa.closest(NAVSEL)) ? NAV[nk][LI] : (TOPIC[nk] && pa.closest && pa.closest('.upgrade_topic_title,.friend_item_option_carousel h3')) ? TOPIC[nk][LI] : trMulti(t.nodeValue);
      if (r && pa.closest) for (var si = 0; si < SHORT.length; si++) if (SHORT[si][1] === r && pa.closest(SHORT[si][0])) { r = SHORT[si][2]; break; }
      if (r) { keepText(t); t.nodeValue = t.nodeValue.match(/^\s*/)[0] + r.replace(/^\s+/, '') + t.nodeValue.match(/\s*$/)[0]; bd(pa); }
      else if (REC && nk.length > 1) { var inb = false; for (var an2 = pa; an2; an2 = an2.parentElement) if (an2.__henRB) { inb = true; break; } if (!inb) REC.m[nk] = 1; }
      t.__hen = t.nodeValue; t.__henE = EP;
    });
    Array.prototype.forEach.call(root.querySelectorAll('[placeholder],[title],[alt],[aria-label],input[type=submit],input[type=button],option'), function (el) {
      if (el.closest(NOTR)) return;
      ['placeholder', 'title', 'alt', 'aria-label'].forEach(function (a) { var v = el.getAttribute(a); if (v && HE.test(v)) { var r = tr(v); if (r) { keepAttr(el, a, v); el.setAttribute(a, r); } else if (REC) REC.m['@' + a + ':' + norm(v)] = 1; } });
      if ((el.type === 'submit' || el.type === 'button') && HE.test(el.value)) { var r2 = tr(el.value); if (r2) { keepAttr(el, '#value', el.value); el.value = r2; } }
      if (el.tagName === 'OPTION' && HE.test(el.textContent)) { if (!el.hasAttribute('value')) el.setAttribute('value', el.textContent); var r3 = tr(el.textContent); if (r3) { keepAttr(el, '#text', el.textContent); el.textContent = r3; } }
    });
    timer();
  }
  var lastTT = null;
  function timer() { // overlay – original text stays in DOM (290630 reads it)
    var t = document.querySelector('.FlipClockWrapper_285055 .title'); if (!t) return;
    var o = t.parentNode.querySelector('.hen-tt');
    if (o && lastTT === t.innerHTML) return;
    lastTT = t.innerHTML;
    var c = t.cloneNode(true), ch = false;
    /* ההערה האפורה וטקסט הסגירה – לא בעותק: קוד הטיימר באתר מחפש אותם בכל .title ומעביר/מחבר אותם (הכפלה) */
    Array.prototype.forEach.call(c.querySelectorAll('.hen-tm-note,.hen-tm-closed'), function (x) { x.remove(); });
    var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (!HE.test(n.nodeValue)) continue; var r = trMulti(n.nodeValue); if (r) { n.nodeValue = n.nodeValue.match(/^\s*/)[0] + r.replace(/^\s+/, '') + n.nodeValue.match(/\s*$/)[0]; ch = true; bd(n.parentNode); } }
    if (!ch) { if (o) o.remove(); t.style.removeProperty('display'); return; }
    c.className = t.className + ' hen-tt hen-notr'; c.setAttribute('data-hen-bd', '1');
    if (o) o.parentNode.replaceChild(c, o); else t.parentNode.insertBefore(c, t.nextSibling);
    t.style.display = 'none';
  }


  /* ---------- confirm() texts (304683) ---------- */
  var oc = window.confirm;
  window.confirm = function (msg) { try { if (D && HE.test(msg)) { var r = trMulti(String(msg)); if (r) msg = r; } } catch (e) { } return oc.call(window, msg); };

  /* ---------- city field: foreign names -> Hebrew value ---------- */
  function cityHelper() {
    var inp = document.getElementById('additional_input152515'); if (!inp || inp.__henCity) return; inp.__henCity = 1;
    var box = document.createElement('div'); box.className = 'hen-city-sug hen-notr';
    box.style.cssText = 'display:none;position:absolute;z-index:50;left:0;right:0;background:#fff;border:1px solid #D4D7DA;border-radius:4px;box-shadow:0 4px 12px rgba(0,0,0,.12);direction:ltr;text-align:left;max-height:220px;overflow:auto';
    (inp.parentNode || document.body).appendChild(box);
    function list() { var o = document.querySelectorAll('#cityname option'), a = []; for (var i = 0; i < o.length; i++) { var he = o[i].value || o[i].textContent; if (he) a.push(he); } return a; }
    function foreign(he) { var base = he.replace(/\s*\(.*\)\s*$/, ''), t = D.towns[base]; var f = t ? t.n : null; var m = he.match(/\((.+)\)\s*$/); if (f && m && D.towns[m[1]]) f += ' (' + D.towns[m[1]].n + ')'; return f || tr(he); }
    function lc(s) { return String(s || '').toLowerCase().replace(/[\s\-'’]/g, ''); }
    inp.addEventListener('input', function () {
      var v = inp.value.trim(); box.innerHTML = ''; if (!v || HE.test(v)) { box.style.display = 'none'; return; }
      var q = lc(v), hits = list().map(function (he) { return [he, foreign(he)]; }).filter(function (p) { return p[1] && lc(p[1]).indexOf(q) > -1; }).slice(0, 8);
      hits.forEach(function (p) { var d = document.createElement('div'); d.textContent = p[1]; d.style.cssText = 'padding:9px 12px;cursor:pointer;font-size:14px'; d.addEventListener('mousedown', function (e) { e.preventDefault(); inp.value = p[0]; if (window.jQuery) jQuery(inp).trigger('input').trigger('change'); else inp.dispatchEvent(new Event('change', { bubbles: true })); box.style.display = 'none'; note(); }); box.appendChild(d); });
      box.style.display = hits.length ? 'block' : 'none';
    });
    inp.addEventListener('blur', function () { setTimeout(function () { box.style.display = 'none'; }, 200); });
    function note() { var p = inp.parentNode, s = p.querySelector('.hen-city-note'); var f = HE.test(inp.value) ? foreign(inp.value.trim()) : null; if (!f) { if (s) s.remove(); return; } if (!s) { s = document.createElement('div'); s.className = 'hen-city-note hen-notr'; s.style.cssText = 'font-size:12px;color:#888;margin-top:4px;direction:ltr;text-align:left'; p.appendChild(s); } s.textContent = f; }
    inp.addEventListener('change', note); note();
  }

  /* ---------- language switcher + one-time banner ---------- */
  /* החלפת שפה במקום – בלי טעינה מחדש ובלי לעבור דרך עברית */
  var MENU = null, LBTN = null, TITLE0 = null, UIDONE = false, OBS = null;
  function uiState() {
    if (LBTN) LBTN.textContent = '\uD83C\uDF10 ' + NAMES[lang] + ' \u25BE';
    if (MENU) Array.prototype.forEach.call(MENU.children, function (a) { a.className = a.getAttribute('lang') === lang ? 'on' : ''; });
  }
  function setLang(l) {
    if (!NAMES[l]) return; ls('hen_lang', l); ls('hen_lang_src', 'u');
    try { var u = new URL(location.href); if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(history.state, '', u.toString()); } } catch (e) { }
    if (l === lang) return;
    if (!window.fetch || !window.Promise) { location.reload(); return; }
    PAUSE = true;
    try { restoreAll(); } catch (e) { location.reload(); return; }
    if (TITLE0 !== null) document.title = TITLE0;
    var tt0 = document.querySelector('.hen-tt'); if (tt0) { tt0.remove(); var to = document.querySelector('.FlipClockWrapper_285055 .title'); if (to) to.style.removeProperty('display'); }
    lastTT = null; EP++;
    Array.prototype.forEach.call(document.querySelectorAll('.hen-city-note'), function (e) { e.remove(); });
    lang = l; LI = { en: 0, ru: 1, fr: 2 }[lang]; D = null; TPL = []; RUL = [];
    var html = document.documentElement;
    html.removeAttribute('data-hen-lang'); html.classList.remove('hen-ltrc'); html.setAttribute('lang', 'he');
    uiState();
    if (lang === 'he') { PAUSE = false; return; }
    html.classList.add('hen-busy');
    fetchDict().then(function () { PAUSE = false; translateAll(); bgAll(); })
      .catch(function () { lang = 'he'; LI = undefined; ls('hen_lang', 'he'); uiState(); PAUSE = false; })
      .then(function () { html.classList.remove('hen-busy'); });
  }
  /* מצב בדיקה לנייד בלבד (?hendiag=1): כפתור שעובר לבד על כל השפות, אוסף נתוני תצוגה, ומציג חלון עם כפתור "העתק" */
  function diag() {
    setTimeout(function () { window.__henTop0 = { sy: scrollY, at: snapTop() }; }, 2500);
    var snapTop = function () { return (function () { try { return [[20, 3], [75, 4], [140, 5], [75, 12]].map(function (p) { return p.join(',') + ': ' + document.elementsFromPoint(p[0], p[1]).slice(0, 4).map(function (e) { var c = getComputedStyle(e); return ds(e) + '{bg:' + c.backgroundColor + ';pos:' + c.position + ';z:' + c.zIndex + ';top:' + c.top + '}'; }).join(' | '); }); } catch (e) { return String(e); } })(); };
    var bt = document.createElement('button'); bt.className = 'hen-notr'; bt.type = 'button'; bt.textContent = '\uD83D\uDD0D \u05D1\u05D3\u05D9\u05E7\u05EA \u05DB\u05DC \u05D4\u05E9\u05E4\u05D5\u05EA';
    bt.style.cssText = 'position:fixed;z-index:2147483646;bottom:90px;left:50%;transform:translateX(-50%);background:#E6007E;color:#fff;border:0;border-radius:22px;padding:12px 18px;font:600 16px Arial;direction:rtl;box-shadow:0 3px 12px rgba(0,0,0,.3)';
    function ds(e) { if (!e || e.nodeType !== 1) return String(e); var r = e.getBoundingClientRect(); return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '') + '[' + Math.round(r.left) + ',' + Math.round(r.top) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ']'; }
    function st(e) { var s = getComputedStyle(e); return ['display', 'position', 'zIndex', 'direction', 'textAlign', 'textIndent', 'paddingLeft', 'paddingRight', 'marginLeft', 'marginRight', 'fontSize', 'width', 'unicodeBidi', 'whiteSpace'].map(function (k) { return k + ':' + s[k]; }).join(';'); }
    function chain(e, n) { var a = []; for (var i = 0; e && e !== document.body && i < (n || 4); i++, e = e.parentElement) a.push(ds(e)); return a.join(' < '); }
    function vis(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }
    function hitOK(e) { var r = e.getBoundingClientRect(); if (!r.width || r.top < 0 || r.top > innerHeight) return 'offscreen'; var x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return x === e || e.contains(x) ? 'ok' : 'COVERED by ' + ds(x); }
    function overlap(list) { var out = []; for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) { var a = list[i].getBoundingClientRect(), b = list[j].getBoundingClientRect(); if (!a.width || !b.width || list[i].contains(list[j]) || list[j].contains(list[i])) continue; var w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (w > 2 && h > 2) out.push(ds(list[i]) + ' X ' + ds(list[j]) + ' (' + Math.round(w) + 'x' + Math.round(h) + ')'); } return out; }
    function collect() {
      var o = { top0: window.__henTop0, top: (function () { try { return [[20, 3], [75, 4], [140, 5], [75, 12]].map(function (p) { return p.join(',') + ': ' + document.elementsFromPoint(p[0], p[1]).slice(0, 4).map(function (e) { var c = getComputedStyle(e); return ds(e) + '{bg:' + c.backgroundColor + ';pos:' + c.position + ';z:' + c.zIndex + ';top:' + c.top + '}'; }).join(' | '); }); } catch (e) { return String(e); } })(), lang: lang, busy: document.documentElement.classList.contains('hen-busy'), dict: !!D, t: window.__henT && window.__henT.dict, sw: document.documentElement.scrollWidth, w: innerWidth };
      var g = document.getElementById('hen-globe'); if (g) o.globe = hitOK(g) + ' ' + ds(g) + ' z' + getComputedStyle(g).zIndex;
      o.he = []; var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), t;
      while ((t = tw.nextNode()) && o.he.length < 40) { var pe = t.parentElement; if (!HE.test(t.nodeValue) || !pe || pe.closest('script,style,.hen-notr,#hen-chat,#item_reviews_content,#item_qa_content,.answer_content,[class*="elfsight"],[class*="eapps-"],label.choose_size')) continue; if (!vis(pe) && !pe.closest('.imported-sub-list,.main-mobile-drawer,#header_cart')) continue; o.he.push(norm(t.nodeValue).slice(0, 60) + ' @ ' + chain(pe, 3)); }
      o.wide = []; Array.prototype.forEach.call(document.querySelectorAll('body *'), function (e) { if (o.wide.length >= 12 || /swiper|owl-|lSSlide|lightSlider|main-mobile-drawer|imported-cart/.test(typeof e.className === 'string' ? e.className : '')) return; var r = e.getBoundingClientRect(); if (r.width && r.right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed') { var p = e.parentElement, pr = p && p.getBoundingClientRect(); if (!pr || pr.right <= innerWidth + 2) o.wide.push(chain(e, 3)); } });
      var bar = document.querySelector('.fixed_buy_now'); if (bar) { var items = Array.prototype.filter.call(bar.querySelectorAll('a,button,.custom-contact-bar>div'), vis); o.bar = { items: items.map(ds), overlap: overlap(items), text: Array.prototype.map.call(bar.querySelectorAll('.custom-contact-bar>div'), function (e) { return norm(e.textContent) + ' {' + st(e) + '}'; }) }; }
      var sl = document.getElementById('msg_slider_283245'), bc = document.getElementById('bread_crumbs');
      if (sl && bc) { var rg = document.createRange(), hh = 0, tp = 1e9; Array.prototype.forEach.call(sl.querySelectorAll('.swiper-slide'), function (s) { rg.selectNodeContents(s); var rr = rg.getBoundingClientRect(); if (rr.height) { hh = Math.max(hh, rr.height); tp = Math.min(tp, rr.top); } }); o.bread = { stripText: Math.round(tp) + '+' + Math.round(hh), bread: ds(bc), mt: bc.style.paddingTop, hit: hitOK(bc.querySelector('a') || bc), sy: scrollY }; }
      var dr = document.querySelector('.main-mobile-drawer'); o.menuOpen = !!(dr && dr.getBoundingClientRect().left < innerWidth - 5);
      o.menu = []; Array.prototype.forEach.call(document.querySelectorAll('.imported-cat-header'), function (h, i) { if (i > 3) return; var a = h.querySelector('a'), im = h.querySelector('img'); if (!a) return; var rg2 = document.createRange(); rg2.selectNodeContents(a); var tr2 = rg2.getBoundingClientRect(), ir = im ? im.getBoundingClientRect() : null; o.menu.push(norm(a.textContent) + ' text[' + Math.round(tr2.left) + '-' + Math.round(tr2.right) + '] img[' + (ir ? Math.round(ir.left) + '-' + Math.round(ir.right) : '-') + ']' + (ir && tr2.right > ir.left + 1 && tr2.left < ir.right ? ' OVERLAP' : '') + ' {' + st(a) + '}'); });
      o.sub = Array.prototype.slice.call(document.querySelectorAll('.imported-sub-item a'), 0, 4).map(function (a) { return norm(a.textContent); });
      o.cart = Array.prototype.map.call(document.querySelectorAll('#header_cart .checkout a,#header_cart .checkout div,.imported-cart-header-title'), function (e) { return norm(e.textContent).slice(0, 40); });
      return o;
    }
    function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
    function waitLang(l) { var n = 0; return new Promise(function (r) { (function f() { if ((lang === l && !document.documentElement.classList.contains('hen-busy')) || ++n > 200) r(); else setTimeout(f, 100); })(); }); }
    function show(txt) {
      var ov = document.createElement('div'); ov.className = 'hen-notr'; ov.style.cssText = 'position:fixed;z-index:2147483647;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center';
      var box = document.createElement('div'); box.style.cssText = 'background:#fff;border-radius:14px;padding:16px;width:88%;max-width:420px;direction:rtl;font:15px Arial;text-align:center';
      var p = document.createElement('div'); p.textContent = '\u05D4\u05D1\u05D3\u05D9\u05E7\u05D4 \u05D4\u05E1\u05EA\u05D9\u05D9\u05DE\u05D4. \u05DC\u05D7\u05E5 "\u05D4\u05E2\u05EA\u05E7" \u05D5\u05D4\u05D3\u05D1\u05E7 \u05D1\u05E6\u05F3\u05D0\u05D8.'; p.style.marginBottom = '10px';
      var ta = document.createElement('textarea'); ta.value = txt; ta.readOnly = true; ta.style.cssText = 'width:100%;height:110px;font:10px monospace;direction:ltr;margin-bottom:12px';
      var cp = document.createElement('button'); cp.type = 'button'; cp.textContent = '\uD83D\uDCCB \u05D4\u05E2\u05EA\u05E7'; cp.style.cssText = 'background:#E6007E;color:#fff;border:0;border-radius:10px;padding:14px;width:100%;font:700 18px Arial;margin-bottom:8px';
      var cl = document.createElement('button'); cl.type = 'button'; cl.textContent = '\u05E1\u05D2\u05D5\u05E8'; cl.style.cssText = 'background:#eee;color:#333;border:0;border-radius:10px;padding:10px;width:100%;font:15px Arial';
      var done = function () { cp.textContent = '\u2705 \u05D4\u05D5\u05E2\u05EA\u05E7 \u2013 \u05E2\u05DB\u05E9\u05D9\u05D5 \u05D4\u05D3\u05D1\u05E7 \u05D1\u05E6\u05F3\u05D0\u05D8'; cp.style.background = '#2e7d32'; };
      cp.addEventListener('click', function (e) { e.stopPropagation(); ta.focus(); ta.setSelectionRange(0, txt.length); var ok = false; try { ok = document.execCommand('copy'); } catch (x) { } if (ok) done(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { }); });
      cl.addEventListener('click', function (e) { e.stopPropagation(); ov.remove(); });
      ov.addEventListener('click', function (e) { e.stopPropagation(); });
      box.appendChild(p); box.appendChild(ta); box.appendChild(cp); box.appendChild(cl); ov.appendChild(box); document.body.appendChild(ov);
    }
    var running = false;
    bt.addEventListener('click', function (ev) {
      ev.stopPropagation(); if (running) return; running = true;
      try { window.scrollTo(0, 0); } catch (e) { }
      var L0 = lang, res = { v: CFG.v || '', url: location.pathname, ua: navigator.userAgent.slice(0, 90), langs: [] };
      res.langs.push(collect()); /* (בראש הדף) המצב כפי שהוא – כולל תפריט/עגלה פתוחים */
      var seq = ['en', 'ru', 'fr'].filter(function (l) { return l !== L0; }), i = 0;
      (function next() {
        if (i >= seq.length) { setLang(L0); return waitLang(L0).then(function () { return wait(500); }).then(function () { running = false; bt.textContent = '\uD83D\uDD0D \u05D1\u05D3\u05D9\u05E7\u05EA \u05DB\u05DC \u05D4\u05E9\u05E4\u05D5\u05EA'; show(JSON.stringify(res)); }); }
        var l = seq[i++]; bt.textContent = '\u23F3 ' + NAMES[l] + '\u2026'; setLang(l);
        waitLang(l).then(function () { return wait(1600); }).then(function () { try { res.langs.push(collect()); } catch (e) { res.langs.push({ lang: l, err: String(e) }); } next(); });
      })();
    });
    document.body.appendChild(bt);
  }
  function ui() {
    if (UIDONE) return; UIDONE = true;
    var css = document.createElement('style');
    css.textContent =
      '#hen-lbtn{position:absolute;z-index:9000;top:3px;height:23px;padding:0 10px;border:1px solid rgba(255,255,255,.55);border-radius:12px;background:transparent;color:#fff;font:600 12px/21px Arial,sans-serif;direction:ltr;cursor:pointer;white-space:nowrap}' +
      '#hen-lbtn:hover{background:rgba(255,255,255,.15)}' +
      '#hen-globe{display:none;position:absolute;z-index:3;top:1px;left:6px;right:auto;width:28px;height:28px;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border-radius:50%;border:1px solid rgba(255,255,255,.6);background:transparent;font-size:14px;line-height:22px;padding:0;margin:0;cursor:pointer}#hen-globe.hen-fx{position:absolute;z-index:3}' +
      '#hen-menu{position:fixed;z-index:2147483001;background:#fff;border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.18);padding:6px;display:none;flex-direction:column;min-width:150px}' +
      '#hen-menu a{padding:11px 14px;font:15px Arial,sans-serif;color:#222!important;text-decoration:none;direction:ltr;text-align:left;cursor:pointer;border-radius:6px}#hen-menu a:hover{background:#f6f6f6}#hen-menu a.on{font-weight:700;color:#E6007E!important}' +
      '@media(max-width:767px){#hen-globe{display:block}#hen-lbtn{display:none}}' +
      '#hen-banner{position:fixed;z-index:9992;bottom:16px;left:16px;right:16px;max-width:460px;margin:auto;background:#fff;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.22);padding:14px 16px;font:15px/1.4 Arial,sans-serif;direction:ltr;text-align:left;display:flex;gap:10px;align-items:center;flex-wrap:wrap}' +
      '#hen-banner button{border:0;border-radius:8px;padding:8px 12px;cursor:pointer;font:inherit}#hen-banner .y{background:#E6007E;color:#fff}#hen-banner .n{background:#f1f1f1;color:#333}' +
      '@media(min-width:768px){html[data-hen-lang] .element_general_prime_categories ul.store_categories > li > a{font-size:16px!important;padding-left:10px!important;white-space:nowrap}}' +
      'html[data-hen-lang] a.float_icon p{font-size:10.5px!important;line-height:1.15!important;overflow-wrap:anywhere}' +
      'html[data-hen-lang] .checkout_count .count-price-wrapper{direction:ltr}' +
      'html[data-hen-lang] .upgrade_topic_title{white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis;font-size:15px!important}' +
      'html[data-hen-lang] .fixed_buy_now a.commit_to_real{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      'html[data-hen-lang] td.title{overflow:visible!important}html[data-hen-lang] td.title a{line-height:1.3!important}' +
      'html[data-hen-lang] [data-hen-bd]{unicode-bidi:plaintext}html.hen-busy body{cursor:progress}' +
      /* קופה: רווח בין כותרת השלב לכותרת המשנה; כפתור ההרשמה לניוזלטר ברוחב הטקסט */
      'html[data-hen-lang] .hen-hh{margin-left:8px!important}html[data-hen-lang] .newsletter_btn{width:auto!important;min-width:49px;padding:0 10px!important;white-space:nowrap}' +
      /* טקסטים ארוכים (תיאור קטגוריה, דפי תוכן) – משמאל לימין עם שוליים */
      'html[data-hen-lang] .category_desc,html.hen-ltrc #page_show_content{direction:ltr;text-align:left;padding-left:16px;padding-right:16px}' +
      /* טקסט תיאור הקטגוריה בתחתית: מרווח משמאל, כדי שהלשונית הצפה "לכל שאלה" ועיגול "מארזים" לא יסתירו את תחילת השורות */
      'html.hen-ltrc [id^="category_bottomDesc_"],html.hen-ltrc .category_desc{padding-left:58px!important}@media(max-width:767px){html.hen-ltrc [id^="category_bottomDesc_"],html.hen-ltrc .category_desc{padding-left:46px!important}}' +
      /* סינון בצד: שם ומספר בשורה אחת, משמאל לימין */
      'html[data-hen-lang] .group_values .line{direction:ltr;text-align:left}html[data-hen-lang] .group_values .line>span.float_right{float:none!important;display:inline}' +
      /* מחיר בריבועי הגודל: יחידה אחת משמאל לימין (200 ₪) */
      'html[data-hen-lang] .title_price .price_input{unicode-bidi:isolate;direction:ltr;padding-left:4px}' +
      'html[data-hen-lang] .friend_item_option_carousel h3{font-size:15px!important;white-space:nowrap;text-indent:0!important;padding-right:49px!important}' + /* מקום לתג המספר בצד ימין, כמו ה-text-indent במקור */
      /* שמות תוספות בקרוסלה: 2 שורות בדיוק, עם … במקום גלישה */
      'html[data-hen-lang] .imported-cat-header>a,html[data-hen-lang] .imported-sub-item>a{direction:ltr!important;unicode-bidi:normal!important;text-align:right!important}' + /* תפריט הנייד: ספארי מתעלם מהריווח שמימין (מקום לתמונה) בטקסט משמאל לימין */
      '@media(max-width:767px){html[data-hen-lang] .fixed_buy_now a.commit_to_real{width:150px!important;max-width:150px!important;min-width:0!important}}' + /* כפתור "הוספה לעגלה" צר יותר – כדי שהוואטסאפ לא ייכנס מתחתיו */
      'html[data-hen-lang] .custom-contact-bar>div{font-size:11.5px!important;line-height:14px!important;max-width:96px!important;white-space:normal!important}' + /* פס תחתון בנייד: "לכל שאלה" בשפות הזרות ארוך יותר – לא לדחוף את הוואטסאפ מתחת לכפתור */
      'html[data-hen-lang] .cookiesPopup281009__button{white-space:nowrap!important;padding:0 28px!important;flex-shrink:0!important}' + /* חלונית העוגיות: "I agree" נשבר לשתי שורות (ריווח 80px בצדדים) */
      'html[data-hen-lang] a[id^=jumpto]:not(:focus){top:-300px!important}' + /* קישור הנגישות "דלג לתוכן": בשפות הזרות הטקסט ארוך (3 שורות) וקצהו השחור בלט מעל הגלובוס; בפוקוס במקלדת – מוצג כרגיל */
      'html[data-hen-lang] .eapps-widget-toolbar{max-width:100%!important;overflow:hidden!important}' +
      '@media(min-width:768px){html[data-hen-lang] #main_cart tr.analytics4_add_remove td.upgrades{padding-bottom:24px!important}}' + /* עגלה: שורת תוספת ארוכה (Бесплатная доставка) יורדת לשורה – לא לעלות על המחיר */
      'html[data-hen-lang] a.payment_by_card_button{font-size:12.5px!important;line-height:14px!important;display:flex!important;align-items:center;justify-content:center;text-align:center}' + /* כפתור תשלום באשראי: 2 שורות במקום 3 חתוכות */
      'html[data-hen-lang] input[type=text],html[data-hen-lang] input[type=email],html[data-hen-lang] input[type=tel],html[data-hen-lang] input:not([type]),html[data-hen-lang] textarea{unicode-bidi:plaintext}' + /* שדות טופס: כיוון לפי הטקסט המוקלד (! בסוף השורה) */
      'html[data-hen-lang] .owl-item em.item a > b{font-size:12.5px!important;line-height:17px!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}';
    document.head.appendChild(css);
    var m = document.createElement('div'); m.id = 'hen-menu'; m.className = 'hen-notr'; MENU = m;
    Object.keys(NAMES).forEach(function (l) { var a = document.createElement('a'); a.textContent = NAMES[l]; a.setAttribute('lang', l); a.href = '#'; if (l === lang) a.className = 'on'; a.addEventListener('click', function (e) { e.preventDefault(); setLang(l); }); m.appendChild(a); });
    document.body.appendChild(m);
    function openAt(el) { var r = el.getBoundingClientRect(); m.style.top = (r.bottom + 6) + 'px'; m.style.left = Math.max(8, Math.min(r.left, innerWidth - 170)) + 'px'; m.style.display = m.style.display === 'flex' ? 'none' : 'flex'; }
    document.addEventListener('click', function () { m.style.display = 'none'; });
    /* מחשב: כפתור קטן בפס העליון, אחרי מספר הטלפון */
    var lb = document.createElement('button'); lb.id = 'hen-lbtn'; lb.type = 'button'; lb.className = 'hen-notr'; LBTN = lb;
    lb.textContent = '\uD83C\uDF10 ' + NAMES[lang] + ' \u25BE';
    lb.addEventListener('click', function (e) { e.stopPropagation(); openAt(lb); });
    var tries = 0;
    /* הכפתור יושב בתוך הפס העליון עצמו (#bg_header) – זז יחד איתו בגלילה ולא דוחף אף אלמנט */
    var pos = function () {
      var w = document.querySelector('.wrap_left_elements'), hb0 = document.getElementById('bg_header');
      if (!w || !hb0) { lb.style.display = 'none'; return false; }
      if (getComputedStyle(hb0).position === 'static') hb0.style.position = 'relative';
      if (lb.parentNode !== hb0) hb0.appendChild(lb);
      var r = w.getBoundingClientRect(), h = hb0.getBoundingClientRect(); lb.style.removeProperty('display');
      lb.style.left = (r.right - h.left + 10) + 'px'; lb.style.top = (r.top - h.top + 3) + 'px'; return true;
    };
    (function wait() { pos(); if (++tries < 40) setTimeout(wait, 250); })(); // עד 10 שניות – הפס העליון נבנה מאוחר בחלק מהדפים
    window.addEventListener('resize', pos); window.addEventListener('load', pos);
    /* נייד: גלובוס ליד העגלה */
    var g = document.createElement('button'); g.id = 'hen-globe'; g.type = 'button'; g.className = 'hen-notr'; g.setAttribute('aria-label', 'Language'); g.textContent = '\uD83C\uDF10';
    g.addEventListener('click', function (e) { e.stopPropagation(); openAt(g); });
    g.addEventListener('touchend', function (e) { e.preventDefault(); e.stopPropagation(); openAt(g); });
    var hb = document.getElementById('bg_header');
    if (hb && getComputedStyle(hb).position !== 'static') hb.appendChild(g); else { g.className += ' hen-fx'; document.body.appendChild(g); }
    /* הגלובוס קבוע בפינה השמאלית של הפס השחור – לא זז ולא מכסה טקסט; תפריט/עגלה פתוחים מכסים אותו */
    /* פינה שמאלית קודם; רק אם יש שם קישור/כפתור/תמונה (פריסת מחשב צרה – העגלה) – אחרי מספר הטלפון, ואחרון – פינה ימנית */
    function free() {
      var r = g.getBoundingClientRect(); if (!r.width) return true; g.style.visibility = 'hidden';
      var ok = [r.left + 2, r.left + r.width / 2, r.right - 2].every(function (x) { var e = document.elementFromPoint(x, r.top + r.height / 2); return !(e && e.closest && e.closest('a,button,input,select,img,svg')); });
      g.style.visibility = ''; return ok;
    }
    function spot() {
      if (getComputedStyle(g).display === 'none') return;
      var hb1 = g.parentNode, cands = [['l', 6]];
      var tel = hb1 && hb1.querySelector && hb1.querySelector('a[href^="tel:"]');
      if (tel && tel.getBoundingClientRect().width) { var tr1 = tel.getBoundingClientRect(), hr = hb1.getBoundingClientRect(); cands.push(['l', Math.round(tr1.right - hr.left + 8)]); }
      cands.push(['r', 6]);
      for (var i = 0; i < cands.length; i++) { var c = cands[i]; g.style.left = c[0] === 'l' ? c[1] + 'px' : 'auto'; g.style.right = c[0] === 'r' ? c[1] + 'px' : 'auto'; if (free()) return; }
      g.style.left = '6px'; g.style.right = 'auto';
    }
    function lift() { var r = g.getBoundingClientRect(); if (!r.width) return; var e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (e && e !== g && !g.contains(e)) g.style.zIndex = '10000'; } /* רק אם משהו קבוע בדף מסתיר אותו מיד בטעינה */
    setTimeout(function () { spot(); lift(); }, 300); setTimeout(function () { spot(); lift(); }, 1500); window.addEventListener('load', spot);
    if (/[?&]hendiag=1/.test(location.search)) ls('hen_diag', '1'); else if (/[?&]hendiag=0/.test(location.search)) ls('hen_diag', null);
    if (ls('hen_diag') === '1') diag();
    /* הודעה חד-פעמית לגולש שהדפדפן שלו באנגלית/רוסית/צרפתית */
    var bl = ''; /* לא קוראים את שפת הדפדפן */
    var MSG = { en: ['This site is also available in English', 'Switch to English', 'No thanks'], ru: ['\u042D\u0442\u043E\u0442 \u0441\u0430\u0439\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u0438 \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u043E\u043C \u044F\u0437\u044B\u043A\u0435', '\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u0438\u0439', '\u041D\u0435\u0442, \u0441\u043F\u0430\u0441\u0438\u0431\u043E'], fr: ['Ce site est aussi disponible en fran\u00E7ais', 'Passer en fran\u00E7ais', 'Non merci'] };
    if (false && lang === 'he' && MSG[bl] && !ls('hen_lang_banner')) { /* בוטל 22/12/2026 לבקשת אייל – אין חלונית לפי שפת הדפדפן; בחירת שפה רק בגלובוס או בקישור ?lang= */
      var b = document.createElement('div'); b.id = 'hen-banner'; b.className = 'hen-notr';
      var sp = document.createElement('span'); sp.style.flex = '1 1 200px'; sp.textContent = MSG[bl][0];
      var y = document.createElement('button'); y.className = 'y'; y.textContent = MSG[bl][1];
      var n = document.createElement('button'); n.className = 'n'; n.textContent = MSG[bl][2];
      y.addEventListener('click', function () { ls('hen_lang_banner', '1'); setLang(bl); });
      n.addEventListener('click', function () { ls('hen_lang_banner', '1'); b.remove(); });
      b.appendChild(sp); b.appendChild(y); b.appendChild(n); document.body.appendChild(b);
    }
  }

  var T0 = (window.performance && performance.now) ? performance.now() : 0;
  function ms() { return Math.round(((window.performance && performance.now) ? performance.now() : 0) - T0); }
  window.__henT = {};                 // מדידת זמנים לבדיקה: dict = המילון הגיע, done = הדף תורגם, all = המילון המלא הגיע
  function unwait() { document.documentElement.classList.remove('hen-wait'); } /* הטוען מסתיר את הדף עד שהתרגום מוכן (מקסימום שנייה) */
  function rewalk() { EP++; try { walk(document.body); var tt = tr(document.title); if (tt) document.title = tt; } catch (e) { } }
  function translateAll() {
    var html = document.documentElement;
    html.setAttribute('data-hen-lang', lang); html.setAttribute('lang', lang);
    if (CFG.k !== 'p20162' && CFG.k !== 'p54534') html.classList.add('hen-ltrc'); /* מילון שמות הפרחים ודף BouquetMate נשארים בעברית ובכיוון המקורי */
    try { walk(document.body); if (TITLE0 === null) TITLE0 = document.title; var tt = tr(TITLE0); if (tt) document.title = tt; cityHelper(); } catch (e) { }
    if (!OBS) {
      var busy = false, pend = [];
      OBS = new MutationObserver(function (mus) {
        if (PAUSE || !D || lang === 'he') return;
        mus.forEach(function (mu) { if (mu.type === 'characterData') { if (mu.target.parentNode) pend.push(mu.target.parentNode); } else mu.addedNodes.forEach(function (n) { pend.push(n.nodeType === 1 ? n : n.parentNode); }); });
        if (busy) return; busy = true;
        requestAnimationFrame(function () { var a = pend; pend = []; busy = false; if (PAUSE || !D) return; a.forEach(function (n) { try { if (n && n.isConnected) walk(n); } catch (e) { } }); try { cityHelper(); } catch (e) { } wrapFix(); });
      });
      OBS.observe(document.body, { childList: true, subtree: true, characterData: true });
      /* אחרי כל לחיצה (פתיחת עגלה/תפריט) – מעבר נוסף: יש רכיבים שכותבים מחדש את הטקסט העברי */
      var ct = 0; var again = function () { clearTimeout(ct); ct = setTimeout(function () { if (!PAUSE && D && lang !== 'he') { rewalk(); stripFix(); } }, 350); setTimeout(function () { if (!PAUSE && D && lang !== 'he') rewalk(); }, 1300); setTimeout(function () { if (!PAUSE && D && lang !== 'he') { rewalk(); wrapFix(); } }, 3500); }; /* 3.5 שנ': בנייד העגלה מתעדכנת אחרי תגובת השרת, לפעמים אחרי יותר משנייה */
      document.addEventListener('click', again, true); window.addEventListener('resize', stripFix);
    }
    stripFix(); setTimeout(stripFix, 1200); setTimeout(stripFix, 3000);
  }
  /* פס היישובים בנייד: בשפות הזרות הטקסט ארוך יותר (2 שורות) – מזיזים את שביל הניווט למטה כדי שלא יוסתר */
  /* תיבות עם עיצוב מוטבע שמונע ירידת שורה (למשל "איפה ממלאים את הפרטים?" בתיבה הירוקה) – בשפות הזרות הטקסט ארוך יותר */
  function wrapFix() {
    try {
      if (lang === 'he') return;
      Array.prototype.forEach.call(document.querySelectorAll('.custom-info-box-details > span, .custom-prod-banner span'), function (e) {
        if ((e.style.getPropertyValue('white-space') === 'normal' && e.style.getPropertyPriority('white-space') === 'important') || !/\S/.test(e.textContent)) return; /* רק תגיות עם טקסט – לא אייקונים */
        if (e.style.getPropertyValue('white-space') !== 'nowrap' && getComputedStyle(e).whiteSpace !== 'nowrap') return;
        keepAttr(e, 'style', e.getAttribute('style') || ''); e.style.setProperty('white-space', 'normal', 'important'); e.style.setProperty('min-width', '0', 'important'); e.style.setProperty('flex', '1 1 auto', 'important');
      });
    } catch (e) { }
  }
  function stripFix() {
    wrapFix();
    try {
      var sl = document.getElementById('msg_slider_283245'), b = document.getElementById('bread_crumbs'); if (!sl || !b || innerWidth > 767 || scrollY > 5) return;
      keepAttr(b, 'style', b.getAttribute('style') || ''); b.style.removeProperty('padding-top');
      if (lang === 'he') return;
      /* גובה הטקסט עצמו בכל שקופית (בנייד אין <p> – מודדים את הטקסט ישירות) */
      var h = 0, top = 1e9, rg = document.createRange(), sls = sl.querySelectorAll('.swiper-slide');
      for (var i = 0; i < sls.length; i++) { rg.selectNodeContents(sls[i]); var rr = rg.getBoundingClientRect(); if (rr.height) { h = Math.max(h, rr.height); top = Math.min(top, rr.top); } }
      if (!h) return;
      var ov = top + h + 4 - b.getBoundingClientRect().top;
      if (ov > 0) b.style.setProperty('padding-top', Math.ceil(ov) + 'px', 'important');
    } catch (e) { }
  }
  function start() {
    try { ui(); uiState(); } catch (e) { }
    if (lang === 'he' || !D) { unwait(); return; }
    translateAll(); unwait();
    window.__henT.done = ms();
  }

  /* ---------- loading: core + this page first, everything else in the background ---------- */
  function getJSON(f, again) {
    var L1 = lang;
    return fetch(BASE + lang + '/' + f, { mode: 'cors', credentials: 'same-origin' }) /* תואם ל-preload של הטוען (crossorigin=anonymous) – בלי הורדה כפולה */.then(function (r) { if (!r.ok) throw r.status; return r.json(); })
      .catch(function (e) { if (again || L1 !== lang) throw e; return new Promise(function (ok) { setTimeout(ok, 1200); }).then(function () { return getJSON(f, 1); }); }); /* רשת חלשה בנייד: ניסיון נוסף אחד */
  }
  function domReady(f) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', f); else f(); }
  var DC = {}; /* מילונים שכבר נטענו – נשמרים בזיכרון, כך שחזרה לשפה קודמת מיידית */
  function fetchDict() {
    if (DC[lang]) { D = DC[lang]; prep(); return Promise.resolve(); }
    var L0 = lang, core = getJSON('core.json');
    /* בסריקה: המילון המלא מראש, כדי שהרישום יהיה שלם */
    var page = REC ? getJSON('all.json') : CFG.k ? getJSON('p/' + CFG.k + '.json').catch(function () { return null; }) : Promise.resolve(null);
    return Promise.all([core, page]).then(function (r) { if (L0 !== lang) throw 0; D = r[0]; D.exact = D.exact || {}; addExact(r[1]); prep(); DC[lang] = D; window.__henT.dict = ms(); });
  }
  function bgAll() {
    /* המילון המלא – ברקע, אחרי שהדף כבר מתורגם; לדפים הבאים הוא כבר יהיה במטמון הדפדפן */
    var L0 = lang, go = function () {
      if (REC || L0 !== lang) return;
      getJSON('all.json').then(function (a) { window.__henT.all = ms(); if (L0 === lang && D && addExact(a)) rewalk(); }).catch(function () { });
    };
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800);
  }
  function load() {
    if (lang === 'he' || !window.fetch || !window.Promise) { lang = 'he'; return domReady(start); }
    fetchDict().then(function () { domReady(function () { start(); bgAll(); }); })
      .catch(function () { lang = 'he'; domReady(start); }); // אין חיבור לקבצים – האתר נשאר בעברית, בלי תקלה
  }
  load();
  } catch (e) { }
})();
