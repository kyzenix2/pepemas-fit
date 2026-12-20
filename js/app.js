(function () {
  const cfg = window.PEPEMAS_CONFIG || {};
  const CA = cfg.ca || "0xe84bA5b5Fc92B2db9FfE73E92bC066870a830A80";

  // 1. Copy CA buttons (ALWAYS display "COPY CA", switching to "COPIED!" on click)
  const toast = document.getElementById("copy-toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  async function copyCA(btn) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(CA);
      } else {
        const ta = document.createElement("textarea");
        ta.value = CA;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
    } catch (_) {}

    const label = btn.querySelector("[data-copy-label]");
    if (label) label.textContent = "COPIED!";
    btn.classList.add("is-copied");
    showToast("Ethereum CA copied: " + CA.slice(0, 10) + "..." + CA.slice(-6));

    setTimeout(() => {
      if (label) label.textContent = "COPY CA";
      btn.classList.remove("is-copied");
    }, 1800);
  }

  document.querySelectorAll("[data-copy-ca]").forEach((btn) => {
    const label = btn.querySelector("[data-copy-label]");
    if (label) label.textContent = "COPY CA";
    btn.addEventListener("click", () => copyCA(btn));
  });

  // 2. Christmas 2026 Countdown
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");

  function updateCountdown() {
    const now = new Date();
    let target = new Date(Date.UTC(now.getUTCFullYear(), 11, 25, 0, 0, 0));
    if (now > target) {
      target = new Date(Date.UTC(now.getUTCFullYear() + 1, 11, 25, 0, 0, 0));
    }
    const diff = Math.max(0, target - now);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    if (cdDays) cdDays.textContent = String(d).padStart(2, "0") + "d";
    if (cdHours) cdHours.textContent = String(h).padStart(2, "0") + "h";
    if (cdMins) cdMins.textContent = String(m).padStart(2, "0") + "m";
  }
  updateCountdown();
  setInterval(updateCountdown, 30000);

  // 3. Interactive Snowglobe Canvas + Shake Burst
  const canvas = document.getElementById("snow-canvas");
  const stage = document.getElementById("snowglobe-stage");
  const shakeBtn = document.getElementById("shake-btn");
  const shakeCounter = document.getElementById("shake-counter");
  const globeQuip = document.getElementById("globe-quip");
  const burstLayer = document.getElementById("star-burst-layer");

  const quips = [
    "Green candles under the tree.",
    "Ugly sweater zipped, sleigh fueled.",
    "North Pole routed to Ethereum Mainnet.",
    "Santa took the night off — Pepe took over.",
    "Fairy lights lit. Fresh snow falling.",
    "Verified ERC-20 holiday cheer."
  ];

  let shakes = 0;
  let stormBoost = 0;

  if (canvas && stage) {
    const ctx = canvas.getContext("2d");
    let flakes = [];

    function resizeCanvas() {
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(300, Math.round(rect.width));
      canvas.height = Math.max(300, Math.round(rect.height));
    }

    function initFlakes() {
      flakes = Array.from({ length: 68 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.4 + Math.random() * 2.8,
        vy: 0.45 + Math.random() * 1.0,
        vx: (Math.random() - 0.5) * 0.6,
        alpha: 0.45 + Math.random() * 0.5
      }));
    }

    resizeCanvas();
    initFlakes();
    window.addEventListener("resize", resizeCanvas);

    function drawSnow() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const speedMult = 1 + stormBoost * 2.6;
      for (const f of flakes) {
        f.y += f.vy * speedMult;
        f.x += (f.vx + Math.sin(f.y * 0.02) * 0.35) * speedMult;
        if (f.y > canvas.height + 6) {
          f.y = -6;
          f.x = Math.random() * canvas.width;
        }
        if (f.x < -6) f.x = canvas.width + 6;
        if (f.x > canvas.width + 6) f.x = -6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 250, 240, " + f.alpha.toFixed(2) + ")";
        ctx.fill();
      }
      if (stormBoost > 0) stormBoost = Math.max(0, stormBoost - 0.015);
      requestAnimationFrame(drawSnow);
    }
    requestAnimationFrame(drawSnow);
  }

  function spawnStars() {
    if (!burstLayer) return;
    for (let i = 0; i < 10; i++) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 16 16");
      svg.setAttribute("class", "burst-star");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("fill", "currentColor");
      path.setAttribute("d", "M8 0l2.1 5.9L16 8l-5.9 2.1L8 16l-2.1-5.9L0 8l5.9-2.1z");
      svg.appendChild(path);

      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
      const dist = 65 + Math.random() * 85;
      svg.style.left = "50%";
      svg.style.top = "48%";
      svg.style.setProperty("--tx", Math.round(Math.cos(angle) * dist) + "px");
      svg.style.setProperty("--ty", Math.round(Math.sin(angle) * dist) + "px");
      burstLayer.appendChild(svg);
      setTimeout(() => svg.remove(), 950);
    }
  }

  function triggerShake() {
    shakes += 1;
    stormBoost = 1;
    if (shakeCounter) shakeCounter.textContent = "SHAKES: " + shakes;
    if (globeQuip) globeQuip.textContent = quips[shakes % quips.length];
    if (stage) {
      stage.classList.remove("is-shaking");
      void stage.offsetWidth;
      stage.classList.add("is-shaking");
    }
    spawnStars();
  }

  if (stage) {
    stage.addEventListener("click", triggerShake);
    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerShake();
      }
    });
  }
  if (shakeBtn) shakeBtn.addEventListener("click", triggerShake);

  // 4. Interactive Santa Rally Candle Meter
  const candles = Array.from(document.querySelectorAll("[data-candle]"));
  const stokeBtn = document.getElementById("stoke-btn");
  const resetCandlesBtn = document.getElementById("reset-candles-btn");
  const meterStatus = document.getElementById("meter-status");

  const meterLabels = [
    "CHILLY CHIMNEY",
    "WARMING UP",
    "UGLY SWEATER GLOW",
    "COZY FIREPLACE",
    "FAIRY LIGHTS ON",
    "SLEIGH ACCELERATING",
    "CHIMNEY BREAKOUT",
    "FULL SANTA RALLY"
  ];

  let litCount = 3;

  function renderCandles() {
    candles.forEach((col, idx) => {
      col.classList.toggle("is-lit", idx < litCount);
    });
    if (meterStatus) meterStatus.textContent = meterLabels[litCount] || "FULL SANTA RALLY";
  }

  if (stokeBtn) {
    stokeBtn.addEventListener("click", () => {
      litCount = litCount >= candles.length ? 1 : litCount + 1;
      renderCandles();
    });
  }

  if (resetCandlesBtn) {
    resetCandlesBtn.addEventListener("click", () => {
      litCount = 3;
      renderCandles();
    });
  }

  // 5. Interactive Poster Stamp Selector
  const posterStamp = document.getElementById("poster-stamp");
  const stampButtons = Array.from(document.querySelectorAll("[data-stamp]"));
  stampButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      stampButtons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      if (posterStamp) {
        posterStamp.textContent = btn.getAttribute("data-stamp") || "GREEN CANDLES ONLY";
        posterStamp.style.transform = "rotate(" + (Math.random() > 0.5 ? "4deg" : "-3deg") + ") scale(1.06)";
        setTimeout(() => {
          posterStamp.style.transform = "rotate(4deg) scale(1)";
        }, 160);
      }
    });
  });
})();
