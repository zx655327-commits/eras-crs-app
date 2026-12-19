/* ERAS 腸衛教 App：離線快取（自動產生，版本 4bb25bfb） */
var CACHE = 'eras-crs-4bb25bfb';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=4bb25bfb", "assets/accounts.js?v=4bb25bfb", "assets/admin.css?v=4bb25bfb", "assets/admin.js?v=4bb25bfb", "assets/apadmin.js?v=4bb25bfb", "assets/apais.js?v=4bb25bfb", "assets/app.css?v=4bb25bfb", "assets/app.js?v=4bb25bfb", "assets/ask.js?v=4bb25bfb", "assets/care_items.js?v=4bb25bfb", "assets/cloud.js?v=4bb25bfb", "assets/fadmin.js?v=4bb25bfb", "assets/followup.js?v=4bb25bfb", "assets/install.js?v=4bb25bfb", "assets/jrs_form.js?v=4bb25bfb", "assets/nodes.js?v=4bb25bfb", "assets/notices.js?v=4bb25bfb", "assets/qadmin.js?v=4bb25bfb", "assets/questions.js?v=4bb25bfb", "assets/research.js?v=4bb25bfb", "assets/sadmin.js?v=4bb25bfb", "assets/store.js?v=4bb25bfb", "assets/survey.js?v=4bb25bfb", "assets/teachback.js?v=4bb25bfb", "assets/team.js?v=4bb25bfb", "icons/apple-touch-icon.png?v=4bb25bfb", "icons/icon-192.png?v=4bb25bfb", "icons/icon-512.png?v=4bb25bfb", "icons/maskable-512.png?v=4bb25bfb", "img/eras_team.jpg?v=4bb25bfb", "img/welcome_1.jpg?v=4bb25bfb", "img/welcome_2.jpg?v=4bb25bfb", "img/welcome_3.jpg?v=4bb25bfb"];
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
