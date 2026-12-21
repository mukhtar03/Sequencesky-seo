(function () {
  const out = document.getElementById("liveConsoleOutput");
  const btn = document.getElementById("runDemoConsole");
  const urlBar = document.getElementById("browserUrlBar");
  const chatBox = document.getElementById("agentChatBox");
  const chatInput = document.getElementById("agentChatInput");
  const chatSend = document.getElementById("agentChatSend");
  const target = new URLSearchParams(window.location.search).get("target") || "sequencesky.com";
  if (urlBar) urlBar.textContent = "https://" + target;
  const steps = [
    `[00:00.2] SKY AGENT -> Connected to ${target}`,
    `[00:00.7] BROWSER -> Checking robots.txt, sitemap.xml & llms.txt`,
    `[00:01.2] TECH/GEO -> Ready JSON-LD schema patch generated`,
    `[00:01.8] BACKLINKS -> Filtered 14 guest-post domains (Anti-PBN)`,
    `[00:02.4] PRICE-MEMORY -> Countered $240 -> $84 (saved $156)`,
    `[00:02.9] APPROVE GATE -> Paused safely. Waiting for your click.`
  ];
  if (btn && out) {
    btn.addEventListener("click", () => {
      out.textContent = "";
      steps.forEach((s, i) => setTimeout(() => { out.textContent += s + "\n"; }, i * 420));
    });
  }
  if (chatSend && chatInput && chatBox) {
    chatSend.addEventListener("click", () => {
      const m = chatInput.value.trim();
      if (!m) return;
      chatBox.innerHTML += `<div class="chat-msg user">${m}</div>`;
      chatInput.value = "";
      setTimeout(() => {
        chatBox.innerHTML += `<div class="chat-msg agent">Sky Agent: Draft queued for "${m}" — paused at your Approve & Pay gate.</div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
      }, 380);
    });
  }
})();
