/* ERAS 腸衛教 App：離線快取（自動產生，版本 aabe57eb） */
var CACHE = 'eras-crs-aabe57eb';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=aabe57eb", "assets/admin.css?v=aabe57eb", "assets/admin.js?v=aabe57eb", "assets/apadmin.js?v=aabe57eb", "assets/apais.js?v=aabe57eb", "assets/app.css?v=aabe57eb", "assets/app.js?v=aabe57eb", "assets/ask.js?v=aabe57eb", "assets/care_items.js?v=aabe57eb", "assets/fadmin.js?v=aabe57eb", "assets/followup.js?v=aabe57eb", "assets/install.js?v=aabe57eb", "assets/nodes.js?v=aabe57eb", "assets/notices.js?v=aabe57eb", "assets/qadmin.js?v=aabe57eb", "assets/questions.js?v=aabe57eb", "assets/research.js?v=aabe57eb", "assets/sadmin.js?v=aabe57eb", "assets/store.js?v=aabe57eb", "assets/survey.js?v=aabe57eb", "assets/teachback.js?v=aabe57eb", "assets/team.js?v=aabe57eb", "icons/apple-touch-icon.png?v=aabe57eb", "icons/icon-192.png?v=aabe57eb", "icons/icon-512.png?v=aabe57eb", "icons/maskable-512.png?v=aabe57eb", "img/eras_team.jpg?v=aabe57eb", "img/welcome_1.jpg?v=aabe57eb", "img/welcome_2.jpg?v=aabe57eb", "img/welcome_3.jpg?v=aabe57eb"];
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
