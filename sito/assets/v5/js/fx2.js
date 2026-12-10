/* Hero "fx2": ingresso da film, profondità a strati e un colpo di scena per ogni scena (.hw, .hf, .hs).
   Si attiva con la classe fx2 su <html> (aggiunta nel <head>; ?fx=1 mostra la versione precedente). */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains("fx2")) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = document.querySelector(".lp-hero"), shot = hero && hero.querySelector(".lp-hero-shot");
  var root = shot && shot.querySelector(".hw, .hf, .hs");
  if (!root) { html.classList.remove("fx2-intro", "fx2-copy"); return; }
  var win = root.querySelector(".hw-win, .hf-win, .hs-win");
  var kind = root.id === "hw" ? "web" : root.id === "hf" ? "find" : ((root.className.match(/hs-(video|ai|shop|social|app)/) || [])[1] || "hs");
  html.classList.add("fx2-" + kind);

  function el(tag, cls, parent) { var e = document.createElement(tag); e.className = cls; (parent || root).appendChild(e); return e; }
  function later(fn, ms) { return setTimeout(fn, ms); }
  function pos(target) { var r = root.getBoundingClientRect(), b = target.getBoundingClientRect(); return { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2, w: r.width, h: r.height }; }
  function wave(target, color) {
    if (!target) return; var p = pos(target);
    ["", " w2"].forEach(function (k) { var w = el("i", "fx2-wave" + k); if (color) w.style.borderColor = color; w.style.left = p.x + "px"; w.style.top = p.y + "px"; later(function () { w.remove(); }, 1700); });
    var f = el("i", "fx2-flash"); f.style.setProperty("--fx", (p.x / p.w * 100) + "%"); f.style.setProperty("--fy", (p.y / p.h * 100) + "%"); later(function () { f.remove(); }, 900);
  }
  function retrigger(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  // pezzi fissi creati una volta (decorativi, la scena è già aria-hidden)
  var scan;
  if (kind === "web") {
    [["c1", "Perfetto da telefono"], ["c2", "Modulo contatti attivo"], ["c3", "Pronto per Google"]].forEach(function (c) { el("span", "fx2-chip " + c[0]).textContent = c[1]; });
    scan = el("i", "fx2-scan", win);
  }
  var shutter = kind === "video" ? el("i", "fx2-shutter", win) : null;
  var radar = kind === "find" ? el("i", "fx2-radar", win) : null;

  if (reduced) { html.classList.remove("fx2-intro", "fx2-copy"); return; }

  /* --- 1 · Ingresso da film: la scena parte a schermo pieno e va al suo posto --- */
  function intro() {
    if (!html.classList.contains("fx2-intro") || document.querySelector(".fx2-veil")) return;
    if (window.scrollY > 40 || !shot.animate) { html.classList.remove("fx2-intro", "fx2-copy"); return; }
    var veil = el("div", "fx2-veil", document.body);
    var skip = el("button", "fx2-skip", document.body); skip.type = "button"; skip.textContent = "Salta l'intro";
    var r = shot.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, mobile = vw < 961;
    var s = mobile ? 1.06 : Math.min(vw * .84 / r.width, vh * .78 / r.height);
    var from = "translate(" + (vw / 2 - (r.left + r.width / 2)) + "px," + (vh / 2 - (r.top + r.height / 2)) + "px) scale(" + s + ")";
    var hold = mobile ? 500 : 1100, move = mobile ? 900 : 1300, k = hold / (hold + move);
    var a1 = shot.animate([{ transform: from }, { transform: from, offset: k }, { transform: "none" }], { duration: hold + move, easing: "cubic-bezier(.75,0,.2,1)", fill: "both" });
    var a2 = veil.animate([{ opacity: 1 }, { opacity: 1, offset: k }, { opacity: 0 }], { duration: hold + move, easing: "ease-in", fill: "forwards" });
    var done = false;
    function end() {
      if (done) return; done = true;
      a1.finish(); a2.finish(); a1.cancel(); veil.remove(); skip.remove();
      html.classList.remove("fx2-intro");
      var copy = Array.prototype.slice.call(hero.querySelectorAll(".lp-hero-copy > *"));
      copy.forEach(function (c, i) { c.style.transitionDelay = (i * 110) + "ms"; });
      requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.remove("fx2-copy"); }); });
      later(function () { copy.forEach(function (c) { c.style.transitionDelay = ""; }); }, 2200);
      ["wheel", "touchstart", "keydown"].forEach(function (t) { window.removeEventListener(t, end); });
    }
    a1.onfinish = end; skip.addEventListener("click", end);
    ["wheel", "touchstart", "keydown"].forEach(function (t) { window.addEventListener(t, end, { passive: true }); });
  }
  // parte subito: lo script è in fondo alla pagina, la scena è già al suo posto
  requestAnimationFrame(function () { requestAnimationFrame(intro); });

  /* --- 2 · Profondità: mouse sul computer, inclinazione sul telefono --- */
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function tick() { cx += (tx - cx) * .12; cy += (ty - cy) * .12; root.style.setProperty("--px", cx.toFixed(3)); root.style.setProperty("--py", cy.toFixed(3));
    raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) ? requestAnimationFrame(tick) : 0; }
  function aim(x, y) { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!raf) raf = requestAnimationFrame(tick); }
  if (window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) { var b = shot.getBoundingClientRect(); aim(((e.clientX - b.left) / b.width - .5) * 2, ((e.clientY - b.top) / b.height - .5) * 2); });
    hero.addEventListener("pointerleave", function () { aim(0, 0); });
  } else {
    window.addEventListener("deviceorientation", function (e) { if (e.gamma == null) return; aim(e.gamma / 25, (e.beta - 45) / 25); }, { passive: true });
  }

  /* --- 3 · Colpo di scena, diverso per ogni pagina --- */
  var last = { step: root.getAttribute("data-step"), cls: root.className };
  var extra = [];  // elementi temporanei da togliere quando la scena riparte
  function clearExtra() { extra.forEach(function (x) { x.remove(); }); extra = []; }
  function has(c) { return root.classList.contains(c); }
  function became(c) { return has(c) && (" " + last.cls + " ").indexOf(" " + c + " ") < 0; }

  // Agenti AI: la risposta approvata parte come una cometa
  function comet(from) {
    var p = pos(from), c = el("i", "fx2-comet"); c.style.left = p.x + "px"; c.style.top = p.y + "px";
    var dx = p.w * 1.05 - p.x, dy = -p.y - 40; c.style.setProperty("--tx", dx + "px"); c.style.setProperty("--ty", dy + "px"); c.style.setProperty("--ang", Math.atan2(dy, dx) + "rad"); later(function () { c.remove(); }, 1300);
  }
  // E-commerce: gli ordini arrivano a cascata
  var ORDERS = [["1043", "€ 89,40"], ["1044", "€ 412,00"], ["1045", "€ 56,80"]];
  function cascade(toast) {
    var r = root.getBoundingClientRect(), b = toast.getBoundingClientRect();
    ORDERS.forEach(function (o, i) {
      later(function () {
        if (!toast.classList.contains("on")) return;
        var t = el("p", "hs-toast fx2-order"); t.innerHTML = "<b>Nuovo ordine n° " + o[0] + "</b>" + o[1] + " · pagato";
        t.style.right = (r.right - b.right) + "px"; t.style.top = (b.top - r.top - (i + 1) * (b.height + 6)) + "px";
        t.style.setProperty("--i", i + 1); extra.push(t);
      }, 800 + i * 650);
    });
  }
  new MutationObserver(function () {
    var st = root.getAttribute("data-step"), stepChanged = st !== last.step;
    if (kind === "web") {
      if (stepChanged && st === "3") { scan.style.setProperty("--h", (win.offsetHeight + 40) + "px"); retrigger(scan, "on"); retrigger(win, "fx2-glitch"); }
      if (became("is-lead")) later(function () { wave(root.querySelector(".hw-notif")); }, 900);
    }
    if (kind === "find") {
      if (became("is-rank")) later(function () { var you = root.querySelector(".hf-org .is-you"), p = pos(you);
        radar.style.left = p.x + "px"; radar.style.top = p.y + "px"; retrigger(radar, "on"); wave(you, "rgba(34,195,142,.9)"); }, 700);
      if (became("is-cited")) wave(root.querySelector(".hf-src"));
      if (became("is-hot")) wave(root.querySelector(".hf-visits .hot"), "rgba(255,170,80,.9)");
    }
    if (kind === "video" && stepChanged && st === "2") retrigger(shutter, "on");
    if (stepChanged || has("is-out")) { if (st === "1" || has("is-out")) clearExtra(); }
    last = { step: st, cls: root.className };
  }).observe(root, { attributes: true, attributeFilter: ["data-step", "class"] });

  // momenti legati ai singoli riquadri che compaiono ([data-seq] che prende .on)
  if (root.matches(".hs")) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        var t = m.target; if (!t.classList || !t.classList.contains("on") || /(^|\s)on(\s|$)/.test(m.oldValue || "")) return;
        if (kind === "ai" && t.matches(".hs-approve")) later(function () { comet(t); wave(t); }, 1300);
        if (kind === "shop" && t.matches(".hs-toast:not(.fx2-order)")) { wave(t, "rgba(34,195,142,.9)"); cascade(t); }
        if (kind === "shop" && t.matches(".hs-pay")) wave(t, "rgba(34,195,142,.9)");
        if (kind === "video" && t.matches(".hs-clips span")) { var f = el("i", "fx2-snap"); var p = pos(t); f.style.left = p.x + "px"; f.style.top = p.y + "px"; later(function () { f.remove(); }, 700); }
        if (kind === "social" && t.matches(".hs-cal span")) wave(t, "rgba(167,139,250,.9)");
        if (kind === "app" && t.matches(".hs-tool .row")) { var g = el("i", "fx2-snap"); var q = pos(t); g.style.left = q.x + "px"; g.style.top = q.y + "px"; later(function () { g.remove(); }, 700); }
      });
    }).observe(win, { attributes: true, attributeFilter: ["class"], attributeOldValue: true, subtree: true });
  }
})();
