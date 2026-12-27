import {newPad} from './index.js'
import {clamp,dice,lerp,picture,smooth} from './tools.js'
import {H,HERO,W,beetles,books,candle,cases,glow,heads,heart,heroes,latte,line,moths,oval,rect,rings,semicolon,shelf,text,textWidth,wall} from './shellcasterArt.js'
// Shellcaster, a fictional platform game in the style of the nineties. A tortoise in a wizard's hat runs
// along the bookshelves of a library and fixes its bugs. Alec plays it: decide() tries out several moves on
// a copy of the tortoise, with the same rules as the game, and thumbs() presses the best one on the
// controller. The tortoise follows only the controller. Distances are in pixels of a picture of 512×192.
const {sin,cos,abs,min,max,floor,round,PI,hypot,sign}=Math
const TICK=1/60,FLOOR=160,RUN=112,LEAP=235,PULL=760,HANG=360,HOLD=.3,SPIN=205,SPINS=.45
const HEARTS=4,ARENA=560
const CHAPTERS=[['THE UNINDEXED LIBRARY',null],['THE TOWER OF HANOI','#c9a6ff'],['THE STACK OVERFLOW','#ffb7a0']]
const KINDS={
 beetle:{name:'TYPO',r:9,points:100,hits:1,canStomp:true},
 moth:{name:'NULL',r:10,points:150,hits:1,canStomp:true},
 ring:{name:'LOOP',r:16,points:250,hits:3,canStomp:false},
}
const FIXED=['FIXED','PATCHED','CLOSED','RESOLVED']
// These go on counting when he comes back to the game, so he meets another chapter after each one that he
// wins, and new shelves after each try.
let rounds=0,tries=0

// A chapter is a row of shelves with gaps, books that float, and bugs. It ends in the boss's hall.
function buildLevel(chapter,isShort,random){
 const ground=[],planks=[],bugs=[],coins=[],cups=[],candles=[]
 const pick=(a,b)=>a+(b-a)*random(),chance=k=>random()<k
 let x=0,y=FLOOR,last=''
 const flat=wide=>{
  const before=ground.at(-1)
  if(before&&before.y===y&&before.to===x)before.to+=wide
  else ground.push({from:x,to:x+wide,y})
  if(chance(.7))candles.push({x:x+pick(.2,.8)*wide,y,flicker:random()*9})
  x+=wide
 }
 const plank=(at,high,size)=>{const wide=[44,56,68][size];planks.push({from:at,to:at+wide,y:high,color:floor(random()*8),size});return at+wide}
 const row=(from,high,count,arch=0)=>{for(let i=0;i<count;i++)coins.push({x:from+i*15,y:high-arch*sin(PI*i/max(1,count-1)),taken:false})}
 // He decides in advance how he would like to deal with each bug.
 const bug=(kind,at,high,range)=>{
  const k=random(),style=kind==='ring'?k<.6?'shoot':'spin':kind==='moth'?k<.65?'shoot':'stomp':k<.35?'shoot':k<.8?'stomp':'spin'
  bugs.push({kind,...KINDS[kind],x:at,y:high,range,phase:random()*2*PI,pace:pick(.8,1.15)*(1+.12*chapter),style,alive:true,left:KINDS[kind].hits,hurt:0})
 }
 const parts={
  beetle(){const from=x;flat(190);bug('beetle',from+110,y-9,42);row(from+40,y-14,4)},
  pair(){const from=x;flat(270);bug('beetle',from+100,y-9,30);bug('beetle',from+190,y-9,34);row(from+110,y-54,5,12)},
  moth(){const from=x;flat(200);bug('moth',from+120,y-46,34);row(from+60,y-14,6)},
  ring(){const from=x;flat(260);bug('ring',from+150,y-17,58)},
  gap(){const wide=pick(38,60);row(x-16,y-34,6,26);x+=wide;flat(90)},
  gaps(){for(let i=0;i<2;i++){row(x-10,y-36,5,22);x+=pick(36,50);flat(74)}},
  step(){y=y===FLOOR?FLOOR-18:y<FLOOR-20?FLOOR:chance(.5)?FLOOR:FLOOR-34;const from=x;flat(130);row(from+40,y-14,4);if(chance(.5))bug('beetle',from+85,y-9,24)},
  bridge(){
   // Books across a wide gap.
   let at=x+pick(22,32),high=y-10
   for(let i=0;i<2+(chapter>0);i++){const end=plank(at,high,floor(random()*2)+(chapter?0:1));row(at+10,high-14,2);at=end+pick(20,34);high=clamp(high+pick(-24,16),y-44,y-4)}
   x=at;flat(110)
  },
  stairs(){
   // A way up to a cup, over the heads of the bugs.
   const from=x;flat(330)
   const one=plank(from+50,y-34,0),two=plank(one+18,y-66,1);plank(two+20,y-44,1)
   row(from+58,y-50,2);cups.push({x:one+46,y:y-67,taken:false})
   bug('beetle',from+200,y-9,60);if(chapter)bug('moth',two+90,y-64,20)
  },
 }
 const crowds=['beetle','pair','moth','ring','stairs'],paths=['gap','gaps','step','bridge'],finish=isShort?1900:5400
 flat(250);row(130,y-14,5)
 while(x<finish){
  // Bugs and jumps take turns.
  const names=crowds.includes(last)?paths:crowds
  let name;do name=names[floor(random()*names.length)];while(name==='ring'&&x<800)
  last=name;parts[name]()
 }
 y=FLOOR;flat(120)
 const hall=x;flat(ARENA)
 return {ground,planks,bugs,coins,cups,candles,hall,length:x}
}

// Where a bug is at a moment, so that he can look ahead.
function bugAt(bug,t,spot){
 const a=t*bug.pace+bug.phase
 // A beetle turns around at each end. A ring rolls.
 if(bug.kind==='moth'){spot.x=bug.x+bug.range*sin(a*1.1);spot.y=bug.y+15*sin(a*2.3)}
 else{const lap=(a*32/bug.range%4+4)%4;spot.x=bug.x+bug.range*(lap<2?lap-1:3-lap)*(bug.kind==='ring'?1.1:1);spot.y=bug.y;spot.way=lap<2?1:-1}
 return spot
}
// A low shot drops to the floor and slides along it. A high one is thrown at the place where he stood.
function shotAt(shot,t,spot){
 const age=t-shot.born
 if(shot.isLow){
  const down=min(1,age/.42)
  spot.x=shot.x-age*shot.speed;spot.y=lerp(shot.y,FLOOR-9,down*down)
 }else{const k=age/shot.flight;spot.x=lerp(shot.x,shot.aim,k);spot.y=lerp(shot.y,FLOOR-6,k)-4*46*k*(1-k)}
 spot.isGone=shot.isLow?spot.x<shot.end:age>shot.flight
 return spot
}

// His thumbs: a plan says where to hold the stick, and which button to press from when until when.
function thumbs(pad,plan,dt){
 pad.steer+=clamp(plan.steer-pad.steer,-10*dt,10*dt)
 const isDown=plan.button&&plan.age>=plan.from&&plan.age<plan.to,isThere=pad.button===plan.button
 if(isDown&&!isThere&&pad.press<.1)pad.button=plan.button
 pad.press=clamp(pad.press+(isDown&&pad.button===plan.button?24:-24)*dt)
 plan.age+=dt
}
const holds=(pad,letter)=>pad.button===letter&&pad.press>.5
// One tick of the tortoise. near holds the shelves and books around it.
function move(hero,pad,near,dt){
 const isA=holds(pad,'a'),isB=holds(pad,'b')
 hero.rest-=dt
 if(isB&&!hero.wasB&&hero.rest<=0){hero.spin=SPINS;hero.rest=1.1}
 if(abs(pad.steer)>.15&&hero.spin<=0)hero.way=sign(pad.steer)
 if(hero.spin>0){hero.spin-=dt;hero.vx=hero.way*SPIN}
 else{const want=abs(pad.steer)>.12?pad.steer*RUN:0,grip=(hero.isDown?760:460)*dt;hero.vx+=clamp(want-hero.vx,-grip,grip)}
 // He may still jump just after the edge.
 hero.late=hero.isDown?.07:hero.late-dt
 if(isA&&!hero.wasA&&hero.late>0){hero.vy=-LEAP;hero.hang=HOLD;hero.isDown=false;hero.late=0;hero.jumped=true}
 if(!isA)hero.hang=0
 hero.wasA=isA;hero.wasB=isB
 hero.vy=min(330,hero.vy+(hero.hang>0&&hero.vy<0?HANG:PULL)*dt);hero.hang-=dt
 let x=clamp(hero.x+hero.vx*dt,hero.left,hero.right)
 for(const g of near.ground)if(g.y<hero.y-4&&x+9>g.from&&x-9<g.to){x=hero.x<(g.from+g.to)/2?min(x,g.from-9):max(x,g.to+9);hero.vx=0}
 hero.x=x
 const y=hero.y+hero.vy*dt
 let top=Infinity
 if(hero.vy>=0)for(const g of near.all)if(x+7>g.from&&x-7<g.to&&hero.y<=g.y+4&&y>=g.y-.01)top=min(top,g.y)
 hero.isDown=top<Infinity
 if(hero.isDown){hero.landed=hero.vy>60;hero.y=top;hero.vy=0}
 else hero.y=y
}
// 0 when they do not touch, 1 when he lands on it or spins into it, and 2 when it hurts.
function meet(hero,spot,r,canStomp){
 if(abs(spot.x-hero.x)>r+9||hero.y<spot.y-r||hero.y-24>spot.y+r)return 0
 if(hero.spin>0)return 1
 return canStomp&&hero.vy>30&&hero.y<spot.y+3?1:2
}

export function createGame(){
 const pad=newPad(),low=document.createElement('canvas');low.width=W;low.height=H
 const c=low.getContext('2d')
 const art={hero:heroes(),beetle:beetles(),moth:moths(),ring:rings(),shelf:shelf(),books:books(),full:heart(true),empty:heart(false),coin:semicolon(),cup:latte(),candle:candle(),warm:glow('255,180,84',.36,46),spark:glow('140,240,255',.5,18),moon:glow('150,220,235',.13,110)}
 const sides=[
  {name:'HEAD',mark:'<<<<<<<',color:'#6ff5e0',neck:['#17857b','#2fc4b2'],art:heads({skin:'#2fc4b2',dark:'#13766f',lit:'#9ff5e4'})},
  {name:'MAIN',mark:'>>>>>>>',color:'#ff9be0',neck:['#97286f','#e0509f'],art:heads({skin:'#e0509f',dark:'#8a2464',lit:'#ffb0dc'})},
 ]
 const walls=[wall(),cases()]
 // Each chapter has its own light.
 const rooms=CHAPTERS.map(([,tint])=>tint?walls.map(image=>picture(image.width,H,p=>{p.drawImage(image,0,0);p.globalCompositeOperation='multiply';p.fillStyle=tint;p.fillRect(0,0,image.width,H);p.globalCompositeOperation='destination-in';p.drawImage(image,0,0)})):walls)
 // Words are drawn once and kept.
 const labels=new Map()
 function say(words,x,y,color='#fff',{size=1,align='left',shade='#150c26'}={}){
  const key=words+color+size+shade
  let image=labels.get(key)
  if(!image){
   if(labels.size>120)labels.clear()
   image=picture(textWidth(words,size)+size,8*size,p=>text(p,words,0,0,color,{size,shade}));labels.set(key,image)
  }
  c.drawImage(image,round(align==='center'?x-image.width/2:align==='right'?x-image.width:x),round(y))
 }

 let state,time,clock,spare,level,chapter=0,isBrief=false,random,near,nearIn
 let hero,hearts,safe,coins,fixed,points,bubble,boss,shots,bolts,bits,pops,trail
 let cam,camWas,shaking
 // What he is thinking about.
 let plan,thinkIn,castIn,blindIn,blindFor,charge

 function setUp(isShort){
  chapter=rounds%CHAPTERS.length;isBrief=isShort
  random=dice(4127+tries++*7919);for(let i=0;i<5;i++)random()
  level=buildLevel(chapter,isShort,random)
  hero={x:60,y:FLOOR,vx:0,vy:0,way:1,isDown:true,spin:0,rest:0,hang:0,late:0,wasA:false,wasB:false,jumped:false,landed:false,walk:0,safeFor:0,xWas:60,yWas:FLOOR,left:12,right:Infinity}
  hearts=HEARTS;safe={x:60,y:FLOOR};coins=0;fixed=0;points=0;bubble=0;boss=null;shots=[];bolts=[];bits=[];pops=[];trail=[]
  cam=camWas=0;shaking=0;clock=0;spare=0;near=null;nearIn=0
  plan={steer:0,age:0};thinkIn=0;castIn=.6;blindIn=9+8*random();blindFor=0;charge=0
  Object.assign(pad,newPad())
 }
 function reset(){state='title';time=0;setUp(false)}
 // A short round has a shorter shelf and a weaker boss.
 function start(isShort=false){if(state!=='title')return;setUp(isShort);state='card';time=0;pad.button='a';pad.press=1}
 const isOver=()=>(state==='won'||state==='lost')&&time>4.5
 reset()

 const burst=(x,y,colors,count,speed=90)=>{for(let i=0;i<count&&bits.length<150;i++){const a=random()*2*PI,v=speed*(.35+.65*random());bits.push({x,y,vx:v*cos(a),vy:v*sin(a)-30,left:.35+.4*random(),color:colors[floor(random()*colors.length)],size:random()<.35?2:1})}}
 const pop=(words,x,y,color)=>pops.push({words,x,y,color,left:.95})

 // The shelves, bugs and coins that he can reach within the next seconds.
 function lookAround(){
  const from=hero.x-130,to=hero.x+330,isNear=g=>g.to>from&&g.from<to,ground=level.ground.filter(isNear)
  near={ground,all:[...ground,...level.planks.filter(isNear)],bugs:level.bugs.filter(b=>b.alive&&b.x>from-60&&b.x<to+60),coins:level.coins.filter(o=>!o.taken&&o.x>from&&o.x<to),cups:level.cups.filter(o=>!o.taken&&o.x>from&&o.x<to)}
 }

 const spot={x:0,y:0,way:1,isGone:false}
 // Plays a plan to its end on a copy, and says how well it went.
 function imagine(option){
  const h={...hero},p={steer:pad.steer,press:pad.press,button:pad.button},o={...option},met=new Set()
  const jumps=o.button==='a'
  let score=0,t=clock,age=0,hurt=hero.safeFor
  while(age<2.4){
   thumbs(p,o,TICK);move(h,p,near,TICK);t+=TICK;age+=TICK;hurt-=TICK
   if(h.y>H+8){score-=1500-300*age;break}
   for(const b of near.bugs){
    if(met.has(b)||b.left<=0)continue
    bugAt(b,t,spot)
    const touch=meet(h,spot,b.r,b.canStomp)
    if(!touch)continue
    if(touch===1){met.add(b);score+=b.style==='stomp'&&h.spin<=0||b.style==='spin'&&h.spin>0?70:15;if(h.spin<=0)h.vy=-190}
    else if(hurt<=0&&blindFor<=0){met.add(b);score-=330-60*age}
   }
   for(const s of shots){
    if(met.has(s))continue
    shotAt(s,t,spot)
    if(!spot.isGone&&meet(h,spot,6,false)&&hurt<=0&&blindFor<=0){met.add(s);score-=330-60*age}
   }
   for(const o2 of near.coins)if(!met.has(o2)&&abs(o2.x-h.x)<13&&abs(o2.y+12-h.y)<18){met.add(o2);score+=9}
   if(hearts<HEARTS)for(const u of near.cups)if(!met.has(u)&&abs(u.x-h.x)<16&&abs(u.y-h.y)<20){met.add(u);score+=90}
   // A jump ends a moment after he is back on his feet.
   if(age>(jumps?option.to-option.age+.15:.55)&&h.isDown)break
  }
  // Against the boss he keeps his distance, and faces it.
  if(boss)return score-abs(h.x-boss.stand)*.55-(h.way<0?45:0)-(jumps?14:0)
  return score+(h.x-hero.x)/age-(jumps?16:0)-(o.button==='b'?22:0)
 }
 const JUMPS=[0,.1,.2,.32].flatMap(from=>[.07,.2,.36].map(long=>({steer:1,button:'a',from,to:from+long})))
 const ON_FOOT=[{steer:1},{steer:0},{steer:-.8},{steer:.5},{steer:1,button:'b',from:0,to:.1},{steer:.5,button:'a',from:0,to:.2},{steer:0,button:'a',from:0,to:.24},{steer:-.6,button:'a',from:0,to:.24},...JUMPS]
 const IN_AIR=[1,.45,0,-.7].flatMap(steer=>[{steer},{steer,button:'a',from:0,to:.12},{steer,button:'a',from:0,to:.24}])
 function decide(){
  // He finishes a press before he thinks of another.
  let best=plan,most=imagine(plan)+10
  const isPressing=plan.button&&plan.age<plan.to&&plan.age>=plan.from
  if(isPressing&&(hero.isDown||plan.button!=='a'))return
  const options=hero.isDown?ON_FOOT:holds(pad,'a')?IN_AIR:IN_AIR.filter(o=>!o.button)
  for(const option of options){
   const o={...option,age:0},score=imagine(o)
   if(score>most){most=score;best=o}
  }
  plan=best
 }

 // What he shoots at, if anything.
 function pickTarget(){
  if(boss)return boss.rise<1||boss.isDone?null:boss.heads.filter(h=>h.left>0).sort((a,b)=>b.left-a.left).at(floor(clock/3)%2-1)??null
  let found=null
  for(const b of near.bugs){
   if(b.style!=='shoot')continue
   bugAt(b,clock+.3,spot);const d=spot.x-hero.x
   if(d>30&&d<185&&(!found||d<found.x-hero.x))found={x:spot.x,y:spot.y,isBig:b.left>2}
  }
  return found
 }
 function play(dt){
  thinkIn-=dt;blindIn-=dt;blindFor-=dt;castIn-=dt
  // Now and then he misses something that comes at him.
  if(blindIn<=0){blindIn=11+9*random();blindFor=1.1}
  if(thinkIn<=0){thinkIn=.1;decide()}
  const target=pickTarget()
  let lift=0
  if(target){
   const dx=target.x-hero.x-16,dy=hero.y-20-target.y
   lift=clamp(dy/max(20,dx)*1.55,-1,1)
   if(castIn<=0&&hero.way>0&&hero.spin<=0&&abs(pad.lift-lift)<.2)castIn=(boss?.52:.4)+.3*random()
  }
  pad.lift+=clamp(lift-pad.lift,-9*dt,9*dt)
  // Each pull of the right trigger is a spell.
  const isPulling=castIn>.28&&target
  const before=pad.gas
  pad.gas=clamp(pad.gas+(isPulling?16:-12)*dt)
  if(before<.6&&pad.gas>=.6)cast(false)
  // In a quiet moment he charges a larger one with X.
  if(boss?.rise===1&&!boss.isDone&&!plan.button&&hero.isDown&&!shots.length&&boss.wait>.95&&charge===0)plan={steer:0,button:'x',from:0,to:.72,age:0}
  thumbs(pad,plan,dt)
  if(holds(pad,'x'))charge+=dt
  else{if(charge>.45)cast(true);charge=0}
 }
 function cast(isBig){
  const a=.62*pad.lift,v=isBig?250:300
  bolts.push({x:hero.x+hero.way*20,y:hero.y-20,vx:hero.way*v*cos(a),vy:-v*sin(a),isBig,left:1.3,spin:0})
  burst(hero.x+hero.way*22,hero.y-20,['#d8fbff','#7fe9ff'],isBig?10:3,50)
  if(isBig)pad.jolt=max(pad.jolt,.35)
 }

 function fix(bug,x,y){
  bug.alive=false;fixed++;points+=bug.points
  burst(x,y,['#b6ff8a','#fff3b8','#7fe9ff'],14);pop(FIXED[fixed%FIXED.length],x,y-14,'#c8ff9a')
  nearIn=0
 }
 function hurt(x){
  hearts--;hero.safeFor=1.6;shaking=.35;pad.jolt=1
  burst(hero.x,hero.y-16,['#ff4668','#ffd0d8'],10);pop('OUCH',hero.x,hero.y-46,'#ff9aa8')
  hero.vx=hero.x<x?-120:120;hero.vy=-120;hero.isDown=false
  if(hearts<=0)end('lost')
 }
 function end(how){state=how;time=0;plan={steer:0,age:0};shots=[];if(how==='won')points+=1000*(chapter+1)+250*hearts}

 function runBoss(dt){
  if(!boss){
   if(hero.x<level.hall+90)return
   const left=isBrief?7:13
   boss={time:0,rise:0,wait:1.2,turn:0,stand:level.hall+135,isDone:false,heads:sides.map((side,i)=>({side,i,left,full:left,x:0,y:0,open:0,hurt:0,droop:0}))}
   hero.left=level.hall+14;hero.right=level.hall+290;plan={steer:0,age:0};pop('MERGE CONFLICT',level.hall+256,60,'#ffd35c')
  }
  boss.time+=dt;boss.rise=min(1,boss.rise+dt/1.5)
  if(boss.rise<1)pad.jolt=max(pad.jolt,.22)
  const t=boss.time,sunk=(1-smooth(boss.rise,0,1))*170
  for(const h of boss.heads){
   h.open=max(0,h.open-dt);h.hurt=max(0,h.hurt-dt)
   h.droop+=((h.left<=0&&!boss.isDone?1:0)-h.droop)*min(1,dt*4)
   const k=boss.isDone?smooth(time,.2,1.2):0
   h.x=lerp(level.hall+(h.i?424:366)+9*sin(t*(1.1-.2*h.i)+2*h.i),level.hall+(h.i?444:384),k);h.y=lerp((h.i?56:110)+8*sin(t*1.6+h.i)+h.droop*(h.i?66:26),84+5*sin(t*3+h.i*PI),k)+sunk
  }
  const awake=boss.heads.filter(h=>h.left>0)
  if(boss.isDone||boss.rise<1||!awake.length)return
  boss.wait-=dt
  // The mouth opens before each shot.
  const next=awake[boss.turn%awake.length]
  if(boss.wait<.45&&next.open<=0&&boss.wait>0)next.open=.8
  if(boss.wait<=0){
   boss.wait=(awake.length>1?1.55:1.3)-.1*chapter+.35*random();boss.turn++
   const from={x:next.x-26,y:next.y+10,born:clock,side:next.side}
   shots.push(next.i===0||random()<.3?{...from,isLow:true,speed:165+12*chapter,end:level.hall-20}:{...from,isLow:false,aim:hero.x+pad.steer*30,flight:1.25})
  }
  shots=shots.filter(s=>!shotAt(s,clock,spot).isGone||(!s.isLow&&burst(spot.x,spot.y,[s.side.color,'#fff'],8),false))
 }

 function tick(dt){
  clock+=dt;hero.xWas=hero.x;hero.yWas=hero.y;camWas=cam
  nearIn-=dt;if(nearIn<=0||!near){nearIn=.25;lookAround()}
  const isLive=state==='play'
  if(bubble>0){
   // The shell carries him back to the last shelf.
   bubble-=dt;const k=min(1,dt*4.5);hero.x+=(safe.x-hero.x)*k;hero.y+=(safe.y-34*smooth(bubble,0,.5)-hero.y)*k;hero.vx=hero.vy=0;hero.isDown=false
   pad.steer*=1-min(1,dt*8);pad.press=0;pad.gas=0
   if(bubble<=0){hero.safeFor=1.2;plan={steer:0,age:0};thinkIn=0;nearIn=0}
  }else{
   if(isLive)play(dt)
   else{
    // The round is over. He lets go, and the tortoise hops when it has won.
    const isHop=state==='won'&&time<4&&time%1<.16
    thumbs(pad,{steer:0,button:isHop?'a':null,from:0,to:1,age:0},dt);pad.gas*=1-min(1,dt*10);pad.lift*=1-min(1,dt*8);charge=0
   }
   hero.jumped=hero.landed=false
   move(hero,pad,near,dt)
   if(hero.jumped)burst(hero.x-4,hero.y,['#e9d6b0','#b99a70'],4,40)
   if(hero.landed)burst(hero.x,hero.y,['#e9d6b0','#b99a70'],3,40)
   hero.walk+=abs(hero.vx)*dt/46;hero.safeFor-=dt
   if(hero.isDown&&near.ground.some(g=>g.y===hero.y&&hero.x>g.from+16&&hero.x<g.to-16))safe={x:hero.x,y:hero.y}
   if(hero.y>H+30&&bubble<=0){
    if(isLive){hearts--;shaking=.3;pad.jolt=1;if(hearts<=0)end('lost')}
    bubble=1.3;hero.y=H+30;hero.spin=0;pop('SHELL RECOVERED',safe.x,safe.y-58,'#9ff5ff')
   }
  }
  if(isLive&&bubble<=0){
   for(const b of near.bugs){
    if(!b.alive)continue
    b.hurt=max(0,b.hurt-dt);bugAt(b,clock,spot)
    const touch=meet(hero,spot,b.r,b.canStomp)
    if(touch===1){if(hero.spin<=0){hero.vy=-190;hero.hang=0}fix(b,spot.x,spot.y);pad.jolt=max(pad.jolt,.3)}
    else if(touch===2&&hero.safeFor<=0){hurt(spot.x);break}
   }
   for(const o of near.coins)if(!o.taken&&abs(o.x-hero.x)<13&&abs(o.y+12-hero.y)<18){o.taken=true;coins++;points+=10;burst(o.x,o.y,['#ffc93c','#fff3b8'],3,45)}
   for(const u of near.cups)if(!u.taken&&abs(u.x-hero.x)<16&&abs(u.y-hero.y)<20){u.taken=true;if(hearts<HEARTS)hearts++;points+=50;pop('+1 LATTE',u.x,u.y-22,'#b9f28f');burst(u.x,u.y-8,['#b9f28f','#fff'],8,60)}
   for(const s of shots)if(hero.safeFor<=0&&meet(hero,shotAt(s,clock,spot),6,false)===2){hurt(spot.x);s.born=-99;break}
  }
  for(const bolt of bolts){
   bolt.x+=bolt.vx*dt;bolt.y+=bolt.vy*dt;bolt.left-=dt;bolt.spin+=dt
   const reach=bolt.isBig?13:6,power=bolt.isBig?3:1
   for(const b of near.bugs)if(b.alive&&bolt.left>0){
    bugAt(b,clock,spot)
    if(hypot(spot.x-bolt.x,spot.y-bolt.y)<b.r+reach){bolt.left=0;b.left-=power;b.hurt=.18;burst(bolt.x,bolt.y,['#d8fbff','#7fe9ff'],6);if(b.left<=0)fix(b,spot.x,spot.y)}
   }
   if(boss&&!boss.isDone&&boss.rise===1)for(const h of boss.heads)if(h.left>0&&bolt.left>0&&abs(h.x-bolt.x)<26+reach&&abs(h.y-bolt.y)<15+reach){
    bolt.left=0;h.left=max(0,h.left-power);h.hurt=.2;points+=25*power;burst(bolt.x,bolt.y,['#d8fbff',h.side.color],bolt.isBig?16:7)
    if(!h.left){pop('-'+h.side.name,h.x,h.y-30,h.side.color);shaking=.3;pad.jolt=max(pad.jolt,.5)}
    if(boss.heads.every(o=>!o.left)&&isLive){boss.isDone=true;fixed++;end('won');for(let i=0;i<4;i++)burst(h.x-20-i*50,70+i%2*24,['#b98cff','#6ff5e0','#ff9be0','#ffd35c'],16,110)}
   }
  }
  bolts=bolts.filter(b=>b.left>0&&b.x<cam+W+20)
  for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=220*dt;b.left-=dt}
  bits=bits.filter(b=>b.left>0)
  for(const p of pops){p.y-=22*dt;p.left-=dt}
  pops=pops.filter(p=>p.left>0)
  if(isLive||boss)runBoss(dt)
  if(hero.spin>0)trail.push({x:hero.x,y:hero.y,left:.16})
  for(const t of trail)t.left-=dt
  trail=trail.filter(t=>t.left>0)
  // The camera looks a little ahead, and stops in the hall.
  const want=clamp(hero.x-168+.24*hero.vx,0,level.length-ARENA+(ARENA-W)/2)
  cam+=(want-cam)*min(1,dt*4.5);shaking=max(0,shaking-dt)

  // His body: he leans in when something is close, and lifts the controller a little with each jump.
  const danger=boss&&!boss.isDone?.75:near.bugs.some(b=>b.alive&&abs(b.x-hero.x)<90)?.5:.1
  const mood=state==='won'?-.35:state==='lost'?-.9:danger
  pad.thrill+=(mood-pad.thrill)*min(1,dt*3);pad.jolt=max(0,pad.jolt-dt*2.6)
  const joy=state==='won'?smooth(time,.1,.6)*(1-smooth(time,2.2,3.4)):hero.vy<-60&&isLive?.09:0
  pad.cheer+=(joy-pad.cheer)*min(1,dt*7)
 }

 function step(dt){
  time+=dt
  if(state==='title'){clock+=dt;pad.press=0;return}
  if(state==='card'){
   pad.press=max(0,1-time*4)
   if(time>2){state='play';time=0}
   return
  }
  if((state==='won'||state==='lost')&&time>8){if(state==='won')rounds++;const {steer,press}=pad;setUp(false);Object.assign(pad,{steer,press});state='card';time=0;return}
  spare+=dt
  while(spare>=TICK){spare-=TICK;tick(TICK)}
 }

 // Draws a picture that repeats, moved to the left.
 function tile(image,shift,y=0){
  const wide=image.width
  for(let x=-(((shift%wide)+wide)%wide);x<W;x+=wide)c.drawImage(image,round(x),y)
 }
 function drawRoom(x){
  const [back,front]=rooms[chapter]
  tile(back,x*.22)
  // Moonlight falls through the middle window.
  const moon=((312-x*.22)%600+600)%600;for(const at of [moon,moon-600])c.drawImage(art.moon,round(at-110),-44)
  tile(front,x*.5)
 }
 function drawShelf(from,to,y,x){
  const a=max(from,floor(x)-2),b=min(to,floor(x)+W+2)
  if(b<=a)return
  for(let at=a;at<b;){const inside=((at%1024)+1024)%1024,wide=min(b-at,1024-inside);c.drawImage(art.shelf,inside,0,wide,48,round(at-x),y,wide,48);at+=wide}
  if(y+48<H)rect(c,'#170d1f',a-x,y+48,b-a,H-y-48)
  for(const edge of [from,to-4])if(edge>x-6&&edge<x+W){rect(c,'#4a2a1e',edge-x,y,4,H-y);rect(c,'#c98a4e',edge-x,y,4,2)}
 }
 function drawCandle(o,x){
  const at=round(o.x-x);if(at<-50||at>W+50)return
  // The flame moves, but its light stays steady.
  const sway=sin(clock*5+o.flicker)
  c.drawImage(art.candle,at-5,o.y-22);c.drawImage(art.warm,at-46,o.y-72)
  oval(c,'#ff9a3c',at+.4*sway,o.y-20,2,3);rect(c,'#fff3b8',at+round(.6*sway),o.y-20,1,2)
 }
 const flip=(image,x,y,isBack)=>{if(!isBack)c.drawImage(image,round(x),round(y));else{c.save();c.translate(round(x)+image.width,round(y));c.scale(-1,1);c.drawImage(image,0,0);c.restore()}}
 function drawHero(x,y){
  const {hero:set}=art,isHurt=state==='lost'||hero.safeFor>1.15
  const image=hero.spin>0?set.spin[floor(clock*16)%4]:isHurt?set.hurt:!hero.isDown?hero.vy<0?set.jump:set.fall:abs(hero.vx)<8?set.sit:set.run[floor(hero.walk*8)%8]
  // The sprite is not centered: its middle is 20 from the left.
  const left=x-(hero.way>0?20:HERO[0]-20)
  c.globalAlpha=hero.safeFor>0&&state==='play'?.62:1;flip(image,left,y-38,hero.way<0);c.globalAlpha=1
 }
 function drawBolt(b,x){
  const at=round(b.x-x),y=round(b.y),r=b.isBig?8:4
  c.drawImage(art.spark,at-18,y-18)
  const turned=floor(b.spin*14)%2
  if(turned){line(c,'#7fe9ff',at-r+1,y-r+1,at+r-1,y+r-1);line(c,'#7fe9ff',at-r+1,y+r-1,at+r-1,y-r+1)}
  rect(c,'#d8fbff',at-r,y,2*r+1,1);rect(c,'#d8fbff',at,y-r,1,2*r+1);oval(c,'#fff',at,y,r/2,r/2)
 }
 function drawBoss(x){
  if(!boss)return
  const root=level.hall+500-x,isKind=boss.isDone&&time>.9
  for(const h of [...boss.heads].reverse()){
   const [dark,light]=isKind?['#5a3aa8','#b98cff']:h.side.neck,hx=h.x-x+16,hy=h.y+8,foot=root-20*h.i
   const bend=k=>[lerp(lerp(hx,hx+52,k),lerp(hx+52,foot,k),k),lerp(lerp(hy,hy-6+30*h.i,k),lerp(hy+26,H+24,k),k)]
   for(const [color,extra] of [['#241533',2],[dark,0]])for(let i=0;i<=16;i++){const [px,py]=bend(i/16);oval(c,color,px,py,8+i*.8+extra,8+i*.5+extra)}
   for(let i=0;i<=16;i+=2){const [px,py]=bend(i/16);oval(c,light,px-3,py,4+i*.4,2)}
   const mood=isKind?'kind':h.left<=0?'dizzy':h.open>0?'open':'calm',shake=h.hurt>0?round(2*sin(h.hurt*60)):0
   c.drawImage(h.side.art[mood],round(h.x-x-31+shake),round(h.y-25))
   if(!boss.isDone&&boss.rise===1)say(h.side.mark+' '+h.side.name,h.x-x+4,h.y-36,h.side.color,{align:'center'})
  }
 }
 function drawShot(s,x){
  shotAt(s,clock,spot)
  const at=round(spot.x-x),y=round(spot.y)
  oval(c,'#241533',at,y,8,7);oval(c,s.side.neck[1],at,y,7,6)
  say(s.side.mark.slice(0,2),at-5,y-3,'#fff',{shade:s.side.neck[0]})
 }
 function drawStatus(){
  for(let i=0;i<HEARTS;i++)c.drawImage(i<hearts?art.full:art.empty,8+i*13,7)
  c.drawImage(art.coin,68,5);say('X'+String(coins).padStart(2,'0'),79,9,'#ffe79a')
  say('BUGS FIXED '+fixed,112,9,'#c8ff9a')
  say(String(points).padStart(6,'0'),W-8,9,'#fff',{align:'right'})
  if(!boss){
   // How far he is through the library.
   rect(c,'#150c26',W-152,10,92,5);rect(c,'#3b2f63',W-151,11,90,3);rect(c,'#ffd35c',W-151,11,90*clamp(hero.x/level.hall),3)
  }else if(!boss.isDone){
   const y=H-13,[a,b]=boss.heads,wide=120
   rect(c,'#150c26',256-wide-26,y-3,2*wide+52,13)
   rect(c,'#2a2148',256-wide-22,y,wide,7);rect(c,'#2a2148',278,y,wide,7)
   const left=wide*a.left/a.full,right=wide*b.left/b.full
   rect(c,'#2fc4b2',234-left,y,left,7);rect(c,'#9ff5e4',234-left,y,left,2);rect(c,'#e0509f',278,y,right,7);rect(c,'#ffb0dc',278,y,right,2)
   say('=====',256,y,'#ffd35c',{align:'center'})
  }
 }
 const GOLD=['#fff6d0','#ffe79a','#ffd35c','#ffc548','#ffa93c','#f58a34','#e0702e']
 // The result opens above the tortoise, at the left of the boss.
 function drawPanel(title,color,lines){
  const k=smooth(time,.5,.95),half=round(42*k)
  if(!half)return
  rect(c,'rgba(18,10,38,.88)',4,66-half,336,2*half);rect(c,'#ffd35c',4,66-half,336,1);rect(c,'#ffd35c',4,65+half,336,1)
  if(k<1)return
  say(title,173,34,color,{size:3,align:'center'})
  lines.forEach(([words,tone],i)=>{if(time>1.1+i*.35)say(words,172,64+i*13,tone,{align:'center'})})
 }

 function drawTitle(){
  const x=time*34
  drawRoom(x);drawShelf(-9999,x+9999,FLOOR,x)
  for(let i=0;i<4;i++)drawCandle({x:floor(x/190+i)*190+40,y:FLOOR,flicker:i},x)
  // A bug on the run.
  c.drawImage(art.beetle[floor(time*12)%4],322+round(9*sin(time*1.3)),FLOOR-22)
  c.drawImage(art.hero.run[floor(time*11)%8],186,FLOOR-38)
  for(let i=0;i<3;i++)c.drawImage(art.coin,250+i*20,FLOOR-30+round(2*sin(time*3+i)))
  c.drawImage(art.moth[floor(time*8)%4],62+round(24*sin(time*.7)),74+round(10*sin(time*1.6)))
  say('SHELLCASTER',256,30,GOLD,{size:5,align:'center',shade:'#4c1fa8'})
  say('ONE TORTOISE. ONE HAT. TOO MANY BUGS.',256,78,'#e2ccff',{align:'center'})
  if(time%1.2<.8)say('PRESS A',256,98,'#fff',{align:'center'})
 }
 function drawCard(){
  rect(c,'#120c28',0,0,W,H)
  say('CHAPTER '+(chapter+1),256,52,'#b9a4ff',{align:'center'});say(CHAPTERS[chapter][0],256,68,GOLD,{size:2,align:'center',shade:'#4c1fa8'})
  c.drawImage(art.hero.run[floor(time*11)%8],round(lerp(196,268,time/2)),108);rect(c,'#c98a4e',176,146,160,2);rect(c,'#7a4a2c',176,148,160,2)
 }
 function drawGame(){
  const k=spare/TICK,shake=shaking?2*sin(clock*50)*shaking:0,view=lerp(camWas,cam,k),x=round(view+shake)
  drawRoom(x)
  for(const o of level.candles)drawCandle(o,x)
  for(const g of level.ground)drawShelf(g.from,g.to,g.y,x)
  for(const p of level.planks)if(p.to>x&&p.from<x+W)c.drawImage(art.books[p.color][p.size],round(p.from-x),p.y)
  for(const o of level.coins)if(!o.taken&&o.x>x-9&&o.x<x+W+9)c.drawImage(art.coin,round(o.x-x-4),round(o.y-6+1.4*sin(clock*3+o.x*.05)))
  for(const u of level.cups)if(!u.taken&&u.x>x-20&&u.x<x+W+20)c.drawImage(art.cup,round(u.x-x-9),u.y-15)
  for(const b of level.bugs){
   if(!b.alive||b.x<x-90||b.x>x+W+90)continue
   bugAt(b,clock,spot);const frames=art[b.kind],image=frames[floor(clock*(b.kind==='ring'?9:11))%frames.length],dx=b.hurt>0?round(2*sin(b.hurt*70)):0
   flip(image,spot.x-x-image.width/2+dx,b.kind==='beetle'?b.y+9-image.height+1:spot.y-image.height/2,b.kind!=='moth'&&spot.way<0)
   if(hero.x>spot.x-150&&hero.x<spot.x+40)say(b.name,spot.x-x,spot.y-b.r-16,'#ffc2cc',{align:'center'})
  }
  drawBoss(x)
  for(const s of shots)drawShot(s,x)
  // The tortoise keeps its place in the picture while the shelves move by, without a jitter of one pixel.
  const hx=round(lerp(hero.xWas,hero.x,k)-view),hy=round(lerp(hero.yWas,hero.y,k))
  for(const t of trail){c.globalAlpha=t.left*2.4;c.drawImage(art.hero.spin[0],round(t.x-x-20),round(t.y-38))}
  c.globalAlpha=1;drawHero(hx,hy)
  if(bubble>0){oval(c,'rgba(140,235,255,.25)',hx+3,hy-18,27,25);for(let i=0;i<24;i++)rect(c,'#c9f7ff',hx+3+27*cos(i*PI/12),hy-18+25*sin(i*PI/12),2,2)}
  if(charge>.08){const r=min(9,2+charge*11);c.drawImage(art.spark,hx+4,hy-38);for(let i=0;i<5;i++)rect(c,'#d8fbff',hx+22+r*cos(clock*9+i*1.257),hy-20+r*sin(clock*9+i*1.257),2,2)}
  for(const b of bolts)drawBolt(b,x)
  for(const b of bits)rect(c,b.color,b.x-x,b.y,b.size,b.size)
  for(const p of pops)say(p.words,p.x-x,p.y,p.color,{align:'center'})
  drawStatus()
  if(state==='won')drawPanel('CONFLICT RESOLVED','#c8ff9a',[['BOTH CHANGES ACCEPTED','#e2ccff'],['BUGS FIXED '+fixed+'   SEMICOLONS '+coins,'#ffe79a'],['SCORE '+String(points).padStart(6,'0'),'#fff']])
  if(state==='lost')drawPanel('SEGMENTATION FAULT','#ff9aa8',[['SHELL EXITED WITH CODE 1','#e2ccff'],['BUGS LEFT IN THE LIBRARY '+level.bugs.filter(b=>b.alive).length,'#ffe79a']])
 }
 function draw(screen){
  if(state==='title')drawTitle();else if(state==='card')drawCard();else drawGame()
  screen.save();screen.imageSmoothingEnabled=false;screen.drawImage(low,0,0,2*W,2*H);screen.restore()
 }
 return {pad,reset,start,isOver,step,draw}
}
