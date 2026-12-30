import * as T from 'three-office'

// Makes a surface uneven like fleece or tinsel, and the same every time.
export function ruffle(geometry,depth){
 const {position,normal}=geometry.attributes,p=new T.Vector3(),n=new T.Vector3()
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i);n.fromBufferAttribute(normal,i)
  const bump=Math.sin(p.x*71+p.y*37)+Math.sin(p.y*83-p.z*59)+Math.sin(p.z*67+p.x*43)
  position.setXYZ(i,...p.addScaledVector(n,bump*depth/3))
 }
 return geometry
}
