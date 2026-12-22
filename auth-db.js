// SequenceSky SEO — Unified Auth, Top-Bar Fix & Custom Scrollable BYOK Settings Hub
window.SequenceSkyAuth = {
  supabaseUrl: "https://caudkmdabkisfonlxqdc.supabase.co",
  supabaseAnonKey: "sb_publishable_pmmRB8bO-Pwu3pBRXRD6dg_Rcjqt2d5",

  aiProviders: [
    { id: "gemini", name: "Google Gemini", ph: "AIza..." },
    { id: "openai", name: "OpenAI (GPT-4o / o3)", ph: "sk-..." },
    { id: "anthropic", name: "Claude (Anthropic)", ph: "sk-ant-..." },
    { id: "openrouter", name: "OpenRouter (Multi-Model)", ph: "sk-or-..." },
    { id: "groq", name: "Groq (Fast Llama)", ph: "gsk_..." },
    { id: "deepseek", name: "DeepSeek", ph: "sk-..." },
    { id: "mistral", name: "Mistral AI", ph: "Mistral API key..." },
    { id: "perplexity", name: "Perplexity Sonar", ph: "pplx-..." },
    { id: "xai", name: "xAI (Grok)", ph: "xai-..." },
    { id: "cohere", name: "Cohere", ph: "Cohere API key..." },
    { id: "together", name: "Together AI", ph: "Together API key..." }
  ],
  seoConnectors: [
    { id: "ahrefs", name: "Ahrefs API v3", ph: "Ahrefs API key..." },
    { id: "semrush", name: "Semrush API", ph: "Semrush API key..." },
    { id: "dataforseo", name: "DataForSEO", ph: "login:password" },
    { id: "gsc", name: "Google Search Console", ph: "OAuth Token / Property" },
    { id: "moz", name: "Moz Links API", ph: "Access ID : Secret" },
    { id: "majestic", name: "Majestic SEO", ph: "Majestic API key..." }
  ],
  platformConnectors: [
    { id: "wordpress", name: "WordPress (Drafts)", ph: "site.com|user|app-pass" },
    { id: "gmail", name: "Gmail / Resend SMTP", ph: "re_... or SMTP key" },
    { id: "slack", name: "Slack Webhook", ph: "https://hooks.slack.com/..." },
    { id: "webflow", name: "Webflow CMS", ph: "Webflow API token..." },
    { id: "shopify", name: "Shopify Blog", ph: "store|admin-token" },
    { id: "webhook", name: "Make / n8n Webhook", ph: "https://hook.eu1.make.com/..." }
  ],

  selectedAi: "gemini",
  isConfigured() { return Boolean(this.supabaseUrl && this.supabaseAnonKey); },
  getBase() { return this.supabaseUrl.replace(/\/+$/, ""); },
  getSession() { try { return JSON.parse(sessionStorage.getItem("ss_sess") || "null"); } catch { return null; } },
  saveSession(s) { try { s ? sessionStorage.setItem("ss_sess", JSON.stringify(s)) : sessionStorage.removeItem("ss_sess"); } catch {} this.syncUI(); },
  isSignedIn() { const s = this.getSession(); return Boolean(s && s.access_token && s.user?.id); },
  getUserEmail() { return this.getSession()?.user?.email || ""; },
  getStatusLabel() { return !this.isConfigured() ? "Demo Mode" : this.isSignedIn() ? `Signed in · ${this.getUserEmail()}` : "Not signed in"; },
  getHeaders(u = false) {
    const t = u && this.getSession()?.access_token ? this.getSession().access_token : this.supabaseAnonKey;
    return { apikey: this.supabaseAnonKey, Authorization: `Bearer ${t}`, "Content-Type": "application/json" };
  },
  getKeys() { try { return JSON.parse(sessionStorage.getItem("ss_keys") || "{}"); } catch { return {}; } },
  saveKey(id, v) { const m = this.getKeys(); v ? m[id] = v.trim() : delete m[id]; try { sessionStorage.setItem("ss_keys", JSON.stringify(m)); } catch {} },

  toast(msg, type = "info") {
    let el = document.getElementById("ssToast");
    if (!el) {
      el = document.createElement("div"); el.id = "ssToast";
      el.style.cssText = "position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:99999;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:600;color:#fff;box-shadow:0 10px 28px rgba(0,0,0,.22);transition:opacity .25s;max-width:90vw;text-align:center;";
      document.body.appendChild(el);
    }
    el.style.background = type === "ok" ? "#059669" : type === "err" ? "#dc2626" : "#0f172a";
    el.textContent = msg; el.style.opacity = "1";
    clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = "0"; }, 3400);
  },

  async checkConnection() {
    if (!this.isConfigured()) return { ok: true, label: this.getStatusLabel() };
    try { const r = await fetch(`${this.getBase()}/rest/v1/`, { headers: this.getHeaders(false) }); return { ok: r.ok, label: this.getStatusLabel() }; }
    catch { return { ok: false, label: "Offline · Local Preview" }; }
  },
  async signUp(email, password) {
    const r = await fetch(`${this.getBase()}/auth/v1/signup`, { method: "POST", headers: this.getHeaders(false), body: JSON.stringify({ email, password }) });
    const d = await r.json();
    if (!r.ok) return { ok: false, error: d?.msg || d?.error_description || "Sign up failed." };
    if (d.access_token) { this.saveSession(d); this.toast(`Signed in as ${email}`, "ok"); return { ok: true, needsConfirm: false }; }
    this.toast("Confirmation email sent — check inbox.", "ok");
    return { ok: true, needsConfirm: true, message: "Check your email to confirm, then Sign In." };
  },
  async signIn(email, password) {
    const r = await fetch(`${this.getBase()}/auth/v1/token?grant_type=password`, { method: "POST", headers: this.getHeaders(false), body: JSON.stringify({ email, password }) });
    const d = await r.json();
    if (!r.ok || !d.access_token) return { ok: false, error: d?.error_description || d?.msg || "Wrong email or password." };
    this.saveSession(d); this.toast(`Welcome back, ${email}`, "ok"); return { ok: true };
  },
  signOut() { this.saveSession(null); this.toast("Signed out safely.", "info"); },

  async ensureWorkspace() {
    const s = this.getSession(); if (!s?.user?.id) return { ok: false, error: "Please sign in first." };
    const h = this.getHeaders(true), b = this.getBase();
    const l = await fetch(`${b}/rest/v1/workspaces?select=id,name&limit=1`, { headers: h });
    if (l.ok) { const ex = await l.json(); if (ex.length) return { ok: true, workspace: ex[0] }; }
    const w = await fetch(`${b}/rest/v1/workspaces`, { method: "POST", headers: { ...h, Prefer: "return=representation" }, body: JSON.stringify({ name: "My SequenceSky Workspace", owner_id: s.user.id }) });
    if (!w.ok) return { ok: false, error: `Workspace error (${w.status}): ${(await w.text()).slice(0, 120)}` };
    const ws = (await w.json())[0];
    await fetch(`${b}/rest/v1/workspace_members`, { method: "POST", headers: { ...h, Prefer: "return=minimal" }, body: JSON.stringify({ workspace_id: ws.id, user_id: s.user.id, role: "owner" }) });
    return { ok: true, workspace: ws };
  },
  async savePublishers(rows) {
    if (!this.isSignedIn()) return { ok: false, error: "Please sign in first." };
    if (!rows?.length) return { ok: false, error: "Run X-Ray first — no rows to save." };
    const wr = await this.ensureWorkspace(); if (!wr.ok) return wr;
    const p = rows.map(r => ({ workspace_id: wr.workspace.id, domain: r.domain, dr: r.dr, traffic: r.traffic, ask_price: r.ask, fair_price: r.fair, risk_score: r.risk, risk_reason: r.reason || "", flagged: !!r.flagged, source_name: "csv_xray", status: r.flagged ? "Blocked PBN" : "Shortlisted", raw_row: r }));
    const res = await fetch(`${this.getBase()}/rest/v1/publishers?on_conflict=workspace_id,domain`, { method: "POST", headers: { ...this.getHeaders(true), Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify(p) });
    if (!res.ok) return { ok: false, error: `Save failed (${res.status}): ${(await res.text()).slice(0, 120)}` };
    const n = (await res.json()).length || p.length; this.toast(`Saved ${n} domain(s) to Supabase!`, "ok"); return { ok: true, count: n };
  },

  async testKey(id, key) {
    if (!key) return { ok: false, msg: "Paste a key first." };
    try {
      if (id === "gemini") { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`); return r.ok ? { ok: true, msg: "Connected — Gemini key verified!" } : { ok: false, msg: `Invalid Gemini key (HTTP ${r.status})` }; }
      if (id === "openrouter") { const r = await fetch("https://openrouter.ai/api/v1/auth/key", { headers: { Authorization: `Bearer ${key}` } }); return r.ok ? { ok: true, msg: "Connected — OpenRouter verified!" } : { ok: false, msg: `Invalid key (HTTP ${r.status})` }; }
    } catch { return { ok: false, msg: "Network error while testing key." }; }
    return { ok: true, msg: "Saved for this session." };
  },

  mount() {
    if (document.getElementById("ssSetModal")) return;
    const st = document.createElement("style");
    st.textContent = `
      .top-nav{flex-wrap:nowrap!important;overflow-x:auto!important;gap:6px!important;scrollbar-width:none;-webkit-overflow-scrolling:touch}
      .top-nav::-webkit-scrollbar{display:none}
      .nav-links{flex-wrap:nowrap!important;gap:6px!important;flex-shrink:0}
      .ss-bd{position:fixed;inset:0;background:rgba(9,13,22,.56);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;z-index:9990;padding:16px}
      .ss-bd.open{display:flex}
      .ss-box{width:100%;max-width:460px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border:1px solid rgba(15,23,42,.12);border-radius:20px;padding:18px;box-shadow:0 22px 60px rgba(0,0,0,.28)}
      .ss-tabs{display:flex;gap:6px;margin:12px 0;flex-wrap:nowrap;overflow-x:auto}
      .ss-tab{flex:1;white-space:nowrap;padding:8px 10px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:700;font-size:12px;cursor:pointer;color:#0f172a}
      .ss-tab.on{background:#0f172a;color:#fff;border-color:#0f172a}
      .ss-in{width:100%;padding:9px 11px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;box-sizing:border-box;margin-bottom:8px;background:#fff;color:#0f172a}
      .ss-scroll{max-height:175px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:12px;padding:6px;background:#f8fafc;margin-bottom:10px;scroll-behavior:smooth}
      .ss-opt{display:flex;justify-content:space-between;align-items:center;padding:9px 11px;border-radius:9px;font-size:13px;font-weight:600;cursor:pointer;color:#0f172a;margin-bottom:3px;transition:background .15s}
      .ss-opt:hover{background:#e2e8f0}
      .ss-opt.on{background:#0f172a;color:#fff}
      .ss-card{border:1px solid #e2e8f0;border-radius:12px;padding:10px;margin-bottom:8px;background:#f8fafc}
      .ss-row{display:flex;gap:8px;margin-top:6px;align-items:center}
      .ss-row input{flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:9px;font-size:12px}
      .ss-acc-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;background:#f1f5f9;border:1px solid #e2e8f0;margin-bottom:10px}
    `;
    document.head.appendChild(st);

    const set = document.createElement("div"); set.id = "ssSetModal"; set.className = "ss-bd";
    set.innerHTML = `<div class="ss-box">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin:0;font-size:16px;">Settings</h3>
        <button type="button" id="ssCloseS" class="btn btn-light" style="padding:4px 10px;">&#10005;</button>
      </div>
      <div class="ss-tabs">
        <button class="ss-tab on" data-t="acc">Account</button>
        <button class="ss-tab" data-t="byok">BYOK (11)</button>
        <button class="ss-tab" data-t="seo">SEO</button>
        <button class="ss-tab" data-t="plat">Platforms</button>
      </div>
      <div id="ssT_acc"></div>
      <div id="ssT_byok" style="display:none;"></div>
      <div id="ssT_seo" style="display:none;"></div>
      <div id="ssT_plat" style="display:none;"></div>
    </div>`;
    document.body.appendChild(set);
    set.querySelector("#ssCloseS").onclick = () => set.classList.remove("open");
    set.querySelectorAll("[data-t]").forEach(t => t.onclick = () => this.openTab(t.dataset.t));

    // Add quick Settings & Login triggers cleanly into nav and mobile drawer
    document.querySelectorAll(".nav-links, .mobile-drawer").forEach(nav => {
      if (!nav.querySelector(".ss-nav-acc")) {
        const b = document.createElement("button");
        b.type = "button"; b.className = "mini-nav-btn ss-nav-acc";
        b.onclick = () => { this.syncUI(); this.openTab("acc"); set.classList.add("open"); };
        nav.appendChild(b);
      }
    });

    // Replace every old BYOK button across all pages (including index.html)
    document.querySelectorAll("[data-open-byok]").forEach(b => b.addEventListener("click", e => {
      e.preventDefault(); e.stopImmediatePropagation();
      const old = document.getElementById("byokModal"); if (old) old.classList.remove("open");
      this.buildTabs(); this.openTab("byok"); set.classList.add("open");
    }, true));

    this.buildTabs(); this.syncUI();
  },

  openTab(k) {
    const set = document.getElementById("ssSetModal"); if (!set) return;
    set.querySelectorAll("[data-t]").forEach(x => x.classList.toggle("on", x.dataset.t === k));
    ["acc", "byok", "seo", "plat"].forEach(id => {
      const el = document.getElementById("ssT_" + id); if (el) el.style.display = id === k ? "block" : "none";
    });
  },

  buildTabs() {
    const keys = this.getKeys();
    const b = document.getElementById("ssT_byok");
    if (b && !b.dataset.ok) {
      b.dataset.ok = "1";
      b.innerHTML = `<div style="font-size:12px;font-weight:700;margin-bottom:6px;color:#475569;">Select AI Provider (scroll list)</div>
        <div id="ssAiList" class="ss-scroll"></div>
        <input id="ssAiKey" type="password" class="ss-in" placeholder="Paste API key..." />
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span id="ssAiSt" style="font-size:12px;color:#64748b;">Not connected</span>
          <button id="ssAiSave" type="button" class="btn btn-dark" style="padding:7px 14px;font-size:12px;">Test &amp; Save</button>
        </div>`;
      const list = b.querySelector("#ssAiList"), inp = b.querySelector("#ssAiKey"), st = b.querySelector("#ssAiSt");
      const drawList = () => {
        const curKeys = this.getKeys();
        list.innerHTML = this.aiProviders.map(p => {
          const on = p.id === this.selectedAi, saved = !!curKeys[p.id];
          return `<div class="ss-opt ${on ? "on" : ""}" data-pid="${p.id}"><span>${p.name}</span><span style="font-size:11px;color:${saved ? "#10b981" : (on ? "#cbd5e1" : "#64748b")}">${saved ? "● Saved" : "○"}</span></div>`;
        }).join("");
        list.querySelectorAll("[data-pid]").forEach(el => el.onclick = () => { this.selectedAi = el.dataset.pid; syncSel(); drawList(); });
      };
      const syncSel = () => {
        const p = this.aiProviders.find(x => x.id === this.selectedAi), v = this.getKeys()[p.id] || "";
        inp.placeholder = `${p.name}: ${p.ph}`; inp.value = v;
        st.textContent = v ? "Saved" : "Not connected"; st.style.color = v ? "#059669" : "#64748b";
      };
      drawList(); syncSel();
      b.querySelector("#ssAiSave").onclick = async () => {
        st.textContent = "Testing..."; const r = await this.testKey(this.selectedAi, inp.value.trim());
        if (r.ok && inp.value.trim()) this.saveKey(this.selectedAi, inp.value.trim());
        st.textContent = r.ok ? "Connected" : "Failed"; st.style.color = r.ok ? "#059669" : "#dc2626";
        drawList(); this.toast(r.msg, r.ok ? "ok" : "err");
      };
    }

    const renderList = (elId, arr) => {
      const el = document.getElementById(elId); if (!el || el.dataset.ok) return; el.dataset.ok = "1";
      el.innerHTML = arr.map(c => `<div class="ss-card"><div style="display:flex;justify-content:space-between;font-size:12.5px;"><strong>${c.name}</strong><span id="ssS_${c.id}" style="color:${keys[c.id] ? "#059669" : "#64748b"}">${keys[c.id] ? "Saved" : "Not connected"}</span></div><div class="ss-row"><input id="ssI_${c.id}" type="password" value="${keys[c.id] || ""}" placeholder="${c.ph}" /><button type="button" data-cid="${c.id}" class="btn btn-dark" style="padding:6px 11px;font-size:12px;">Save</button></div></div>`).join("");
      el.querySelectorAll("[data-cid]").forEach(btn => btn.onclick = () => {
        const id = btn.dataset.cid, v = el.querySelector("#ssI_" + id).value.trim(), s = el.querySelector("#ssS_" + id);
        this.saveKey(id, v); s.textContent = v ? "Saved" : "Not connected"; s.style.color = v ? "#059669" : "#64748b";
        this.toast(v ? "Connector saved for this session." : "Connector removed.", v ? "ok" : "info");
      });
    };
    renderList("ssT_seo", this.seoConnectors);
    renderList("ssT_plat", this.platformConnectors);
  },

  syncUI() {
    const email = this.getUserEmail(), signed = this.isSignedIn();
    document.querySelectorAll(".ss-nav-acc").forEach(b => {
      b.innerHTML = `<span class="mini-orb"></span>${signed ? email.split("@")[0] + " · Logout" : "Login"}`;
    });
    document.querySelectorAll("[data-open-byok]").forEach(b => {
      if (b.closest(".top-nav") || b.closest(".mobile-drawer")) b.innerHTML = `<span class="mini-orb"></span>Settings`;
    });
    const body = document.getElementById("ssT_acc"); if (!body) return;
    if (signed) {
      body.innerHTML = `<div class="ss-acc-bar"><span style="font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${email}</span><button type="button" id="ssOutB" class="btn btn-light" style="padding:6px 12px;font-size:12px;flex-shrink:0;">Logout</button></div><p style="font-size:12px;color:#64748b;margin:0;">Your session is active. Use the tabs above to manage BYOK AI keys, SEO APIs, and Platform connectors.</p>`;
      body.querySelector("#ssOutB").onclick = () => this.signOut();
    } else {
      body.innerHTML = `<input id="ssEm" type="email" class="ss-in" placeholder="you@example.com" /><input id="ssPw" type="password" class="ss-in" placeholder="Password (min 6 chars)" /><div style="display:flex;gap:8px;"><button id="ssInB" type="button" class="btn btn-emerald" style="flex:1;">Sign In</button><button id="ssUpB" type="button" class="btn btn-violet" style="flex:1;">Create Account</button></div><div id="ssLM" style="font-size:12px;margin-top:8px;color:#475569;"></div>`;
      const m = body.querySelector("#ssLM");
      body.querySelector("#ssInB").onclick = async () => { m.textContent = "Signing in..."; const r = await this.signIn(body.querySelector("#ssEm").value.trim(), body.querySelector("#ssPw").value); m.textContent = r.ok ? "Signed in!" : r.error; };
      body.querySelector("#ssUpB").onclick = async () => { m.textContent = "Creating account..."; const r = await this.signUp(body.querySelector("#ssEm").value.trim(), body.querySelector("#ssPw").value); m.textContent = r.ok ? (r.message || "Account created!") : r.error; };
    }
  }
};
document.addEventListener("DOMContentLoaded", () => window.SequenceSkyAuth.mount());
