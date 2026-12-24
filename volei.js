const Volei=(()=>{
 const venues=['Praia do Sol','Bosque Azul','Copa Lunar'],artIds=[6,9,42],team=['Azul','Coral'],inkTeam=['#208aff','#ed4f58']
 let n=3,goal=5,arena=0,hero=0,rival=1,mode=0,g=null,net=null,notice='',waiting=false,pressed={},taps={},seq=-1,paused=false,info=false
 const myId=()=>net?.id??0,clear=()=>{pressed={};taps={}}

 function homeV(){disconnect();clear();paused=info=false;g=null;notice='';go('volei')}
 function local(m){
  if(waiting)disconnect()
  mode=m;g=Quadra.create(n,goal,arena,m?{0:hero,1:rival}:{0:hero});seq=-1;clear();paused=false;go('volei')
 }
 const roster=['Lucas','Giovanna','Laura','Bento Peruchi','Pedro Peruchi']
 const manual=[false,false]
 try{for(let i=0;i<2;i++)manual[i]=localStorage.getItem('voleiManual'+i)==='1'}catch{}
 function toggle(i){
  manual[i]=!manual[i]
  try{localStorage.setItem('voleiManual'+i,manual[i]?'1':'0')}catch{}
 }
 let room,dialogV
 function closeDialog(){dialogV?.remove();dialogV=null}
 function disconnect(){
  closeDialog();room?.close();room=null;waiting=false;net=null
 }
 function exchange(){
  closeDialog()
  let host=!!net,session=room
  let dialog=dialogV=document.createElement('dialog')
  dialog.style.cssText='margin:auto;background:#fff8e6;color:#17142a;border:4px solid #17142a;border-radius:18px;width:min(92vw,620px);max-height:90dvh;padding:15px;overflow:auto;font:600 17px system-ui;touch-action:pan-y'
  dialog.innerHTML='<h2>Vôlei • Wi-Fi local</h2><p></p><textarea rows="3" placeholder="Cole aqui"></textarea><div></div><p></p>'
  let [desc,msg]=dialog.querySelectorAll('p'),field=dialog.querySelector('textarea'),actions=dialog.querySelector('div')
  field.style.cssText='width:98%;margin:10px 0;font:16px monospace;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default;touch-action:auto'
  function button(str,fn){
   let b=document.createElement('button');b.textContent=str;b.style.cssText='padding:9px;margin:4px;border:2px solid #17142a;border-radius:9px;font:bold 16px system-ui;background:#ffda32'
   b.onclick=async()=>{b.disabled=true;try{await fn()}catch{msg.textContent='Confira o texto e o Wi-Fi. Se precisar, gere outro convite.'}finally{b.disabled=false}}
   actions.appendChild(b)
  }
  function cancel(){closeDialog();if(!host&&!net)homeV()}
  function input(){
   desc.textContent=host?'Cole a resposta do convidado.':'Cole o convite que o anfitrião enviou.'
   msg.textContent='';actions.replaceChildren();field.value='';field.readOnly=false
   button(host?'Conectar':'Gerar resposta',async()=>{
    if(!field.value.trim())return
    let text=await session.manual(field.value.trim())
    if(host)closeDialog();else show(text)
   })
   button('Cancelar',cancel);field.focus()
  }
  function show(value){
   if(dialog!==dialogV)return
   field.value=value;field.readOnly=true;actions.replaceChildren()
   desc.textContent=host?'Envie este convite para uma pessoa. Depois, cole a resposta dela.':'Devolva esta resposta ao anfitrião e aguarde a conexão.'
   button('Copiar',async()=>{field.select();try{await navigator.clipboard.writeText(value);msg.textContent='Copiado!'}catch{msg.textContent='Copie o texto selecionado.'}})
   if(navigator.share)button('Compartilhar',()=>navigator.share({text:value}))
   if(host)button('Colar resposta',input)
   button('Cancelar',cancel)
  }
  dialog.oncancel=e=>{e.preventDefault();cancel()}
  document.body.appendChild(dialog);dialog.showModal()
  if(host){
   desc.textContent='Preparando o convite…';button('Cancelar',cancel)
   session.manual().then(show).catch(()=>msg.textContent='Não foi possível obter o endereço local. Confira o Wi-Fi.')
  }else input()
 }
 function connect(op,manual=false){
  if(waiting)return
  if(!window.RTCPeerConnection){notice='Este navegador não suporta WebRTC.';return}
  let host=op==='new',code=''
  if(!host&&!manual){
   code=prompt('Código de cinco caracteres da sala')?.trim().toUpperCase()
   if(!code)return
   if(!/^[A-Z2-9]{5}$/.test(code)){notice='Digite os cinco caracteres da sala.';return}
  }
  waiting=true;notice='Conectando…';mode=2
  room=RedeLucas({host,code,manual,n,goal,arena,hero},packet=>{
   if(!net||packet.game)closeDialog()
   if(!!g!==!!packet.game){clear();paused=false;seq=-1}
   g=packet.game;net=packet;info=waiting=false;notice=''
  },message=>{homeV();notice=message},controlsV)
  room.begin()
  if(manual&&!host)exchange()
 }
 function ball(x,y,r){
  at(x,y,t*4,r/20)
  oval(0,0,20,20,F,3)
  for(let i=0;i<3;i++){
   c.rotate(2*pi/3)
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(6,-13,0,-20);c.arc(0,0,20,-pi/2,-pi/2+pi/3);c.quadraticCurveTo(13,-1,0,0);ink(i===1?'#2686ff':Y,1.45)
   curve([0,0,-8,-6,-17,-10],1.4)
  }
  end()
 }
 function bg(a){back(artIds[a],-margin,-verticalPad,viewWidth,viewHeight);box(-margin,-verticalPad,viewWidth,viewHeight,'#160f3c61',0,0)}
 function menu(){
  bg(arena)
  btn('‹ Início',22,22,146,52,()=>{disconnect();go('home')},F)
  btn('Como jogar',944,22,185,52,()=>info=true,Y)
  txt('VÔLEI DO LUCAS',576,58,53,Y,10);ball(274,55,27);ball(878,55,27)
  panel(47,119,501,454,'#fff7e6');panel(584,119,520,454,'#fff7e6')
  for(let j=0;j<2;j++){
   let x=177+j*235,h=j?rival:hero
   box(x-107,139,214,185,j?'#ffcdc2':'#bdeaff',14,2)
   txt(j?'J2  •  Coral':'J1  •  Azul',x,155,19)
   kid(h,x,238,.68,1-j*2,0)
   btn(roster[h]+'  ›',x-95,241,190,35,()=>{if(j)rival=(rival+1)%5;else hero=(hero+1)%5},F,20)
   btn(manual[j]?'Manual':'Assistido',x-95,282,190,35,()=>toggle(j),manual[j]?Y:'#a4f4d9',19)
  }
  function row(y,list,active,fn){list.forEach((e,i)=>btn(e,76+i*152,y,138,51,()=>fn(i),active===i?Y:F,24))}
  row(346,['1 × 1','2 × 2','3 × 3'],n-1,i=>n=i+1)
  row(415,['5 pts','11 pts','15 pts'],[5,11,15].indexOf(goal),i=>goal=[5,11,15][i])
  btn('Quadra  •  '+venues[arena]+'   ›',76,485,443,58,()=>arena=(arena+1)%3,'#99efd3')
  txt('ESCOLHA A PARTIDA',844,163,29)
  btn('Player × CPU',615,201,457,65,()=>local(0),Y,29)
  btn('Player × Player',615,284,457,65,()=>local(1),'#a5deff',29)
  txt('Dois no mesmo aparelho',844,377,21)
  txt('MULTIPLAYER  •  MESMO WI-FI',844,417,22)
  btn('Criar sala',615,441,215,52,()=>connect('new'),'#81edbe')
  btn('Entrar',849,441,223,52,()=>connect('join'),'#81edbe')
  btn('Criar sem internet',615,504,215,47,()=>connect('new',true),F,19)
  btn('Entrar sem internet',849,504,223,47,()=>connect('join',true),F,19)
  txt(notice||'Escolha o movimento de cada jogador. Na rede, use a opção de J1.',576,610,23,F,5,1100)
 }
 function lobby(){
  bg(net.arena)
  btn('‹ Sair',20,21,138,55,homeV,F)
  txt(net.manual?'WI-FI LOCAL':'SALA  '+net.code,576,62,56,Y,9)
  txt(venues[net.arena]+'    •    '+net.n+' × '+net.n+'    •    '+net.goal+' pontos',576,123,27,F,6)
  for(let side=0;side<2;side++){
   let x=302+side*548
   panel(x-242,166,484,294,side?'#ffdbce':'#c7eeff')
   txt(team[side].toUpperCase(),x,205,32)
   for(let i=0;i<net.n;i++){
    let id=side+2*i,h=net.people.find(a=>a.id===id),y=263+i*71
    if(h)kid(h.hero,x-164,y+25,.62,side?-1:1)
    txt(h?'J'+(id+1)+'   '+roster[h.hero]+(net.id===id?'  (você)':''):'CPU',x+23,y,25,K,0,333)
   }
  }
  btn('Trocar de time',132,483,393,65,()=>room.command('swap'),F)
  if(net.host&&net.people.length>1)btn('Começar',624,483,393,65,()=>room.command('start'),Y)
  else txt(net.host?'Aguardando outro jogador…':'Aguardando o anfitrião…',831,515,26,F,6)
  if(net.manual&&net.host&&net.people.length<net.n*2)btn('Convidar jogador',401,568,350,56,exchange,'#81edbe')
  else txt(net.note||(net.manual?'Aguarde o início da partida.':'Compartilhe o código com quem está no mesmo Wi-Fi.'),576,594,26,Y,5)
 }
 function helpV(){
  bg(arena);panel(91,40,970,564)
  txt('COMO JOGAR',576,98,40)
  ;['Assistido corre até a bola. No manual, leve o jogador até o círculo.',
  'TOQUE saca ou passa. TOQUE ALTO levanta a bola para você.',
  'Na bola alta, aperte CORTE para saltar e atacar na descida.',
  'O corte começa pronto. Acerte 3 toques para recarregar.',
  'J1   •   WASD move, Espaço toca, E pula, Q levanta e R corta.',
  'J2   •   Setas movem, Enter toca, Shift pula, K levanta e L corta.',
  'Na rede use J1. Pule perto da rede para bloquear.',
  'No terceiro toque a bola precisa passar para o outro lado.'].forEach((line,i)=>txt(line,576,166+i*44,23,K,0,919))
  btn('Entendi',426,518,300,58,()=>info=false,Y)
 }
 const mapKey={KeyQ:'a',KeyR:'c',KeyK:'a',KeyL:'c',KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',Space:'h',KeyE:'j',ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',Enter:'h',ShiftRight:'j',ShiftLeft:'j'}
 function act(key,id,a){pressed[key]=[id,a];if('hjac'.includes(a))taps[id+a]=true}
 function key(k,down){
  if(dialogV)return
  if(!down){delete pressed[k];return}
  if(k==='Escape'){
   if(info)info=false
   else if(g&&g.phase!=='end')pauseV()
   else if(net||g||waiting)homeV()
   else go('home')
   return
  }
  if(g&&!paused&&mapKey[k])act(k,mode===1&&/^(Arrow|Enter|Shift|KeyK|KeyL)/.test(k)?1:myId(),mapKey[k])
 }
 function controlsV(id){
  let set=Object.values(pressed).filter(v=>v[0]===id).map(v=>v[1]),has=a=>set.includes(a)||!!taps[id+a]
  let k={x:+has('r')-has('l'),y:+has('d')-has('u'),hit:has('h'),jump:has('j'),high:has('a'),cut:has('c'),manual:manual[mode===1?id:0]}
  for(let a of 'hjac')delete taps[id+a];return k
 }
 function pad(x,id){
  let k=Object.values(pressed).filter(v=>v[0]===id).map(v=>v[1])
  function control(a,str,X,y,w,h,col){
   let b={x:x+X,y,w,h,id,a};buttons.push(b)
   box(b.x,y,w,h,k.includes(a)?Y:col,14,3);if('lrud'.includes(a)){
    at(b.x+w/2,y+h/2,{r:0,l:pi,u:-pi/2,d:pi/2}[a]);path([-10,-12,13,0,-10,12],K,2);end()
   }else txt(str,b.x+w/2,y+h/2,23,K,0,w-6)
  }
  control('l','◀',0,554,72,76,F);control('r','▶',155,554,72,76,F)
  control('u','▲',76,531,75,52,F);control('d','▼',76,586,75,52,F)
  let dx=mode===1?239:783,w=mode===1?146:155,charge=g.players[id].charge
  control('j','PULAR',dx,530,w,51,'#a7efff')
  control('a','TOQUE ALTO',dx+w+7,530,w,51,'#acefba')
  control('h','TOQUE',dx,587,w,51,Y)
  control('c',charge===3?'CORTE':'CORTE '+charge+'/3',dx+w+7,587,w,51,charge===3?'#ff9271':'#c9cbd8')
 }
 function down(e){let b=hit();if(!b?.a)return false;act(e.pointerId,b.id,b.a);return true}
 function pauseV(){clear();paused=!paused}
 function court(){
  let a=g.arena
  back(artIds[a],-margin,-verticalPad,viewWidth,380+verticalPad)
  const ground=['#f5cb8a','#40ae7d','#524199'][a],floor=['#ffb55a','#40cda4','#9760ca'][a]
  box(-margin,234,viewWidth,420+verticalPad,ground,0,0)
  for(let i=0;i<85;i++){
   let x=i*83%viewWidth-margin,y=244+i*143%397
   oval(x,y,4+i%8,2,'#ffffff35',0)
  }
  const project=(x,y,z=0)=>[576+x*(48+y*1.64)+y*12,385+y*30-z*(43+y*1.32)]
  function line(x,y,X,Z,w=4,col=F){path([...project(x,y),...project(X,Z)],null,w,col)}
  path([-9,9].flatMap((x,i)=>[...project(x,i?4.5:-4.5),...project(x,i?-4.5:4.5)]),floor,6,F)
  for(let x of [-3,0,3])line(x,-4.5,x,4.5)
  for(let i=0;i<9;i++)line(-9,i-4.5,9,i-4.5,1,'#fff3')
  for(let y of [-4.92,4.92]){
   let [x,b]=project(0,y),top=project(0,y,2.75)[1];box(x-7,top,14,b-top,'#205fc6',6,3);oval(x,top,8,5,Y)
  }
  path([...project(0,-4.85,1.18),...project(0,-4.85,2.28),...project(0,4.85,2.28),...project(0,4.85,1.18)],'#15204e70',2)
  for(let j=0;j<6;j++)path([...project(0,-4.85,1.18+j*.22),...project(0,4.85,1.18+j*.22)],null,j===5?8:2,j===5?F:'#1c2347aa')
  // Pequena inclinação lateral para deixar a malha visível.
  for(let j=0;j<=24;j++){
   let y=j*.4-4.8,[x,h]=project(0,y,2.28)
   path([x,h,x,h+1.1*(43+y*1.32)],null,2,K)
  }
  if(g.target&&g.phase==='live'){
   let [x,y]=project(g.target.x,g.target.y)
   oval(x,y,43+4*s(t*8),20,'#fff5',4,F);oval(x,y,13,6,Y,2)
  }
  let b=g.b
  oval(...project(b.x,b.y),16,7,'#17142a57',0)
  let tm=time;time=g.clock
  for(let p of [...g.players].sort((a,b)=>a.y-b.y)){
   let [x,y]=project(p.x,p.y),z=p.z*44,f=.89+p.y*.033
   let active=!p.cpu,tag=net?'J'+(p.id+1):'J'+(p.side+1),color=inkTeam[p.side]
   oval(x,y,36*f,12*f,color,active?4:2,active?F:K)
   let dy=y-z
   if(g.receiver===p.id&&g.phase==='live'){
    oval(x,y,40*f+3*s(t*10),15*f,null,3,Y)
   }
   kid(p.hero,x,dy,f,-p.dir,p.moving,p.z>.05,0,false,p.pose>0||p.z>.55?color:null,color)
   if(active){
    let mine=myId()===p.id||mode===1
    box(x-25,dy-121*f,50,24,mine?Y:F,8,2);txt(tag,x,dy-121*f+12,18)
   }
  }
  time=tm
  if(g.phase==='live')g.trail.forEach((o,i)=>{c.save();c.globalAlpha=(10-i)*.06;oval(...project(o.x,o.y,o.z),16-i,16-i,g.special?'#ff4e15':g.lift?B:Y,0);end()})
  if(!['end','point'].includes(g.phase)){
   let [bx,by]=project(b.x,b.y,b.z)
   if(g.special||g.lift)oval(bx,by,25,25,g.special?'#ff5400ac':'#29edff88',3,F)
   ball(bx,by,17+b.y*.6)
  }
  panel(385,13,382,57)
  box(395,20,127,43,inkTeam[0],10,0);box(630,20,127,43,inkTeam[1],10,0)
  txt('AZUL   '+g.points[0],459,42,22,F,3);txt('CORAL  '+g.points[1],694,42,22,F,3)
  txt(g.goal+' pts',576,42,21)
  if(g.phase==='live'&&g.wait<.25){
   let p=g.players[g.last],[x,y]=project(p.x,p.y,p.z+1.8)
   c.save();c.globalAlpha=1-g.wait*4
   for(let i=0;i<8;i++)star(x+s(i*pi/4)*(33+g.wait*205),y+co(i*pi/4)*(33+g.wait*205),10,i%2?F:Y,4,.36,1.5)
   end()
  }
  let msg=g.phase==='serve'?'Saque • '+team[g.server%2]:(g.wait<.72?g.msg:'')
  let hitter=g.players[g.receiver]
  if(g.phase==='live'&&g.lift)msg=hitter.cut?'Corte armado!':hitter.charge===3?'Aperte CORTE!':'Pule e toque!'
  if(msg)txt(msg,576,103,27,g.special?'#ff9365':Y,6)
  if(g.phase==='point'){
   box(0,202,W,128,'#17142ad9',0,0);txt(g.msg,576,264,53,Y,8)
   for(let i=0;i<18;i++)star((i*127)%W,202+(i*47+g.wait*245)%132,10,[F,Y,P][i%3],5,.5,1)
  }
  if(paused||g.phase==='end'){
   box(-margin,-verticalPad,viewWidth,viewHeight,'#0d102483',0,0)
   panel(266,133,620,375)
   let over=g.phase==='end'
   txt(over?g.msg:net?'A partida continua':'Pausa',576,199,45)
   txt(g.points.join('   ×   '),576,270,42)
   if(!over)btn('Voltar à quadra',347,317,458,62,pauseV,Y)
   else if(!net||net.host)btn(net?'Voltar à sala':'Jogar de novo',347,317,458,62,()=>net?room.command('stop'):local(mode),Y)
   else txt('Aguardando o anfitrião',576,346,26)
   btn('Sair da partida',347,400,458,59,homeV,F);return
  }
  btn(net?'Opções':'Ⅱ  Pausa',968,16,164,54,pauseV,F)
  if(net)txt((net.manual?'Wi-Fi':'Sala '+net.code)+'  •  J'+(myId()+1),150,42,24,F,5)
  pad(22,myId());if(mode===1)pad(610,1)
  else{
   let q=g.players[g.receiver],mine=q.id===myId()
   let hint=g.lift&&mine?'Bola alta!':g.phase==='point'?'Próximo saque':mine?g.phase==='serve'?'Toque para sacar':'Segure TOQUE para rebater':q.side===myId()%2?'Prepare o próximo toque':'Prepare a defesa'
   txt(hint,522,572,25,F,5,488);txt(manual[0]?'MANUAL':'ASSISTIDO',522,608,19,Y,4)
  }
 }
 function draw(d){
  if(info)return helpV()
  if(!g)return net?lobby():menu()
  if(!net&&!paused){
   let input={0:controlsV(0)};if(mode)input[1]=controlsV(1)
   while(d>0){let step=Math.min(1/90,d);Quadra.step(g,input,step);d-=step}
  }
  if(seq!==g.seq){if(g.seq)sound(g.special&&g.phase==='live'?[290,610,940]:g.phase==='live'?[270,410]:[520,660,790,1040],.065);seq=g.seq}
  court()
 }
 return {open:homeV,draw,key,down,up:e=>delete pressed[e.pointerId],blur:()=>{clear();if(g&&!net)paused=true}}
})()
