import * as T from 'three-office'
// A long tower that holds up the left end of the desk. Fans in the front pull air in, and the whole left
// side is glass. The parts hang on the right wall, because the opening view looks at it through the glass.
// Air cools the graphics card, and liquid from a reservoir cools the processor.
// The parent's origin is the middle of the front edge on the floor. The case runs back along -z.
export function buildComputer(parent,{obj,box,cyl,group,texture}){
const pi=Math.PI,WIDTH=.68,HEIGHT=.952,DEPTH=1.56,FLOOR=.125,CEILING=.9
const shell=new T.MeshStandardMaterial({color:'#ece4f4',roughness:.42}),trim=new T.MeshStandardMaterial({color:'#b9afcf',roughness:.35,metalness:.25})
const black=new T.MeshStandardMaterial({color:'#15121f',roughness:.45}),graphite=new T.MeshStandardMaterial({color:'#2e2841',roughness:.5})
const violet=new T.MeshBasicMaterial({color:'#c07aff'}),mint=new T.MeshBasicMaterial({color:'#a5fba5'})
// The desk already shades everything in here, so only the shell needs to cast a shadow.
const part=(...o)=>{const mesh=obj(...o);mesh.castShadow=false;return mesh}
const slab=(...o)=>{const mesh=box(...o);mesh.castShadow=false;return mesh}
const disk=(p,c,x,y,z,r,h)=>{const mesh=cyl(p,c,x,y,z,r,h);mesh.rotation.x=pi/2;mesh.castShadow=false;return mesh}
const plane=new T.PlaneGeometry()

// Rounded top and base, a solid right side and back, and posts at both ends of the glass.
function plate(height){
 const shape=new T.Shape(),x=WIDTH/2,r=.035
 shape.moveTo(r-x,0);shape.lineTo(x-r,0);shape.quadraticCurveTo(x,0,x,r)
 shape.lineTo(x,DEPTH-r);shape.quadraticCurveTo(x,DEPTH,x-r,DEPTH)
 shape.lineTo(r-x,DEPTH);shape.quadraticCurveTo(-x,DEPTH,-x,DEPTH-r)
 shape.lineTo(-x,r);shape.quadraticCurveTo(-x,0,r-x,0)
 return new T.ExtrudeGeometry(shape,{depth:height-.012,curveSegments:6,bevelSize:.006,bevelThickness:.006,bevelOffset:-.006,bevelSegments:2})
}
obj(parent,plate(FLOOR-.025),shell,0,.031,0).rotation.x=-pi/2
obj(parent,plate(HEIGHT-CEILING),shell,0,CEILING+.006,0).rotation.x=-pi/2
for(const z of [-.1,-DEPTH/2,.1-DEPTH])slab(parent,black,0,.013,z,WIDTH-.12,.026,.07)
const middle=(FLOOR+CEILING)/2,tall=CEILING-FLOOR
box(parent,shell,WIDTH/2-.014,middle,-DEPTH/2,.022,tall,DEPTH-.05)
box(parent,shell,0,middle,.02-DEPTH,WIDTH-.05,tall,.022)
for(const s of [-1,1])slab(parent,shell,s*(WIDTH/2-.03),middle,-.06,.056,tall,.1)
slab(parent,shell,.02-WIDTH/2,middle,.03-DEPTH,.026,tall,.03)

// The lining is painted as if the fans light it, brightest near the graphics card.
function lining(p,w,h,x,y){
 const [paint,lit]=texture(256,256),fade=paint.createRadialGradient(x,y,8,x,y,230)
 for(const [stop,color] of [[0,'#6a35b4'],[.4,'#3c2170'],[1,'#1a1130']])fade.addColorStop(stop,color)
 paint.fillStyle=fade;paint.fillRect(0,0,256,256)
 return part(p,plane,lit,0,0,0,w,h,1)
}
lining(parent,WIDTH-.05,tall,110,120).position.set(0,middle,.032-DEPTH)
const bottom=lining(parent,WIDTH-.05,DEPTH-.06,120,150);bottom.position.set(0,FLOOR+.003,-DEPTH/2);bottom.rotation.x=-pi/2
// On the wall, x runs toward the front, y up and z out into the case.
const wall=group(parent,WIDTH/2-.027,0,0);wall.rotation.y=-pi/2
lining(wall,DEPTH-.06,tall,180,180).position.set(-DEPTH/2,middle,0)

// Fans share their shapes. Blades fade from a dark hub to bright tips, like lit acrylic.
const at=(r,a)=>[r*Math.cos(a),r*Math.sin(a)]
const blades=new T.ExtrudeGeometry(Array.from({length:9},(_,i)=>{
 const a=i*2*pi/9,shape=new T.Shape()
 shape.moveTo(...at(.28,a));shape.quadraticCurveTo(...at(.64,a+.02),...at(.9,a+.33))
 shape.lineTo(...at(.91,a+.52));shape.lineTo(...at(.89,a+.7))
 shape.quadraticCurveTo(...at(.6,a+.5),...at(.28,a+.46));shape.closePath()
 return shape
}),{depth:.05,bevelEnabled:false,curveSegments:5})
{
 const {position}=blades.attributes,colors=[],hub=new T.Color('#2b1650'),tip=new T.Color('#b287ff'),mix=new T.Color()
 for(let i=0;i<position.count;i++)colors.push(...mix.lerpColors(hub,tip,Math.hypot(position.getX(i),position.getY(i))**1.6))
 blades.setAttribute('color',new T.Float32BufferAttribute(colors,3))
}
const acrylic=new T.MeshBasicMaterial({vertexColors:true}),ring=new T.TorusGeometry(1,.075,8,48),rotors=[]
function fan(p,x,y,z,r){
 const mount=group(p,x,y,z);mount.scale.setScalar(r)
 disk(mount,black,0,0,.02,1.02,.04)
 part(mount,ring,violet,0,0,.08)
 const rotor=group(mount,0,0,.07);part(rotor,blades,acrylic,0,0,0)
 disk(mount,black,0,0,.12,.27,.09);disk(mount,trim,0,0,.17,.17,.02)
 rotors.push(rotor);return mount
}
// Two large intake fans fill the front, and one at the back blows the air out.
slab(parent,black,0,middle,-.07,WIDTH-.1,tall,.05)
for(const y of [.32,.705]){
 fan(parent,0,y,-.045,.17)
 // The frame of each fan, seen through the glass from the side.
 slab(parent,graphite,0,y,-.12,WIDTH-.12,.35,.06);slab(parent,violet,-.281,y,-.12,.004,.3,.012)
}
fan(parent,-.06,.68,.034-DEPTH,.16)

// The parts share one group, a little larger than they were drawn. Its floor and ceiling match the case.
// The view looks down through the glass, so nothing important hangs high on the wall.
const kit=group(wall,-.735,-.0125,0),TOP=.83;kit.scale.setScalar(1.1)

// Motherboard: traces, chips and slots are drawn, and the tall parts stand on top.
{
 const [paint,board]=texture(1120,920)
 const fade=paint.createLinearGradient(0,920,1120,0)
 fade.addColorStop(0,'#2a1c4d');fade.addColorStop(1,'#151024');paint.fillStyle=fade;paint.fillRect(0,0,1120,920)
 paint.lineWidth=3;paint.strokeStyle='#5b3a96'
 for(let i=0;i<15;i++){
  const y=250+i*17
  paint.beginPath();paint.moveTo(620,y);paint.lineTo(700,y);paint.lineTo(720+i*4,y+30);paint.lineTo(1040,y+30);paint.stroke()
  paint.beginPath();paint.moveTo(400+i*17,620);paint.lineTo(400+i*17,690);paint.lineTo(300+i*24,760);paint.lineTo(300+i*24,920);paint.stroke()
 }
 paint.fillStyle='#8d6bd0'
 for(let i=0;i<34;i++)paint.fillRect(250+(i*197)%800,650+(i*83)%230,14,8)
 for(const [x,y,w,h] of [[330,90,360,70],[60,200,120,360],[700,700,180,150],[950,560,90,70]]){
  paint.fillStyle='#0e0a19';paint.fillRect(x,y,w,h);paint.strokeStyle='#49337a';paint.strokeRect(x,y,w,h)
 }
 paint.fillStyle='#b9ffb6';paint.font='bold 62px monospace';paint.textAlign='center';paint.fillText('</>',790,797)
 board.map.anisotropy=8
 slab(kit,black,-.34,.545,.008,.57,.47,.012)
 part(kit,plane,board,-.34,.545,.016,.56,.46,1)
 // Finned heatsinks behind and above the processor.
 const fins=new T.InstancedMesh(new T.BoxGeometry(),trim,15),place=new T.Matrix4(),turn=new T.Quaternion()
 for(let i=0;i<15;i++)fins.setMatrixAt(i,i<11?
  place.compose(new T.Vector3(-.505,.455+i*.02,.045),turn,new T.Vector3(.05,.011,.06)):
  place.compose(new T.Vector3(-.43+(i-11)*.021,.705,.04),turn,new T.Vector3(.012,.045,.05)))
 kit.add(fins)
}

// Memory with light bars that run from violet to mint.
{
 const [paint,glow]=texture(8,128),fade=paint.createLinearGradient(0,0,0,128)
 for(const [stop,color] of [[0,'#e59cff'],[.45,'#9d6bff'],[1,'#8dffb4']])fade.addColorStop(stop,color)
 paint.fillStyle=fade;paint.fillRect(0,0,8,128)
 for(let i=0;i<4;i++){
  const x=-.232+i*.031
  slab(kit,graphite,x,.54,.05,.018,.21,.07)
  slab(kit,glow,x,.54,.09,.02,.212,.014)
 }
}

// Liquid cooler. Its round screen shows a wizard hat, and a mint arc circles it.
const pump=group(kit,-.355,.54,.016)
disk(pump,graphite,0,0,.035,.088,.07);disk(pump,trim,0,0,.073,.09,.01)
{
 const [c,screen]=texture(256,256)
 c.fillStyle='#0d0817';c.fillRect(0,0,256,256)
 const hat=c.createLinearGradient(80,40,180,200);hat.addColorStop(0,'#d59bff');hat.addColorStop(1,'#7b35d6')
 c.fillStyle=hat;c.beginPath();c.moveTo(80,172)
 for(const curve of [[108,120,116,78],[128,44,172,56],[150,66,152,92],[158,136,178,172]])c.quadraticCurveTo(...curve)
 c.closePath();c.fill()
 c.beginPath();c.ellipse(128,180,84,18,0,0,2*pi);c.fill()
 c.fillStyle='#a5fba5';c.beginPath();c.moveTo(84,164);c.quadraticCurveTo(128,180,174,164);c.lineTo(179,177);c.quadraticCurveTo(128,194,78,177);c.closePath();c.fill()
 c.fillStyle='#ffe08a';c.beginPath()
 for(let i=0;i<10;i++){const r=i%2?7:17,a=i*pi/5-pi/2;c.lineTo(133+r*Math.cos(a),122+r*Math.sin(a))}
 c.fill();screen.map.anisotropy=8
 part(pump,new T.CircleGeometry(.08,40),screen,0,0,.079)
}
const arc=part(pump,new T.TorusGeometry(.076,.0045,8,48,pi*1.35),mint,0,0,.08)

const tube=(color,r,...points)=>part(kit,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),20,r,7,false),color,0,0,0)
// The loop. A pump under the reservoir pushes the coolant through the processor's block and up to the
// radiator, and it runs back down into the reservoir.
const coolant=new T.MeshStandardMaterial({color:'#35c97c',emissive:'#22c274',emissiveIntensity:.6,roughness:.15})
const chrome=new T.MeshStandardMaterial({color:'#cfc6e2',metalness:.55,roughness:.25})
// A rigid tube, straight between its points with a tight bend at each.
function rigid(...points){
 const path=new T.CurvePath(),stops=points.map(p=>new T.Vector3(...p)),BEND=.03
 let from=stops[0]
 for(let i=1;i<stops.length-1;i++){
  const toward=p=>{const way=p.clone().sub(stops[i]);return way.setLength(Math.min(BEND,way.length()*.45)).add(stops[i])},before=toward(stops[i-1]),after=toward(stops[i+1])
  path.add(new T.LineCurve3(from,before));path.add(new T.QuadraticBezierCurve3(before,stops[i],after));from=after
 }
 path.add(new T.LineCurve3(from,stops.at(-1)))
 part(kit,new T.TubeGeometry(path,Math.ceil(path.getLength()*130),.0145,8,false),coolant,0,0,0)
 // A chrome fitting at each end.
 for(const [end,next] of [[stops[0],stops[1]],[stops.at(-1),stops.at(-2)]]){
  const way=next.clone().sub(end).normalize(),fitting=cyl(kit,chrome,...end.clone().addScaledVector(way,.012).toArray(),.022,.026)
  fitting.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),way);fitting.castShadow=false
 }
}
const TANK=.22,DEEP=.3
rigid([TANK-.09,.195,DEEP],[.03,.195,DEEP],[.03,.41,DEEP],[.03,.41,.115],[-.355,.41,.115],[-.355,.41,.06],[-.355,.46,.06])
rigid([-.325,.62,.06],[-.325,.668,.06],[-.325,.668,.2],[.08,.668,.2],[.08,.75,.2])
rigid([TANK,.745,DEEP],[TANK,.655,DEEP])
// The radiator and the fans below it.
slab(kit,black,-.06,TOP-.03,.22,1.06,.054,.24)
for(let i=0;i<3;i++){const x=-.4+i*.34;slab(kit,graphite,x,TOP-.071,.22,.32,.026,.24);slab(kit,violet,x,TOP-.071,.341,.27,.008,.004)}
{
 const fins=new T.InstancedMesh(new T.BoxGeometry(.004,.036,.004),trim,60)
 for(let i=0;i<60;i++)fins.setMatrixAt(i,new T.Matrix4().makeTranslation(-.56+i*.017,TOP-.03,.341))
 kit.add(fins)
}
// The pump and the reservoir. The coolant glows, and bubbles rise through it.
slab(kit,graphite,TANK,.19,DEEP,.18,.13,.18);slab(kit,mint,TANK,.15,DEEP+.0905,.12,.006,.003)
const upright=(color,y,r,h)=>part(kit,new T.CylinderGeometry(r,r,h,32),color,TANK,y,DEEP)
upright(chrome,.268,.084,.03);upright(chrome,.638,.084,.034);upright(black,.268,.0845,.01);upright(black,.638,.0845,.01)
const LOW=.283,LEVEL=.575
{
 const [paint,glow]=texture(4,128),fade=paint.createLinearGradient(0,0,0,128)
 for(const [stop,color] of [[0,'#c9ffdc'],[.06,'#7dffb4'],[.6,'#3fd98d'],[1,'#8f5bf0']])fade.addColorStop(stop,color)
 paint.fillStyle=fade;paint.fillRect(0,0,4,128)
 upright(glow,(LOW+LEVEL)/2,.066,LEVEL-LOW)
 upright(new T.MeshBasicMaterial({color:'#d8ccff',transparent:true,opacity:.16,depthWrite:false}),.452,.076,.34)
}
const BUBBLES=14,bubbles=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:'#eafff1'}),BUBBLES),bubble=new T.Matrix4()
bubbles.frustumCulled=false;bubbles.raycast=()=>{};kit.add(bubbles)

// Sleeved power cables, in purple and white.
const sleeves=['#8d4fe0','#efe8fa'].map(color=>new T.MeshStandardMaterial({color,roughness:.7}))
slab(kit,black,-.088,.52,.03,.026,.15,.03)
for(let i=0;i<8;i++){const y=.46+i*.017;tube(sleeves[i%2],.0068,[-.088,y,.035],[-.075,y,.085],[-.045,y-.008,.08],[-.034,y-.02,-.005])}

// The graphics card stands on edge, so its fans face the glass.
{
 const card=group(kit,-.36,.262,.09),LENGTH=.62,TALL=.212
 slab(card,black,0,0,-.026,LENGTH-.01,TALL-.012,.05)
 const x=LENGTH/2,y=TALL/2,c=.03
 const shroud=new T.Shape([[c-x,-y],[x-c,-y],[x,c-y],[x,y-c],[x-c,y],[c-x,y],[-x,y-c],[-x,c-y]].map(p=>new T.Vector2(...p)))
 part(card,new T.ExtrudeGeometry(shroud,{depth:.03,bevelSize:.005,bevelThickness:.005,bevelOffset:-.005,bevelSegments:2}),shell,0,0,.004)
 for(const s of [-1,0,1])fan(card,s*.194,0,.037,.09)
 slab(card,mint,0,y+.001,.02,.2,.005,.012)
 // Feet hold it off the floor.
 for(const s of [-1,1])slab(card,black,s*.22,-.121,0,.03,.03,.05)
 slab(card,black,.215,y+.01,-.012,.085,.022,.03)
}
for(let i=0;i<5;i++){const x=-.177+i*.0155;tube(sleeves[i%2],.0068,[x,.375,.078],[x+.004,.415,.09],[x+.02+i*.004,.435,.06],[x+.034+i*.005,.41,-.005])}

// Power button, ports, vents and a light line on the base.
const front=group(parent,0,.082,.001)
disk(front,trim,-.245,0,0,.021,.008);disk(front,mint,-.245,0,.003,.013,.006)
for(const x of [-.185,-.13]){slab(front,black,x,0,0,.038,.017,.006);slab(front,violet,x,-.003,.001,.027,.005,.006)}
disk(front,black,-.09,0,0,.008,.006)
const slots=new T.InstancedMesh(new T.BoxGeometry(.009,.032,.004),black,18)
for(let i=0;i<18;i++)slots.setMatrixAt(i,new T.Matrix4().makeTranslation(-.02+i*.0175,0,0))
front.add(slots)
slab(front,violet,0,-.045,-.003,WIDTH-.09,.007,.008)
// The light line and the vents carry on along the side.
slab(parent,violet,-WIDTH/2,.037,-DEPTH/2,.008,.007,DEPTH-.09)
const vents=new T.InstancedMesh(new T.BoxGeometry(.004,.032,.009),black,40)
for(let i=0;i<40;i++)vents.setMatrixAt(i,new T.Matrix4().makeTranslation(-WIDTH/2,.082,-DEPTH/2-.35+i*.0175))
parent.add(vents)

// Light that spills onto the floor.
{
 const [paint,spill]=texture(128,128),fade=paint.createRadialGradient(64,64,0,64,64,64)
 for(const [stop,alpha] of [[0,.5],[.4,.22],[1,0]])fade.addColorStop(stop,`rgba(170,95,255,${alpha})`)
 paint.fillStyle=fade;paint.fillRect(0,0,128,128)
 spill.transparent=true;spill.depthWrite=false;spill.blending=T.AdditiveBlending
 // In front of the case and along the glass, up to the edge of the floor.
 for(const [x,z,w,d] of [[0,.02,1.06,.62],[-WIDTH/2,-DEPTH/2,.42,1.9]]){
  const pool=part(parent,plane,spill,x,.02,z,w,d,1);pool.rotation.x=-pi/2;pool.raycast=()=>{}
 }
}
// Clear glass, drawn as a faint tint with two diagonal gleams.
{
 const [paint,glass]=texture(256,256)
 paint.fillStyle='rgba(180,160,255,.05)';paint.fillRect(0,0,256,256)
 for(const [x,w,alpha] of [[40,46,.13],[104,14,.09]]){
  paint.fillStyle=`rgba(225,214,255,${alpha})`;paint.beginPath()
  for(const [px,py] of [[x+90,0],[x+90+w,0],[x+w-50,256],[x-50,256]])paint.lineTo(px,py)
  paint.fill()
 }
 glass.transparent=true;glass.depthWrite=false
 part(parent,plane,glass,.008-WIDTH/2,middle,-.11-(DEPTH-.15)/2,DEPTH-.15,tall,1).rotation.y=-pi/2
}

// Every mesh costs a draw call per frame, so parts that never move are joined, one per material.
parent.updateMatrixWorld(true)
const moving=new Set([arc,...rotors.flatMap(rotor=>rotor.children)]),still=new Map(),home=parent.matrixWorld.clone().invert()
parent.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||o.material.transparent||moving.has(o))return
 const key=o.material.uuid+o.castShadow
 if(!still.has(key))still.set(key,[]);still.get(key).push(o)
})
for(const meshes of still.values()){
 const joined=new T.BufferGeometry(),pieces=meshes.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld.clone().premultiply(home)))
 for(const [name,size] of [['position',3],['normal',3],['uv',2]]){
  const values=new Float32Array(pieces.reduce((n,g)=>n+g.attributes[name].array.length,0));let start=0
  for(const {attributes} of pieces){values.set(attributes[name].array,start);start+=attributes[name].array.length}
  joined.setAttribute(name,new T.BufferAttribute(values,size))
 }
 obj(parent,joined,meshes[0].material,0,0,0).castShadow=meshes[0].castShadow
 for(const o of meshes)o.removeFromParent()
}

return function spin(t){
 rotors.forEach((rotor,i)=>{rotor.rotation.z=i*.39-t*(4.6+i*.23)})
 arc.rotation.z=-t*.9
 for(let i=0;i<BUBBLES;i++){
  const rise=(t*.11+i*.618)%1,a=i*2.4+.3*Math.sin(t+i),size=.0035+.003*(i*.77%1)
  bubble.makeScale(size,size,size).setPosition(TANK+.065*Math.sin(a),LOW+(LEVEL-LOW)*rise,DEEP+.065*Math.cos(a))
  bubbles.setMatrixAt(i,bubble)
 }
 bubbles.instanceMatrix.needsUpdate=true
}
}
