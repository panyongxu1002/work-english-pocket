const paths=[
 "app.js",
 "app.webmanifest",
 "clips.js",
 "coach.css",
 "coach.js",
 "daily.css",
 "daily.js",
 "icon-192.png",
 "icon-512.png",
 "index.html",
 "lessons.js",
 "listen-1.wav",
 "listen-2.wav",
 "listen-3.wav",
 "listen-4.wav",
 "offline.js",
 "practice.html",
 "recorder.css",
 "recorder.js",
 "style.css",
 "voice/a0.wav",
 "voice/a1.wav",
 "voice/a2.wav",
 "voice/a3.wav",
 "voice/a4.wav",
 "voice/a5.wav",
 "voice/a6.wav",
 "voice/a7.wav",
 "voice/a8.wav",
 "voice/a9.wav",
 "voice/b0.wav",
 "voice/b1.wav",
 "voice/b2.wav",
 "voice/b3.wav",
 "voice/b4.wav",
 "voice/b5.wav",
 "voice/b6.wav",
 "voice/b7.wav",
 "voice/b8.wav",
 "voice/b9.wav",
 "voice/c0.wav",
 "voice/c1.wav",
 "voice/c2.wav",
 "voice/c3.wav",
 "voice/c4.wav",
 "voice/c5.wav",
 "voice/c6.wav",
 "voice/c7.wav",
 "voice/c8.wav",
 "voice/c9.wav"
];
const prefix='work-english-pocket-static-', version=prefix+'v1';
const root=self.registration.scope;
const urls=paths.map(p=>new URL(p,root).href);
const allowed=new Set(urls);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(urls.map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data!=='check'||!event.ports[0])return;
 event.waitUntil((async()=>{
  const cache=await caches.open(version);
  const keys=new Set((await cache.keys()).map(req=>req.url));
  event.ports[0].postMessage(urls.every(u=>keys.has(u)));
 })());
});
// Serve only bundled public files. Keep navigation parameters in the browser URL.
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const u=new URL(req.url);u.search='';u.hash='';
 const key=u.href===root?root+'index.html':u.href;
 if(!allowed.has(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  const result=await cache.match(key);
  if(!result)return fetch(req);
  const range=req.headers.get('range');
  if(!range||!key.endsWith('.wav'))return result;
  // Safari requests byte ranges when probing or seeking an audio file.
  const m=/^bytes=(\d*)-(\d*)$/i.exec(range);
  if(!m||(!m[1]&&!m[2]))return result;
  const bytes=await result.arrayBuffer(),size=bytes.byteLength;
  const first=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
  const last=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
  if(first>last||first>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(bytes.slice(first,last+1),{status:206,headers:{
   'Content-Type':'audio/wav','Content-Length':String(last-first+1),
   'Accept-Ranges':'bytes','Content-Range':'bytes '+first+'-'+last+'/'+size}});
 })());
});
