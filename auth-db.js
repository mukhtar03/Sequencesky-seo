window.SequenceSkyAuth = {
  supabaseUrl: "", // Paste your Supabase project URL
  supabaseAnonKey: "", // Paste your Supabase anon key
  isConfigured() {
    return Boolean(this.supabaseUrl && this.supabaseAnonKey);
  },
  getStatusLabel() {
    return this.isConfigured() ? "Connected · RLS Active" : "Demo Mode (Local Preview)";
  }
};
