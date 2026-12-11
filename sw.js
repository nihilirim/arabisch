// Offline-Speicher für die Arabisch-Karteikarten. Bei Änderungen VERSION erhöhen.
const VERSION='arabisch-v10';
const FILES=[
"./",
"index.html",
"manifest.webmanifest",
"apple-touch-icon.png",
"icon-192.png",
"icon-512.png",
"fonts/noto-naskh-arabic-arabic-400-normal.woff2",
"fonts/noto-naskh-arabic-arabic-600-normal.woff2",
"fonts/noto-sans-greek-400-normal.woff2",
"fonts/noto-sans-greek-500-normal.woff2",
"fonts/noto-sans-greek-600-normal.woff2",
"fonts/noto-sans-greek-700-normal.woff2",
"fonts/noto-sans-latin-400-normal.woff2",
"fonts/noto-sans-latin-500-normal.woff2",
"fonts/noto-sans-latin-600-normal.woff2",
"fonts/noto-sans-latin-700-normal.woff2",
"fonts/noto-sans-latin-ext-400-normal.woff2",
"fonts/noto-sans-latin-ext-500-normal.woff2",
"fonts/noto-sans-latin-ext-600-normal.woff2",
"fonts/noto-sans-latin-ext-700-normal.woff2"
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Seite selbst: zuerst aus dem Netz (damit Updates sofort ankommen), offline aus dem Speicher.
// Übrige Dateien (Schriften, Symbole): zuerst aus dem Speicher.
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const isPage=r.mode==='navigate'||/\/(index\.html)?$/.test(new URL(r.url).pathname)||/manifest\.webmanifest$/.test(r.url);
  if(isPage){
    e.respondWith(Promise.race([
      fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const c=res.clone();caches.open(VERSION).then(x=>x.put(r.mode==='navigate'?'index.html':r,c))}return res}),
      new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),4000))
    ]).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(VERSION).then(c=>c.put(r,copy))}return res;
  })));
});
