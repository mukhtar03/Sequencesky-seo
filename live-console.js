(function () {
  const out = document.getElementById("liveConsoleOutput");
  const btn = document.getElementById("runDemoConsole");
  const urlBar = document.getElementById("browserUrlBar");
  const chatBox = document.getElementById("agentChatBox");
  const chatInput = document.getElementById("agentChatInput");
  const chatSend = document.getElementById("agentChatSend");

  const params = new URLSearchParams(window.location.search);
  const target = params.get("target") || "sequencesky.com";
  if (urlBar) urlBar.textContent = "https://" + target;

  const steps = [
    `[00:00.2] SKY AGENT -> Connected to ${target}`,
    `[00:00.7] BROWSER -> Crawling robots.txt, sitemap.xml & llms.txt`,
    `[00:01.2] TECH/GEO -> Detected missing Organization JSON-LD (drafted fix)`,
    `[00:01.8] BACKLINKS -> Checked 14 guest-post domains vs Anti-PBN heuristics`,
    `[00:02.4] PRICE-MEMORY -> Countered seller ask $240 -> $84 (saved $156)`,
    `[00:02.9] APPROVE GATE -> Paused safely. Click "Approve & Pay" in Dashboard.`
  ];
  if (btn && out) {
    btn.addEventListener("click", () => {
      out.textContent = "";
      if (window.setAgentMood) window.setAgentMood("emerald");
      steps.forEach((s, i) => setTimeout(() => { out.textContent += s + "\n"; }, i * 480));
    });
  }
  if (chatSend && chatInput && chatBox) {
    chatSend.addEventListener("click", () => {
      const msg = chatInput.value.trim();
      if (!msg) return;
      chatBox.innerHTML += `<div class="chat-msg user">${msg}</div>`;
      chatInput.value = "";
      setTimeout(() => {
        chatBox.innerHTML += `<div class="chat-msg agent">Sky Agent: Got it! Drafting an autonomous reply for "${msg}" — paused at your Approve gate.</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
      }, 450);
    });
  }
})();
