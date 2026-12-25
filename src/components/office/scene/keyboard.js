import * as T from 'three-office'
// Alec's Keychron K2 Wireless, with white and black keys and Windows legends. It is built in
// millimeters at the same scale as the mice, with y=0 on the desk mat and the front toward +Z.
const KEY=19.05,PX=128,WIDTH=317,DEPTH=129,CORNER=3
// Rows from the back. Two spaces separate the keys, and a black key starts with a star.
const ROWS=[
 '*esc  F1  F2  F3  F4  *F5  *F6  *F7  *F8  *F9  F10  F11  F12  *shot  *del  *light',
 '*` ~  1 !  2 @  3 #  4 $  5 %  6 ^  7 &  8 *  9 (  0 )  - _  = +  *back  *page up',
 '*tab  Q  W  E  R  T  Y  U  I  O  P  [ {  ] }  *\\ |  *page down',
 '*caps lock  A  S  D  F  G  H  J  K  L  ; :  \' "  *return  *home',
 '*shift  Z  X  C  V  B  N  M  , <  . >  / ?  *shift  up  *end',
 '*control  *windows  *alt  space  *alt  *fn  *control  left  down  right',
].map(row=>row.split('  '))
// Keys wider than one unit, by their place in the row.
const WIDE=[{},{13:2},{0:1.5,13:1.5},{0:1.75,12:2.25},{0:2.25,11:1.75},{0:1.25,1:1.25,2:1.25,3:6.25}]
// How far the caps of each row stand above the case, and how much their back edge rises.
const CAPS=[[11.5,1.4],[11.5,1.4],[10,.7],[9,0],[9.4,-.7],[9.4,-.7]]
// The keys under his fingers: the right hand from the index finger out, then the left.
const HOME=['J','K','L','; :','F','D','S','A'],TRAVEL=3.6
// The top of the case slopes toward him.
const deck=z=>24-z*.089

// Joins rounded rectangles, given from the bottom up, and closes the last one.
function loft(rings){
 const at=[],index=[],COUNT=4*(CORNER+1)
 for(const [x,z,w,d,r,height] of rings)for(let q=0;q<4;q++)for(let k=0;k<=CORNER;k++){
  const a=(q+k/CORNER)*Math.PI/2
  const px=x+(q%3?-1:1)*(w/2-r)+r*Math.cos(a),pz=z+(q<2?1:-1)*(d/2-r)+r*Math.sin(a)
  at.push(px,height(px,pz),pz)
 }
 const [x,z,,,,height]=rings.at(-1),last=(rings.length-1)*COUNT
 at.push(x,height(x,z),z)
 for(let j=0;j<COUNT;j++){
  const next=(j+1)%COUNT
  for(let p=0;p<last;p+=COUNT)index.push(p+j,p+COUNT+j,p+next,p+next,p+COUNT+j,p+COUNT+next)
  index.push(last+j,at.length/3-1,last+next)
 }
 return {at,index}
}
function geometry(parts,isPrinted){
 const at=[],index=[]
 for(const part of parts){
  const start=at.length/3
  for(const v of part.at)at.push(v)
  for(const i of part.index)index.push(start+i)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(at,3))
 // The print is laid on from straight above.
 if(isPrinted)shape.setAttribute('uv',new T.Float32BufferAttribute(at.flatMap((v,i)=>i%3?[]:[.5+v/(16*KEY),.5-at[i+2]/(6*KEY)]),2))
 shape.setIndex(index);shape.computeVertexNormals()
 return shape
}

// Small line drawings, centered on 0,0. One unit is a pixel of the print.
const line=(c,...points)=>{c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.stroke()}
const rays=(c,from,to,start,end,count)=>{for(let i=0;i<count;i++){const a=start+(end-start)*i/(count-1),x=Math.cos(a),y=Math.sin(a);line(c,[x*from,y*from],[x*to,y*to])}}
const sun=size=>c=>{c.beginPath();c.arc(0,0,size*.45,0,7);c.stroke();rays(c,size*.75,size,0,Math.PI*1.75,8)}
const glow=size=>c=>{line(c,[-size*.5,6],[size*.5,6]);rays(c,size*.65,size,-Math.PI,0,5)}
const triangle=(c,x,way)=>line(c,[x-5*way,-7],[x+5*way,0],[x-5*way,7],[x-5*way,-7])
const speaker=waves=>c=>{
 line(c,[-11,-4],[-6,-4],[0,-9],[0,9],[-6,4],[-11,4],[-11,-4])
 for(let i=1;i<=waves;i++){c.beginPath();c.arc(0,0,1+i*5,-.8,.8);c.stroke()}
}
const chevron=turn=>c=>{c.rotate(turn);line(c,[-7,4],[0,-4],[7,4])}
const ICONS={
 F1:sun(8),F2:sun(11),
 F3:c=>{c.strokeRect(-12,-8,11,7);c.strokeRect(-7,3,9,6);c.strokeRect(4,-6,8,12)},
 F4:c=>{for(let i=0;i<6;i++)c.fillRect(-11+i%3*8,-7+(i>2)*8,6,6)},
 F5:glow(10),F6:glow(13),
 F7:c=>{triangle(c,-6,-1);triangle(c,6,-1)},
 F8:c=>{triangle(c,-6,1);line(c,[5,-7],[5,7]);line(c,[11,-7],[11,7])},
 F9:c=>{triangle(c,-6,1);triangle(c,6,1)},
 F10:speaker(0),F11:speaker(1),F12:speaker(2),
 shot:c=>{line(c,[-6,-11],[-6,6],[11,6]);line(c,[-11,-6],[6,-6],[6,11]);line(c,[-6,6],[6,-6])},
 light:c=>{c.beginPath();c.arc(0,-1,6,2.2,7.2);c.stroke();line(c,[-3,8],[3,8]);rays(c,10,13,-Math.PI,0,5)},
 back:c=>{line(c,[-17,0],[17,0]);line(c,[-11,-5],[-17,0],[-11,5])},
 return:c=>{line(c,[17,-9],[17,2],[-17,2]);line(c,[-11,-3],[-17,2],[-11,7])},
 windows:c=>{for(let i=0;i<4;i++)c.fillRect(i%2?1:-11,i>1?1:-11,10,10)},
 space:c=>line(c,[-70,0],[70,0]),
 up:chevron(0),right:chevron(Math.PI/2),down:chevron(Math.PI),left:chevron(-Math.PI/2),
}
// left and width are in pixels, row counts from the back.
function print(c,label,isBlack,left,row,width){
 const top=row*PX,middle=left+width/2
 // Darker sides keep keys of one color apart.
 c.fillStyle=isBlack?'#17181b':'#aba8a3';c.fillRect(left,top,width,PX)
 c.fillStyle=isBlack?'#2a2b30':'#dcdad4';c.beginPath();c.roundRect(left+19,top+8,width-38,96,14);c.fill()
 c.fillStyle=c.strokeStyle=isBlack?'#f0f0f2':'#0e0f12'
 const write=(text,size,y)=>{c.font=size+'px "Trebuchet MS", sans-serif';c.fillText(text,middle,top+y)}
 const icon=ICONS[label]
 if(icon){
  c.save();c.translate(middle,top+38);c.scale(1.2,1.2);icon(c);c.restore()
  if(label[0]==='F')write(label,21,78)
 }
 else if(label.startsWith('page'))label.split(' ').forEach((word,i)=>write(word,23,34+i*24))
 else write(label,label.length===1?39:label.length===3&&label[1]===' '?33:label==='control'?22:25,38)
 // The bumps that index fingers feel for.
 if(label==='F'||label==='J')c.fillRect(middle-11,top+88,22,4)
}

// Returns tap(finger,down), which presses the key under a finger. down runs from 0 to 1.
export function buildKeyboard(parent,x,y,z,{obj,group,texture}){
 const body=group(parent,x,y,z);body.scale.setScalar(.00286)
 const shell=new T.MeshStandardMaterial({color:'#303136',roughness:.5,metalness:.15})
 const rim=(inset,r,drop)=>[0,0,WIDTH-inset*2,DEPTH-inset*2,r,(_,z)=>deck(z)-drop]
 obj(body,geometry([loft([
  [0,0,WIDTH-6,DEPTH-6,3,()=>1],[0,0,WIDTH,DEPTH,4,()=>4],
  rim(0,4,1.6),rim(.4,4,.8),rim(1.6,3,0),rim(4.6,1.5,0),rim(5,1.5,.8),rim(5,1.5,8),
 ])]),shell,0,0,0)
 // The cable port and the two switches are on the left side.
 for(const [at,length,color] of [[-46,9,'#0c0d0f'],[-28,8,'#8b8d93'],[-14,8,'#8b8d93']])obj(body,new T.BoxGeometry(),color,-WIDTH/2,15,at,1.4,3,length).castShadow=false

 const [paint,{map}]=texture(16*PX,6*PX),caps=[],home=[]
 paint.textAlign='center';paint.textBaseline='middle';paint.lineWidth=3;paint.lineJoin=paint.lineCap='round'
 ROWS.forEach((row,j)=>{
  const [rise,tilt]=CAPS[j],mid=(j-2.5)*KEY
  let left=0
  row.forEach((name,i)=>{
   const isBlack=name[0]==='*',label=isBlack?name.slice(1):name,span=WIDE[j][i]??1
   print(paint,label,isBlack,left*PX,j,span*PX)
   const cx=(left+span/2-8)*KEY,w=span*KEY
   // The top is smaller than the base, sits toward the back and has a shallow hollow.
   const face=(inset,drop,hollow)=>[cx,mid-1.2,w-6.4-inset*2,13.6-inset*2,Math.max(.6,2-inset),(px,pz)=>{
    const across=Math.min(1,Math.abs(px-cx)/(w/2-3.2))
    return deck(mid)+rise-drop-(pz-mid)/6.8*tilt-hollow*(label==='space'?0:1-across**2)
   }]
   const cap=loft([[cx,mid,w-.9,18.1,1.2,()=>deck(mid)-5],face(-.5,.9,0),face(.5,0,0),face(3,0,.7)])
   const finger=HOME.indexOf(label)
   if(finger<0)caps.push(cap)
   else home[finger]=cap
   left+=span
  })
 })
 map.needsUpdate=true;map.anisotropy=8
 const plastic=new T.MeshStandardMaterial({map,roughness:.62})
 obj(body,geometry(caps,true),plastic,0,0,0)
 const keys=home.map(cap=>obj(body,geometry([cap],true),plastic,0,0,0))
 for(const key of keys)key.castShadow=false
 return (finger,down)=>{keys[finger].position.y=-TRAVEL*down}
}
