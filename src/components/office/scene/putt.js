import * as T from 'three-office'
import {face,mix,newPose,track} from './stretch.js'
import {DOWN,FACE,onShaft} from './putter.js'
import {HELD,wrap} from './hand.js'
import {BALL,CUP,HOLED as ROLLING,LANE,RETURNED,SPOT,ballAt,height} from './green.js'

// Alec's putts, from the moment he reaches for the club until he lets go of it. He looks at the cup, rocks
// his shoulders and the club as one pendulum, watches the ball drop and follows it back along the track.
// After the last putt he leans the putter on the wall. Times are seconds since the break began, as if he
// putted only once.
const V=T.Vector3,ease=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp,pi=Math.PI

// The angle between his fingers and the shaft, to fetch the club with his thumb up and to putt with it down
// the front of the grip, and how the fingers bend for each.
const FETCH=-1.05,PUTT=.8,FETCHING=wrap(FETCH),PUTTING=wrap(PUTT)

// The swing is an angle around a point between his shoulders. Back is slow and through is quick.
const BACK=[9,9.74],THROUGH=[9.74,10.44],FAR=.17,FINISH=.25,GAP=.014,RADIUS=1.94
const stroke=u=>(FAR+FINISH)*ease(u,...THROUGH)-FAR*ease(u,...BACK)
// The ball leaves when the face has crossed the gap to it.
let hit=THROUGH[0]
while(stroke(hit)<GAP/RADIUS)hit+=.001
const HOLED=hit+ROLLING
// He starts the next swing soon after the ball is back.
const PUTTS=3,AGAIN=hit+RETURNED+.35-BACK[0]
// When the putter is nearly back on the wall, and when he walks off. The ball stops on the spot in between.
const STOW=HOLED+2.6
export const LEAVE=(PUTTS-1)*AGAIN+STOW+1.26

// He bends for the club, straightens a little to follow the ball, and bends for the next putt or the wall.
const lean=[[5.65,0],[6.4,.72],[6.85,.72],[7.55,.63],[HOLED-.75,.63],[HOLED+.1,.45]],crouch=[[5.75,0],[6.5,1],[7,1],[7.6,.6],[HOLED-.75,.6],[HOLED+.1,.45]]
const until=BACK[0]+AGAIN,again={lean:track([...lean,[until-1.6,.45],[until-.5,.63]]),crouch:track([...crouch,[until-1.6,.45],[until-.5,.6]])}
const last={
 lean:track([...lean,[STOW-.95,.45],[STOW-.1,.74],[STOW+.5,.74],[STOW+1.4,0]]),
 crouch:track([...crouch,[STOW-.95,.45],[STOW-.1,1],[STOW+.5,1],[STOW+1.4,0]])
}

export function buildPutt({man,torso,head,green,club,clubShade,ball,ballShade}){
 const restAt=club.position.clone(),restTurn=club.quaternion.clone()
 const spot=green.localToWorld(new V(LANE,height(SPOT),SPOT)),cup=green.localToWorld(new V(LANE,.2,CUP))
 // The face stands just behind the ball, and the cup is along -z.
 const address=new V(spot.x,.061,spot.z+BALL+GAP+FACE),pivot=address.clone().setY(address.y+RADIUS)
 const aim=new T.Quaternion().setFromAxisAngle(new V(0,1,0),-pi/2),sway=new T.Quaternion(),across=new V(1,0,0),arm=new V()
 const golf={lean:0,crouch:0,swing:0}
 // Time within the putt he is on, and when he puts the club away, which is never before the last one.
 let u=0,stow=Infinity
 // Moves the club and returns how the body follows. The body must already stand where it should.
 function moveClub(time){
  const count=clamp(Math.floor((time-BACK[0])/AGAIN),0,PUTTS-1),bend=count===PUTTS-1?last:again
  u=time-count*AGAIN;stow=bend===last?STOW:Infinity
  const carry=ease(u,6.42,7.45)-ease(u,stow-.5,stow+.4),swing=stroke(u)*(1-ease(u,hit+1.15,hit+1.85))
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
  golf.lean=bend.lean(u);golf.crouch=bend.crouch(u);golf.swing=swing
  return golf
 }

 const pose=newPose(),grip=new V(),offset=new V(),down=new V(),ahead=new V(),fingers=new V(),facing=new V(),turnBack=new T.Quaternion()
 // A hand on the grip, palm to the side, with the club across its fingers. putting goes from 0 to fetch
 // the club to 1 to putt, and closed from 0 for an open hand to 1.
 function hold(pose,side,t,putting,closed){
  man.worldToLocal(club.localToWorld(onShaft(t,grip)))
  down.copy(DOWN).applyQuaternion(club.quaternion).applyQuaternion(turnBack.copy(man.quaternion).invert())
  facing.set(-side,0,0).projectOnPlane(down).normalize()
  ahead.set(0,0,-1).projectOnPlane(down).projectOnPlane(facing).normalize()
  const angle=T.MathUtils.lerp(FETCH,PUTT,putting)
  face(pose,fingers.copy(down).multiplyScalar(Math.cos(angle)).addScaledVector(ahead,-Math.sin(angle)),facing)
  pose.at.copy(grip).sub(offset.fromArray(HELD).applyQuaternion(pose.turn))
  pose.elbow.set(side*.8,-.5,.6);pose.curl=-.2*(1-closed)
  pose.bends.forEach((_,i)=>{pose.bends[i]=T.MathUtils.lerp(FETCHING[i],PUTTING[i],putting)*closed})
 }
 // The right hand fetches the club, holds it to putt and puts it back.
 function moveRight(hand){
  const holding=ease(u,5.72,6.42)-ease(u,stow+.38,stow+.9),putting=ease(u,6.75,7.45)-ease(u,stow-.5,stow+.1)
  if(!holding)return
  // It slides down to make room for the left hand, and opens to turn around the shaft.
  hold(pose,1,.86-.11*putting,putting,(ease(u,6.24,6.46)-ease(u,stow+.36,stow+.54))*(1-.6*Math.sin(pi*putting)))
  mix(hand,pose,holding)
 }
 // The left hand joins it, and drops to his side before he puts the club away.
 function moveLeft(hand){
  const holding=ease(u,6.9,7.55)-ease(u,stow-1.7,stow-.8)
  if(!holding)return
  hold(pose,-1,.89,1,ease(u,7.32,7.58)-ease(u,stow-1.75,stow-1.5))
  mix(hand,pose,holding)
 }
 // Takes over a hand from the walk. It is relative to the man.
 function moveHand(side,hand){
  if(side>0)moveRight(hand)
  else moveLeft(hand)
 }

 const place=new V()
 function moveBall(){
  const size=ballAt(u-hit,place,ball.quaternion)
  ball.position.copy(place)
  ballShade.visible=size>0
  ballShade.position.copy(place).y-=BALL-.003
  ballShade.scale.setScalar(size)
 }

 const look=new V(),turn=new T.Quaternion(),angle=new T.Euler()
 // He looks at the club, the ball, the cup, and the ball until it is back.
 function moveHead(){
  const weight=ease(u,5.55,6.2)-ease(u,stow+.75,stow+1.4)
  if(!weight)return
  club.localToWorld(onShaft(.85,look))
  look.lerp(spot,ease(u,6.6,7.2))
  look.lerp(cup,ease(u,7.8,8.2)-ease(u,8.5,8.85))
  // His head stays down until the ball is well away.
  if(u>hit)look.lerp(green.localToWorld(place.copy(ball.position)),ease(u,hit+.22,hit+.8))
  torso.worldToLocal(look).sub(head.position)
  angle.set(clamp(Math.atan2(look.y,Math.hypot(look.x,look.z)),-.62,.35),1.2*Math.tanh(Math.atan2(-look.x,-look.z)/1.2),0,'YXZ')
  head.quaternion.slerp(turn.setFromEuler(angle),weight)
 }
 return {moveClub,moveHand,moveBall,moveHead}
}
