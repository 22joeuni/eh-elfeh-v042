/* مطابقة الكلام العربي — موديول لوحده عشان يتجرّب لوحده (node tests) */
(function () {
  'use strict';

  /* تشكيل + تطويل */
  var TASH = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  /* نورملايز: شيل التشكيل والتطويل، وحّد الألف/الياء/التاء المربوطة، شيل علامات الترقيم، واضغط المسافات */
  function norm(v) {
    return String(v == null ? '' : v)
      .replace(TASH, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* كلمات بعد النورملايز، ومن غير «ال» في أول الكلمة (لو الكلمة طويلة كفاية) */
  function words(v) {
    var w = norm(v).split(' ').filter(Boolean);
    var out = [];
    for (var i = 0; i < w.length; i++) {
      var x = w[i];
      /* «والكلمة» بتتسمع كلمة واحدة، فبنشيل «وال» كمان مش بس «ال» */
      if (x.length > 4 && x.slice(0, 3) === 'وال') x = x.slice(3);
      else if (x.length > 3 && x.slice(0, 2) === 'ال') x = x.slice(2);
      /* «و» و«ف» لوحدهم حروف ربط — مش كلمات */
      if (x === 'و' || x === 'ف') continue;
      out.push(x);
    }
    return out;
  }

  function lev(a, b) {
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[n];
  }

  /* كلمتين زي بعض؟ فرق حرف واحد مسموح للكلمات الطويلة */
  function wordOk(a, b) {
    if (a === b) return true;
    if (b.length <= 2) return false;
    return lev(a, b) <= 1;
  }

  /* الإجابة ظاهرة في الكلام؟ (أي مكان) + تسامح حرف واحد، أو تشابه عام لو الكلام قصير */
  function matches(transcript, answer) {
    var t = words(transcript), a = words(answer);
    if (!a.length || !t.length) return false;
    if (a.length <= t.length) {
      for (var i = 0; i + a.length <= t.length; i++) {
        var ok = true;
        for (var j = 0; j < a.length; j++) {
          if (!wordOk(t[i + j], a[j])) { ok = false; break; }
        }
        if (ok) return true;
      }
    }
    var ts = t.join(' '), as = a.join(' ');
    var tol = Math.max(1, Math.floor(as.length * 0.15));
    return lev(ts, as) <= tol;
  }

  var API = { norm: norm, words: words, lev: lev, matches: matches };
  if (typeof window !== 'undefined') window.ARMATCH = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
