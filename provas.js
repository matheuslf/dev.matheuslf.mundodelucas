// O anfitrião calcula as provas. O mesmo modelo roda em partidas locais.
const Provas=(()=>{
 const titles=['Vôlei','Corrida com obstáculos','Natação','Tiro com arco','Modo Olímpico']
 const limits=[[5,11,15],[100,200,400],[50,100,200],[15,30,45],[5,11,15]]
 const clip=(v,a,b)=>Math.max(a,Math.min(b,v))
 function start(n,goal,arena,humans,sport=0,stage=0,totals=null,breathing=true){
  const event=sport===4?stage:sport
  let g=Quadra.create(sport?3:n,goal,arena,humans)
  Object.assign(g,{sport,event,breathing,totals:totals||g.players.map(()=>0),distance:sport===4?[5,100,100,30][event]:goal})
  if(!event)return g
  g.phase='ready';g.clock=-3;g.seq=0;g.barriers=[]
  for(let x=15,i=0;x<g.distance-5;x+=13+(i++%3)*2)g.barriers.push({x,type:[0,1,2,0,2,1][i%6]})
  for(let p of g.players)Object.assign(p,{meter:0,stamina:100,done:0,pace:0,low:0,boost:false,slow:0,idx:0,accuracy:.65+Math.random()*.3,
    next:0,drive:0,armPhase:Math.PI,armTravel:0,strokeCount:0,lastStroke:0,hand:0,turn:0,dive:0,good:0,score:0,shots:[],ax:0,ay:0,power:0,wait:0,record:0,prev:{}})
  return g
 }
 function next(g){
  return start(3,g.goal,g.arena,Object.fromEntries(g.players.filter(p=>!p.cpu).map(p=>[p.id,p.hero])),4,g.event+1,g.totals,g.breathing)
 }
 function finish(g){
  if(g.rank)return
  g.phase='end';g.seq++
  let sorted=g.players.slice().sort((a,b)=>!g.event?(b.side===g.win)-(a.side===g.win):g.event===3?b.score-a.score||b.record-a.record||a.done-b.done:a.done-b.done)
  g.rank=sorted.map(p=>p.id)
  g.earned=g.players.map(p=>!g.event?(p.side===g.win?10:7):[10,7,5,3,2,1][g.rank.indexOf(p.id)])
  g.totals=g.totals.map((v,i)=>v+g.earned[i])
  g.overall=g.rank.slice().sort((a,b)=>g.totals[b]-g.totals[a])
 }
 function track(g,p,a,dt){
  let obstacle=g.barriers[p.idx],ahead=obstacle?.x-p.meter
  if(p.cpu){
   if(ahead<3.2&&obstacle&&!p.tried){p.tried=true;p.avoid=Math.random()<p.accuracy}
   a={jump:p.avoid&&obstacle?.type!==1&&p.tried,high:p.avoid&&obstacle?.type===1&&p.tried,hit:p.stamina>17&&Math.sin(g.clock*1.7+p.id)>.3}
  }
  if(a.jump&&!p.prev.jump&&!p.j&&!p.slow){p.j=.8;p.low=0}
  if(a.high&&!p.j)p.low=.46
  p.boost=!!a.hit&&p.stamina>0&&!p.slow
  p.stamina=clip(p.stamina+(p.boost?-33:a.hit?0:17)*dt,0,100)
  p.pace=p.slow?2.25:(p.cpu?6.1+p.accuracy:7.2)+(p.boost?3.9:0)-(p.low?1:0)
  p.meter+=dt*p.pace
  if(obstacle&&p.meter>=obstacle.x){
   if(obstacle.type===1?p.low>0:p.j>.06&&p.j<.75)p.good=.38
   else{p.slow=obstacle.type===2?1.28:.94;p.boost=false;p.j=0}
   p.idx++;p.tried=false
  }
  p.prev=a
 }
 function swim(g,p,a,dt){
  if(p.cpu){
   a={}
   if(g.clock>=p.next){
    a=p.turn||g.breathing&&p.stamina<26||!p.hand&&g.clock<.2?{high:true}:p.hand===1?{jump:true}:{hit:true}
    p.next=g.clock+.64-.31*p.accuracy+Math.random()*.085
   }
  }
  // O contador preserva toques rápidos entre quadros e pacotes de rede.
  let count=0,hand=0
  if(Number.isSafeInteger(a.strokes)){
   count=clip(a.strokes-p.strokeCount,0,12)
   p.strokeCount=Math.max(p.strokeCount,a.strokes)
   hand=a.arm
  }else{
   hand=a.hit&&!p.prev.hit?1:a.jump&&!p.prev.jump?2:0
   if(hand&&hand!==p.hand)count=1
  }
  if(a.high&&!p.prev.high&&!p.dive){
   if(p.turn||g.clock<.82){p.dive=.82;p.turn=0;p.good=.45}
   else if(g.breathing){p.stamina=Math.min(100,p.stamina+59);p.drive*=.87}
  }
  p.prev=a
  p.drive*=Math.exp(-1.3*dt)
  if(count){
   p.drive+=1.3*count;p.lastStroke=g.clock;p.hand=hand;p.good=.16
  }
  // Avanço contínuo do braço sem inverter o arco nos toques rápidos.
  p.armTravel=Math.min(2*Math.PI,p.armTravel+count*Math.PI)
  const angle=Math.min(p.armTravel,dt*(7+2*p.drive))
  p.armPhase=(p.armPhase+angle)%(2*Math.PI)
  p.armTravel-=angle
  if(g.breathing)p.stamina=Math.max(0,p.stamina-dt*(4+23*p.drive/(p.drive+4)))
  else p.stamina=100
  const speed=1.7+11*p.drive/(4+p.drive)*(p.stamina>0?1:.22)
  p.pace=Math.max(speed,p.dive?8.7+p.dive:0)
  let lap=Math.floor(p.meter/50)
  p.meter+=p.pace*dt
  if(Math.floor(p.meter/50)>lap&&p.meter<g.distance){p.turn=1.18;p.pace=1.05;p.stamina=Math.min(100,p.stamina+22)}
 }
 function target(g,p){
  let i=p.shots.length
  return {x:i>=2?Math.sin(g.clock*(.8+i*.13))*43:0,y:i>=3?Math.cos(g.clock*1.3)*24:0,
    wind:[0,12,-16,20,-23][i]||0,ideal:.41+g.distance/125}
 }
 function archery(g,p,a,dt){
  let q=target(g,p)
  if(p.wait)return
  p.ax=clip(p.ax+(a.x||0)*dt*102,-106,106)
  p.ay=clip(p.ay+(a.y||0)*dt*102,-106,106)
  if(a.hit)p.power=Math.min(1,p.power+dt*.72)
  let elapsed=g.clock-(p.shots.at(-1)?.time||0)
  if(p.cpu?elapsed>3+p.accuracy+p.id*.14:(!a.hit&&p.power>0)||elapsed>=12){
   let dx=p.ax+q.wind-q.x,dy=p.ay+(q.ideal-p.power)*145-q.y
   if(p.cpu){let a=Math.random()*6.283,r=(.1+Math.random())*(115-90*p.accuracy);dx=r*Math.cos(a);dy=r*Math.sin(a)}
   const d=Math.hypot(dx,dy),points=!p.cpu&&!p.power?0:Math.max(0,10-Math.floor(d/8))
   p.score+=points;p.record+=points===10?1:0
   p.shots.push({dx,dy,points,time:g.clock,tx:q.x,ty:q.y})
   p.power=0;p.wait=1.12;p.ax=p.ay=0
   if(p.shots.length===5)p.done=g.clock
  }
 }
 function step(g,input,dt){
  if(g.phase==='end')return
  if(!g.event){
   Quadra.step(g,input,dt)
   if(g.phase==='end')finish(g)
   return
  }
  g.clock+=dt
  if(g.clock<0)return
  if(g.phase==='ready'){g.phase='live';g.seq++}
  for(let p of g.players){
   for(let k of ['j','low','slow','good','dive','turn','wait'])p[k]=Math.max(0,p[k]-dt)
   if(p.done)continue
   let a=input[p.id]||{}
   if(g.event===1)track(g,p,a,dt)
   if(g.event===2)swim(g,p,a,dt)
   if(g.event===3)archery(g,p,a,dt)
   if(g.event<3&&p.meter>=g.distance){
    p.done=g.clock-(p.meter-g.distance)/p.pace;p.meter=g.distance
   }
  }
  if(g.players.every(p=>p.done)){
   g.endWait=(g.endWait||0)+dt
   if(g.endWait>1.2)finish(g)
  }
 }
 return {start,step,next,target,titles,limits}
})()
