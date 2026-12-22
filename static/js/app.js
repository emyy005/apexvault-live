(function () {
  window.showToast = function (msg, isErr) {
    let el = document.getElementById("apex-toast");
    if (!el) { el = document.createElement("div"); el.id = "apex-toast"; document.body.appendChild(el); }
    el.textContent = msg;
    el.className = "toast show" + (isErr ? " error" : "");
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove("show"), 3500);
  };
  window.setApexTheme = function (mode) {
    const isLight = mode === "light";
    document.body.classList.toggle("light-theme", isLight);
    localStorage.setItem("apex_theme", isLight ? "light" : "dark");
  };
  document.addEventListener("DOMContentLoaded", () => {
    window.setApexTheme(localStorage.getItem("apex_theme") || "dark");
    const openBtn = document.getElementById("menu-btn");
    const closeBtn = document.getElementById("drawer-close");
    const drawer = document.getElementById("apex-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    if (openBtn && drawer && backdrop) {
      openBtn.addEventListener("click", () => { drawer.classList.add("open"); backdrop.classList.add("open"); });
      if (closeBtn) closeBtn.addEventListener("click", () => { drawer.classList.remove("open"); backdrop.classList.remove("open"); });
      backdrop.addEventListener("click", () => { drawer.classList.remove("open"); backdrop.classList.remove("open"); });
    }
    const fab = document.getElementById("support-fab");
    const modal = document.getElementById("support-modal");
    if (fab && modal) fab.addEventListener("click", () => modal.classList.toggle("open"));
  });
})();
