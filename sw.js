/* ERAS 腸衛教 App：離線快取（自動產生，版本 0c2c592e） */
var CACHE = 'eras-crs-0c2c592e';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=0c2c592e", "assets/accounts.js?v=0c2c592e", "assets/admin.css?v=0c2c592e", "assets/admin.js?v=0c2c592e", "assets/apadmin.js?v=0c2c592e", "assets/apais.js?v=0c2c592e", "assets/app.css?v=0c2c592e", "assets/app.js?v=0c2c592e", "assets/ask.js?v=0c2c592e", "assets/care_items.js?v=0c2c592e", "assets/cloud.js?v=0c2c592e", "assets/fadmin.js?v=0c2c592e", "assets/followup.js?v=0c2c592e", "assets/install.js?v=0c2c592e", "assets/jrs_form.js?v=0c2c592e", "assets/nodes.js?v=0c2c592e", "assets/notices.js?v=0c2c592e", "assets/qadmin.js?v=0c2c592e", "assets/questions.js?v=0c2c592e", "assets/research.js?v=0c2c592e", "assets/sadmin.js?v=0c2c592e", "assets/store.js?v=0c2c592e", "assets/survey.js?v=0c2c592e", "assets/teachback.js?v=0c2c592e", "assets/team.js?v=0c2c592e", "icons/apple-touch-icon.png?v=0c2c592e", "icons/icon-192.png?v=0c2c592e", "icons/icon-512.png?v=0c2c592e", "icons/maskable-512.png?v=0c2c592e", "img/eras_team.jpg?v=0c2c592e", "img/welcome_1.jpg?v=0c2c592e", "img/welcome_2.jpg?v=0c2c592e", "img/welcome_3.jpg?v=0c2c592e"];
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
