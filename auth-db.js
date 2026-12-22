// SequenceSky SEO — Auth, Workspace & Database Helper (Replaces auth-db.js)
// Keeps your Supabase connection and adds Sign In, Sign Up, Sign Out, and Save Publishers.

window.SequenceSkyAuth = {
  supabaseUrl: "https://caudkmdabkisfonlxqdc.supabase.co",
  supabaseAnonKey: "sb_publishable_pmmRB8bO-Pwu3pBRXRD6dg_Rcjqt2d5",

  isConfigured() {
    return Boolean(this.supabaseUrl && this.supabaseAnonKey);
  },

  getBase() {
    return this.supabaseUrl.replace(/\/+$/, "");
  },

  getSession() {
    try {
      const raw = sessionStorage.getItem("sequencesky_session");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveSession(session) {
    try {
      if (session) {
        sessionStorage.setItem("sequencesky_session", JSON.stringify(session));
      } else {
        sessionStorage.removeItem("sequencesky_session");
      }
    } catch {
      // Ignore storage errors
    }
  },

  isSignedIn() {
    const s = this.getSession();
    return Boolean(s && s.access_token && s.user && s.user.id);
  },

  getUserEmail() {
    const s = this.getSession();
    return s?.user?.email || "";
  },

  getStatusLabel() {
    if (!this.isConfigured()) return "Demo Mode (Local Preview)";
    if (this.isSignedIn()) return `Signed in · ${this.getUserEmail()}`;
    return "Connected · Sign in to Save";
  },

  getHeaders(useUserToken = false) {
    if (!this.isConfigured()) return {};
    const s = this.getSession();
    const token = useUserToken && s?.access_token ? s.access_token : this.supabaseAnonKey;
    return {
      apikey: this.supabaseAnonKey,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };
  },

  async checkConnection() {
    if (!this.isConfigured()) {
      return { ok: true, mode: "local", label: this.getStatusLabel() };
    }
    try {
      const res = await fetch(`${this.getBase()}/rest/v1/`, {
        method: "GET",
        headers: this.getHeaders(false)
      });
      return {
        ok: res.ok,
        mode: res.ok ? "connected" : "error",
        label: res.ok ? this.getStatusLabel() : "Connection Issue · Using Local Preview"
      };
    } catch {
      return {
        ok: false,
        mode: "offline",
        label: "Offline · Using Local Preview"
      };
    }
  },

  async signUp(email, password) {
    const res = await fetch(`${this.getBase()}/auth/v1/signup`, {
      method: "POST",
      headers: this.getHeaders(false),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) {
      return { ok: false, error: data?.msg || data?.error_description || "Sign up failed." };
    }
    if (data.access_token) {
      this.saveSession(data);
      return { ok: true, needsConfirm: false, user: data.user };
    }
    return { ok: true, needsConfirm: true, message: "Check your email to confirm your account, then Sign In." };
  },

  async signIn(email, password) {
    const res = await fetch(`${this.getBase()}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: this.getHeaders(false),
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      return { ok: false, error: data?.error_description || data?.msg || "Wrong email or password." };
    }
    this.saveSession(data);
    return { ok: true, user: data.user };
  },

  signOut() {
    this.saveSession(null);
  },

  async ensureWorkspace() {
    const s = this.getSession();
    if (!s?.user?.id) return { ok: false, error: "Please sign in first." };

    const headers = this.getHeaders(true);
    const base = this.getBase();

    // Check existing workspace
    const listRes = await fetch(`${base}/rest/v1/workspaces?select=id,name&limit=1`, {
      method: "GET",
      headers
    });
    if (listRes.ok) {
      const existing = await listRes.json();
      if (existing.length > 0) return { ok: true, workspace: existing[0] };
    }

    // Create default workspace
    const wsRes = await fetch(`${base}/rest/v1/workspaces`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=representation" },
      body: JSON.stringify({ name: "My SequenceSky Workspace", owner_id: s.user.id })
    });
    if (!wsRes.ok) {
      return { ok: false, error: "Could not create workspace." };
    }
    const created = await wsRes.json();
    const ws = created[0];

    // Add owner to workspace_members so RLS allows saving publishers
    await fetch(`${base}/rest/v1/workspace_members`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=minimal" },
      body: JSON.stringify({ workspace_id: ws.id, user_id: s.user.id, role: "owner" })
    });

    return { ok: true, workspace: ws };
  },

  async savePublishers(rows) {
    if (!this.isSignedIn()) {
      return { ok: false, error: "Please sign in first to save to Supabase." };
    }
    if (!Array.isArray(rows) || !rows.length) {
      return { ok: false, error: "No rows to save." };
    }

    const wsResult = await this.ensureWorkspace();
    if (!wsResult.ok) return wsResult;

    const workspaceId = wsResult.workspace.id;
    const payload = rows.map((r) => ({
      workspace_id: workspaceId,
      domain: r.domain,
      dr: r.dr,
      traffic: r.traffic,
      ask_price: r.ask,
      fair_price: r.fair,
      risk_score: r.risk,
      risk_reason: r.reason || "",
      flagged: Boolean(r.flagged),
      source_name: "csv_xray",
      status: r.flagged ? "Blocked PBN" : "Shortlisted",
      raw_row: r
    }));

    const res = await fetch(`${this.getBase()}/rest/v1/publishers?on_conflict=workspace_id,domain`, {
      method: "POST",
      headers: { ...this.getHeaders(true), Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errText = await res.text();
      return { ok: false, error: `Save failed: ${errText.slice(0, 120)}` };
    }

    const saved = await res.json();
    return { ok: true, count: saved.length || payload.length };
  }
};
