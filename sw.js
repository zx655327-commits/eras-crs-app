/* ERAS 腸衛教 App：離線快取（自動產生，版本 ba546776） */
var CACHE = 'eras-crs-ba546776';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=ba546776", "assets/accounts.js?v=ba546776", "assets/admin.css?v=ba546776", "assets/admin.js?v=ba546776", "assets/apadmin.js?v=ba546776", "assets/apais.js?v=ba546776", "assets/app.css?v=ba546776", "assets/app.js?v=ba546776", "assets/ask.js?v=ba546776", "assets/care_items.js?v=ba546776", "assets/cloud.js?v=ba546776", "assets/fadmin.js?v=ba546776", "assets/followup.js?v=ba546776", "assets/install.js?v=ba546776", "assets/jrs_form.js?v=ba546776", "assets/nodes.js?v=ba546776", "assets/notices.js?v=ba546776", "assets/qadmin.js?v=ba546776", "assets/questions.js?v=ba546776", "assets/research.js?v=ba546776", "assets/sadmin.js?v=ba546776", "assets/store.js?v=ba546776", "assets/survey.js?v=ba546776", "assets/teachback.js?v=ba546776", "assets/team.js?v=ba546776", "icons/apple-touch-icon.png?v=ba546776", "icons/icon-192.png?v=ba546776", "icons/icon-512.png?v=ba546776", "icons/maskable-512.png?v=ba546776", "img/eras_team.jpg?v=ba546776", "img/welcome_1.jpg?v=ba546776", "img/welcome_2.jpg?v=ba546776", "img/welcome_3.jpg?v=ba546776"];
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
