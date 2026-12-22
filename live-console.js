// SequenceSky SEO — Safe Live Console & Chat (Replaces live-console.js)
// Preserves the exact UI while fixing unsafe HTML injection.

(function () {
  const out = document.getElementById("liveConsoleOutput");
  const btn = document.getElementById("runDemoConsole");
  const urlBar = document.getElementById("browserUrlBar");
  const chatBox = document.getElementById("agentChatBox");
  const chatInput = document.getElementById("agentChatInput");
  const chatSend = document.getElementById("agentChatSend");

  const rawTarget = new URLSearchParams(window.location.search).get("target") || "sequencesky.com";
  const target = rawTarget.trim().replace(/^https?:\/\//i, "").replace(/[<>"']/g, "") || "sequencesky.com";

  if (urlBar) urlBar.textContent = "https://" + target;

  const steps = [
    `[00:00.2] SKY AGENT -> Connected to ${target}`,
    `[00:00.7] BROWSER -> Checking robots.txt, sitemap.xml & llms.txt`,
    `[00:01.2] TECH/GEO -> Ready JSON-LD schema patch generated`,
    `[00:01.8] BACKLINKS -> Filtered 14 guest-post domains (Anti-PBN)`,
    `[00:02.4] PRICE-MEMORY -> Countered $240 -> $84 (saved $156)`,
    `[00:02.9] APPROVE GATE -> Paused safely. Waiting for your click.`
  ];

  function addMessage(text, role) {
    if (!chatBox) return;
    const div = document.createElement("div");
    div.className = "chat-msg " + role;
    div.textContent = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  if (btn && out) {
    btn.addEventListener("click", () => {
      out.textContent = "";
      steps.forEach((s, i) => {
        setTimeout(() => {
          out.textContent += s + "\n";
        }, i * 420);
      });
    });
  }

  function sendChat() {
    if (!chatInput || !chatBox) return;
    const m = chatInput.value.trim();
    if (!m) return;

    addMessage(m, "user");
    chatInput.value = "";

    setTimeout(() => {
      addMessage(`Sky Agent: Draft queued for "${m}" — paused at your Approve & Pay gate.`, "agent");
    }, 380);
  }

  if (chatSend && chatInput && chatBox) {
    chatSend.addEventListener("click", sendChat);
    chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendChat();
      }
    });
  }
})();
