(function () {
  "use strict";
  var root = document.documentElement;

  /* respect reduced motion for the SVG ornaments */
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("svg").forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
  }

  /* mobile menu */
  var btn = document.querySelector(".menu-btn");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "Close" : "Menu";
  }
  if (btn) {
    btn.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
    document.querySelectorAll(".links a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); btn.focus(); }
    });
  }

  /* solutions page: mark the area currently in view */
  var sub = document.querySelectorAll(".subnav a");
  if (sub.length && "IntersectionObserver" in window) {
    var map = {};
    sub.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        sub.forEach(function (a) { a.classList.remove("on"); });
        var a = map[en.target.id];
        if (a) {
          a.classList.add("on");
          var bar = a.parentNode;
          bar.scrollLeft = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2;
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) so.observe(el);
    });
  }

  /* contact form: preselect area from ?area=, demo submit */
  var form = document.getElementById("form");
  if (form) {
    var area = document.getElementById("f-area");
    var q = new URLSearchParams(location.search).get("area");
    if (q && area) {
      for (var i = 0; i < area.options.length; i++) {
        if (area.options[i].value === q) { area.selectedIndex = i; break; }
      }
    }
    var ok = document.getElementById("ok");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("f-name");
      var email = document.getElementById("f-email");
      ok.style.display = "block";
      if (!name.value.trim()) { ok.textContent = "Please enter your name."; name.focus(); return; }
      if (!/^\S+@\S+\.\S+$/.test(email.value)) { ok.textContent = "Please enter a valid work email."; email.focus(); return; }
      ok.textContent = "Thank you, " + name.value.trim() + ". We have received your message and will reply within one business day.";
      form.reset();
    });
  }

  var y = document.getElementById("yr");
  if (y) y.textContent = new Date().getFullYear();
})();
