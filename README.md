# SequenceSky SEO Agent (`sequencesky-seo`)

Modular, pure **HTML5 / CSS3 / Vanilla JS** 3-Agent SEO website inspired by the ceramic-white frosted-glass 3D stage aesthetic. Zero build steps, ready for **GitHub Pages** or **Cloudflare Pages**.

## Quick Deploy (GitHub Pages / Cloudflare Pages)
1. Upload all files/folders from this ZIP directly to your GitHub repository.
2. In **GitHub → Settings → Pages**, select `main` branch and `/ (root)` folder to preview live instantly.
3. For free production hosting with custom domain, connect the repo to **Cloudflare Pages** (Framework preset: `None`, Build command: empty, Output directory: `/`).

## Optional Backend Wiring
- Add your Supabase URL and Anon Key in `js/auth-db.js`.
- Deploy `worker/ai-proxy.js` on Cloudflare Workers and set `GEMINI_API_KEY` as a Worker Secret, then paste the Worker URL into `js/api-router.js`.
