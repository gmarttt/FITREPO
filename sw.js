// FITFAT · service worker v4
// La app se guarda en el móvil y se abre desde ahí, sin descargarla otra vez.
// Las versiones nuevas llegan con el aviso «Hay una versión nueva» (botón Actualizar).
const C = "fitfat-v4";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.headers.has("range")) return; // la comprobación de versión va directa a la red
  e.respondWith((async () => {
    const c = await caches.open(C);
    const hit = await c.match(r, { ignoreSearch: true });
    if (hit) return hit; // ya está guardado: no se descarga nada
    try {
      const n = await fetch(r);
      if (n && n.ok && n.type === "basic") c.put(r, n.clone());
      return n;
    } catch (err) {
      return (await c.match("./index.html")) || Response.error();
    }
  })());
});
