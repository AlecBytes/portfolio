import * as T from 'three-office'
import {LEFT,RIGHT,buildPicture,place,shape} from './pondside.js'

// Two alligators that cross the lake now and then, day and night, and pass behind the oak. After dark
// their eyes shine red. view.js asks for this file when the first is due.
// They are measured in body lengths, with x forward, y up and the water at 0.
const LENGTH=.5,SPEED=.17
// The picture leaves room for the wake behind and the reflection below.
const WIDE=2.1,TALL=.34,GROUND=.18,PIXELS=460
// The farther one is smaller. wait is how many seconds it lets pass before its first crossing.
const pair=[{size:.73,y:836,wait:14,order:-3},{size:1,y:868,wait:0,order:-2}]
const HIDE='#454a37',LIGHT='#717853',DARK='#24281f',JAW='#8d8d66',EYE='#d9b23c'
// The color of land outside at night, for when the day picture could not load.
const nightLand=new T.Color('#2c3260'),white=new T.Color('#ffffff')

const {clamp,lerp,smoothstep}=T.MathUtils
const color=new T.Color(),land=new T.Color(),foam=new T.Color()
const outdoors=paint=>color.set(paint).multiply(land).getStyle()

// How high the back and tail stand out of the water. The tail sweeps from side to side, so its
// scutes rise and sink in turn.
function ridge(x,t){
 if(x>-.12)return .066*Math.sqrt(Math.max(0,1-((x-.02)/.17)**2))
 return lerp(.012,.05,smoothstep(x,-.5,-.12))*(1+.4*Math.sin(t*2.6+x*15))
}
function drawBody(ctx,t,isReflection){
 const hide=outdoors(HIDE),light=outdoors(LIGHT),dark=outdoors(DARK)
 // Tail and back, with a row of scutes on top.
 const back=[]
 for(let i=0;i<=26;i++){const x=-.5+i*.0265;back.push([x,ridge(x,t)])}
 shape(ctx,hide,[[-.5,-.03],...back,[.19,-.03]])
 if(!isReflection)for(let i=1;i<back.length-1;i++){
  const [x,y]=back[i],tall=x>-.12?.012:.022
  if(y<.008)continue
  shape(ctx,i%2?dark:hide,[[x-.014,y-.006],[x-.005,y+tall],[x+.014,y-.006]])
 }
 // Flat facets where the light catches the back.
 if(!isReflection)for(let i=0;i<5;i++){const x=-.1+i*.05;shape(ctx,i%2?light:hide,[[x,ridge(x,t)-.008],[x+.045,ridge(x+.045,t)-.008],[x+.02,ridge(x+.02,t)*.35]])}
 // Neck, skull and the long flat snout.
 shape(ctx,dark,[[.14,-.03],[.15,.03],[.22,.026],[.24,-.03]])
 shape(ctx,hide,[[.2,-.03],[.21,.036],[.235,.054],[.25,.076],[.275,.084],[.297,.07],[.312,.046],[.38,.04],[.45,.036],[.462,.05],[.484,.05],[.5,.024],[.5,-.03]])
 shape(ctx,light,[[.312,.046],[.38,.04],[.45,.036],[.44,.026],[.33,.03]])
 shape(ctx,light,[[.21,.036],[.235,.054],[.25,.076],[.262,.05],[.24,.034]])
 shape(ctx,outdoors(JAW),[[.23,.012],[.34,.016],[.42,.012],[.498,.016],[.498,-.02],[.23,-.02]])
 ctx.strokeStyle=dark;ctx.lineWidth=.005;ctx.beginPath();ctx.moveTo(.235,.014);ctx.quadraticCurveTo(.33,.026,.41,.014);ctx.lineTo(.497,.019);ctx.stroke()
 ctx.fillStyle=outdoors(EYE);ctx.beginPath();ctx.arc(.276,.068,.0085,0,2*Math.PI);ctx.fill()
 ctx.fillStyle=dark;ctx.fillRect(.2745,.061,.003,.014)
}
// Two lines that spread out behind the snout, and are closer together on the far side.
function drawWake(ctx,t,strength){
 ctx.strokeStyle=foam.getStyle()
 for(const [side,bright] of [[.5,.55],[-1,.8]])for(let i=0;i<20;i++){
  const point=k=>{const s=k*.066;return [.5-s,side*(.006+.07*Math.sqrt(s)*Math.min(1,s*3))+.004*Math.sin(k*1.9+t*3)]}
  ctx.globalAlpha=strength*bright*(1-i/20)*(.7+.3*Math.sin(i*2.3+t*4));ctx.lineWidth=.008*(1-i/26)
  ctx.beginPath();ctx.moveTo(...point(i));ctx.lineTo(...point(i+1));ctx.stroke()
 }
 // Where the body meets the water.
 for(let i=0;i<9;i++){
  const x=-.46+i*.115+.012*Math.sin(t*1.7+i*2)
  ctx.globalAlpha=strength*.55*(.6+.4*Math.sin(t*2.3+i*1.7));ctx.lineWidth=.006
  ctx.beginPath();ctx.moveTo(x,-.004);ctx.lineTo(x+.07,-.004);ctx.stroke()
 }
 ctx.globalAlpha=1
}
function glow(ctx,x,y,radius,paint,strength){
 const light=ctx.createRadialGradient(x,y,0,x,y,radius)
 light.addColorStop(0,paint);light.addColorStop(1,paint+'00')
 ctx.globalAlpha=strength;ctx.fillStyle=light;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);ctx.globalAlpha=1
}
// Small and dim, so that they are easy to miss. lift is how far the eyes have sunk with the body.
function drawEyeshine(ctx,t,lift,strength){
 for(const [x,y,size] of [[.276,.07,1],[.318,.066,.85]]){
  const top=y+lift
  glow(ctx,x,top,.03*size,'#ff1d10',.45*strength)
  glow(ctx,x,top,.011*size,'#ff3a22',.9*strength)
  ctx.globalAlpha=.8*strength;ctx.fillStyle='#ff7a62';ctx.beginPath();ctx.arc(x,top,.0035*size,0,2*Math.PI);ctx.fill()
  // Broken up by ripples below.
  ctx.fillStyle='#ff2a18'
  for(let i=0;i<4;i++){
   const wide=.009*size*(1+.5*Math.sin(t*3.1+i*2.2+x*40))
   ctx.globalAlpha=strength*.3*(1-i/4);ctx.fillRect(x-wide/2+.005*Math.sin(t*2+i*1.6),-.014-i*.014,wide,.004)
  }
 }
 ctx.globalAlpha=1
}

function buildGator(side,tools,{size,y,wait,order}){
 const unit=LENGTH*size,water=place([0,y])[1],bottom=water-GROUND*unit
 const picture=buildPicture(side,tools,{width:WIDE*unit,height:TALL*unit,pixels:PIXELS/unit,order})
 // From just outside one side until the wake has left the other.
 const path=RIGHT-LEFT+(WIDE+.1)*unit
 let crossing=null
 return {
  update(delta,isMoving,time,dark){
   if(isMoving){
    if(crossing){
     // It drifts and pushes on by turns.
     crossing.along+=delta*SPEED*unit*(1+.45*Math.sin(time*.5+order))
     if(crossing.along>path){crossing=null;wait=35+45*Math.random();picture.hide()}
    }else if((wait-=delta)<=0){
     crossing={along:0,way:Math.random()<.5?-1:1,dive:lerp(.4,.6,Math.random())}
     picture.show()
    }
   }
   if(!crossing)return
   const {along,way,dive}=crossing,start=way>0?LEFT:RIGHT
   // The picture reaches farther behind than ahead.
   const middle=start+way*(along-(WIDE/2+.05)*unit)
   // Once on the way it sinks until only the eyes show, then comes up again.
   const k=along/path,sunk=smoothstep(k,dive-.09,dive-.04)*(1-smoothstep(k,dive+.05,dive+.1))
   const lift=-.052*sunk+.003*Math.sin(time*1.3)
   const blink=Math.sin(time*.9+order)>.996?0:1
   picture.paint(middle,bottom,ctx=>{
    ctx.translate(middle+way*(WIDE/2-.56)*unit,water);ctx.scale(way*unit,unit)
    // The reflection, squashed, faint and too blurred by ripples for detail.
    ctx.save();ctx.beginPath();ctx.rect(-2,-.12,4,.12);ctx.clip()
    ctx.globalAlpha=.32;ctx.scale(1,-.8);ctx.translate(.004*Math.sin(time*2.4),lift);drawBody(ctx,time,true);ctx.restore()
    drawWake(ctx,time,lerp(.8,.45,dark)*(1-.6*sunk))
    ctx.save();ctx.beginPath();ctx.rect(-2,-.002,4,1);ctx.clip()
    ctx.translate(0,lift);drawBody(ctx,time);ctx.restore()
    if(dark>0)drawEyeshine(ctx,time,lift,dark*blink)
   })
  },
  dispose:picture.dispose,
 }
}

export function build(side,tools){
 const gators=pair.map(gator=>buildGator(side,tools,gator))
 let time=0
 return {
  // shown is how far the day picture has faded in. Without it the window stays at night.
  update(look,shown,delta,motionOn){
   if(motionOn)time+=delta
   land.lerpColors(nightLand,look.land,shown)
   foam.copy(look.horizon).lerp(white,.55)
   const dark=clamp(1-shown*(1-smoothstep(look.dark,.15,1.1)),0,1)
   for(const gator of gators)gator.update(delta,motionOn,time,dark)
  },
  dispose(){for(const gator of gators)gator.dispose()},
 }
}
