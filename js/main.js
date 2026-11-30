/* ============================================================
   NETCOM SCINERGY NEWSANTARA — Interactions
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Navbar scroll state ---------- */
  const nav = document.querySelector(".nav");
  const isSolid = nav && nav.classList.contains("nav--solid");
  const onScroll = () => {
    if (!nav || isSolid) return;
    nav.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Scroll progress bar ---------- */
  const progress = document.querySelector(".scroll-progress");
  if (progress) {
    window.addEventListener("scroll", () => {
      const h = document.documentElement;
      const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
      progress.style.width = pct + "%";
    }, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.querySelector(".nav__menu");
  if (toggle && menu) {
    const setMenu = (open) => {
      menu.classList.toggle("open", open);
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
      if (open) menu.scrollTop = 0;
    };
    const closeMenu = () => setMenu(false);

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenu(!menu.classList.contains("open"));
    });

    // navigating away closes the panel
    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));

    // tap outside the panel closes it
    document.addEventListener("click", (e) => {
      if (!menu.classList.contains("open")) return;
      if (menu.contains(e.target) || toggle.contains(e.target)) return;
      closeMenu();
    });

    // Escape closes it
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("open")) closeMenu();
    });

    // moving back to desktop width must not leave the body scroll-locked
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && menu.classList.contains("open")) closeMenu();
    });
  }

  /* ---------- Side menu: all pages, Solutions, categories, items ---------- */
  (function () {
    const inner = document.querySelector(".nav__inner");
    const logoLink = document.querySelector(".nav__logo");
    if (!inner || !logoLink) return;
    const esc = (v) => String(v || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const backIco = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const data = window.NC_RANGE || { items: [] };

    // pages, read from the existing header links so each page keeps one source
    const pages = [];
    document.querySelectorAll(".nav__links > a, .nav__links > .nav__item > .nav__link").forEach((a) => {
      pages.push({
        title: a.childNodes[0] ? a.childNodes[0].textContent.trim() : a.textContent.trim(),
        href: a.getAttribute("href"),
        solutions: !!a.closest(".nav__item"),
        current: a.classList.contains("active")
      });
    });
    const cta = document.querySelector(".nav__cta");
    if (cta) pages.push({ title: cta.textContent.trim(), href: cta.getAttribute("href"), cta: true, current: /contact\.html$/.test(location.pathname) });
    const cats = Array.from(document.querySelectorAll(".nav__cat-tab")).map((t) => ({
      key: t.dataset.cat,
      href: t.getAttribute("href"),
      title: (t.querySelector(".cat-title") || t).textContent.trim(),
      desc: (t.querySelector(".cat-desc") || {}).textContent || ""
    }));

    // menu button, left of the logo
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "menubtn";
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span class="menubtn__bars" aria-hidden="true"><i></i><i></i><i></i></span><span>Menu</span>';
    inner.insertBefore(btn, logoLink);

    const logo = document.querySelector(".nav__logo .logo--white") || document.querySelector(".nav__logo img");
    const wrap = document.createElement("div");
    wrap.className = "sdrawer";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML =
      '<div class="sdrawer__shade" data-close></div>' +
      '<aside class="sdrawer__panel" role="dialog" aria-modal="true" aria-label="Menu">' +
        '<div class="sdrawer__head">' +
          (logo ? '<img src="' + esc(logo.getAttribute("src")) + '" alt="" class="sdrawer__logo" />' : '<span></span>') +
          '<button type="button" class="sdrawer__x" data-close aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg></button>' +
        '</div>' +
        '<div class="sdrawer__views">' +
          '<div class="sdrawer__view sdrawer__view--root"></div>' +
          '<div class="sdrawer__view sdrawer__view--sub"></div>' +
        '</div>' +
      '</aside>';
    document.body.appendChild(wrap);
    const root = wrap.querySelector(".sdrawer__view--root");
    const sub = wrap.querySelector(".sdrawer__view--sub");
    const panel = wrap.querySelector(".sdrawer__panel");

    const row = (o) => o.button
      ? '<li><button type="button" class="sdrawer__row" data-go="' + esc(o.go) + '"><span><b>' + esc(o.title) + '</b>' + (o.desc ? '<small>' + esc(o.desc) + '</small>' : '') + '</span>' + chev + '</button></li>'
      : '<li><a class="sdrawer__row' + (o.cls ? " " + o.cls : "") + '" href="' + esc(o.href) + '"' + (o.current ? ' aria-current="page"' : "") + '><span><b>' + esc(o.title) + '</b>' + (o.desc ? '<small>' + esc(o.desc) + '</small>' : '') + '</span>' + chev + '</a></li>';

    root.innerHTML =
      '<p class="sdrawer__eyebrow">Menu</p><ul class="sdrawer__list">' +
      pages.map((pg) => pg.solutions && cats.length
        ? row({ button: true, go: "cats", title: pg.title })
        : row({ href: pg.href, title: pg.title, current: pg.current, cls: pg.cta ? "sdrawer__row--cta" : "" })).join("") +
      '</ul>';

    const render = (view) => {
      if (view === "cats") {
        sub.innerHTML =
          '<button type="button" class="sdrawer__back" data-go="root">' + backIco + 'Menu</button>' +
          '<p class="sdrawer__eyebrow">Solutions</p><ul class="sdrawer__list">' +
          cats.map((c) => row({ button: true, go: "cat:" + c.key, title: c.title, desc: c.desc })).join("") +
          row({ href: "solutions.html", title: "All solutions", cls: "sdrawer__row--all" }) +
          '</ul>' +
          '<a class="sdrawer__card" href="contact.html"><span class="sdrawer__card-tag">Talk to us</span><span class="sdrawer__card-title">Not sure which solution fits?</span><span class="sdrawer__card-more">Discuss your requirements ' + chev + '</span></a>';
      } else {
        const c = cats.filter((x) => "cat:" + x.key === view)[0];
        if (!c) return;
        const items = (data.items || []).filter((it) => it.group === c.key);
        sub.innerHTML =
          '<button type="button" class="sdrawer__back" data-go="cats">' + backIco + 'Solutions</button>' +
          '<p class="sdrawer__eyebrow">' + esc(c.title) + '</p><ul class="sdrawer__list">' +
          items.map((it) => row({ href: "item.html?key=" + encodeURIComponent(it.key), title: it.title, desc: it.summary })).join("") +
          row({ href: c.href, title: "View the whole category", cls: "sdrawer__row--all" }) +
          '</ul>';
      }
      sub.scrollTop = 0;
      wrap.classList.add("is-sub");
      const f = sub.querySelector(".sdrawer__back");
      if (f) f.focus();
    };

    let lastFocus = null;
    const setOpen = (open) => {
      wrap.classList.toggle("open", open);
      wrap.setAttribute("aria-hidden", open ? "false" : "true");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.documentElement.classList.toggle("sdrawer-lock", open);
      if (open) {
        lastFocus = document.activeElement;
        wrap.classList.remove("is-sub");
        setTimeout(() => { const f = root.querySelector(".sdrawer__row"); if (f) f.focus(); }, 60);
      } else if (lastFocus && lastFocus.focus) {
        lastFocus.focus();
      }
    };
    btn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(true); });
    wrap.addEventListener("click", (e) => {
      const t = e.target.closest("[data-close],[data-go]");
      if (!t) { if (e.target.closest("a[href]")) setOpen(false); return; }
      if (t.hasAttribute("data-close")) return setOpen(false);
      const go = t.getAttribute("data-go");
      if (go === "root") {
        wrap.classList.remove("is-sub");
        const f = root.querySelector('[data-go="cats"]');
        if (f) f.focus();
      } else render(go);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && wrap.classList.contains("open")) setOpen(false);
    });
  })();

  /* ---------- Sideways panels on laptop screens (all pages) ---------- */
  (function () {
    if (!document.body.hasAttribute("data-hscroll")) return;
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 600px) and (hover: hover) and (pointer: fine)");
    const html = document.documentElement;
    const nodes = Array.from(document.body.children).filter((el) => el.matches("section, footer, [data-hs-node]"));
    if (nodes.length < 2) return;
    let track = null, ctrl = null, panels = [], idx = 0, lock = false, acc = 0, accTimer = null;

    const labelOf = (p, i) => {
      const h = p.querySelector("h1, h2");
      return h ? h.textContent.replace(/\s+/g, " ").trim() : "Section " + (i + 1);
    };
    const canScroll = (p, dir) => dir > 0 ? p.scrollTop + p.clientHeight < p.scrollHeight - 2 : p.scrollTop > 2;

    const reach = (t, instant) => {
      const k = panels.findIndex((p) => p.contains(t));
      if (k < 0) return false;
      go(k, instant);
      const p = panels[k];
      if (p.firstElementChild !== t) {
        const top = parseFloat(getComputedStyle(html).getPropertyValue("--hs-top")) || 0;
        const y = t.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop - top - 16;
        p.scrollTo({ top: Math.max(0, y), behavior: instant ? "auto" : "smooth" });
      }
      return true;
    };
    const go = (i, instant) => {
      i = Math.max(0, Math.min(panels.length - 1, i));
      if (instant) track.classList.add("hs-instant");
      idx = i;
      track.style.transform = "translate3d(" + (-100 * i) + "vw,0,0)";
      panels.forEach((p, k) => p.setAttribute("aria-hidden", k === i ? "false" : "true"));
      ctrl.querySelectorAll(".hs-dot").forEach((d, k) => d.setAttribute("aria-current", k === i ? "true" : "false"));
      ctrl.querySelector("[data-hs-prev]").disabled = i === 0;
      ctrl.querySelector("[data-hs-next]").disabled = i === panels.length - 1;
      ctrl.querySelector(".hs-count").textContent = "SHEET " + String(i + 1).padStart(2, "0") + " / " + String(panels.length).padStart(2, "0");
      ctrl.querySelector(".hs-name").textContent = labelOf(panels[i], i);
      panels.forEach((p, k) => p.classList.toggle("is-active", k === i));
      document.dispatchEvent(new CustomEvent("hs:go", { detail: { i: i, n: panels.length } }));
      if (instant) { void track.offsetWidth; track.classList.remove("hs-instant"); }
      lock = true;
      setTimeout(() => { lock = false; }, instant ? 0 : 850);
    };

    const onWheel = (e) => {
      if (html.classList.contains("sdrawer-lock")) return;
      const vertical = Math.abs(e.deltaY) >= Math.abs(e.deltaX);
      const d = vertical ? e.deltaY : e.deltaX;
      if (!d) return;
      const dir = d > 0 ? 1 : -1;
      if (vertical && canScroll(panels[idx], dir)) { acc = 0; return; }
      e.preventDefault();
      if (lock) return;
      acc += d;
      clearTimeout(accTimer);
      accTimer = setTimeout(() => { acc = 0; }, 180);
      if (Math.abs(acc) > 40) { acc = 0; go(idx + dir); }
    };
    const onKey = (e) => {
      if (html.classList.contains("sdrawer-lock")) return;
      if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable]")) return;
      const p = panels[idx];
      let to = null;
      if (e.key === "ArrowRight" || e.key === "PageDown") to = idx + 1;
      else if (e.key === "ArrowLeft" || e.key === "PageUp") to = idx - 1;
      else if ((e.key === "ArrowDown" || e.key === " ") && !canScroll(p, 1)) to = idx + 1;
      else if (e.key === "ArrowUp" && !canScroll(p, -1)) to = idx - 1;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = panels.length - 1;
      if (to === null || lock) return;
      e.preventDefault();
      go(to);
    };
    const onHashLink = (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a || !track || a.pathname !== location.pathname || a.search !== location.search) return;
      const id = decodeURIComponent(a.hash.slice(1));
      const t = id && document.getElementById(id);
      if (!t || !reach(t)) return;
      e.preventDefault();
    };
    const onFocus = (e) => {
      if (!track || !track.contains(e.target)) return;
      track.parentNode.scrollLeft = 0;
      const k = panels.findIndex((p) => p.contains(e.target));
      if (k >= 0 && k !== idx) go(k, true);
    };
    const setTop = () => {
      const n = document.querySelector(".nav");
      html.style.setProperty("--hs-top", (n ? n.offsetHeight : 0) + "px");
    };

    const build = () => {
      if (track) return;
      track = document.createElement("div");
      track.className = "hs-track";
      nodes[0].parentNode.insertBefore(track, nodes[0]);
      panels = [];
      nodes.forEach((n) => {
        if (!panels.length || !n.hasAttribute("data-hs-join")) {
          const p = document.createElement("div");
          p.className = "hs-panel";
          track.appendChild(p);
          panels.push(p);
        }
        panels[panels.length - 1].appendChild(n);
      });
      ctrl = document.createElement("nav");
      ctrl.className = "hs-ctrl";
      ctrl.setAttribute("aria-label", "Page sections");
      ctrl.innerHTML =
        '<div class="hs-read"><span class="hs-count"></span><span class="hs-name"></span></div>' +
        '<div class="hs-dots">' + panels.map((p, i) => '<button type="button" class="hs-dot" data-hs-go="' + i + '" aria-label="' + labelOf(p, i).replace(/"/g, "&quot;") + '"></button>').join("") + '</div>' +
        '<div class="hs-arrows">' +
          '<button type="button" data-hs-prev aria-label="Previous section"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 6l-6 6 6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
          '<button type="button" data-hs-next aria-label="Next section"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '</div>';
      document.body.appendChild(ctrl);
      ctrl.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.hasAttribute("data-hs-prev")) go(idx - 1);
        else if (b.hasAttribute("data-hs-next")) go(idx + 1);
        else go(+b.getAttribute("data-hs-go"));
      });
      html.classList.add("hs-on");
      setTop();
      window.scrollTo(0, 0);
      window.addEventListener("wheel", onWheel, { passive: false });
      document.addEventListener("keydown", onKey);
      document.addEventListener("click", onHashLink);
      document.addEventListener("focusin", onFocus);
      window.addEventListener("resize", setTop);
      go(0, true);
      const h = location.hash.slice(1);
      const t = h && document.getElementById(h);
      if (t) requestAnimationFrame(() => reach(t, true));
    };
    const teardown = () => {
      if (!track) return;
      nodes.forEach((n) => track.parentNode.insertBefore(n, track));
      track.remove();
      ctrl.remove();
      track = ctrl = null;
      panels = [];
      html.classList.remove("hs-on");
      window.removeEventListener("wheel", onWheel);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onHashLink);
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("resize", setTop);
    };
    const sync = () => (mq.matches ? build() : teardown());
    if (mq.addEventListener) mq.addEventListener("change", sync); else mq.addListener(sync);
    sync();
  })();

  /* ---------- Living blueprint stage behind every page ---------- */
  (function () {
    const cv = document.createElement("canvas");
    cv.className = "stage";
    cv.setAttribute("aria-hidden", "true");
    document.body.prepend(cv);
    const ctx = cv.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const G = 32;
    let W = 0, H = 0, dpr = 1, traces = [], shift = 0, shiftTo = 0, last = 0, raf = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const COLORS = ["93,151,255", "0,214,255", "93,151,255", "150,190,255"];

    const makeTrace = () => {
      const cols = Math.ceil(W / G), rows = Math.ceil(H / G);
      let x = Math.floor(rnd(0, cols)) * G, y = Math.floor(rnd(2, rows - 1)) * G;
      const pts = [[x, y]];
      let horiz = Math.random() < 0.5;
      const segs = Math.floor(rnd(3, 7));
      for (let k = 0; k < segs; k++) {
        const len = Math.floor(rnd(2, 9)) * G * (Math.random() < 0.5 ? -1 : 1);
        if (horiz) x += len; else y += len;
        pts.push([x, y]);
        horiz = !horiz;
      }
      let total = 0;
      const lens = [];
      for (let k = 1; k < pts.length; k++) {
        const l = Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1]);
        lens.push(l); total += l;
      }
      return { pts, lens, total, t: 0, life: rnd(5, 9), draw: rnd(1.4, 2.6), c: pick(COLORS), pulse: Math.random() < 0.75 };
    };
    const pointAt = (tr, d) => {
      for (let k = 0; k < tr.lens.length; k++) {
        if (d <= tr.lens[k]) {
          const a = tr.pts[k], b = tr.pts[k + 1], f = tr.lens[k] ? d / tr.lens[k] : 0;
          return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, k];
        }
        d -= tr.lens[k];
      }
      const e = tr.pts[tr.pts.length - 1];
      return [e[0], e[1], tr.lens.length - 1];
    };

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 6 : W < 1200 ? 11 : 16;
      buildGrid();
      traces = Array.from({ length: n }, () => { const t = makeTrace(); t.t = rnd(0, t.life); return t; });
    };

    const grid = document.createElement("canvas");
    const gctx = grid.getContext("2d");
    const buildGrid = () => {
      grid.width = (W + G * 5) * dpr; grid.height = H * dpr;
      gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ctx = gctx, ox = 0, oX = 0, W2 = W + G * 5;
      ctx.clearRect(0, 0, W2, H);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(120,160,255,0.045)";
      ctx.beginPath();
      for (let x = ox; x < W2; x += G) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
      for (let y = 0; y < H; y += G) { ctx.moveTo(0, y + .5); ctx.lineTo(W2, y + .5); }
      ctx.stroke();
      ctx.strokeStyle = "rgba(120,160,255,0.085)";
      ctx.beginPath();
      for (let x = oX; x < W2; x += G * 5) { ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); }
      for (let y = 0; y < H; y += G * 5) { ctx.moveTo(0, y + .5); ctx.lineTo(W2, y + .5); }
      ctx.stroke();
      ctx.strokeStyle = "rgba(150,190,255,0.22)";
      ctx.beginPath();
      for (let x = oX; x < W2; x += G * 5) for (let y = 0; y < H; y += G * 5) {
        ctx.moveTo(x - 3, y + .5); ctx.lineTo(x + 4, y + .5); ctx.moveTo(x + .5, y - 3); ctx.lineTo(x + .5, y + 4);
      }
      ctx.stroke();
    };
    const drawGrid = () => {
      const off = ((shift % (G * 5)) + G * 5) % (G * 5);
      ctx.drawImage(grid, off * dpr, 0, W * dpr, H * dpr, 0, 0, W, H);
    };
    const drawTrace = (tr) => {
      const p = Math.min(1, tr.t / tr.draw);
      const fade = tr.t > tr.life - 1 ? Math.max(0, tr.life - tr.t) : 1;
      const len = tr.total * p;
      const sx = -shift * 0.35;
      ctx.save();
      ctx.translate(sx, 0);
      ctx.beginPath();
      ctx.moveTo(tr.pts[0][0], tr.pts[0][1]);
      let d = len;
      for (let k = 0; k < tr.lens.length && d > 0; k++) {
        const a = tr.pts[k], b = tr.pts[k + 1], f = Math.min(1, d / tr.lens[k]);
        ctx.lineTo(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
        d -= tr.lens[k];
      }
      ctx.lineJoin = "round";
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(" + tr.c + "," + (0.07 * fade) + ")";
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(" + tr.c + "," + (0.42 * fade) + ")";
      ctx.stroke();
      // start node and end pad
      ctx.fillStyle = "rgba(" + tr.c + "," + (0.7 * fade) + ")";
      ctx.beginPath(); ctx.arc(tr.pts[0][0], tr.pts[0][1], 2.2, 0, Math.PI * 2); ctx.fill();
      if (p >= 1) {
        const e = tr.pts[tr.pts.length - 1];
        ctx.strokeStyle = "rgba(" + tr.c + "," + (0.6 * fade) + ")";
        ctx.strokeRect(e[0] - 3.5, e[1] - 3.5, 7, 7);
      }
      // travelling pulse
      if (tr.pulse && p >= 1) {
        const q = ((tr.t - tr.draw) * 0.45) % 1;
        const pt = pointAt(tr, tr.total * q);
        const g = ctx.createRadialGradient(pt[0], pt[1], 0, pt[0], pt[1], 10);
        g.addColorStop(0, "rgba(220,240,255," + (0.95 * fade) + ")");
        g.addColorStop(0.35, "rgba(" + tr.c + "," + (0.5 * fade) + ")");
        g.addColorStop(1, "rgba(" + tr.c + ",0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 10, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    };

    const frame = (now) => {
      if (now - last < 24) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      shift += (shiftTo - shift) * Math.min(1, dt * 3.2);
      ctx.clearRect(0, 0, W, H);
      drawGrid();
      traces.forEach((tr, k) => {
        tr.t += dt;
        if (tr.t >= tr.life) traces[k] = makeTrace();
        drawTrace(tr);
      });
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && !still) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    size();
    if (still) { traces.forEach((t) => { t.t = t.draw + 0.1; t.pulse = false; }); drawGrid(); traces.forEach(drawTrace); }
    else start();
    let rT = 0;
    window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { size(); if (still) { drawGrid(); traces.forEach(drawTrace); } }, 150); });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    document.addEventListener("hs:go", (e) => { shiftTo = e.detail.i * 90; });
  })();

  /* ---------- Drawing-sheet readout in the header (wide screens) ---------- */
  (function () {
    const nav = document.querySelector(".nav__inner");
    if (!nav) return;
    const box = document.createElement("div");
    box.className = "hud-strip";
    box.setAttribute("aria-hidden", "true");
    const page = (location.pathname.split("/").pop() || "index.html").replace(".html", "").toUpperCase();
    box.innerHTML = '<span><i></i>NSN // ' + page.replace(/[^A-Z-]/g, "") + '</span><span>06°12′S 106°49′E</span><span class="hud-clock">--:--:-- WIB</span>';
    nav.appendChild(box);
    const clk = box.querySelector(".hud-clock");
    const tick = () => {
      const t = new Date(Date.now() + (new Date().getTimezoneOffset() + 420) * 60000);
      clk.textContent = [t.getHours(), t.getMinutes(), t.getSeconds()].map((v) => String(v).padStart(2, "0")).join(":") + " WIB";
    };
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- Glowing ring pointer (mouse only) ---------- */
  (function () {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return;
    const html = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ring = document.createElement("div");
    ring.className = "cur-ring";
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = '<svg viewBox="0 0 48 48"><circle class="cur-o" cx="24" cy="24" r="21"/><circle class="cur-arc" cx="24" cy="24" r="21"/><circle class="cur-i" cx="24" cy="24" r="12"/></svg>';
    const dot = document.createElement("div");
    dot.className = "cur-dot";
    dot.setAttribute("aria-hidden", "true");
    document.body.append(ring, dot);
    html.classList.add("cur-on");

    let mx = -100, my = -100, rx = -100, ry = -100, raf = 0;
    const loop = () => {
      rx += (mx - rx) * (still ? 1 : 0.22);
      ry += (my - ry) * (still ? 1 : 0.22);
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      raf = Math.abs(mx - rx) + Math.abs(my - ry) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const HOT = "a, button, [role='button'], label, select, summary, .hs-dot";
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      html.classList.add("cur-show");
      const t = e.target.closest ? e.target : null;
      html.classList.toggle("cur-hot", !!(t && t.closest(HOT)));
      html.classList.toggle("cur-text", !!(t && t.closest("input, textarea, [contenteditable]")));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener("pointerdown", () => html.classList.add("cur-down"));
    document.addEventListener("pointerup", () => html.classList.remove("cur-down"));
    document.documentElement.addEventListener("mouseleave", () => html.classList.remove("cur-show"));
  })();

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split(".")[1] || "").length;
    const dur = 1600;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = dec ? val.toFixed(dec) : Math.round(val).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            runCounter(e.target);
            cio.unobserve(e.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- Timeline interactive ---------- */
  const timeline = document.querySelector(".timeline");
  if (timeline) {
    const steps = timeline.querySelectorAll(".tl-step");
    const bar = timeline.querySelector(".timeline__progress");
    const activate = () => {
      steps.forEach((s, i) => {
        setTimeout(() => s.classList.add("on"), i * 220);
      });
      if (bar) bar.style.width = "100%";
    };
    const tio = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            activate();
            tio.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    tio.observe(timeline);

    steps.forEach((s) => {
      s.addEventListener("mouseenter", () => {
        steps.forEach((x) => x.classList.remove("hot"));
        s.classList.add("hot");
      });
    });
  }

  /* ---------- Hero particles ---------- */
  const canvas = document.getElementById("particles");
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let w, h, particles, raf;
    const COUNT = window.innerWidth < 720 ? 34 : 70;

    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    const init = () => {
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2.8 + 1.6,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x, dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(186,26,26,${0.18 * (1 - dist / 160)})`;
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.strokeStyle = `rgba(160,190,240,${0.14 * (1 - dist / 160)})`;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    resize(); init(); draw();
    window.addEventListener("resize", () => { cancelAnimationFrame(raf); resize(); init(); draw(); });
  }

  /* ---------- Hero champion products slider ---------- */
  const heroTrack = document.getElementById("heroTrack");
  if (heroTrack) {
    const slides = Array.from(heroTrack.querySelectorAll(".hero__slide"));
    const toggles = Array.from(document.querySelectorAll(".hero__tgl"));
    const prevBtn = document.getElementById("heroPrev");
    const nextBtn = document.getElementById("heroNext");
    const total = slides.length;
    let index = 0;
    let timer = null;
    const AUTOPLAY = 6000;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const render = () => {
      heroTrack.style.transform = `translateX(-${index * 100}%)`;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === index));
      toggles.forEach((t, i) => {
        const on = i === index;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
    };

    const goTo = (i) => {
      index = (i + total) % total;
      render();
    };
    const next = () => goTo(index + 1);
    const prev = () => goTo(index - 1);

    const startAuto = () => {
      if (reduceMotion) return;
      stopAuto();
      timer = setInterval(next, AUTOPLAY);
    };
    const stopAuto = () => {
      if (timer) { clearInterval(timer); timer = null; }
    };
    const restart = () => { startAuto(); };

    toggles.forEach((t) =>
      t.addEventListener("click", () => { goTo(parseInt(t.dataset.slide, 10)); restart(); })
    );
    if (nextBtn) nextBtn.addEventListener("click", () => { next(); restart(); });
    if (prevBtn) prevBtn.addEventListener("click", () => { prev(); restart(); });

    // pause on hover
    const hero = document.getElementById("hero");
    if (hero) {
      hero.addEventListener("mouseenter", stopAuto);
      hero.addEventListener("mouseleave", startAuto);
    }

    // swipe support
    let startX = 0, dragging = false;
    heroTrack.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; dragging = true; stopAuto(); }, { passive: true });
    heroTrack.addEventListener("touchend", (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); }
      startAuto();
    }, { passive: true });

    render();
    startAuto();
  }

  /* ---------- Forms (demo submit) ---------- */
  document.querySelectorAll("form[data-demo]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = form.querySelector(".form__ok");
      if (ok) ok.style.display = "block";
      form.querySelectorAll("input, textarea, select").forEach((f) => (f.value = ""));
      if (ok) setTimeout(() => ok.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    });
  });

  /* ---------- Services catalog: category filter + search (hide sections) ---------- */
  const svcSections = document.getElementById("svcSections");
  if (svcSections) {
    const sections = Array.from(svcSections.querySelectorAll(".svc-section"));
    const filterBtns = Array.from(document.querySelectorAll(".svc-filter"));
    const searchInput = document.getElementById("svcSearch");
    const emptyMsg = document.getElementById("svcEmpty");
    let activeFilter = "all";

    const apply = () => {
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      let visibleSections = 0;

      sections.forEach((section) => {
        const cat = section.dataset.category || "";
        const matchCat = activeFilter === "all" || cat === activeFilter;

        // search matches against category name + each service item's text/keywords
        const items = Array.from(section.querySelectorAll(".svc-item"));
        const heading = (section.querySelector(".section-title") || {}).textContent || "";
        let itemsMatched = 0;

        items.forEach((item) => {
          const haystack = (
            (item.dataset.keywords || "") + " " +
            (item.textContent || "") + " " + heading
          ).toLowerCase();
          const hit = q === "" || haystack.indexOf(q) !== -1;
          item.classList.toggle("is-hidden", !hit);
          if (hit) itemsMatched++;
        });

        const matchSearch = q === "" || itemsMatched > 0;
        const showSection = matchCat && matchSearch;
        section.classList.toggle("is-hidden", !showSection);
        if (showSection) visibleSections++;
      });

      if (emptyMsg) emptyMsg.classList.toggle("is-shown", visibleSections === 0);
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        activeFilter = btn.dataset.filter || "all";
        apply();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", apply);
    }

    // support deep-link like solutions.html?category=design
    const params = new URLSearchParams(window.location.search);
    const preset = params.get("category");
    if (preset) {
      const target = filterBtns.find((b) => b.dataset.filter === preset);
      if (target) target.click();
    }
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
