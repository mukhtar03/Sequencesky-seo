(function () {
  window.addEventListener("pageshow", () => document.body.classList.remove("page-leaving"));

  // Instant zero-lag intro
  const intro = document.getElementById("introOverlay");
  const enterBtn = document.getElementById("enterStageBtn");
  if (intro) {
    const close = () => intro.classList.add("hidden");
    if (enterBtn) enterBtn.addEventListener("click", close);
    setTimeout(close, 1600);
  }

  // Mobile Menu Drawer
  const mBtn = document.getElementById("mobileMenuBtn");
  const mDrawer = document.getElementById("mobileDrawer");
  if (mBtn && mDrawer) mBtn.addEventListener("click", () => mDrawer.classList.toggle("open"));

  // TRUE 3D Left/Right/Up/Down Looking on ALL Mini-Avatars & Floating Companion
  const orbs = Array.from(document.querySelectorAll(".mini-orb, .sky-companion-orb"));
  window.addEventListener("pointermove", (e) => {
    const rx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
    const ry = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    orbs.forEach((orb) => {
      orb.style.setProperty("--eye-x", `${(rx * 2.6).toFixed(2)}px`);
      orb.style.setProperty("--eye-y", `${(ry * 2.2).toFixed(2)}px`);
      orb.style.transform = `perspective(240px) rotateY(${(rx * 28).toFixed(1)}deg) rotateX(${(-ry * 24).toFixed(1)}deg)`;
    });
  }, { passive: true });

  // Scroll-driven sway on companion
  const comp = document.getElementById("skyCompanion");
  if (comp) {
    window.addEventListener("scroll", () => {
      const y = window.scrollY || 0;
      comp.style.transform = `translate3d(${Math.sin(y / 120) * 8}px, 0, 0)`;
    }, { passive: true });
  }

  // Approval Gate toggle (Strand-style live workflow pause/resume!)
  const approveBtn = document.getElementById("approveGateBtn");
  const gateStatus = document.getElementById("gateStatusText");
  const gateBody = document.getElementById("gateBodyText");
  let waiting = true;
  if (approveBtn && gateStatus) {
    approveBtn.addEventListener("click", () => {
      waiting = !waiting;
      if (window.setStrandWaiting) window.setStrandWaiting(waiting);
      if (waiting) {
        gateStatus.textContent = "Waiting";
        gateStatus.className = "status-waiting";
        gateBody.textContent = "Guest post on real-saas-journal.io negotiated to $90 (down from $240 ask). Over your $75 auto-limit.";
        approveBtn.textContent = "Approve placement";
      } else {
        gateStatus.textContent = "Running";
        gateStatus.className = "status-running";
        gateBody.textContent = "Approved! Agent 3 is moving again — finalizing link placement & monitoring live status.";
        approveBtn.textContent = "Hold again";
      }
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
      setTimeout(() => modal && modal.classList.remove("open"), 600);
    });
  }

  // Hero Launch
  const launch = document.getElementById("activateAgentBtn");
  const inp = document.getElementById("heroPromptInput");
  if (launch && inp) {
    launch.addEventListener("click", () => {
      const target = inp.value.trim() || "sequencesky.com";
      window.location.href = "console.html?target=" + encodeURIComponent(target);
    });
  }
})();
