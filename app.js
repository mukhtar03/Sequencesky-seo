(function () {
  // Fast Intro (auto-closes smoothly, instant on button tap)
  const intro = document.getElementById("introOverlay");
  const enterBtn = document.getElementById("enterStageBtn");
  if (intro) {
    const close = () => intro.classList.add("hidden");
    if (enterBtn) enterBtn.addEventListener("click", close);
    setTimeout(close, 1500);
  }

  // Mobile Menu Drawer
  const mBtn = document.getElementById("mobileMenuBtn");
  const mDrawer = document.getElementById("mobileDrawer");
  if (mBtn && mDrawer) {
    mBtn.addEventListener("click", () => mDrawer.classList.toggle("open"));
  }

  // Pointer eye tracking on mini-orbs and floating companion
  const tracked = Array.from(document.querySelectorAll(".mini-orb, .comp-eye"));
  window.addEventListener("pointermove", (e) => {
    const rx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
    const ry = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    tracked.forEach((el) => {
      el.style.setProperty("--eye-x", (rx * 2.2).toFixed(1) + "px");
      el.style.setProperty("--eye-y", (ry * 1.8).toFixed(1) + "px");
    });
  }, { passive: true });

  // Smooth scroll zoom-in / zoom-out on hero avatar + sway on companion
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

  // Hero 3 Agent Expression / Switch Buttons
  document.querySelectorAll(".expr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (window.setAgentMood) window.setAgentMood(btn.dataset.mood);
    });
  });

  // Hero Prompt Launcher
  const launch = document.getElementById("activateAgentBtn");
  const inp = document.getElementById("heroPromptInput");
  if (launch && inp) {
    launch.addEventListener("click", () => {
      const target = inp.value.trim() || "sequencesky.com";
      window.location.href = "console.html?target=" + encodeURIComponent(target);
    });
  }

  // BYOK Modal
  const modal = document.getElementById("byokModal");
  document.querySelectorAll("[data-open-byok]").forEach((b) => b.addEventListener("click", () => modal && modal.classList.add("open")));
  document.querySelectorAll("[data-close-byok]").forEach((b) => b.addEventListener("click", () => modal && modal.classList.remove("open")));
  const saveBtn = document.getElementById("saveByokBtn");
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const k = document.getElementById("byokKeyInput").value.trim();
      const p = document.getElementById("byokProvider").value;
      if (k) localStorage.setItem("sequencesky_byok", JSON.stringify({ provider: p, key: k }));
      document.getElementById("byokStatus").textContent = k ? `Saved locally (${p})` : "Free One-Click Mode active";
      setTimeout(() => modal && modal.classList.remove("open"), 550);
    });
  }
})();
