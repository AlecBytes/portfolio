// A right hand, palm down, reaching toward -Z. The left hand is its mirror image.
// Each row of the palm is how far forward it is, then its half width, underside and top.
const PALM=[[-.16,.026,-.02,.02],[-.115,.04,-.033,.032],[-.06,.049,-.036,.037],[-.01,.067,-.036,.039],[.035,.081,-.034,.037],[.066,.08,-.03,.031],[.088,.066,-.02,.019]]
// From the index finger out: where it starts, its length and its thickness.
const FINGERS=[[-.057,.95,1],[-.019,1.04,1.03],[.02,.98,.98],[.056,.8,.86]]

// Returns the four fingers, which bend at the knuckle. The end of each, in userData.tip, bends too.
export function buildHand(palm,{group,obj,sculpt,strand,joint,skin}){
 sculpt(palm,skin,PALM.map(([forward,width,under,top])=>[forward,width,under,top,0,.85]),18).rotation.x=-Math.PI/2
 obj(palm,strand([[-.036,-.002,.045],[-.078,-.013,.008],[-.098,-.027,-.034],[-.097,-.043,-.07]],[.026,.028,.021,.018,.015],10),skin,0,0,0)
 obj(palm,joint,skin,-.097,-.043,-.07,.015,.015,.015)
 return FINGERS.map(([x,length,thickness])=>{
  const finger=group(palm,x,.004,-.062)
  finger.rotation.y=-x*1.6
  const at=(y,z)=>[0,y,z*length],end=at(-.06,-.1)
  const bend=at(-.001,-.052),fromBend=point=>[0,point[1]-bend[1],point[2]-bend[2]],tip=finger.userData.tip=group(finger,...bend)
  obj(finger,strand([at(-.004,.02),at(.004,-.02),bend],[.02,.0205,.018].map(r=>r*thickness),10),skin,0,0,0)
  obj(tip,joint,skin,0,0,0,.018*thickness,.018*thickness,.018*thickness)
  obj(tip,strand([[0,0,0],fromBend(at(-.028,-.089)),fromBend(end)],[.018,.0165,.0145].map(r=>r*thickness),10),skin,0,0,0)
  obj(tip,joint,skin,...fromBend(end),.0145*thickness,.0145*thickness,.0145*thickness)
  return finger
 })
}
