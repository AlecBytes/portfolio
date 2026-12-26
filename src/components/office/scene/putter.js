import * as T from 'three-office'
import {joinParts} from './join.js'

const pi=Math.PI
// A blade putter in Alec's colors, drawn as it stands behind the ball. The face looks along -x, the toe is
// at -z, and the shaft rises from the heel toward his hands. It is sized to his arms, which are long.
const BASE=new T.Vector3(-.018,.17,.078),RISE=new T.Vector3(0,.94,.35)
// How far the face is in front of the middle.
export const FACE=.05
// The way down the shaft, and a point on it from 0 at the neck to 1 at the butt.
export const DOWN=RISE.clone().normalize().negate()
export const onShaft=(t,out)=>out.copy(RISE).multiplyScalar(t).add(BASE)

// The insert in the face: fine milled lines, and the mark from the sign.
function drawInsert(paint,w,h){
 paint.fillStyle='#6a35a0';paint.fillRect(0,0,w,h)
 paint.lineWidth=1.5
 for(const [shift,color] of [[0,'rgba(38,14,66,.6)'],[1.6,'rgba(206,160,246,.4)']]){
  paint.strokeStyle=color;paint.beginPath()
  for(let y=4;y<h;y+=6){paint.moveTo(0,y+shift);paint.lineTo(w,y+shift)}
  paint.stroke()
 }
 paint.fillStyle='#6a35a0';paint.beginPath();paint.roundRect(w/2-52,14,104,h-28,14);paint.fill()
 paint.fillStyle='#b9f5b9';paint.font='bold 54px sans-serif';paint.textAlign='center';paint.textBaseline='middle';paint.fillText('</>',w/2,h/2+2)
 paint.strokeStyle='rgba(24,8,44,.8)';paint.lineWidth=5;paint.strokeRect(0,0,w,h)
}
// The grip, unrolled with the butt on top: rubber with slanted cuts, a purple cap and a ring at each end.
function drawGrip(paint,w,h){
 paint.fillStyle='#2b233b';paint.fillRect(0,0,w,h)
 for(const [shift,color] of [[0,'rgba(8,4,16,.85)'],[1.5,'rgba(126,108,158,.4)']]){
  paint.strokeStyle=color;paint.lineWidth=2;paint.beginPath()
  for(let y=48,row=0;y<h-54;y+=10,row++)for(let x=0;x<w;x+=16){const from=x+(row%2)*8;paint.moveTo(from,y+shift);paint.lineTo(from+7,y+5+shift)}
  paint.stroke()
 }
 for(const [y,tall] of [[0,30],[36,4],[h-42,12]]){paint.fillStyle='#7941ad';paint.fillRect(0,y,w,tall);paint.fillStyle='rgba(206,160,246,.5)';paint.fillRect(0,y,w,1.5)}
}

export function buildPutter(club,{obj,box,rod,group,texture,anisotropy}){
 // Polished steel mirrors the room, and the milled head is a darker satin.
 const chrome=new T.MeshStandardMaterial({color:'#c6cedb',metalness:.62,roughness:.2}),steel=new T.MeshStandardMaterial({color:'#a3abba',metalness:.5,roughness:.34})
 const mint='!#a5fba5',black='#151524'
 const at=t=>onShaft(t,new T.Vector3()).toArray()
 const picture=(w,h,draw)=>{const [paint,{map}]=texture(w,h);draw(paint,w,h);map.anisotropy=anisotropy;return map}
 // Each piece is a cut through the head, stretched from one z to another.
 function milled(points,from,to,bevel=.004){
  const cut=new T.Shape(points.map(p=>new T.Vector2(...p)))
  return obj(club,new T.ExtrudeGeometry(cut,{depth:to-from-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:3}),steel,0,0,from+bevel)
 }
 const front=[[-FACE,.001],[-FACE+.004,0],[.046,0],[.052,.005]],top=[[-.014,.078],[-FACE,.076]]
 milled([...front,[.052,.02],[-.01,.026],[-.016,.034],...top],-.145,.145)
 // Extra weight at the toe and the heel steps down toward the ends, with a hollow between them.
 for(const s of [-1,1])for(const [from,to,high] of [[.084,.13,.064],[.122,.149,.05]])milled([...front,[.052,.032],[.024,high],[-.02,high+.008],[-FACE+.004,high+.008]],s>0?from:-to,s>0?to:-from,.005)
 const insert=picture(256,96,drawInsert),face=obj(club,new T.PlaneGeometry(.17,.052),new T.MeshStandardMaterial({map:insert,bumpMap:insert,roughness:.4}),-FACE-.0008,.039,-.004)
 face.rotation.y=-pi/2
 box(club,mint,.021,.0245,0,.05,.003,.006)
 // The neck sets the shaft back a little from the face.
 rod(club,steel,[-.032,.07,.07],[-.032,.135,.07],.017)
 rod(club,steel,[-.032,.13,.07],BASE.toArray(),.017)
 // Everything above it turns around the shaft. A profile lists places from 0 to 1 and the radius there.
 const shaft=group(club,...at(0)),length=RISE.length()
 shaft.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),DOWN.clone().negate())
 const turned=(material,rows,around=20)=>obj(shaft,new T.LatheGeometry(rows.map(([t,r])=>new T.Vector2(r,t*length)),around),material,0,0,0)
 turned(black,[[-.004,.0185],[.045,.0165],[.047,.013]])
 turned('#7941ad',[[.028,.0181],[.036,.0179]])
 // Steel shafts widen in steps.
 const steps=[[.04,.0118]]
 for(let i=0;i<6;i++){const t=.13+i*.08,r=.0118+i*.0004;steps.push([t,r],[t+.004,r+.0004])}
 turned(chrome,[...steps,[.64,.0142]])
 // The grip is thickest where the upper hand holds it. Evenly spaced points keep its picture even.
 const profile=[[0,.014],[.02,.02],[.3,.022],[.62,.025],[.86,.028],[.98,.0288],[1,.026]],COUNT=28
 const radius=t=>{const i=Math.max(1,profile.findIndex(([end])=>t<=end)),[a,from]=profile[i-1],[b,to]=profile[i];return T.MathUtils.lerp(from,to,(t-a)/(b-a))}
 const cut=picture(128,512,drawGrip),rubber=new T.MeshStandardMaterial({map:cut,bumpMap:cut,roughness:.8})
 turned(rubber,Array.from({length:COUNT+1},(_,i)=>[.6+.4*i/COUNT,radius(i/COUNT)]),24)
 turned('#7941ad',[[1,.026],[1.004,.02],[1.005,0]])
 joinParts(club,obj)
 // Easier to click than the thin shaft.
 const hitArea=rod(club,new T.MeshBasicMaterial({visible:false}),at(-.1),at(1.02),.115)
 hitArea.castShadow=hitArea.receiveShadow=false
}
