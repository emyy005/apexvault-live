// ApexVault Capital - Supabase Client & Helpers
(function () {
  const cfg = window.APEX_CONFIG || {};
  const isConfigured =
    Boolean(cfg.SUPABASE_URL) &&
    Boolean(cfg.SUPABASE_ANON_KEY) &&
    !cfg.SUPABASE_URL.includes("YOUR_") &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR_");

  let client = null;
  if (isConfigured && window.supabase && typeof window.supabase.createClient === "function") {
    client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
  }

  async function getSession() {
    if (!client) return null;
    const { data } = await client.auth.getSession();
    return data.session || null;
  }

  async function getUser() {
    if (!client) return null;
    const { data } = await client.auth.getUser();
    return data.user || null;
  }

  async function getProfile(userId) {
    if (!client || !userId) return null;
    const { data, error } = await client
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) return null;
    return data;
  }

  async function trackEvent(eventType, path, metadata) {
    if (!client) return;
    try {
      const user = await getUser();
      await client.from("activity_logs").insert({
        user_id: user ? user.id : null,
        event_type: eventType,
        path: path || window.location.pathname,
        metadata: metadata || {}
      });
    } catch (_) {}
  }

  async function signOut() {
    if (!client) return;
    await trackEvent("auth.signed_out", window.location.pathname);
    await client.auth.signOut();
    window.location.href = "index.html";
  }

  window.ApexDB = {
    isConfigured,
    client,
    getSession,
    getUser,
    getProfile,
    trackEvent,
    signOut
  };
})();
