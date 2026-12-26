import * as T from 'three-office'

// What the cranes and the alligators share. Like them, it is fetched only once the first is due.
// The view behind the window in the room's units, and the size of the painting it shows.
export const LEFT=-.785,RIGHT=1.945
const TOP=3.36,PAINTING=[1448,1086]
// From a pixel of the painting to the room.
export const place=([x,y])=>[LEFT+x/PAINTING[0]*(RIGHT-LEFT),TOP-y/PAINTING[1]*2.3]
// Where the oak's right edge is in the painting, down to the end of its roots.
const oak=[[110,640],[109,790],[111,830],[112,860],[115,885],[118,905],[121,920],[131,950],[155,970],[185,985],[205,992]].map(place)

// A picture that moves along outside, hidden by the oak and the edge of the view. pixels is how many
// a unit of the room gets. order is negative, and the lowest is the farthest away.
export function buildPicture(side,{obj,texture},{width,height,pixels,order}){
 const [ctx,material]=texture(Math.round(width*pixels),Math.round(height*pixels)),{map}=material
 material.transparent=true;material.depthWrite=false;material.toneMapped=false
 // Between the view at -.02 and the layer of rain and glints at -.012. At the same depth as either, it
 // would flicker.
 const mesh=obj(side,new T.PlaneGeometry(width,height),material,0,0,-.013+.0015*order)
 mesh.renderOrder=order;mesh.raycast=()=>{};mesh.receiveShadow=false
 mesh.removeFromParent()
 return {
  material,
  show(){side.add(mesh)},
  hide(){mesh.removeFromParent()},
  // draw paints in the room's units, with y up. middle and bottom are where the picture is.
  paint(middle,bottom,draw){
   mesh.position.x=middle;mesh.position.y=bottom+height/2
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
   ctx.setTransform(pixels,0,0,-pixels,(width/2-middle)*pixels,(height+bottom)*pixels)
   ctx.save()
   ctx.beginPath()
   for(const [x,y] of oak)ctx.lineTo(x,y)
   ctx.lineTo(oak.at(-1)[0],bottom);ctx.lineTo(RIGHT,bottom);ctx.lineTo(RIGHT,oak[0][1]);ctx.clip()
   ctx.lineCap=ctx.lineJoin='round'
   draw(ctx)
   ctx.restore()
   map.needsUpdate=true
  },
  dispose(){mesh.geometry.dispose();map.dispose();material.dispose()},
 }
}

export function shape(ctx,color,points){
 ctx.fillStyle=color;ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 ctx.fill()
}
