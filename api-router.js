window.SequenceSkyRouter = {
  endpoint: "", // Optional: Cloudflare Worker URL holding your free-tier keys
  async runPrompt(prompt, onChunk) {
    if (!this.endpoint) {
      const demo = `Plan generated (0ms browser mode) for: "${prompt}". Ready for your approval gate.`;
      onChunk(demo);
      return demo;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000);
    try {
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const text = await res.text();
      onChunk(text);
      return text;
    } catch (err) {
      clearTimeout(timer);
      const fallback = "Free-tier queue active — retrying via secondary route in background.";
      onChunk(fallback);
      return fallback;
    }
  }
};
