import * as T from 'three-office'
import {FIREWORKS} from './sky.js'

// Fireworks across the lake. view.js shows the picture behind the leaves and mirrors it in the water. x and y
// are places in the view, from 0 to 1, and sizes are in window heights.
const WIDTH=768,HEIGHT=320,[LOW,HIGH]=FIREWORKS
// Seconds that a shell climbs before it bursts, and how high above the shore it appears.
export const RISE=.95
const START=.4
// The shortest time between two bursts. It keeps the flashes under three a second, so never lower it.
const GAP=.45
const {clamp,lerp,smoothstep}=T.MathUtils,shine=new T.Color()
const between=(a,b)=>lerp(a,b,Math.random()),pick=list=>list[Math.floor(Math.random()*list.length)]

// Where sparks fly, spread evenly over a ball and seen from the side, and around a ring.
const ball=count=>Array.from({length:count},(_,i)=>{
 const z=1-2*(i+.5)/count,r=Math.sqrt(1-z*z),a=i*2.39996
 return [r*Math.cos(a),r*Math.sin(a)]
})
const ring=Array.from({length:26},(_,i)=>[Math.cos(i/13*Math.PI),.42*Math.sin(i/13*Math.PI)])
// Each kind has one or two sets of sparks, with how far they get. trail is how many seconds of its way a
// spark leaves behind, and fall how fast it drops.
const PEONY={sets:[[ball(64),1],[ball(34),.55]],trail:.34,fall:.018,life:2.4}
const WILLOW={sets:[[ball(54),1]],trail:.85,fall:.034,life:3.2}
const SATURN={sets:[[ring,1.2],[ball(44),.62]],trail:.26,fall:.016,life:2.3}
const VIOLET='#c07bff',MINT='#7dffa6',GOLD='#ffc861',ROSE='#ff6fae',ICE='#86c5ff'
const shells=[
 [PEONY,VIOLET,MINT],[PEONY,MINT,GOLD],[PEONY,ROSE,GOLD],[PEONY,ICE,VIOLET],[PEONY,GOLD,ROSE],
 [WILLOW,GOLD],[WILLOW,GOLD],[SATURN,MINT,VIOLET],[SATURN,GOLD,ICE],
].map(([kind,...colors])=>({kind,colors,tint:new T.Color(colors[0])}))

// sky holds the uniforms of view.js, and flash colors the room. pace returns the shortest and longest time
// to the next shell, or null to hold fire.
export function buildFireworks({texture,sky,flash},pace){
 const [ctx,{map}]=texture(WIDTH,HEIGHT),light=new T.Color()
 let live=[],wait=1.2,wasEmpty=false
 ctx.lineCap='round'

 // Two that go up together burst as one flash.
 function launch(count){
  const first=Math.random()
  for(let i=0;i<count;i++){
   const x=lerp(.18,.94,(first+i*between(.35,.65))%1),open=smoothstep(x,.5,.95)
   // The leaves hang lower on the left, so shells stay lower and smaller there.
   live.push({...pick(shells),x,y:lerp(.465,.53,open)+between(-.015,.03),size:lerp(.105,.155,open)*between(.85,1.15),age:-RISE})
  }
 }
 const toX=x=>x*WIDTH,toY=y=>(HIGH-y)/(HIGH-LOW)*HEIGHT
 function line(width,alpha,color){
  ctx.lineWidth=width;ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.stroke()
 }
 function drawShell({kind,colors,x,y,size,age},stretch){
  if(age<0){
   // It slows down as it climbs.
   const at=k=>START+(y-START)*(1-(1-k)**2),k=1+age/RISE
   ctx.beginPath();ctx.moveTo(toX(x),toY(at(Math.max(0,k-.16))));ctx.lineTo(toX(x),toY(at(k)))
   line(7,.2,GOLD);line(2.6,.85,'#ffe9bd')
   return
  }
  const {sets,trail,fall,life}=kind,fade=1-smoothstep(age,life*.4,life)
  // It lights the smoke around it, longer than it flashes.
  const flare=.3*Math.exp(-7*age)+.34*Math.exp(-1.5*age),radius=size*1.45*WIDTH/stretch
  if(flare>.02){
   const glow=ctx.createRadialGradient(toX(x),toY(y),0,toX(x),toY(y),radius)
   glow.addColorStop(0,age<.2?'#fff':colors[0]);glow.addColorStop(.12,colors[0]);glow.addColorStop(1,'#000')
   ctx.globalAlpha=flare;ctx.fillStyle=glow;ctx.fillRect(toX(x)-radius,toY(y)-radius,2*radius,2*radius)
  }
  const reach=a=>size*(1-Math.exp(-3.3*a)),drop=a=>fall*a*a
  sets.forEach(([sparks,far],i)=>{
   // Every other spark dims in turn, which makes them twinkle as they die.
   for(const odd of [0,1]){
    const alpha=fade*(1-.45*smoothstep(age,.8,1.4)*(.5+.5*Math.sin(age*17+odd*Math.PI)))
    // The whole trail, then its bright end.
    for(const [long,isHead] of [[trail,false],[trail*.3,true]]){
     const from=Math.max(0,age-long)
     ctx.beginPath()
     for(let j=odd;j<sparks.length;j+=2){
      const [dx,dy]=sparks[j]
      ctx.moveTo(toX(x+dx*far*reach(from)/stretch),toY(y+dy*far*reach(from)-drop(from)))
      ctx.lineTo(toX(x+dx*far*reach(age)/stretch),toY(y+dy*far*reach(age)-drop(age)))
     }
     if(!isHead){line(2.6,.5*alpha,colors[i]);continue}
     line(10,.2*alpha,colors[i]);line(3.8,alpha,colors[i])
     if(age<.4)line(1.6,.8*(1-age/.4),'#fff')
    }
   }
  })
 }
 function draw(stretch){
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,WIDTH,HEIGHT)
  ctx.globalCompositeOperation='lighter'
  for(const shell of live)drawShell(shell,stretch)
  sky.fireworksPicture.value=map;map.needsUpdate=true
 }
 function hide(){
  live=[];wait=1.2;wasEmpty=false
  sky.fireworks.value=0;sky.burst.value.set(0);flash(light.set(0))
 }
 return {
  map,isDry:true,hide,
  update(look,delta,motionOn,stretch){
   sky.fireworks.value=look.night
   if(!look.night){if(live.length)hide();return}
   // Paused, everything hangs in the air.
   if(motionOn)for(const shell of live)shell.age+=delta
   live=live.filter(({age,kind})=>age<kind.life)
   // The first shell waits for the dark.
   const gap=motionOn&&look.night>.6?pace():null
   wait-=delta
   if(gap){
    wait=Math.min(wait,gap[1])
    if(wait<=0){launch(Math.random()<.4?2:1);wait=Math.max(GAP,between(...gap))}
   }
   // One empty picture is enough until the next shell.
   if(live.length||!wasEmpty)draw(stretch)
   wasEmpty=!live.length
   light.set(0)
   for(const {age,tint} of live)if(age>0)light.add(shine.copy(tint).multiplyScalar(clamp(age/.12,0,1)*Math.exp(-1.7*age)))
   for(const part of ['r','g','b'])light[part]=Math.min(1,light[part])
   light.multiplyScalar(look.night)
   sky.burst.value.copy(light);flash(light)
  },
 }
}
