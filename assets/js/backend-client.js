// Same-origin client for the FastAPI backend.
(function () {
  async function getSession() {
    const response = await fetch("/api/session", { credentials: "same-origin" });
    if (!response.ok) throw new Error("Unable to load account session.");
    return response.json();
  }

  async function getUser() {
    const session = await getSession();
    return session.authenticated ? session.user : null;
  }

  async function getProfile(userId) {
    const user = await getUser();
    return user && String(user.id) === String(userId) ? user : null;
  }

  async function trackEvent(eventType, path, metadata) {
    const response = await fetch("/api/event", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: eventType, path, metadata: metadata || {} })
    });
    if (!response.ok) throw new Error("Unable to record account event.");
    return response.json();
  }

  window.ApexDB = {
    isConfigured: true,
    client: null,
    getSession,
    getUser,
    getProfile,
    trackEvent,
    signOut() {
      window.location.assign("/auth/logout");
    }
  };
})();
