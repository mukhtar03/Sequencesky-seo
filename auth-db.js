// SequenceSky SEO — Unified Auth, Workspace, Toast & Multi-Provider BYOK Hub
// Upgrades every page automatically with Sign In/Out, Settings, and custom BYOK modal.

window.SequenceSkyAuth = {
  supabaseUrl: "https://caudkmdabkisfonlxqdc.supabase.co",
  supabaseAnonKey: "sb_publishable_pmmRB8bO-Pwu3pBRXRD6dg_Rcjqt2d5",

  providers: [
    { id: "gemini", name: "Google Gemini", group: "AI", placeholder: "AIza..." },
    { id: "openai", name: "OpenAI (GPT-4o)", group: "AI", placeholder: "sk-..." },
    { id: "anthropic", name: "Claude (Anthropic)", group: "AI", placeholder: "sk-ant-..." },
    { id: "openrouter", name: "OpenRouter", group: "AI", placeholder: "sk-or-..." },
    { id: "groq", name: "Groq (Llama Fast)", group: "AI", placeholder: "gsk_..." },
    { id: "deepseek", name: "DeepSeek", group: "AI", placeholder: "sk-..." },
    { id: "ahrefs", name: "Ahrefs API", group: "SEO", placeholder: "Ahrefs v3 key..." },
    { id: "semrush", name: "Semrush API", group: "SEO", placeholder: "Semrush API key..." },
    { id: "dataforseo", name: "DataForSEO", group: "SEO", placeholder: "login:password..." },
    { id: "wordpress", name: "WordPress App Password", group: "CMS", placeholder: "site.com|user|app-pass" },
    { id: "gmail", name: "Gmail / SMTP Relay", group: "Outreach", placeholder: "Resend / SMTP key..." }
  ],

  isConfigured() { return Boolean(this.supabaseUrl && this.supabaseAnonKey); },
  getBase() { return this.supabaseUrl.replace(/\/+$/, ""); },

  getSession() {
    try { return JSON.parse(sessionStorage.getItem("sequencesky_session") || "null"); } catch { return null; }
  },
  saveSession(s) {
    try {
      if (s) sessionStorage.setItem("sequencesky_session", JSON.stringify(s));
      else sessionStorage.removeItem("sequencesky_session");
    } catch {}
    this.syncGlobalUI();
  },
  isSignedIn() {
    const s = this.getSession();
    return Boolean(s && s.access_token && s.user && s.user.id);
  },
  getUserEmail() { return this.getSession()?.user?.email || ""; },
  getStatusLabel() {
    if (!this.isConfigured()) return "Demo Mode (Local Preview)";
    return this.isSignedIn() ? `Signed in · ${this.getUserEmail()}` : "Not signed in · Click Settings";
  },
  getHeaders(useUserToken = false) {
    const s = this.getSession();
    const token = useUserToken && s?.access_token ? s.access_token : this.supabaseAnonKey;
    return { apikey: this.supabaseAnonKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  },

  toast(msg, type = "info") {
    let el = document.getElementById("ssToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "ssToast";
      el.style.cssText = "position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:99999;padding:11px 18px;border-radius:999px;font-size:13px;font-weight:600;color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.22);transition:opacity .25s;max-width:90vw;text-align:center;";
      document.body.appendChild(el);
    }
    el.style.background = type === "ok" ? "#059669" : type === "err" ? "#dc2626" : "#111827";
    el.textContent = msg;
    el.style.opacity = "1";
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = "0"; }, 3400);
  },

  getByokMap() {
    try { return JSON.parse(sessionStorage.getItem("sequencesky_byok_map") || "{}"); } catch { return {}; }
  },
  saveByokKey(id, key) {
    const map = this.getByokMap();
    if (key) map[id] = key.trim(); else delete map[id];
    try { sessionStorage.setItem("sequencesky_byok_map", JSON.stringify(map)); } catch {}
  },

  async checkConnection() {
    if (!this.isConfigured()) return { ok: true, mode: "local", label: this.getStatusLabel() };
    try {
      const res = await fetch(`${this.getBase()}/rest/v1/`, { method: "GET", headers: this.getHeaders(false) });
      return { ok: res.ok, mode: res.ok ? "connected" : "error", label: this.getStatusLabel() };
    } catch { return { ok: false, mode: "offline", label: "Offline · Local Preview" }; }
  },

  async signUp(email, password) {
    const res = await fetch(`${this.getBase()}/auth/v1/signup`, {
      method: "POST", headers: this.getHeaders(false), body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data?.msg || data?.error_description || "Sign up failed." };
    if (data.access_token) {
      this.saveSession(data);
      this.toast(`Account created & signed in as ${email}`, "ok");
      return { ok: true, needsConfirm: false, user: data.user };
    }
    this.toast("Confirmation email sent — check your inbox.", "ok");
    return { ok: true, needsConfirm: true, message: "Check your email to confirm, then Sign In." };
  },

  async signIn(email, password) {
    const res = await fetch(`${this.getBase()}/auth/v1/token?grant_type=password`, {
      method: "POST", headers: this.getHeaders(false), body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) return { ok: false, error: data?.error_description || data?.msg || "Invalid email or password." };
    this.saveSession(data);
    this.toast(`Signed in as ${email}`, "ok");
    return { ok: true, user: data.user };
  },

  signOut() {
    this.saveSession(null);
    this.toast("Signed out safely.", "info");
  },

  async ensureWorkspace() {
    const s = this.getSession();
    if (!s?.user?.id) return { ok: false, error: "Please sign in first." };
    const headers = this.getHeaders(true);
    const base = this.getBase();

    const listRes = await fetch(`${base}/rest/v1/workspaces?select=id,name&limit=1`, { headers });
    if (listRes.ok) {
      const existing = await listRes.json();
      if (existing.length > 0) return { ok: true, workspace: existing[0] };
    }

    const wsRes = await fetch(`${base}/rest/v1/workspaces`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=representation" },
      body: JSON.stringify({ name: "My SequenceSky Workspace", owner_id: s.user.id })
    });
    if (!wsRes.ok) {
      const detail = await wsRes.text();
      return { ok: false, error: `Workspace error (${wsRes.status}): ${detail.slice(0, 120)}` };
    }
    const created = await wsRes.json();
    const ws = created[0];

    await fetch(`${base}/rest/v1/workspace_members`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({ workspace_id: ws.id, user_id: s.user.id, role: "owner" })
    });
    return { ok: true, workspace: ws };
  },

  async savePublishers(rows) {
    if (!this.isSignedIn()) return { ok: false, error: "Please sign in first to save to Supabase." };
    if (!Array.isArray(rows) || !rows.length) return { ok: false, error: "Run X-Ray first — no rows to save." };
    const wsResult = await this.ensureWorkspace();
    if (!wsResult.ok) return wsResult;

    const payload = rows.map((r) => ({
      workspace_id: wsResult.workspace.id, domain: r.domain, dr: r.dr, traffic: r.traffic,
      ask_price: r.ask, fair_price: r.fair, risk_score: r.risk, risk_reason: r.reason || "",
      flagged: Boolean(r.flagged), source_name: "csv_xray", status: r.flagged ? "Blocked PBN" : "Shortlisted", raw_row: r
    }));
    const res = await fetch(`${this.getBase()}/rest/v1/publishers?on_conflict=workspace_id,domain`, {
      method: "POST",
      headers: { ...this.getHeaders(true), Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) return { ok: false, error: `Save failed (${res.status}): ${(await res.text()).slice(0, 120)}` };
    const saved = await res.json();
    const count = saved.length || payload.length;
    this.toast(`Saved ${count} domain(s) to Supabase!`, "ok");
    return { ok: true, count };
  },

  async testProviderKey(id, key) {
    if (!key) return { ok: false, msg: "Paste an API key first." };
    if (id === "gemini") {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`);
        return r.ok ? { ok: true, msg: "Connected — Gemini API key verified!" } : { ok: false, msg: `Invalid Gemini key (HTTP ${r.status})` };
      } catch { return { ok: false, msg: "Network error testing Gemini key." }; }
    }
    if (id === "openrouter") {
      try {
        const r = await fetch("https://openrouter.ai/api/v1/auth/key", { headers: { Authorization: `Bearer ${key}` } });
        return r.ok ? { ok: true, msg: "Connected — OpenRouter key verified!" } : { ok: false, msg: `Invalid OpenRouter key (HTTP ${r.status})` };
      } catch { return { ok: false, msg: "Network error testing OpenRouter key." }; }
    }
    return { ok: true, msg: "Saved for this session (verified when first request runs)." };
  },

  injectGlobalSettingsHub() {
    if (document.getElementById("ssSettingsHub")) return;
    const style = document.createElement("style");
    style.textContent = `
      .ss-backdrop{position:fixed;inset:0;background:rgba(9,13,22,.58);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;z-index:9990;padding:16px}
      .ss-backdrop.open{display:flex}
      .ss-modal{width:100%;max-width:520px;max-height:88vh;overflow-y:auto;background:#fff;color:#0f172a;border:1px solid rgba(15,23,42,.12);border-radius:22px;padding:20px;box-shadow:0 24px 64px rgba(0,0,0,.28)}
      .ss-tabs{display:flex;gap:8px;margin:12px 0 16px}
      .ss-tab{flex:1;padding:9px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;font-weight:700;font-size:13px;cursor:pointer}
      .ss-tab.active{background:#0f172a;color:#fff;border-color:#0f172a}
      .ss-prov{border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px;margin-bottom:9px;background:#f8fafc}
      .ss-prov-row{display:flex;gap:8px;align-items:center;margin-top:6px}
      .ss-prov input{flex:1;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12.5px}
    `;
    document.head.appendChild(style);

    const wrap = document.createElement("div");
    wrap.id = "ssSettingsHub";
    wrap.className = "ss-backdrop";
    wrap.innerHTML = `
      <div class="ss-modal">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="margin:0;font-size:17px;">SequenceSky Account &amp; BYOK Hub</h3>
          <button type="button" id="ssCloseHub" class="btn btn-light" style="padding:5px 11px;">&#10005;</button>
        </div>
        <div class="ss-tabs">
          <button type="button" class="ss-tab active" data-sstab="account">Account &amp; Login</button>
          <button type="button" class="ss-tab" data-sstab="byok">All BYOK Operators (${this.providers.length})</button>
        </div>
        <div id="ssTabAccount"></div>
        <div id="ssTabByok" style="display:none;"></div>
      </div>`;
    document.body.appendChild(wrap);

    wrap.querySelector("#ssCloseHub").onclick = () => wrap.classList.remove("open");
    wrap.querySelectorAll("[data-sstab]").forEach((t) => {
      t.onclick = () => {
        wrap.querySelectorAll("[data-sstab]").forEach((x) => x.classList.toggle("active", x === t));
        document.getElementById("ssTabAccount").style.display = t.dataset.sstab === "account" ? "block" : "none";
        document.getElementById("ssTabByok").style.display = t.dataset.sstab === "byok" ? "block" : "none";
      };
    });

    // Override all existing BYOK buttons across every page to open this unified Hub
    document.querySelectorAll("[data-open-byok]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopImmediatePropagation();
        const old = document.getElementById("byokModal");
        if (old) old.classList.remove("open");
        this.syncGlobalUI();
        wrap.classList.add("open");
      }, true);
    });

    this.syncGlobalUI();
  },

  syncGlobalUI() {
    // Update nav BYOK button to show live status on every page
    document.querySelectorAll("[data-open-byok]").forEach((b) => {
      if (b.closest(".top-nav") || b.closest(".mobile-drawer")) {
        b.innerHTML = `<span class="mini-orb"></span>${this.isSignedIn() ? "Account · On" : "Settings / Login"}`;
      }
    });
    const acc = document.getElementById("ssTabAccount");
    if (acc) {
      if (this.isSignedIn()) {
        acc.innerHTML = `<div class="ss-prov"><div style="font-size:13px;"><strong>Signed in:</strong> ${this.getUserEmail()}</div><div style="font-size:12px;color:#059669;margin-top:4px;">Workspace connection active</div><button type="button" id="ssSignOutBtn" class="btn btn-light" style="margin-top:12px;width:100%;">Sign Out</button></div>`;
        acc.querySelector("#ssSignOutBtn").onclick = () => { this.signOut(); };
      } else {
        acc.innerHTML = `<p style="font-size:13px;color:#475569;margin:0 0 10px;">Sign in or create an account to save publishers &amp; sync your dashboard.</p>
          <input id="ssEmail" type="email" placeholder="you@example.com" style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;margin-bottom:8px;" />
          <input id="ssPass" type="password" placeholder="Password (min 6 chars)" style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;margin-bottom:10px;" />
          <div style="display:flex;gap:8px;"><button id="ssInBtn" type="button" class="btn btn-emerald" style="flex:1;">Sign In</button><button id="ssUpBtn" type="button" class="btn btn-violet" style="flex:1;">Create Account</button></div>
          <div id="ssAuthMsg" style="font-size:12px;margin-top:8px;color:#475569;"></div>`;
        const msgEl = acc.querySelector("#ssAuthMsg");
        acc.querySelector("#ssInBtn").onclick = async () => {
          msgEl.textContent = "Signing in...";
          const r = await this.signIn(acc.querySelector("#ssEmail").value.trim(), acc.querySelector("#ssPass").value);
          msgEl.textContent = r.ok ? "Signed in!" : r.error;
        };
        acc.querySelector("#ssUpBtn").onclick = async () => {
          msgEl.textContent = "Creating account...";
          const r = await this.signUp(acc.querySelector("#ssEmail").value.trim(), acc.querySelector("#ssPass").value);
          msgEl.textContent = r.ok ? (r.message || "Account created!") : r.error;
        };
      }
    }
    const byok = document.getElementById("ssTabByok");
    if (byok && !byok.dataset.built) {
      byok.dataset.built = "1";
      const map = this.getByokMap();
      byok.innerHTML = this.providers.map((p) => `
        <div class="ss-prov">
          <div style="display:flex;justify-content:space-between;font-size:12.5px;">
            <strong>${p.name} <span style="color:#64748b;font-weight:500;">· ${p.group}</span></strong>
            <span id="ssSt_${p.id}" style="color:${map[p.id] ? "#059669" : "#64748b"};">${map[p.id] ? "Saved" : "Not connected"}</span>
          </div>
          <div class="ss-prov-row">
            <input id="ssKey_${p.id}" type="password" value="${map[p.id] || ""}" placeholder="${p.placeholder}" />
            <button type="button" data-sstest="${p.id}" class="btn btn-dark" style="padding:7px 12px;font-size:12px;">Test &amp; Save</button>
          </div>
        </div>`).join("");
      byok.querySelectorAll("[data-sstest]").forEach((btn) => {
        btn.onclick = async () => {
          const id = btn.dataset.sstest;
          const val = byok.querySelector(`#ssKey_${id}`).value.trim();
          const st = byok.querySelector(`#ssSt_${id}`);
          st.textContent = "Testing..."; st.style.color = "#475569";
          const res = await this.testProviderKey(id, val);
          if (res.ok && val) this.saveByokKey(id, val);
          st.textContent = res.ok ? "Connected" : "Failed";
          st.style.color = res.ok ? "#059669" : "#dc2626";
          this.toast(res.msg, res.ok ? "ok" : "err");
        };
      });
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  window.SequenceSkyAuth.injectGlobalSettingsHub();
});
