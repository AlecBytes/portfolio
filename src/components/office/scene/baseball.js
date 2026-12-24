import * as T from 'three-office'

// The room is about 3.1 units to the meter, measured on Alec's head. A baseball is 7.4 cm across.
const R=.115,STITCHES=60
// Share of the radius in each wave of the seam. The gap between them sets how narrow its waist is.
const WIDE=.67,TIGHT=1-WIDE

// One continuous seam, as on a real ball. Every point is exactly R from the middle.
class Seam extends T.Curve{
 getPoint(u,out=new T.Vector3()){
  const a=u*2*Math.PI
  return out.set(WIDE*Math.cos(a)+TIGHT*Math.cos(3*a),WIDE*Math.sin(a)-TIGHT*Math.sin(3*a),2*Math.sqrt(WIDE*TIGHT)*Math.sin(2*a)).multiplyScalar(R)
 }
}

// Stands on a small wooden cup. y is the top of the shelf.
export function buildBaseball(parent,y,{group,obj,cyl,wood,red}){
 const rim=.052,height=.03
 cyl(parent,wood,0,y+height/2,.03,rim,height,.066)
 const baseball=group(parent,0,y+height+Math.sqrt(R*R-rim*rim),.03)
 baseball.rotation.set(-.2,-.82,.3,'YXZ')
 obj(baseball,new T.SphereGeometry(R,48,32),new T.MeshStandardMaterial({color:'#fff7e6',roughness:.62}),0,0,0)

 // The narrow waist faces the room, with a curve of stitches on each side.
 const cover=group(baseball)
 cover.rotation.z=-Math.PI/4
 const seam=new Seam()
 obj(cover,new T.TubeGeometry(seam,160,.0016,5,true),'#b9785f',0,0,0)

 // Each stitch is a V across the seam. They are drawn together.
 const thread=new T.InstancedMesh(new T.CylinderGeometry(.0026,.0026,1,5),new T.MeshStandardMaterial({color:red,roughness:.7}),STITCHES*2)
 const up=new T.Vector3(0,1,0),matrix=new T.Matrix4(),turn=new T.Quaternion(),size=new T.Vector3()
 for(let i=0;i<STITCHES;i++){
  const from=seam.getPointAt(i/STITCHES),along=seam.getTangentAt(i/STITCHES),across=from.clone().normalize().cross(along)
  for(const s of [-1,1]){
   const to=from.clone().addScaledVector(across,s*.0145).addScaledVector(along,.0075).setLength(R)
   const leg=to.clone().sub(from),length=leg.length()
   thread.setMatrixAt(i*2+(s+1)/2,matrix.compose(from.clone().lerp(to,.5),turn.setFromUnitVectors(up,leg.normalize()),size.set(1,length,1)))
  }
 }
 thread.receiveShadow=true
 cover.add(thread)
}
