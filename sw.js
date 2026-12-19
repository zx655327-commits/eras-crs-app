/* ERAS 腸衛教 App：離線快取（自動產生，版本 1ca6b2f0） */
var CACHE = 'eras-crs-1ca6b2f0';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=1ca6b2f0", "assets/admin.css?v=1ca6b2f0", "assets/admin.js?v=1ca6b2f0", "assets/apadmin.js?v=1ca6b2f0", "assets/apais.js?v=1ca6b2f0", "assets/app.css?v=1ca6b2f0", "assets/app.js?v=1ca6b2f0", "assets/ask.js?v=1ca6b2f0", "assets/care_items.js?v=1ca6b2f0", "assets/cloud.js?v=1ca6b2f0", "assets/fadmin.js?v=1ca6b2f0", "assets/followup.js?v=1ca6b2f0", "assets/install.js?v=1ca6b2f0", "assets/jrs_form.js?v=1ca6b2f0", "assets/master_export.js?v=1ca6b2f0", "assets/nodes.js?v=1ca6b2f0", "assets/notices.js?v=1ca6b2f0", "assets/qadmin.js?v=1ca6b2f0", "assets/questions.js?v=1ca6b2f0", "assets/reports.js?v=1ca6b2f0", "assets/research.js?v=1ca6b2f0", "assets/sadmin.js?v=1ca6b2f0", "assets/store.js?v=1ca6b2f0", "assets/survey.js?v=1ca6b2f0", "assets/teachback.js?v=1ca6b2f0", "assets/team.js?v=1ca6b2f0", "icons/apple-touch-icon.png?v=1ca6b2f0", "icons/icon-192.png?v=1ca6b2f0", "icons/icon-512.png?v=1ca6b2f0", "icons/maskable-512.png?v=1ca6b2f0", "img/eras_team.jpg?v=1ca6b2f0", "img/welcome_1.jpg?v=1ca6b2f0", "img/welcome_2.jpg?v=1ca6b2f0", "img/welcome_3.jpg?v=1ca6b2f0"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('eras-crs-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (/\.mp4$/i.test(url.pathname)) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); return res;
    }).catch(function () { return caches.match(req).then(function (r) { return r || caches.match('index.html'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) {
    var net = fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return r; });
    return r || net;
  }));
});
