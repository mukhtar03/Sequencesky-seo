// SequenceSky SEO — Separated Login Modal + 3-Tab Settings & Connectors Hub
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
    if (document.getElementById("ssLoginModal")) return;
    const st = document.createElement("style");
    st.textContent = `.ss-bd{position:fixed;inset:0;background:rgba(9,13,22,.56);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;z-index:9990;padding:16px}.ss-bd.open{display:flex}.ss-box{width:100%;max-width:460px;max-height:86vh;overflow-y:auto;background:#fff;color:#0f172a;border:1px solid rgba(15,23,42,.12);border-radius:20px;padding:18px;box-shadow:0 22px 60px rgba(0,0,0,.28)}.ss-tabs{display:flex;gap:6px;margin:12px 0}.ss-tab{flex:1;padding:8px;border-radius:10px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:700;font-size:12px;cursor:pointer}.ss-tab.on{background:#0f172a;color:#fff;border-color:#0f172a}.ss-in{width:100%;padding:9px 11px;border:1px solid #cbd5e1;border-radius:10px;font-size:13px;box-sizing:border-box;margin-bottom:8px;background:#fff;color:#0f172a}.ss-card{border:1px solid #e2e8f0;border-radius:12px;padding:10px;margin-bottom:8px;background:#f8fafc}.ss-row{display:flex;gap:8px;margin-top:6px}.ss-row input{flex:1;padding:8px;border:1px solid #cbd5e1;border-radius:9px;font-size:12px}`;
    document.head.appendChild(st);

    // 1. Separate Login Modal
    const login = document.createElement("div"); login.id = "ssLoginModal"; login.className = "ss-bd";
    login.innerHTML = `<div class="ss-box"><div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:16px;">Account &amp; Login</h3><button type="button" id="ssCloseL" class="btn btn-light" style="padding:4px 10px;">&#10005;</button></div><div id="ssLoginBody" style="margin-top:12px;"></div></div>`;
    document.body.appendChild(login);
    login.querySelector("#ssCloseL").onclick = () => login.classList.remove("open");

    // 2. Separate Settings Modal (3 Tabs: BYOK dropdown, SEO Connectors, Platform Connectors)
    const set = document.createElement("div"); set.id = "ssSetModal"; set.className = "ss-bd";
    set.innerHTML = `<div class="ss-box"><div style="display:flex;justify-content:space-between;align-items:center;"><h3 style="margin:0;font-size:16px;">Settings &amp; Connectors</h3><button type="button" id="ssCloseS" class="btn btn-light" style="padding:4px 10px;">&#10005;</button></div><div class="ss-tabs"><button class="ss-tab on" data-t="byok">1. BYOK (11)</button><button class="ss-tab" data-t="seo">2. SEO</button><button class="ss-tab" data-t="plat">3. Platforms</button></div><div id="ssT_byok"></div><div id="ssT_seo" style="display:none;"></div><div id="ssT_plat" style="display:none;"></div></div>`;
    document.body.appendChild(set);
    set.querySelector("#ssCloseS").onclick = () => set.classList.remove("open");
    set.querySelectorAll("[data-t]").forEach(t => t.onclick = () => {
      set.querySelectorAll("[data-t]").forEach(x => x.classList.toggle("on", x === t));
      ["byok", "seo", "plat"].forEach(k => document.getElementById("ssT_" + k).style.display = t.dataset.t === k ? "block" : "none");
    });

    // Inject separate Login button next to Settings button in top-nav
    const nav = document.querySelector(".nav-links");
    if (nav && !document.getElementById("ssNavLogin")) {
      const lb = document.createElement("button"); lb.id = "ssNavLogin"; lb.type = "button"; lb.className = "mini-nav-btn";
      lb.onclick = () => { this.syncUI(); login.classList.add("open"); };
      nav.appendChild(lb);
    }
    document.querySelectorAll("[data-open-byok]").forEach(b => b.addEventListener("click", e => {
      e.preventDefault(); e.stopImmediatePropagation();
      const old = document.getElementById("byokModal"); if (old) old.classList.remove("open");
      this.buildSettingsTabs(); set.classList.add("open");
    }, true));

    this.buildSettingsTabs(); this.syncUI();
  },

  buildSettingsTabs() {
    const keys = this.getKeys();
    const b = document.getElementById("ssT_byok");
    if (b && !b.dataset.ok) {
      b.dataset.ok = "1";
      const opts = this.aiProviders.map(p => `<option value="${p.id}">${p.name}</option>`).join("");
      b.innerHTML = `<label style="font-size:12px;font-weight:700;display:block;margin-bottom:5px;">Select AI Provider (11 Options)</label><select id="ssAiSel" class="ss-in">${opts}</select><input id="ssAiKey" type="password" class="ss-in" placeholder="${this.aiProviders[0].ph}" /><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span id="ssAiSt" style="font-size:12px;color:#64748b;">Not connected</span><button id="ssAiSave" type="button" class="btn btn-dark" style="padding:7px 14px;font-size:12px;">Test &amp; Save</button></div>`;
      const sel = b.querySelector("#ssAiSel"), inp = b.querySelector("#ssAiKey"), st = b.querySelector("#ssAiSt");
      const syncSel = () => {
        const p = this.aiProviders.find(x => x.id === sel.value), v = this.getKeys()[p.id] || "";
        inp.placeholder = p.ph; inp.value = v; st.textContent = v ? "Saved" : "Not connected"; st.style.color = v ? "#059669" : "#64748b";
      };
      sel.onchange = syncSel; syncSel();
      b.querySelector("#ssAiSave").onclick = async () => {
        st.textContent = "Testing..."; const r = await this.testKey(sel.value, inp.value.trim());
        if (r.ok && inp.value.trim()) this.saveKey(sel.value, inp.value.trim());
        st.textContent = r.ok ? "Connected" : "Failed"; st.style.color = r.ok ? "#059669" : "#dc2626"; this.toast(r.msg, r.ok ? "ok" : "err");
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
    const lb = document.getElementById("ssNavLogin");
    if (lb) lb.innerHTML = `<span class="mini-orb"></span>${this.isSignedIn() ? "Account" : "Login"}`;
    document.querySelectorAll("[data-open-byok]").forEach(b => { if (b.closest(".top-nav") || b.closest(".mobile-drawer")) b.innerHTML = `<span class="mini-orb"></span>Settings`; });
    const body = document.getElementById("ssLoginBody"); if (!body) return;
    if (this.isSignedIn()) {
      body.innerHTML = `<div class="ss-card"><div style="font-size:13px;"><strong>Signed in:</strong> ${this.getUserEmail()}</div><button type="button" id="ssOutB" class="btn btn-light" style="margin-top:10px;width:100%;">Sign Out</button></div>`;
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
