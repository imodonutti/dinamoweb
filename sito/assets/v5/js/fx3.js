/* Hero "fx3" (prova, ?fx=3): il sito disegnato a matita come wireframe, con le note di progetto cliccabili.
   Il tratto "a mano" è generato qui (linee ripassate due volte, leggermente storte), con una matita che segue il disegno. */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains("fx3")) return;
  var shot = document.querySelector(".lp-hero .lp-hero-shot");
  if (!shot) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  // caso ripetibile: il disegno è uguale a ogni visita
  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function j(a) { return (rnd() * 2 - 1) * a; }
  function f(n) { return Math.round(n * 10) / 10; }

  // primitive a matita
  function line(x1, y1, x2, y2, passes) {
    var d = "", len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / (len || 1), ny = (x2 - x1) / (len || 1);
    for (var p = 0; p < (passes || 2); p++) {
      var bow = j(Math.min(len * .012, 3)), o = p ? 1.4 : .6;
      var ax = x1 + j(o), ay = y1 + j(o), bx = x2 + j(o) + (x2 - x1) / (len || 1) * j(2), by = y2 + j(o) + (y2 - y1) / (len || 1) * j(2);
      var cx = (ax + bx) / 2 + nx * bow, cy = (ay + by) / 2 + ny * bow;
      d += "M" + f(ax) + " " + f(ay) + "Q" + f(cx) + " " + f(cy) + " " + f(bx) + " " + f(by);
    }
    return d;
  }
  function rect(x, y, w, h) { return line(x, y, x + w, y, 1) + line(x + w, y, x + w, y + h, 1) + line(x + w, y + h, x, y + h, 1) + line(x, y + h, x, y, 1) +
    line(x + 2, y - 1, x + w - 1, y + 1, 1) + line(x + w + 1, y + 2, x + w - 1, y + h - 2, 1) + line(x + w - 3, y + h + 1, x + 1, y + h - 1, 1) + line(x - 1, y + h - 2, x + 1, y + 3, 1); }
  function ellipse(cx, cy, rx, ry, turns) {
    var d = "", a0 = rnd() * 6.28, n = 36, t = (turns || 1.12) * 6.28;
    for (var i = 0; i <= n; i++) { var a = a0 + t * i / n, k = 1 + j(.05) + i / n * .06; d += (i ? "L" : "M") + f(cx + Math.cos(a) * rx * k) + " " + f(cy + Math.sin(a) * ry * k); }
    return d;
  }
  function squiggle(x, y, w) { var d = "M" + f(x) + " " + f(y), s = 9; for (var i = 0; i < w / s; i++) d += "q" + f(s / 2) + " " + f((i % 2 ? 4 : -4) + j(1)) + " " + s + " " + f(j(.6)); return d; }
  function hatch(x, y, w, h, gap) {
    var d = "";
    for (var c = x - h + gap / 2; c < x + w; c += gap) {
      var sx = c, sy = y + h, ex = c + h, ey = y;
      if (sx < x) { sy -= x - sx; sx = x; }
      if (ex > x + w) { ey += ex - (x + w); ex = x + w; }
      d += line(sx + 1.5, sy - 1.5, ex - 1.5, ey + 1.5, 1);
    }
    return d;
  }
  function xbox(x, y, w, h) { return rect(x, y, w, h) + line(x + 4, y + 4, x + w - 4, y + h - 4, 1) + line(x + w - 4, y + 4, x + 4, y + h - 4, 1); }
  function arrow(x1, y1, x2, y2, bend) {
    var mx = (x1 + x2) / 2 + (bend || 0), my = (y1 + y2) / 2 - Math.abs(bend || 0) * .3, a = Math.atan2(y2 - my, x2 - mx), h = 13;
    return "M" + f(x1) + " " + f(y1) + "Q" + f(mx) + " " + f(my) + " " + f(x2) + " " + f(y2) +
      "M" + f(x2 - Math.cos(a - .45) * h) + " " + f(y2 - Math.sin(a - .45) * h) + "L" + f(x2) + " " + f(y2) + "L" + f(x2 - Math.cos(a + .45) * h) + " " + f(y2 - Math.sin(a + .45) * h);
  }

  // ---- la scena (coordinate in un foglio 1000 × 760) ----
  var steps = [];   // [tipo, dati, durata ms, classe, gruppo]
  var SPEED = .52;
  function S(d, ms, cls, grp) { steps.push(["path", d, ms * SPEED, cls || "", grp]); }
  function T(x, y, txt, size, ms, cls, grp) { steps.push(["text", [x, y, txt, size], ms * SPEED, cls || "", grp]); }
  function N(i) { steps.push(["note", i, 380]); }

  // finestra del browser
  S(rect(60, 62, 880, 600), 900, "", "frame");
  S(line(60, 104, 940, 104), 300, "", "frame");
  S(ellipse(88, 83, 6, 6) + ellipse(108, 83, 6, 6) + ellipse(128, 83, 6, 6), 300, "", "frame");
  S(rect(170, 72, 380, 22), 280, "", "frame"); T(186, 89, "latuaazienda.it", 15, 260, "sk-t-s", "frame");
  // menu
  S(ellipse(112, 147, 17, 17), 260, "", "nav"); T(138, 154, "LOGO", 19, 200, "", "nav");
  T(470, 153, "SERVIZI    LAVORI    CHI SIAMO    CONTATTI", 14, 520, "sk-t-s", "nav");
  S(rect(806, 129, 104, 34), 260, "", "call"); T(826, 152, "CHIAMA", 15, 200, "", "call");
  S(line(60, 186, 940, 186), 260, "sk-soft", "nav");
  // hero
  T(108, 252, "OFFICINA ROSSI", 46, 620, "sk-t-big", "title");
  T(110, 288, "riparazioni e revisioni a Piacenza", 22, 480, "", "title");
  S(squiggle(110, 322, 330) + squiggle(110, 344, 280), 520, "sk-soft", "copy");
  N(0);
  S(rect(110, 372, 250, 52), 420, "", "cta"); S(hatch(110, 372, 250, 52, 11), 520, "sk-hatch", "cta"); T(132, 404, "CHIEDI UN PREVENTIVO  →", 15, 300, "sk-t-cta", "cta");
  N(2);
  S(xbox(540, 214, 370, 214), 900, "", "photo"); T(682, 330, "FOTO VERA", 15, 220, "sk-t-s sk-t-label", "photo");
  N(1);
  // card dei servizi
  [110, 330, 550].forEach(function (x, i) {
    S(rect(x, 470, 200, 160), 420, "", "cards"); S(xbox(x + 14, 484, 172, 70), 360, "sk-soft", "cards");
    T(x + 14, 584, ["TAGLIANDI", "REVISIONI", "GOMME"][i], 15, 200, "", "cards"); S(squiggle(x + 14, 604, 140), 260, "sk-soft", "cards");
  });
  // telefono
  S(rect(782, 404, 150, 296), 620, "sk-phone", "phone"); S(line(832, 420, 882, 420), 160, "", "phone");
  S(rect(796, 440, 122, 64), 260, "sk-soft", "phone"); S(xbox(796, 514, 122, 78), 300, "sk-soft", "phone");
  S(rect(796, 604, 122, 30), 200, "", "phone"); S(hatch(796, 604, 122, 30, 10), 260, "sk-hatch", "phone");
  S(ellipse(857, 670, 16, 16), 200, "", "phone");
  N(3);
  // il segno finale: il pulsante cerchiato a penna blu
  S(ellipse(235, 398, 150, 46, 1.25), 700, "sk-ink sk-ring", "cta");

  var NOTES = [
    { k: "Titolo", t: "Scritto per farti trovare su Google, ChatGPT e Gemini.", a: "Farsi trovare", h: "/farsi-trovare/", x: -6, y: -1, to: [150, 214], from: [120, 60], bend: -40, rot: -2.5, g: "title" },
    { k: "Foto", t: "Foto vere della tua azienda, niente immagini di repertorio.", a: "Foto e video", h: "/foto-video/", x: 60, y: -1, to: [730, 210], from: [790, 92], bend: 30, rot: 2, g: "photo" },
    { k: "Pulsante", t: "Sempre in vista: chi ti cerca ti scrive in un clic.", a: "Chiedi il preventivo", h: "#preventivo", x: -7, y: 79, to: [190, 430], from: [120, 600], bend: 50, rot: 1.5, g: "cta" },
    { k: "Telefono", t: "Pensato prima per lo smartphone: ti chiamano con un tocco.", a: "Vedi i pacchetti", h: "#pacchetti", x: 56, y: 80, to: [784, 660], from: [705, 668], bend: -30, rot: -1.5, g: "phone" }
  ];

  // ---- costruzione del DOM ----
  var box = document.createElement("div"); box.className = "sk"; box.setAttribute("aria-label", "Il progetto del tuo sito, in bozza");
  var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 1000 760"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = '<defs><pattern id="sk-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#9DB4E6" stroke-width=".6" opacity=".5"/></pattern>' +
    '<clipPath id="sk-clip"><rect x="0" y="0" width="0" height="760"/></clipPath></defs>' +
    '<g class="sk-sheet"><rect class="sk-paper" x="14" y="16" width="972" height="728" rx="6"/><rect x="14" y="16" width="972" height="728" fill="url(#sk-grid)"/></g>' +
    '<g class="sk-rot"><g class="sk-draw"></g><g class="sk-arrows"></g><g class="sk-pencil"><g transform="rotate(-38)"><path d="M0 0L-6 -16H6Z" fill="#E9C9A0" stroke="#2A2A33" stroke-width="1.4"/><path d="M0 0L-2.2 -6H2.2Z" fill="#2A2A33"/><rect x="-6" y="-78" width="12" height="62" fill="#F2B632" stroke="#2A2A33" stroke-width="1.4"/><rect x="-6" y="-90" width="12" height="12" fill="#C9CDD6" stroke="#2A2A33" stroke-width="1.4"/><rect x="-6" y="-102" width="12" height="12" rx="3" fill="#E58C8C" stroke="#2A2A33" stroke-width="1.4"/></g></g></g>';
  box.appendChild(svg);
  var draw = svg.querySelector(".sk-draw"), arrows = svg.querySelector(".sk-arrows"), pencil = svg.querySelector(".sk-pencil");
  var groups = {};
  function grp(name) { if (!groups[name]) { var g = document.createElementNS(NS, "g"); g.setAttribute("class", "sk-g sk-g-" + name); draw.appendChild(g); groups[name] = g; } return groups[name]; }

  var items = steps.map(function (s) {
    if (s[0] === "path") {
      var p = document.createElementNS(NS, "path"); p.setAttribute("d", s[1]); p.setAttribute("class", "sk-ln " + s[3]); grp(s[4]).appendChild(p);
      return { kind: "path", el: p, ms: s[2] };
    }
    if (s[0] === "text") {
      var d = s[1], t = document.createElementNS(NS, "text"); t.setAttribute("x", d[0]); t.setAttribute("y", d[1]); t.setAttribute("font-size", d[3]); t.setAttribute("class", "sk-t " + s[3]); t.textContent = d[2];
      grp(s[4]).appendChild(t); return { kind: "text", el: t, ms: s[2], x: d[0], y: d[1], size: d[3] };
    }
    return { kind: "note", i: s[1], ms: s[2] };
  });

  // note di progetto: card cliccabili con la freccia che punta al pezzo del wireframe
  var noteEls = NOTES.map(function (n, i) {
    var a = document.createElement("a"); a.className = "sk-note"; a.href = n.h; a.style.left = n.x + "%"; a.style.top = n.y + "%"; a.style.setProperty("--r", n.rot + "deg"); a.style.setProperty("--d", (i % 2 ? 1 : -1));
    a.innerHTML = '<span class="sk-k">Nota ' + (i + 1) + " · " + n.k + '</span><span class="sk-tx">' + n.t + '</span><span class="sk-a">' + n.a + ' <span aria-hidden="true">→</span></span>';
    var ar = document.createElementNS(NS, "path"); ar.setAttribute("d", arrow(n.from[0], n.from[1], n.to[0], n.to[1], n.bend)); ar.setAttribute("class", "sk-ln sk-ink sk-arrow"); arrows.appendChild(ar);
    var g = groups[n.g];
    a.addEventListener("pointerenter", function () { g && g.classList.add("is-hl"); });
    a.addEventListener("pointerleave", function () { g && g.classList.remove("is-hl"); });
    a.addEventListener("focus", function () { g && g.classList.add("is-hl"); });
    a.addEventListener("blur", function () { g && g.classList.remove("is-hl"); });
    box.appendChild(a); return { a: a, ar: ar };
  });

  shot.insertBefore(box, shot.firstChild);

  // lunghezze per il tratto che si disegna
  items.forEach(function (it) { if (it.kind === "path") { it.len = it.el.getTotalLength(); it.el.style.strokeDasharray = it.len + " " + it.len; it.el.style.strokeDashoffset = it.len; it.el.style.visibility = "hidden"; } });
  noteEls.forEach(function (n) { n.len = n.ar.getTotalLength(); n.ar.style.strokeDasharray = n.len + " " + n.len; n.ar.style.strokeDashoffset = n.len; n.ar.style.visibility = "hidden"; });
  var clipRect = svg.querySelector("#sk-clip rect");

  function showAll() {
    items.forEach(function (it) { if (it.kind === "path") { it.el.style.strokeDashoffset = 0; it.el.style.visibility = ""; } if (it.kind === "text") it.el.classList.add("on"); });
    noteEls.forEach(function (n) { n.ar.style.strokeDashoffset = 0; n.ar.style.visibility = ""; n.a.classList.add("on"); });
    pencil.style.opacity = 0; box.classList.add("is-done");
  }
  if (reduced) { showAll(); return; }

  // ---- il disegno: una cosa dopo l'altra, la matita segue la punta del tratto ----
  var i = 0, t0 = 0, started = false;
  function pen(x, y) { pencil.setAttribute("transform", "translate(" + f(x) + " " + f(y) + ")"); }
  function frame(now) {
    if (!t0) t0 = now;
    var it = items[i]; if (!it) { pencil.style.opacity = 0; box.classList.add("is-done"); return; }
    var p = Math.min(1, (now - t0) / it.ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    if (it.kind === "path") {
      it.el.style.visibility = ""; it.el.style.strokeDashoffset = it.len * (1 - e);
      var pt = it.el.getPointAtLength(it.len * e); pen(pt.x, pt.y);
    } else if (it.kind === "text") {
      if (!it.w) { it.w = it.el.getComputedTextLength ? it.el.getComputedTextLength() : 200; it.el.setAttribute("clip-path", "url(#sk-clip)"); clipRect.setAttribute("x", it.x - 4); clipRect.setAttribute("y", it.y - it.size); clipRect.setAttribute("height", it.size * 1.4); it.el.classList.add("on"); }
      clipRect.setAttribute("width", (it.w + 8) * e); pen(it.x + it.w * e, it.y + 3);
      if (p === 1) it.el.removeAttribute("clip-path");
    } else {
      var n = noteEls[it.i];
      n.ar.style.visibility = ""; n.ar.style.strokeDashoffset = n.len * (1 - e);
      if (p > .35) n.a.classList.add("on");
    }
    if (p === 1) { i++; t0 = now; }
    requestAnimationFrame(frame);
  }
  function start() { if (started) return; started = true; requestAnimationFrame(frame); }
  // parte quando il foglio è visibile per buona parte (sul telefono, quando ci arrivi scorrendo)
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es, ob) { if (es[0].isIntersecting) { start(); ob.disconnect(); } }, { threshold: .45 }).observe(box);
  else start();

  // profondità: le note galleggiano sopra il foglio e seguono il mouse
  var hero = shot.closest(".lp-hero"), tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function tick() { cx += (tx - cx) * .1; cy += (ty - cy) * .1; box.style.setProperty("--px", cx.toFixed(3)); box.style.setProperty("--py", cy.toFixed(3)); raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(tick) : 0; }
  if (window.matchMedia("(pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) { var b = box.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width - .5) * 2)); ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height - .5) * 2)); if (!raf) raf = requestAnimationFrame(tick); });
    hero.addEventListener("pointerleave", function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
  }
})();
