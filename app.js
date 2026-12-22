// SequenceSky SEO — Safe App Interactions + Auto-Load Unified Auth & Settings Hub
(function () {
  // Auto-load auth-db.js on any page (like index.html) that doesn't include it yet
  if (!window.SequenceSkyAuth && !document.querySelector('script[src*="auth-db.js"]')) {
    const s = document.createElement("script");
    s.src = "auth-db.js?v=12";
    s.onload = () => { if (window.SequenceSkyAuth) window.SequenceSkyAuth.mount(); };
    document.head.appendChild(s);
  }

  const intro = document.getElementById("introOverlay");
  const enterBtn = document.getElementById("enterStageBtn");
  if (intro) {
    const close = () => intro.classList.add("hidden");
    if (enterBtn) enterBtn.addEventListener("click", close);
    setTimeout(close, 1500);
  }

  const mBtn = document.getElementById("mobileMenuBtn");
  const mDrawer = document.getElementById("mobileDrawer");
  if (mBtn && mDrawer) {
    mBtn.addEventListener("click", () => mDrawer.classList.toggle("open"));
  }

  const tracked = Array.from(document.querySelectorAll(".mini-orb, .comp-eye"));
  window.addEventListener("pointermove", (e) => {
    const rx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
    const ry = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    tracked.forEach((el) => {
      el.style.setProperty("--eye-x", (rx * 2.2).toFixed(1) + "px");
      el.style.setProperty("--eye-y", (ry * 1.8).toFixed(1) + "px");
    });
  }, { passive: true });

  const heroCanvas = document.getElementById("agentCanvas");
  const comp = document.getElementById("skyCompanion");
  window.addEventListener("scroll", () => {
    const y = window.scrollY || 0;
    if (heroCanvas) {
      const s = Math.max(0.86, Math.min(1.12, 1 + Math.sin(y / 220) * 0.1));
      heroCanvas.style.transform = `scale(${s.toFixed(3)})`;
    }
    if (comp) {
      const sway = Math.sin(y / 120) * 10;
      comp.style.transform = `translate3d(${sway.toFixed(1)}px, 0, 0)`;
    }
  }, { passive: true });

  document.querySelectorAll(".expr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (window.setAgentMood) window.setAgentMood(btn.dataset.mood);
    });
  });

  const launch = document.getElementById("activateAgentBtn");
  const inp = document.getElementById("heroPromptInput");
  if (launch && inp) {
    launch.addEventListener("click", () => {
      const target = inp.value.trim() || "sequencesky.com";
      window.location.href = "console.html?target=" + encodeURIComponent(target);
    });
  }

  try { localStorage.removeItem("sequencesky_byok"); } catch {}
})();
