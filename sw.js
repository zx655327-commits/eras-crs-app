/* ERAS 腸衛教 App：離線快取（自動產生，版本 fe3d2339） */
var CACHE = 'eras-crs-fe3d2339';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=fe3d2339", "assets/accounts.js?v=fe3d2339", "assets/admin.css?v=fe3d2339", "assets/admin.js?v=fe3d2339", "assets/apadmin.js?v=fe3d2339", "assets/apais.js?v=fe3d2339", "assets/app.css?v=fe3d2339", "assets/app.js?v=fe3d2339", "assets/ask.js?v=fe3d2339", "assets/care_items.js?v=fe3d2339", "assets/cloud.js?v=fe3d2339", "assets/fadmin.js?v=fe3d2339", "assets/followup.js?v=fe3d2339", "assets/install.js?v=fe3d2339", "assets/jrs_form.js?v=fe3d2339", "assets/master_export.js?v=fe3d2339", "assets/nodes.js?v=fe3d2339", "assets/notices.js?v=fe3d2339", "assets/qadmin.js?v=fe3d2339", "assets/questions.js?v=fe3d2339", "assets/research.js?v=fe3d2339", "assets/sadmin.js?v=fe3d2339", "assets/store.js?v=fe3d2339", "assets/survey.js?v=fe3d2339", "assets/teachback.js?v=fe3d2339", "assets/team.js?v=fe3d2339", "icons/apple-touch-icon.png?v=fe3d2339", "icons/icon-192.png?v=fe3d2339", "icons/icon-512.png?v=fe3d2339", "icons/maskable-512.png?v=fe3d2339", "img/eras_team.jpg?v=fe3d2339", "img/welcome_1.jpg?v=fe3d2339", "img/welcome_2.jpg?v=fe3d2339", "img/welcome_3.jpg?v=fe3d2339"];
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
