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

  // ---- altre primitive ----
  function browser(x, y, w, h, url) {
    S(rect(x, y, w, h), 850, "", "frame"); S(line(x, y + 40, x + w, y + 40), 260, "", "frame");
    S(ellipse(x + 26, y + 21, 6, 6) + ellipse(x + 46, y + 21, 6, 6) + ellipse(x + 66, y + 21, 6, 6), 260, "", "frame");
    S(rect(x + 106, y + 10, Math.min(360, w - 200), 22), 240, "", "frame"); T(x + 120, y + 27, url, 15, 220, "sk-t-s", "frame");
  }
  function envelope(x, y, w, h) { return rect(x, y, w, h) + line(x + 2, y + 2, x + w / 2, y + h * .58, 1) + line(x + w / 2, y + h * .58, x + w - 2, y + 2, 1); }
  function star(cx, cy, r) { var d = ""; for (var i = 0; i <= 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + f(cx + Math.cos(a) * rr + j(.4)) + " " + f(cy + Math.sin(a) * rr + j(.4)); } return d; }
  function check(x, y, s) { return line(x, y, x + s * .38, y + s * .4, 1) + line(x + s * .38, y + s * .4, x + s, y - s * .55, 1); }
  function pArrow(x1, y1, x2, y2) { var a = Math.atan2(y2 - y1, x2 - x1), h = 14; return line(x1, y1, x2, y2) + line(x2, y2, x2 - Math.cos(a - .5) * h, y2 - Math.sin(a - .5) * h, 1) + line(x2, y2, x2 - Math.cos(a + .5) * h, y2 - Math.sin(a + .5) * h, 1); }
  function lines(x, y, w, n, gap) { var d = ""; for (var i = 0; i < n; i++) d += squiggle(x, y + i * (gap || 20), w * (i === n - 1 ? .7 : 1)); return d; }
  function hatchBtn(x, y, w, h, label, grp, size) { S(rect(x, y, w, h), 300, "", grp); S(hatch(x, y, w, h, 11), 360, "sk-hatch", grp); T(x + 16, y + h / 2 + 6, label, size || 15, 260, "sk-t-cta", grp); }

  // corner delle note: in alto a sinistra / destra, in basso a sinistra / destra
  var C = { TL: { x: -6, y: -1, from: [120, 70], rot: -2.5 }, TR: { x: 60, y: -1, from: [800, 70], rot: 2 }, BL: { x: -7, y: 79, from: [110, 690], rot: 1.5 }, BR: { x: 56, y: 81, from: [720, 700], rot: -1.5 } };
  function note(c, k, t, a, h, to, g, bend) { var p = C[c]; return { k: k, t: t, a: a, h: h, x: p.x, y: p.y, from: p.from, rot: p.rot, to: to, g: g, bend: bend == null ? (c[1] === "L" ? -30 : 30) : bend }; }

  var SCENES = {
    // Siti web: la home di un'officina, dal menu al telefono
    web: function () {
      browser(60, 62, 880, 600, "latuaazienda.it");
      S(ellipse(112, 147, 17, 17), 260, "", "nav"); T(138, 154, "LOGO", 19, 200, "", "nav");
      T(470, 153, "SERVIZI    LAVORI    CHI SIAMO    CONTATTI", 14, 520, "sk-t-s", "nav");
      S(rect(806, 129, 104, 34), 260, "", "call"); T(826, 152, "CHIAMA", 15, 200, "", "call");
      S(line(60, 186, 940, 186), 260, "sk-soft", "nav");
      T(108, 252, "OFFICINA ROSSI", 46, 620, "sk-t-big", "title");
      T(110, 288, "riparazioni e revisioni a Piacenza", 22, 480, "", "title");
      S(squiggle(110, 322, 330) + squiggle(110, 344, 280), 520, "sk-soft", "copy");
      N(0);
      hatchBtn(110, 372, 250, 52, "CHIEDI UN PREVENTIVO  →", "cta");
      N(2);
      S(xbox(540, 214, 370, 214), 900, "", "photo"); T(682, 330, "FOTO VERA", 15, 220, "sk-t-s sk-t-label", "photo");
      N(1);
      [110, 330, 550].forEach(function (x, i) {
        S(rect(x, 470, 200, 160), 420, "", "cards"); S(xbox(x + 14, 484, 172, 70), 360, "sk-soft", "cards");
        T(x + 14, 584, ["TAGLIANDI", "REVISIONI", "GOMME"][i], 15, 200, "", "cards"); S(squiggle(x + 14, 604, 140), 260, "sk-soft", "cards");
      });
      S(rect(782, 404, 150, 296), 620, "sk-phone", "phone"); S(line(832, 420, 882, 420), 160, "", "phone");
      S(rect(796, 440, 122, 64), 260, "sk-soft", "phone"); S(xbox(796, 514, 122, 78), 300, "sk-soft", "phone");
      S(rect(796, 604, 122, 30), 200, "", "phone"); S(hatch(796, 604, 122, 30, 10), 260, "sk-hatch", "phone");
      S(ellipse(857, 670, 16, 16), 200, "", "phone");
      N(3);
      S(ellipse(235, 398, 150, 46, 1.25), 700, "sk-ink sk-ring", "cta");
      return [
        note("TL", "Titolo", "Scritto per farti trovare su Google, ChatGPT e Gemini.", "Farsi trovare", "/farsi-trovare/", [150, 214], "title", -40),
        note("TR", "Foto", "Foto vere della tua azienda, niente immagini di repertorio.", "Foto e video", "/foto-video/", [730, 210], "photo"),
        note("BL", "Pulsante", "Sempre in vista: chi ti cerca ti scrive in un clic.", "Chiedi il preventivo", "#preventivo", [190, 430], "cta", 50),
        note("BR", "Telefono", "Pensato prima per lo smartphone: ti chiamano con un tocco.", "Vedi i pacchetti", "#pacchetti", [784, 660], "phone")
      ];
    },

    // Farsi trovare: la pagina di Google, la risposta dell'AI, le campagne in zona e Invenio
    find: function () {
      browser(50, 140, 600, 560, "google.it");
      S(rect(90, 200, 440, 40), 360, "", "search"); T(108, 227, "officina meccanica piacenza", 17, 420, "", "search");
      S(ellipse(560, 220, 12, 12) + line(569, 229, 582, 242, 1), 220, "", "search");
      var names = ["Officina Rossi · Piacenza", "Autofficina Bianchi", "Garage Verdi", "Centro revisioni Neri"];
      names.forEach(function (nm, i) {
        var y0 = 280 + i * 102, g = i ? "res" : "first";
        T(90, y0, ["officinarossi.it", "bianchiauto.it", "garageverdi.it", "revisionineri.it"][i], 12, 160, "sk-t-s", g);
        T(90, y0 + 26, nm, 20, 300, i ? "" : "sk-t-big", g);
        if (!i) S(star(355, y0 + 19, 7) + star(373, y0 + 19, 7) + star(391, y0 + 19, 7) + star(409, y0 + 19, 7) + star(427, y0 + 19, 7), 420, "", g);
        S(squiggle(90, y0 + 48, 280) + squiggle(90, y0 + 66, 200), 300, "sk-soft", g);
      });
      N(0);
      S(rect(450, 280, 180, 160), 360, "", "map"); S(line(450, 330, 630, 380, 1) + line(500, 280, 560, 440, 1) + line(450, 410, 630, 300, 1), 320, "sk-soft", "map");
      S(ellipse(540, 360, 62, 48), 360, "sk-soft", "map"); S(ellipse(540, 345, 10, 10) + line(540, 355, 540, 375, 1), 220, "", "map");
      T(462, 432, "LA TUA ZONA", 12, 160, "sk-t-s", "map");
      N(2);
      S(rect(680, 140, 290, 290), 560, "", "ai"); T(700, 176, "ChatGPT", 20, 240, "", "ai");
      S(rect(780, 192, 170, 38), 260, "sk-soft", "ai"); S(squiggle(792, 212, 140), 200, "sk-soft", "ai");
      S(lines(700, 262, 250, 3, 22), 520, "sk-soft", "ai");
      T(700, 350, "FONTI", 12, 140, "sk-t-s", "ai"); S(rect(700, 362, 180, 36), 260, "", "ai"); T(714, 386, "officinarossi.it", 15, 240, "", "ai");
      N(1);
      S(rect(680, 452, 290, 250), 520, "", "inv"); T(700, 484, "CHI TI HA VISITATO", 14, 260, "sk-t-s", "inv");
      [["Meccanica Po srl", 520], ["Ferri & C.", 570], ["Logistica Nord", 620]].forEach(function (r, i) {
        S(rect(700, r[1] - 10, 26, 26), 160, "", "inv"); T(740, r[1] + 9, r[0], 17, 220, "", "inv");
        if (i === 1) { S(rect(860, r[1] - 12, 96, 30), 200, "sk-ink", "inv"); T(868, r[1] + 8, "RICHIAMA", 13, 160, "sk-t-cta", "inv"); }
      });
      N(3);
      S(ellipse(250, 300, 200, 44, 1.25), 700, "sk-ink sk-ring", "first");
      return [
        note("TL", "Google", "In cima ai risultati quando cercano quello che fai.", "Vedi i pacchetti", "#pacchetti", [200, 290], "first", -20),
        note("TR", "ChatGPT e Gemini", "Citato quando qualcuno chiede un consiglio all'AI.", "Come lavoriamo", "#steps-title", [790, 365], "ai"),
        note("BL", "Campagne", "Annunci solo nella tua zona, con il budget sotto controllo.", "I risultati", "#proof-title", [480, 420], "map", 60),
        note("BR", "Invenio", "Sai quali aziende visitano il sito, anche se non ti scrivono.", "Vedi Invenio", "#pacchetti", [850, 580], "inv")
      ];
    },

    // Foto e video: lo storyboard della giornata di riprese
    video: function () {
      T(330, 104, "STORYBOARD", 38, 520, "sk-t-big", "title"); T(332, 134, "riprese in azienda", 18, 300, "", "title");
      N(0);
      var cap = ["1 · ESTERNO", "2 · REPARTO", "3 · MANI AL LAVORO", "4 · PRODOTTO", "5 · INTERVISTA", "6 · LOGO"];
      [[70, 170], [290, 170], [510, 170], [70, 380], [290, 380], [510, 380]].forEach(function (p, i) {
        var x = p[0], y = p[1], g = i === 3 ? "prod" : i === 1 ? "rep" : "frames";
        S(rect(x, y, 196, 110), 360, "", g);
        var d;
        if (i === 0) d = rect(x + 50, y + 46, 96, 50) + line(x + 44, y + 48, x + 98, y + 18, 1) + line(x + 98, y + 18, x + 152, y + 48, 1) + ellipse(x + 168, y + 24, 10, 10);
        else if (i === 1) d = rect(x + 30, y + 30, 90, 60) + ellipse(x + 75, y + 60, 18, 18) + ellipse(x + 75, y + 60, 6, 6) + line(x + 130, y + 90, x + 170, y + 40, 1) + line(x + 170, y + 40, x + 175, y + 90, 1);
        else if (i === 2) d = ellipse(x + 80, y + 70, 34, 18) + ellipse(x + 124, y + 62, 30, 16) + line(x + 60, y + 30, x + 140, y + 46, 1);
        else if (i === 3) d = rect(x + 66, y + 44, 70, 52) + line(x + 66, y + 44, x + 86, y + 26, 1) + line(x + 86, y + 26, x + 156, y + 26, 1) + line(x + 156, y + 26, x + 136, y + 44, 1) + line(x + 156, y + 26, x + 156, y + 78, 1) + line(x + 156, y + 78, x + 136, y + 96, 1);
        else if (i === 4) d = ellipse(x + 98, y + 42, 16, 18) + line(x + 60, y + 104, x + 70, y + 72, 1) + line(x + 70, y + 72, x + 126, y + 72, 1) + line(x + 126, y + 72, x + 136, y + 104, 1) + line(x + 150, y + 50, x + 150, y + 96, 1) + ellipse(x + 150, y + 46, 6, 8);
        else d = ellipse(x + 98, y + 55, 34, 34);
        S(d, 520, "sk-soft", g);
        if (i === 5) T(x + 76, y + 61, "LOGO", 15, 160, "", g);
        T(x, y + 136, cap[i], 15, 220, "", g);
      });
      N(3);
      S(rect(760, 170, 118, 210), 420, "", "reel"); S(line(803, 252, 803, 298, 1) + line(803, 252, 840, 275, 1) + line(803, 298, 840, 275, 1), 260, "sk-soft", "reel"); T(760, 404, "REEL 9:16", 15, 200, "", "reel");
      S(xbox(760, 432, 118, 118), 380, "sk-soft", "reel"); T(760, 576, "POST 1:1", 15, 200, "", "reel");
      N(1);
      [["6 clip", 560], ["30 foto", 598], ["1 giornata", 636]].forEach(function (r) { S(rect(340, r[1] - 18, 22, 22), 160, "", "list"); S(check(344, r[1] - 6, 18), 160, "sk-ink", "list"); T(378, r[1] + 1, r[0], 22, 220, "", "list"); });
      N(2);
      S(ellipse(420, 594, 120, 70, 1.2), 700, "sk-ink sk-ring", "list");
      return [
        note("TL", "Storyboard", "La giornata è pianificata prima, scena per scena.", "Come lavoriamo", "#steps-title", [430, 100], "title", 30),
        note("TR", "Social", "Clip verticali pronte per Reel e TikTok.", "Il servizio Social", "/social/", [820, 220], "reel"),
        note("BL", "Sito", "Foto vere dei tuoi reparti, pronte per il sito.", "Siti web", "/siti-web/", [160, 486], "prod", 30),
        note("BR", "Una giornata", "Sei clip e trenta foto: mesi di contenuti da un giorno solo.", "Vedi i pacchetti", "#pacchetti", [480, 612], "list", 30)
      ];
    },

    // Agenti AI: il percorso di un'email, dalla posta alla risposta approvata
    ai: function () {
      S(rect(60, 190, 230, 300), 520, "", "inbox"); T(80, 224, "POSTA IN ARRIVO", 16, 300, "", "inbox");
      [250, 305, 360, 415].forEach(function (y) { S(envelope(80, y, 58, 38), 260, "sk-soft", "inbox"); S(squiggle(152, y + 20, 110), 200, "sk-soft", "inbox"); });
      S(ellipse(118, 566, 30, 30) + line(118, 566, 118, 546, 1) + line(118, 566, 136, 574, 1), 360, "", "night"); T(162, 576, "ore 23:40", 22, 260, "", "night");
      S(pArrow(300, 340, 380, 340), 300, "", "flow");
      S(rect(390, 250, 200, 180), 520, "", "agent"); S(rect(450, 282, 80, 62), 300, "", "agent");
      S(ellipse(472, 310, 7, 7) + ellipse(508, 310, 7, 7) + line(474, 330, 506, 330, 1) + line(490, 282, 490, 262, 1) + ellipse(490, 256, 6, 6), 320, "sk-soft", "agent");
      T(432, 392, "AGENTE AI", 22, 260, "sk-t-big", "agent");
      N(0);
      S(pArrow(600, 300, 680, 230), 260, "", "flow"); S(pArrow(600, 400, 680, 470), 260, "", "flow");
      S(rect(690, 160, 260, 200), 520, "", "draft"); T(708, 192, "BOZZA DI RISPOSTA", 15, 260, "sk-t-s", "draft"); S(lines(708, 222, 220, 3, 22), 420, "sk-soft", "draft");
      hatchBtn(708, 292, 140, 44, "✓ INVIA", "draft", 17);
      N(1);
      T(690, 466, "SMISTATE", 13, 160, "sk-t-s", "tags");
      S(rect(690, 480, 140, 38), 220, "", "tags"); T(704, 506, "ASSISTENZA", 15, 200, "", "tags");
      S(rect(842, 480, 120, 38), 220, "", "tags"); T(856, 506, "PREVENTIVI", 15, 200, "", "tags");
      S(rect(690, 532, 90, 38), 220, "", "spam"); T(706, 558, "SPAM", 15, 160, "", "spam"); S(line(696, 551, 774, 551, 1), 200, "sk-ink", "spam");
      N(3); N(2);
      S(ellipse(778, 314, 105, 40, 1.25), 700, "sk-ink sk-ring", "draft");
      return [
        note("TL", "Email", "Legge ogni email e la smista al posto giusto.", "Vedi i pacchetti", "#pacchetti", [470, 252], "agent", -40),
        note("TR", "Risposte", "Prepara la bozza: tu la leggi e la mandi con un clic.", "Come lavoriamo", "#steps-title", [778, 290], "draft"),
        note("BL", "Anche di sera", "Risponde quando l'ufficio è chiuso.", "Vedi i pacchetti", "#pacchetti", [130, 600], "night", 30),
        note("BR", "Spam", "Pubblicità e spam? Non ti arrivano neanche.", "Prova con le tue email", "#preventivo", [735, 572], "spam", 40)
      ];
    },

    // E-commerce: la scheda prodotto, il pagamento dal telefono e il pacco pronto
    shop: function () {
      browser(50, 140, 720, 560, "iltuonegozio.it");
      T(80, 220, "NEGOZIO", 20, 220, "", "nav"); T(330, 218, "DONNA   UOMO   SALDI", 14, 260, "sk-t-s", "nav");
      S(line(690, 200, 700, 200, 1) + line(700, 200, 708, 226, 1) + line(708, 226, 736, 226, 1) + line(736, 226, 742, 208, 1) + line(742, 208, 703, 208, 1) + ellipse(712, 234, 4, 4) + ellipse(732, 234, 4, 4), 300, "", "cart");
      S(ellipse(746, 196, 10, 10), 160, "sk-ink", "cart"); T(742, 201, "1", 13, 100, "", "cart");
      S(line(50, 250, 770, 250), 260, "sk-soft", "nav");
      S(xbox(80, 270, 280, 250), 620, "", "prod"); [80, 177, 274].forEach(function (x) { S(xbox(x, 534, 86, 62), 240, "sk-soft", "thumbs"); });
      T(390, 306, "GIACCA IN LANA", 28, 380, "sk-t-big", "prod"); T(390, 346, "€ 129,00", 24, 240, "", "prod");
      S(squiggle(390, 376, 300) + squiggle(390, 396, 240), 320, "sk-soft", "prod");
      T(390, 432, "TAGLIA", 12, 120, "sk-t-s", "prod");
      ["S", "M", "L"].forEach(function (s, i) { S(rect(390 + i * 58, 444, 46, 38), 160, i === 1 ? "sk-ink" : "", "prod"); T(407 + i * 58, 470, s, 17, 100, "", "prod"); });
      N(0);
      hatchBtn(390, 506, 300, 50, "AGGIUNGI AL CARRELLO", "btn");
      S(rect(800, 250, 150, 300), 560, "sk-phone", "pay"); S(line(850, 266, 900, 266, 1), 140, "", "pay");
      T(815, 304, "PAGAMENTO", 14, 200, "", "pay"); S(rect(815, 318, 120, 72), 300, "", "pay"); S(line(815, 340, 935, 340, 1) + squiggle(825, 368, 70), 240, "sk-soft", "pay");
      S(rect(815, 402, 56, 26) + rect(879, 402, 56, 26), 220, "sk-soft", "pay"); hatchBtn(815, 444, 120, 34, "PAGA", "pay", 14); S(ellipse(875, 520, 14, 14), 160, "", "pay");
      N(1);
      S(rect(450, 600, 100, 70) + line(450, 600, 470, 582, 1) + line(470, 582, 570, 582, 1) + line(570, 582, 550, 600, 1) + line(570, 582, 570, 652, 1) + line(570, 652, 550, 670, 1), 520, "", "box");
      S(rect(466, 618, 58, 30), 200, "sk-ink", "box"); T(474, 639, "1042", 15, 160, "", "box");
      N(2); N(3);
      S(ellipse(540, 531, 175, 44, 1.25), 700, "sk-ink sk-ring", "btn");
      return [
        note("TL", "Scheda prodotto", "Foto, taglie e prezzo chiari: si compra senza dubbi.", "Vedi i pacchetti", "#pacchetti", [470, 290], "prod", -30),
        note("TR", "Pagamenti", "Carta, PayPal e Apple Pay, sicuri anche dal telefono.", "Come lavoriamo", "#steps-title", [870, 340], "pay"),
        note("BL", "Catalogo", "Carichiamo noi i prodotti, partendo dai tuoi listini.", "Come lavoriamo", "#steps-title", [210, 590], "thumbs", 30),
        note("BR", "Spedizioni", "Ordine pagato: l'etichetta del corriere è già pronta.", "Vedi i pacchetti", "#pacchetti", [520, 660], "box", 30)
      ];
    },

    // Social: il calendario del mese e il post da approvare sul telefono
    social: function () {
      T(330, 104, "DICEMBRE", 40, 420, "sk-t-big", "title"); T(332, 134, "il piano dei post del mese", 18, 320, "", "title");
      N(0);
      var x0 = 60, y0 = 170, cw = 90, rh = 90;
      S(rect(x0, y0, cw * 7, 30 + rh * 5), 700, "", "cal");
      var d = ""; for (var c = 1; c < 7; c++) d += line(x0 + c * cw, y0, x0 + c * cw, y0 + 30 + rh * 5, 1); for (var r = 0; r < 5; r++) d += line(x0, y0 + 30 + r * rh, x0 + cw * 7, y0 + 30 + r * rh, 1);
      S(d, 900, "sk-soft", "cal");
      T(x0 + 12, y0 + 22, "L        M        M        G        V        S        D", 15, 320, "sk-t-s", "cal");
      [[1, 0, "POST"], [3, 1, "REEL"], [5, 1, "POST"], [0, 2, "REEL"], [2, 3, "POST"], [4, 3, "REEL"], [6, 2, "POST"]].forEach(function (p, i) {
        var x = x0 + p[0] * cw + 10, y = y0 + 30 + p[1] * rh + 10, g = i === 4 ? "pub" : "cal";
        S(xbox(x, y, 70, 46), 240, "sk-soft", g); T(x, y + 66, p[2], 12, 120, "sk-t-s", g);
        if (i < 4) S(check(x + 48, y + 62, 16), 140, "sk-ink", g);
      });
      N(2);
      S(rect(740, 170, 210, 440), 620, "sk-phone", "phone"); S(line(815, 186, 875, 186, 1), 140, "", "phone");
      S(ellipse(770, 222, 14, 14), 160, "", "phone"); S(squiggle(792, 222, 90), 160, "sk-soft", "phone");
      S(xbox(756, 248, 178, 178), 520, "", "img");
      S(line(764, 450, 772, 442, 1) + line(772, 442, 780, 450, 1) + line(780, 450, 788, 442, 1) + line(788, 442, 796, 450, 1) + line(764, 450, 780, 466, 1) + line(780, 466, 796, 450, 1), 220, "", "phone");
      S(squiggle(756, 490, 170) + squiggle(756, 510, 120), 260, "sk-soft", "phone");
      N(1);
      hatchBtn(756, 536, 178, 46, "APPROVA  ✓", "ok", 16);
      N(3);
      S(ellipse(845, 559, 120, 42, 1.25), 700, "sk-ink sk-ring", "ok");
      return [
        note("TL", "Piano", "Un mese di post, pensato e pianificato in anticipo.", "Vedi i pacchetti", "#pacchetti", [420, 120], "title", 20),
        note("TR", "Contenuti", "Foto e video veri del tuo lavoro, non immagini di repertorio.", "Foto e video", "/foto-video/", [845, 300], "img"),
        note("BL", "Pubblicazione", "Pubblichiamo noi, nei giorni e negli orari giusti.", "Come lavoriamo", "#steps-title", [285, 520], "pub", 40),
        note("BR", "Approvazione", "Approvi in cinque minuti, anche dal telefono.", "Prova con un mese", "#preventivo", [845, 585], "ok", 30)
      ];
    },

    // App su misura: da fogli, email e WhatsApp a un solo strumento
    app: function () {
      T(330, 100, "OGGI", 34, 260, "sk-t-big", "mess");
      S(rect(60, 190, 150, 100), 300, "", "mess"); S(line(60, 223, 210, 223, 1) + line(60, 256, 210, 256, 1) + line(110, 190, 110, 290, 1) + line(160, 190, 160, 290, 1), 300, "sk-soft", "mess");
      T(70, 316, "foglio_finale_v3.xls", 14, 220, "sk-t-s", "mess");
      S(ellipse(300, 230, 58, 38) + line(262, 256, 248, 282, 1) + line(248, 282, 280, 264, 1), 360, "", "mess"); S(squiggle(268, 230, 64), 160, "sk-soft", "mess");
      S(envelope(240, 330, 90, 58), 300, "", "mess"); S(rect(70, 360, 120, 90), 260, "", "mess"); S(lines(82, 384, 90, 3, 20), 300, "sk-soft", "mess");
      T(214, 448, "?", 34, 120, "", "mess");
      S(pArrow(200, 240, 238, 236) + pArrow(290, 278, 268, 324) + pArrow(236, 380, 196, 400), 480, "sk-soft", "mess");
      N(0);
      T(374, 320, "ANALISI", 16, 200, "", "arrow"); S(pArrow(370, 340, 470, 340), 320, "", "arrow");
      S(rect(490, 150, 470, 450), 700, "", "app"); S(line(490, 192, 960, 192), 260, "", "app"); T(508, 180, "LA TUA APP", 15, 200, "", "app");
      S(line(590, 192, 590, 600), 260, "sk-soft", "app"); S(lines(504, 222, 70, 4, 34), 380, "sk-soft", "app");
      [222, 262, 302, 342].forEach(function (y, i) { S(rect(606, y - 12, 18, 18), 120, "", "app"); if (i < 2) S(check(608, y - 2, 14), 120, "sk-ink", "app"); S(squiggle(636, y - 2, 180), 160, "sk-soft", "app"); S(rect(860, y - 14, 80, 24), 140, "", "app"); });
      N(1);
      S(line(610, 580, 940, 580) + line(610, 580, 610, 400), 300, "", "chart");
      S([80, 130, 110, 160, 140].map(function (h, i) { return rect(630 + i * 60, 580 - h, 38, h); }).join(""), 620, "sk-soft", "chart");
      N(3);
      T(66, 492, "PRIMA L'ANALISI", 18, 260, "", "list");
      ["come lavorate oggi", "cosa vi fa perdere tempo", "cosa serve davvero"].forEach(function (t, i) { var y = 522 + i * 28; S(rect(66, y - 16, 20, 20), 120, "", "list"); S(check(69, y - 5, 16), 120, "sk-ink", "list"); T(98, y, t, 18, 200, "", "list"); });
      N(2);
      S(ellipse(775, 500, 190, 110, 1.15), 800, "sk-ink sk-ring", "chart");
      return [
        note("TL", "Oggi", "Partiamo da come lavorate: fogli, email, WhatsApp.", "Ti riconosci?", "#pain-title", [180, 200], "mess", 30),
        note("TR", "Su misura", "Un solo strumento, costruito sui vostri processi.", "Cosa costruiamo", "#proof-title", [700, 250], "app"),
        note("BL", "Analisi", "Prima capiamo cosa serve, poi ti diciamo il prezzo.", "Raccontaci cosa ti serve", "#preventivo", [150, 540], "list", 30),
        note("BR", "Dati", "Numeri sempre aggiornati, anche dal telefono.", "Come lavoriamo", "#packs-title", [770, 470], "chart", 30)
      ];
    }
  };

  var hs = shot.querySelector(".hw, .hf, .hs");
  var kind = !hs ? "web" : hs.id === "hw" ? "web" : hs.id === "hf" ? "find" : ((hs.className.match(/hs-(video|ai|shop|social|app)/) || [])[1] || "web");
  var NOTES = SCENES[kind]();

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
