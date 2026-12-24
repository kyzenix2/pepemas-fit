(() => {
  "use strict";
  const cfg = window.PEPEMAS_CONFIG || {};
  const CA = cfg.ca || "0x419864f378B30Ddf2B6b97e396022DD476515dF6";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Wire verified links from config (fallbacks are already in the HTML)
  const linkMap = {
    "[data-uniswap-link]": cfg.uniswapUrl,
    "[data-dex-link]": cfg.dexscreenerUrl,
    "[data-etherscan-link]": cfg.etherscanUrl,
    "[data-x-link]": cfg.xUrl
  };
  Object.entries(linkMap).forEach(([sel, url]) => {
    if (!url) return;
    document.querySelectorAll(sel).forEach((a) => a.setAttribute("href", url));
  });
  document.querySelectorAll("[data-ca-text]").forEach((el) => { el.textContent = CA; });

  // Mobile menu
  const menuBtn = document.getElementById("menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (menuBtn && mobileMenu) {
    const setOpen = (open) => {
      mobileMenu.hidden = !open;
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menuBtn.addEventListener("click", () => setOpen(mobileMenu.hidden));
    mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  // Copy CA
  const toast = document.getElementById("toast");
  let toastTimer;
  const showToast = () => {
    if (!toast) return;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
  };
  const fallbackCopy = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  };
  document.querySelectorAll("[data-copy-ca]").forEach((btn) => {
    const label = btn.querySelector(".copy-label");
    let timer;
    btn.addEventListener("click", async () => {
      let ok = false;
      try {
        if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(CA); ok = true; }
        else ok = fallbackCopy(CA);
      } catch (_) { ok = fallbackCopy(CA); }
      btn.classList.add("is-copied");
      if (label) label.textContent = "COPIED!";
      showToast();
      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.classList.remove("is-copied");
        if (label) label.textContent = "COPY CA";
      }, 1600);
    });
  });

  // Scroll reveal
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // Snow / bokeh particles
  const canvas = document.getElementById("snow");
  
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, particles = [];
    const count = () => Math.round(Math.min(140, Math.max(40, (w * h) / 16000)));
    const make = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: Math.random() * 2.2 + 0.6,
      vy: Math.random() * 0.5 + 0.25,
      vx: (Math.random() - 0.5) * 0.3,
      a: Math.random() * 0.5 + 0.2,
      bokeh: Math.random() < 0.08,
      hue: Math.random() < 0.75 ? 0 : 1,
      p: Math.random() * Math.PI * 2
    });
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = count();
      particles = Array.from({ length: n }, () => make(true));
    };
    let t = 0;
    const draw = () => {
      t += 0.01;
      ctx.clearRect(0, 0, w, h);
      const speed = 1;
      particles.forEach((p) => {
        p.y += p.vy * speed;
        p.x += p.vx + Math.sin(t + p.p) * 0.25;
        if (p.y > h + 12) { Object.assign(p, make(false)); }
        if (p.x < -12) p.x = w + 12; else if (p.x > w + 12) p.x = -12;
        ctx.beginPath();
        if (p.bokeh) {
          const col = "255,196,130";
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
          g.addColorStop(0, "rgba(" + col + "," + (p.a * 0.5) + ")");
          g.addColorStop(1, "rgba(" + col + ",0)");
          ctx.fillStyle = g;
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        } else {
          ctx.fillStyle = "rgba(240,246,255," + p.a + ")";
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        }
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    requestAnimationFrame(draw);
  }

  // Christmas countdown (Dec 25)
  const cd = document.getElementById("countdown");
  if (cd) {
    const tick = () => {
      const now = new Date();
      let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
      if (now > new Date(now.getFullYear(), 11, 25, 23, 59, 59)) target = new Date(now.getFullYear() + 1, 11, 25);
      const diff = target - now;
      if (diff <= 0) { cd.textContent = "Merry Christmas"; return; }
      const d = Math.floor(diff / 86400000);
      const hh = Math.floor((diff % 86400000) / 3600000);
      const mm = Math.floor((diff % 3600000) / 60000);
      cd.textContent = String(d).padStart(2, "0") + "d " + String(hh).padStart(2, "0") + "h " + String(mm).padStart(2, "0") + "m";
    };
    tick();
    setInterval(tick, 30000);
  }
})();
