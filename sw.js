/* 데일리 프리즘 서비스 워커
   - 앱 화면(같은 사이트 파일)만 저장해 두고, 오프라인이면 저장본을 보여 준다.
   - 화면 파일은 '네트워크 먼저': 새 버전을 올리면 다음에 열 때 바로 바뀐다.
   - 날씨 API 같은 다른 사이트 요청은 건드리지 않는다(앱이 직접 처리). */
var CACHE = 'daily-prism-v14';
var SHELL = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(SHELL); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(function(res){   /* 브라우저 캐시를 건너뛰고 서버에 새 버전 확인 */
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
      return res;
    }).catch(function(){
      return caches.match(req, { ignoreSearch: true }).then(function(hit){ return hit || caches.match('./index.html'); });
    })
  );
});
