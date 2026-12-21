(function () {
  const out = document.getElementById("liveConsoleOutput");
  const btn = document.getElementById("runDemoConsole");
  if (!out || !btn) return;

  const steps = [
    "[00:00.1] Initializing Sky Agent Harness (Violet → Emerald)...",
    "[00:00.4] Reading target domain & sitemap.xml...",
    "[00:00.9] Checking robots.txt, JSON-LD schema & llms.txt score...",
    "[00:01.4] Scanning candidate backlink domains against Anti-PBN heuristics...",
    "[00:01.9] Cross-checking Price-Memory DB (0 overpriced resellers accepted).",
    "[00:02.4] Drafting counter-offer email ($70 vs $220 ask).",
    "[00:02.8] PAUSED AT APPROVE GATE — waiting for human click."
  ];

  btn.addEventListener("click", () => {
    out.textContent = "";
    if (window.setAgentMood) window.setAgentMood("emerald");
    steps.forEach((line, i) => {
      setTimeout(() => {
        out.textContent += line + "\n";
      }, i * 520);
    });
  });
})();
