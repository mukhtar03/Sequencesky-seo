// SequenceSky SEO — Single-File Backend (Replaces ai-proxy.js)
// Keeps your existing frontend working safely on Cloudflare's free tier.

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "https://sequencesky.com",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle browser pre-check
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "https://sequencesky.com",
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    // 1. Health check (open /api/health in browser to confirm it's live)
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/api/health")) {
      return json({
        ok: true,
        service: "SequenceSky SEO Backend",
        ai_ready: Boolean(env.GEMINI_API_KEY),
        db_ready: Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY)
      });
    }

    // 2. Safe AI request (never charges money if no key is added)
    if (request.method === "POST") {
      if (!env.GEMINI_API_KEY) {
        return json({ ok: false, error: "Free mode active — no AI key connected yet." }, 503);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "Could not read your message." }, 400);
      }

      const prompt = String(body?.prompt || "").trim();
      if (!prompt || prompt.length > 2000) {
        return json({ ok: false, error: "Please send a shorter message (under 2000 characters)." }, 400);
      }

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);

      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
            signal: ctrl.signal
          }
        );
        clearTimeout(timer);

        if (!res.ok) {
          return json({ ok: false, error: "AI service is busy or limit reached." }, 502);
        }

        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        return json({ ok: true, text });
      } catch {
        clearTimeout(timer);
        return json({ ok: false, error: "Request timed out. Please try again." }, 504);
      }
    }

    return json({ ok: false, error: "Not found." }, 404);
  }
};
