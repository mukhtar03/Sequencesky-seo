(function () {
  const activateBtn = document.getElementById("activateAgentBtn");
  const promptInput = document.getElementById("heroPromptInput");
  const heroFeedback = document.getElementById("heroFeedback");

  if (activateBtn && promptInput) {
    activateBtn.addEventListener("click", () => {
      const val = promptInput.value.trim() || "sequencesky.com";
      if (window.setAgentMood) window.setAgentMood("emerald");
      if (heroFeedback) {
        heroFeedback.textContent = `Sky Agent activated for "${val}" — opening Live Console...`;
      }
      setTimeout(() => {
        window.location.href = "pages/console.html?target=" + encodeURIComponent(val);
      }, 650);
    });
  }
})();
