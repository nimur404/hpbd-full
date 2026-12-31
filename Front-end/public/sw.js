self.addEventListener("push", (event) => {
  let payload = {};
  try { payload = event.data?.json() ?? {}; } catch { payload = { body: event.data?.text() ?? "You have a new private message." }; }
  event.waitUntil(self.registration.showNotification(payload.title || "HelpConnect message", {
    body: payload.body || "You have a new private message. Open HelpConnect to read it.",
    icon: "/images/logo/logo-orginal.png",
    badge: "/images/logo/logo-orginal.png",
    tag: payload.tag || "helpconnect-message",
    data: { url: payload.url || "/messages" },
  }));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/messages", self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
    const existing = clients.find((client) => client.url.startsWith(self.location.origin));
    if (existing) { existing.navigate(url); return existing.focus(); }
    return self.clients.openWindow(url);
  }));
});
