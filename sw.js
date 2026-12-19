/* ERAS 腸衛教 App：離線快取（自動產生，版本 288292ae） */
var CACHE = 'eras-crs-288292ae';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=288292ae", "assets/accounts.js?v=288292ae", "assets/admin.css?v=288292ae", "assets/admin.js?v=288292ae", "assets/apadmin.js?v=288292ae", "assets/apais.js?v=288292ae", "assets/app.css?v=288292ae", "assets/app.js?v=288292ae", "assets/ask.js?v=288292ae", "assets/care_items.js?v=288292ae", "assets/cloud.js?v=288292ae", "assets/fadmin.js?v=288292ae", "assets/followup.js?v=288292ae", "assets/install.js?v=288292ae", "assets/jrs_form.js?v=288292ae", "assets/nodes.js?v=288292ae", "assets/notices.js?v=288292ae", "assets/qadmin.js?v=288292ae", "assets/questions.js?v=288292ae", "assets/research.js?v=288292ae", "assets/sadmin.js?v=288292ae", "assets/store.js?v=288292ae", "assets/survey.js?v=288292ae", "assets/teachback.js?v=288292ae", "assets/team.js?v=288292ae", "icons/apple-touch-icon.png?v=288292ae", "icons/icon-192.png?v=288292ae", "icons/icon-512.png?v=288292ae", "icons/maskable-512.png?v=288292ae", "img/eras_team.jpg?v=288292ae", "img/welcome_1.jpg?v=288292ae", "img/welcome_2.jpg?v=288292ae", "img/welcome_3.jpg?v=288292ae"];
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
