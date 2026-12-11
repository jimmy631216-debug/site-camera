/* 工地查驗相機 — 離線快取 */
var CACHE = "sic-v5";
var ASSETS = ["./","./index.html","./manifest.webmanifest","./vendor/jszip.min.js","./icon-192.png","./icon-512.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return k === CACHE ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  if(new URL(req.url).origin !== self.location.origin) return;
  var u = new URL(req.url);
  var wantFresh = (req.mode === "navigate") ||
                  /\.(html|js|webmanifest)$/.test(u.pathname) ||
                  /\/$/.test(u.pathname);
  var hit = wantFresh ? fetch(req.url, {cache: "reload", credentials: "same-origin"}) : fetch(req);
  e.respondWith(
    hit.then(function(res){
      var copy = res.clone();
      caches.open(CACHE).then(function(c){ c.put(req, copy); }).catch(function(){});
      return res;
    }).catch(function(){
      return caches.match(req).then(function(cached){ return cached || caches.match("./index.html"); });
    })
  );
});
