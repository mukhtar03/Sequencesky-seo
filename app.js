(function () {
  // Always reset leaving state when navigating back
  window.addEventListener("pageshow", () => document.body.classList.remove("page-leaving"));

  // Cinematic 3D Intro
  const intro = document.getElementById("introOverlay");
  const enterBtn = document.getElementById("enterStageBtn");
  if (intro) {
    const closeIntro = () => intro.classList.add("hidden");
    if (enterBtn) enterBtn.addEventListener("click", closeIntro);
    setTimeout(closeIntro, 2400);
  }

  // Mobile Menu Drawer
  const mBtn = document.getElementById("mobileMenuBtn");
  const mDrawer = document.getElementById("mobileDrawer");
  if (mBtn && mDrawer) {
    mBtn.addEventListener("click", () => mDrawer.classList.toggle("open"));
  }

  // Safe, never-stuck page transition
  document.querySelectorAll("a[data-nav]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#")) return;
      e.preventDefault();
      document.body.classList.add("page-leaving");
      setTimeout(() => { window.location.href = href; }, 190);
    });
  });

  // Hero 3D transparent robot pointer tilt + scroll reaction
  const heroWrap = document.getElementById("heroAvatarWrap");
  const heroGlow = document.getElementById("heroGlow");
  const moodLabel = document.getElementById("agentMoodLabel");
  let active = false;
  if (heroWrap) {
    window.addEventListener("pointermove", (e) => {
      const r = heroWrap.getBoundingClientRect();
      const rx = Math.max(-16, Math.min(16, (e.clientY - (r.top + r.height / 2)) / 24));
      const ry = Math.max(-20, Math.min(20, (e.clientX - (r.left + r.width / 2)) / 20));
      heroWrap.style.transform = `rotateX(${-rx}deg) rotateY(${ry}deg)`;
    }, { passive: true });
    heroWrap.addEventListener("pointerdown", () => {
      active = !active;
      if (heroGlow) heroGlow.style.background = active
        ? "radial-gradient(circle, rgba(16,185,129,0.38) 0%, rgba(52,211,153,0.14) 48%, transparent 72%)"
        : "radial-gradient(circle, rgba(76,57,224,0.28) 0%, rgba(16,185,129,0.12) 45%, transparent 72%)";
      if (moodLabel) moodLabel.textContent = active ? "Active · Autonomous Mode" : "Calm · Tap Sky to Activate";
    });
  }

  // Autonomous scroll motion for floating companion avatar
  const comp = document.getElementById("skyCompanion");
  if (comp) {
    window.addEventListener("scroll", () => {
      const y = window.scrollY || 0;
      const sway = Math.sin(y / 120) * 14;
      const rot = Math.cos(y / 120) * 8;
      comp.style.transform = `translate3d(${sway}px, ${Math.min(0, -y * 0.04)}px, 0) rotate(${rot}deg)`;
    }, { passive: true });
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
      setTimeout(() => modal && modal.classList.remove("open"), 600);
    });
  }

  // Hero launch button
  const launch = document.getElementById("activateAgentBtn");
  const inp = document.getElementById("heroPromptInput");
  if (launch && inp) {
    launch.addEventListener("click", () => {
      const target = inp.value.trim() || "sequencesky.com";
      window.location.href = "console.html?target=" + encodeURIComponent(target);
    });
  }
})();
