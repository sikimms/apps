// 오프라인 저장 (버전 fb3ad5e56b)
const CACHE='golf-fb3ad5e56b',FILES=["./","index.html","courses_kr.js","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('golf-')&&k!==CACHE&&k!=='golf-tiles'&&k!=='golf-lib').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  // 위성지도 타일: 저장된 것 먼저, 없으면 받아서 저장 (골프장에서 인터넷이 약해도 보이게)
  if(u.hostname==='server.arcgisonline.com'){
    e.respondWith(caches.open('golf-tiles').then(c=>c.match(e.request.url).then(r=>r||fetch(e.request).then(res=>{if(res.ok||res.type==='opaque')c.put(e.request.url,res.clone());return res;}).catch(()=>r))));return;}
  // 지도 라이브러리(cdnjs)는 한 번 받으면 저장
  if(u.hostname==='cdnjs.cloudflare.com'){
    e.respondWith(caches.open('golf-lib').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(res=>{c.put(e.request,res.clone());return res;}))));return;}
  if(u.origin!==location.origin)return;
  // 화면: 인터넷이 되면 최신본, 안 되거나 3초 넘으면 저장본
  if(e.request.mode==='navigate'){
    const net=fetch(e.request,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(e.request,c));}return res;});
    const saved=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
    e.respondWith(Promise.race([net.catch(()=>null),new Promise(r=>setTimeout(()=>r(null),3000))]).then(r=>r||saved().then(s=>s||net)));return;}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
