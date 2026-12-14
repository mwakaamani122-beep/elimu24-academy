/* Offline cache. Change VERSION whenever you upload new files so phones refresh. */
var VERSION = "elimu24-v16";
var FILES = ["./", "index.html", "style.css", "app.js", "config.js", "firebase-config.js", "manifest.json",
  "content/classes.js", "account.js", "admin.js", "books.js", "content/setbooks.js", "content/videos.js", "content/g1-math.js", "content/g1-eng.js", "content/g1-kisw.js", "content/g1-env.js", "content/g2-math.js", "content/g2-eng.js", "content/g2-kisw.js", "content/g2-env.js", "content/g3-math.js", "content/g3-eng.js", "content/g3-kisw.js", "content/g3-env.js", "content/g4.js", "content/g10-math.js", "content/g10-eng.js", "content/g10-kisw.js", "content/g10-bio.js", "content/g10-chem.js", "content/g10-phys.js", "content/g10-hist.js", "content/g10-geo.js", "content/g10-bus.js", "content/g7.js", "content/g8.js", "content/g9.js", "content/g5.js", "content/g6.js", "content/form1.js", "content/form2.js", "content/form3.js", "content/form4.js",
  "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match("index.html"); }); }));
});