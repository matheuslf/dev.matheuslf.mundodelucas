const Volei=(()=>{
 const venues=['Praia do Sol','Bosque Azul','Copa Lunar'],artIds=[6,9,42],team=['Azul','Coral'],inkTeam=['#208aff','#ed4f58']
 let n=3,goal=5,arena=0,hero=0,rival=1,mode=0,g=null,net=null,notice='',waiting=false,pressed={},taps={},seq=-1,paused=false,info=false
 let breathing=true,strokes={}
 try{breathing=localStorage.getItem('olimpRespirar')!=='off'}catch{}
 function toggleAir(){
  breathing=!breathing
  try{localStorage.setItem('olimpRespirar',breathing?'on':'off')}catch{}
 }
 const sticks=new Map()
 const myId=()=>net?.id??0,clear=()=>{pressed={};taps={};sticks.clear()}

 function homeV(){disconnect();clear();paused=info=false;g=null;notice='';go('volei')}
 function local(m){
  if(waiting)disconnect()
  strokes={};mode=m;g=Provas.start(n,goal,arena,m?{0:hero,1:rival}:{0:hero},sport,0,null,breathing);saved=false;seq=-1;clear();paused=false;go('volei')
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
  dialog.innerHTML='<h2>Olimpíadas • Wi-Fi local</h2><p></p><textarea rows="3" placeholder="Cole aqui"></textarea><div></div><p></p>'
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
  room=RedeLucas({host,sport,breathing,code,manual,n,goal,arena,hero},packet=>{
   if(!net||packet.game)closeDialog()
   if(!!g!==!!packet.game||g?.event!==packet.game?.event){strokes={};saved=false;clear();paused=false;seq=-1}
   sport=packet.sport;n=packet.n;goal=packet.goal;arena=packet.arena;g=packet.game;net=packet;info=waiting=false;notice=''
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
  btn('‹ Jogos',22,22,146,52,hub,F)
  btn('Como jogar',944,22,185,52,()=>info=true,Y)
  if(sport)txt(sportNames[sport].toUpperCase(),576,58,45,Y,9,735);else{txt('VÔLEI DO LUCAS',576,58,53,Y,10);ball(274,55,27);ball(878,55,27)}
  panel(47,119,501,454,'#fff7e6');panel(584,119,520,454,'#fff7e6')
  for(let j=0;j<2;j++){
   let x=177+j*235,h=j?rival:hero
   box(x-107,139,214,185,j?'#ffcdc2':'#bdeaff',14,2)
   txt(j?'J2  •  Coral':'J1  •  Azul',x,155,19)
   kid(h,x,238,.68,1-j*2,0)
   btn(roster[h]+'  ›',x-95,241,190,35,()=>{if(j)rival=(rival+1)%5;else hero=(hero+1)%5},F,20)
   if(sport&&sport!==4)txt('Atleta '+(j+1),x,301,20);else btn(manual[j]?'Manual':'Assistido',x-95,282,190,35,()=>toggle(j),manual[j]?Y:'#a4f4d9',19)
  }
  function row(y,list,active,fn){list.forEach((e,i)=>btn(e,76+i*152,y,138,51,()=>fn(i),active===i?Y:F,24))}
  if(sport)setupOther();else{
  row(346,['1 × 1','2 × 2','3 × 3'],n-1,i=>n=i+1)
  row(415,['5 pts','11 pts','15 pts'],[5,11,15].indexOf(goal),i=>goal=[5,11,15][i])
  btn('Quadra  •  '+venues[arena]+'   ›',76,485,443,58,()=>arena=(arena+1)%3,'#99efd3')
  }
  txt('ESCOLHA A PARTIDA',844,163,29)
  btn('Player × CPU',615,201,457,65,()=>local(0),Y,29)
  btn('Player × Player',615,284,457,65,()=>local(1),'#a5deff',29)
  txt('Dois no mesmo aparelho',844,377,21)
  txt('MULTIPLAYER  •  MESMO WI-FI',844,417,22)
  btn('Criar sala',615,441,215,52,()=>connect('new'),'#81edbe')
  btn('Entrar',849,441,223,52,()=>connect('join'),'#81edbe')
  btn('Criar sem internet',615,504,215,47,()=>connect('new',true),F,19)
  btn('Entrar sem internet',849,504,223,47,()=>connect('join',true),F,19)
  txt(notice||'Toque no nome para trocar de atleta. Na rede, escolha o da esquerda.',576,610,23,F,5,1100)
 }
 function lobby(){
  bg(net.arena)
  btn('‹ Sair',20,21,138,55,homeV,F)
  txt(net.manual?'WI-FI LOCAL':'SALA  '+net.code,576,62,56,Y,9)
  txt(sport?sportNames[sport]+(sport===4?' • Campeonato':' • '+goal+' m')+([2,4].includes(sport)?(net.breathing?' • Com respiração':' • Sem respiração'):''):venues[net.arena]+'    •    '+net.n+' × '+net.n+'    •    '+net.goal+' pontos',576,123,27,F,6)
  for(let side=0;side<2;side++){
   let x=302+side*548
   panel(x-242,166,484,294,side?'#ffdbce':'#c7eeff')
   txt(sport&&sport!==4?(side?'RAIAS PARES':'RAIAS ÍMPARES'):team[side].toUpperCase(),x,205,32)
   for(let i=0;i<net.n;i++){
    let id=side+2*i,h=net.people.find(a=>a.id===id),y=263+i*71
    if(h)kid(h.hero,x-164,y+25,.62,side?-1:1)
    txt(h?'J'+(id+1)+'   '+roster[h.hero]+(net.id===id?'  (você)':''):'CPU',x+23,y,25,K,0,333)
   }
  }
  btn(sport&&sport!==4?'Trocar de raia':'Trocar de time',132,483,393,65,()=>room.command('swap'),F)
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
 function act(key,id,a){
  if(g?.event===2&&g.phase==='live'&&!paused&&(a==='h'||a==='j')){
   let v=strokes[id]??={arm:0,strokes:0},arm=a==='h'?1:2
   if(v.arm!==arm){v.arm=arm;v.strokes++}
  }
  pressed[key]=[id,a];if('hjac'.includes(a))taps[id+a]=true}
 function key(k,down){
  if(dialogV)return
  if(!down){delete pressed[k];return}
  if(k==='KeyM')return toggleModeSong()
  if(k==='Escape'){
   if(info)info=false
   else if(g&&g.phase!=='end')pauseV()
   else if(net||g||waiting)homeV()
   else if(medals)medals=false
   else if(sport>=0)hub()
   else go('home')
   return
  }
  if(g&&!paused&&mapKey[k])act(k,mode===1&&/^(Arrow|Enter|Shift|KeyK|KeyL)/.test(k)?1:myId(),mapKey[k])
 }
 function controlsV(id){
  let set=Object.values(pressed).filter(v=>v[0]===id).map(v=>v[1]),has=a=>set.includes(a)||!!taps[id+a]
  let k={x:+has('r')-has('l'),y:+has('d')-has('u'),hit:has('h'),jump:has('j'),high:has('a'),cut:has('c'),manual:manual[mode===1?id:0]}
  const stick=sticks.get(id)
  if(g?.event===0&&stick&&(stick.x||stick.y)){k.x=stick.x;k.y=stick.y}
  if(g?.event===2)Object.assign(k,strokes[id]||{arm:0,strokes:0})
  for(let a of 'hjac')delete taps[id+a];return k
 }
 function move(e){
  for(const j of sticks.values())if(j.pointer===e.pointerId){
   const dx=mx-j.cx,dy=my-j.cy,r=Math.hypot(dx,dy)
   const strength=Math.min(1,Math.max(0,(r-8)/45))
   j.x=dx/(r||1)*strength;j.y=dy/(r||1)*strength
   return true
  }
  return false
 }
 function up(e){
  delete pressed[e.pointerId]
  for(const [id,j] of sticks)if(j.pointer===e.pointerId)sticks.delete(id)
 }
 function joystick(cx,cy,id){
  const j=sticks.get(id),x=cx+48*(j?.x||0),y=cy+48*(j?.y||0)
  buttons.push({x:cx-89,y:cy-89,w:178,h:178,id,stick:true,cx,cy})
  oval(cx,cy+5,79,79,'#16132999',0)
  oval(cx,cy,79,79,'#fff9e8db',4)
  oval(cx,cy,70,70,'#243252bf',3)
  for(let i=0;i<4;i++){
   at(cx,cy,i*pi/2)
   path([50,-10,64,0,50,10],F,2)
   end()
  }
  oval(x,y+5,32,32,K,0)
  oval(x,y,32,32,j?Y:'#80deff',4)
  oval(x,y-2,23,23,j?'#ffb72b':'#39b6ed',2)
  curve([x-14,y-9,x-11,y-17,x,y-18],4,F)
 }
 function pad(x,id){
  let k=Object.values(pressed).filter(v=>v[0]===id).map(v=>v[1])
  function control(a,str,X,y,w,h,col){
   let b={x:x+X,y,w,h,id,a};buttons.push(b)
   box(b.x,y,w,h,k.includes(a)?Y:col,14,3);if('lrud'.includes(a)){
    at(b.x+w/2,y+h/2,{r:0,l:pi,u:-pi/2,d:pi/2}[a]);path([-10,-12,13,0,-10,12],K,2);end()
   }else txt(str,b.x+w/2,y+h/2,23,K,0,w-6)
  }
  if(touch)joystick(x+113,555,id)
  else{
  control('l','◀',0,554,72,76,F);control('r','▶',155,554,72,76,F)
  control('u','▲',76,531,75,52,F);control('d','▼',76,586,75,52,F)
  }
  let dx=mode===1?239:783,w=mode===1?146:155,charge=g.players[id].charge
  control('j','PULAR',dx,530,w,51,'#a7efff')
  control('a','TOQUE ALTO',dx+w+7,530,w,51,'#acefba')
  control('h','TOQUE',dx,587,w,51,Y)
  control('c',charge===3?'CORTE':'CORTE '+charge+'/3',dx+w+7,587,w,51,charge===3?'#ff9271':'#c9cbd8')
 }
 function down(e){
  const b=hit()
  if(b?.stick){
   if(!sticks.has(b.id)&&!paused&&g?.event===0&&g.phase!=='end'){
    sticks.set(b.id,{pointer:e.pointerId,cx:b.cx,cy:b.cy,x:0,y:0})
    move(e)
   }
   return true
  }
  if(!b?.a)return false
  act(e.pointerId,b.id,b.a);return true
 }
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
  drawSports(d)
  const x=g?(net&&!g.event&&g.phase!=='end'?861:22):info||medals?16:180
  themeBtn(x,21,55,52)
 }
 function drawSports(d){
  if(medals)return galleryV()
  if(sport<0)return hubView()
  if(info)return sport?instructions():helpV()
  if(!g)return net?lobby():menu()
  if(!net&&!paused){
   let input={0:controlsV(0)};if(mode)input[1]=controlsV(1)
   while(d>0){let step=Math.min(1/90,d);Provas.step(g,input,step);d-=step}
  }
  if(seq!==g.seq){if(g.seq)sound(g.special&&g.phase==='live'?[290,610,940]:g.phase==='live'?[270,410]:[520,660,790,1040],.065);seq=g.seq}
  if(g.phase==='end')return podium()
  if(g.event){
   let mine=g.players[myId()],cue=g.clock<0?Math.floor(g.clock):g.event===3?mine.shots.length:mine.done?999:mine.idx+mine.hand*100
   if(g.clock>=0&&mine.done&&g.event===3)cue=5
   if(cue!==lastCue){
    lastCue=cue
    if(g.clock<0)sound([392])
    else if(g.event===3&&mine.shots.length)sound([400+mine.shots.at(-1).points*44,880],.075)
    else if(mine.slow)sound([185,135])
    else if(mine.done)sound([523,660,784])
    else if(g.event===1)sound([730])
   }
   return eventView()
  }
  court()
 }
 let lastCue=null,sport=-1,medals=false,book={},saved=false
 const sportNames=Provas.titles,prizes=['#ffd33d','#bfd4e4','#ed9353'],jerseys=['#0a56be','#d93065','#7e36b0','#03796c','#b34718','#303679']
 try{book=JSON.parse(localStorage.getItem('lucasOlimp1'))||{}}catch{}
 function hub(){homeV();sport=-1;medals=false}
 function choose(i){sport=i;n=3;goal=Provas.limits[i][0];notice='';info=false;arena=0;buttons=[]}
 function trophy(x,y,z){
  at(x,y,0,z)
  for(let k of [-1,1])oval(k*29,-15,16,19,'#ff9a19',4)
  box(-6,4,12,28,Y,3);box(-29,25,58,12,K,4)
  path([-32,-39,32,-39,29,-10,20,5,0,15,-20,5,-29,-10],Y,4)
  star(0,-14,15,F);end()
 }
 function targetArt(x,y,r){
  for(let i=10;i;i--)oval(x,y,r*i/10,r*i/10,[Y,'#ff4a56','#36bcff','#292740',F][(i-1)>>1],i===10?3:1)
 }
 function obstacle(k,x,y,z){
  at(x,y,0,z)
  if(k===0){
   box(-4,-37,8,37,F,2,2);box(-12,-6,32,6,K,2,1)
   box(-16,-42,32,11,'#f74350',2,2);path([-8,-40,-2,-33],null,5,F)
  }else if(k===1){
   box(-6,-63,12,23,Y,3);box(-20,-54,40,14,K,3)
   path([-9,-51,0,-44,9,-51],null,4,Y)
  }else{
   oval(0,-4,26,8,'#7c3e29',2);oval(6,-7,10,2,'#ec9a51',0)
  }
  end()
 }
 function swimmer(p,x,y,z,dir,stroke){
  at(x,y,0,z*dir,z)
  for(let i=0;i<5;i++)oval(-32-i*10,-4+5*s(i*8+t*8),12-i*1.6,4,F,0)
  oval(-17,-5,30,11,jerseys[p.id],2)
  at(10,-4,.12);c.beginPath();c.rect(-39,-49,77,52);c.clip()
  kid(p.hero,0,32,.69)
  end()
  path([-58,1,-30,0,-13,3,8,0,33,2,49,0],null,5,F)
  // No referencial do nadador, a mão avança por cima e volta pela água.
  const front=co(stroke),rise=-s(stroke)
  const arm=[-15,-4,-12+29*front,-4-(rise>0?28:11)*rise,
    -5+47*front,-2-(rise>0?22:12)*rise]
  path(arm,null,10,K)
  path(arm,null,6,'#ffbc85')
  oval(arm[4],arm[5],5,4,'#ffbc85',1.6)
  oval(27,1,9,3,F,0)
  end()
 }
 function hubView(){
  bg(2)
  btn('‹ Início',20,20,145,54,()=>go('home'),F)
  txt('OLIMPÍADAS DO LUCAS',574,62,48,Y,9,764)
  btn('Medalhas',956,20,172,54,()=>medals=true,'#9bffe0')
  for(let i=0;i<4;i++){
   let x=32+i*274,y=132+3*s(t*2+i)
   panel(x,y,254,305)
   c.save();c.beginPath();c.roundRect(x+6,y+6,242,224,12);c.clip()
   back([6,0,30,9][i],x-45,y,340,232)
   if(i===0){kid(0,x+116,y+210-34*abs(s(t*3)),1.36,1,1,true,0,false,true);ball(x+181,y+53+22*s(t*3),28)}
   if(i===1){let oldTime=time;time=t;kid(1,x+88,y+216-66*abs(s(t*3)),1.21,1,1,true);time=oldTime;obstacle(0,x+178,y+211,2)}
   if(i===2){box(x,y+156,260,86,'#23bbf6',0,0);swimmer({id:2,hero:2},x+142,y+167+5*s(t*4),1.96,1,t*5)}
   if(i===3){targetArt(x+134,y+112,87);path([x+134,y+112,x+45,y+174],null,6,K);path([x+68,y+157,x+33,y+160,x+21,y+182,x+48,y+184],Y,3)}
   end()
   txt(sportNames[i],x+127,y+266,26,K,.7,237)
   buttons.push({x,y,w:254,h:305,fn:()=>choose(i)})
  }
  btn('MODO OLÍMPICO',248,476,655,85,()=>choose(4),Y,36)
  trophy(312,517,.73);trophy(836,517,.73)
  txt('Quatro provas • Uma disputa pelo ouro',576,601,26,F,6)
 }
 function setupOther(){
  let list=Provas.limits[sport],cup=sport===4
  txt(['','Distância da corrida','Distância na piscina','Distância do alvo','Pontos para vencer no vôlei'][sport],296,359,24)
  list.forEach((v,i)=>btn(v+(cup?' pts':' m'),76+i*152,388,138,54,()=>goal=v,v===goal?Y:F))
  let lines=[[],['Pule barreiras e lama.','Deslize sob as placas e use turbo.'],['Alterne as braçadas.','Respire e dê impulso na virada.'],['Cinco flechas por atleta.','Mire e solte na faixa verde.'],['Vôlei 3 × 3 • Corrida de 100 m','Natação de 100 m • Arco a 30 m']][sport]
  if(sport===2||cup){
   btn(breathing?'Com respiração':'Sem respiração',76,457,443,52,toggleAir,breathing?'#9bebcf':'#a5deff',24)
   txt(cup?'Natação • 100 m   |   Arco • 30 m':'Alterne mais rápido para acelerar!',297,540,21,K,0,444)
   return
  }
  lines.forEach((v,i)=>txt(v,297,485+i*35,22,K,0,457))
 }
 function instructions(){
  bg(0);panel(82,37,988,574)
  txt(sportNames[sport].toUpperCase(),576,103,43,Y,7)
  let lines=[[],['A corrida é automática. Evite os obstáculos para manter a velocidade.',
   'Pule as barreiras vermelhas e a lama. Deslize sob as placas amarelas.',
   'Segure TURBO nas retas e solte para recuperar energia.',
   'J1   •   E pula, Q desliza e Espaço acelera.','J2   •   Shift pula, K desliza e Enter acelera.'],
   ['Use IMPULSO na largada e ao alcançar a borda a cada 50 m.',
   'Alterne os braços. Quanto mais rápido tocar, mais rápido você nada.',
   breathing?'Quando o fôlego cair, toque em RESPIRAR.':'Sem respiração, o fôlego nunca acaba.',
   'J1   •   Espaço e E para os braços. Q para respirar ou impulsionar.',
   'J2   •   Enter e Shift para os braços. K para respirar ou impulsionar.'],
   ['Mova a mira. O vento desvia a flecha para o lado indicado.',
   'Segure o disparo e solte na faixa verde. Cada flecha tem 12 segundos.',
   'São cinco flechas. A partir da terceira, o alvo se move.',
   'J1   •   WASD mira e Espaço dispara.','J2   •   Setas miram e Enter dispara.'],
   ['A CPU ocupa as vagas livres. Cada atleta acumula seus pontos.',
    'Vôlei em trios. Quem vence recebe 10 pontos e quem perde, 7.',
    'Corrida, natação e arco valem 10, 7, 5, 3, 2 e 1 ponto.',
    'Empatou? O melhor resultado no arco decide a classificação.',
    'Veja os comandos de cada prova na seleção de modalidades.']][sport]
  lines.forEach((v,i)=>txt(v,576,201+i*53,24,K,0,908))
  btn('Entendi',426,515,300,62,()=>info=false)
 }
 function tag(p){return 'J'+(p.id+1)+' '+roster[p.hero].split(' ')[0]}
 function result(p){return g.event===3?p.score+' pts':g.event?p.done.toFixed(2)+' s':p.side===g.win?'Vitória':'Derrota'}
 function savePrizes(){
  if(saved)return
  saved=true
  for(let p of g.players.filter(p=>!p.cpu&&(mode!==2||myId()===p.id))){
   let v=book[p.hero]??={wins:[0,0,0],records:{},cups:0}
   let i=g.event?g.rank.indexOf(p.id):p.side===g.win?0:1
   if(i<3)v.wins[i]++
   if(g.event){
    let k=g.event+'-'+g.distance,old=v.records[k],val=g.event===3?p.score:p.done
    if(old==null||(g.event===3?val>old:val<old))v.records[k]=val
   }
   if(g.sport===4&&g.event===3&&g.overall[0]===p.id)v.cups++
  }
  try{localStorage.setItem('lucasOlimp1',JSON.stringify(book))}catch{}
 }
 let badge=0
 function galleryV(){
  bg(2);panel(50,31,1052,585);txt('MINHAS MEDALHAS',576,86,42,Y,7)
  let v=book[badge]||{wins:[0,0,0],records:{},cups:0}
  kid(badge,255,348,1.98)
  btn(roster[badge]+'  ›',105,379,307,61,()=>badge=(badge+1)%5,'#b4edff',25)
  trophy(158,505,.77);txt(v.cups+' troféus',302,506,26)
  prizes.forEach((col,i)=>{let x=552+i*184;oval(x,180,38,38,col);star(x,180,21,F);txt(['Ouro','Prata','Bronze'][i]+'  '+v.wins[i],x,245,24)})
  for(let i=1;i<4;i++){
   let y=314+(i-1)*69
   txt(sportNames[i],735,y,21,K,1)
   Provas.limits[i].forEach((d,j)=>{let r=v.records[i+'-'+d];txt(d+' m • '+(r==null?'—':i===3?r+' pts':r.toFixed(2)+' s'),544+192*j,y+28,19)})
  }
  btn('Voltar',592,524,281,60,()=>medals=false)
 }
 function podium(){
  savePrizes()
  let cup=g.sport===4,more=cup&&g.event<3,final=cup&&!more
  bg(2)
  let order=final?g.overall:g.rank
  txt(final?'CAMPEÃO OLÍMPICO':sportNames[g.event].toUpperCase(),576,61,43,Y,8)
  for(let i=0;i<64;i++)star(i*293%W,(i*269+t*97)%H,4+i%5,[Y,P,F,B][i%4],4,.48,0)
  let gap=g.players[order[1]].done-g.players[order[0]].done,photo=g.event===1&&gap<.15
  txt(final?tag(g.players[order[0]])+' • '+g.totals[order[0]]+' pontos':!g.event?g.msg+'   '+g.points.join(' × '):photo?'Foto da chegada • '+gap.toFixed(3)+' s de diferença':'Resultado da prova',576,113,27,F,5)
  for(let i=0;i<3;i++){
   let p=g.players[order[i]],x=[311,133,489][i],y=g.event?368+i*43:406
   box(x-83,y,166,525-y,prizes[g.event?i:0],10,4)
   kid(p.hero,x,y-6-12*abs(s(t*4+i)),1.35,1,0,true)
   txt(tag(p),x,y+26,22,K,.5,152);txt(!g.event?'Time '+team[p.side]:(i+1)+'º',x,y+58,26)
  }
  panel(609,155,504,369)
  if(cup){txt('ATLETA',722,192,20);txt(final?'ARCO':'PROVA',907,192,20);txt('PTS • TOTAL',1035,192,18)}else txt('CLASSIFICAÇÃO',860,192,24)
  order.forEach((id,i)=>{
   let p=g.players[id],y=239+i*47
   if(!p.cpu)box(624,y-20,473,40,'#b5efff',9,0)
   txt(tag(p),722,y,21,K,0,172);txt(photo?p.done.toFixed(3)+' s':result(p),907,y,21)
   if(!cup&&g.event)txt((i+1)+'º',1040,y,20)
   if(cup)txt('+'+g.earned[id]+'   '+g.totals[id],1035,y,21)
  })
  btn('Sair',143,553,228,62,homeV,F)
  if(!net||net.host)btn(more?'Próxima • '+sportNames[g.event+1]:net?'Voltar à sala':'Jogar de novo',421,553,608,62,()=>{
   if(net)room.command(more?'next':'stop')
   else if(more){clear();strokes={};g=Provas.next(g);seq=-1;saved=false}
   else local(mode)
  },Y,26)
  else txt('Aguardando o anfitrião',743,583,26,F,5)
 }
 function sportButton(id,a,label,x,y,w,h,col){
  let active=Object.values(pressed).some(v=>v[0]===id&&v[1]===a)
  box(x,y+4,w,h,K,14,2);box(x,y,w,h,active?P:col,14,3);txt(label,x+w/2,y+h/2,21,K,.5,w-10)
  buttons.push({x,y,w,h,id,a})
 }
 function lanes(){
  let swim=g.event===2,focus=mode===1?[0,1]:[myId()],players=focus.map(i=>g.players[i])
  let least=Math.min(...players.map(p=>p.meter)),most=Math.max(...players.map(p=>p.meter))
  let left=Math.max(0,least-4),scale=Math.min(27,985/(most-left+19))
  let xx=m=>130+(m-left)*scale
  for(let p of g.players){
   let y=159+64*p.id,lap=Math.floor(p.meter/50),dir=lap%2?-1:1
   let x=swim?146+(dir===1?p.meter%50:50-p.meter%50)*19:xx(p.meter)
   if(swim){
    box(0,y-48,W,65,p.id%2?'#148ee1':'#23bbf6',0,0)
    for(let j=0;j<22;j++)path([j*57+8*s(t*3+j),y-18,j*57+28,y-19],null,3,'#ffffff4a')
    for(let j=0;j<46;j++)box(107+j*23,y+11,21,7,j%4<2?F:'#ff434d',3,1)
    for(let X of [105,1116])box(X,y-49,9,66,F,0,1)
    swimmer(p,x,y+(p.dive?8:0),.79,dir,p.armPhase||0)
    if(p.turn)txt('VIRADA!',x-dir*105,y-17,20,Y,5)
   }else{
    box(0,y-47,W,64,p.id%2?'#c85434':'#e76b40',0,0);lineV(0,y+16,W,y+16,F,3)
    for(let k=0;k<=g.distance;k+=5)if(xx(k)>100&&xx(k)<1180)lineV(xx(k),y+5,xx(k)-5,y+14,'#ffba8e',4)
    for(let o of g.barriers)if(xx(o.x)>108&&xx(o.x)<1185)obstacle(o.type,xx(o.x),y+8,.86)
    if(xx(g.distance)<1150)for(let j=0;j<6;j++)for(let k=0;k<2;k++)box(xx(g.distance)+k*11,y-47+j*11,11,11,(j+k)%2?K:F,0,0)
    x=clamp(x,117,1114)
    if(p.boost)for(let i=0;i<3;i++)lineV(x-24,y-i*9,x-67-17*s(t*33+i),y-i*9,Y,4)
    oval(x,y+6,24,5,'#28122465',0)
    at(x,y+6-37*s(p.j*pi/.8),0,.64,p.low?.34:.64)
    kid(p.hero,0,0,1,1,!p.done&&g.clock>0,!!p.j,p.slow?-.6:0,false,null,jerseys[p.id]);end()
   }
   if(p.good)star(x+30,y-28,13,Y)
   if(!p.cpu&&!p.done)path([x-6,y+6,x+6,y+6,x,y+14],Y,1.5)
   if(p.done)txt(p.done.toFixed(2)+' s',1014,y-12,21,Y,5)
   box(4,y-43,98,54,jerseys[p.id],9,2)
   txt('J'+(p.id+1)+(p.cpu?' CPU':''),53,y-30,17,F,2)
   txt(Math.floor(p.meter)+' m',53,y-10,16,F,1)
  }
  focus.forEach((id,i)=>{
   let p=g.players[id],x=mode===1?15+i*575:171,w=mode===1?548:810
   let showAir=swim&&g.breathing,velocity=swim?(p.done?0:p.pace).toFixed(1).replace('.',',')+' m/s':''
   let meter=swim&&!showAir?Math.min(100,p.pace*8):p.stamina
   box(x,507,w,29,K,8,0)
   if(meter>0)box(x+4,511,(w-8)*meter/100,21,swim&&!showAir?'#277cd7':meter<27?'#f04f47':'#009960',6,0)
   txt('J'+(id+1)+'  •  '+(swim?velocity+(showAir?'   •   Fôlego '+Math.ceil(p.stamina)+'%':''):'Turbo '+Math.ceil(meter)+'%'),x+w/2,522,18,F,3)
   let labels=swim?['BRAÇO E','BRAÇO D',p.turn||g.clock<.82?'IMPULSO':'RESPIRAR']:['TURBO','PULAR','DESLIZAR']
   ;['h','j','a'].forEach((a,k)=>{
    if(swim&&!showAir&&k===2&&labels[k]==='RESPIRAR'){
     box(x+k*(w+9)/3,548,(w-18)/3,78,'#143452',14,3)
     txt(g.distance-p.meter<=50?'CHEGADA EM':'VIRADA EM',x+5*(w+9)/6-4,569,17,F)
     txt(p.done?'Fim':Math.ceil(50-p.meter%50)+' m',x+5*(w+9)/6-4,600,24,Y)
     return
    }
    sportButton(id,a,labels[k]+'  '+(i?['Enter','Shift','K']:['Espaço','E','Q'])[k],x+k*(w+9)/3,548,(w-18)/3,78,[Y,'#92ecff','#9ff1bf'][k])})
  })
 }
 function lineV(x,y,X,Z,col,w){path([x,y,X,Z],null,w,col)}
 function arrows(){
  let focus=mode===1?[0,1]:[myId()]
  focus.forEach((id,i)=>{
   let p=g.players[id],x=mode===1?288+576*i:493,y=306,q=Provas.target(g,p),shot=p.shots.at(-1)
   if(p.wait||p.done){q.x=shot.tx;q.y=shot.ty}
   panel(x-261,111,522,380,'#d9f6fb')
   txt(tag(p)+'   •   '+p.score+' pts   •   '+Math.min(5,p.shots.length+(p.wait?0:1))+'/5',x,143,24)
   at(x,y,0,1.16);targetArt(q.x,q.y,80)
   let X=p.ax,Z=p.ay
   if(p.wait||p.done){
    let a=clamp(1-p.wait/1.12,0,1),u=Math.min(1,a*4)
    X=q.x+shot.dx;Z=q.y+shot.dy
    if(abs(X)<165&&abs(Z)<105){
     lineV(X-80*(1-u),Z+85*(1-u),X-80*(1-u)-18,Z+85*(1-u)+18,K,5)
     oval(X,Z,4,Y,2)
    }
    txt('+'+shot.points,153,0,37,Y,6)
   }else{
    oval(X,Z,10,10,null,3,K);lineV(X-16,Z,X+16,Z,F,2);lineV(X,Z-16,X,Z+16,F,2)
    txt('VENTO',-169,-50,16);txt((q.wind<0?'← ':'')+abs(q.wind)+(q.wind>0?' →':''),-169,-24,21)
    txt(Math.ceil(12-g.clock+(shot?.time||0))+' s',168,-38,22)
   }
   end()
   box(x-195,450,390,22,K,7,0)
   box(x-195+(q.ideal-.072)*390,450,56,22,'#22df87',4,0)
   box(x-201+p.power*390,445,12,32,Y,4,2)
   let dx=x-249
   ;[['l','←',0,551],['r','→',165,551],['u','↑',82,498],['d','↓',82,570]].forEach(([a,label,u,v])=>sportButton(id,a,label,dx+u,v,78,59,F))
   sportButton(id,'h',i?'SEGURE  •  Enter':'SEGURE  •  Espaço',x+16,525,234,88,Y)
  })
  if(mode!==1){
   panel(807,128,313,361)
   txt('PLACAR',963,160,24)
   g.players.forEach((p,i)=>txt(tag(p)+'   '+p.score+' pts',963,212+i*46,21,jerseys[i],.4,286))
   txt('Solte no verde!',966,563,25,Y,5)
  }
 }
 function eventView(){
  back([0,0,6,9][g.event],-margin,-verticalPad,viewWidth,viewHeight)
  box(-margin,-verticalPad,viewWidth,viewHeight,'#0c183a55',0,0)
  let tm=time;time=g.clock
  if(g.event===3)arrows();else lanes()
  time=tm
  txt(sportNames[g.event].toUpperCase()+'   •   '+g.distance+' m',556,40,34,Y,7,742)
  txt(['','Pule a barreira e a lama. Deslize sob a placa.',g.breathing?'Alterne rápido e respire quando o fôlego baixar.':'Alterne rápido e use impulso nas viradas.','Mire com o direcional. Solte o disparo na faixa verde.'][g.event],567,84,22,F,5,822)
  btn(net?'Opções':'Pausa',974,18,155,52,pauseV,F)
  if(g.event===1){
   let fin=g.players.filter(p=>p.done).sort((a,b)=>a.done-b.done)
   if(fin.length>=2&&fin[1].done-fin[0].done<.15&&g.clock-fin[1].done<1.16&&focusDone()){
    panel(286,144,580,309)
    txt('FOTO DA CHEGADA',576,183,29)
    for(let i=0;i<2;i++){
     let p=fin[i],y=303+i*114
     box(303,y-97,545,106,jerseys[p.id],4,0)
     txt(tag(p),404,y-61,23,F,3)
     txt(p.done.toFixed(3)+' s',404,y-29,21,F,3)
     kid(p.hero,730-500*(p.done-fin[0].done),y,.99,1,0,true)
    }
    lineV(763,206,763,424,F,5)
   }
  }
  function focusDone(){return mode===1?g.players[0].done&&g.players[1].done:g.players[myId()].done}
  if(g.clock<.48){let m=Math.ceil(-g.clock);txt(m?String(m):'JÁ!',576,300,108,Y,14)}
  if(paused){
   buttons=[];box(0,0,W,H,'#12102dcc',0,0);panel(311,151,530,340)
   txt(net?'A prova continua':'Pausa',576,219,35)
   btn('Voltar à prova',365,270,422,70,pauseV);btn('Sair',365,368,422,70,homeV,F)
  }
 }
 return {open:hub,draw,key,down,move,up,blur:()=>{clear();if(g&&!net)paused=true}}
})()
