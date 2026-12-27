// Sala em estrela. Só o anfitrião calcula a física.
const RedeLucas=(()=>{
 const config={iceServers:[],iceTransportPolicy:'all'}
 const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')
 const private4=a=>/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|127\.)/.test(a)
 const local=a=>!a||a.endsWith('.local')||private4(a)||/^(fe[89ab]|f[cd])|^::1$/i.test(a)
 async function check(pc){
  if(!pc)return false
  let stats=await pc.getStats(),pair
  stats.forEach(s=>{
   if(s.type==='candidate-pair'&&s.state==='succeeded'&&s.nominated)pair=s
  })
  stats.forEach(s=>{if(s.selectedCandidatePairId)pair=stats.get(s.selectedCandidatePairId)||pair})
  if(!pair)return false
  let l=stats.get(pair.localCandidateId),r=stats.get(pair.remoteCandidateId)
  if(!l||!r||[l,r].some(v=>['relay','srflx'].includes(v.candidateType)))return false
  let a=l.address||l.ip,b=r.address||r.ip
  if(!local(a)||!local(b))return false
  return !private4(a)||!private4(b)||a.split('.').slice(0,3).join('.')===b.split('.').slice(0,3).join('.')
 }
 function Room(settings,receive,fail,read){
  let peer,linked=false,closed=false,host=settings.host,online=!settings.manual,links=new Set(),timer,game=null,me=0,pending,notice='',delay
  let {n,goal,arena,hero,sport=0,breathing=true}=settings
  let members=[{id:0,hero}],roomCode=host?code():settings.code
  function close(){
   if(closed)return
   closed=true;clearInterval(timer);clearTimeout(delay)
   pending?.close();for(let l of links)l.close();peer?.destroy()
  }
  function error(m){if(!closed){close();fail(m)}}
  function send(l,v){if(!l.ready)return;try{l.send(v)}catch{l.close()}}
  function sync(){
   if(!host||closed)return
   let state={code:roomCode,sport,breathing,n,goal,arena,people:members.map(({id,hero})=>({id,hero})),game,note:notice,manual:!online}
   receive({...state,host:true,id:members[0].id})
   for(let p of members)if(p.link)send(p.link,{...state,id:p.id})
  }
  function remove(l){
   if(!links.delete(l)||closed)return; l.ready=false
   if(!host)return error('A conexão com o anfitrião foi encerrada.')
   if(members.some(p=>p.link===l)){
    members=members.filter(p=>p.link!==l)
    game=null;notice='Um jogador saiu. Confira os times.';sync()
   }
  }
  function swap(p){
   if(game)return
   let i=1-p.id%2;while(members.some(m=>m.id===i))i+=2
   if(i<2*n){p.id=i;notice=''}else notice='O outro time está completo.'
   sync()
  }
  function message(l,v){
   if(closed||!l.ready||!v||typeof v!=='object')return
   if(!host){
    if(v.error)return error(v.error)
    if(!Array.isArray(v.people))return
    clearTimeout(delay);linked=true;me=v.id;receive({...v,host:false});return
   }
   let p=members.find(m=>m.link===l)
   if(!p){
    if(v.join!==true)return
    if(game||members.length>=2*n){
     send(l,{error:game?'Partida em andamento.':'Sala lotada.'});setTimeout(()=>l.close(),450);return
    }
    let id=0;while(members.some(m=>m.id===id))id++
    members.push({id,hero:[0,1,2,3,4].includes(v.hero)?v.hero:0,link:l});notice='';sync();return
   }
   if(v.swap)swap(p)
   if(v.keys){
    let {x,y,jump,hit,manual,high,cut}=v.keys
    const axis=a=>Number.isFinite(a)&&Math.abs(a)<=1&&(game?.event===0||Math.abs(a)===1)?a:0
    p.input={x:axis(x),y:axis(y),jump:!!jump,hit:!!hit,manual:!!manual,high:!!high,cut:!!cut}
    if(game?.event===2&&Number.isSafeInteger(v.keys.strokes)&&v.keys.strokes>=0&&[0,1,2].includes(v.keys.arm)){
     p.input.strokes=v.keys.strokes;p.input.arm=v.keys.arm
    }
    p.last=performance.now()
   }
  }
  async function opened(l){
   try{
    for(let i=0;i<8&&!closed;i++){
     if(await check(l.pc)){
      if(closed||!links.has(l))return
      l.ready=true
      if(!host){send(l,{join:true,hero});l.hello=setInterval(()=>{if(linked||closed||!links.has(l))clearInterval(l.hello);else send(l,{join:true,hero})},400)}
      return
     }
     await new Promise(r=>setTimeout(r,180))
    }
   }catch{}
   if(!host)error('Use o mesmo Wi-Fi e a mesma faixa de IP do anfitrião.')
   l.close()
  }
  function wire(c,raw,pc){
   const l={pc,close:()=>{if(!links.has(l))return;remove(l);if(raw)pc.close();else c.close()},send:v=>{
    if((raw?c:c.dataChannel)?.bufferedAmount>80000)return
    c.send(raw?JSON.stringify(v):v)
   }}
   links.add(l)
   if(raw){
    c.onopen=()=>opened(l);c.onmessage=e=>{try{message(l,JSON.parse(e.data))}catch{}}
    c.onclose=c.onerror=l.close
    pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')l.close()}
   }else{
    c.on('open',()=>{l.pc=c.peerConnection;opened(l)})
    c.on('data',d=>message(l,d));c.on('close',()=>remove(l));c.on('error',l.close)
   }
  }
  function startPeer(){
   if(closed)return
   peer=new Peer(host?'lucas-jogos14-'+roomCode:undefined,{config})
   peer.on('error',e=>{
    if(closed)return
    if(host&&e.type==='unavailable-id'){peer.destroy();roomCode=code();startPeer();return}
    if(host&&members.length>1){notice='Sinalização indisponível. A partida local continua.';sync();return}
    if(!host&&linked)return
    error(e.type==='peer-unavailable'?'Sala não encontrada. Confira o código.':'Falha na conexão. Tente a opção sem internet.')
   })
   peer.on('connection',c=>host?wire(c,false):c.close())
   peer.on('open',()=>{
    if(closed)return
    if(host){clearTimeout(delay);sync()}
    else if(!links.size)wire(peer.connect('lucas-jogos14-'+roomCode,{serialization:'json',reliable:true}),false)
   })
  }
  function begin(){
   if(online){
    delay=setTimeout(()=>error('Confira o código e o Wi-Fi ou use a opção sem internet.'),20000)
    if(window.Peer)startPeer()
    else{
     let el=document.createElement('script')
     el.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'
     el.onload=()=>window.Peer?startPeer():error('Use a opção sem internet.')
     el.onerror=()=>error('Sem acesso ao serviço de códigos. Use a opção sem internet.')
     document.head.appendChild(el)
    }
   }else if(host)sync()
   let prev=performance.now(),last=0
   timer=setInterval(()=>{
    let now=performance.now(),dt=Math.min(.075,(now-prev)/1000);prev=now
    if(host&&game){
     if(game.phase!=='end'){
      let inputs={[members[0].id]:read(members[0].id)}
      for(let p of members.slice(1))inputs[p.id]=now-p.last<380?p.input:{manual:p.input?.manual}
      while(dt>0){let d=Math.min(dt,1/90);Provas.step(game,inputs,d);dt-=d}
      if(now-last>=30||game.phase==='end'){last=now;sync()}
     }
    }else if(!host&&linked&&now-last>=25){last=now;for(let l of links)send(l,{keys:read(me)})}
   },16)
  }
  function command(op){
   if(!host){if(op==='swap')for(let l of links)send(l,{swap:true});return}
   if(op==='swap')swap(members[0])
   if(op==='start'&&!game&&members.length>1){
    for(let p of members)p.input={}
    notice='';game=Provas.start(n,goal,arena,Object.fromEntries(members.map(p=>[p.id,p.hero])),sport,0,null,breathing)
   }
   if(op==='next'&&game?.phase==='end'&&game.sport===4&&game.event<3)game=Provas.next(game)
   if(op==='stop')game=null
   sync()
  }
  async function manual(value){
   let desc=value?JSON.parse(value):null
   if(desc){
    if(desc.type!==(host?'answer':'offer')||typeof desc.sdp!=='string'||!desc.sdp.includes('m=application')||/m=(audio|video)/.test(desc.sdp))throw Error()
    for(let line of desc.sdp.split('\n').filter(x=>x.startsWith('a=candidate:'))){
     if(!local(line.split(' ')[4])||!line.includes(' typ host'))throw Error()
    }
   }
   if(host&&desc){await pending.setRemoteDescription(desc);pending=null;return}
   pending?.close()
   let pc=pending=new RTCPeerConnection(config)
   if(host)wire(pc.createDataChannel('volei'),true,pc)
   else{pc.ondatachannel=e=>wire(e.channel,true,pc);await pc.setRemoteDescription(desc)}
   await pc.setLocalDescription(host?await pc.createOffer():await pc.createAnswer())
   await new Promise(resolve=>{
    if(pc.iceGatheringState==='complete')resolve()
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve()}
    setTimeout(resolve,4000)
   })
   let sdp=pc.localDescription.sdp.split('\r\n').filter(v=>!v.startsWith('a=candidate:')||local(v.split(' ')[4])).join('\r\n')
   if(!sdp.includes('a=candidate:'))throw Error()
   return JSON.stringify({type:host?'offer':'answer',sdp})
  }
  return {begin,close,command,manual}
 }
 return Room
})()
