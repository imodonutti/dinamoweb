/* Effetti condivisi delle scene: scintille nei momenti chiave, lampo al cambio di passaggio, inclinazione 3D col mouse */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLORS = ["#5B9BFF", "#9CC3FF", "#22C38E", "#FFFFFF", "#A78BFA"];
  window.DWfx = {
    burst: function (el) {
      if (reduced || !el) return;
      var root = el.closest(".hw, .hf, .hs"); if (!root) return;
      var r = root.getBoundingClientRect(), b = el.getBoundingClientRect();
      var x = b.left - r.left + b.width / 2, y = b.top - r.top + b.height / 2;
      var ring = document.createElement("i"); ring.className = "fx-ring"; ring.style.left = x + "px"; ring.style.top = y + "px"; root.appendChild(ring);
      setTimeout(function () { ring.remove(); }, 900);
      for (var i = 0; i < 16; i++) {
        var p = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
        p.className = "fx-spark"; p.style.left = x + "px"; p.style.top = y + "px";
        p.style.setProperty("--dx", Math.cos(a) * d + "px"); p.style.setProperty("--dy", Math.sin(a) * d + "px");
        p.style.background = COLORS[i % COLORS.length]; p.style.animationDelay = (Math.random() * 80) + "ms";
        root.appendChild(p); setTimeout(function (q) { return function () { q.remove(); }; }(p), 1100);
      }
    },
    sweep: function (root) {
      if (reduced || !root) return;
      var w = root.querySelector(".hw-win, .hf-win, .hs-win"); if (!w) return;
      w.classList.remove("fx-sweep"); void w.offsetWidth; w.classList.add("fx-sweep");
    }
  };
  if (reduced || !window.matchMedia("(pointer: fine)").matches) return;
  Array.prototype.slice.call(document.querySelectorAll(".lp-hero")).forEach(function (hero) {
    var shot = hero.querySelector(".lp-hero-shot"); if (!shot || !shot.querySelector(".hw, .hf, .hs")) return;
    hero.addEventListener("pointermove", function (e) {
      var b = shot.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      shot.style.setProperty("--ry", (-9 + x * 12).toFixed(2) + "deg"); shot.style.setProperty("--rx", (5 - y * 9).toFixed(2) + "deg");
    });
    hero.addEventListener("pointerleave", function () { shot.style.removeProperty("--ry"); shot.style.removeProperty("--rx"); });
  });
})();

/* Dinamoweb v5 — script delle pagine servizio / landing (leggero, senza librerie) */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var q = new URLSearchParams(location.search);
  var lp = document.documentElement.classList.contains("is-lp");

  // nella versione campagne si nasconde il link alla versione stessa
  if (lp) $$('a[href^="?"]').forEach(function (a) { a.style.display = "none"; });

  // titolo con la città dell'annuncio: ?citta=Cremona (qualunque città, solo lettere)
  var raw = (q.get("citta") || "").trim();
  if (/^[A-Za-zÀ-ÿ' -]{2,30}$/.test(raw)) {
    var c = raw.toLowerCase().replace(/(^|[\s'-])([a-zà-ÿ])/g, function (m, a, b) { return a + b.toUpperCase(); });
    $$(".lp-city").forEach(function (el) { el.textContent = " a " + c; });
    document.title = c + " · " + document.title;
  }

  // header: sfondo quando si scorre, menu su telefono
  var header = $(".site-header"), toggle = $("#menu-toggle");
  var onScroll = function () {
    header.classList.toggle("scrolled", window.scrollY > 10);
    var bar = $("#lp-bar"), form = $("#preventivo");
    if (bar && form) {
      var fr = form.getBoundingClientRect();
      bar.classList.toggle("on", window.scrollY > window.innerHeight * .6 && fr.top > window.innerHeight * .9);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  if (toggle) toggle.addEventListener("click", function () {
    var open = header.classList.toggle("open"); toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $$("#nav a").forEach(function (a) { a.addEventListener("click", function () { header.classList.remove("open"); }); });

  // i pulsanti dei pacchetti preselezionano la scelta nel modulo
  var pick = function (v) { var r = $('#lp-form input[name="pacchetto"][value="' + v + '"]'); if (r) r.checked = true; };
  $$("[data-pack]").forEach(function (a) { a.addEventListener("click", function () { pick(a.getAttribute("data-pack")); }); });
  if (q.get("pacchetto")) pick(q.get("pacchetto"));

  // modulo: controllo minimo (prototipo: non invia ancora)
  var form = $("#lp-form"), status = $("#lp-status");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = $("#f-nome").value.trim(), cont = $("#f-contatto").value.trim();
    if (!nome || !cont) { status.textContent = "Ci servono almeno il nome e un telefono o un'email."; (nome ? $("#f-contatto") : $("#f-nome")).focus(); return; }
    status.textContent = "Grazie " + nome.split(" ")[0] + ", ti rispondiamo entro un giorno lavorativo. (Prototipo: il modulo non invia ancora.)";
    form.querySelector("button").disabled = true;
  });
})();

/* Siti web: "la settimana del sito" nell'apertura (lunedì → venerdì, poi la prima richiesta) */
(function () {
  var hw = document.getElementById("hw");
  if (!hw) return;
  var cap = hw.querySelector(".hw-cap"), bubbles = Array.prototype.slice.call(hw.querySelectorAll(".hw-chat p"));
  var CAP = ["", "<b>Lunedì</b> · Primo Passo raccoglie le informazioni", "<b>Martedì</b> · la struttura delle pagine", "<b>Mercoledì</b> · grafica, foto e testi",
             "<b>Giovedì</b> · le tue correzioni", "<b>Venerdì</b> · online"];
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function finale() { hw.setAttribute("data-step", "5"); hw.classList.add("is-lead"); cap.innerHTML = "<b>Venerdì</b> · online, e arriva la prima richiesta"; }
  if (reduced) { finale(); return; }
  var timers = [], visible = false, running = false;
  function wait(ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); }
  async function setCap(html) { cap.classList.add("is-out"); await wait(250); cap.innerHTML = html; cap.classList.remove("is-out"); }
  async function step(n) { hw.setAttribute("data-step", String(n)); DWfx.sweep(hw); if (n === 5) setTimeout(function () { DWfx.burst(hw.querySelector(".hw-online")); }, 350); await setCap(CAP[n]); }
  async function loop() {
    if (running) return; running = true;
    while (visible) {
      hw.classList.remove("is-lead", "is-fixed", "is-out"); bubbles.forEach(function (b) { b.classList.remove("on"); });
      await step(1); await wait(500);
      for (var k = 0; k < bubbles.length; k++) { bubbles[k].classList.add("on"); await wait(k % 2 ? 750 : 1000); }
      await wait(900);
      await step(2); await wait(2000);
      await step(3); await wait(2600);
      await step(4); await wait(1600); hw.classList.add("is-fixed"); DWfx.burst(hw.querySelector(".hw-pin")); await wait(1500);
      await step(5); await wait(1300);
      hw.classList.add("is-lead"); setTimeout(function () { DWfx.burst(hw.querySelector(".hw-notif")); }, 650); await setCap("<b>Venerdì</b> · online, e arriva la prima richiesta"); await wait(4200);
      hw.classList.add("is-out"); await wait(700);
    }
    running = false;
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) loop(); else { timers.forEach(clearTimeout); timers = []; running = false; hw.classList.remove("is-out"); finale(); }
    }).observe(hw);
  } else { visible = true; loop(); }
})();

/* Farsi trovare: la stessa domanda su Google, su ChatGPT, poi le visite in Invenio */
(function () {
  var hf = document.getElementById("hf");
  if (!hf) return;
  var cap = hf.querySelector(".hf-cap"), q1 = hf.querySelector(".hf-search em"), q2 = hf.querySelector(".hf-q"), ans = hf.querySelector(".hf-a p");
  var visits = Array.prototype.slice.call(hf.querySelectorAll(".hf-visits li"));
  var ANS = ans.innerHTML, FIN = "<b>Invenio</b> · chi ti visita, anche se non scrive";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function finale() { hf.setAttribute("data-step", "3"); hf.classList.add("is-hot"); visits.forEach(function (v) { v.classList.add("on"); }); cap.innerHTML = FIN; }
  if (reduced) { finale(); return; }
  var timers = [], visible = false, running = false;
  function wait(ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); }
  async function setCap(html) { cap.classList.add("is-out"); await wait(250); cap.innerHTML = html; cap.classList.remove("is-out"); }
  async function type(el, cls) {
    var t = el.getAttribute("data-t"); hf.classList.add(cls);
    for (var i = 1; i <= t.length; i++) { el.textContent = t.slice(0, i); await wait(26 + Math.random() * 40); }
    hf.classList.remove(cls);
  }
  async function stream(el, html) {  // la risposta compare parola per parola, poi torna il grassetto
    var words = el.getAttribute("data-t").split(" ");
    for (var i = 1; i <= words.length; i++) { el.textContent = words.slice(0, i).join(" "); await wait(70 + Math.random() * 60); }
    el.innerHTML = html;
  }
  async function loop() {
    if (running) return; running = true;
    while (visible) {
      hf.classList.remove("is-ad", "is-rank", "is-answer", "is-cited", "is-hot", "is-out");
      visits.forEach(function (v) { v.classList.remove("on"); }); q1.textContent = ""; q2.textContent = ""; ans.textContent = "";
      hf.setAttribute("data-step", "1"); await setCap("<b>Google</b> · qualcuno cerca quello che fai"); await wait(500);
      await type(q1, "is-typing"); await wait(400);
      hf.classList.add("is-ad"); DWfx.burst(hf.querySelector(".hf-ad")); await setCap("<b>Campagne Google</b> · in cima dal primo giorno"); await wait(1900);
      hf.classList.add("is-rank"); setTimeout(function () { DWfx.burst(hf.querySelector(".hf-org .is-you")); }, 800); await setCap("<b>Visibilità</b> · tra i primi risultati"); await wait(2600);
      hf.setAttribute("data-step", "2"); DWfx.sweep(hf); await setCap("<b>ChatGPT</b> · la stessa domanda, a parole"); await wait(500);
      await type(q2, "is-typing-q"); await wait(400);
      hf.classList.add("is-answer"); await stream(ans, ANS); hf.classList.add("is-cited"); DWfx.burst(hf.querySelector(".hf-src")); await setCap("<b>ChatGPT</b> · e la risposta fa il tuo nome"); await wait(2600);
      hf.setAttribute("data-step", "3"); DWfx.sweep(hf); await setCap(FIN); await wait(500);
      for (var k = 0; k < visits.length; k++) { visits[k].classList.add("on"); await wait(650); }
      await wait(500); hf.classList.add("is-hot"); DWfx.burst(hf.querySelector(".hf-visits li:nth-child(2) em")); await wait(3200);
      hf.classList.add("is-out"); await wait(700);
    }
    running = false;
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) loop(); else { timers.forEach(clearTimeout); timers = []; running = false; hf.classList.remove("is-out"); finale(); }
    }).observe(hf);
  } else { visible = true; loop(); }
})();

/* Scene animate delle pagine servizio ([data-scene]): schede, didascalia, riquadri in ordine, testi che si scrivono */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  Array.prototype.slice.call(document.querySelectorAll("[data-scene]")).forEach(function (sc) {
    var caps = JSON.parse(sc.getAttribute("data-caps")), n = caps.length;
    var tabs = Array.prototype.slice.call(sc.querySelectorAll(".hs-tabs span")), prog = sc.querySelector(".hs-prog"), cap = sc.querySelector(".hs-cap");
    var panes = Array.prototype.slice.call(sc.querySelectorAll(".hs-pane"));
    var typed = Array.prototype.slice.call(sc.querySelectorAll("[data-t]"));
    function items(k) { return Array.prototype.slice.call(panes[k - 1].querySelectorAll("[data-seq]")); }
    function show(k) {
      sc.setAttribute("data-step", String(k));
      panes.forEach(function (p, i) { p.classList.toggle("is-cur", i === k - 1); });
      tabs.forEach(function (t, i) { t.classList.toggle("is-cur", i === k - 1); t.classList.toggle("is-done", i < k - 1); });
      prog.style.width = (100 * k / n) + "%";
    }
    function finale() {
      show(n); cap.innerHTML = caps[n - 1];
      items(n).forEach(function (el) { el.classList.add("on"); });
      typed.forEach(function (el) { el.textContent = el.getAttribute("data-t"); });
    }
    if (reduced) { finale(); return; }
    var timers = [], visible = false, running = false;
    function wait(ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); }
    async function setCap(html) { cap.classList.add("is-out"); await wait(250); cap.innerHTML = html; cap.classList.remove("is-out"); }
    async function type(el) {
      var t = el.getAttribute("data-t"), w = t.split(" ");
      for (var i = 1; i <= w.length; i++) { el.textContent = w.slice(0, i).join(" "); await wait(60 + Math.random() * 60); }
    }
    async function loop() {
      if (running) return; running = true;
      while (visible) {
        sc.classList.remove("is-out");
        for (var k = 1; k <= n && visible; k++) {
          var its = items(k);
          its.forEach(function (el) { el.classList.remove("on"); });
          typed.forEach(function (el) { if (panes[k - 1].contains(el)) el.textContent = ""; });
          show(k); DWfx.sweep(sc); await setCap(caps[k - 1]); await wait(450);
          for (var j = 0; j < its.length; j++) {
            its[j].classList.add("on");
            if (its[j].matches(".hs-done, .hs-pay, .hs-approve, .hs-toast, .hs-posts.is-review > div, .hs-tool .row:nth-child(2)")) (function (el) { setTimeout(function () { DWfx.burst(el); }, 300); })(its[j]);
            var inner = its[j].querySelectorAll("[data-t]");
            for (var q = 0; q < inner.length; q++) await type(inner[q]);
            await wait(+(its[j].getAttribute("data-wait") || 650));
          }
          await wait(k === n ? 3400 : 1500);
        }
        sc.classList.add("is-out"); await wait(700);
      }
      running = false;
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) loop(); else { timers.forEach(clearTimeout); timers = []; running = false; sc.classList.remove("is-out"); finale(); }
      }).observe(sc);
    } else { visible = true; loop(); }
  });
})();
