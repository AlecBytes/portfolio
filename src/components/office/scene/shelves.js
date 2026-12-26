import * as T from 'three-office'
import {cutWalnut,drawWalnut,layOut,oiled,shadeWalnut} from './walnut.js'
import {buildSoftShade} from './softShade.js'
// Three floating shelves of the same walnut as the desk, on hidden mounts. The two on the left carry warm
// lights in a groove below, which wash down the wall. The bookshelf has none, because the sign hangs right
// under it. The room never turns far enough to show a shelf from below, so the grooves are not drawn.
//
// WALL is the face of the back wall. The shelves reach a little into it, which hides their back corners.
const WALL=-2.245,INTO=.035,WIDE=1024
const shelf=(x,y,length,front,thick,rest)=>layOut({length,depth:front-WALL+INTO,thick,corner:.032,round:.014,at:[x,y,(front+WALL-INTO)/2],...rest})
// The tops are where baseball.js, handheld.js, billiard.js and books.js stand their things.
const high=shelf(-2.6,3.4895,.8,-1.795,.082,{wide:WIDE/2,log:41.7,boards:[[.485,.13,.33,0]]})
const low=shelf(-2.6,2.9695,.8,-1.795,.082,{wide:WIDE/2,left:WIDE/2,log:88.2,boards:[[.485,-.19,.28,.02]]})
const books=shelf(-1.41,3.38,1.32,-1.9,.066,{wide:844,top:high.tall,log:127.9,boards:[[.38,-.13,.38,.01]]})
// Where the lights are, how far they reach down the wall and how bright they are. The diploma stands in
// front of the wall, so it gets the lower light on a layer of its own.
const REACH=1.05,SPREAD=1.7
const washes=[
 {shelf:high,z:WALL+.003,left:-3.1,right:-1.75,bottom:high.at[1]-high.thick-REACH,level:.8},
 {shelf:low,z:WALL+.003,left:-3.1,right:-1.75,bottom:low.at[1]-low.thick-REACH,level:1},
 {shelf:low,z:WALL+.0545,left:-3.04,right:-2.16,bottom:1.99,top:2.67,level:.4},
]

// Light from a strip under the shelf on the wall behind it, worked out once for all of them.
function drawWash(paint,w,h){
 const image=paint.createImageData(w,h),OUT=.17,HALF=.34,light=[]
 let most=0
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=((i+.5)/w-.5)*SPREAD,y=(j+.5)/h*REACH
  let sum=0
  for(let k=0;k<24;k++){const s=((k+.5)/12-1)*HALF;sum+=y*OUT/((x-s)**2+y*y+OUT*OUT)**2}
  light.push(sum);most=Math.max(most,sum)
 }
 let seed=5
 light.forEach((value,n)=>{
  const u=(n%w+.5)/w,v=(Math.floor(n/w)+.5)/h
  const fade=T.MathUtils.smoothstep(1-Math.abs(2*u-1),0,.4)*T.MathUtils.smoothstep(1-v,0,.55)
  // A little noise hides the steps between so few dark tones.
  seed=seed*16807%2147483647
  image.data.set([255,255,255,255*(value/most)**.72*fade+seed/2147483647-.5],n*4)
 })
 paint.putImageData(image,0,0)
}

// resting lists what stands on the high, low and book shelves: the middle, width, depth and corner radius
// of each thing, and how far it turns. Returns a function that sets the lights, from 0 to 1.
export function buildShelves(scene,resting,{obj,texture,anisotropy}){
 const planks=[high,low,books],tall=books.top+books.tall,[paint,{map}]=texture(WIDE,tall,{willReadFrequently:true})
 planks.forEach((plank,i)=>{
  const {length,depth,at:[x,,z]}=plank
  drawWalnut(paint,plank)
  // The wall shades the back of each shelf as well.
  const wall=[x,WALL-.04,length+.2,.08,0]
  shadeWalnut(paint,plank,[wall,...resting[i]],x-length/2,z-depth/2,[[.13,.55,.012],[.035,.75,.003]])
 })
 map.anisotropy=anisotropy
 obj(scene,cutWalnut(planks,WIDE,tall),oiled(map),0,0,0)

 // Shade on the wall above and below each shelf, and behind the books.
 buildSoftShade(scene,WALL+.0015,planks.flatMap(({length,thick,at:[x,y]})=>[
  {left:x-length/2+.01,right:x+length/2-.01,low:y-thick-.05,high:y-thick+.02,soft:.07,strength:.5},
  {left:x-length/2+.01,right:x+length/2-.01,low:y-.02,high:y+.012,soft:.03,strength:.45},
 ]).concat({left:-1.95,right:-1.02,low:3.38,high:3.74,soft:.06,strength:.4}),{obj,texture})

 const [ink,glow]=texture(96,96)
 drawWash(ink,96,96)
 const at=[],uv=[],tint=[],index=[]
 for(const {shelf:{at:[x,y],thick},z,left,right,bottom,top=y-thick,level} of washes){
  const first=at.length/3
  for(const [px,py] of [[left,bottom],[right,bottom],[right,top],[left,top]]){
   at.push(px,py,z);uv.push((px-x)/SPREAD+.5,1-(y-thick-py)/REACH);tint.push(level,level,level)
  }
  index.push(first,first+1,first+2,first,first+2,first+3)
 }
 const shape=new T.BufferGeometry()
 for(const [name,values,size] of [['position',at,3],['uv',uv,2],['color',tint,3]])shape.setAttribute(name,new T.Float32BufferAttribute(values,size))
 shape.setIndex(index)
 // About 2800 K, as it looks on the purple wall.
 Object.assign(glow,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true}).color.set('#ffa65c')
 const wash=obj(scene,shape,glow,0,0,0)
 wash.receiveShadow=false;wash.raycast=()=>{}
 return function lightShelves(level){glow.opacity=.5*level;wash.visible=level>.01}
}
