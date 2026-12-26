import * as T from 'three-office'

// One stretch break. Alec pushes the chair back with his arms and legs, stands with his hands on his
// thighs, reaches up with his fingers laced, lets his arms fall open and sits down the way he got up.
export const STRETCH=9.7
// How far he pushes the chair back, how much further it rolls as he leaves the seat, and where he
// stands between it and the desk. AHEAD is how far that is in front of the chair he pushed.
const SEAT=.32,PUSH=.5,SLIP=.2
// For a putt it rolls on, so that his hands clear its arms as he walks past.
const CLEAR=.22
export const STAND_Z=.44,AHEAD=SEAT+PUSH-STAND_Z
const V=T.Vector3,ease=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp,pi=Math.PI

// Getting out of the chair takes 2.73 seconds. v counts from the nearer end of the break, so sitting
// down plays it backward. A putt starts and ends with the same moves, but for the chair.
export function chairMoves(v,isPutt){
 const shift=ease(v,1.5,2.55),seat=SEAT+PUSH*ease(v,.36,1.5)
 return {free:ease(v,0,.42),seat,chair:seat+SLIP*ease(v,1.55,2.05)+(isPutt?CLEAR*ease(v,1.75,2.6):0),off:ease(v,1.06,1.62),rise:ease(v,1.68,2.73),shift,lean:4*shift*(1-shift),stand:ease(v,2.02,2.73),
  // His back presses into the chair as he pushes.
  press:ease(v,.3,.7)-ease(v,1.1,1.6),
  // His feet stay down until his legs are nearly straight. Then he tucks in the right and the left.
  tuck:{[-1]:ease(v,1.02,1.5),1:ease(v,.84,1.32)}}
}
// The part on his feet, from 0 to STRETCH. sway leans to one side, then the other.
export function reachMoves(u){
 return {join:ease(u,2.6,3.2),lift:ease(u,2.9,4.15),up:ease(u,3.3,4.2)-ease(u,5.75,6.6),
  part:ease(u,5.65,6.2),open:ease(u,5.75,6.97),drop:ease(u,6.35,6.97),
  sway:ease(u,4.15,4.75)-2*ease(u,4.85,5.55)+ease(u,5.55,6.05)}
}
export const noReach=reachMoves(0)

// Height and depth of the laced hands from the shoulders: past the belt, the chest and the face to
// above the head.
const RAISE=new T.CatmullRomCurve3([[0,-.66,-.42],[0,-.2,-.52],[0,.34,-.62],[0,.84,-.4],[0,1.09,-.1]].map(a=>new V(...a)))
// The desk's front edge in the room, and how high a palm rests on it.
const EDGE=-.185,DESK_TOP=1.18

// A palm's place, its turn, the way its elbow points and how far its fingers bend. bends adds to
// that for each knuckle and middle joint in turn.
export const newPose=()=>({at:new V(),turn:new T.Quaternion(),elbow:new V(),curl:0,bends:new Array(8).fill(0)})
export function mix(pose,other,k){
 pose.at.lerp(other.at,k);pose.turn.slerp(other.turn,k);pose.elbow.lerp(other.elbow,k);pose.curl=lerp(pose.curl,other.curl,k);other.bends.forEach((bend,i)=>{pose.bends[i]=lerp(pose.bends[i],bend,k)});
}
const x=new V(),y=new V(),z=new V(),basis=new T.Matrix4()
// Turn a palm by where its fingers point and which way it faces.
export function face(pose,fingers,facing){
 z.copy(fingers).normalize().negate()
 y.copy(facing).negate().projectOnPlane(z).normalize()
 pose.turn.setFromRotationMatrix(basis.makeBasis(x.crossVectors(y,z),y,z))
}

// Moves one hand through a break. hip and knee are the ends of the thigh below it.
export function buildBreakHand(side,{man,torso,hip,knee}){
 const hand=newPose(),desk=newPose(),thigh=newPose(),hang=newPose(),laced=newPose(),wide=newPose()
 const fingers=new V(),facing=new V(),along=new V()
 // Starts from the pose at the keyboard and returns the new one.
 return (palm,elbow,shoulder,{free,off,stand,reach,g})=>{
  hand.at.copy(palm.position);hand.turn.copy(palm.quaternion);hand.elbow.copy(elbow);hand.curl=0;hand.bends.fill(0)
  if(!free)return hand
  // The desk stays put while the chair rolls away from it.
  desk.at.set(side*.43,DESK_TOP,EDGE-.085-man.position.z)
  face(desk,fingers.set(-side*.12,0,-1),facing.set(0,-1,0))
  desk.elbow.set(side*.7,-1,.5);desk.curl=.04
  mix(hand,desk,free);hand.at.y+=.05*Math.sin(pi*free)
  if(off){
   along.subVectors(knee,hip).normalize()
   facing.set(0,.6,-.8).projectOnPlane(along).normalize()
   thigh.at.lerpVectors(hip,knee,.72).addScaledVector(facing,.178);thigh.at.x+=side*.035
   face(thigh,fingers.copy(along).setX(along.x-side*.22),facing.negate())
   thigh.elbow.set(side*.9,-.3,.8);thigh.curl=-.22
   mix(hand,thigh,off)
   // Up and over the edge of the desk.
   hand.at.y+=.13*Math.sin(pi*off)
  }
  if(stand){
   // Walking, the arm swings from the shoulder and bends as it comes forward.
   const swing=(g?.walk?.swing[side]??0)*(g?.walk?.pace??0),ahead=Math.max(0,swing)
   const angle=.15+(swing>0?.52:.4)*swing,length=1.133-.1*ahead,wrist=angle+.35*ahead
   hang.at.set(shoulder.x+side*(.135-.05*ahead),shoulder.y-length*Math.cos(angle),shoulder.z-length*Math.sin(angle))
   face(hang,fingers.set(-side*.12*ahead,-Math.cos(wrist),-Math.sin(wrist)),facing.set(-side,0,.4))
   hang.elbow.set(side*.3,0,1);hang.curl=-.32
   mix(hand,hang,stand)
  }
  const {join,lift,part,open,drop}=reach
  if(join&&drop<1){
   // The laced palms start face down, turn out in front of the face and end up facing the ceiling.
   RAISE.getPoint(lift,laced.at)
   laced.at.x=-side*.255;laced.at.z+=side*.0095
   laced.at.applyQuaternion(torso.quaternion).add(shoulder)
   const turn=pi*ease(lift,.12,.85)
   face(laced,fingers.set(-side,0,0).applyQuaternion(torso.quaternion),facing.set(0,-Math.cos(turn),-Math.sin(turn)).applyQuaternion(torso.quaternion))
   laced.elbow.set(side,-.7*(1-lift),.3-.6*lift);laced.curl=-.12
   if(part){
    // Each arm falls in an arc at its own side.
    const angle=lerp(1.36,-1.34,open),out=Math.cos(angle),up=Math.sin(angle)
    wide.at.set(side*1.16*out,1.16*up,-.2).add(shoulder)
    face(wide,fingers.set(side*out,up,-.15),facing.set(side*up,-out,-.25*out))
    wide.elbow.set(side*.2,-.5,.9);wide.curl=-.12
    mix(laced,wide,part)
   }
   mix(hand,laced,join*(1-drop))
   // Around the front of the shirt, not through it.
   if(!part)hand.at.z-=.1*Math.sin(pi*join)
  }
  return hand
 }
}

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
