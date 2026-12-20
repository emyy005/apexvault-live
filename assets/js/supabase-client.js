// Shared Supabase Client & Auth Helpers
(function () {
  const cfg = window.APEX_CONFIG || {};
  const isConfigured =
    cfg.SUPABASE_URL &&
    !cfg.SUPABASE_URL.includes("YOUR_PROJECT_REF") &&
    cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_PUBLIC_KEY");

  window.isSupabaseConfigured = isConfigured;

  if (isConfigured && window.supabase) {
    window.sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  } else {
    window.sb = null;
    console.warn("[ApexVault] Supabase keys not yet configured in assets/js/config.js");
  }

  window.showToast = function (msg, isError = false) {
    let el = document.getElementById("apex-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "apex-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.style.borderColor = isError ? "#ef4444" : "#10b981";
    el.textContent = msg;
    el.style.display = "block";
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => {
      el.style.display = "none";
    }, 3600);
  };

  window.copyText = async function (text) {
    try {
      await navigator.clipboard.writeText(text);
      window.showToast("Copied to clipboard: " + text.slice(0, 18) + "...");
    } catch (e) {
      window.showToast("Copy failed", true);
    }
  };

  window.requireAuth = async function (requiredRole = null) {
    if (!window.sb) {
      window.showToast("Configure assets/js/config.js first", true);
      return null;
    }
    const { data: { session } } = await window.sb.auth.getSession();
    if (!session) {
      window.location.href = "auth.html";
      return null;
    }
    const { data: profile, error } = await window.sb
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();

    if (error || !profile) {
      window.location.href = "auth.html";
      return null;
    }
    if (requiredRole && profile.role !== requiredRole) {
      window.location.href = profile.role === "admin" ? "admin.html" : "dashboard.html";
      return null;
    }
    return { session, profile };
  };

  window.logoutUser = async function () {
    if (window.sb) await window.sb.auth.signOut();
    window.location.href = "index.html";
  };
})();
