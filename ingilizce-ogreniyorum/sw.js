const CACHE='ingilizce-ogreniyorum-v169';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/app-icon.svg','./vocabulary-9000.json','./bilingual-dictionary.json','./short-stories.json','./kisisel-ogretmen-deneme.html','./teacher-engine.js','./teacher-knowledge.js','./teacher-memory.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==location.origin)return;
  // HTML sayfalarında önce sunucudaki güncel sürümü dene; eski menü önbellekten gelmesin.
  if(request.mode==='navigate'||request.destination==='document'){
    event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
      return response;
    }).catch(()=>caches.match(request).then(cached=>cached||caches.match('./index.html'))));
    return;
  }
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{
    if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
    return response;
  })));
});