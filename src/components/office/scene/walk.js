import * as T from 'three-office'
import {STAND_Z} from './stretch.js'

// Alec's walk from the chair to the putter and back. It is planned as footprints. A foot stays where it
// lands until its next step, and the body, hips and arms follow the feet.
const ease=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp,pi=Math.PI,rad=pi/180
const V=T.Vector2
// On the floor, between the desk and the chair, past the corner of the seat to the ball. Coming back he
// swings wider. Both routes are drawn from the chair.
const route=(x1,z1,x2,z2)=>new T.CubicBezierCurve(new V(-.61,STAND_Z),new V(x1,z1),new V(x2,z2),new V(1.62,1.66))
// Half the distance between the feet, standing and walking.
const STAND=.28,WALK=.15

// A smooth line through [time, value] pairs that never overshoots and stops at both ends.
export function track(keys){
 const slope=keys.slice(1).map(([t,v],i)=>(v-keys[i][1])/(t-keys[i][0]))
 const speed=keys.map((_,i)=>{const a=slope[i-1]??0,b=slope[i]??0;return a*b>0?2*a*b/(a+b):0})
 return u=>{
  if(u<=keys[0][0])return keys[0][1]
  for(let i=1;i<keys.length;i++){
   const [t0,a]=keys[i-1],[t1,b]=keys[i],span=t1-t0
   if(u<t1){
    const f=(u-t0)/span,g=1-f
    return (1+2*f)*g*g*a+f*g*g*span*speed[i-1]+f*f*(3-2*f)*b-f*f*g*span*speed[i]
   }
  }
  return keys.at(-1)[1]
 }
}
// Each step is a foot, -1 for left and 1 for right, how far along the way it lands and, where it does not
// follow the path, the way it points in degrees. bulge swings it out around the other foot.
function plan(path,from,to,isBack,first,last,steps){
 const beat=(to-from)/steps.length,point=new V(),ahead=new V()
 const spot=(foot,s,turn,half)=>{
  const at=isBack?1-s:s
  path.getPointAt(at,point);path.getTangentAt(at,ahead).multiplyScalar(isBack?-1:1)
  const yaw=turn===undefined?Math.atan2(-ahead.x,-ahead.y):turn*rad
  return {s,yaw,x:point.x+Math.cos(yaw)*foot*half,z:point.y-Math.sin(yaw)*foot*half}
 }
 const now={[-1]:spot(-1,0,first,STAND),1:spot(1,0,first,STAND)}
 const start={...now},moves={[-1]:[],1:[]},way=[[from,0]],turns=[[from,first*rad]]
 steps.forEach(([foot,s,turn,bulge=.07],i)=>{
  const land=from+(i+1)*beat,a=now[foot],b=spot(foot,s,s===1?last:turn,s===1?STAND:WALK)
  const length=Math.hypot(b.x-a.x,b.z-a.z)
  moves[foot].push({a,b,start:land-.8*beat,land,bulge:foot*bulge/length,size:clamp(length/.95,.25,1)})
  now[foot]=b
  // As a foot lands, the body is halfway between the two.
  way.push([land,(now[1].s+now[-1].s)/2]);turns.push([land,(now[1].yaw+now[-1].yaw)/2])
 })
 return {path,from,to,beat,isBack,start,moves,along:track(way),turn:track(turns)}
}
// He opens to the right to leave the desk. To come back he turns left, and reaches the chair facing the
// desk. Both ends match the pose that the chair and the putt expect.
// The turning steps are placed so that the shoes never touch, his legs
// clear the chair and his hands clear the desk. Check all three again if you move one.
const OUT=plan(route(.38,.23,1,.72),2.73,5.95,false,0,-90,[[1,.13,-70],[-1,.4,-110,.31],[1,.59],[-1,.79],[1,1],[-1,1]])
// He sets off as he lets go of the putter.
const LEAVE=16.15
const BACK=plan(route(.36,.2,.57,.87),LEAVE,LEAVE+4,true,-90,0,[[-1,.12,15],[1,.12,20],[-1,.32,63],[1,.5],[-1,.74,40],[1,.76,37],[-1,1],[1,1]])
export const WALK_START=OUT.from,WALK_END=BACK.to

const newFoot=()=>({x:0,y:0,z:0,yaw:0,pitch:0,air:0})
const walk={x:0,z:0,yaw:0,look:0,pace:0,twist:0,shift:0,feet:{[-1]:newFoot(),1:newFoot()},swing:{[-1]:0,1:0}}

function moveFoot(foot,{from,start,moves,beat},side,u){
 let {x,z,yaw}=start[side],y=0,pitch=0,air=0
 for(const {a,b,start:lift,land,bulge,size} of moves[side]){
  const f=clamp((u-lift)/(land-lift),0,1)
  // The heel peels off before a step. The foot swings through and lands on its heel.
  pitch-=.62*size*ease(u,Math.max(from,lift-.45*beat),lift+.1*beat)*(1-ease(f,.12,.62))
  pitch+=.3*size*ease(f,.45,.92)*(1-ease(u,land,land+.24*beat))
  if(!f)continue
  const k=f*f*(3-2*f),out=Math.sin(pi*f)*bulge
  x=lerp(a.x,b.x,k)-(b.z-a.z)*out;z=lerp(a.z,b.z,k)+(b.x-a.x)*out;yaw=lerp(a.yaw,b.yaw,k)
  if(f<1){air=Math.sin(pi*f)**2;y=.075*size*Math.sin(pi*f)**1.5}
 }
 Object.assign(foot,{x,y,z,yaw,pitch,air})
}
// u is the time since the putt began. Every value is relative to the room, except swing and twist.
export function walkPose(u){
 const trip=u<BACK.from?OUT:BACK,{feet,swing}=walk
 const s=trip.along(u),p=trip.path.getPointAt(trip.isBack?1-s:s)
 walk.x=p.x;walk.z=p.y;walk.yaw=trip.turn(u)
 // The head turns first.
 walk.look=clamp(trip.turn(u+.3)-walk.yaw,-.7,.7)*ease(u,trip.from,trip.from+.5)
 walk.pace=ease(u,trip.from,trip.from+.4)-ease(u,trip.to-.4,trip.to)
 for(const side of [-1,1])moveFoot(feet[side],trip,side,u)
 // How far each foot is ahead of the body, in strides. The opposite arm swings with it.
 const ahead=side=>clamp((-(feet[side].x-p.x)*Math.sin(walk.yaw)-(feet[side].z-p.y)*Math.cos(walk.yaw))/.5,-1.2,1.2)
 swing[-1]=ahead(1);swing[1]=ahead(-1)
 walk.twist=(swing[-1]-swing[1])/2
 // His weight moves over the planted foot.
 walk.shift=feet[-1].air-feet[1].air
 return walk
}

// Rolls a shoe over its toe, or back on its heel, without sinking into the floor.
export function placeShoe(shoe,{x,y,z,yaw,pitch}){
 const pivot=pitch<0?-.34:.11,slide=pivot*(1-Math.cos(pitch))
 shoe.rotation.set(pitch,yaw,0,'YXZ')
 shoe.position.set(x+slide*Math.sin(yaw),y+pivot*Math.sin(pitch),z+slide*Math.cos(yaw))
}
