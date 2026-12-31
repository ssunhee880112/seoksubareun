(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 안내 메시지 */
  var toastTimer;
  function toast(msg) {
    var t = $(".toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 3200);
  }

  /* 외부 링크 */
  var labels = { booking: "네이버 예약", blog: "네이버 블로그", map: "네이버 지도" };
  $$("[data-link]").forEach(function (a) {
    var key = a.dataset.link, url = SITE.links[key];
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; return; }
    a.addEventListener("click", function (e) {
      e.preventDefault();
      toast(labels[key] + "은(는) 준비 중입니다. 031-471-7582로 전화 주세요.".replace("은(는)", key === "booking" ? "은" : "는"));
    });
  });

  /* 사진 자리 */
  function fillPhoto(box, key, caption) {
    var src = SITE.photos[key], old = $("img", box);
    if (old) old.remove();
    box.classList.toggle("has-photo", !!src);
    box.classList.toggle("is-product", /\/eq-/.test(src || ""));
    var cap = $(".ph-name", box);
    if (cap) cap.textContent = caption;
    if (src) {
      var img = new Image();
      img.src = src; img.alt = caption;
      box.prepend(img);
    }
  }
  $$("[data-photo]").forEach(function (b) { fillPhoto(b, b.dataset.photo, b.dataset.caption); });

  /* 상단 메뉴 */
  var header = $(".header"), burger = $(".burger"), nav = $(".nav");
  function onScroll() { header.classList.toggle("scrolled", scrollY > 20); }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  burger.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  $$("[data-top]").forEach(function (b) {
    b.addEventListener("click", function () { scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); });
  });

  /* 메인 비주얼 */
  var hero = $(".hero");
  if (hero) {
    var slides = $$(".slide", hero), cur = 0, timer, paused = calm;
    var num = $(".hero-num b", hero), bars = $$(".hero-bar i", hero), pause = $(".hero-pause", hero);
    var go = function (n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        s.classList.toggle("on", i === cur);
        s.setAttribute("aria-hidden", i !== cur);
      });
      bars.forEach(function (b, i) { b.classList.toggle("on", i === cur); });
      num.textContent = "0" + (cur + 1);
      clearTimeout(timer);
      if (!paused) timer = setTimeout(function () { go(cur + 1); }, 6000);
    };
    var showPause = function () {
      pause.classList.toggle("is-paused", paused);
      pause.setAttribute("aria-label", paused ? "자동 넘김 시작" : "자동 넘김 멈춤");
    };
    $(".hero-prev", hero).addEventListener("click", function () { go(cur - 1); });
    $(".hero-next", hero).addEventListener("click", function () { go(cur + 1); });
    pause.addEventListener("click", function () { paused = !paused; showPause(); go(cur); });
    swipe(hero, function (d) { go(cur + d); });
    showPause();
    go(0);
  }

  function swipe(el, fn) {
    var x = null, y;
    el.addEventListener("touchstart", function (e) { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x === null) return;
      var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) fn(dx < 0 ? 1 : -1);
      x = null;
    });
  }

  /* 화면에 들어올 때 : 숫자 카운트 */
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, end = +el.dataset.count, t0 = performance.now();
        (function step(t) {
          var p = Math.max(0, Math.min((t - t0) / 2200, 1));
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString("ko-KR");
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6, rootMargin: "0px 0px -18% 0px" }); /* 숫자가 눈에 잘 보이는 높이까지 올라왔을 때 시작 */
    $$("[data-count]").forEach(function (n) {
      n.style.minWidth = n.offsetWidth + "px"; /* 숫자가 올라가는 동안 자리가 흔들리지 않도록 */
      n.textContent = "0";
      io.observe(n);
    });
  }

  /* 의료진 약력 : 마우스 오버, 터치·키보드는 버튼 */
  $$(".doctor").forEach(function (d) {
    var b = $(".doctor-toggle", d);
    b.addEventListener("click", function () {
      var open = !d.classList.contains("open");
      d.classList.toggle("open", open);
      b.setAttribute("aria-expanded", open);
      b.textContent = open ? "약력 닫기" : "약력 보기";
    });
  });

  /* 특화센터 탭 */
  $$(".center-card").forEach(function (c) {
    var box = $(".ph", c), tabs = $$(".center-tabs button", c);
    var pick = function (t) {
      tabs.forEach(function (x) { x.setAttribute("aria-pressed", x === t); });
      fillPhoto(box, t.dataset.key, t.textContent);
    };
    tabs.forEach(function (t) { t.addEventListener("click", function () { pick(t); }); });
    pick(tabs[0]);
  });

  /* 진료안내 탭 */
  var tabs = $$(".dept-tabs [role=tab]"), stage = $(".dept-stage"), curDept = 0;
  function openDept(t, focus) {
    tabs.forEach(function (x, i) {
      var on = x === t;
      if (on) curDept = i;
      x.setAttribute("aria-selected", on);
      x.tabIndex = on ? 0 : -1;
      $("#" + x.getAttribute("aria-controls")).classList.toggle("on", on);
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { openDept(t); });
    t.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) openDept(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });
  if (stage) {
    openDept(tabs[0]);
    $$(".dept", stage).forEach(function (d) { d.hidden = false; });
    stage.classList.add("ready");
    swipe(stage, function (d) { openDept(tabs[(curDept + d + tabs.length) % tabs.length]); });
  }
  /* 상단 메뉴 '건강검진'(#checkup) : 진료안내로 이동하면서 해당 탭을 엽니다 */
  function fromHash() {
    if (!tabs.length) return;
    if (location.hash === "#checkup") openDept($("#tab-checkup"));
    if (location.hash === "#clinic") openDept(tabs[0]);
  }
  addEventListener("hashchange", fromHash);
  $$('a[href$="#checkup"], a[href$="#clinic"]').forEach(function (a) {
    a.addEventListener("click", function () { setTimeout(fromHash, 0); });
  });
  fromHash();

  /* 의료장비 */
  var equip = $(".equip");
  if (equip) {
    var items = $$(".equip-item", equip), thumbs = $$(".equip-thumbs button", equip), at = 0;
    var show = function (n) {
      at = (n + items.length) % items.length;
      items.forEach(function (x, i) { x.hidden = i !== at; });
      thumbs.forEach(function (x, i) { x.setAttribute("aria-pressed", i === at); });
      var strip = thumbs[at].parentNode;
      strip.scrollTo({ left: thumbs[at].offsetLeft - strip.clientWidth / 2 + thumbs[at].clientWidth / 2, behavior: calm ? "auto" : "smooth" });
    };
    thumbs.forEach(function (t, i) { t.addEventListener("click", function () { show(i); }); });
    $(".equip-prev", equip).addEventListener("click", function () { show(at - 1); });
    $(".equip-next", equip).addEventListener("click", function () { show(at + 1); });
    swipe($(".equip-stage", equip), function (d) { show(at + d); });
    show(0);
  }

  /* 병원 둘러보기 */
  var tour = $(".tour");
  if (tour) {
    var rooms = [["lobby", "로비"], ["waiting", "대기실"], ["endoRoom", "내시경실"], ["ivRoom", "1인 수액실"]];
    var big = $(".tour-main", tour), name = $(".tour-name", tour), small = $$(".tour-thumbs button", tour), r = 0;
    var view = function (n) {
      r = (n + rooms.length) % rooms.length;
      fillPhoto(big, rooms[r][0], rooms[r][1]);
      name.textContent = rooms[r][1];
      small.forEach(function (b, i) {
        var k = (r + i + 1) % rooms.length;
        fillPhoto(b, rooms[k][0], rooms[k][1]);
        b.dataset.to = k;
        b.setAttribute("aria-label", rooms[k][1] + " 보기");
      });
    };
    small.forEach(function (b) { b.addEventListener("click", function () { view(+b.dataset.to); }); });
    $(".tour-prev", tour).addEventListener("click", function () { view(r - 1); });
    $(".tour-next", tour).addEventListener("click", function () { view(r + 1); });
    view(0);
  }

  /* 스크롤 등장 모션 : 스크롤 위치를 3초에 걸쳐 부드럽게 따라가며 차례로 나타남
     steps = [대상들, 시작시각, 간격, 가로이동, 세로이동] */
  function reveal(trigger, steps, line) { /* line : 화면의 어느 높이에서 시작할지 (기본 가운데 0.5) */
    var sec = $(trigger), parts = [], LEN = 0.8, total = 0;
    if (!sec) return;
    steps.forEach(function (s) {
      s[0].forEach(function (el, i) {
        var at = s[1] + i * s[2];
        parts.push([el, at, s[3], s[4]]);
        total = Math.max(total, at + LEN);
      });
    });
    var now = 0, from = 0, goal = 0, t0 = 0, running = false;
    var draw = function () {
      var narrow = innerWidth <= 1100; /* 한 줄로 쌓이는 화면에서는 좌우 대신 아래에서 */
      parts.forEach(function (p) {
        var k = Math.max(0, Math.min((now * total - p[1]) / LEN, 1)), rest = (1 - k) * (1 - k);
        var x = narrow ? 0 : p[2], y = narrow && p[2] ? 30 : p[3];
        p[0].style.opacity = rest ? 1 - rest : "";
        p[0].style.translate = rest ? x * rest + "px " + y * rest + "px" : "";
      });
    };
    var tick = function (t) {
      var p = Math.max(0, Math.min((t - t0) / 3000, 1));
      now = p === 1 ? goal : from + (goal - from) * (1 - Math.pow(1 - p, 4));
      draw();
      running = p < 1;
      if (running) requestAnimationFrame(tick);
    };
    var aim = function () {
      var r = sec.getBoundingClientRect(), h = Math.min(r.height, 900); /* 긴 영역도 제때 선명해지도록 */
      var g = Math.max(0, Math.min((innerHeight * (line || 0.5) - r.top + h * 0.1) / (h * 0.3), 1));
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) g = 1;
      if (g === goal) return;
      goal = g; from = now; t0 = performance.now();
      if (!running) { running = true; requestAnimationFrame(tick); }
    };
    addEventListener("scroll", aim, { passive: true });
    addEventListener("resize", aim);
    draw();
    aim();
  }
  function shuffle(a) {
    return a.map(function (v) { return [Math.random(), v]; }).sort(function (p, q) { return p[0] - q[0]; }).map(function (p) { return p[1]; });
  }
  if (!calm) {
    var head = function (s) { return $$(s + " .sec-head > *"); };
    reveal(".intro", [[$$(".intro-lead > *"), 0, 0.12, -50, 0], [$$(".letter"), 0.2, 0, 50, 0]]);
    reveal(".cards", [[$$(".cards > .card"), 0, 0.2, 0, 50]], 0.85);
    reveal("#doctors", [[head("#doctors"), 0, 0.2, 0, 30], [$$(".doctor").slice(0, 1), 0.2, 0, -50, 0], [$$(".doctor").slice(1), 0.2, 0, 50, 0]]);
    reveal("#center", [[head("#center"), 0, 0.2, 0, 30], [$$(".center-card"), 0.3, 0.2, 0, 50]]);
    reveal("#clinic", [[head("#clinic").reverse(), 0, 0.2, 0, 30], [shuffle(tabs), 0.2, 0.1, 0, 50], [$$(".dept-stage"), 0.4, 0, 0, 30]]);
    reveal("#equipment", [[head("#equipment"), 0, 0.2, 0, 30], [$$(".equip-stage"), 0.2, 0, 0, 30], [shuffle($$(".equip-thumbs button")), 0.4, 0.1, 0, 50]]);
    reveal("#tour", [[head("#tour"), 0, 0.2, 0, 30], [$$(".tour-main"), 0.2, 0, -50, 0], [$$(".tour-body > *"), 0.2, 0.2, 50, 0]]);
    reveal("#location", [[$$(".loc-info > *"), 0, 0.1, -50, 0], [$$(".loc-map"), 0, 0, 50, 0]]);
  }
})();
