// ApexVault Capital - Drawer, Theme, Region, Cookies, Support & Auth Shell
(function () {
  function showToast(message, isError) {
    let el = document.getElementById("apex-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "apex-toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.className = "toast show" + (isError ? " error" : "");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 3600);
  }
  window.showToast = showToast;

  function applyTheme(mode) {
    const isLight = mode === "light";
    document.body.classList.toggle("light-theme", isLight);
    localStorage.setItem("apex_theme", isLight ? "light" : "dark");
    document.querySelectorAll("[data-theme-btn]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-theme-btn") === (isLight ? "light" : "dark"));
    });
  }
  window.setApexTheme = applyTheme;

  function applyCurrency(cur) {
    localStorage.setItem("apex_currency", cur);
    document.querySelectorAll("[data-currency-label]").forEach((el) => {
      el.textContent = cur;
    });
  }
  window.setApexCurrency = applyCurrency;

  function initDrawer() {
    const openBtn = document.getElementById("menu-btn");
    const closeBtn = document.getElementById("drawer-close");
    const drawer = document.getElementById("apex-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (!openBtn || !drawer || !backdrop) return;

    function open() { drawer.classList.add("open"); backdrop.classList.add("open"); }
    function close() { drawer.classList.remove("open"); backdrop.classList.remove("open"); }

    openBtn.addEventListener("click", open);
    if (closeBtn) closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", close);

    document.querySelectorAll("[data-sub-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("data-sub-toggle"));
        if (target) target.classList.toggle("open");
      });
    });

    const search = document.getElementById("drawer-search");
    if (search) {
      search.addEventListener("input", () => {
        const q = search.value.toLowerCase().trim();
        document.querySelectorAll("[data-nav-item]").forEach((row) => {
          const text = row.textContent.toLowerCase();
          row.style.display = !q || text.includes(q) ? "" : "none";
        });
      });
    }
  }

  function initCookiesAndSupport() {
    const consent = localStorage.getItem("apex_cookie_consent");
    const banner = document.getElementById("cookie-banner");
    if (banner && !consent) banner.classList.add("show");

    window.setCookieConsent = function (choice) {
      localStorage.setItem("apex_cookie_consent", choice);
      if (banner) banner.classList.remove("show");
      if (window.ApexDB && window.ApexDB.isConfigured) {
        window.ApexDB.trackEvent("privacy.cookie_consent", window.location.pathname, { choice });
      }
      showToast("Privacy preference saved: " + choice);
    };

    const fab = document.getElementById("support-fab");
    const modal = document.getElementById("support-modal");
    if (fab && modal) {
      fab.addEventListener("click", () => modal.classList.toggle("open"));
    }
  }

  async function initAuthHeader() {
    if (!window.ApexDB || !window.ApexDB.isConfigured) return;
    const session = await window.ApexDB.getSession();
    const authLinks = document.querySelectorAll("[data-auth-link]");
    const userOnly = document.querySelectorAll("[data-user-only]");
    const adminOnly = document.querySelectorAll("[data-admin-only]");

    if (session && session.user) {
      const profile = await window.ApexDB.getProfile(session.user.id);
      const isAdmin = profile && profile.role === "admin" && profile.is_active !== false;
      authLinks.forEach((a) => {
        a.textContent = "Dashboard";
        a.href = "dashboard.html";
      });
      userOnly.forEach((el) => (el.style.display = ""));
      adminOnly.forEach((el) => (el.style.display = isAdmin ? "" : "none"));
    } else {
      userOnly.forEach((el) => (el.style.display = "none"));
      adminOnly.forEach((el) => (el.style.display = "none"));
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(localStorage.getItem("apex_theme") || "dark");
    applyCurrency(localStorage.getItem("apex_currency") || "USD");
    initDrawer();
    initCookiesAndSupport();
    initAuthHeader();
    if (window.ApexDB && window.ApexDB.isConfigured) {
      window.ApexDB.trackEvent("page.view", window.location.pathname);
    }
  });
})();
