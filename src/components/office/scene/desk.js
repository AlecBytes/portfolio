import {cutWalnut,drawWalnut,layOut,oiled,shadeWalnut} from './walnut.js'
// The desktop is a solid American black walnut slab, glued up from four wide boards.
const top=layOut({length:4.76,depth:1.87,thick:.15,corner:.075,round:.022,wide:2048,
 boards:[[.38,.07,.34,-.02],[.84,-.33,.52,.035],[1.21,.05,.27,-.015],[1.87,-.42,.44,.015]]})

// x and z are the middle of the desk, and y is the height of its top. resting lists what stands on it:
// the middle, width, depth and corner radius of each thing, and how far it turns.
export function buildDesk(scene,x,y,z,resting,{obj,texture,anisotropy}){
 const [paint,{map}]=texture(top.wide,top.tall,{willReadFrequently:true})
 drawWalnut(paint,top);shadeWalnut(paint,top,resting,x-top.length/2,z-top.depth/2,[[.24,.08,.02],[.05,.112,.004]])
 map.anisotropy=anisotropy
 return obj(scene,cutWalnut([top],top.wide,top.tall),oiled(map),x,y,z)
}
