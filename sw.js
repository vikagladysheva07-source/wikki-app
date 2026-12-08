// VOLYO · офлайн-кэш. Страница — мгновенно из кэша, свежая версия в фоне; остальное — кэш первым.
const V='tw-v354';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png','./ocean.jpg','./shark.svg','./favicon.png','./icon-192.png','./logo-volyo.png','./v-mark.png','./i18n-en.json?v=354'];
/* картинки живут в отдельном кэше, который не стирается при обновлении версии: фото программ и целей видны без интернета */
const MEDIA='tw-media-1';
const PICS=['./prog-w12.jpg','./prog-h75.jpg','./prog-m6.jpg','./ocean-w.jpg','./ocean-2.jpg','./gem-dark.webp','./gem-lit.webp','./diary.webp','./mayak.webp','./side-str.webp','./side-int.webp','./side-spi.webp','./side-biz.webp','./side-dis.webp','./badge-96.png','./snd/facet.m4a','./snd/rank.m4a','./snd/focus.m4a'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>caches.open(MEDIA).then(c=>Promise.all(PICS.map(u=>c.match(u).then(h=>h||c.add(u)).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==MEDIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* кэш на iPhone иногда зависает или ломается: ждём его не дольше 1,5 с, дальше идём в сеть */
const CM=(q,o)=>Promise.race([caches.match(q,o).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),1500))]);
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.hostname.endsWith('supabase.co'))return;
  // сайт /about и документы /legal — отдельные страницы: из сети, кэш только без интернета
  if(e.request.mode==='navigate'&&u.origin===location.origin&&/^\/(about|legal)(\/|$)/.test(u.pathname)){e.respondWith(fetch(e.request).catch(()=>CM(e.request)));return}
  const isPage=e.request.mode==='navigate'||(u.origin===location.origin&&(u.pathname.endsWith('/')||u.pathname.endsWith('index.html')));
  if(isPage){
    // мгновенно из кэша, свежая версия — в фоне
    const net=fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>{x.put('./',c.clone());x.put('./index.html',c)})}return r});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith(CM('./',{ignoreSearch:true}).then(r=>r||CM('./index.html')).then(r=>r||net));
    return}
  if(u.origin===location.origin&&/\.(jpe?g|png|webp|svg|gif)$/i.test(u.pathname)){
    e.respondWith(caches.open(MEDIA).then(c=>CM(e.request,{ignoreSearch:true}).then(r=>r||c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).then(res=>{if(res.ok)c.put(e.request,res.clone()).catch(()=>{});return res}))));return}
  e.respondWith(CM(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&(u.origin===location.origin||/fonts|jsdelivr/.test(u.hostname))){const c=res.clone();caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{})}return res})));
});
// пуш-уведомления: {title, body, tab}
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(d.title||'VOLYO',Object.assign({body:d.body||'',badge:'./badge-96.png',tag:d.tab||'tw',renotify:true,data:{tab:d.tab||'home'}},/Android/i.test(self.navigator.userAgent||'')?{}:{icon:'./icon-512.png'})))});
self.addEventListener('notificationclick',e=>{e.notification.close();const tab=(e.notification.data||{}).tab||'home',url=new URL('./?tab='+tab,self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w){w.postMessage({tab});return w.focus()}}return self.clients.openWindow(url)}))});
