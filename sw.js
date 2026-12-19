/* ERAS 腸衛教 App：離線快取（自動產生，版本 d463137c） */
var CACHE = 'eras-crs-d463137c';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=d463137c", "assets/admin.css?v=d463137c", "assets/admin.js?v=d463137c", "assets/apadmin.js?v=d463137c", "assets/apais.js?v=d463137c", "assets/app.css?v=d463137c", "assets/app.js?v=d463137c", "assets/ask.js?v=d463137c", "assets/care_items.js?v=d463137c", "assets/cloud.js?v=d463137c", "assets/fadmin.js?v=d463137c", "assets/followup.js?v=d463137c", "assets/install.js?v=d463137c", "assets/jrs_form.js?v=d463137c", "assets/master_export.js?v=d463137c", "assets/nodes.js?v=d463137c", "assets/notices.js?v=d463137c", "assets/qadmin.js?v=d463137c", "assets/questions.js?v=d463137c", "assets/reports.js?v=d463137c", "assets/research.js?v=d463137c", "assets/sadmin.js?v=d463137c", "assets/store.js?v=d463137c", "assets/survey.js?v=d463137c", "assets/teachback.js?v=d463137c", "assets/team.js?v=d463137c", "icons/apple-touch-icon.png?v=d463137c", "icons/icon-192.png?v=d463137c", "icons/icon-512.png?v=d463137c", "icons/maskable-512.png?v=d463137c", "img/eras_team.jpg?v=d463137c", "img/welcome_1.jpg?v=d463137c", "img/welcome_2.jpg?v=d463137c", "img/welcome_3.jpg?v=d463137c"];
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
