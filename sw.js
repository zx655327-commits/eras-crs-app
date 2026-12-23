/* ERAS 腸衛教 App：離線快取（自動產生，版本 59287b0b） */
var CACHE = 'eras-crs-59287b0b';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=59287b0b", "assets/admin.css?v=59287b0b", "assets/admin.js?v=59287b0b", "assets/apadmin.js?v=59287b0b", "assets/apais.js?v=59287b0b", "assets/app.css?v=59287b0b", "assets/app.js?v=59287b0b", "assets/ask.js?v=59287b0b", "assets/care_items.js?v=59287b0b", "assets/cloud.js?v=59287b0b", "assets/fadmin.js?v=59287b0b", "assets/followup.js?v=59287b0b", "assets/install.js?v=59287b0b", "assets/jrs_form.js?v=59287b0b", "assets/master_export.js?v=59287b0b", "assets/nodes.js?v=59287b0b", "assets/notices.js?v=59287b0b", "assets/qadmin.js?v=59287b0b", "assets/questions.js?v=59287b0b", "assets/reports.js?v=59287b0b", "assets/research.js?v=59287b0b", "assets/sadmin.js?v=59287b0b", "assets/store.js?v=59287b0b", "assets/survey.js?v=59287b0b", "assets/teachback.js?v=59287b0b", "assets/team.js?v=59287b0b", "icons/apple-touch-icon.png?v=59287b0b", "icons/icon-192.png?v=59287b0b", "icons/icon-512.png?v=59287b0b", "icons/maskable-512.png?v=59287b0b", "img/eras_team.jpg?v=59287b0b", "img/welcome_1.jpg?v=59287b0b", "img/welcome_2.jpg?v=59287b0b", "img/welcome_3.jpg?v=59287b0b"];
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
