// SequenceSky SEO — Safe API Router (Replaces api-router.js)
// Talks to your new ai-proxy.js worker when configured, or stays in free local mode.

window.SequenceSkyRouter = {
  endpoint: "", // Optional: paste your deployed Cloudflare Worker URL here later

  async checkHealth() {
    if (!this.endpoint) {
      return { ok: true, mode: "local", ai_ready: false, db_ready: false };
    }
    const base = this.endpoint.replace(/\/+$/, "");
    try {
      const res = await fetch(`${base}/api/health`, { method: "GET" });
      if (!res.ok) return { ok: false, mode: "offline" };
      return await res.json();
    } catch {
      return { ok: false, mode: "offline" };
    }
  },

  async runPrompt(prompt, onChunk) {
    const cleanPrompt = String(prompt || "").trim();
    const reply = (msg) => {
      if (typeof onChunk === "function") onChunk(msg);
      return msg;
    };

    if (!cleanPrompt) {
      return reply("Please enter a domain or task first.");
    }

    if (!this.endpoint) {
      return reply(`Plan queued (free local mode) for: "${cleanPrompt}". Waiting at your approval gate.`);
    }

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8500);

    try {
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: cleanPrompt }),
        signal: ctrl.signal
      });
      clearTimeout(timer);

      let data = null;
      try {
        data = await res.json();
      } catch {
        return reply("Backend returned an unreadable response. Staying in safe mode.");
      }

      if (!res.ok || !data?.ok) {
        return reply(data?.error || "Free-tier limit reached — paused safely with zero charge.");
      }

      return reply(data.text || "Completed.");
    } catch {
      clearTimeout(timer);
      return reply("Connection timed out — staying in safe local mode.");
    }
  }
};
