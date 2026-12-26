import * as T from 'three-office'
import {cutWalnut,drawWalnut,layOut,oiled} from './walnut.js'
// The walnut plaques on the wall that the Les Paul and the violin hang from. Their grain runs up and down,
// and the end grain shows on top. Both share one picture.
const TALL=.27,WIDE=.2,SIZE=256

// Each hanger has its parent, the middle of its front there, how thick it is and a log for its grain.
export function buildHangers(hangers,{obj,texture,anisotropy}){
 const planks=hangers.map(({thick,log},i)=>layOut({length:TALL,depth:WIDE,thick,corner:.022,round:.008,wide:SIZE,left:i*SIZE,isRight:true,log,boards:[[WIDE,.09,.24,.01]]}))
 const width=SIZE*planks.length,height=Math.max(...planks.map(({tall})=>tall)),[paint,{map}]=texture(width,height,{willReadFrequently:true})
 for(const plank of planks)drawWalnut(paint,plank)
 map.anisotropy=anisotropy
 const wood=oiled(map)
 // Stands a plank up, so its length points up and its top faces the room.
 const upright=new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(0,0,1),new T.Vector3(1,0,0))
 hangers.forEach(({parent,at},i)=>obj(parent,cutWalnut([planks[i]],width,height).applyMatrix4(upright),wood,...at))
}
