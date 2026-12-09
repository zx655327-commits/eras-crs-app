/* ERAS 腸衛教 App：離線快取（自動產生，版本 a75c8f5a） */
var CACHE = 'eras-crs-a75c8f5a';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=a75c8f5a", "assets/accounts.js?v=a75c8f5a", "assets/admin.css?v=a75c8f5a", "assets/admin.js?v=a75c8f5a", "assets/apadmin.js?v=a75c8f5a", "assets/apais.js?v=a75c8f5a", "assets/app.css?v=a75c8f5a", "assets/app.js?v=a75c8f5a", "assets/ask.js?v=a75c8f5a", "assets/care_items.js?v=a75c8f5a", "assets/cloud.js?v=a75c8f5a", "assets/fadmin.js?v=a75c8f5a", "assets/followup.js?v=a75c8f5a", "assets/install.js?v=a75c8f5a", "assets/jrs_form.js?v=a75c8f5a", "assets/nodes.js?v=a75c8f5a", "assets/notices.js?v=a75c8f5a", "assets/qadmin.js?v=a75c8f5a", "assets/questions.js?v=a75c8f5a", "assets/research.js?v=a75c8f5a", "assets/sadmin.js?v=a75c8f5a", "assets/store.js?v=a75c8f5a", "assets/survey.js?v=a75c8f5a", "assets/teachback.js?v=a75c8f5a", "assets/team.js?v=a75c8f5a", "icons/apple-touch-icon.png?v=a75c8f5a", "icons/icon-192.png?v=a75c8f5a", "icons/icon-512.png?v=a75c8f5a", "icons/maskable-512.png?v=a75c8f5a", "img/eras_team.jpg?v=a75c8f5a", "img/welcome_1.jpg?v=a75c8f5a", "img/welcome_2.jpg?v=a75c8f5a", "img/welcome_3.jpg?v=a75c8f5a"];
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
