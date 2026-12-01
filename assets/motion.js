/* Animations d'apparition du portfolio.
   Rien ne se passe si l'utilisateur préfère réduire les animations. */
(function () {
  if (!window.matchMedia || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;
  var root = document.documentElement;
  root.classList.add("motion");

  var $ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1. Ouverture ---------- */
  var h1 = document.querySelector(".intro h1, .page > h1");
  if (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute("aria-label", h1.textContent.trim());
    h1.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="transition-delay:' + (0.25 + i * 0.055).toFixed(3) + 's">' + w + "</span></span>";
    }).join(" ");
    h1.classList.add("reveal-words");
    var t0 = 0.25 + words.length * 0.055;
    var follow = $(".intro .status, .intro .sub, .back, .kicker, .dek, .meta, .keys, .toc");
    follow.forEach(function (el, i) {
      el.classList.add("after");
      if (el.matches(".status, .back, .kicker")) el.style.transitionDelay = "0.1s";
      else el.style.transitionDelay = (t0 + 0.15 + i * 0.08).toFixed(2) + "s";
    });
  }
  var header = document.querySelector("header");
  void document.body.offsetHeight; // applique l'état de départ avant l'animation
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      if (header) header.classList.add("in");
      if (h1) h1.classList.add("in");
      $(".after").forEach(function (el) { el.classList.add("in"); });
    });
  });

  /* ---------- 2. Chiffres qui comptent ---------- */
  // Format des nombres selon la langue de la page : 0,743 et 2 771 en français, 0.743 et 2,771 en anglais
  var FR = (root.lang || "fr").indexOf("fr") === 0;
  function parse(txt) {
    var re = FR ? /^(\D*?)(\d{1,3}(?:[\u00a0\u202f\u2009 ]\d{3})+|\d+)(?:,(\d+))?(.*)$/
                : /^(\D*?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(.*)$/;
    var m = txt.match(re);
    if (!m) return null;
    var intPart = m[2], thou = (intPart.match(/\D/) || [""])[0];
    var val = parseFloat(intPart.replace(/\D/g, "") + (m[3] ? "." + m[3] : ""));
    return { pre: m[1], suf: m[4], val: val, places: m[3] ? m[3].length : 0, thou: thou };
  }
  function fmt(p, v) {
    var s = v.toFixed(p.places).split(".");
    if (p.thou) s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, p.thou);
    return p.pre + s[0] + (s[1] ? (FR ? "," : ".") + s[1] : "") + p.suf;
  }
  function countUp(el) {
    var node = el.firstChild;
    if (!node || node.nodeType !== 3) return;
    var orig = node.nodeValue, p = parse(orig.trim());
    if (!p || /\//.test(orig) || p.val === 0) return;
    var start = null, dur = 1400;
    node.nodeValue = fmt(p, 0);
    function step(ts) {
      if (!start) start = ts;
      var k = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - k, 4);
      node.nodeValue = k < 1 ? fmt(p, p.val * e) : orig;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var numbers = $(".facts dd, .card dd, .keys dd, .figs dd, .ba .a");

  /* ---------- 3. Cascades et graphiques ---------- */
  var staggers = $(".list, .tl, .domains, .skills, .works, .about .facts, .paper, .stack");
  staggers.forEach(function (g) {
    g.classList.add("stagger");
    [].slice.call(g.children).forEach(function (c, i) { c.style.transitionDelay = (i * 0.08).toFixed(2) + "s"; });
  });
  $(".label, article h2").forEach(function (el) { el.classList.add("rule-in"); });

  function prepChart(fig) {
    var svgs = $("svg.chart", fig);
    svgs.forEach(function (svg) {
      // tiges des graphiques à points : lignes horizontales qui partent de l'axe
      $("line", svg).forEach(function (l) {
        if (l.getAttribute("y1") === l.getAttribute("y2") && !l.getAttribute("stroke-dasharray")) l.classList.add("stem");
      });
      var i = 0;
      $("rect, line.stem, circle, text.val", svg).forEach(function (n) {
        var d = 0.1 + (i++) * 0.06;
        n.style.transitionDelay = d.toFixed(2) + "s";
      });
    });
    $(".ba > div, .levels > div", fig).forEach(function (n, i) { n.style.transitionDelay = (i * 0.05).toFixed(2) + "s"; });
  }
  // les graphiques sont dessinés par un script de la page : on attend qu'il ait tourné
  window.addEventListener("load", function () { $("figure").forEach(prepChart); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add("in");
      if (numbers.indexOf(el) > -1) countUp(el);
      io.unobserve(el);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -8% 0px" });

  staggers.concat($(".rule-in"), $("figure"), numbers).forEach(function (el) { io.observe(el); });
})();
