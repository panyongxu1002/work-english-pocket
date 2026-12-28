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
// BEGIN PACK
const digest="0cc01423d6ca94e658e56fd725d491b8e8efc7acabe1df3e63425e2bdc6d8bc8";
const files=[
 [
  0,
  8291,
  "text/javascript"
 ],
 [
  8291,
  328,
  "application/manifest+json"
 ],
 [
  8619,
  4318,
  "text/javascript"
 ],
 [
  12937,
  21158,
  "text/css"
 ],
 [
  34095,
  19741,
  "text/javascript"
 ],
 [
  53836,
  8302,
  "text/css"
 ],
 [
  62138,
  23940,
  "text/javascript"
 ],
 [
  86078,
  1130,
  "image/png"
 ],
 [
  87208,
  4286,
  "image/png"
 ],
 [
  91494,
  4594,
  "text/html"
 ],
 [
  96088,
  32878,
  "text/javascript"
 ],
 [
  128966,
  131244,
  "audio/wav"
 ],
 [
  260210,
  166444,
  "audio/wav"
 ],
 [
  426654,
  201644,
  "audio/wav"
 ],
 [
  628298,
  210924,
  "audio/wav"
 ],
 [
  839222,
  1390,
  "text/javascript"
 ],
 [
  840612,
  4857,
  "text/html"
 ],
 [
  845469,
  3069,
  "text/css"
 ],
 [
  848538,
  16788,
  "text/javascript"
 ],
 [
  865326,
  5797,
  "text/css"
 ],
 [
  871123,
  36044,
  "audio/wav"
 ],
 [
  907167,
  41324,
  "audio/wav"
 ],
 [
  948491,
  73644,
  "audio/wav"
 ],
 [
  1022135,
  40684,
  "audio/wav"
 ],
 [
  1062819,
  62764,
  "audio/wav"
 ],
 [
  1125583,
  86444,
  "audio/wav"
 ],
 [
  1212027,
  71404,
  "audio/wav"
 ],
 [
  1283431,
  125164,
  "audio/wav"
 ],
 [
  1408595,
  79724,
  "audio/wav"
 ],
 [
  1488319,
  77644,
  "audio/wav"
 ],
 [
  1565963,
  41484,
  "audio/wav"
 ],
 [
  1607447,
  53164,
  "audio/wav"
 ],
 [
  1660611,
  87404,
  "audio/wav"
 ],
 [
  1748015,
  49324,
  "audio/wav"
 ],
 [
  1797339,
  85484,
  "audio/wav"
 ],
 [
  1882823,
  53164,
  "audio/wav"
 ],
 [
  1935987,
  96684,
  "audio/wav"
 ],
 [
  2032671,
  87724,
  "audio/wav"
 ],
 [
  2120395,
  56684,
  "audio/wav"
 ],
 [
  2177079,
  92364,
  "audio/wav"
 ],
 [
  2269443,
  50764,
  "audio/wav"
 ],
 [
  2320207,
  78764,
  "audio/wav"
 ],
 [
  2398971,
  97644,
  "audio/wav"
 ],
 [
  2496615,
  49004,
  "audio/wav"
 ],
 [
  2545619,
  70124,
  "audio/wav"
 ],
 [
  2615743,
  86764,
  "audio/wav"
 ],
 [
  2702507,
  72364,
  "audio/wav"
 ],
 [
  2774871,
  75884,
  "audio/wav"
 ],
 [
  2850755,
  81004,
  "audio/wav"
 ],
 [
  2931759,
  86284,
  "audio/wav"
 ]
];
// END PACK
const prefix='work-english-pocket-static-', version=prefix+digest;
const root=self.registration.scope;
const urls=paths.map(p=>new URL(p,root).href);
const allowed=new Set(urls);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 // One download avoids dozens of separate requests on a slow mobile network.
 const bundle=new URL('lessons.pack',root);
 bundle.searchParams.set('v',digest.slice(0,12));
 let data;
 for(let i=0;i<2;i++){
  try{
   const response=await fetch(bundle,{cache:'no-store'});
   if(!response.ok)throw Error('bundle unavailable');
   const payload=await response.arrayBuffer();
   const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',payload));
   if(Array.from(hash,b=>b.toString(16).padStart(2,'0')).join('')!==digest)throw Error('bundle mismatch');
   data=payload;
   break;
  }catch(err){if(i===1)throw err}
 }
 await Promise.all(files.map(([offset,size,type],i)=>cache.put(urls[i],
  new Response(data.slice(offset,offset+size),{headers:{'Content-Type':type,'Content-Length':String(size)}}))));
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
