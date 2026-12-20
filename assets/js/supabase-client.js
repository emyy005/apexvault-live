(function () {
  if (window.APEX_CONFIG && window.APEX_CONFIG.SUPABASE_URL && !window.APEX_CONFIG.SUPABASE_URL.includes("YOUR_PROJECT_REF") && window.supabase) {
    window.sb = window.supabase.createClient(window.APEX_CONFIG.SUPABASE_URL, window.APEX_CONFIG.SUPABASE_ANON_KEY);
  } else {
    window.sb = null;
  }

  window.toggleNav = function () {
    const el = document.getElementById("nav-links");
    if (el) el.classList.toggle("open");
  };

  window.showToast = function (msg, isError = false) {
    let t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = "show" + (isError ? " error" : "");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => { t.className = ""; }, 3200);
  };

  window.copyText = function (text) {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => window.showToast("Copied to clipboard."));
  };

  window.logoutUser = async function () {
    if (window.sb) await window.sb.auth.signOut();
    window.location.href = "auth.html";
  };

  window.requireAuth = async function (requireAdmin = false) {
    if (!window.sb) {
      window.showToast("Configure assets/js/config.js with Supabase credentials.", true);
      return null;
    }
    const { data: { session } } = await window.sb.auth.getSession();
    if (!session) {
      window.location.href = "auth.html";
      return null;
    }
    const { data: profile } = await window.sb.from("profiles").select("*").eq("id", session.user.id).single();
    if (requireAdmin && (!profile || profile.role !== "admin")) {
      window.location.href = "dashboard.html";
      return null;
    }
    return { session, profile: profile || { id: session.user.id, email: session.user.email, balance: 0, role: "client" } };
  };

  window.applySiteCMS = async function () {
    let cms = {};
    try {
      const cached = localStorage.getItem("apex_cms_cache");
      if (cached) cms = JSON.parse(cached);
    } catch (_) {}

    if (window.sb) {
      try {
        const { data } = await window.sb.from("site_content").select("*");
        if (data && data.length) {
          data.forEach(row => { cms[row.key] = row.value; });
          localStorage.setItem("apex_cms_cache", JSON.stringify(cms));
        }
        const { data: anns } = await window.sb.from("announcements").select("*").eq("active", true).order("created_at", { ascending: false }).limit(1);
        if (anns && anns.length) {
          const bar = document.getElementById("announcement-bar");
          if (bar) { bar.textContent = anns[0].message; bar.style.display = "block"; }
        }
      } catch (_) {}
    }

    document.querySelectorAll("[data-cms]").forEach(el => {
      const key = el.getAttribute("data-cms");
      if (cms[key] !== undefined && cms[key] !== "") el.textContent = cms[key];
    });

    const showDemo = cms.show_demo_label !== undefined ? String(cms.show_demo_label) !== "false" : (localStorage.getItem("apex_show_demo") !== "false");
    document.querySelectorAll(".demo-label").forEach(el => {
      el.style.display = showDemo ? "" : "none";
    });
  };

  document.addEventListener("DOMContentLoaded", window.applySiteCMS);
})();
