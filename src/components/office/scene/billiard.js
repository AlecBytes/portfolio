import * as T from 'three-office'

// A pool ball is 5.7 cm across, at the same scale as the baseball above it.
const R=.0885
// How far the white spot reaches from its middle, in radians. It and the number are larger than on a
// real ball, so the 8 still reads at the size of the hero.
const SPOT=.7

// Stands on a small wooden cup. x is its place along the shelf, y the top of the shelf.
export function buildBilliard(parent,x,y,{group,obj,cyl,wood,texture}){
 const rim=.04,height=.024
 cyl(parent,wood,x,y+height/2,.03,rim,height,.051)
 const billiard=group(parent,x,y+height+Math.sqrt(R*R-rim*rim),.03)
 billiard.rotation.set(-.28,-.84,0,'YXZ')
 const gloss={roughness:.16}
 obj(billiard,new T.SphereGeometry(R,48,32),new T.MeshStandardMaterial({color:'#100d19',...gloss}),0,0,0)

 const [paint,{map}]=texture(256,256)
 paint.fillStyle='#fff6dc';paint.fillRect(0,0,256,256)
 paint.fillStyle='#100d19';paint.font='bold 250px sans-serif';paint.textAlign='center'
 // Center the drawn digit, because its baseline and height differ between fonts.
 const {actualBoundingBoxAscent:above,actualBoundingBoxDescent:below}=paint.measureText('8')
 paint.fillText('8',128,128+(above-below)/2)
 map.anisotropy=4

 // The spot follows the curve of the ball, with the number projected straight onto it.
 const spot=new T.SphereGeometry(R*1.004,40,10,0,2*Math.PI,0,SPOT).rotateX(Math.PI/2)
 const {position,uv}=spot.attributes,reach=2*R*1.004*Math.sin(SPOT)
 for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/reach,.5+position.getY(i)/reach)
 obj(billiard,spot,new T.MeshStandardMaterial({map,...gloss}),0,0,0)
}
