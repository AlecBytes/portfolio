// A right hand, palm down, reaching toward -Z. The left hand is its mirror image.
// Each row of the palm is how far forward it is, then its half width, underside and top.
const PALM=[[-.115,.04,-.033,.032],[-.06,.049,-.036,.037],[-.01,.067,-.036,.039],[.035,.081,-.034,.037],[.066,.08,-.03,.031],[.088,.066,-.02,.019]]
// From the index finger out: where it starts, its length and its thickness.
const FINGERS=[[-.057,.95,1],[-.019,1.04,1.03],[.02,.98,.98],[.056,.8,.86]]

// How far the wrist is behind the middle of the palm. The forearm ends there.
export const WRIST=.11
// Where a handle lies in the hand, against the pads below the knuckles, and how thick it is.
const KNUCKLE=-.062,HANDLE=.027
export const HELD=[0,-.034-HANDLE,-.056]
// How far each finger bends to rest on that handle: at the knuckle, then at its middle, in turn. angle is
// between the fingers and the handle. Across the fingers, a hand holds it without making a fist.
export function wrap(angle){
 const [,down,forward]=HELD,sin=Math.sin(angle),cos=Math.cos(angle)
 return FINGERS.flatMap(([x,length,thickness])=>{
  let y=.004,z=KNUCKLE,turn=0
  return [.052,.05].map(part=>{
   const before=turn,isClear=a=>[.35,.7,1].every(k=>{
    const py=y-Math.sin(a)*part*length*k-down,pz=z-Math.cos(a)*part*length*k-forward
    return Math.hypot(py,pz*sin-x*cos)>HANDLE+.0165*thickness
   })
   while(turn-before<1.45&&isClear(turn+.02))turn+=.02
   y-=Math.sin(turn)*part*length;z-=Math.cos(turn)*part*length
   return before-turn
  })
 })
}
// Where the thumb starts and ends. It turns around its start.
export const THUMB=[[-.036,-.002,.045],[-.097,-.043,-.07]]
// Returns the four fingers, which bend at the knuckle. The end of each, in userData.tip, bends too. The
// thumb is in fingers.thumb.
export function buildHand(palm,{group,obj,sculpt,strand,joint,skin}){
 sculpt(palm,skin,PALM.map(([forward,width,under,top])=>[forward,width,under,top,0,.85]),18).rotation.x=-Math.PI/2
 const [root,end]=THUMB,thumb=group(palm,...root),fromRoot=point=>point.map((v,i)=>v-root[i])
 obj(thumb,strand([root,[-.078,-.013,.008],[-.098,-.027,-.034],end].map(fromRoot),[.026,.028,.021,.018,.015],10),skin,0,0,0)
 obj(thumb,joint,skin,...fromRoot(end),.015,.015,.015)
 obj(palm,joint,skin,0,0,WRIST,.041,.036,.041)
 const fingers=FINGERS.map(([x,length,thickness])=>{
  const finger=group(palm,x,.004,KNUCKLE)
  finger.rotation.y=-x*1.6
  const at=(y,z)=>[0,y,z*length],end=at(-.06,-.1)
  const bend=at(-.001,-.052),fromBend=point=>[0,point[1]-bend[1],point[2]-bend[2]],tip=finger.userData.tip=group(finger,...bend)
  obj(finger,strand([at(-.004,.02),at(.004,-.02),bend],[.02,.0205,.018].map(r=>r*thickness),10),skin,0,0,0)
  obj(tip,joint,skin,0,0,0,.018*thickness,.018*thickness,.018*thickness)
  obj(tip,strand([[0,0,0],fromBend(at(-.028,-.089)),fromBend(end)],[.018,.0165,.0145].map(r=>r*thickness),10),skin,0,0,0)
  obj(tip,joint,skin,...fromBend(end),.0145*thickness,.0145*thickness,.0145*thickness)
  return finger
 })
 fingers.thumb=thumb
 return fingers
}
