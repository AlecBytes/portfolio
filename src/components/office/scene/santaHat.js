import * as T from 'three-office'

// Relative to the head, which faces -Z. The crown covers the hair and stays low enough for the
// headphone band. Each row is a height, half width, front and back.
const CROWN=[[.18,.274,-.334,.315],[.23,.278,-.338,.318],[.31,.259,-.31,.3],[.375,.21,-.25,.258],[.42,.135,-.16,.185],[.442,.035,-.045,.08]]
// The tip folds over behind the band, toward the opening view. Each is x, y, z and the radius there.
const TIP=[[-.01,.29,.09,.2],[-.06,.365,.15,.162],[-.15,.392,.232,.12],[-.235,.335,.305,.086],[-.285,.225,.345,.058],[-.297,.12,.352,.034]]
const RINGS=20,SIDES=14

// Uneven like fleece, and the same every time.
function ruffle(geometry,depth){
 const {position,normal}=geometry.attributes,p=new T.Vector3(),n=new T.Vector3()
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i)
  const bump=Math.sin(p.x*71+p.y*37)+Math.sin(p.y*83-p.z*59)+Math.sin(p.z*67+p.x*43)
  position.setXYZ(i,...p.addScaledVector(n,bump*depth/3))
 }
 return geometry
}

function taper(){
 const path=new T.CatmullRomCurve3(TIP.map(([x,y,z])=>new T.Vector3(x,y,z)))
 const geometry=new T.TubeGeometry(path,RINGS,1,SIDES,false),{position}=geometry.attributes
 const center=new T.Vector3(),point=new T.Vector3()
 for(let i=0;i<=RINGS;i++){
  // TubeGeometry spaces its rings by length, so find which two radii each one falls between.
  const f=path.getUtoTmapping(i/RINGS)*(TIP.length-1),k=Math.min(TIP.length-2,Math.floor(f))
  const radius=T.MathUtils.lerp(TIP[k][3],TIP[k+1][3],f-k)
  path.getPointAt(i/RINGS,center)
  for(let j=0;j<=SIDES;j++){
   const index=i*(SIDES+1)+j
   point.fromBufferAttribute(position,index).sub(center).multiplyScalar(radius).add(center)
   position.setXYZ(index,...point)
  }
 }
 return geometry
}

export function buildSantaHat(head,{group,obj,sculpt,red,white}){
 const hat=group(head)
 sculpt(hat,red,CROWN)
 obj(hat,taper(),red,0,0,0)
 // The fur trim sits lower at the back, and the bobble hangs from the tip.
 const trim=obj(hat,ruffle(new T.TorusGeometry(.272,.047,9,40).rotateX(Math.PI/2),.022),white,0,.178,-.006)
 trim.scale.z=1.16;trim.rotation.x=.1
 const [x,y,z]=TIP.at(-1)
 obj(hat,ruffle(new T.SphereGeometry(.078,14,10),.02),white,x,y-.045,z)
 return hat
}
