  /* ------------------------------------------------------------------ triggers from the script tag */
  function typing(e) {
    var t = e.target;
    return !!(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
  }
  function autoInit(el) {
    if (!el || !el.hasAttribute('data-when') && !el.hasAttribute('data-text')) return;
    var ds = el.dataset;
    var whenList = (ds.when || 'click').split(/[\s,]+/);
    var base = { text: ds.text || null, lang: ds.lang || null, sound: ds.sound !== 'off' };
    if (ds.fonts) base.fonts = ds.fonts;
    if (ds.show) base.show = ds.show;
    if (ds.hold) base.hold = parseFloat(ds.hold);
    if (ds.veil) base.veil = parseFloat(ds.veil);
    if (ds.font) base.font = ds.font;
    if (ds.credit === 'off') base.credit = false;
    var until = ds.until;
    if (until && new Date() > new Date(until + 'T23:59:59')) return;
    var storeKey = 'letterflock:' + location.pathname + ':' + (base.text || defaultText(null, base.lang));
    function once(tag) {
      try { var k = storeKey + ':' + tag + ':' + new Date().toDateString(); if (localStorage.getItem(k)) return false; localStorage.setItem(k, '1'); } catch (e) {}
      return true;
    }
    function go(extra) { play(Object.assign({}, base, extra || {})); }
    whenList.forEach(function (when) {
      if (when === 'load') {
        var start = function () { if (once('load')) setTimeout(function () { go({ sound: false }); }, parseFloat(ds.delay || '1200')); };
        if (d.readyState === 'complete') start(); else w.addEventListener('load', start);
      } else if (when === 'midnight') {
        var now = new Date(), ny = new Date(now.getFullYear() + 1, 0, 1);
        var ms = ny - now;
        if (ms < 8 * 86400000) setTimeout(function () { go({ text: ds.text || defaultText(ny, ds.lang), sound: false }); }, ms);
        if (now.getMonth() === 0 && now.getDate() <= 2) {
          var st = function () { if (once('newyear')) setTimeout(function () { go({ text: ds.text || defaultText(now, ds.lang), sound: false }); }, 1500); };
          if (d.readyState === 'complete') st(); else w.addEventListener('load', st);
        }
      } else if (when === 'idle') {
        // nobody touched the page for a while (20 seconds, or data-idle="60")
        var wait = parseFloat(ds.idle || '20') * 1000, timer, arm = function () {
          clearTimeout(timer); timer = setTimeout(function () { if (d.hidden || active) return arm(); play(Object.assign({}, base, { sound: ds.sound === 'on', idle: true })).then(arm); }, wait);
        };
        ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (e) { w.addEventListener(e, function () { if (!active) arm(); }, { passive: true, capture: true }); });
        arm();
      } else if (when === 'konami') {
        var seq = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'], pos = 0;
        w.addEventListener('keydown', function (e) {
          if (typing(e)) return;
          var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
          pos = k === seq[pos] ? pos + 1 : (k === seq[0] ? 1 : 0);
          if (pos === seq.length) { pos = 0; go(); }
        });
      } else if (when === 'click') {
        d.addEventListener('click', function (e) {
          var t = e.target && e.target.closest && e.target.closest('[data-letterflock]');
          if (!t) return;
          e.preventDefault();
          var txt = t.getAttribute('data-letterflock');
          go({ text: txt && txt !== 'true' ? txt : base.text, origin: { x: e.clientX, y: e.clientY } });
        });
      } else if (when.indexOf('word:') === 0) {
        var secret = when.slice(5).toLowerCase(), buf = '';
        w.addEventListener('keydown', function (e) {
          if (!e.key || e.key.length !== 1 || typing(e)) return;
          buf = (buf + e.key.toLowerCase()).slice(-secret.length);
          if (buf === secret) { buf = ''; go(); }
        });
      }
    });
  }
  if (d && currentScript) {
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { autoInit(currentScript); });
    else autoInit(currentScript);
  }

  return { play: play, stop: stop, version: VERSION, isPlaying: function () { return !!active; }, defaultText: defaultText, defaultLang: pickLang,
    // the font file a message needs ('cyrl'), or '' when the built-in letters are enough
    fontFor: function (text, lang) { var s = scriptOf(text || defaultText(null, lang), pickLang(lang)); return s && s.file ? s.id.toLowerCase() : ''; },
    languages: Object.keys(HELLO).filter(function (k) { return k !== 'zh-hant'; }) };
});
