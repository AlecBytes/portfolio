import * as T from 'three-office'
import {WRIST,face,mix,newPose} from './stretch.js'
import {track} from './walk.js'
import {DOWN,FACE,onShaft} from './putter.js'

// Alec's putt, from the moment he reaches for the club until he lets go of it. He looks at the cup, rocks
// his shoulders and the club as one pendulum, watches the ball drop, raises a fist, drops the next ball on
// the spot and leans the putter back on the wall. Times are seconds since the break began.
const V=T.Vector3,ease=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp,pi=Math.PI

// On the green, whose z runs from the open edge toward the desk.
export const BALL=.055,LANE=-.15,SPOT=-1.18
const CUP=1.927,LIP=CUP-.07
const height=z=>.038+BALL+.19*clamp((z-.99)/.72,0,1)
// How fast the ball rolls at the spot, the ramp, the top and the lip of the cup.
const ROLL=[[SPOT,2.7],[.99,2.05],[1.71,1.05],[LIP,.8]]
const legs=ROLL.slice(1).map(([to,end],i)=>{
 const [from,v]=ROLL[i]
 return {from,v,gain:(end*end-v*v)/(2*(to-from)),time:2*(to-from)/(v+end)}
})
function rollTo(t){
 for(const {from,v,gain,time} of legs){
  if(t<time)return from+v*t+gain*t*t/2
  t-=time
 }
 return LIP+Math.min(.8*t,.09)
}

// The swing is an angle around a point between his shoulders. Back is slow and through is quick.
const BACK=[9,9.74],THROUGH=[9.74,10.44],FAR=.17,FINISH=.25,GAP=.014,RADIUS=1.94
const stroke=u=>(FAR+FINISH)*ease(u,...THROUGH)-FAR*ease(u,...BACK)
// The ball leaves when the face has crossed the gap to it.
let hit=THROUGH[0]
while(stroke(hit)<GAP/RADIUS)hit+=.001
const HOLED=hit+legs.reduce((sum,{time})=>sum+time,0)
// When he takes the next ball out of his pocket and lets it fall. It bounces twice.
const POCKET=HOLED+1.6,DROP=HOLED+2.1,GRAVITY=15,BOUNCES=[.17,.035]

const lean=track([[5.65,0],[6.4,.72],[6.85,.72],[7.55,.68],[HOLED-.75,.68],[HOLED+.1,.3],[HOLED+1.1,.3],[DROP-.1,.74],[DROP+.5,.74],[DROP+1.4,0]])
const crouch=track([[5.75,0],[6.5,1],[HOLED-.75,1],[HOLED+.1,.35],[HOLED+1.1,.35],[DROP-.1,1],[DROP+.5,1],[DROP+1.4,0]])

export function buildPutt({man,torso,head,hips,green,club,clubShade,ball,ballShade}){
 const restAt=club.position.clone(),restTurn=club.quaternion.clone()
 const spot=green.localToWorld(new V(LANE,height(SPOT),SPOT)),cup=green.localToWorld(new V(LANE,.2,CUP))
 // The face stands just behind the ball, and the cup is along -z.
 const address=new V(spot.x,.061,spot.z+BALL+GAP+FACE),pivot=address.clone().setY(address.y+RADIUS)
 const aim=new T.Quaternion().setFromAxisAngle(new V(0,1,0),-pi/2),sway=new T.Quaternion(),across=new V(1,0,0),arm=new V()
 const golf={lean:0,crouch:0,swing:0}
 let u=0
 // Moves the club and returns how the body follows. The body must already stand where it should.
 function moveClub(time){
  u=time
  const carry=ease(u,6.42,7.45)-ease(u,DROP-.5,DROP+.4),swing=stroke(u)*(1-ease(u,hit+1.15,hit+1.85))
  club.position.lerpVectors(restAt,address,carry)
  club.position.y+=.18*Math.sin(pi*carry);club.position.z+=.09*Math.sin(pi*carry)
  club.quaternion.slerpQuaternions(restTurn,aim,carry)
  if(swing){
   sway.setFromAxisAngle(across,swing)
   club.position.copy(arm.subVectors(address,pivot).applyQuaternion(sway).add(pivot))
   club.quaternion.premultiply(sway)
  }
  clubShade.visible=carry<.02
  club.updateMatrixWorld();man.updateMatrixWorld()
  golf.lean=lean(u);golf.crouch=crouch(u);golf.swing=swing
  return golf
 }

 const pose=newPose(),next=newPose(),grip=new V(),offset=new V(),down=new V(),ahead=new V(),fingers=new V(),facing=new V(),turnBack=new T.Quaternion()
 const wrist=new V(),along=new V(),elbow=new V()
 // The way a forearm points when its hand is at pose. Its bones are as long as in room.js.
 function forearm(pose,shoulder,out){
  wrist.set(0,0,WRIST).applyQuaternion(pose.turn).add(pose.at)
  const upper=.51,lower=.714-WRIST,length=Math.min(along.subVectors(wrist,shoulder).length(),upper+lower-.01),reach=(upper*upper-lower*lower+length*length)/(2*length)
  along.normalize()
  elbow.copy(pose.elbow).projectOnPlane(along).normalize().multiplyScalar(Math.sqrt(Math.max(0,upper*upper-reach*reach))).addScaledVector(along,reach).add(shoulder)
  return out.subVectors(wrist,elbow).normalize()
 }
 // A hand around the grip, palm to the side, in line with its forearm. tilt turns the fingers forward,
 // and closed is from 0 for an open hand to 1.
 function hold(pose,side,t,tilt,shoulder,closed){
  man.worldToLocal(club.localToWorld(onShaft(t,grip)))
  down.copy(DOWN).applyQuaternion(club.quaternion).applyQuaternion(turnBack.copy(man.quaternion).invert())
  facing.set(-side,0,0).projectOnPlane(down).normalize()
  ahead.set(0,0,-1).projectOnPlane(down).projectOnPlane(facing).normalize()
  pose.elbow.set(side*.8,-.5,.6);pose.curl=-.25-1.1*closed;pose.fist=closed;pose.wrist=1
  // Turning the hand moves the forearm, so settle the two in a few steps.
  fingers.subVectors(grip,shoulder).normalize()
  for(let i=0;i<4;i++){
   if(i)forearm(pose,shoulder,fingers)
   face(pose,fingers.addScaledVector(ahead,tilt).normalize(),facing)
   // The grip lies against the palm, just behind the knuckles.
   pose.at.copy(grip).add(offset.set(0,.066,.022).applyQuaternion(pose.turn))
  }
 }
 // The right hand fetches the club, holds it to putt and puts it back.
 function moveRight(hand,shoulder){
  const holding=ease(u,5.72,6.42)-ease(u,DROP+.38,DROP+.9),putting=ease(u,7.4,7.95)-ease(u,HOLED-.1,HOLED+.4)
  if(!holding)return
  // It slides down to make room for the left hand, and loosens to do so.
  hold(pose,1,.84-.08*putting,.2-.5*putting,shoulder,ease(u,6.24,6.46)-ease(u,DROP+.36,DROP+.54))
  pose.curl+=.35*Math.sin(pi*putting)
  mix(hand,pose,holding)
 }
 // The left hand joins it, then raises a fist, finds a ball in his pocket and drops it.
 function moveLeft(hand,shoulder){
  const joined=ease(u,6.9,7.55),cheer=ease(u,HOLED+.08,HOLED+.6),dig=ease(u,HOLED+1.04,POCKET-.03),reach=ease(u,POCKET+.02,DROP-.06),away=ease(u,DROP+.12,DROP+.7)
  if(!joined||away===1)return
  if(cheer<1)hold(pose,-1,.92,-.3,shoulder,ease(u,7.32,7.58))
  if(cheer){
   // Beside his head, pulled down twice.
   const v=u-HOLED-.46,pump=v>0&&v<.72?Math.sin(v*pi/.36)**2:0
   next.at.set(-.27,.2-.17*pump,-.3).add(shoulder)
   face(next,fingers.set(.1,1,-.1),facing.set(.6,0,1));next.elbow.set(-.9,-1,.1);next.curl=-1.45;next.fist=next.wrist=1
   mix(pose,next,cheer)
   // Out in front, because the elbow would snap if his hand came close to the shoulder.
   const out=Math.sin(pi*cheer);pose.at.x-=.12*out;pose.at.z-=.3*out
  }
  if(dig){
   next.at.set(-.35,.02,-.03).applyQuaternion(hips.quaternion).add(hips.position)
   face(next,fingers.set(.12,-1,-.12),facing.set(1,0,0));next.elbow.set(-.8,0,1);next.curl=-.2;next.fist=0;next.wrist=1
   mix(pose,next,dig)
   const out=Math.sin(pi*dig);pose.at.x-=.3*out;pose.at.z-=.3*out
  }
  if(reach){
   // Palm down over the spot, with the ball below it.
   man.worldToLocal(next.at.copy(spot).setY(1.12))
   face(next,fingers.set(.15,-.45,-1),facing.set(0,-1,.45));next.elbow.set(-.8,-.5,.6);next.curl=-.75*(1-ease(u,DROP-.05,DROP+.08))-.1;next.fist=.3*(1-ease(u,DROP-.05,DROP+.08));next.wrist=1
   mix(pose,next,reach)
  }
  mix(hand,pose,joined*(1-away))
 }
 // Takes over a hand from the walk. shoulder and hand are relative to the man.
 function moveHand(side,hand,shoulder){
  if(side>0)moveRight(hand,shoulder)
  else moveLeft(hand,shoulder)
 }

 const place=new V(),release=new V(LANE,1,SPOT)
 // How far the dropped ball is above the green.
 function bounce(t){
  const from=release.y-height(SPOT),fall=Math.sqrt(2*from/GRAVITY)
  if(t<fall)return from-GRAVITY*t*t/2
  t-=fall
  for(const top of BOUNCES){
   const half=Math.sqrt(2*top/GRAVITY)
   if(t<2*half)return top-GRAVITY*(t-half)**2/2
   t-=2*half
  }
  return 0
 }
 // palm is the left one. Call this after the arms have moved.
 function moveBall(palm){
  let isVisible=true
  place.set(LANE,height(SPOT),SPOT)
  if(u>hit&&u<POCKET){
   const over=Math.max(0,u-HOLED)
   place.z=rollTo(u-hit);place.y=height(place.z)-8*over*over
   // Under the bottom of the cup.
   isVisible=!over||place.y>.13
  }else if(u>=POCKET&&u<DROP){
   green.worldToLocal(palm.localToWorld(release.set(0,-.085,-.07)))
   place.copy(release)
  }else if(u>=DROP){
   const lift=bounce(u-DROP),k=clamp(lift/(release.y-place.y),0,1)*(u-DROP<.4?1:0)
   place.set(LANE+(release.x-LANE)*k,place.y+lift,SPOT+(release.z-SPOT)*k)
  }
  ball.visible=isVisible;ball.position.copy(place);ball.rotation.x=(place.z-SPOT)/BALL
  const lift=place.y-height(place.z)
  ballShade.visible=isVisible&&lift>-.02&&lift<.6
  ballShade.position.set(place.x,height(place.z)-BALL+.002,place.z)
  ballShade.scale.setScalar(Math.max(.05,1-1.4*Math.max(0,lift)))
 }

 const look=new V(),turn=new T.Quaternion(),angle=new T.Euler()
 // He looks at the club, the ball, the cup, the ball until it drops, and the spot for the next one.
 function moveHead(){
  const weight=ease(u,5.55,6.2)-ease(u,DROP+.75,DROP+1.4)
  if(!weight)return
  club.localToWorld(onShaft(.85,look))
  look.lerp(spot,ease(u,6.6,7.2))
  look.lerp(cup,ease(u,7.8,8.2)-ease(u,8.5,8.85))
  // His head stays down until the ball is well away.
  if(u>hit)look.lerp(u<HOLED?green.localToWorld(place.set(LANE,height(rollTo(u-hit)),rollTo(u-hit))):cup,ease(u,hit+.22,hit+.8))
  look.lerp(spot,ease(u,HOLED+1.05,HOLED+1.6))
  torso.worldToLocal(look).sub(head.position)
  angle.set(clamp(Math.atan2(look.y,Math.hypot(look.x,look.z)),-.62,.35),1.2*Math.tanh(Math.atan2(-look.x,-look.z)/1.2),0,'YXZ')
  head.quaternion.slerp(turn.setFromEuler(angle),weight)
 }
 return {moveClub,moveHand,moveBall,moveHead}
}
