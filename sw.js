/* ERAS 腸衛教 App：離線快取（自動產生，版本 cd26db8c） */
var CACHE = 'eras-crs-cd26db8c';
var SHELL = ["./", "index.html", "team.html", "manifest.webmanifest?v=cd26db8c", "assets/admin.css?v=cd26db8c", "assets/admin.js?v=cd26db8c", "assets/apadmin.js?v=cd26db8c", "assets/apais.js?v=cd26db8c", "assets/app.css?v=cd26db8c", "assets/app.js?v=cd26db8c", "assets/ask.js?v=cd26db8c", "assets/care_items.js?v=cd26db8c", "assets/cloud.js?v=cd26db8c", "assets/fadmin.js?v=cd26db8c", "assets/followup.js?v=cd26db8c", "assets/install.js?v=cd26db8c", "assets/jrs_form.js?v=cd26db8c", "assets/master_export.js?v=cd26db8c", "assets/nodes.js?v=cd26db8c", "assets/notices.js?v=cd26db8c", "assets/qadmin.js?v=cd26db8c", "assets/questions.js?v=cd26db8c", "assets/reports.js?v=cd26db8c", "assets/research.js?v=cd26db8c", "assets/sadmin.js?v=cd26db8c", "assets/store.js?v=cd26db8c", "assets/survey.js?v=cd26db8c", "assets/teachback.js?v=cd26db8c", "assets/team.js?v=cd26db8c", "icons/apple-touch-icon.png?v=cd26db8c", "icons/icon-192.png?v=cd26db8c", "icons/icon-512.png?v=cd26db8c", "icons/maskable-512.png?v=cd26db8c", "img/eras_team.jpg?v=cd26db8c", "img/welcome_1.jpg?v=cd26db8c", "img/welcome_2.jpg?v=cd26db8c", "img/welcome_3.jpg?v=cd26db8c"];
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
