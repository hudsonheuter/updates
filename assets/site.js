(function () {
  "use strict";

  function parseDay(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function relDays(d) {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    var n = Math.round((t - d) / 86400000);
    if (n <= 0) return "today";
    if (n === 1) return "yesterday";
    if (n < 7) return n + " days ago";
    if (n < 14) return "last week";
    if (n < 60) return Math.floor(n / 7) + " weeks ago";
    return Math.floor(n / 30) + " months ago";
  }
  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  // "Last update 3 days ago"
  var last = document.getElementById("last-update");
  if (last) { var ld = parseDay(last.dataset.date); if (ld) last.textContent = relDays(ld); }

  // "Day 94 since move-in"
  var moveIn = parseDay(document.body.dataset.moveIn);
  var posts = Array.prototype.slice.call(document.querySelectorAll(".post"));
  if (moveIn) posts.forEach(function (p) {
    var d = parseDay(p.dataset.date);
    if (!d) return;
    var n = Math.floor((d - moveIn) / 86400000) + 1;
    if (n > 0) p.querySelector(".count").textContent = "Day " + n + " since move-in";
  });

  // "New" tag on posts this browser hasn't seen before
  var seenRaw = store("seenPosts"), seen = null;
  try { seen = seenRaw ? JSON.parse(seenRaw) : null; } catch (e) { seen = null; }
  if (Array.isArray(seen)) posts.forEach(function (p) {
    if (seen.indexOf(p.dataset.id) === -1) {
      var chip = document.createElement("span");
      chip.className = "chip-new"; chip.textContent = "New";
      p.querySelector(".post-date").appendChild(chip);
    }
  });
  store("seenPosts", JSON.stringify(posts.map(function (p) { return p.dataset.id; })));

  // Photo viewer
  var box = document.createElement("div");
  box.className = "lightbox"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Photo");
  box.innerHTML = '<img alt=""><div class="lb-count"></div>' +
    '<button class="lb-btn lb-close" type="button" aria-label="Close">×</button>' +
    '<button class="lb-btn lb-prev" type="button" aria-label="Previous photo">‹</button>' +
    '<button class="lb-btn lb-next" type="button" aria-label="Next photo">›</button>';
  document.body.appendChild(box);
  var img = box.querySelector("img"), count = box.querySelector(".lb-count");
  var prev = box.querySelector(".lb-prev"), next = box.querySelector(".lb-next");
  var list = [], idx = 0, opener = null;

  function show() {
    img.src = list[idx];
    count.textContent = list.length > 1 ? (idx + 1) + " / " + list.length : "";
  }
  function step(d) { if (list.length > 1) { idx = (idx + d + list.length) % list.length; show(); } }
  function open(srcs, i, from) {
    list = srcs; idx = i; opener = from;
    prev.hidden = next.hidden = srcs.length < 2;
    show(); box.hidden = false; document.body.style.overflow = "hidden";
    box.querySelector(".lb-close").focus();
  }
  function close() {
    box.hidden = true; img.removeAttribute("src"); document.body.style.overflow = "";
    if (opener) opener.focus();
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".ph");
    if (!btn) return;
    var group = Array.prototype.slice.call(btn.parentNode.querySelectorAll(".ph"));
    open(group.map(function (b) { return b.dataset.src; }), group.indexOf(btn), btn);
  });
  box.addEventListener("click", function (e) { if (e.target === box) close(); });
  box.querySelector(".lb-close").addEventListener("click", close);
  prev.addEventListener("click", function () { step(-1); });
  next.addEventListener("click", function () { step(1); });
  document.addEventListener("keydown", function (e) {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });
  var sx = null;
  box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    sx = null;
  });
})();
