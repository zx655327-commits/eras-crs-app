/* ERAS 腸衛教 App：離線快取（自動產生，版本 3fb18fd8） */
var CACHE = 'eras-crs-3fb18fd8';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=3fb18fd8", "assets/accounts.js?v=3fb18fd8", "assets/admin.css?v=3fb18fd8", "assets/admin.js?v=3fb18fd8", "assets/apadmin.js?v=3fb18fd8", "assets/apais.js?v=3fb18fd8", "assets/app.css?v=3fb18fd8", "assets/app.js?v=3fb18fd8", "assets/ask.js?v=3fb18fd8", "assets/care_items.js?v=3fb18fd8", "assets/cloud.js?v=3fb18fd8", "assets/fadmin.js?v=3fb18fd8", "assets/followup.js?v=3fb18fd8", "assets/install.js?v=3fb18fd8", "assets/jrs_form.js?v=3fb18fd8", "assets/master_export.js?v=3fb18fd8", "assets/nodes.js?v=3fb18fd8", "assets/notices.js?v=3fb18fd8", "assets/qadmin.js?v=3fb18fd8", "assets/questions.js?v=3fb18fd8", "assets/research.js?v=3fb18fd8", "assets/sadmin.js?v=3fb18fd8", "assets/store.js?v=3fb18fd8", "assets/survey.js?v=3fb18fd8", "assets/teachback.js?v=3fb18fd8", "assets/team.js?v=3fb18fd8", "icons/apple-touch-icon.png?v=3fb18fd8", "icons/icon-192.png?v=3fb18fd8", "icons/icon-512.png?v=3fb18fd8", "icons/maskable-512.png?v=3fb18fd8", "img/eras_team.jpg?v=3fb18fd8", "img/welcome_1.jpg?v=3fb18fd8", "img/welcome_2.jpg?v=3fb18fd8", "img/welcome_3.jpg?v=3fb18fd8"];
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
