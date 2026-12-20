/* ERAS 腸衛教 App：離線快取（自動產生，版本 5a38f12e） */
var CACHE = 'eras-crs-5a38f12e';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=5a38f12e", "assets/admin.css?v=5a38f12e", "assets/admin.js?v=5a38f12e", "assets/apadmin.js?v=5a38f12e", "assets/apais.js?v=5a38f12e", "assets/app.css?v=5a38f12e", "assets/app.js?v=5a38f12e", "assets/ask.js?v=5a38f12e", "assets/care_items.js?v=5a38f12e", "assets/cloud.js?v=5a38f12e", "assets/fadmin.js?v=5a38f12e", "assets/followup.js?v=5a38f12e", "assets/install.js?v=5a38f12e", "assets/jrs_form.js?v=5a38f12e", "assets/master_export.js?v=5a38f12e", "assets/nodes.js?v=5a38f12e", "assets/notices.js?v=5a38f12e", "assets/qadmin.js?v=5a38f12e", "assets/questions.js?v=5a38f12e", "assets/reports.js?v=5a38f12e", "assets/research.js?v=5a38f12e", "assets/sadmin.js?v=5a38f12e", "assets/store.js?v=5a38f12e", "assets/survey.js?v=5a38f12e", "assets/teachback.js?v=5a38f12e", "assets/team.js?v=5a38f12e", "icons/apple-touch-icon.png?v=5a38f12e", "icons/icon-192.png?v=5a38f12e", "icons/icon-512.png?v=5a38f12e", "icons/maskable-512.png?v=5a38f12e", "img/eras_team.jpg?v=5a38f12e", "img/welcome_1.jpg?v=5a38f12e", "img/welcome_2.jpg?v=5a38f12e", "img/welcome_3.jpg?v=5a38f12e"];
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
