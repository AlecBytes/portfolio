import {newPad} from './index.js'
// Neon Coast, a fictional arcade racer in the style of the eighties. The road is a list of flat strips that
// are projected one by one, as those machines did. Alec drives it: driver() looks at the road and the
// other cars and moves the controller, and the car follows only the controller. Distances are in meters,
// and across the road x runs from -1 to 1, from edge to edge.
const W=1024,H=384,HORIZON=172
const STRIP=5,DRAWN=112,HALF=7.5,EYE=3.15,BEHIND=7.6,FOCUS=470
const TOP=76,GEARS=[0,13,25,38,51,63],LAPS=2,RIVALS=7,GRIP=1.7,PUSH=7.4
const {sin,cos,abs,min,max,floor,round,PI,exp,sign}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
// The same sequence for the same seed, from 0 to 1.
const dice=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647}

// The course: strips in each part, how sharply it bends to the right, and how far it climbs in meters.
// Bends and climbs add up to about nothing, so the sun stays in view and the lap joins up.
const COURSE=[[34,0,0],[46,.08,5],[14,0,0],[54,-.13,-6],[20,0,9],[44,.16,0],[32,-.09,-9],[34,0,3],[52,-.12,8],[16,0,-7],[42,.18,0],[14,0,5],[46,-.15,-9],[24,.03,2],[52,.1,4],[32,0,-5]]
const track=[]
{
 let height=0
 for(const [count,bend,climb] of COURSE){
  for(let i=0;i<count;i++){
   const k=i/count
   // Bends ease in and out. Every part climbs in one smooth wave.
   track.push({bend:bend*smooth(k,0,.3)*(1-smooth(k,.7,1)),y:height+climb*smooth(k,0,1)})
  }
  height+=climb
 }
}
const COUNT=track.length,LAP=COUNT*STRIP
// Nothing beside the road repeats within 40 meters. At full speed it would flicker.
const wrap=i=>((i%COUNT)+COUNT)%COUNT
{
 const random=dice(77)
 track.forEach((strip,i)=>{
  const ahead=track[wrap(i+6)].bend,things=strip.things=[]
  // Chevrons stand on the outside of a sharp bend.
  if(abs(ahead)>.09&&i%8===2)things.push({kind:ahead>0?'right':'left',x:-sign(ahead)*1.32})
  if(i%8===0)things.push({kind:'palm'+floor(random()*3),x:-1.45-random()*.5,size:.85+random()*.4})
  if(i%8===5)things.push({kind:'palm'+floor(random()*3),x:1.5+random()*1.6,size:.8+random()*.5})
  if(i%4===1&&random()<.4)things.push({kind:'palm'+floor(random()*3),x:2.6+random()*4,size:.8+random()*.5})
  if(i%62===30)things.push({kind:i%124===30?'board':'motel',x:1.95})
  if(i===4)things.push({kind:'gate',x:0})
 })
}

// Colors fade into the haze above the horizon, in a few steps worked out ahead of time.
const HAZE=[255,112,150],FADES=24
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const fade=hex=>Array.from({length:FADES},(_,i)=>{const c=rgb(hex);return 'rgb('+c.map((v,j)=>round(lerp(v,HAZE[j],i/(FADES-1)*.86)))+')'})
const paints=Object.fromEntries(Object.entries({
 sea:['#1d2f7c','#213587'],sand:['#7a3f7e','#84467f'],land:['#2b1450','#321858'],curb:['#ff5fae','#7a3fb0'],road:['#2c2746','#302b4c'],
 line:['#ffe9b0'],grid:['#d13fd0'],foam:['#8fd8ff'],edge:['#6ff2ff'],
}).map(([name,colors])=>[name,colors.map(fade)]))

// Pictures are drawn once at the size they reach close up.
function picture(w,h,draw,scale=1){
 const canvas=document.createElement('canvas');canvas.width=w*scale;canvas.height=h*scale
 const c=canvas.getContext('2d');c.scale(scale,scale);draw(c,w,h)
 return canvas
}
const shape=(c,color,points)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fill()}
const block=(c,color,x,y,w,h,r=0)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
const shades=(c,x0,y0,x1,y1,...stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([at,color])=>g.addColorStop(at,color));return g}
const FONT='"Trebuchet MS", "Arial Black", sans-serif'

function drawSky(c,w,h){
 c.fillStyle=shades(c,0,0,0,h,[0,'#170a3d'],[.3,'#47146d'],[.58,'#a5227f'],[.8,'#ff4f7e'],[1,'#ffab6b'])
 c.fillRect(0,0,w,h)
 const random=dice(9)
 for(let i=0;i<90;i++){
  const y=random()**1.6*h*.62
  c.globalAlpha=(1-y/h)*(.25+.7*random());c.fillStyle=random()<.25?'#9ff3ff':'#fff';c.fillRect(random()*w,y,random()<.15?2:1.2,1.2)
 }
 c.globalAlpha=1
}
const SUN=88
function drawSun(c,w){
 const m=w/2,glow=c.createRadialGradient(m,m,SUN*.8,m,m,m)
 glow.addColorStop(0,'rgba(255,120,120,.62)');glow.addColorStop(.4,'rgba(255,80,150,.24)');glow.addColorStop(1,'rgba(255,60,160,0)')
 c.fillStyle=glow;c.fillRect(0,0,w,w)
 // Bands cut the disk, thicker toward the bottom.
 c.save();c.beginPath()
 let y=m-SUN,gap=0
 for(const end of [-.16,.03,.2,.36,.51,.65,.79,1.02]){const to=m+SUN*end;c.rect(0,y,w,to-y-gap);y=to;gap+=1.7}
 c.clip()
 c.fillStyle=shades(c,0,m-SUN,0,m+SUN,[0,'#fff3a0'],[.4,'#ffc35c'],[.7,'#ff6d72'],[1,'#ff2e97'])
 c.beginPath();c.arc(m,m,SUN,0,2*PI);c.fill();c.restore()
}
// A ridge that joins up at both ends. Lit edges face the sun.
function drawRidge(c,w,h,{seed,peaks,low,high,from,to,light}){
 const random=dice(seed),points=[]
 for(let i=0;i<peaks;i++)points.push([(i+.2+.6*random())*w/peaks,h-lerp(low,high,random())],[(i+1)*w/peaks,h-low*(.35+.5*random())])
 points.at(-1)[0]=w
 const start=[0,points.at(-1)[1]],line=[start,...points]
 c.fillStyle=shades(c,0,h-high,0,h,[0,from],[1,to])
 c.beginPath();c.moveTo(0,h);for(const p of line)c.lineTo(...p);c.lineTo(w,h);c.fill()
 for(let i=1;i<line.length;i+=2){
  const [px,py]=line[i],[qx,qy]=line[i+1]
  c.globalAlpha=.5;shape(c,light,[px,py,qx,qy,px+(qx-px)*.55,h,px-(qx-px)*.1,lerp(py,h,.55)])
  c.globalAlpha=.9;c.strokeStyle='#ff9ad0';c.lineWidth=1.3;c.beginPath();c.moveTo(...line[i-1]);c.lineTo(px,py);c.lineTo(qx,qy);c.stroke()
 }
 c.globalAlpha=1
}
function drawPalm(seed){return (c,w,h)=>{
 const random=dice(seed),bow=(random()-.5)*70,topX=w/2+bow,topY=78
 c.lineCap='round'
 for(const [color,width,shift] of [['#1b0b33',13,0],['#ff7bb0',2.6,4.5]]){
  c.strokeStyle=color
  for(let i=0;i<14;i++){
   const at=k=>[w/2+bow*k*k+shift,lerp(h,topY,k)]
   c.lineWidth=width*(1-.4*i/14);c.beginPath();c.moveTo(...at(i/14));c.lineTo(...at((i+1)/14));c.stroke()
  }
 }
 const count=11
 for(let i=0;i<count;i++){
  const a=-PI*1.12+i/(count-1)*PI*1.24+(random()-.5)*.16,length=74+random()*22,dx=cos(a),dy=sin(a)
  const tip=[topX+dx*length,topY+dy*length*.62+30+16*abs(dx)],bend=[topX+dx*length*.55,topY+dy*length*.75-10]
  c.fillStyle=i%3===1?'#4a1a72':'#2a0f4d'
  c.beginPath();c.moveTo(topX,topY-4);c.quadraticCurveTo(...bend,...tip);c.quadraticCurveTo(bend[0]-dx*6,bend[1]+22,topX,topY+6);c.fill()
  c.strokeStyle='#ff78b6';c.lineWidth=1.6;c.beginPath();c.moveTo(topX,topY-4);c.quadraticCurveTo(...bend,...tip);c.stroke()
 }
 for(const [x,y] of [[-6,4],[5,6],[0,10]]){c.fillStyle='#ff9b62';c.beginPath();c.arc(topX+x,topY+y,5,0,7);c.fill()}
}}
const drawChevron=way=>(c,w,h)=>{
 block(c,'#1b0b33',w*.18,h*.5,6,h*.5);block(c,'#1b0b33',w*.76,h*.5,6,h*.5)
 block(c,'#6ff2ff',0,0,w,h*.62,8);block(c,'#190c36',4,4,w-8,h*.62-8,6)
 c.strokeStyle='#ffe66b';c.lineWidth=9;c.lineJoin='miter'
 for(const x of [-26,0,26]){c.beginPath();c.moveTo(w/2+x-way*9,16);c.lineTo(w/2+x+way*9,h*.31);c.lineTo(w/2+x-way*9,h*.62-16);c.stroke()}
}
const drawSign=(lines,color,glow)=>(c,w,h)=>{
 for(const x of [.16,.8])block(c,'#150827',w*x,h*.5,9,h*.5)
 block(c,color,0,0,w,h*.64,12);block(c,'#170a33',5,5,w-10,h*.64-10,9)
 c.textAlign='center';c.textBaseline='middle';c.shadowColor=glow;c.shadowBlur=14
 lines.forEach(([text,size,ink],i)=>{c.fillStyle=ink;c.font='italic 900 '+size+'px '+FONT;c.fillText(text,w/2,h*.64*(i+1)/(lines.length+1)+2,w-30)})
}
function drawGate(c,w,h){
 for(const x of [0,w-22]){block(c,'#1d0f3d',x,0,22,h);block(c,'#6ff2ff',x+9,0,4,h)}
 block(c,'#1d0f3d',0,0,w,74,8);block(c,'#ff4fa8',6,6,w-12,62,6);block(c,'#1a0b38',11,11,w-22,52,4)
 for(let i=0;i<2;i++)for(const [from,way] of [[16,1],[w-24,-1]])for(let j=0;j<12;j++)if((i+j)%2)block(c,'#fff',from+way*j*8,17+i*20,8,20)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe66b';c.font='italic 900 38px '+FONT;c.fillText('NEON COAST',w/2,39)
}

// The back of a low, wide sports car. turn runs from -1 to 1 and shows some of a side.
const CAR=[300,150]
function drawCar(c,{body,shade,lamp,turn,plate,braking}){
 const s=turn*15,m=150
 // Tires, with a gap of dark floor between them.
 block(c,'#0b0616',32,96,236,34,6)
 for(const x of [26,218]){block(c,'#0a0713',x,84,56,58,11);block(c,'#241d38',x+6+s*.2,90,44,8,4)}
 // The side that shows while it turns.
 if(turn)shape(c,shade,turn>0?[30,62,12-s*.4,74,12-s*.4,108,30,118]:[270,62,288-s*.4,74,288-s*.4,108,270,118])
 // Cabin and rear window, over the engine.
 shape(c,shade,[72+s*.5,58,98+s*1.3,18,202+s*1.3,18,228+s*.5,58])
 shape(c,'#160d2e',[88+s*.6,56,107+s*1.2,23,193+s*1.2,23,212+s*.6,56])
 shape(c,'#ff86b4',[107+s*1.2,23,150+s*1.2,23,118+s*.8,46,94+s*.7,46])
 c.fillStyle='rgba(12,6,28,.75)';for(let i=0;i<4;i++)c.fillRect(94+s*.8-i*2,32+i*7,112+i*4,3)
 // Body: haunches, deck and bumper.
 c.fillStyle=shades(c,0,50,0,120,[0,body],[.45,body],[1,shade])
 c.beginPath();c.moveTo(20,72);c.quadraticCurveTo(26,54,74,53);c.lineTo(226,53);c.quadraticCurveTo(274,54,280,72);c.lineTo(284,104);c.quadraticCurveTo(284,116,270,118);c.lineTo(30,118);c.quadraticCurveTo(16,116,16,104);c.fill()
 c.globalAlpha=.55;c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(30,64);c.quadraticCurveTo(44,56,76,55);c.lineTo(224,55);c.quadraticCurveTo(256,56,270,64);c.stroke();c.globalAlpha=1
 // One lamp across the whole width.
 block(c,'#13091f',28,71,244,21,8)
 c.shadowColor=lamp;c.shadowBlur=braking?22:9
 block(c,braking?'#fff0e6':lamp,34,76,232,braking?10:7,4);c.shadowBlur=0
 for(const x of [40,214])block(c,braking?'#ff5a4a':'#ff2d55',x,75,46,12,5)
 block(c,'#f8f0ff',m-24,95,48,15,3);c.fillStyle='#2a1450';c.font='900 12px '+FONT;c.textAlign='center';c.textBaseline='middle';c.fillText(plate,m,103,42)
 // Diffuser and pipes.
 shape(c,'#0d0719',[70,112,230,112,214,130,86,130]);for(let i=0;i<5;i++)block(c,'#3a2d58',98+i*25,115,4,13)
 for(const x of [76,204]){c.fillStyle='#b9aed6';c.beginPath();c.ellipse(x+10,120,11,7,0,0,7);c.fill();c.fillStyle='#1a1030';c.beginPath();c.ellipse(x+10,120,7,4.4,0,0,7);c.fill()}
 // Wing.
 for(const x of [84,210])shape(c,'#120a24',[x,56,x+8,56,x+6+s*.4,36,x+s*.4,36])
 c.fillStyle=shades(c,0,28,0,40,[0,body],[1,shade]);c.beginPath();c.roundRect(44+s*.5,29,212,10,4);c.fill()
 for(const x of [40,250])block(c,shade,x+s*.5,24,9,20,3)
}
// How far a car turns in each of its pictures. It holds a picture until it is well into the next, so it
// never flips back and forth between two.
const TURNS=[-1,-.5,0,.5,1]
const turnOf=(now,turn)=>abs(turn*2+2-now)>.7?clamp(round(turn*2+2),0,4):now
const TEAM=[['#19d3e6','#0c6f94'],['#ffd23e','#b5731a'],['#f2ecff','#8a7cb8'],['#7dff8a','#26885a'],['#ff8a3c','#a83c22'],['#5b7bff','#2b2f9a'],['#c45bff','#5d1f92']]
const NAMES=['VEGA','KOI','LUX','FERN','EMBER','ION','VIOLA']

const ordinal=n=>n+(['TH','ST','ND','RD'][n]??'TH')
const clock=t=>floor(t/60)+':'+String(floor(t%60)).padStart(2,'0')+'.'+floor(t%1*10)

export function createGame(){
 const pad=newPad(),fades=n=>min(FADES-1,floor((1-exp(-((n/DRAWN)**1.7)*2.6))*FADES))
 const sky=picture(W,HORIZON+60,drawSky),sunArt=picture(420,420,drawSun,1.5)
 const far=picture(1536,92,(c,w,h)=>drawRidge(c,w,h,{seed:21,peaks:12,low:22,high:86,from:'#8a2f93',to:'#f5628c',light:'#c04a98'}),1.5)
 const near=picture(2048,62,(c,w,h)=>drawRidge(c,w,h,{seed:5,peaks:15,low:14,high:56,from:'#431464',to:'#a02c80',light:'#702078'}),1.5)
 // Each picture, and its width and height in meters.
 const art={
  palm0:[picture(220,300,drawPalm(4)),7.7,10.5],palm1:[picture(220,300,drawPalm(12)),7.7,10.5],palm2:[picture(220,300,drawPalm(31)),7,9.6],
  left:[picture(120,110,drawChevron(-1)),2.6,2.4],right:[picture(120,110,drawChevron(1)),2.6,2.4],
  board:[picture(320,220,drawSign([['ALEC',58,'#c685ff'],['BYTES',58,'#bbffb8']],'#ff4fa8','#ff4fa8')),8,5.5],
  motel:[picture(320,220,drawSign([['SUNSET',54,'#ffe66b'],['MOTEL',54,'#6ff2ff']],'#6ff2ff','#ff4fa8')),8,5.5],
  gate:[picture(640,260,drawGate),19.5,8],
 }
 // A car at each step of a turn, from left to right.
 const turned=make=>TURNS.map(make)
 const cars=(body,shade,lamp,plate)=>turned(turn=>[false,true].map(braking=>picture(...CAR,c=>drawCar(c,{body,shade,lamp,turn,plate,braking}),1.4)))
 const mine=cars('#ff2f6e','#8f1150','#ff3b5c','ALEC'),theirs=TEAM.map(([body,shade],i)=>turned(turn=>picture(...CAR,c=>drawCar(c,{body,shade,lamp:'#ff4a4a',turn,plate:NAMES[i],braking:false}))))
 // Where each strip is on the screen: the middle of the road, its height and the pixels in a meter.
 const sx=new Float32Array(DRAWN+2),sy=new Float32Array(DRAWN+2),ss=new Float32Array(DRAWN+2),rise=new Float32Array(DRAWN+2),clip=new Float32Array(DRAWN+2)

 let races=0,laps=LAPS,race=LAP*LAPS,random,state,time,raceTime,lapStart,best,place,finishedAs,message,messageLeft
 let at,x,v,gear,boost,boosting,shaking,cameraX,heading,view,slide,rivals
 // What the driver is thinking about.
 let myPose=2,lampsOn=false,target,decideIn,wobble,wobbleLeft,shiftLeft,slipIn

 function line(){
  race=LAP*laps
  random=dice(1301+races*977);for(let i=0;i<5;i++)random()
  at=0;x=.32;v=0;gear=1;boost=.35;boosting=0;shaking=0;cameraX=x*HALF*.72;view=0;slide=0;heading=0
  raceTime=0;lapStart=0;best=Infinity;finishedAs=0;target=x;decideIn=0;wobble=0;wobbleLeft=0;shiftLeft=0;slipIn=14+8*random()
  // Each rival is due to be passed at its own moment. The leader is close enough to catch on some races.
  const leader=[.86,1.06,.93][races%3]
  rivals=theirs.map((sprites,i)=>({sprites,at:(i+1)*8,x:i%2?-.32:.32,lane:i%2?-.4:.4,v:0,turn:0,pose:2,start:(i+1)*8,due:i===RIVALS-1?race/TOP/.9*leader:(7+i*9.5+4*random())*laps/LAPS,hold:2+4*random()}))
  place=RIVALS+1
  Object.assign(pad,newPad());message='';messageLeft=0
 }
 function reset(){state='title';time=0;laps=LAPS;line()}
 // A short race is a single lap.
 function start(isShort){if(state!=='title')return;laps=isShort?1:LAPS;line();state='grid';time=0}
 const isOver=()=>state==='finish'&&time>4
 const say=(text,seconds=1.6)=>{message=text;messageLeft=seconds}
 reset()

 const bendAt=distance=>track[wrap(floor(distance/STRIP))].bend
 function bendAhead(from,to){let sum=0;for(let d=from;d<to;d+=STRIP)sum+=bendAt(at+d);return sum*STRIP/(to-from)}

 // Alec's side of the controller. He decides about eight times a second, and his thumb needs a moment to
 // follow, so he flicks the stick, corrects and sometimes runs wide.
 function driver(dt){
  const pace=v/TOP
  decideIn-=dt
  if(decideIn<=0){
   decideIn=.12
   const bend=bendAhead(15,75)
   // He cuts to the inside of a bend, and drifts back to the middle.
   target=clamp(bend*4.4,-.56,.56)
   const near=rivals.filter(r=>r.at-at>-5&&r.at-at<26+max(0,v-r.v)*1.6)
   const isBlocked=lane=>near.some(r=>abs(r.x-lane)<.4)
   if(isBlocked(target)){
    const lanes=[-.8,-.6,-.4,-.2,0,.2,.4,.6,.8].filter(lane=>!isBlocked(lane))
    if(lanes.length)target=lanes.reduce((a,b)=>abs(b-x)+abs(b-target)*.3<abs(a-x)+abs(a-target)*.3?b:a)
   }
   target+=wobble
  }
  wobbleLeft-=dt;slipIn-=dt
  if(wobbleLeft<=0)wobble=0
  // Now and then he takes the outside curb with him.
  if(slipIn<=0&&abs(bendAhead(0,20))>.08){slipIn=16+12*random();wobble=-sign(bendAt(at+10))*(.55+.35*random());wobbleLeft=.7}
  const push=PUSH*bendAt(at+4)*pace*pace,want=clamp((3.1*(target-x)*min(1,pace*2)+push)/(GRIP*max(.35,pace)),-1,1)
  pad.steer+=clamp((want-pad.steer)*dt*13,-7*dt,7*dt)
  pad.lift=.12*pad.brake-.1*abs(pad.steer)
  const sharp=abs(bendAhead(20,70)),limit=sharp>.145?.86:sharp>.115?.95:2
  const brake=pace>limit+.04?.8:0,gas=pace>limit?.15:1
  pad.brake+=(brake-pad.brake)*min(1,dt*14);pad.gas+=(gas-pad.gas)*min(1,dt*11)
  // His right thumb shifts with X and B, and holds A to boost.
  shiftLeft-=dt
  if(!boosting&&boost>=1&&sharp<.05&&pace>.8&&abs(pad.steer)<.45){boosting=2.3;say('NITRO',1.1)}
  const isShifting=shiftLeft>0
  if(boosting)pad.button='a'
  else if(isShifting)pad.button=shiftUp?'x':'b'
  else if(shiftLeft<-.5)pad.button=null
  const down=boosting?1:isShifting?1:0
  pad.press+=(down-pad.press)*min(1,dt*26)
 }
 let shiftUp=true

 function drive(dt){
  driver(dt)
  const pace=v/TOP,next=GEARS.findLastIndex(from=>v>=from)+1
  if(next!==gear&&shiftLeft<-.12&&!boosting){shiftUp=next>gear;gear=next;shiftLeft=.17}
  boosting=max(0,boosting-dt)
  if(boosting)boost=max(0,boosting/2.3)
  else boost=min(1,boost+dt/8.5)
  const top=TOP*(boosting?1.2:1),isOff=abs(x)>1.02
  // Pulls hard at first, and lets go for a moment while the gear changes.
  v+=(pad.gas*(boosting?30:shiftLeft>0?4:23)*(1-(v/top)**2)-pad.brake*34-(isOff?20*pace:0)-(1-pad.gas)*5)*dt
  v=clamp(v,0,TOP*1.22)
  const bend=bendAt(at)
  x=clamp(x+(pad.steer*GRIP*min(1.1,v/TOP*1.05+.02)-PUSH*bend*pace*pace)*dt,-1.3,1.3)
  at+=v*dt
  heading+=bend*v*dt*.034
  slide+=((abs(pad.steer)>.72&&pace>.7?1:0)-slide)*min(1,dt*5)
  // Rough ground and other cars shake the controller.
  const isOnCurb=abs(x)>.93
  let jolt=isOnCurb&&v>15?.42:0
  for(const r of rivals)if(abs(r.at-at)<4.6&&abs(r.x-x)<.255){
   const way=sign(x-r.x)||1
   x+=way*1.1*dt;r.x-=way*1.6*dt
   if(r.at>at)v-=max(0,v-r.v+2)*min(1,dt*7)
   shaking=min(1,shaking+dt*9)
  }
  shaking=max(0,shaking-dt*2.4);jolt=max(jolt,shaking)
  pad.jolt+=(jolt-pad.jolt)*min(1,dt*18)
  const crowd=rivals.some(r=>abs(r.at-at)<14)?.35:0
  myPose=turnOf(myPose,clamp(pad.steer*1.1,-1,1)*min(1,pace*2));lampsOn=pad.brake>(lampsOn?.15:.45)
  pad.thrill+=((boosting>1.4?-.9:clamp(abs(bendAhead(5,45))*4.2+crowd+pad.brake*.4,0,1))-pad.thrill)*min(1,dt*3)
 }

 function moveRivals(dt){
  const t=raceTime
  for(const r of rivals){
   const gap=r.at-at
   // It lets itself be caught at its moment, and then falls back slowly.
   const goal=t<r.due?lerp(r.start+12+r.due*1.25,0,smooth(t/r.due,0,1)):-min(90,(t-r.due)*11)
   const want=state==='finish'?TOP*.8:clamp(max(v,TOP*.55)+(goal-gap)*.42,TOP*.5,TOP*1.13)
   r.v+=clamp(want-r.v,-26*dt,24*dt);r.at+=r.v*dt
   r.hold-=dt
   if(r.hold<0&&abs(gap)>20){r.hold=2.5+4*random();r.lane=[-.62,-.3,.06,.36,.64][floor(random()*5)]}
   let lane=r.lane
   // It keeps clear of the car beside it.
   if(abs(gap)<16)lane=abs(r.x-x)<.42?clamp(x+(sign(r.x-x)||1)*.5,-.84,.84):r.x
   for(const other of rivals)if(other!==r&&other.at>r.at&&other.at-r.at<13&&abs(other.x-lane)<.34)lane=other.x>0?other.x-.42:other.x+.42
   const slip=clamp((lane-r.x)*1.5,-.4,.4)*min(1,r.v/30)
   r.x+=slip*dt;r.turn+=(clamp(slip*2.2+bendAt(r.at)*5,-1,1)-r.turn)*min(1,dt*4);r.pose=turnOf(r.pose,r.turn)
  }
  const now=1+rivals.filter(r=>r.at>at).length
  if(state==='race'&&now!==place){
   if(now<place&&raceTime>3)say(now===1?'YOU LEAD':ordinal(now)+' PLACE',1.2)
   place=now
  }
 }

 function tick(dt){
  time+=dt;messageLeft-=dt
  if(state==='title'){pad.button=null;pad.press=0;return}
  if(state==='grid'){
   // He revs the engine, and holds it as the last light goes on.
   pad.gas=time>2.35?1:clamp(.5+.6*sin(time*7.5));pad.steer=.35*sin(time*3.1)*smooth(time,.3,.8)*(1-smooth(time,1.9,2.4))
   pad.thrill=smooth(time,1.4,2.7)*.6;pad.button=time<.35?'a':null;pad.press=time<.22?1:0
   if(time>=3){state='race';say('GO!',.9);time=0}
   return
  }
  if(state==='race'){
   raceTime+=dt
   const lap=floor(at/LAP)
   drive(dt);moveRivals(dt)
   if(floor(at/LAP)>lap){
    const took=raceTime-lapStart;lapStart=raceTime;best=min(best,took)
    if(at>=race){state='finish';time=0;finishedAs=place}
    else say('FINAL LAP',2)
   }
  }else{
   // He rolls out, and celebrates if he won.
   driver(dt)
   pad.gas+=(.25-pad.gas)*min(1,dt*4);pad.brake=0;pad.button=null;pad.press*=1-min(1,dt*8)
   const pace=v/TOP
   v+=(TOP*.55-v)*min(1,dt*.8);x=clamp(x+(pad.steer*GRIP*pace-PUSH*bendAt(at)*pace*pace)*dt,-1,1);at+=v*dt;heading+=bendAt(at)*v*dt*.034
   boosting=0;slide*=1-min(1,dt*4);pad.jolt*=1-min(1,dt*6)
   moveRivals(dt)
   const joy=smooth(time,.35,.9)*(1-smooth(time,2.7,3.4))
   pad.cheer=finishedAs===1?joy:finishedAs<4?joy*.4:0
   pad.thrill+=(-.5-pad.thrill)*min(1,dt*2)
   if(time>7){races++;laps=LAPS;line();state='grid';time=0}
  }
  cameraX+=(x*HALF*.72-cameraX)*min(1,dt*7)
  view+=((boosting?1:0)-view)*min(1,dt*3.2)
 }
 function step(dt){
  // Short even steps, so a slow frame drives the same line.
  const count=max(1,Math.ceil(dt*60))
  for(let i=0;i<count;i++)tick(dt/count)
 }

 // Strips from near to far. A strip behind a crest is lower than one in front of it and is left out.
 function drawRoad(c){
  const focus=FOCUS*(1-.13*view),eyeAt=at-BEHIND,first=floor(eyeAt/STRIP),part=eyeAt/STRIP-first
  const height=i=>track[wrap(i)].y,ground=lerp(height(floor(at/STRIP)),height(floor(at/STRIP)+1),at/STRIP-floor(at/STRIP)),eye=ground+EYE
  let turn=-track[wrap(first)].bend*part,offset=0,top=H+60
  for(let n=0;n<=DRAWN+1;n++){
   const z=max(1.1,(n-part)*STRIP),scale=focus/z
   sx[n]=W/2+(offset-cameraX)*scale;rise[n]=eye-height(first+n);sy[n]=HORIZON+rise[n]*scale;ss[n]=scale
   turn+=track[wrap(first+n)].bend;offset+=turn
  }
  for(let n=0;n<=DRAWN;n++){
   const y1=min(sy[n],top),y2=sy[n+1]
   clip[n]=top
   if(y2>=top)continue
   const i=wrap(first+n),f=fades(n),band=floor(i/3)%2,x1=sx[n],x2=sx[n+1],r1=ss[n]*HALF,r2=ss[n+1]*HALF
   // Where a crest cuts the strip off, its near edge moves along both sides.
   const k=sy[n]>top?(sy[n]-top)/(sy[n]-y2):0,xa=lerp(x1,x2,k),ra=lerp(r1,r2,k),yb=y2-.5
   const across=(color,l1,l2,h1,h2)=>{c.fillStyle=color;c.beginPath();c.moveTo(l1,y1);c.lineTo(l2,yb);c.lineTo(h2,yb);c.lineTo(h1,y1);c.fill()}
   c.fillStyle=paints.land[band][f];c.fillRect(0,yb,W,y1-yb)
   // The sea is on the left, with foam that comes and goes along the sand.
   const surf=2.35+.12*sin(i*.7+time*1.3)
   if(xa-ra*surf>0||x2-r2*surf>0){
    across(paints.sand[band][f],xa-ra*surf,x2-r2*surf,xa,x2)
    across(paints.sea[band][f],-5,-5,xa-ra*surf,x2-r2*surf)
    if(n<70)across(paints.foam[0][f],xa-ra*(surf+.05),x2-r2*(surf+.05),xa-ra*surf,x2-r2*surf)
   }else c.fillRect(0,yb,W,y1-yb),across(paints.sand[band][f],-5,-5,xa,x2)
   // Neon lines cross the land and run toward the horizon.
   if(n<64){
    const thin=max(.6,ss[n]*.05)
    if(i%4===0){c.fillStyle=paints.grid[0][f];c.fillRect(xa+ra*1.2,y1-thin,W,thin)}
    for(let g=1.9;g<13;g+=1.6)if(xa+ra*g<W+40)across(paints.grid[0][f],xa+ra*g,x2+r2*g,xa+ra*(g+.012),x2+r2*(g+.012))
   }
   across(paints.curb[floor(i/4)%2][f],xa-ra*1.1,x2-r2*1.1,xa+ra*1.1,x2+r2*1.1)
   across(paints.road[band][f],xa-ra,x2-r2,xa+ra,x2+r2)
   if(n<80){
    for(const s of [-.965,.95])across(paints.edge[0][f],xa+ra*s,x2+r2*s,xa+ra*(s+.015),x2+r2*(s+.015))
    if(i%8<3)for(const s of [-.34,.33])across(paints.line[0][f],xa+ra*s,x2+r2*s,xa+ra*(s+.016),x2+r2*(s+.016))
   }
   top=y2
  }
  return {first,part,focus}
 }

 function drawThings(c,{first,part,focus}){
  const shown=rivals.map(r=>({r,z:r.at-at+BEHIND})).filter(({z})=>z>2.2&&z<DRAWN*STRIP-6).sort((a,b)=>b.z-a.z)
  // Placed by its true distance. Between two strips the screen does not change evenly, least of all up close.
  const drawRival=({r,z})=>{
   const f=z/STRIP+part,n=floor(f),k=f-n,scale=focus/z,px=lerp(sx[n]/ss[n],sx[n+1]/ss[n+1],k)*scale+W/2*(1-lerp(1/ss[n],1/ss[n+1],k)*scale),py=HORIZON+lerp(rise[n],rise[n+1],k)*scale
   car(c,r.sprites[r.pose],px+r.x*HALF*scale,py,scale,z<BEHIND+12?H+99:clip[n],n)
  }
  let i=0
  for(let n=DRAWN;n>0;n--){
   const strip=track[wrap(first+n)]
   if(sy[n]>=0)for(const {kind,x:side,size=1} of strip.things){
    const [image,w,h]=art[kind],scale=ss[n]*size,left=sx[n]+side*ss[n]*HALF-w*scale/2,wide=w*scale,tall=h*scale,top=sy[n]-tall
    // Nothing passes right through the camera.
    if(left>W||left+wide<0||scale>210||tall<2||top>clip[n])continue
    const seen=min(1,(clip[n]-top)/tall)
    c.globalAlpha=1-smooth(n,DRAWN*.72,DRAWN)
    c.drawImage(image,0,0,image.width,image.height*seen,left,top,wide,tall*seen)
   }
   c.globalAlpha=1
   while(i<shown.length&&shown[i].z>=max(BEHIND+.01,(n-part)*STRIP))drawRival(shown[i++])
  }
  while(i<shown.length&&shown[i].z>=BEHIND)drawRival(shown[i++])
  drawMine(c,focus)
  while(i<shown.length)drawRival(shown[i++])
 }
 function car(c,image,px,py,scale,limit,n){
  const w=2.5*scale,h=w*CAR[1]/CAR[0],top=py-h*.95
  if(px+w<0||px-w>W||top>limit)return
  c.globalAlpha=1-smooth(n,DRAWN*.8,DRAWN)
  if(py<=limit){c.fillStyle='rgba(10,3,24,.45)';c.beginPath();c.ellipse(px,py-h*.02,w*.52,h*.1,0,0,7);c.fill()}
  const seen=min(1,(limit-top)/h)
  c.drawImage(image,0,0,image.width,image.height*seen,px-w/2,top,w,h*seen);c.globalAlpha=1
 }
 function drawMine(c,focus){
  const scale=focus/BEHIND,px=W/2+(x*HALF-cameraX)*scale,py=HORIZON+EYE*scale-6
  const w=2.5*scale,h=w*CAR[1]/CAR[0],pace=v/TOP,shake=pad.jolt*sin(time*31)*1.3
  c.fillStyle='rgba(10,3,24,.5)';c.beginPath();c.ellipse(px,py-3,w*.53,h*.11,0,0,7);c.fill()
  // Tire smoke in a slide, and dust from the curb.
  const smoke=max(slide*.8,abs(x)>.95&&v>15?.8:0)
  if(smoke>.05)for(let i=0;i<10;i++){
   const k=(time*2.6+i*.1)%1,s=i%2?1:-1
   c.globalAlpha=smoke*(1-k)*.4;c.fillStyle=i%3?'#ffc4de':'#c9a6ff';c.beginPath();c.arc(px+s*w*.38-pad.steer*k*70+sin(i*9)*8,py-6-k*22,7+k*20,0,7);c.fill()
  }
  c.globalAlpha=1
  c.save();c.translate(px,py+shake);c.rotate(pad.steer*pace*.035);c.transform(1,0,-pad.steer*pace*.1,1,0,0)
  const image=mine[myPose][lampsOn?1:0]
  c.drawImage(image,-w/2,-h*.95,w,h)
  if(boosting>.1)for(const s of [-1,1]){
   const long=1+.16*sin(time*37+s*2),fx=s*w*.215,fy=-h*.19
   for(const [color,size,alpha] of [['#ff5fd0',21,.4],['#55d6ff',14,.75],['#fff',7,.95]]){
    c.globalAlpha=alpha*smooth(boosting,.1,.4);c.fillStyle=color
    c.beginPath();c.ellipse(fx+s*size*.15,fy+size*.4*long,size*.72,size*long,0,0,7);c.fill()
   }
  }
  c.restore();c.globalAlpha=1
 }

 const label=(c,text,px,py,size,color,align='left',outline=0)=>{
  c.font='italic 900 '+size+'px '+FONT;c.textAlign=align;c.textBaseline='middle'
  if(outline){c.lineJoin='round';c.strokeStyle='#1a0838';c.lineWidth=outline;c.strokeText(text,px,py)}
  c.fillStyle=color;c.fillText(text,px,py)
 }
 function drawDash(c){
  const glass='rgba(20,6,48,.62)'
  block(c,glass,20,16,150,74,12);label(c,ordinal(place),34,47,46,'#ffe66b');label(c,'OF '+(RIVALS+1),36,77,15,'#ff9ad0')
  block(c,glass,W-190,16,170,74,12)
  label(c,'LAP '+min(laps,floor(at/LAP)+1)+'/'+laps,W-34,34,19,'#ff9ad0','right');label(c,clock(raceTime),W-34,65,31,'#fff','right')
  // Everyone's place on the way to the finish.
  const long=330,left=W/2-long/2,spot=d=>left+long*clamp(d/race)
  block(c,glass,left-14,18,long+28,24,12);block(c,'#8b58c9',left,28,long,4,2);block(c,'#fff',left+long-2,22,4,16,1)
  rivals.forEach((r,i)=>{c.fillStyle=TEAM[i][0];c.beginPath();c.arc(spot(r.at),30,4,0,7);c.fill()})
  c.fillStyle='#fff';c.beginPath();c.arc(spot(at),30,8,0,7);c.fill();c.fillStyle='#ff2f6e';c.beginPath();c.arc(spot(at),30,5.5,0,7);c.fill()
  // Speed, revs and the boost.
  block(c,glass,W-218,H-88,198,72,12)
  label(c,String(round(v*2.237)),W-92,H-56,46,'#6ff2ff','right');label(c,'MPH',W-84,H-46,17,'#ff9ad0');label(c,String(gear),W-44,H-71,22,'#ffe66b','center')
  const low=GEARS[gear-1]??0,high=GEARS[gear]??TOP,revs=state==='grid'?pad.gas*.8:clamp(.25+.75*(v-low)/(high-low))
  for(let i=0;i<14;i++)block(c,i/14<revs?(i>10?'#ff4f7e':'#6ff2ff'):'rgba(255,255,255,.16)',W-206+i*12.5,H-29,9,7,2)
  block(c,glass,20,H-52,214,36,12);label(c,'NITRO',32,H-33,17,'#6ff2ff')
  block(c,'rgba(255,255,255,.16)',100,H-40,122,13,6);if(boost>.04)block(c,boost>=1||boosting?'#6ff2ff':'#c06bff',100,H-40,122*boost,13,6)
 }
 function drawTitle(c){
  c.fillStyle='rgba(20,5,50,.38)';c.fillRect(0,0,W,H)
  c.save();c.translate(W/2,128);c.transform(1,-.06,-.12,1,0,0)
  c.shadowColor='#ff3fa4';c.shadowBlur=26
  label(c,'NEON COAST',0,0,104,shades(c,0,-46,0,46,[0,'#fff7c0'],[.45,'#ffb35c'],[.5,'#ff4f9a'],[1,'#a63cff']),'center',12)
  c.restore()
  label(c,'EIGHT CARS · ONE SUNSET',W/2,212,21,'#bff6ff','center',5)
  // A slow pulse.
  c.globalAlpha=.62+.38*sin(time*3.4);label(c,'PRESS  A  TO START',W/2,300,32,'#fff','center',7);c.globalAlpha=1
 }
 function drawResult(c){
  const k=smooth(time,.2,.8)
  c.globalAlpha=k;block(c,'rgba(24,6,56,.8)',W/2-230,92-20*(1-k),460,182,18);block(c,'#ff4fa8',W/2-230,92-20*(1-k),460,5,2)
  label(c,finishedAs===1?'WINNER!':ordinal(finishedAs)+' PLACE',W/2,146,62,finishedAs===1?'#ffe66b':'#6ff2ff','center',8)
  label(c,'TIME '+clock(raceTime)+'    BEST LAP '+clock(best),W/2,205,23,'#fff','center');label(c,'NEXT RACE COMING UP',W/2,244,17,'#ff9ad0','center');c.globalAlpha=1
 }

 function draw(c){
  c.save();c.beginPath();c.rect(0,0,W,H);c.clip()
  c.drawImage(sky,0,-4)
  const swing=sin(heading)
  c.drawImage(sunArt,W/2-210-swing*150,HORIZON-264,420,420)
  const tile=(image,wide,tall,shift,y)=>{let left=-(((shift%wide)+wide)%wide);for(;left<W;left+=wide)c.drawImage(image,left,y-tall,wide,tall)}
  tile(far,1536,92,heading*210+300,HORIZON+7);tile(near,2048,62,heading*330,HORIZON+8)
  const seen=drawRoad(c)
  drawThings(c,seen)
  if(view>.05){
   // Streaks from the middle outward while he boosts.
   c.strokeStyle='#d9f7ff';c.lineWidth=2
   for(let i=0;i<18;i++){
    const a=i*2.399,k=(time*1.9+i*.37)%1,r=230+k*420,cx=cos(a)*1.35,cy=sin(a)*.6
    c.globalAlpha=view*.4*k;c.beginPath();c.moveTo(W/2+cx*r,HORIZON+cy*r);c.lineTo(W/2+cx*(r+46+60*k),HORIZON+cy*(r+46+60*k));c.stroke()
   }
   c.globalAlpha=1
  }
  if(state==='title')drawTitle(c)
  else{
   drawDash(c)
   if(state==='grid'){
    const lit=min(3,floor(time/.75))
    block(c,'rgba(20,6,48,.8)',W/2-104,92,208,72,20)
    for(let i=0;i<3;i++){c.fillStyle=i<lit?'#ff4f5e':'#46305f';c.beginPath();c.arc(W/2-62+i*62,128,22,0,7);c.fill()}
   }
   if(state==='finish')drawResult(c)
   else if(messageLeft>0){
    c.globalAlpha=min(1,messageLeft*4);label(c,message,W/2,112,message==='GO!'?86:50,message==='NITRO'?'#6ff2ff':'#ffe66b','center',10);c.globalAlpha=1
   }
  }
  c.restore()
 }
 return {pad,reset,start,isOver,step,draw}
}
