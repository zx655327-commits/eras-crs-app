/* ERAS 腸衛教 App：離線快取（自動產生，版本 892d23a6） */
var CACHE = 'eras-crs-892d23a6';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=892d23a6", "assets/admin.css?v=892d23a6", "assets/admin.js?v=892d23a6", "assets/apadmin.js?v=892d23a6", "assets/apais.js?v=892d23a6", "assets/app.css?v=892d23a6", "assets/app.js?v=892d23a6", "assets/ask.js?v=892d23a6", "assets/care_items.js?v=892d23a6", "assets/fadmin.js?v=892d23a6", "assets/followup.js?v=892d23a6", "assets/install.js?v=892d23a6", "assets/nodes.js?v=892d23a6", "assets/notices.js?v=892d23a6", "assets/qadmin.js?v=892d23a6", "assets/questions.js?v=892d23a6", "assets/research.js?v=892d23a6", "assets/sadmin.js?v=892d23a6", "assets/store.js?v=892d23a6", "assets/survey.js?v=892d23a6", "assets/teachback.js?v=892d23a6", "assets/team.js?v=892d23a6", "icons/apple-touch-icon.png?v=892d23a6", "icons/icon-192.png?v=892d23a6", "icons/icon-512.png?v=892d23a6", "icons/maskable-512.png?v=892d23a6", "img/eras_team.jpg?v=892d23a6", "img/welcome_1.jpg?v=892d23a6", "img/welcome_2.jpg?v=892d23a6", "img/welcome_3.jpg?v=892d23a6"];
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
