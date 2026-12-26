import * as T from 'three-office'
// Soft shadows on a wall, where something is fixed to it. They never change, so all that share a parent are
// drawn at once from one tiny picture. Each is a box from left to right and low to high, blurred by soft on
// both sides of its edge. z is just in front of the wall.
export function buildSoftShade(parent,z,boxes,{obj,texture}){
 const SIZE=64,[paint,material]=texture(SIZE,SIZE),image=paint.createImageData(SIZE,SIZE)
 const rise=k=>T.MathUtils.smoothstep(1-Math.abs(2*(k+.5)/SIZE-1),0,1)
 for(let y=0,i=0;y<SIZE;y++)for(let x=0;x<SIZE;x++,i+=4)image.data.set([255,255,255,255*rise(x)*rise(y)],i)
 paint.putImageData(image,0,0)
 Object.assign(material,{transparent:true,depthWrite:false,vertexColors:true})
 const at=[],uv=[],tint=[],index=[]
 for(const {left,right,low,high,soft,strength} of boxes){
  const first=at.length/3,cuts=(from,to)=>{const s=Math.min(soft,(to-from)/2);return [from-soft,from+s,to-s,to+soft]}
  for(const [j,y] of cuts(low,high).entries())for(const [i,x] of cuts(left,right).entries()){
   at.push(x,y,z);uv.push([0,.5,.5,1][i],[0,.5,.5,1][j]);tint.push(.03,.008,.03,strength)
   if(i<3&&j<3){const a=first+j*4+i;index.push(a,a+1,a+4,a+4,a+1,a+5)}
  }
 }
 const shape=new T.BufferGeometry()
 for(const [name,values,size] of [['position',at,3],['uv',uv,2],['color',tint,4]])shape.setAttribute(name,new T.Float32BufferAttribute(values,size))
 shape.setIndex(index)
 const mesh=obj(parent,shape,material,0,0,0)
 mesh.receiveShadow=false;mesh.raycast=()=>{}
 // Before every other see-through thing, such as light on the same wall.
 mesh.renderOrder=-4
 return mesh
}
