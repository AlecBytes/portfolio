import * as T from 'three-office'
// Every mesh costs a draw call per frame, so parts that never move are joined, one per material. Leaves out
// see-through parts and those in moving. Call it once everything still is in parent.
export function joinParts(parent,obj,moving=new Set()){
 parent.updateMatrixWorld(true)
 const still=new Map(),home=parent.matrixWorld.clone().invert()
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
}
