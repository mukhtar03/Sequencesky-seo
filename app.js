(function () {
  // Cinematic intro auto-dismiss
  const intro = document.getElementById("introOverlay");
  const enterBtn = document.getElementById("enterStageBtn");
  if (intro) {
    const closeIntro = () => intro.classList.add("hidden");
    if (enterBtn) enterBtn.addEventListener("click", closeIntro);
    setTimeout(closeIntro, 2600);
  }

  // Smooth Avatar-led page transition
  document.querySelectorAll("a[data-nav]").forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (!href || href.startsWith("http") || href.startsWith("#")) return;
      e.preventDefault();
      const comp = document.getElementById("skyCompanion");
      if (comp) {
        comp.style.transform = "scale(2.4) translate(-25vw, -25vh)";
        comp.style.borderColor = "#10B981";
      }
      setTimeout(() => { window.location.href = href; }, 220);
    });
  });

  // BYOK & Settings Modal
  const modal = document.getElementById("byokModal");
  document.querySelectorAll("[data-open-byok]").forEach((b) => {
    b.addEventListener("click", () => modal && modal.classList.add("open"));
  });
  document.querySelectorAll("[data-close-byok]").forEach((b) => {
    b.addEventListener("click", () => modal && modal.classList.remove("open"));
  });
  const saveByok = document.getElementById("saveByokBtn");
  if (saveByok) {
    saveByok.addEventListener("click", () => {
      const k = document.getElementById("byokKeyInput").value.trim();
      const p = document.getElementById("byokProvider").value;
      if (k) localStorage.setItem("sequencesky_byok", JSON.stringify({ provider: p, key: k }));
      const st = document.getElementById("byokStatus");
      if (st) st.textContent = k ? `Saved locally for ${p}` : "Cleared — using Free One-Click Mode";
      setTimeout(() => modal && modal.classList.remove("open"), 700);
    });
  }

  // Hero prompt launch
  const startBtn = document.getElementById("activateAgentBtn");
  const inp = document.getElementById("heroPromptInput");
  if (startBtn && inp) {
    startBtn.addEventListener("click", () => {
      const t = inp.value.trim() || "sequencesky.com";
      if (window.setAgentMood) window.setAgentMood("emerald");
      setTimeout(() => { window.location.href = "console.html?target=" + encodeURIComponent(t); }, 400);
    });
  }
})();
