// 화면 파일은 인터넷이 되면 새것을 쓰고, 안 되면 저장해 둔 것으로 연다. 소리와 그림은 저장된 것을 먼저 쓴다
const C='drum-v5',F=['./','index.html','notation.js','read.js','app.js','public.json','kit-nk.mp3','kit-dr.mp3','kit-tt.mp3','ai.js','awake.mp4','manifest.webmanifest','drum-192.png','drum-512.png','drum-mask-192.png','drum-mask-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('drum-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin||q.headers.has('range'))return;
  const old=()=>caches.match(q,{ignoreSearch:true});
  if(/\.(mp3|mp4|png)$/.test(new URL(q.url).pathname))return e.respondWith(old().then(r=>r||fetch(q)));
  e.respondWith(fetch(q.mode=='navigate'?q.url:q,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(q.url.split('?')[0],k)))}return r}).catch(old))});
