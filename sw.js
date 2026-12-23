const paths=[
 "assets/lucas.mp3",
 "assets/giovanna.mp3",
 "assets/laura.mp3",
 "assets/abertura.mp3",
 "assets/album1.webp",
 "assets/album2.webp",
 "assets/atlas1.webp",
 "assets/atlas2.webp",
 "assets/atlas3.webp",
 "assets/capa.webp",
 "assets/corrida.mp3",
 "assets/mundos.webp",
 "assets/pintura1.png",
 "assets/pintura2.png",
 "icon-180.png",
 "icon-192.png",
 "icon-512.png",
 "index.html",
 "manifest.json"
]
const scope=self.registration.scope
const prefix='lucas-game:'+scope+':'
const version=prefix+'2'
const url=name=>new URL(name,scope).href
const files=new Set(paths.map(url))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(paths.map(p=>new Request(url(p),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
async function serve(req,key){
 const cache=await caches.open(version)
 const res=await cache.match(key,{ignoreVary:true})
 if(!res)return fetch(req)
 const range=req.headers.get('Range')
 if(!range||!key.endsWith('.mp3'))return res
 const m=/^bytes=(\d*)-(\d*)$/i.exec(range)
 if(!m||(!m[1]&&!m[2]))return res
 const blob=await res.blob(),len=blob.size
 const first=m[1]?Number(m[1]):Math.max(0,len-Number(m[2]))
 const last=m[1]&&m[2]?Math.min(Number(m[2]),len-1):len-1
 if(first>last)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+len}})
 return new Response(blob.slice(first,last+1),{status:206,headers:{
  'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(last-first+1),
  'Content-Range':'bytes '+first+'-'+last+'/'+len
 }})
}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url)
 u.search='';u.hash=''
 const key=u.href===scope?url('index.html'):u.href
 if(files.has(key))e.respondWith(serve(e.request,key))
})
