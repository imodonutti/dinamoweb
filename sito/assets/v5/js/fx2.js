/* Hero "fx2" (prova, attiva con ?fx=2): ingresso da film, profondità a strati, colpo di scena sulla scena "settimana del sito" */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains("fx2")) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = document.querySelector(".lp-hero"), shot = hero && hero.querySelector(".lp-hero-shot"), hw = document.getElementById("hw");
  if (!hero || !shot || !hw) return;
  var win = hw.querySelector(".hw-win");

  // etichette che escono dalla finestra (aria-hidden come tutta la scena)
  [["c1", "Perfetto da telefono"], ["c2", "Modulo contatti attivo"], ["c3", "Pronto per Google"]].forEach(function (c) {
    var s = document.createElement("span"); s.className = "fx2-chip " + c[0]; s.textContent = c[1]; hw.appendChild(s);
  });
  var scan = document.createElement("i"); scan.className = "fx2-scan"; win.appendChild(scan);

  if (reduced) { html.classList.remove("fx2-intro", "fx2-copy"); return; }

  /* --- 1 · Ingresso da film: la scena parte a schermo pieno e va al suo posto --- */
  function intro() {
    if (!html.classList.contains("fx2-intro") || window.scrollY > 40 || !shot.animate) { html.classList.remove("fx2-intro", "fx2-copy"); return; }
    var veil = document.createElement("div"); veil.className = "fx2-veil"; document.body.appendChild(veil);
    var skip = document.createElement("button"); skip.type = "button"; skip.className = "fx2-skip"; skip.textContent = "Salta l'intro"; document.body.appendChild(skip);
    var r = shot.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var mobile = vw < 961;
    var s = mobile ? 1.08 : Math.min(vw * .84 / r.width, vh * .78 / r.height);
    var dx = vw / 2 - (r.left + r.width / 2), dy = vh / 2 - (r.top + r.height / 2);
    var from = "translate(" + dx + "px," + dy + "px) scale(" + s + ")";
    var hold = mobile ? 500 : 1100, move = mobile ? 900 : 1300;
    var a1 = shot.animate([{ transform: from, offset: 0 }, { transform: from, offset: hold / (hold + move) }, { transform: "none" }],
      { duration: hold + move, easing: "cubic-bezier(.75,0,.2,1)", fill: "both" });
    var a2 = veil.animate([{ opacity: 1 }, { opacity: 1, offset: hold / (hold + move) }, { opacity: 0 }], { duration: hold + move, easing: "ease-in", fill: "forwards" });
    var done = false;
    function end() {
      if (done) return; done = true;
      a1.finish(); a2.finish(); a1.cancel(); veil.remove(); skip.remove();
      html.classList.remove("fx2-intro");
      requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.remove("fx2-copy"); stagger(); }); });
      ["wheel", "touchstart", "keydown"].forEach(function (t) { window.removeEventListener(t, end); });
    }
    a1.onfinish = end;
    skip.addEventListener("click", end);
    ["wheel", "touchstart", "keydown"].forEach(function (t) { window.addEventListener(t, end, { passive: true }); });
  }
  function stagger() {
    Array.prototype.slice.call(hero.querySelectorAll(".lp-hero-copy > *")).forEach(function (el, i) { el.style.transitionDelay = (i * 110) + "ms"; });
    setTimeout(function () { Array.prototype.slice.call(hero.querySelectorAll(".lp-hero-copy > *")).forEach(function (el) { el.style.transitionDelay = ""; }); }, 2200);
  }
  if (document.readyState === "complete") intro(); else window.addEventListener("load", intro);
  setTimeout(function () { if (html.classList.contains("fx2-intro") && !document.querySelector(".fx2-veil")) intro(); }, 2500);

  /* --- 2 · Profondità: mouse sul computer, inclinazione sul telefono --- */
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function tick() { cx += (tx - cx) * .12; cy += (ty - cy) * .12; hw.style.setProperty("--px", cx.toFixed(3)); hw.style.setProperty("--py", cy.toFixed(3));
    raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) ? requestAnimationFrame(tick) : 0; }
  function aim(x, y) { tx = Math.max(-1, Math.min(1, x)); ty = Math.max(-1, Math.min(1, y)); if (!raf) raf = requestAnimationFrame(tick); }
  if (window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) { var b = shot.getBoundingClientRect(); aim(((e.clientX - b.left) / b.width - .5) * 2, ((e.clientY - b.top) / b.height - .5) * 2); });
    hero.addEventListener("pointerleave", function () { aim(0, 0); });
  } else {
    window.addEventListener("deviceorientation", function (e) { if (e.gamma == null) return; aim(e.gamma / 25, (e.beta - 45) / 25); }, { passive: true });
  }

  /* --- 3 · Colpo di scena: raggio che costruisce il sito (mercoledì), onda d'urto alla prima richiesta --- */
  function waveAt(el) {
    var r = hw.getBoundingClientRect(), b = el.getBoundingClientRect();
    var x = b.left - r.left + b.width / 2, y = b.top - r.top + b.height / 2;
    ["", " w2"].forEach(function (k) { var w = document.createElement("i"); w.className = "fx2-wave" + k; w.style.left = x + "px"; w.style.top = y + "px"; hw.appendChild(w); setTimeout(function () { w.remove(); }, 1700); });
    var f = document.createElement("i"); f.className = "fx2-flash"; f.style.setProperty("--fx", (x / r.width * 100) + "%"); f.style.setProperty("--fy", (y / r.height * 100) + "%"); hw.appendChild(f);
    setTimeout(function () { f.remove(); }, 900);
  }
  var lastStep = hw.getAttribute("data-step"), lead = hw.classList.contains("is-lead");
  new MutationObserver(function () {
    var st = hw.getAttribute("data-step"), isLead = hw.classList.contains("is-lead");
    if (st !== lastStep && st === "3") {
      scan.style.setProperty("--h", (win.offsetHeight + 40) + "px");
      scan.classList.remove("on"); void scan.offsetWidth; scan.classList.add("on");
      win.classList.remove("fx2-glitch"); void win.offsetWidth; win.classList.add("fx2-glitch");
    }
    if (isLead && !lead) setTimeout(function () { waveAt(hw.querySelector(".hw-notif")); }, 900);
    lastStep = st; lead = isLead;
  }).observe(hw, { attributes: true, attributeFilter: ["data-step", "class"] });
})();
