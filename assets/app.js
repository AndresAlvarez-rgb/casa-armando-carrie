(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  var rec = document.getElementById("rec");

  /* -------- Word cycle -------- */
  var words = Array.prototype.slice.call(document.querySelectorAll(".word"));
  var wordI = 0;
  function cycleWords() {
    if (!words.length) return;
    var prev = words[wordI];
    wordI = (wordI + 1) % words.length;
    var next = words[wordI];
    prev.classList.remove("is-on");
    prev.classList.add("is-out");
    next.classList.remove("is-out");
    // restart incoming from the right
    next.style.transition = "none";
    next.style.transform = "translateX(18%)";
    next.style.opacity = "0";
    next.offsetWidth;
    next.style.transition = "";
    next.classList.add("is-on");
    setTimeout(function () { prev.classList.remove("is-out"); }, 900);
  }
  if (!reduced && words.length) setInterval(cycleWords, 3400);

  /* -------- Mobile menu -------- */
  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("is-open");
    document.body.classList.remove("is-menu-open");
    if (burger) {
      burger.setAttribute("aria-expanded", "false");
      burger.textContent = "Menú";
    }
  }
  function openMenu() {
    nav.classList.add("is-open");
    document.body.classList.add("is-menu-open");
    if (burger) {
      burger.setAttribute("aria-expanded", "true");
      burger.textContent = "Cerrar";
    }
  }
  if (burger) {
    burger.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) closeMenu();
      else openMenu();
    });
  }
  if (menu) {
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }
  var contactLink = document.querySelector(".nav .contact");
  if (contactLink) contactLink.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

  /* -------- Spaces index strip -------- */
  var indexTrack = document.getElementById("index-track");
  var indexItems = indexTrack ? Array.prototype.slice.call(indexTrack.querySelectorAll(".index-item")) : [];
  var indexCurrent = "fachada";

  function setIndex(key, opts) {
    if (!indexItems.length) return;
    opts = opts || {};
    indexCurrent = key;
    var active = null;
    indexItems.forEach(function (it) {
      var on = it.getAttribute("data-key") === key;
      it.classList.toggle("is-on", on);
      if (!on) it.classList.remove("is-armed");
      if (on) {
        it.setAttribute("aria-current", "true");
        active = it;
      } else {
        it.removeAttribute("aria-current");
      }
    });
    if (opts.scroll && active && window.innerWidth < 1100) {
      try {
        active.scrollIntoView({ inline: "center", block: "nearest", behavior: reduced ? "auto" : "smooth" });
      } catch (err) {}
    }
  }

  function isIndexCarousel() {
    return window.innerWidth < 1100 && (window.innerWidth < 768 || window.innerHeight < window.innerWidth);
  }

  if (indexTrack) {
    indexItems.forEach(function (it) {
      it.addEventListener("mouseenter", function () {
        if (window.innerWidth >= 1100) setIndex(it.getAttribute("data-key"));
      });
      it.addEventListener("focus", function () {
        setIndex(it.getAttribute("data-key"), { scroll: isIndexCarousel() });
      });
      /* One tap / click always goes to the space (see hash-link handler). */
    });
    if ("IntersectionObserver" in window) {
      var indexIo = new IntersectionObserver(function (entries) {
        if (!isIndexCarousel()) return;
        var visible = entries.filter(function (e) { return e.isIntersecting; });
        if (!visible.length) return;
        visible.sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
        setIndex(visible[0].target.getAttribute("data-key"));
      }, { root: indexTrack, threshold: [0.55, 0.75] });
      indexItems.forEach(function (it) { indexIo.observe(it); });
    }
    indexTrack.addEventListener("keydown", function (e) {
      var keys = indexItems.map(function (it) { return it.getAttribute("data-key"); });
      var i = keys.indexOf(indexCurrent);
      if (e.key === "ArrowRight" && i < keys.length - 1) {
        e.preventDefault();
        indexItems[i + 1].focus();
      } else if (e.key === "ArrowLeft" && i > 0) {
        e.preventDefault();
        indexItems[i - 1].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        indexItems[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        indexItems[indexItems.length - 1].focus();
      }
    });
    setIndex("fachada");
  }

  /* -------- Collage data -------- */
  var CARDS = [
    { src: "31", group: "cubiertas", label: "Cubierta", w: 220, h: 148, x: 7, y: 16, r: -5, from: "left" },
    { src: "42", group: "cubiertas", label: "Cubierta", w: 160, h: 210, x: 18, y: 58, r: 4, from: "left" },
    { src: "56", group: "pergolas", label: "Pérgola", w: 200, h: 150, x: 6, y: 78, r: -3, from: "bottom" },
    { src: "53", group: "muros", label: "Muro", w: 190, h: 240, x: 32, y: 12, r: 3, from: "top" },
    { src: "52", group: "muros", label: "Muro", w: 170, h: 128, x: 28, y: 72, r: -4, from: "bottom" },
    { src: "55", group: "muros", label: "Muro", w: 130, h: 160, x: 44, y: 70, r: 5, from: "bottom" },
    { src: "15", group: "pisos", label: "Piso", w: 150, h: 200, x: 58, y: 8, r: -3, from: "top" },
    { src: "03", group: "pisos", label: "Piso", w: 140, h: 140, x: 74, y: 18, r: 4, from: "right" },
    { src: "07", group: "pisos", label: "Piso", w: 210, h: 150, x: 78, y: 68, r: -5, from: "right" },
    { src: "50", group: "pergolas", label: "Pérgola", w: 240, h: 170, x: 62, y: 58, r: 3, from: "right" },
    { src: "54", group: "pergolas", label: "Pérgola", w: 160, h: 120, x: 86, y: 42, r: -4, from: "right" },
    { src: "58", group: "cubiertas", label: "Cubierta", w: 150, h: 190, x: 88, y: 72, r: 5, from: "bottom" },
    { src: "13", group: "muros", label: "Interior", w: 180, h: 130, x: 40, y: 82, r: -2, from: "bottom" },
    { src: "45", group: "pisos", label: "Piso", w: 130, h: 170, x: 14, y: 36, r: 6, from: "left" }
  ];

  var collage = document.getElementById("collage");
  var stage = document.getElementById("collage-stage");

  function fromOffset(from, w, h) {
    if (from === "left") return { x: -w - 80, y: 0 };
    if (from === "right") return { x: 80, y: 0, right: true };
    if (from === "top") return { x: 0, y: -h - 80 };
    return { x: 0, y: 80 };
  }

  if (collage) {
    CARDS.forEach(function (c, i) {
      var el = document.createElement("figure");
      el.className = "collage-card";
      el.setAttribute("data-group", c.group);
      el.style.width = c.w + "px";
      el.style.height = c.h + "px";
      el.style.left = c.x + "%";
      el.style.top = c.y + "%";
      el.style.marginLeft = -c.w / 2 + "px";
      el.style.zIndex = String(1 + (i % 5));
      var img = document.createElement("img");
      img.src = "assets/images/" + c.src + ".jpg";
      img.alt = c.label;
      var tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = c.label;
      el.appendChild(img);
      el.appendChild(tag);
      collage.appendChild(el);
      c.el = el;
    });
  }

  document.getElementById("filters") && document.getElementById("filters").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-filter]");
    if (!btn) return;
    var f = btn.getAttribute("data-filter");
    document.querySelectorAll("#filters button").forEach(function (b) {
      b.classList.toggle("is-on", b === btn);
    });
    CARDS.forEach(function (c) {
      if (!c.el) return;
      var on = f === "all" || c.group === f;
      c.el.classList.toggle("is-dim", !on);
    });
  });


  var acFilt = document.getElementById("acabados-filters");
  if (acFilt) {
    acFilt.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var f = btn.getAttribute("data-filter");
      acFilt.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
      });
      document.querySelectorAll(".acabados-group").forEach(function (g) {
        var on = f === "all" || g.getAttribute("data-group") === f;
        g.classList.toggle("is-hidden", !on);
      });
    });
  }


  /* -------- v7 material boards -------- */
  var SAMPLE = "assets/images/samples/";

  function texPath(name, ext) {
    return SAMPLE + name + (ext || ".png");
  }

  var BOARDS = {
    fachada: {
      samples: [
        { tex: "teja-negra", name: "Teja metálica acústica negra", use: "Cubierta",
          from: { x: 18, y: 6, w: 48, h: 16 },
          to:   { x: 37.8, y: 36, w: 13.8, h: 33.5, r: 0 },
          toM:  { x: 24, y: 40.6, w: 29.5, h: 20.6, r: 0 } },
        { tex: "ladrillo-crudo", name: "Ladrillo crudo", use: "Muros",
          from: { x: 6, y: 34, w: 32, h: 34 },
          to:   { x: 34.5, y: 13.5, w: 15.9, h: 43, r: 0 },
          toM:  { x: 17, y: 26.8, w: 34, h: 26.5, r: 0 } },
        { tex: "madera-grafito", name: "Madera grafito / ceniza", use: "Frontones",
          from: { x: 20, y: 10, w: 24, h: 22 },
          to:   { x: 51.9, y: 17, w: 12.2, h: 44, r: 0 },
          toM:  { x: 54, y: 28.9, w: 26, h: 27.1, r: 0 } },
        { tex: "perfileria-negra", name: "Ventanería con perfilería negra", use: "Carpintería",
          from: { x: 10, y: 28, w: 24, h: 22 },
          to:   { x: 43.2, y: 52.5, w: 11.5, h: 23.5, r: 0 },
          toM:  { x: 35.5, y: 50.8, w: 24.5, h: 14.5, r: 0 } },
        { tex: "concreto", name: "Concreto", use: "Paños y terraza",
          from: { x: 70, y: 52, w: 22, h: 12 },
          to:   { x: 51.9, y: 46, w: 14.3, h: 31, r: 0 },
          toM:  { x: 54, y: 46.8, w: 30.5, h: 19.1, r: 0 } }
      ]
    },
    sala: {
      samples: [
        { tex: "morandi", name: "Ceranatto Morandi", use: "Pisos y muros",
          from: { x: 8, y: 22, w: 16, h: 28 },
          to:   { x: 32, y: 12, w: 22, h: 32, r: -2 },
          toM:  { x: 16, y: 14, w: 40, h: 26, r: -2 } },
        { tex: "roble", name: "Roble", use: "Vigas y carpintería",
          from: { x: 22, y: 2, w: 40, h: 18 },
          to:   { x: 52, y: 10, w: 16, h: 42, r: 2 },
          toM:  { x: 52, y: 14, w: 28, h: 36, r: 2 } },
        { tex: "lino", name: "Lino", use: "Tapicería",
          from: { x: 42, y: 52, w: 28, h: 18 },
          to:   { x: 58, y: 20, w: 18, h: 28, r: -2 },
          toM:  { x: 18, y: 46, w: 36, h: 22, r: -2 } },
        { tex: "tabaco", name: "Origen Tabaco", use: "Contrahuellas",
          to:   { x: 33, y: 52, w: 16, h: 22, r: 2 },
          toM:  { x: 18, y: 62, w: 32, h: 18, r: 2 } },
        { tex: "encalado", name: "Encalado", use: "Muros",
          from: { x: 78, y: 20, w: 10, h: 22 },
          to:   { x: 40, y: 58, w: 16, h: 16, r: -2 },
          toM:  { x: 52, y: 62, w: 28, h: 16, r: -2 } }
      ]
    },
    cocina: {
      samples: [
        { tex: "roble", name: "Roble", use: "Isla y carpintería",
          from: { x: 28, y: 52, w: 40, h: 26 },
          to:   { x: 32, y: 10, w: 20, h: 36, r: -2 },
          toM:  { x: 16, y: 14, w: 36, h: 28, r: -2 } },
        { tex: "marfil", name: "Encimera clara", use: "Isla",
          from: { x: 24, y: 46, w: 42, h: 8 },
          to:   { x: 50, y: 12, w: 20, h: 22, r: 2 },
          toM:  { x: 50, y: 16, w: 34, h: 20, r: 2 } },
        { tex: "metal-oscuro", name: "Metal", use: "Luminarias y grifería",
          from: { x: 28, y: 6, w: 10, h: 16 },
          to:   { x: 46, y: 32, w: 16, h: 18, r: -2 },
          toM:  { x: 48, y: 40, w: 28, h: 16, r: -2 } },
        { tex: "cemento-mud", name: "Cemento Mud", use: "Revestimiento o piso",
          to:   { x: 58, y: 40, w: 16, h: 18, r: 1 },
          toM:  { x: 18, y: 52, w: 30, h: 16, r: 1 } },
        { tex: "tabaco", name: "Origen Tabaco", use: "Ladrillo",
          from: { x: 0, y: 8, w: 12, h: 18 },
          to:   { x: 32, y: 58, w: 16, h: 18, r: 2 },
          toM:  { x: 18, y: 68, w: 32, h: 16, r: 2 } }
      ]
    },
    habitaciones: {
      samples: [
        { tex: "ladrillo-alcoba", name: "Ladrillo en bruto", use: "Muro de la alcoba",
          from: { x: 52, y: 12, w: 36, h: 32 },
          to:   { x: 48, y: 12, w: 24, h: 36, r: -1 },
          toM:  { x: 28, y: 16, w: 44, h: 28, r: -1 } },
        { tex: "spc-nevada", name: "SPC, lectura madera", use: "Pisos",
          from: { x: 6, y: 80, w: 22, h: 16 },
          to:   { x: 30, y: 12, w: 14, h: 42, r: 2 },
          toM:  { x: 16, y: 16, w: 22, h: 36, r: 2 } },
        { tex: "lino-sage", name: "Lino bosque", use: "Ropa de cama",
          from: { x: 50, y: 52, w: 26, h: 16 },
          to:   { x: 46, y: 22, w: 18, h: 22, r: -2 },
          toM:  { x: 20, y: 48, w: 36, h: 20, r: -2 } },
        { tex: "lino", name: "Lino", use: "Tapicería",
          from: { x: 8, y: 52, w: 16, h: 22 },
          to:   { x: 52, y: 48, w: 16, h: 20, r: 1 },
          toM:  { x: 48, y: 52, w: 32, h: 16, r: 1 } },
        { tex: "encalado", name: "Encalado", use: "Muros claros",
          from: { x: 8, y: 8, w: 16, h: 22 },
          to:   { x: 36, y: 44, w: 16, h: 16, r: -2 },
          toM:  { x: 20, y: 68, w: 28, h: 14, r: -2 } }
      ]
    },
    "bano-social": {
      samples: [
        { tex: "encalado", name: "Encalado", use: "Muros",
          from: { x: 70, y: 8, w: 24, h: 28 },
          to:   { x: 32, y: 12, w: 22, h: 30, r: -2 },
          toM:  { x: 16, y: 14, w: 40, h: 24, r: -2 } },
        { tex: "roble", name: "Roble", use: "Mueble",
          from: { x: 10, y: 52, w: 50, h: 12 },
          to:   { x: 54, y: 10, w: 16, h: 36, r: 2 },
          toM:  { x: 52, y: 14, w: 28, h: 30, r: 2 } },
        { tex: "marfil", name: "Nova Trigo", use: "Pisos y muros",
          from: { x: 20, y: 78, w: 50, h: 18 },
          to:   { x: 50, y: 28, w: 18, h: 22, r: -1 },
          toM:  { x: 18, y: 44, w: 36, h: 18, r: -1 } },
        { tex: "metro-beige", name: "Brick Metro Beige", use: "Nicho de ducha",
          to:   { x: 54, y: 48, w: 18, h: 22, r: 1 },
          toM:  { x: 48, y: 50, w: 34, h: 18, r: 1 } },
        { tex: "piedra-chip", name: "Piedra mineral", use: "Lavamanos",
          from: { x: 28, y: 48, w: 18, h: 10 },
          to:   { x: 36, y: 58, w: 16, h: 18, r: -3 },
          toM:  { x: 18, y: 66, w: 28, h: 16, r: -2 } }
      ]
    },
    "bano-principal": {
      samples: [
        { tex: "encalado", name: "Encalado", use: "Muros y ducha",
          from: { x: 40, y: 8, w: 30, h: 28 },
          to:   { x: 32, y: 10, w: 22, h: 30, r: -2 },
          toM:  { x: 16, y: 14, w: 40, h: 24, r: -2 } },
        { tex: "roble", name: "Roble", use: "Mueble",
          from: { x: 2, y: 52, w: 32, h: 28 },
          to:   { x: 42, y: 22, w: 16, h: 40, r: 2 },
          toM:  { x: 52, y: 14, w: 28, h: 32, r: 2 } },
        { tex: "morandi", name: "Ceranatto Morandi", use: "Piso y pared",
          from: { x: 50, y: 70, w: 30, h: 16 },
          to:   { x: 54, y: 12, w: 20, h: 22, r: -1 },
          toM:  { x: 18, y: 44, w: 36, h: 18, r: -1 } },
        { tex: "metal-oscuro", name: "Metal perfilado", use: "Detalle",
          to:   { x: 32, y: 52, w: 16, h: 20, r: 1 },
          toM:  { x: 18, y: 62, w: 30, h: 16, r: 1 } },
        { tex: "piedra-chip", name: "Piedra mineral", use: "Encimera",
          from: { x: 8, y: 48, w: 28, h: 8 },
          to:   { x: 46, y: 56, w: 16, h: 18, r: -2 },
          toM:  { x: 50, y: 62, w: 28, h: 16, r: -2 } }
      ]
    }
  };

  function parseObjectPos(img) {
    var raw = window.getComputedStyle(img).objectPosition || "50% 50%";
    var parts = raw.trim().split(/\s+/);
    function unit(v) {
      if (!v) return 0.5;
      if (v === "left" || v === "top") return 0;
      if (v === "right" || v === "bottom") return 1;
      if (v === "center") return 0.5;
      if (v.indexOf("%") !== -1) return parseFloat(v) / 100;
      return 0.5;
    }
    return { x: unit(parts[0]), y: unit(parts[1] || parts[0]) };
  }

  function coverPlacement(img, boxW, boxH) {
    var iw = img.naturalWidth || 1;
    var ih = img.naturalHeight || 1;
    var scale = Math.max(boxW / iw, boxH / ih);
    var dw = iw * scale, dh = ih * scale;
    var pos = parseObjectPos(img);
    return {
      ox: (boxW - dw) * pos.x,
      oy: (boxH - dh) * pos.y,
      dw: dw,
      dh: dh
    };
  }

  function clampRect(r, bw, bh) {
    var x = r.x, y = r.y, w = r.w, h = r.h;
    if (x < 0) { w += x; x = 0; }
    if (y < 0) { h += y; y = 0; }
    if (x + w > bw) w = bw - x;
    if (y + h > bh) h = bh - y;
    if (w < 8 || h < 8) return null;
    return { x: x, y: y, w: w, h: h };
  }

  var boardTimelines = [];

  function clearBoards() {
    boardTimelines.forEach(function (tl) {
      if (!tl) return;
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      if (tl.kill) tl.kill();
    });
    boardTimelines = [];
    document.querySelectorAll(".fly, .fly-label, .board-prop").forEach(function (el) {
      el.parentNode && el.parentNode.removeChild(el);
    });
    document.querySelectorAll(".split-palette, .paleta-stage, .paleta-general").forEach(function (el) {
      el.__lockAnnots = false;
      el.removeAttribute("data-connectors");
    });
    document.querySelectorAll(".board-photo img, .space-media img").forEach(function (img) {
      if (img.closest && img.closest(".hero-static")) return;
      img.style.webkitMaskImage = "";
      img.style.maskImage = "";
    });
  }

  function setupOneBoard(pin, reduced) {
    var key = pin.id;
    var data = BOARDS[key];
    if (!data) return;
    var stage = pin.querySelector(".sticky-full");
    var board = pin.querySelector(".board");
    var frame = pin.querySelector(".board-frame");
    var paper = pin.querySelector(".board-paper");
    var photo = pin.querySelector(".board-photo");
    var kicker = pin.querySelector(".board-kicker");
    var legend = pin.querySelector(".board-legend");
    var media = pin.querySelector(".hero-media, .space-media");
    var img = media ? media.querySelector("img") : null;
    var ui = pin.querySelector(".chapter-ui, .hero-ui, .space-ui");
    var pill = pin.querySelector(".pill");
    if (!stage || !board || !frame || !img) return;

    var stageW = stage.clientWidth;
    var stageH = stage.clientHeight;
    var pl = coverPlacement(img, stageW, stageH);
    var fr = frame.getBoundingClientRect();
    var sr = stage.getBoundingClientRect();
    var frameOff = { x: fr.left - sr.left, y: fr.top - sr.top, w: fr.width, h: fr.height };
    var mobile = window.innerWidth < 860;

    function toStage(to) {
      return {
        x: frameOff.x + (to.x / 100) * frameOff.w,
        y: frameOff.y + (to.y / 100) * frameOff.h,
        w: (to.w / 100) * frameOff.w,
        h: (to.h / 100) * frameOff.h,
        r: to.r || 0
      };
    }

    gsap.set(paper, { opacity: reduced ? 1 : 0 });
    if (photo) gsap.set(photo, { opacity: reduced ? 1 : 0 });
    if (kicker) gsap.set(kicker, { opacity: reduced ? 1 : 0, y: reduced ? 0 : 8 });
    if (legend) gsap.set(legend, { opacity: reduced ? 1 : 0, y: reduced ? 0 : 8 });
    if (reduced) return;

    var flies = [];

    data.samples.forEach(function (s, i) {
      var dest = toStage(mobile && s.toM ? s.toM : s.to);
      var origin = null;
      if (s.from) {
        origin = clampRect({
          x: pl.ox + (s.from.x / 100) * pl.dw,
          y: pl.oy + (s.from.y / 100) * pl.dh,
          w: (s.from.w / 100) * pl.dw,
          h: (s.from.h / 100) * pl.dh
        }, stageW, stageH);
      }
      var start = origin || {
        x: dest.x + dest.w * 0.1,
        y: dest.y + dest.h * 0.1,
        w: dest.w * 0.86,
        h: dest.h * 0.86
      };

      var fly = document.createElement("div");
      fly.className = "fly is-chip";
      fly.style.zIndex = String(6 + i);

      var renderWrap = document.createElement("div");
      renderWrap.className = "fly-render";
      var rimg = document.createElement("img");
      rimg.src = img.currentSrc || img.src;
      rimg.alt = "";
      rimg.style.width = pl.dw + "px";
      rimg.style.height = pl.dh + "px";
      rimg.style.left = (pl.ox - start.x) + "px";
      rimg.style.top = (pl.oy - start.y) + "px";
      renderWrap.appendChild(rimg);

      var texWrap = document.createElement("div");
      texWrap.className = "fly-tex";
      var pic = document.createElement("picture");
      var source = document.createElement("source");
      source.type = "image/webp";
      source.srcset = texPath(s.tex, ".webp");
      var timg = document.createElement("img");
      timg.src = texPath(s.tex, ".png");
      timg.alt = s.name;
      pic.appendChild(source);
      pic.appendChild(timg);
      texWrap.appendChild(pic);

      fly.appendChild(renderWrap);
      fly.appendChild(texWrap);
      stage.appendChild(fly);

      flies.push({ el: fly, start: start, dest: dest, render: renderWrap, tex: texWrap });
    });

    function setFlyBox(el, box, rot) {
      gsap.set(el, {
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        rotation: rot || 0
      });
    }

    flies.forEach(function (f) {
      setFlyBox(f.el, f.start, 0);
      gsap.set(f.el, { opacity: 0 });
      gsap.set(f.tex, { opacity: 0 });
      gsap.set(f.render, { opacity: 1 });
    });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.2,
        onUpdate: function (self) {
          nav.classList.toggle("is-board-light", self.progress > 0.4);
        },
        onLeaveBack: function () { nav.classList.remove("is-board-light"); }
      }
    });

    tl.to(flies.map(function (f) { return f.el; }), {
      opacity: 1,
      duration: 0.08,
      ease: "none"
    }, 0.10);

    flies.forEach(function (f, i) {
      var stagger = i * 0.018;
      tl.to(f.el, {
        left: f.dest.x,
        top: f.dest.y,
        width: f.dest.w,
        height: f.dest.h,
        rotation: f.dest.r,
        duration: 0.48,
        ease: "none"
      }, 0.18 + stagger);
      tl.to(f.tex, { opacity: 1, duration: 0.22, ease: "none" }, 0.28 + stagger);
      tl.to(f.render, { opacity: 0, duration: 0.22, ease: "none" }, 0.28 + stagger);
    });

    tl.to(paper, { opacity: 1, duration: 0.26, ease: "none" }, 0.18);
    var fadeUi = [ui, pill].filter(Boolean);
    if (fadeUi.length) tl.to(fadeUi, { opacity: 0, duration: 0.18, ease: "none" }, 0.14);
    if (media) tl.to(media, { opacity: 0, duration: 0.26, ease: "none" }, 0.20);
    if (photo) tl.to(photo, { opacity: 1, duration: 0.28, ease: "none" }, 0.52);
    tl.to(flies.map(function (f) { return f.el; }), { opacity: 0, duration: 0.20, ease: "none" }, 0.58);
    if (kicker) tl.to(kicker, { opacity: 1, y: 0, duration: 0.12, ease: "none" }, 0.64);
    if (legend) tl.to(legend, { opacity: 1, y: 0, duration: 0.14, ease: "none" }, 0.66);

    boardTimelines.push(tl);
  }


  function isPhoneViewport() {
    return Math.min(window.innerWidth, window.innerHeight) < 520 || window.innerWidth < 768;
  }

  function isPortraitSrc(img) {
    var src = img.currentSrc || img.getAttribute("src") || "";
    return src.indexOf("portrait") !== -1 || ((img.naturalHeight || 0) > (img.naturalWidth || 0) * 1.15);
  }

  function annotPoint(el, portrait) {
    var raw = portrait
      ? (el.getAttribute("data-badge") || el.getAttribute("data-dot-p") || el.getAttribute("data-dot"))
      : (el.getAttribute("data-dot") || "50,50");
    var parts = (raw || "50,50").split(",");
    return { x: parseFloat(parts[0]), y: parseFloat(parts[1]) };
  }

  function layoutLegendMode(palette, stage, img, layer) {
    var short = window.innerHeight < 520;
    palette.classList.toggle("is-legend-sides", short);
    var pin = palette.closest(".paleta-general, .is-split");
    if (pin) pin.classList.toggle("is-legend-sides", short);

    var svg = layer.querySelector(".board-annots-svg");
    if (svg) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.style.display = "none";
    }

    var annots = Array.prototype.slice.call(layer.querySelectorAll(".annot"));
    var mid = Math.ceil(annots.length / 2);
    annots.forEach(function (el, i) {
      var idx = el.querySelector(".annot-idx");
      if (!idx) {
        idx = document.createElement("span");
        idx.className = "annot-idx";
        var strong = el.querySelector("strong");
        if (strong) strong.insertBefore(idx, strong.firstChild);
        else el.insertBefore(idx, el.firstChild);
      }
      idx.textContent = String(i + 1).padStart(2, "0") + " ";
      el.style.left = "";
      el.style.top = "";
      el.style.width = "";
      el.style.right = "";
      el.style.textAlign = "";
      /* In side-legend (phone landscape) the grid is 22% | board | 22%. */
      el.style.gridColumn = short ? ((i < mid) ? "1" : "3") : ((i < mid) ? "1" : "2");
      el.style.gridRow = String((i < mid ? i : i - mid) + 1);
    });

    var host = palette.querySelector(".paleta-board") || palette.querySelector(".split-palette-stage") || stage;
    var blayer = host.querySelector(".board-badges");
    if (!blayer) {
      blayer = document.createElement("div");
      blayer.className = "board-badges";
      host.appendChild(blayer);
    }
    blayer.innerHTML = "";
    var photo = palette.querySelector(".board-photo");
    if (!photo) return;
    var pr = photo.getBoundingClientRect();
    var hr = host.getBoundingClientRect();
    var box = containPlacement(img, pr.width, pr.height);
    annots.forEach(function (el, i) {
      var pt = annotPoint(el, true);
      var x = (pr.left - hr.left) + box.x + (pt.x / 100) * box.w;
      var y = (pr.top - hr.top) + box.y + (pt.y / 100) * box.h;
      var b = document.createElement("span");
      b.className = "board-badge";
      b.textContent = String(i + 1).padStart(2, "0");
      b.style.left = Math.round(x) + "px";
      b.style.top = Math.round(y) + "px";
      blayer.appendChild(b);
    });
  }

  function containPlacement(img, boxW, boxH) {
    var iw = img.naturalWidth || 1800;
    var ih = img.naturalHeight || 2400;
    var scale = Math.min(boxW / iw, boxH / ih);
    var dw = iw * scale, dh = ih * scale;
    var pos = parseObjectPos(img);
    return {
      x: (boxW - dw) * pos.x,
      y: (boxH - dh) * pos.y,
      w: dw,
      h: dh
    };
  }

  function layoutAnnots(palette) {
    if (palette.__lockAnnots) return;
    var stage = palette.querySelector(".split-palette-stage") || palette;
    var img = palette.querySelector(".board-photo img");
    var layer = palette.querySelector(".board-annots");
    if (!stage || !img || !layer) return;
    var svg = layer.querySelector(".board-annots-svg");
    if (!svg) return;
    var sr = stage.getBoundingClientRect();
    var photo = palette.querySelector(".board-photo");
    var pr = photo ? photo.getBoundingClientRect() : sr;
    var box = containPlacement(img, pr.width, pr.height);
    box.x += pr.left - sr.left;
    box.y += pr.top - sr.top;
    var legend = isPhoneViewport();
    palette.classList.toggle("is-legend-mode", legend);
    var pin = palette.closest ? palette.closest(".paleta-general, .is-split") : null;
    if (pin) pin.classList.toggle("is-legend-mode", legend);
    if (legend) {
      layoutLegendMode(palette, stage, img, layer);
      return;
    }
    palette.classList.remove("is-legend-sides");
    if (pin) pin.classList.remove("is-legend-sides");
    var leftover = palette.querySelector(".board-badges");
    if (leftover) leftover.innerHTML = "";
    if (svg) svg.style.display = "";

    var navH = nav ? Math.round(nav.getBoundingClientRect().height) : 56;
    var ns = "http://www.w3.org/2000/svg";
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 " + sr.width + " " + sr.height);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");

    /* Paper around the samples, as a fraction of the board image */
    var padL = parseFloat(palette.getAttribute("data-pad-l") || "9") / 100;
    var padR = parseFloat(palette.getAttribute("data-pad-r") || "8") / 100;
    var padT = parseFloat(palette.getAttribute("data-pad-t") || "5") / 100;
    /* Portrait boards are tighter; keep labels in the CSS gutter, not on the samples. */
    if (isPortraitSrc(img)) {
      padL = 0.045;
      padR = 0.055;
      padT = 0.03;
    }
    var contentL = box.x + box.w * padL;
    var contentR = box.x + box.w * (1 - padR);
    var contentT = box.y + box.h * padT;
    var items = [];

    layer.querySelectorAll(".annot").forEach(function (el) {
      var side = el.getAttribute("data-side") || "left";
      var pt = annotPoint(el, isPortraitSrc(img));
      var dx = box.x + (pt.x / 100) * box.w;
      var dy = box.y + (pt.y / 100) * box.h;
      var lyRaw = el.getAttribute("data-ly");
      var labelY = lyRaw != null ? box.y + (parseFloat(lyRaw) / 100) * box.h : dy;
      var leftW, leftX;
      if (side === "left") {
        var maxR = contentL - 8;
        leftW = Math.max(64, Math.min(150, maxR - 8));
        leftX = Math.max(6, maxR - leftW);
        el.style.textAlign = "right";
      } else if (side === "bottom") {
        leftW = Math.max(100, Math.min(168, Math.min(dx - 16, sr.width - dx - 16) * 1.5));
        leftX = Math.max(8, Math.min(sr.width - leftW - 8, dx - leftW / 2));
        el.style.textAlign = "center";
      } else if (side === "top") {
        leftW = Math.max(90, Math.min(160, sr.width * 0.16));
        leftX = Math.max(8, Math.min(sr.width - leftW - 8, dx - leftW / 2));
        el.style.textAlign = "center";
      } else {
        var minL = contentR + 8;
        leftW = Math.max(64, Math.min(150, sr.width - minL - 8));
        leftX = Math.min(sr.width - leftW - 6, minL);
        el.style.textAlign = "left";
      }
      el.style.left = Math.round(leftX) + "px";
      el.style.width = Math.round(leftW) + "px";
      el.style.right = "auto";
      el.style.top = "0px";
      var h = el.offsetHeight || 36;
      var top;
      if (side === "bottom") {
        top = Math.round(Math.min(sr.height - h - 8, Math.max(labelY, dy + 14)));
      } else if (side === "top") {
        top = Math.round(Math.max(navH - 6, box.y - h - 8));
      } else {
        top = Math.round(labelY - h * 0.35);
      }
      top = Math.max(navH - 8, Math.min(sr.height - h - 8, top));
      el.style.top = top + "px";
      items.push({ el: el, side: side, leftX: leftX, leftW: leftW, top: top, h: h, dx: dx, dy: dy });
    });

    /* Pack labels when side gutters are too tight, or when the viewport is short. */
    var gutterL = contentL;
    var gutterR = sr.width - contentR;
    var minGutter = Math.min(gutterL, gutterR);
    var short = sr.height < 520;
    var packBelow = !short && (minGutter < 92 || sr.width < 700);
    var packSides = short && sr.width >= 600;
    var pack = packBelow || packSides;
    var packedNow = palette.classList.contains("is-pack-labels");
    if (pack !== packedNow) {
      palette.classList.toggle("is-pack-labels", pack);
      /* Inset CSS changes the photo box; measure again once. */
      if (!palette.__packRelayout) {
        palette.__packRelayout = true;
        try { return layoutAnnots(palette); }
        finally { palette.__packRelayout = false; }
      }
    }
    /* Number labels in DOM order so connectors stay unambiguous when packed. */
    items.forEach(function (it, i) {
      var idx = it.el.querySelector(".annot-idx");
      if (!idx) {
        idx = document.createElement("span");
        idx.className = "annot-idx";
        var strong = it.el.querySelector("strong");
        if (strong) strong.insertBefore(idx, strong.firstChild);
        else it.el.insertBefore(idx, it.el.firstChild);
      }
      idx.textContent = String(i + 1).padStart(2, "0") + " ";
    });

    if (pack) {
      /* Keep numeric order (01–n) so the legend is easy to scan. */
      var mid = Math.ceil(items.length / 2);
      var cols = [items.slice(0, mid), items.slice(mid)];
      var colW, xCols, y0, sideFor;
      if (packSides) {
        colW = Math.max(100, Math.min(200, Math.floor(Math.min(contentL, sr.width - contentR) - 12)));
        if (colW < 90) colW = Math.max(100, Math.floor((sr.width - 24) / 5));
        xCols = [8, sr.width - colW - 8];
        y0 = Math.max(navH + 8, 8);
        sideFor = ["left", "right"];
      } else {
        colW = Math.max(140, Math.floor((sr.width - 24) / 2));
        var x0 = Math.max(8, Math.round((sr.width - colW * 2) / 2));
        xCols = [x0, x0 + colW];
        y0 = Math.round(box.y + box.h + 12);
        if (y0 + 40 > sr.height) y0 = Math.max(navH + 8, sr.height - 8 - mid * 28);
        sideFor = ["bottom", "bottom"];
      }
      cols.forEach(function (col, c) {
        var y = y0;
        if (packSides && c === 0) y = Math.max(y0, navH + 36);
        col.forEach(function (it) {
          it.el.style.width = (colW - 8) + "px";
          it.el.style.textAlign = "left";
          it.leftW = colW - 8;
          it.h = it.el.offsetHeight || 28;
          it.leftX = xCols[c];
          if (y + it.h > sr.height - 6) y = sr.height - it.h - 6;
          it.top = y;
          it.el.style.left = Math.round(it.leftX) + "px";
          it.el.style.top = Math.round(it.top) + "px";
          it.side = sideFor[c];
          y += it.h + 8;
        });
      });
    }

    /* Nudge overlapping labels on the same side so they don't collide.
       Skip when labels were already packed in columns. */
    if (!pack) ["left", "right", "bottom", "top"].forEach(function (side) {
      var group = items.filter(function (it) { return it.side === side; });
      if (side === "top" || side === "bottom") {
        group.sort(function (a, b) { return a.leftX - b.leftX; });
        for (var i = 1; i < group.length; i++) {
          var prev = group[i - 1];
          var cur = group[i];
          var needX = prev.leftX + prev.leftW + 12;
          if (cur.leftX < needX) {
            cur.leftX = Math.min(sr.width - cur.leftW - 8, needX);
            cur.el.style.left = Math.round(cur.leftX) + "px";
          }
        }
      } else {
        group.sort(function (a, b) { return a.top - b.top; });
        for (var i = 1; i < group.length; i++) {
          var prev = group[i - 1];
          var cur = group[i];
          var need = prev.top + prev.h + 8;
          if (cur.top < need) {
            cur.top = Math.min(sr.height - cur.h - 8, need);
            cur.el.style.top = cur.top + "px";
          }
        }
      }
    });

    items.forEach(function (it) {
      var ax, ay;
      if (it.side === "left") {
        ax = it.leftX + it.leftW + 1;
        ay = it.top + Math.min(10, it.h * 0.28);
      } else if (it.side === "bottom") {
        ax = it.leftX + it.leftW / 2;
        ay = it.top - 1;
      } else if (it.side === "top") {
        ax = it.leftX + it.leftW / 2;
        ay = it.top + it.h + 1;
      } else {
        ax = it.leftX - 1;
        ay = it.top + Math.min(10, it.h * 0.28);
      }
      var path = document.createElementNS(ns, "path");
      path.setAttribute("d", "M " + ax.toFixed(1) + " " + ay.toFixed(1) + " L " + it.dx.toFixed(1) + " " + it.dy.toFixed(1));
      svg.appendChild(path);
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", it.dx.toFixed(1));
      c.setAttribute("cy", it.dy.toFixed(1));
      if (pack) {
        c.setAttribute("r", "8");
        c.setAttribute("fill", "#2E2C28");
        svg.appendChild(c);
        var label = document.createElementNS(ns, "text");
        var n = (it.el.querySelector(".annot-idx") || {}).textContent || "";
        label.textContent = n.trim() || "";
        label.setAttribute("x", it.dx.toFixed(1));
        label.setAttribute("y", (it.dy + 3.5).toFixed(1));
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("fill", "#F4F2EC");
        label.setAttribute("font-size", "9");
        label.setAttribute("font-family", "Inter Tight, Inter, Helvetica, Arial, sans-serif");
        label.setAttribute("font-weight", "500");
        svg.appendChild(label);
      } else {
        c.setAttribute("r", sr.width < 500 ? "2.2" : "2.6");
        svg.appendChild(c);
      }
    });
    prepConnectors(svg, palette.getAttribute("data-connectors") === "drawn");
  }

  function pathLen(path) {
    try { return path.getTotalLength(); } catch (e) { return 160; }
  }

  function prepConnectors(svg, drawn) {
    if (!svg) return [];
    var paths = Array.prototype.slice.call(svg.querySelectorAll("path"));
    paths.forEach(function (p) {
      var len = Math.ceil(pathLen(p)) + 2;
      p.style.strokeDasharray = String(len);
      p.style.strokeDashoffset = drawn ? "0" : String(len);
    });
    Array.prototype.forEach.call(svg.querySelectorAll("circle, text"), function (el) {
      el.style.opacity = drawn ? "1" : "0";
    });
    return paths;
  }

  function maskPointsForPhoto(palette, img) {
    var photo = palette.querySelector(".board-photo");
    if (!photo || !img) return [];
    var pr = photo.getBoundingClientRect();
    if (pr.width < 2 || pr.height < 2) return [];
    var box = containPlacement(img, pr.width, pr.height);
    var portrait = isPortraitSrc(img);
    return Array.prototype.map.call(palette.querySelectorAll(".annot"), function (el) {
      var pt = annotPoint(el, portrait);
      var x = box.x + (pt.x / 100) * box.w;
      var y = box.y + (pt.y / 100) * box.h;
      return { x: (x / pr.width) * 100, y: (y / pr.height) * 100 };
    });
  }

  function applySampleMask(img, points, radii) {
    if (!img) return;
    var done = !points.length || (radii && radii.every(function (r) { return r >= 120; }));
    if (done) {
      img.style.webkitMaskImage = "";
      img.style.maskImage = "";
      img.style.webkitMaskComposite = "";
      img.style.maskComposite = "";
      return;
    }
    var layers = points.map(function (pt, i) {
      var r = Math.max(0, (radii && radii[i]) || 0);
      return "radial-gradient(circle at " + pt.x.toFixed(2) + "% " + pt.y.toFixed(2) + "%, #000 " + r + "%, transparent " + (r + 10) + "%)";
    });
    var val = layers.join(",");
    img.style.webkitMaskImage = val;
    img.style.maskImage = val;
    img.style.webkitMaskRepeat = "no-repeat";
    img.style.maskRepeat = "no-repeat";
    img.style.webkitMaskSize = "100% 100%";
    img.style.maskSize = "100% 100%";
    img.style.webkitMaskComposite = "source-over";
    img.style.maskComposite = "add";
  }

  function animateSampleMask(img, points, vars) {
    vars = vars || {};
    var n = Math.max(points.length, 1);
    var stagger = vars.stagger != null ? vars.stagger : 0.08;
    var each = vars.each != null ? vars.each : 0.5;
    var total = each + stagger * (n - 1);
    var state = { t: 0 };
    function paint() {
      var radii = points.map(function (_, i) {
        var local = (state.t * total - i * stagger) / each;
        if (local < 0) local = 0;
        if (local > 1) local = 1;
        local = local * local * (3 - 2 * local);
        return local * 130;
      });
      applySampleMask(img, points, radii);
    }
    var tween = gsap.to(state, {
      t: 1,
      duration: vars.duration != null ? vars.duration : total,
      ease: vars.ease || "none",
      onUpdate: paint,
      onComplete: function () {
        applySampleMask(img, points, points.map(function () { return 130; }));
        if (vars.onComplete) vars.onComplete();
      }
    });
    if (vars.tl) vars.tl.add(tween, vars.at != null ? vars.at : 0);
    return tween;
  }

  function buildPaletteEntrance(palette, opts) {
    opts = opts || {};
    var play = !!opts.play;
    var compact = !!opts.compact;
    var hostTl = opts.tl;
    var at = opts.at != null ? opts.at : 0;
    var img = palette.querySelector(".board-photo img");
    var photo = palette.querySelector(".board-photo");
    var annots = Array.prototype.slice.call(palette.querySelectorAll(".annot"));
    var svg = palette.querySelector(".board-annots-svg");
    var badges = Array.prototype.slice.call(palette.querySelectorAll(".board-badge"));
    var pin = palette.closest ? palette.closest(".paleta-general, .is-split") : null;
    var legend = palette.classList.contains("is-legend-mode") || (pin && pin.classList.contains("is-legend-mode"));
    var points = img ? maskPointsForPhoto(palette, img) : [];
    var drawn = palette.getAttribute("data-connectors") === "drawn";

    if (!palette.__lockAnnots) layoutAnnots(palette);
    /* Re-query after layout so connectors and badges exist. */
    img = palette.querySelector(".board-photo img") || img;
    photo = palette.querySelector(".board-photo") || photo;
    annots = Array.prototype.slice.call(palette.querySelectorAll(".annot"));
    svg = palette.querySelector(".board-annots-svg");
    badges = Array.prototype.slice.call(palette.querySelectorAll(".board-badge"));
    pin = palette.closest ? palette.closest(".paleta-general, .is-split") : pin;
    legend = palette.classList.contains("is-legend-mode") || (pin && pin.classList.contains("is-legend-mode"));
    points = img ? maskPointsForPhoto(palette, img) : [];

    if (photo) gsap.set(photo, { opacity: 1 });

    function markDrawn() {
      palette.setAttribute("data-connectors", "drawn");
      palette.__lockAnnots = false;
    }

    if (drawn) {
      if (img) {
        gsap.set(img, { scale: 1 });
        applySampleMask(img, [], [130]);
      }
      gsap.set(annots, { opacity: 1, y: 0 });
      if (badges.length) gsap.set(badges, { opacity: 1, scale: 1 });
      prepConnectors(svg, true);
      return hostTl || gsap.timeline();
    }

    palette.__lockAnnots = true;
    if (img) gsap.set(img, { scale: play ? 1.045 : 1.05, force3D: true });
    if (img && points.length) applySampleMask(img, points, points.map(function () { return 0; }));

    if (legend) {
      gsap.set(annots, { opacity: 0, y: play ? 8 : 8 });
      if (badges.length) gsap.set(badges, { opacity: 0, scale: 0.72 });
    } else {
      gsap.set(annots, { opacity: 0, y: play ? 8 : 10 });
      prepConnectors(svg, false);
    }

    var tl = hostTl || gsap.timeline({ onComplete: markDrawn });
    if (hostTl) tl.add(function () { palette.__lockAnnots = true; }, at);

    if (play) {
      if (img && points.length) {
        animateSampleMask(img, points, {
          tl: tl,
          at: 0,
          duration: compact ? 1.05 : 1.25,
          stagger: compact ? 0.07 : 0.09,
          each: compact ? 0.7 : 0.85,
          ease: "power2.out"
        });
      }
      if (img) tl.to(img, { scale: 1, duration: compact ? 1.15 : 1.4, ease: "power2.out" }, 0);
      if (legend) {
        if (badges.length) tl.to(badges, { opacity: 1, scale: 1, duration: 0.45, stagger: 0.06, ease: "power2.out" }, compact ? 0.7 : 0.85);
        tl.to(annots, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power2.out" }, compact ? 0.85 : 1.05);
      } else {
        var paths = svg ? Array.prototype.slice.call(svg.querySelectorAll("path")) : [];
        var dots = svg ? Array.prototype.slice.call(svg.querySelectorAll("circle, text")) : [];
        if (paths.length) tl.to(paths, { strokeDashoffset: 0, duration: 0.9, stagger: 0.07, ease: "power1.inOut" }, 0.95);
        if (dots.length) tl.to(dots, { opacity: 1, duration: 0.35, stagger: 0.07, ease: "power1.out" }, 1.05);
        tl.to(annots, { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power2.out" }, 1.45);
      }
      if (!hostTl) return tl;
      return tl;
    }

    /* Scrubbed: times are fractions of the parent timeline */
    if (img && points.length) {
      animateSampleMask(img, points, {
        tl: tl,
        at: at,
        duration: compact ? 0.22 : 0.28,
        stagger: compact ? 0.03 : 0.035,
        each: compact ? 0.16 : 0.2,
        ease: "none"
      });
    }
    if (img) tl.to(img, { scale: 1, duration: compact ? 0.24 : 0.32, ease: "none" }, at);
    if (legend) {
      if (badges.length) tl.to(badges, { opacity: 1, scale: 1, duration: 0.12, stagger: 0.03, ease: "none" }, at + 0.22);
      tl.to(annots, { opacity: 1, y: 0, duration: 0.14, stagger: 0.03, ease: "none" }, at + 0.28);
    } else {
      var paths2 = svg ? Array.prototype.slice.call(svg.querySelectorAll("path")) : [];
      var dots2 = svg ? Array.prototype.slice.call(svg.querySelectorAll("circle, text")) : [];
      if (paths2.length) tl.to(paths2, { strokeDashoffset: 0, duration: 0.2, stagger: 0.03, ease: "none" }, at + 0.3);
      if (dots2.length) tl.to(dots2, { opacity: 1, duration: 0.1, stagger: 0.03, ease: "none" }, at + 0.34);
      tl.to(annots, { opacity: 1, y: 0, duration: 0.16, stagger: 0.03, ease: "none" }, at + 0.48);
    }
    tl.add(markDrawn, at + 0.72);
    return tl;
  }

  function setupIndexMotion(reduced) {
    var strip = document.getElementById("indice");
    if (!strip || !window.gsap || !window.ScrollTrigger) return;
    var items = Array.prototype.slice.call(strip.querySelectorAll(".index-item"));
    var kicker = strip.querySelector(".index-kicker");
    var thumbs = items.map(function (it) { return it.querySelector(".index-thumb"); }).filter(Boolean);
    if (reduced) {
      if (kicker) gsap.set(kicker, { opacity: 1, y: 0 });
      gsap.set(items, { opacity: 1, y: 0 });
      thumbs.forEach(function (th) { gsap.set(th, { clipPath: "none", webkitClipPath: "none", scale: 1 }); });
      return;
    }
    if (kicker) gsap.set(kicker, { opacity: 0, y: 10 });
    gsap.set(items, { opacity: 0, y: 22 });
    thumbs.forEach(function (th) {
      gsap.set(th, { clipPath: "inset(10% 10% 10% 10%)", webkitClipPath: "inset(10% 10% 10% 10%)", scale: 1.04 });
    });
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: strip,
        start: "top 75%",
        toggleActions: "play none none reverse"
      }
    });
    if (kicker) tl.to(kicker, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 0);
    tl.to(items, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" }, 0.1);
    thumbs.forEach(function (th, i) {
      tl.to(th, {
        clipPath: "inset(0% 0% 0% 0%)",
        webkitClipPath: "inset(0% 0% 0% 0%)",
        scale: 1,
        duration: 1.05,
        ease: "power2.out"
      }, 0.16 + i * 0.08);
    });
    boardTimelines.push(tl);
  }

  function setupSplitBoard(pin, reduced) {
    var stage = pin.querySelector(".sticky-full");
    var media = pin.querySelector(".space-media");
    var ui = pin.querySelector(".space-ui, .chapter-ui");
    var palette = pin.querySelector(".split-palette");
    var kicker = pin.querySelector(".board-kicker");
    var annots = pin.querySelector(".board-annots");
    if (!stage || !media || !palette) return;

    var stacked = window.innerHeight > window.innerWidth;
    var compact = isPhoneViewport();
    var mediaEnd = stacked
      ? { width: "100%", height: "42%" }
      : { width: "50%", height: "100%" };
    var mediaImg = media.querySelector("img");
    var title = pin.querySelector(".float-title");
    var idx = pin.querySelector(".chapter-idx");

    function relayout() {
      if (palette.__lockAnnots) return;
      layoutAnnots(palette);
    }
    requestAnimationFrame(relayout);
    var photoImg = palette.querySelector(".board-photo img");
    if (photoImg) {
      if (photoImg.complete) relayout();
      else photoImg.addEventListener("load", relayout, { once: true });
    }

    if (reduced) {
      gsap.set(media, { width: mediaEnd.width, height: mediaEnd.height, clipPath: "none", webkitClipPath: "none" });
      gsap.set(palette, { opacity: 1, x: 0, y: 0, xPercent: 0, yPercent: 0 });
      if (mediaImg) gsap.set(mediaImg, { scale: 1 });
      if (kicker) gsap.set(kicker, { opacity: 1 });
      if (annots) gsap.set(annots, { opacity: 1 });
      if (ui) gsap.set(ui, { opacity: 0 });
      if (title) gsap.set(title, { y: 0 });
      if (idx) gsap.set(idx, { y: 0 });
      layoutAnnots(palette);
      prepConnectors(palette.querySelector(".board-annots-svg"), true);
      palette.querySelectorAll(".annot, .board-badge").forEach(function (el) {
        gsap.set(el, { opacity: 1, y: 0, scale: 1 });
      });
      return;
    }

    gsap.set(media, {
      width: "100%",
      height: "100%",
      clipPath: "circle(0% at 42% 48%)",
      webkitClipPath: "circle(0% at 42% 48%)"
    });
    if (mediaImg) gsap.set(mediaImg, { scale: 1, transformOrigin: "42% 48%" });
    gsap.set(palette, {
      opacity: 1,
      x: 0,
      y: 0,
      xPercent: stacked ? 0 : 100,
      yPercent: stacked ? 100 : 0
    });
    if (kicker) gsap.set(kicker, { opacity: 0 });
    if (annots) gsap.set(annots, { opacity: 1 });
    if (ui) gsap.set(ui, { opacity: 1 });

    var reveal = ScrollTrigger.create({
      trigger: pin,
      start: "top 78%",
      onEnter: function () {
        gsap.to(media, {
          clipPath: "circle(160% at 42% 48%)",
          webkitClipPath: "circle(160% at 42% 48%)",
          duration: compact ? 1.2 : 1.7,
          ease: "power2.inOut",
          overwrite: "auto"
        });
      },
      onLeaveBack: function () {
        gsap.to(media, {
          clipPath: "circle(0% at 42% 48%)",
          webkitClipPath: "circle(0% at 42% 48%)",
          duration: 0.65,
          ease: "power2.in",
          overwrite: "auto"
        });
      }
    });
    boardTimelines.push(reveal);

    if (mediaImg) {
      boardTimelines.push(gsap.fromTo(mediaImg, { scale: 1 }, {
        scale: compact ? 1.05 : 1.08,
        ease: "none",
        scrollTrigger: { trigger: pin, start: "top top", end: "bottom bottom", scrub: 1.5 }
      }));
    }
    if (title) {
      boardTimelines.push(gsap.fromTo(title, { y: compact ? 14 : 24 }, {
        y: compact ? -22 : -48,
        ease: "none",
        scrollTrigger: { trigger: pin, start: "top top", end: "bottom bottom", scrub: 1.2 }
      }));
    }
    if (idx) {
      boardTimelines.push(gsap.fromTo(idx, { y: 8 }, {
        y: compact ? -12 : -22,
        ease: "none",
        scrollTrigger: { trigger: pin, start: "top top", end: "bottom bottom", scrub: 1.6 }
      }));
    }

    var laid = false;
    function ensureAnnots() {
      if (laid) return;
      layoutAnnots(palette);
      laid = true;
    }

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.15,
        onUpdate: function (self) {
          nav.classList.toggle("is-board-light", self.progress > 0.32);
          if (self.progress > 0.42) ensureAnnots();
        },
        onLeaveBack: function () { nav.classList.remove("is-board-light"); }
      }
    });

    if (ui) tl.to(ui, { opacity: 0, duration: 0.14, ease: "none" }, 0.18);
    tl.to(media, {
      width: mediaEnd.width,
      height: mediaEnd.height,
      duration: 0.42,
      ease: "none"
    }, 0.24);
    tl.to(palette, {
      xPercent: 0,
      yPercent: 0,
      duration: 0.42,
      ease: "none"
    }, 0.24);
    if (kicker) tl.to(kicker, { opacity: 1, duration: 0.12, ease: "none" }, 0.58);
    tl.add(function () { ensureAnnots(); }, 0.55);
    buildPaletteEntrance(palette, { tl: tl, at: 0.62, compact: compact });
    boardTimelines.push(tl);
  }

  function setupGeneralPalette(pin, reduced) {
    var stage = pin.querySelector(".paleta-stage") || pin;
    var board = pin.querySelector(".paleta-board");
    var title = pin.querySelector(".paleta-title");
    var kicker = pin.querySelector(".paleta-kicker");
    var annots = pin.querySelector(".board-annots");
    var photo = pin.querySelector(".paleta-board .board-photo");
    var img = board ? board.querySelector(".board-photo img") : null;
    if (!board) return;

    function relayout() {
      if (stage.__lockAnnots) return;
      layoutAnnots(stage);
    }
    requestAnimationFrame(relayout);
    if (img) {
      if (img.complete) relayout();
      else img.addEventListener("load", relayout, { once: true });
    }

    var compact = isPhoneViewport();

    function showStatic() {
      if (kicker) gsap.set(kicker, { opacity: 1, y: 0 });
      if (title) gsap.set(title, { opacity: 1, y: 0 });
      if (photo) gsap.set(photo, { opacity: 1 });
      if (img) { gsap.set(img, { scale: 1 }); applySampleMask(img, [], [130]); }
      if (annots) gsap.set(annots, { opacity: 1 });
      stage.querySelectorAll(".annot, .board-badge").forEach(function (el) {
        gsap.set(el, { opacity: 1, y: 0, scale: 1 });
      });
      prepConnectors(stage.querySelector(".board-annots-svg"), true);
    }

    var navWatch = ScrollTrigger.create({
      trigger: pin,
      start: "top 70%",
      end: "bottom 20%",
      onEnter: function () { nav.classList.add("is-board-light"); },
      onEnterBack: function () { nav.classList.add("is-board-light"); },
      onLeave: function () { nav.classList.remove("is-board-light"); },
      onLeaveBack: function () { nav.classList.remove("is-board-light"); }
    });
    boardTimelines.push(navWatch);

    if (reduced) {
      showStatic();
      return;
    }

    if (compact) {
      if (kicker) gsap.set(kicker, { opacity: 1, y: 0 });
      if (title) gsap.set(title, { opacity: 1, y: 0 });
      if (photo) gsap.set(photo, { opacity: 1 });
      if (annots) gsap.set(annots, { opacity: 1 });
      var played = false;
      var enter = ScrollTrigger.create({
        trigger: pin,
        start: "top 72%",
        onEnter: function () {
          if (played) return;
          played = true;
          requestAnimationFrame(function () {
            layoutAnnots(stage);
            boardTimelines.push(buildPaletteEntrance(stage, { play: true, compact: true }));
          });
        }
      });
      boardTimelines.push(enter);
      return;
    }

    if (kicker) gsap.set(kicker, { opacity: 0, y: 10 });
    if (title) gsap.set(title, { opacity: 0, y: 24 });
    if (photo) gsap.set(photo, { opacity: 1 });
    if (annots) gsap.set(annots, { opacity: 1 });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.25,
        onUpdate: function (self) {
          nav.classList.toggle("is-board-light", self.progress > 0.06);
        }
      }
    });
    if (kicker) {
      tl.to(kicker, { opacity: 1, y: 0, duration: 0.14, ease: "none" }, 0.04);
      tl.to(kicker, { y: -4, duration: 0.82, ease: "none" }, 0.18);
    }
    if (title) {
      tl.to(title, { opacity: 1, y: 0, duration: 0.2, ease: "none" }, 0.06);
      tl.to(title, { y: -10, duration: 0.8, ease: "none" }, 0.2);
    }
    buildPaletteEntrance(stage, { tl: tl, at: 0.14, compact: false });
    boardTimelines.push(tl);
  }

  function setupBoards(reduced) {
    if (!window.gsap || !window.ScrollTrigger) return;
    clearBoards();
    document.querySelectorAll(".has-board").forEach(function (pin) {
      if (pin.classList.contains("is-split")) setupSplitBoard(pin, reduced);
      else setupOneBoard(pin, reduced);
    });
    document.querySelectorAll(".paleta-general").forEach(function (pin) {
      setupGeneralPalette(pin, reduced);
    });
    setupIndexMotion(reduced);
  }

  var resizeTimer;
  function onViewportChange() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      document.documentElement.classList.toggle("is-portrait", window.innerHeight > window.innerWidth);
      if (!window.ScrollTrigger) return;
      setupBoards(reduced);
      ScrollTrigger.refresh();
    }, 180);
  }
  window.addEventListener("resize", onViewportChange);
  window.addEventListener("orientationchange", onViewportChange);
  document.documentElement.classList.toggle("is-portrait", window.innerHeight > window.innerWidth);


  /* -------- GSAP -------- */
  function headerOffset() { return 0; }

  function smoothTo(el) {
    if (!el) return;
    if (window.gsap && window.ScrollToPlugin && !reduced) {
      gsap.to(window, {
        duration: 1.05,
        scrollTo: { y: el, offsetY: headerOffset(), autoKill: true },
        ease: "power2.inOut"
      });
    } else {
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.defaultPrevented) return;
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      smoothTo(el);
    });
  });

  var COUNT_MAP = {
    portada: "01",
    "paleta-general": "01",
    fachada: "01",
    indice: "01",
    "fachada-look": "01",
    sala: "02",
    "sala-look": "02",
    cocina: "03",
    "cocina-look": "03",
    habitaciones: "04",
    "habitaciones-look": "04",
    "bano-social": "05",
    "bano-social-look": "05",
    "bano-principal": "06",
    "bano-principal-look": "06",
    materiales: "07",
    acabados: "07",
    planos: "08",
    contacto: "08"
  };

  function bootMotion() {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
    /* iOS URL-bar resize used to retrigger pins and make the split jump. */
    ScrollTrigger.config({
      ignoreMobileResize: true,
      autoRefreshEvents: "visibilitychange,DOMContentLoaded,load,orientationchange"
    });

    // Nav light state when a white sheet sits under it
    document.querySelectorAll(".sheet").forEach(function (sheet) {
      ScrollTrigger.create({
        trigger: sheet,
        start: "top 48",
        end: "bottom 48",
        onEnter: function () { nav.classList.add("is-light"); },
        onEnterBack: function () { nav.classList.add("is-light"); },
        onLeave: function () { nav.classList.remove("is-light"); },
        onLeaveBack: function () { nav.classList.remove("is-light"); }
      });
    });

    // Recorrido counter
    Object.keys(COUNT_MAP).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 45%",
        onEnter: function () { if (rec) rec.innerHTML = "Recorrido <sup>[" + COUNT_MAP[id] + "]</sup>"; },
        onEnterBack: function () { if (rec) rec.innerHTML = "Recorrido <sup>[" + COUNT_MAP[id] + "]</sup>"; }
      });
    });

    // Collage fly-in, reversible, scrubbed
    if (!reduced && window.innerWidth >= 860 && collage && stage && CARDS[0] && CARDS[0].el) {
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#materiales",
          start: "top 80%",
          end: "top 10%",
          scrub: 1
        }
      });
      CARDS.forEach(function (c, i) {
        var dx = 0, dy = 0;
        if (c.from === "left") dx = -240;
        if (c.from === "right") dx = 240;
        if (c.from === "top") dy = -220;
        if (c.from === "bottom") dy = 220;
        gsap.set(c.el, { x: dx, y: dy, rotation: c.r, opacity: 0 });
        tl.to(c.el, {
          x: 0, y: 0, opacity: 1,
          ease: "power2.out",
          duration: 1
        }, i * 0.04);
      });
    } else if (CARDS[0] && CARDS[0].el) {
      CARDS.forEach(function (c) {
        gsap.set(c.el, { x: 0, y: 0, rotation: reduced ? 0 : c.r, opacity: 1 });
      });
    }


    // Floating titles: subtle parallax depth
    if (!reduced) {
      document.querySelectorAll(".chapter-pin:not(.has-board)").forEach(function (pin) {
        var title = pin.querySelector(".float-title");
        var media = pin.querySelector(".hero-media, .space-media");
        if (title) {
          gsap.fromTo(title, { y: 18 }, {
            y: -28,
            ease: "none",
            scrollTrigger: { trigger: pin, start: "top top", end: "bottom top", scrub: 1 }
          });
        }
        if (media) {
          gsap.fromTo(media, { y: 0 }, {
            y: 36,
            ease: "none",
            scrollTrigger: { trigger: pin, start: "top top", end: "bottom top", scrub: 1 }
          });
        }
      });
    }

    setupBoards(reduced);
    ScrollTrigger.refresh();
  }

  if (document.readyState === "complete") bootMotion();
  else window.addEventListener("load", bootMotion);

  window.__site = { smoothTo: smoothTo, setIndex: setIndex };
})();
