// Cache hors connexion. Incrémenter VERSION à chaque mise à jour des fichiers.
const VERSION = "sq-v7";
const FICHIERS = ["./", "index.html", "style.css", "icons.js", "dessins.js", "config.js", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "polices/barlow-latin-400-normal.woff2", "polices/barlow-latin-600-normal.woff2", "polices/barlow-condensed-latin-600-normal.woff2", "polices/barlow-condensed-latin-700-normal.woff2"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("sq-v") && n !== VERSION).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" }).then(r => r || fetch(e.request).then(rep => {
    if (rep.ok && new URL(e.request.url).pathname.includes("/images/")) { const copie = rep.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); }
    return rep;
  })));
});
