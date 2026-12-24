import * as T from 'three-office'
// A graphite Logitech POP Mouse, wheel end toward -Z. Its paint is bluish so that it looks grey
// under the warm desk lamp. The desk mat is .0375 below the origin, and the top stays under .067 so
// a hand can rest on it. The drawing on top follows a plan view that is 172 wide and 306 long,
// centered on (0,0) with the wheel end up.
export function buildPopMouse(mouse,{obj,texture}){
const pi=Math.PI,S=.3/306,COUNT=72,RIM=-.01
const cover=new T.MeshStandardMaterial({color:'#637380',roughness:.5}),under=new T.MeshStandardMaterial({color:'#434d57',roughness:.6})
const gap=new T.MeshStandardMaterial({color:'#141416',roughness:.7}),wheel=new T.MeshStandardMaterial({color:'#3d464f',roughness:.4})
// Straight sides between two half circles.
const edge=Array.from({length:COUNT},(_,i)=>{
 const a=(i+.5)/COUNT*2*pi
 return [86*S*Math.cos(a),(86*Math.sin(a)+67*Math.sign(Math.sin(a)))*S]
})
const top=r=>RIM+.076*(1-r**2.5)**.55
// Each ring is [scale,height], from the rim inward.
function dome(rings,isTop,color){
 const vertices=[],uv=[],index=[]
 rings.forEach(([r,y],j)=>edge.forEach(([x,z],i)=>{
  vertices.push(x*r,y,z*r);uv.push(.5+x*r/S/180,.5-z*r/S/314)
  if(!j)return
  const a=(j-1)*COUNT+i,b=(j-1)*COUNT+(i+1)%COUNT,c=a+COUNT,d=b+COUNT
  index.push(...(isTop?[a,c,b,b,c,d]:[a,b,c,b,d,c]))
 }))
 const surface=new T.BufferGeometry()
 surface.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 surface.setIndex(index);surface.computeVertexNormals()
 return obj(mouse,surface,color,0,0,0)
}

const [paint,{map}]=texture(360,628)
paint.scale(2,2);paint.translate(90,157)
paint.fillStyle='#637380';paint.fillRect(-90,-157,180,314)
const pill=(w,h,y,color)=>{paint.fillStyle=color;paint.beginPath();paint.roundRect(-w/2,y-h/2,w,h,w/2);paint.fill()}
// The split between the buttons, and the inset panel around the wheel.
paint.fillStyle='#141416';paint.fillRect(-1.6,-157,3.2,42);paint.fillRect(-1.6,-4,3.2,44)
pill(70,134,-60,'#768898');pill(60,124,-60,'#141416');pill(54,118,-60,'#4d5963');pill(36,64,-80,'#1b1b1e')
paint.strokeStyle='#c2d2de';paint.lineWidth=4;paint.beginPath();paint.arc(0,-27,8.5,0,2*pi);paint.stroke()
paint.fillStyle='#c2d2de';paint.font='600 25px "Trebuchet MS", sans-serif';paint.textAlign='center';paint.textBaseline='middle';paint.fillText('logi',0,84)
map.needsUpdate=true;map.anisotropy=8

const printed=new T.MeshStandardMaterial({map,roughness:.5})
dome([1,.985,.955,.91,.85,.77,.66,.52,.36,.18,0].map(r=>[r,top(r)]),true,printed)
dome([[.985,RIM+.002],[.985,RIM-.004]],false,gap)
dome([[1,RIM-.003],[.985,-.02],[.94,-.029],[.86,-.036],[0,-.036]],false,under)
// The rim's underside, so the seam reads as a gap from low angles.
dome([[1,RIM],[.98,RIM]],false,cover)
const roller=obj(mouse,new T.SphereGeometry(1,20,14),wheel,0,top(.53)-.001,-80*S,.0155,.0125,.0285)
roller.castShadow=false
}
