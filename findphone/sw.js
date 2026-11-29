// 오프라인 저장 (버전 97bb1ac7a1)
const CACHE='findphone-97bb1ac7a1',FILES=["./","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));});
self.addEventListener('message',e=>{if(e.data==='SKIP')self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('findphone-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin!==location.origin)return;
  // 화면(html)은 인터넷이 되면 최신본을 먼저 보여주고, 안 되거나 3초 넘게 걸리면 저장해 둔 것을 씀
  if(e.request.mode==='navigate'){
    const net=fetch(e.request,{cache:'no-cache'}).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(k=>k.put(e.request,c));}return res;});
    const saved=()=>caches.match(e.request,{ignoreSearch:true});
    e.respondWith(Promise.race([net.catch(()=>null),new Promise(r=>setTimeout(()=>r(null),3000))]).then(r=>r||saved().then(s=>s||net)));return;}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
// 앱이 닫혀 있어도 오는 알림 (가족 울리기·무전)
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{};}catch(x){d={body:e.data?e.data.text():''};}
  e.waitUntil(self.registration.showNotification(d.title||'내폰 찾기',{body:d.body||'',tag:d.kind||'findphone',renotify:true,
    requireInteraction:d.kind==='ring',icon:'icons/icon-192.png',badge:'icons/icon-192.png',vibrate:[600,300,600,300,600],data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if(c.url.indexOf('/findphone/')>=0&&'focus' in c){if('navigate' in c&&url.indexOf('tab=talk')>=0)c.navigate(url);return c.focus();}}
    return clients.openWindow(url);}));
});
