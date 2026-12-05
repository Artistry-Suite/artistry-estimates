const CACHE = "artistry-estimates-v1-5";
const ASSETS = [
  "./", "./index.html", "./style.css", "./app.js", "./proposal.js", "./manifest.webmanifest", "./favicon.ico",
  "./icons/favicon-32.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-192-maskable.png", "./icons/icon-512-maskable.png", "./icons/apple-touch-icon.png",
  "./sounds/click.mp3", "./sounds/coin.mp3", "./assets/logo.png", "./assets/master.pdf",
  "./assets/fonts/LiberationSans-Regular.ttf", "./assets/fonts/LiberationSans-Bold.ttf",
  "./vendor/pdf-lib.min.js", "./vendor/fontkit.umd.min.js", "./vendor/fflate.min.js",
  "./vendor/pdf.min.mjs", "./vendor/pdf.worker.min.mjs"
];
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("artistry-estimates-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(event.request, { ignoreSearch: true }).then(function (cached) {
      var fetched = fetch(event.request).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") cache.put(event.request, res.clone());
        return res;
      }).catch(function () { return cached || cache.match("./index.html"); });
      return cached || fetched;
    });
  }));
});
