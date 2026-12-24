const build=15
const hashes={
 "assets/abertura.mp3": "8566d33cdcd56d92e59f694717990113a473cf9a0d771facc136cea71ef026d6",
 "assets/album1.webp": "224397ac202247c02692aa05067972d81e0e0f8f63e9923554fe17996175badf",
 "assets/album2.webp": "1f9d927e4243cd6bbd451f6030564527c8b69d252357f11df680ddbcbd42eb89",
 "assets/atlas1.webp": "558b37819983a0c6cd8eb2a3335415d4ea9297d5773c2b3ff8805c331e77b004",
 "assets/atlas2.webp": "971bb98c6666fffa1779eee1b9bae755376ec71f99e560d073f80f821a349a00",
 "assets/atlas3.webp": "d01da3f83e3fff92233f72b9f4aa41847b88269dcc241778435ef282cd06ffef",
 "assets/capa.webp": "4faa1cb6d83651d13c6227c001bf140ebd2c419d0c0d5d51ff725268c4274132",
 "assets/corrida.mp3": "054e6b0338bb682367f6d2faf5d26407133da6e4cfe8d5f1875e18a249cef64f",
 "assets/giovanna.mp3": "20397fbd58d32a13349e98ba6baae24aa2c95e06e5f9876bf863916c328c7372",
 "assets/laura.mp3": "892cd64247a7481706aa7283bd0debd3564f531d1deb3f7042e23e4959fe7f25",
 "assets/lucas.mp3": "f8906063b03ea0cfd4c58e693614bc06f7ab10db66f01fb44c1c2815105daee2",
 "assets/mundos.webp": "ef5e28c9ea1d6537e343b454ee094d6039c87f19bde43d9ec0afae459d98cc5e",
 "assets/olimpiadas.mp3": "9eca12d25c30148ec7c703010b8e29ed0b6c162ba80a765f1b92604b6e0e9e1c",
 "icon-180.png": "fc1e26b85de42a44be06fe66c27380d262e961113bd4525c455541f4535ca62d",
 "icon-192.png": "d3991b6a7f6eea652483f114860faa2444c421c6ec0e3fff128e6e707dbc799d",
 "icon-512.png": "79e1e628097aa5f65124a69bb4cfeca5c0085812191287bc41584e320528a011",
 "index.html": "58287a71726663cf50190842c6e538999a0c33e539632da2052edae8b283dc7d",
 "manifest.json": "2563cf1ccc49b1cd9c65e13d50188cf95b0a2b9bdb0c42e92c4bd66b70b04c8a",
 "provas.js": "aacbbb7ff76113107dca264d9c29f06890f6a3900cc97dc0a3ea68b7cfd78763",
 "quadra.js": "d86bb214d605e4720acb8916be5804f7005d7f306bc45e0afd32859136a6c94e",
 "rede.js": "97012ae8219f522a3135bf5dfe8ec4b45532568ecc4a899738da35afe58f8223",
 "volei.js": "84cfc39cd4abd05ebb30a05fe022155eb43e44cc5bd782862b24874495b9efb3"
}
const scope=self.registration.scope
const prefix='lucas-game:'+scope+':'
const version=prefix+build
const url=name=>new URL(name,scope).href
const files=new Set(Object.keys(hashes).map(url))
async function valid(res,expected){
 if(!res||res.status!==200)return false
 const bytes=await res.clone().arrayBuffer()
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')===expected
}
async function install(){
 const keys=await caches.keys()
 const previous=keys.filter(k=>k.startsWith(prefix)&&k!==version).pop()
 const old=previous&&await caches.open(previous)
 const cache=await caches.open(version)
 const list=Object.entries(hashes)
 async function copy(){
  while(list.length){
   const [path,hash]=list.shift()
   const key=url(path)
   let res=old&&await old.match(key,{ignoreVary:true})
   if(!await valid(res,hash)){
    const fresh=new URL(key)
    fresh.searchParams.set('v',hash.slice(0,16))
    res=await fetch(fresh.href,{cache:'no-store'})
    if(!await valid(res,hash))throw Error('Arquivo incompleto: '+path)
   }
   await cache.put(key,res)
  }
 }
 await Promise.all([copy(),copy(),copy()])
 await self.skipWaiting()
}
self.addEventListener('install',e=>e.waitUntil(install()))
self.addEventListener('message',e=>{
 if(e.data==='GAME_VERSION')e.source?.postMessage({type:'GAME_VERSION',build})
})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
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
