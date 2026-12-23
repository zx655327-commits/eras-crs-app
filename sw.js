/* ERAS 腸衛教 App：離線快取（自動產生，版本 d8ab65f8） */
var CACHE = 'eras-crs-d8ab65f8';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=d8ab65f8", "assets/admin.css?v=d8ab65f8", "assets/admin.js?v=d8ab65f8", "assets/apadmin.js?v=d8ab65f8", "assets/apais.js?v=d8ab65f8", "assets/app.css?v=d8ab65f8", "assets/app.js?v=d8ab65f8", "assets/ask.js?v=d8ab65f8", "assets/care_items.js?v=d8ab65f8", "assets/cloud.js?v=d8ab65f8", "assets/fadmin.js?v=d8ab65f8", "assets/followup.js?v=d8ab65f8", "assets/install.js?v=d8ab65f8", "assets/jrs_form.js?v=d8ab65f8", "assets/master_export.js?v=d8ab65f8", "assets/nodes.js?v=d8ab65f8", "assets/notices.js?v=d8ab65f8", "assets/qadmin.js?v=d8ab65f8", "assets/questions.js?v=d8ab65f8", "assets/reports.js?v=d8ab65f8", "assets/research.js?v=d8ab65f8", "assets/sadmin.js?v=d8ab65f8", "assets/store.js?v=d8ab65f8", "assets/survey.js?v=d8ab65f8", "assets/teachback.js?v=d8ab65f8", "assets/team.js?v=d8ab65f8", "icons/apple-touch-icon.png?v=d8ab65f8", "icons/icon-192.png?v=d8ab65f8", "icons/icon-512.png?v=d8ab65f8", "icons/maskable-512.png?v=d8ab65f8", "img/eras_team.jpg?v=d8ab65f8", "img/welcome_1.jpg?v=d8ab65f8", "img/welcome_2.jpg?v=d8ab65f8", "img/welcome_3.jpg?v=d8ab65f8"];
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
