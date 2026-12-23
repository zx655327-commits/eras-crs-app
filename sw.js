/* ERAS 腸衛教 App：離線快取（自動產生，版本 900b236b） */
var CACHE = 'eras-crs-900b236b';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=900b236b", "assets/admin.css?v=900b236b", "assets/admin.js?v=900b236b", "assets/apadmin.js?v=900b236b", "assets/apais.js?v=900b236b", "assets/app.css?v=900b236b", "assets/app.js?v=900b236b", "assets/ask.js?v=900b236b", "assets/care_items.js?v=900b236b", "assets/cloud.js?v=900b236b", "assets/fadmin.js?v=900b236b", "assets/followup.js?v=900b236b", "assets/install.js?v=900b236b", "assets/jrs_form.js?v=900b236b", "assets/master_export.js?v=900b236b", "assets/nodes.js?v=900b236b", "assets/notices.js?v=900b236b", "assets/qadmin.js?v=900b236b", "assets/questions.js?v=900b236b", "assets/reports.js?v=900b236b", "assets/research.js?v=900b236b", "assets/sadmin.js?v=900b236b", "assets/store.js?v=900b236b", "assets/survey.js?v=900b236b", "assets/teachback.js?v=900b236b", "assets/team.js?v=900b236b", "icons/apple-touch-icon.png?v=900b236b", "icons/icon-192.png?v=900b236b", "icons/icon-512.png?v=900b236b", "icons/maskable-512.png?v=900b236b", "img/eras_team.jpg?v=900b236b", "img/welcome_1.jpg?v=900b236b", "img/welcome_2.jpg?v=900b236b", "img/welcome_3.jpg?v=900b236b"];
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
