var CACHE="idea-builder-v2";
var FILES=["./","index.html","manifest.webmanifest","icon.svg"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.map(function(k){return k!==CACHE?caches.delete(k):null}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){if(e.request.method!=="GET")return;
if(e.request.mode==="navigate"){e.respondWith(fetch(e.request).then(function(res){var copy=res.clone();caches.open(CACHE).then(function(c){c.put("index.html",copy)});return res}).catch(function(){return caches.match("index.html")}));return}
e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(hit){return hit||fetch(e.request).then(function(res){var copy=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy)});return res})}))});
