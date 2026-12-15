/* رمضان ١٤٤٨ — service worker */
const VERSION = "ramadan-v74e";
const CORE = [
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./apple-touch-icon.png",
  "./favicon-32.png"
];

/* مهلة قصيرة لطلب الصفحة من النت قبل ما نرجع للمحفوظ */
const NAV_TIMEOUT = 3500;

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      // reload: نتفادى كاش المتصفح وقت التثبيت
      .then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms));
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }

  // فتح الصفحة: النت الأول بمهلة قصيرة، والمحفوظ للطوارئ فقط
  if (req.mode === "navigate") {
    const net = fetch(req, { cache: "no-store" }).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put("./index.html", copy)).catch(() => {});
      }
      return res;
    });
    e.respondWith(
      Promise.race([net, timeout(NAV_TIMEOUT)]).catch(() =>
        caches.match("./index.html", { ignoreSearch: true })
          .then((r) => r || net)
      )
    );
    return;
  }

  // نفس الموقع: من الكاش الأول
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // مواقيت الصلاة: النت الأول ومن حفظ آخر نسخة لو النت قطع
  if (url.hostname === "api.aladhan.com") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // الباقي (التفسير والصوت) يروح للنت زي ما هو
});
