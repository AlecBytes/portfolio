import * as T from 'three-office'
// Alec's purple GKD Pixel 2, 63 by 81 by 17 mm, leaning back on a small wooden stand. It is built in
// millimeters at the same scale as the things on the desk. The case itself is built lying on its back,
// with its top toward -Z, and then stood up.
const WIDE=62.6,LONG=81,THICK=17,CORNER=6
const PURPLE='#8138ac',SEAM='#59207c',KEYS='#3a3a3d',MARKS='#1f1f22',GREEN='#3cb563',WHITE='#f1ecf6'
// One canvas holds the four sides that can be seen, in millimeters from its top left corner: the front,
// the left side, the right side and the top, each drawn the way it looks from straight ahead.
const SHEET=100,PX=11,LEFT=64,RIGHT=82,TOP=82,LEAN=.2
// The front, in millimeters from its own top left corner.
const GLASS=[4,4.4,54.7,43.4],CROSS=[14.4,61.6],LETTERS={X:[48,55.5],Y:[41.4,62],A:[54.6,62],B:[48,68.5]},SMALL={SE:[27.2,70.3],ST:[34.9,70.3]}

function paint(c){
 const text=(words,x,y,size,color,turn=0)=>{c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=color;c.font='bold '+size+'px "Courier New", monospace';c.fillText(words,0,0);c.restore()}
 const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 // A bar with round ends, centered on x,y.
 const bar=(x,y,length,width,turn,color)=>{c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=color;c.beginPath();c.roundRect(-length/2,-width/2,length,width,width/2);c.fill();c.restore()}
 const screw=(x,y)=>{disc(x,y,1.75,'#4a0d63');disc(x,y,1.5,'#d5d2da');c.fillStyle='#5b5862';c.fillRect(x-.9,y-.17,1.8,.34);c.fillRect(x-.17,y-.9,.34,1.8)}
 const arrow=(x,y,size,turn,color)=>{c.save();c.translate(x,y);c.rotate(turn);c.fillStyle=color;c.beginPath();c.moveTo(0,-size);c.lineTo(size,size*.8);c.lineTo(-size,size*.8);c.fill();c.restore()}
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=PURPLE;c.fillRect(0,0,SHEET,SHEET)

 // The screen is off, with a soft reflection across it.
 const [x,y,w,h]=GLASS
 c.fillStyle='#050506';c.fillRect(x-.5,y-.5,w+1,h+1)
 c.fillStyle='#161618';c.fillRect(x+2.6,y+2.2,49.5,37)
 c.fillStyle='#252528';c.beginPath();c.moveTo(x+2.6,y+2.2);c.lineTo(x+52.1,y+2.2);c.lineTo(x+13,y+39.2);c.lineTo(x+2.6,y+39.2);c.fill()
 text('GKD Pixel II',31.3,y+41.4,2.3,WHITE)
 arrow(31.3,53.4,1.3,0,WHITE)
 c.fillStyle=WHITE
 for(const [from,width,height] of [[-6,.8,2],[-4.6,.8,2],[-3.2,.6,.6],[-1.5,.8,2],[.1,.8,.6],[1.6,.8,2],[3.2,.8,2],[4.6,.5,.6],[5.7,.5,.6]])c.fillRect(31.3+from,57-height/2,width,height)
 bar(31,70.3,15.8,7.8,0,SEAM);bar(31,70.3,15.2,7.2,0,PURPLE)

 // Dark a little past each button, for the gap around it.
 const [cx,cy]=CROSS
 c.fillStyle=KEYS;c.fillRect(cx-9.5,cy-3.5,19,7);c.fillRect(cx-3.5,cy-9.5,7,19)
 disc(cx,cy,2,'#303033')
 for(let i=0;i<4;i++)arrow(cx+Math.sin(i*Math.PI/2)*6,cy-Math.cos(i*Math.PI/2)*6,1.5,i*Math.PI/2,MARKS)
 for(const [name,[x,y]] of Object.entries(LETTERS)){disc(x,y,3.6,KEYS);text(name,x,y+.2,4.2,MARKS)}
 for(const [name,[x,y]] of Object.entries(SMALL)){disc(x,y,3,KEYS);text(name,x,y+.2,3.2,MARKS)}

 // The left side: back to the left, front to the right.
 c.fillStyle=SEAM;c.fillRect(LEFT+4.6,0,.2,LONG)
 screw(LEFT+7,15);screw(LEFT+7,73.4)
 bar(LEFT+10.3,28.8,16.6,5,Math.PI/2,KEYS)
 arrow(LEFT+10.3,24.4,1.2,0,MARKS);arrow(LEFT+10.3,33.2,1.2,Math.PI,MARKS)
 c.fillStyle=SEAM;c.beginPath();c.arc(LEFT+9.6,64,5.6,Math.PI/2,Math.PI*1.5);c.fill()
 c.fillStyle='#0b0a0d';c.fillRect(LEFT+9.4,58.2,1.4,11.7)
 text('TF CARD',LEFT+13,64,2,WHITE,Math.PI/2)

 // The right side: front to the left.
 c.fillStyle=SEAM;c.fillRect(RIGHT+12.2,0,.2,LONG)
 screw(RIGHT+10,15);screw(RIGHT+10,73.4)
 disc(RIGHT+7,23.6,3.4,KEYS);bar(RIGHT+7,33.7,10,3,-Math.PI/4,KEYS)
 for(let i=-1;i<2;i++)disc(RIGHT+7,23.6+i*1.5,.5,MARKS)
 text('POWER',RIGHT+4.9,29.6,2.1,WHITE,-Math.PI/4)
 for(let i=0;i<4;i++)bar(RIGHT+7,39.2+i*5.45,9.4,2.2,-Math.PI/4,GREEN)

 // The top: front at the bottom, and the shoulder buttons marked to be read from behind.
 screw(WIDE/2,TOP+6.9)
 for(const [from,name] of [[0,'L1'],[14.6,'L2'],[40.2,'R2'],[48,'R1']]){
  const width=name[1]==='1'?14.6:7.8
  c.fillStyle=KEYS;c.fillRect(from,TOP,width,9.6);text(name,from+width/2+(name==='L1'?1:name==='R1'?-1:0),TOP+5,4,MARKS,Math.PI)
 }
}

// Joins rounded rectangles, each given by its center, size, corner and height, and closes the last one.
function loft(rings){
 const at=[],index=[],count=4*(CORNER+1)
 for(const [z,w,d,r,y] of rings)for(let q=0;q<4;q++)for(let k=0;k<=CORNER;k++){
  const a=(q+k/CORNER)*Math.PI/2
  at.push((q%3?-1:1)*(w/2-r)+r*Math.cos(a),y,z+(q<2?1:-1)*(d/2-r)+r*Math.sin(a))
 }
 const last=(rings.length-1)*count
 for(let j=0;j<count;j++){
  const next=(j+1)%count
  for(let p=0;p<last;p+=count)index.push(p+j,p+count+j,p+next,p+next,p+count+j,p+count+next)
  if(j>1)index.push(last,last+j,last+j-1)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(at,3));shape.setIndex(index);shape.computeVertexNormals()
 return shape
}

export function buildHandheld(handheld,{obj,box,group,texture,wood}){
const stand=group(handheld);stand.scale.setScalar(.00286)
box(stand,wood,0,2.5,-2,48,5,38);box(stand,wood,0,6,12,48,7,3.4)
const body=group(stand,0,44.1,-16);body.rotation.x=Math.PI/2-LEAN
box(body,wood,0,-2,18,30,4,44)
const [c,{map}]=texture(SHEET*PX,SHEET*PX)
c.scale(PX,PX);paint(c)
// Shapes carry their outline as texture coordinates, so these read the sheet in millimeters.
map.repeat.setScalar(1/SHEET);map.offset.set(0,1);map.anisotropy=8
const metal={metalness:.25,roughness:.42}
const shell=new T.MeshStandardMaterial({color:PURPLE,flatShading:true,...metal})
const print=new T.MeshStandardMaterial({map,...metal})
const plastic=new T.MeshStandardMaterial({color:KEYS,roughness:.6}),caps=new T.MeshStandardMaterial({map,roughness:.6})

// The case, up its sides, over the front and down into the frame of the screen.
const [,top,wide,long]=GLASS,screenZ=top+long/2-LONG/2
obj(body,loft([
 [0,WIDE-6,LONG-6,2,0],[0,WIDE,LONG,3.6,3],[0,WIDE,LONG,3.6,THICK-1.2],[0,WIDE-2.4,LONG-2.4,2.6,THICK],
 [screenZ+.9,wide+2.2,long+4,1.4,THICK],[screenZ,wide,long,.6,THICK-1.8],
]),shell,0,0,0)

// A side of the sheet. right and up are its directions in the room, x,y,z is its top left corner.
const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
function face(right,up,x,y,z,left,over){
 const outer=group(body,x,y,z)
 outer.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,right.clone().cross(up)))
 return group(outer,-left,over,0)
}
const rectangle=(x,y,w,h)=>new T.Shape([[x,-y],[x,-y-h],[x+w,-y-h],[x+w,-y]].map(p=>new T.Vector2(...p)))
const pill=(x,y,length,width,turn)=>{
 const shape=new T.Shape(),dx=Math.cos(turn)*(length-width)/2,dy=Math.sin(turn)*(length-width)/2
 shape.absarc(x+dx,dy-y,width/2,turn-Math.PI/2,turn+Math.PI/2);shape.absarc(x-dx,-dy-y,width/2,turn+Math.PI/2,turn+Math.PI*1.5)
 return shape
}
const flat=(side,shape,material,height)=>{const o=obj(side,new T.ShapeGeometry(shape),material,0,0,height);o.castShadow=false}
function raised(side,shape,height,bevel=.3){
 const o=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:height-bevel,curveSegments:10,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:2}),[caps,plastic])
 o.receiveShadow=true;side.add(o)
}
const front=face(X,Z.clone().negate(),-WIDE/2,THICK,-LONG/2,0,0)
flat(front,rectangle(2,52,WIDE-4,LONG-54),print,.04)
flat(front,rectangle(...GLASS),new T.MeshStandardMaterial({map,roughness:.16}),-1.76)
const [cx,cy]=CROSS,arm=3.1,reach=9.1
raised(front,new T.Shape([[-arm,-reach],[arm,-reach],[arm,-arm],[reach,-arm],[reach,arm],[arm,arm],[arm,reach],[-arm,reach],[-arm,arm],[-reach,arm],[-reach,-arm],[-arm,-arm]].map(([x,y])=>new T.Vector2(cx+x,y-cy))),3,.4)
for(const [x,y] of Object.values(LETTERS))raised(front,pill(x,y,6.4,6.4,0),2.8,.4)
for(const [x,y] of Object.values(SMALL))raised(front,pill(x,y,5.4,5.4,0),1.1)

const left=face(Y,Z.clone().negate(),-WIDE/2,0,-LONG/2,LEFT,0)
flat(left,rectangle(LEFT+3.1,3.8,12.6,LONG-7.6),print,.04)
raised(left,pill(LEFT+10.3,28.8,15.8,4.3,Math.PI/2),.7,.2)
const right=face(Y.clone().negate(),Z.clone().negate(),WIDE/2,THICK,-LONG/2,RIGHT,0)
flat(right,rectangle(RIGHT+1.3,3.8,12.6,LONG-7.6),print,.04)
raised(right,pill(RIGHT+7,23.6,6,6,0),.7,.2)
raised(right,pill(RIGHT+7,33.7,9.4,2.4,Math.PI/4),.7,.2)
const above=face(X,Y.clone().negate(),-WIDE/2,0,-LONG/2,0,TOP)
flat(above,rectangle(WIDE/2-8.4,TOP+3.2,16.8,12.4),print,.04)
for(const [from,width] of [[3.4,11],[15.3,6.6],[40.7,6.6],[48.2,11]])flat(above,rectangle(from,TOP+1.2,width,7.8),caps,.46)

// The shoulder buttons wrap the top corners behind the screen.
for(const s of [-1,1])for(const [from,to,r] of [[16.8,31.7,3.6],[8.9,16.5,.5]]){
 const shape=new T.Shape()
 shape.moveTo(s*from,33.4);shape.lineTo(s*from,40.9);shape.lineTo(s*(to-r),40.9);shape.quadraticCurveTo(s*to,40.9,s*to,40.9-r);shape.lineTo(s*to,33.4)
 const button=obj(body,new T.ExtrudeGeometry(shape,{depth:8.3,curveSegments:6,bevelSize:.4,bevelThickness:.4,bevelOffset:-.4,bevelSegments:2}),plastic,0,1,0)
 button.rotation.x=-Math.PI/2;button.castShadow=false
}
// At its real size it is a small thing to click.
const hitArea=box(body,new T.MeshBasicMaterial({visible:false}),0,10,0,74,20,92)
hitArea.castShadow=hitArea.receiveShadow=false
}
