/* Grotta Resort · Guest Wi-Fi — small, dependency-free script. */
(function () {
  var config = window.PORTAL_CONFIG || { mode: "demo", timeoutMs: 15000 };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Wi-Fi connection ---------- */
  var card = document.getElementById("connect");
  var form = card.querySelector("form");
  var button = form.querySelector("button");
  var label = card.querySelector(".btn__label");
  var statusText = card.querySelector(".status__text");
  var gwError = card.querySelector(".gw-error");

  // MikroTik swaps $(…) for real values. If they are still there, we are not on the gateway.
  var onGateway = form.getAttribute("action").indexOf("$(") === -1;

  function setState(state, message, buttonText) {
    card.setAttribute("data-state", state);
    statusText.textContent = message;
    if (buttonText) label.textContent = buttonText;
    button.disabled = state === "loading" || state === "success";
  }

  // Show an error sent back by the router (e.g. trial expired).
  var routerError = gwError.textContent.trim();
  if (onGateway && routerError) {
    gwError.hidden = false;
    setState("error", "Could not connect", "Try again");
  }

  form.addEventListener("submit", function (event) {
    var params = new URLSearchParams(location.search);

    if (config.mode !== "mikrotik") {
      // Demo mode: preview every state without a real gateway.
      event.preventDefault();
      setState("loading", "Connecting…");
      setTimeout(function () {
        if (params.get("demo") === "error") {
          setState("error", "Session expired — please reconnect to Grotta Wi-Fi", "Try again");
        } else {
          setState("success", "Connected · Enjoy your stay", "You're online");
        }
      }, 1800);
      return;
    }

    if (!onGateway) {
      // Production mode, but the page was not opened by the router.
      event.preventDefault();
      setState("error", "Please join the Grotta Wi-Fi network first, then reopen this page", "Try again");
      return;
    }

    // Real login: let the browser submit the form to the router (most reliable in captive mini-browsers).
    gwError.hidden = true;
    setState("loading", "Connecting…");
    setTimeout(function () {
      setState("error", "The network is not responding. Please try again", "Try again");
    }, config.timeoutMs);
  });

  /* ---------- 2. Missing photos fall back to the gradient ---------- */
  document.querySelectorAll("img[data-fallback]").forEach(function (img) {
    function hide() { (img.closest(".shot") || img.parentNode).classList.add("is-missing"); img.style.display = "none"; }
    if (img.complete && img.naturalWidth === 0) hide();
    img.addEventListener("error", hide);
  });

  /* ---------- 3. Garden lights across the hero ---------- */
  var svg = document.querySelector(".lights");
  var ns = "http://www.w3.org/2000/svg";
  // Two swags of string lights, each a quadratic curve: [start, control, end]
  [[[-20, 4], [250, 120], [500, 2]], [[500, 2], [750, 120], [1020, 4]]].forEach(function (c, s) {
    var path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M" + c[0] + " Q" + c[1] + " " + c[2]);
    svg.appendChild(path);
    for (var i = 1; i < 12; i++) {
      var t = i / 12, u = 1 - t;
      var x = u * u * c[0][0] + 2 * u * t * c[1][0] + t * t * c[2][0];
      var y = u * u * c[0][1] + 2 * u * t * c[1][1] + t * t * c[2][1];
      var bulb = document.createElementNS(ns, "ellipse");
      bulb.setAttribute("class", "bulb");
      bulb.setAttribute("cx", x.toFixed(1));
      bulb.setAttribute("cy", (y + 5).toFixed(1));
      bulb.setAttribute("rx", "2.2");
      bulb.setAttribute("ry", "3.4");
      bulb.style.animationDelay = ((i * 0.73 + s) % 4).toFixed(2) + "s";
      svg.appendChild(bulb);
    }
  });

  /* ---------- 4. Reveal on scroll + floating connect button ---------- */
  var fab = document.querySelector(".fab");
  if ("IntersectionObserver" in window) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll("[data-reveal]").forEach(function (el) { revealer.observe(el); });

    new IntersectionObserver(function (entries) {
      fab.classList.toggle("show", !entries[0].isIntersecting && card.getAttribute("data-state") !== "success");
    }).observe(card);
  } else {
    document.querySelectorAll("[data-reveal]").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 5. Floating gold particles (skipped for reduced motion) ---------- */
  var canvas = document.querySelector(".hero__particles");
  if (reduceMotion || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var motes = [], w, h, running = true;

  function resize() {
    w = canvas.offsetWidth; h = canvas.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function mote() {
    return { x: Math.random() * w, y: h + Math.random() * h, r: Math.random() * 1.6 + 0.4,
             vy: Math.random() * 0.25 + 0.08, sway: Math.random() * 6.28, a: Math.random() * 0.5 + 0.2 };
  }
  resize();
  for (var i = 0; i < (w < 600 ? 28 : 55); i++) { var m = mote(); m.y = Math.random() * h; motes.push(m); }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    motes.forEach(function (m, idx) {
      m.y -= m.vy; m.sway += 0.01;
      var x = m.x + Math.sin(m.sway) * 12;
      if (m.y < -10) motes[idx] = mote();
      ctx.beginPath();
      ctx.arc(x, m.y, m.r, 0, 6.28);
      ctx.fillStyle = "rgba(233, 205, 140," + (m.a * Math.min(1, m.y / (h * 0.4))).toFixed(3) + ")";
      ctx.shadowBlur = 8; ctx.shadowColor = "rgba(233, 205, 140, .8)";
      ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  frame();

  window.addEventListener("resize", resize);
  // Pause when the hero is off screen or the tab is hidden, to save battery.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var visible = entries[0].isIntersecting && !document.hidden;
      if (visible && !running) { running = true; frame(); } else if (!visible) running = false;
    }).observe(canvas);
  }
})();
