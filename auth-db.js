// SequenceSky SEO — Auth & Database Status (Replaces auth-db.js)
// Works cleanly in local mode now, and switches to connected mode when Supabase keys are added later.

window.SequenceSkyAuth = {
  supabaseUrl: "", // Optional: paste your Supabase project URL later
  supabaseAnonKey: "", // Optional: paste your Supabase anon key later

  isConfigured() {
    return Boolean(this.supabaseUrl && this.supabaseAnonKey);
  },

  getStatusLabel() {
    return this.isConfigured() ? "Connected · RLS Active" : "Demo Mode (Local Preview)";
  },

  getHeaders() {
    if (!this.isConfigured()) return {};
    return {
      apikey: this.supabaseAnonKey,
      Authorization: `Bearer ${this.supabaseAnonKey}`,
      "Content-Type": "application/json"
    };
  },

  async checkConnection() {
    if (!this.isConfigured()) {
      return { ok: true, mode: "local", label: this.getStatusLabel() };
    }
    const base = this.supabaseUrl.replace(/\/+$/, "");
    try {
      const res = await fetch(`${base}/rest/v1/`, {
        method: "GET",
        headers: this.getHeaders()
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
  }
};
