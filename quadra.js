// Simulação em metros. As equipes ocupam posições pares e ímpares.
const Quadra=(()=>{
 const clip=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
 function create(n,goal,arena,humans){
  const g={n,goal,arena,points:[0,0],players:[],server:0,seq:0,clock:0}
  for(let id=0;id<n*2;id++){
   const side=id%2,k=id>>1,dir=side?1:-1
   let [x,y]=n===1?[4.6,0]:n===2?[[5.4,-1.55],[3,1.55]][k]:[[6,-2],[6,2],[1.7,0]][k]
   g.players.push({id,side,dir,charge:3,hx:dir*x,hy:y,hero:humans[id]??[0,4,3,1,2,0][id],cpu:humans[id]==null})
  }
  for(let side=0;side<2;side++){
   let team=g.players.filter(p=>p.side===side),used=new Set(team.filter(p=>!p.cpu).map(p=>p.hero))
   for(let p of team)if(p.cpu){if(used.has(p.hero))p.hero=[0,1,2,3,4].find(i=>!used.has(i));used.add(p.hero)}
  }
  ready(g);return g
 }
 function ready(g){
  for(const p of g.players)Object.assign(p,{x:p.hx,y:p.hy,z:0,j:0,hit:0,high:0,highLock:false,cut:0,pose:0,moving:false})
  const p=g.players[g.server];p.x=p.dir*8.65;p.y=0
  g.b={x:p.x-p.dir*.55,y:0,z:1.35,vx:0,vy:0,vz:0}
  Object.assign(g,{lift:false,special:false,phase:'serve',wait:0,side:p.side,receiver:p.id,count:0,last:-1,target:null,trail:[],msg:''})
 }
 function point(g,w){
  g.points[w]++;g.server=w+2*((g.points[w]-1)%g.n);g.wait=0;g.win=w
  g.phase=g.points[w]>=g.goal?'end':'point';g.msg=(w?'Coral':'Azul')+(g.phase==='end'?' venceu!':' marcou!');g.seq++
 }
 function strike(g,p,ctrl,serve=false,block=false,special=false,lift=false){
  let b=g.b,team=g.players.filter(q=>q.side===p.side&&q!==p),air=p.z>.42
  let pass=!special&&!block&&!serve&&team.length&&g.count<2&&!(air&&Math.abs(p.x)<3)
  let x,y,d,receiver
  if(lift){
   // Levantamento curto para o próprio atleta, inclusive no 1 x 1.
   receiver=p;pass=true;x=p.dir*clip(Math.abs(p.x)-1,1.25,7.8);y=p.y
   d=Math.sqrt(Math.max(0,5.55-b.z)/6)+Math.sqrt(5.55/6)
  }else if(pass){
   receiver=team.sort((a,b)=>Math.abs(a.hx)-Math.abs(b.hx))[g.count===0&&g.n===3?1:0]
   x=g.count?1.55*p.dir:receiver.hx;y=receiver.hy;d=1.24
  }else{
   let aim=ctrl?.y||0
   let short=ctrl?.x===p.dir,long=ctrl?.x===-p.dir
   x=-p.dir*(block?2.8:serve?5.6:short?1.85:long?8.2:3+Math.random()*5.35)
   y=aim?aim*3.45:(Math.random()-.5)*6.8
   d=block?.78:serve?1.62:air?.86:1.42
   if(special){x=-p.dir*(short?5.7:8.15);d=.62}
   let f=b.x/(b.x-x)
   if(f>0&&f<1)d=Math.max(d,Math.sqrt(Math.max(0,(special?2.55:2.68)-b.z*(1-f))/(6*f*(1-f))))
   d=Math.min(d,1.94)
   receiver=g.players.filter(q=>q.side!==p.side).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]
  }
  Object.assign(b,{vx:(x-b.x)/d,vy:(y-b.y)/d,vz:6*d-b.z/d})
  if(special)p.charge=0
  else if(!serve&&!block)p.charge=Math.min(3,p.charge+1)
  g.lift=lift;g.special=special;g.trail=[];p.high=p.cut=0;p.highLock=lift
  g.fast=!pass&&air;g.miss=!pass&&Math.random()<(special?.68:block?.42:air?.36:serve?.035:.12);g.target={x,y};g.receiver=receiver.id;g.side=receiver.side;g.count=pass?g.count+1:0
  g.last=p.id;g.cool=.22;p.pose=.26;p.hit=0;g.phase='live';g.seq++;g.wait=0
  g.msg=special?'CORTE ESPECIAL!':lift?'Toque alto!':serve?'Saque!':block?'Bloqueio!':pass?g.count===1?'Passe!':'Levantou!':air?'Cortada!':'Devolveu!'
 }
 function step(g,input,dt){
  if(g.phase==='end')return
  g.clock+=dt;g.wait+=dt
  if(g.phase==='point'){if(g.wait>1.38)ready(g);return}
  let b=g.b
  if(g.phase==='serve'){
   let p=g.players[g.server];b.z=1.4+.1*Math.sin(g.clock*6)
   if((input[p.id]?.hit&&g.wait>.15)||g.wait>(p.cpu?1.25:5))strike(g,p,input[p.id],true)
   return
  }
  let old=b.x;g.cool-=dt
  if(!g.trail.length||g.clock-g.trail[0].t>.026){g.trail.unshift({x:b.x,y:b.y,z:b.z,t:g.clock});g.trail.length=Math.min(10,g.trail.length)}
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt-6*dt*dt;b.vz-=12*dt
  if(b.x*old<=0&&b.z<2.43){point(g,1-g.last%2);return}
  if(b.z<=0){point(g,Math.abs(b.x)>9||Math.abs(b.y)>4.5?1-g.last%2:b.x<0?1:0);return}
  for(let p of g.players){
   let a=input[p.id]||{},active=g.receiver===p.id
   let q=active?g.target:{x:p.hx,y:p.hy}
   let dx=q.x-p.x,dy=q.y-p.y,len=Math.max(.01,Math.hypot(dx,dy))
   let speed=p.cpu?4.3:g.fast&&!a.x&&!a.y?4.25:6.35,move=!!(a.x||a.y),v=move?speed*dt:Math.min(speed*dt,len)
   if(!p.cpu&&a.manual&&!move)v=0
   else if(!move&&active&&b.vz<0&&b.z<3.4){dx=b.x-p.x;dy=b.y-p.y;len=Math.max(.01,Math.hypot(dx,dy));v=Math.min(speed*dt,len)}
   let norm=Math.max(1,Math.hypot(a.x||0,a.y||0))
   p.moving=move||v>0&&len>.12
   p.x=p.dir*clip(p.dir*(p.x+v*(move?(a.x||0)/norm:dx/len)),.38,8.8);p.y=clip(p.y+v*(move?(a.y||0)/norm:dy/len),-4.35,4.35)
   let eligible=p.side===g.side&&(active||!g.lift&&dist(p,b)<2.6)&&p.charge===3
   p.cut=eligible?(a.cut?1.9:Math.max(0,p.cut-dt)):0
   if(!a.high)p.highLock=false
   p.high=a.high&&!p.highLock?.44:Math.max(0,p.high-dt)
   let launch=p.cut&&b.vz<=0&&b.z>=2.58&&b.z+.34*b.vz-6*.34*.34<=3.18&&dist(p,b)<3.7
   if(!p.j&&(launch||a.jump||p.cpu&&active&&g.count===2&&b.vz<0&&b.z<4.1))p.j=.74
   p.j=Math.max(0,p.j-dt);p.z=1.26*Math.sin(Math.PI*p.j/.74)
   p.hit=a.hit?.38:Math.max(0,p.hit-dt);p.pose=Math.max(0,p.pose-dt)
   const block=p.z>.6&&Math.abs(p.x)<1.25&&Math.abs(b.x)<.72&&p.side===g.side&&g.count===0
   if(g.cool>0||p.side!==g.side||(p.id===g.last&&!g.lift)||(!block&&(b.vz>0||b.x*p.dir<0)))continue
   if(g.lift&&!active)continue
   if(p.cut&&p.z>.55&&b.z>=2.45&&b.z<=2.2+p.z&&b.vz<0&&dist(p,b)<1.94){
    strike(g,p,a,false,false,true);break
   }
   if(p.cpu&&(!active||g.miss)&&!block)continue
   if((block||p.cpu||p.hit||p.high)&&dist(p,b)<(p.cpu?1.38:g.fast?1.29:1.82)&&b.z<=2.04+p.z&&b.z>.12){
    strike(g,p,a,false,block,false,!!p.high&&!block&&!g.lift&&g.count<2);break
   }
  }
 }
 return {create,step}
})()
if(typeof module!=='undefined')module.exports=Quadra
