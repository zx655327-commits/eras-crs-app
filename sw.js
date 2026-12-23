/* ERAS 腸衛教 App：離線快取（自動產生，版本 c0bba1ca） */
var CACHE = 'eras-crs-c0bba1ca';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=c0bba1ca", "assets/admin.css?v=c0bba1ca", "assets/admin.js?v=c0bba1ca", "assets/apadmin.js?v=c0bba1ca", "assets/apais.js?v=c0bba1ca", "assets/app.css?v=c0bba1ca", "assets/app.js?v=c0bba1ca", "assets/ask.js?v=c0bba1ca", "assets/care_items.js?v=c0bba1ca", "assets/cloud.js?v=c0bba1ca", "assets/fadmin.js?v=c0bba1ca", "assets/followup.js?v=c0bba1ca", "assets/install.js?v=c0bba1ca", "assets/jrs_form.js?v=c0bba1ca", "assets/master_export.js?v=c0bba1ca", "assets/nodes.js?v=c0bba1ca", "assets/notices.js?v=c0bba1ca", "assets/qadmin.js?v=c0bba1ca", "assets/questions.js?v=c0bba1ca", "assets/reports.js?v=c0bba1ca", "assets/research.js?v=c0bba1ca", "assets/sadmin.js?v=c0bba1ca", "assets/store.js?v=c0bba1ca", "assets/survey.js?v=c0bba1ca", "assets/teachback.js?v=c0bba1ca", "assets/team.js?v=c0bba1ca", "icons/apple-touch-icon.png?v=c0bba1ca", "icons/icon-192.png?v=c0bba1ca", "icons/icon-512.png?v=c0bba1ca", "icons/maskable-512.png?v=c0bba1ca", "img/eras_team.jpg?v=c0bba1ca", "img/welcome_1.jpg?v=c0bba1ca", "img/welcome_2.jpg?v=c0bba1ca", "img/welcome_3.jpg?v=c0bba1ca"];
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
