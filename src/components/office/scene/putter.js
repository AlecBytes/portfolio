import * as T from 'three-office'

// A blade putter in Alec's colors, drawn as it stands behind the ball. The face looks along -x, the toe is
// at -z, and the shaft rises from the heel toward his hands. It is sized to his arms, which are long.
const BASE=new T.Vector3(-.018,.17,.078),RISE=new T.Vector3(0,.94,.35)
// How far the face is in front of the middle.
export const FACE=.05
// The way down the shaft, and a point on it from 0 at the neck to 1 at the butt.
export const DOWN=RISE.clone().normalize().negate()
export const onShaft=(t,out)=>out.copy(RISE).multiplyScalar(t).add(BASE)

export function buildPutter(club,{obj,box,rod,group}){
 const steel=new T.MeshStandardMaterial({color:'#dce4ef',metalness:.32,roughness:.25})
 const rubber=new T.MeshStandardMaterial({color:'#292138',roughness:.85}),purple='#7941ad',mint='!#a5fba5',black='#151524'
 const at=t=>onShaft(t,new T.Vector3()).toArray()
 // Each piece is a cut through the head, stretched from one z to another.
 function milled(points,from,to){
  const cut=new T.Shape(points.map(p=>new T.Vector2(...p))),bevel=.004
  return obj(club,new T.ExtrudeGeometry(cut,{depth:to-from-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:2}),steel,0,0,from+bevel)
 }
 const front=[[-FACE,0],[.052,0]],top=[[-.014,.078],[-FACE,.076]]
 milled([...front,[.052,.022],[-.012,.03],...top],-.145,.145)
 // Extra weight at the toe and the heel, with a hollow between them.
 for(const z of [-.145,.091])milled([...front,[.052,.03],[.02,.062],...top],z,z+.054)
 box(club,purple,-FACE,.038,-.004,.004,.046,.17)
 box(club,mint,.02,.028,0,.062,.004,.011)
 // The neck sets the shaft back a little from the face.
 rod(club,steel,[-.032,.07,.07],[-.032,.135,.07],.017)
 rod(club,steel,[-.032,.13,.07],BASE.toArray(),.017)
 rod(club,black,at(0),at(.035),.0175)
 rod(club,steel,at(.03),at(.64),.0135)
 // The grip is thickest where the upper hand holds it.
 const grip=group(club,...at(.6)),length=RISE.length()*.4
 grip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),DOWN.clone().negate())
 const turned=(color,rows)=>obj(grip,new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y*length)),18),color,0,0,0)
 turned(rubber,[[0,.014],[.02,.02],[.3,.022],[.62,.025],[.86,.028],[.97,.028]])
 turned(purple,[[.05,.0212],[.075,.0215]])
 turned(purple,[[.93,.0288],[.98,.0288],[1.005,.022],[1.005,0]])
 // Easier to click than the thin shaft.
 const hitArea=rod(club,new T.MeshBasicMaterial({visible:false}),at(-.1),at(1.02),.115)
 hitArea.castShadow=hitArea.receiveShadow=false
}
