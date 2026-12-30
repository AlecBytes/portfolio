import * as T from 'three-office'
import {face,mix,newPose} from './stretch.js'
import {THUMB} from './hand.js'
import {games,newPad} from './games/index.js'

// Alec takes a break from work to play a game on the monitor. He leans over the desk for the controller,
// lifts it off its dock, takes it in both hands, rolls back a little and plays. Putting it back plays the
// same moves backward, so a change of mind turns around from wherever his hands are. The game says what he
// does with the controller, in its pad. Times are seconds since he let go of the keyboard.
const V=T.Vector3,Q=T.Quaternion,ease=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp,clamp=T.MathUtils.clamp,pi=Math.PI
const TAKEN=4.1
// How far he rolls back, and how long it takes to lay the controller in his lap when he needs his hands.
const BACK=.26,LAP=.7
// The middle of the controller, from the origin that it has on the dock, in the units of the room.
const MIDDLE=new V(0,.142,0)
const turned=(x,y,z)=>new Q().setFromEuler(new T.Euler(x,y,z))
// Where he holds it to play, on its way there and in his lap, from his seat.
const PLAY=new V(0,1.41,-.6),PASS=new V(.13,1.57,-.76),LAID=new V(0,1.1,-.31)
const playTurn=turned(-1.02,0,0),lapTurn=turned(-1.5,0,0)

// How a hand holds the controller, from its middle. x points out to the side of that hand, y to the top
// edge and z out of the face. First where the palm is, then where the fingers point and the palm faces.
const grip=(side,at,fingers,facing,curl,bends)=>{
 const pose=newPose(),mirror=([x,y,z])=>new V(side*x,y,z)
 pose.at.copy(mirror(at));face(pose,mirror(fingers),mirror(facing));pose.curl=curl
 bends.forEach((bend,i)=>{pose.bends[i]=bend})
 return pose
}
// He picks it up by its side, and plays with his index finger over the top edge and the rest behind.
const TAKE=[[.205,-.005,.03],[-.12,.1,-1],[-1,0,-.05],-.35,[-.25,-.5,-.3,-.55,-.3,-.55,-.3,-.5]]
const HOLD=[[.196,-.012,-.043],[-.2,1,-.12],[-.93,-.1,-.36],-.3,[-.3,-.75,-.75,-1,-.85,-1,-.85,-1]]

// onChange runs when a game has loaded, onChoice when a visitor starts or stops one, and onEnd when the
// controller is back on its dock.
export function buildGaming({man,torso,head,dock,controller,onChange,onChoice,onEnd}){
 const {body,sticks,buttons,at:onFace}=controller,scale=dock.scale.x
 // While he has it, the controller moves on its own, away from the dock.
 const home={at:new V(),turn:new Q()},room=dock.parent
 dock.updateMatrixWorld()
 room.attach(body)
 home.at.copy(body.position);home.turn.copy(body.quaternion)

 let time=0,goal=0,lap=0,game=null,loading=null,started=false,isAuto=false,wasChosen=false,next=0,version=0,sway=0,clock=0
 const still=newPad(),padNow=()=>game?.pad??still
 const step=(a,b)=>ease(time,a,b)
 const isOut=()=>time>0||goal>0

 function load(){
  if(loading)return loading
  const {load:file}=games[next%games.length]
  return loading=file().then(({createGame})=>{game=createGame();version++;onChange();return true}).catch(error=>{
   // Without the game he puts the controller back, and a later try loads it again.
   console.warn('The game could not load.',error)
   loading=null;setPlaying(false);onChange()
   return false
  })
 }
 // byHimself is for a break that no visitor asked for. He plays one short round, and it waits while the
 // room is paused. A visitor who asks for a game meanwhile takes it over.
 function setPlaying(value,byHimself=false){
  goal=value?TAKEN:0;isAuto=byHimself
  if(value)load()
  const isChosen=value&&!isAuto
  if(isChosen!==wasChosen){wasChosen=isChosen;onChoice(isChosen)}
 }
 // isFree is false while he is up or busy with his headphones. needsHands asks him to lay the controller
 // in his lap. The moves go on while the room is paused, because a visitor asked for them, but the game waits.
 function advance(delta,motionOn,{isFree,needsHands}){
  if(!isOut()||isAuto&&!motionOn)return
  if(time===TAKEN&&(lap>0||needsHands)){
   lap=clamp(lap+(needsHands?delta:-delta)/LAP,0,1)
  }else if(time>0||isFree){
   if(time!==goal)version++
   time+=clamp(goal-time,-delta,delta)
   if(time===0&&goal===0){
    // Back on the dock. The next game is due the next time, unless this one never loaded.
    if(game&&games.length>1){game=null;loading=null;next++}
    else game?.reset()
    started=false;sway=0
    onEnd()
   }
  }
  const isPlaying=time===TAKEN&&lap===0&&goal===TAKEN
  if(isPlaying&&!started&&game&&motionOn){started=true;game.start(isAuto)}
  if(motionOn&&game&&time>SHOWN[0]&&(isPlaying||!started)){
   game.step(Math.min(.1,delta));clock+=delta;version++
  }
  if(isAuto&&goal&&game?.isOver())goal=0
  if(motionOn)sway+=(padNow().steer*hands()-sway)*Math.min(1,delta*5)
 }
 // When the picture on the monitor changes.
 const SHOWN=[2.35,2.95]
 // How far he is into playing. His hands calm down as he puts the controller away.
 const hands=()=>step(3.3,TAKEN)*(1-ease(lap,0,.4))

 // What his seat, hips and shoulders add to sitting at the keyboard.
 const moves={back:0,up:0,ahead:0,side:0,lean:0,twist:0,roll:0,busy:0}
 function moveBody(){
  const reach=step(.25,1.2)-step(1.45,2.5),k=hands(),{thrill,jolt,cheer}=padNow()
  const shake=jolt*k*Math.sin(clock*47)
  moves.back=BACK*(step(2.55,3.6)-ease(lap,.2,1))
  moves.up=.2*reach;moves.ahead=.28*reach;moves.side=.13*reach
  // He pushes off with his feet to roll, sits up to play, leans in when it gets tight and back to boost.
  const push=step(2.5,2.95)-step(3.1,3.7)
  moves.lean=.7*reach-.05*push+k*(-.03+.085*thrill-.07*cheer+.004*Math.sin(clock*1.9))+.006*shake
  moves.twist=.5*reach-.05*sway
  moves.roll=-.085*sway+.01*shake
  moves.busy=step(.02,.4)
  return moves
 }

 const pose={at:new V(),turn:new Q()},path=new T.CatmullRomCurve3([new V(),new V(),new V(),new V()]),offset=new V(),spin=new Q(),angle=new T.Euler()
 // Call after his body has moved.
 function moveController(){
  const {position:seat}=man,[dockAt,lifted,passed,held]=path.points,go=step(1.4,2.95),k=hands(),{steer,lift,gas,brake,button,press,jolt,cheer}=padNow()
  dockAt.copy(MIDDLE).applyQuaternion(home.turn).add(home.at)
  // Up out of the dock and toward him, clear of the monitor.
  lifted.copy(dockAt);lifted.y+=.17;lifted.z+=.2
  passed.copy(PASS).add(seat);held.copy(PLAY).add(seat)
  path.getPoint(go,pose.at)
  pose.turn.slerpQuaternions(home.turn,playTurn,ease(go,.05,.85))
  if(k){
   // It turns like a wheel, follows his shoulders and shakes when the game does.
   const shake=jolt*Math.sin(clock*53)*.007
   pose.at.x+=k*(.035*sway+.02*steer);pose.at.y+=k*(.012*Math.abs(sway)+.2*cheer+.01*(gas-brake)+shake+.004*Math.sin(clock*1.9));pose.at.z-=k*.03*cheer
   pose.turn.multiply(spin.setFromEuler(angle.set(k*(.05*(brake-gas)+.35*cheer),k*.1*steer,-k*(.13*steer+.16*sway)+shake)))
  }
  if(lap){
   const down=ease(lap,0,1)
   pose.at.lerp(offset.copy(LAID).add(seat),down);pose.turn.slerp(lapTurn,down)
  }
  if(time===0){body.position.copy(home.at);body.quaternion.copy(home.turn)}
  else{body.quaternion.copy(pose.turn);body.position.copy(pose.at).sub(offset.copy(MIDDLE).applyQuaternion(pose.turn))}
  // He steers with the left stick. Sticks and buttons follow his thumbs.
  sticks[0].rotation.set(-.32*lift*k,.42*steer*k,0)
  for(const letter in buttons)buttons[letter].position.z=onFace(0,0)[2]-(letter===button?.0065*press*k:0)
  body.updateMatrixWorld()
 }

 const grabs={},base=new V(),rest=new V(),reachTo=new V(),target=new V(),unturn=new Q(),aim=new Q()
 for(const side of [-1,1])grabs[side]={take:grip(side,...TAKE),hold:grip(side,...HOLD),now:newPose(),brace:newPose(),thumb:new V(0,0,.05)}
 // A point on the face of the controller, above it by some height, from the middle in room units.
 const onTop=(x,y,above,point)=>point.fromArray(onFace(x,y)).multiplyScalar(scale).add(offset.set(0,0,above)).sub(MIDDLE)
 const LETTERS={a:[732,220],b:[796,167],x:[671,162],y:[734,112]}
 const inFront=new V(),palmDown=new V(0,-1,0)
 // Takes over a hand from the keyboard. It is relative to the man. letGo frees it for the headphones.
 function moveHand(side,hand,letGo){
  if(time===0)return
  const {take,hold,now,brace}=grabs[side]
  const place=(from,to)=>{
   to.at.copy(from.at).applyQuaternion(pose.turn).add(pose.at).sub(man.position)
   to.turn.multiplyQuaternions(pose.turn,from.turn)
   to.curl=from.curl;from.bends.forEach((bend,i)=>{to.bends[i]=bend})
  }
  if(side>0){
   const reach=step(.28,1.2),held=reach*(1-letGo)
   // The fingers stay open until they are around it, and move to the triggers as the left hand helps.
   place(take,now)
   const close=step(1.12,1.38)
   now.curl*=close;now.bends.forEach((bend,i)=>{now.bends[i]=bend*close})
   now.elbow.set(.7,-.6,.2)
   if(time>2.1){place(hold,brace);brace.elbow.set(.62,-1,.3);mix(now,brace,step(2.2,2.95))}
   mix(hand,now,held)
   // Over the keyboard and the mouse.
   hand.at.y+=.1*Math.sin(pi*reach)
  }else{
   const lean=step(.3,.95)-step(1.75,2.5),join=step(2,2.75)
   if(lean){
    // His left palm carries his weight on the desk pad, between the keyboard and the mouse.
    brace.at.set(-1.18,1.185,-.43).sub(man.position);face(brace,inFront.set(.1,0,-1),palmDown)
    brace.elbow.set(-.8,-.5,.3);brace.curl=.03;brace.bends.fill(0)
    mix(hand,brace,lean)
    hand.at.y+=.07*Math.sin(pi*lean)
   }
   place(hold,now);now.elbow.set(-.62,-1,.3)
   mix(hand,now,join*(1-letGo))
  }
  // Triggers pull with the index fingers.
  const {gas,brake}=padNow(),pull=(side>0?gas:brake)*hands()
  hand.bends[0]-=.12*pull;hand.bends[1]-=.28*pull
 }
 // Reaches with a thumb to the stick or a button. Its length gives a little, as a bent thumb would.
 const [ROOT,TIP]=THUMB.map(point=>new V(...point)),LONG=TIP.clone().sub(ROOT)
 const direct=LONG.clone().normalize()
 function moveThumb(side,thumb,delta,letGo){
  const {hold,thumb:spot}=grabs[side],k=(side>0?step(2.3,2.95):step(2.3,2.85))*(1-letGo)
  if(!k){thumb.quaternion.identity();thumb.scale.setScalar(1);return}
  const {steer,lift,button,press}=padNow(),play=hands()
  if(side<0){
   onTop(227,155,.036,target)
   target.x+=.02*steer*play;target.y+=.016*lift*play;target.z-=.004*Math.abs(steer)*play
  }else{
   // Between presses it waits over A.
   const [x,y]=LETTERS[button]??[738,205]
   onTop(x,y,.02+.016*(1-press*play),target)
  }
  spot.lerp(target,Math.min(1,delta*22))
  if(delta===0)spot.copy(target)
  rest.copy(spot).sub(hold.at).applyQuaternion(unturn.copy(hold.turn).invert());rest.x*=side
  reachTo.subVectors(rest,ROOT)
  const long=clamp(reachTo.length()/LONG.length(),.8,1.22)
  thumb.quaternion.identity().slerp(aim.setFromUnitVectors(direct,reachTo.normalize()),k)
  thumb.scale.setScalar(lerp(1,long,k))
 }

 const look=new V(),screen=new V(-.69,1.97,-1.72),turn=new Q()
 // He looks at the controller, then at the road and into the bends.
 function moveHead(){
  const weight=step(.05,.5)
  if(!weight)return
  const k=hands(),{thrill,jolt,cheer}=padNow()
  look.copy(pose.at).lerp(base.copy(screen),step(1.9,2.7)*(1-ease(lap,0,.4)*.8))
  look.x+=.35*sway*k
  torso.updateWorldMatrix(true,false)
  torso.worldToLocal(look).sub(head.position)
  angle.set(clamp(Math.atan2(look.y,Math.hypot(look.x,look.z)),-.62,.35)+k*(.05*cheer-.03*thrill+.012*jolt*Math.sin(clock*41)+.012*Math.sin(clock*1.3)),1.1*Math.tanh(Math.atan2(-look.x,-look.z)/1.1),-.07*sway*k,'YXZ')
  head.rotation.z=0
  head.quaternion.slerp(turn.setFromEuler(angle),weight)
  angle.order='XYZ'
 }

 return {
  setPlaying,load,advance,moveBody,moveController,moveHand,moveThumb,moveHead,isOut,
  isPlaying:()=>goal>0,
  isReady:()=>game!==null,
  isByHimself:()=>isAuto&&goal>0,
  // He has the controller, or is on his way to it or back.
  isBusy:()=>time>0,
  // Between the dock and his hands, or on the way to his lap, because a visitor asked.
  isMoving:()=>!isAuto&&(time!==goal||lap>0),
  // His hands are free for the headphones.
  areHandsFree:()=>time===0||lap===1,
  // How much of the monitor shows the game, and a number that changes with its picture.
  shown:()=>game?step(...SHOWN):0,
  version:()=>version,
  glow:()=>games[next%games.length].glow,
  draw(c,isPaused){
   game.draw(c)
   if(!isPaused||time<TAKEN)return
   c.save();c.fillStyle='rgba(16,5,40,.7)';c.fillRect(0,0,1024,384)
   c.fillStyle='#fff';for(const x of [-34,12])c.fillRect(512+x,120,22,74)
   c.font='bold 40px "Trebuchet MS", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PAUSED',512,240);c.restore()
  },
 }
}
