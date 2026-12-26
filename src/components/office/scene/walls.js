import * as T from 'three-office'
import {fill,noise,shades,shadeWalnut} from './walnut.js'
// The back wall and the window wall, in painted plaster, with a baseboard. All of it is one shape with one
// picture, so it costs a single draw. The picture holds both faces side by side, unrolled from the left end
// around the corner to the open end, with every soft shade already on it.
//
// u is how far a point is from the corner along its wall, y its height and o how far it stands off the face,
// which is negative inside the wall. A wall ends at long, and its hole is for the window.
const CORNER=[2.935,-2.245],TOP=3.79,LOW=-.01,THICK=.13,ROUND=.022,STEPS=4
const back={long:6.035,isBack:true},side={long:4.585,hole:[1.485,4.165,1.08,3.34]}
// The cross section of the baseboard, as [off the wall, up], from the bottom to the top. It must stay behind
// the green's track, which almost touches the window wall.
const BOARD=[[.018,LOW],[.018,.155],[.0145,.163],[.0145,.178],[.011,.19],[0,.196]]

// The picture reaches a margin past the ends and the top, for the edges where the walls are cut.
const MARGIN=.15,WIDE=2048,ACROSS=back.long+side.long+2*MARGIN,PX=WIDE/ACROSS,TALL=Math.ceil((TOP+MARGIN-LOW)*PX)
const X=(wall,u)=>MARGIN+back.long+(wall.isBack?-u:u),Y=y=>TOP+MARGIN-y
const TONES=shades(['#472a3e','#613953','#774a68'])
// How much of the wall one tile of the plaster's texture covers.
const TILE=1.1

function drawWalls(paint,shaded){
 // Paint is never quite even. It varies slowly, so a small drawing is enough.
 fill(paint,0,0,WIDE,TALL,WIDE/8,Math.ceil(TALL/8),(u,v)=>{
  const x=u*ACROSS,y=v*TALL/PX
  return .5+.16*(noise(x*1.1+3,y*.9)-.5)+.08*(noise(x*3.1,y*2.4+9)-.5)+.05*(noise(x*9,y*7)-.5)
 },TONES)
 const line=(x,y,w,h,color)=>{paint.fillStyle=color;paint.fillRect(x*PX,y*PX,w*PX,h*PX)}
 // The baseboard is a harder, slightly paler paint. It stops where the ends of the walls are cut.
 const start=MARGIN+ROUND,length=ACROSS-2*start
 line(start,Y(.196),length,1,'rgba(168,112,150,.2)')
 const plane={depth:TALL/PX,thick:0,left:0,top:0,wide:WIDE,px:PX}
 for(const {x,left,right,low,high,soft,strength,round=0} of shaded){
  shadeWalnut(paint,plane,[[x+(left+right)/2,Y((low+high)/2),right-left,high-low,round]],0,0,[[soft*.9,strength,0]])
 }
 // Less light reaches the corner, and the wall just above the floor.
 const corner=X(back,0)*PX,floor=Y(0)*PX
 const dim=(dx,dy,strength)=>{
  const fade=paint.createLinearGradient(corner,floor,corner+dx*PX,floor-dy*PX)
  for(let i=0;i<=6;i++)fade.addColorStop(i/6,`rgba(20,6,20,${strength*(1-i/6)**2})`)
  paint.fillStyle=fade
  if(dx)paint.fillRect(Math.min(corner,corner+dx*PX),Y(TOP-ROUND)*PX,Math.abs(dx)*PX,TALL)
  else paint.fillRect(0,floor-dy*PX,WIDE,TALL)
 }
 for(const turn of [-1,1]){dim(turn*.75,0,.3);dim(turn*.12,0,.24)}
 dim(0,.9,.3)
 // A thin line of shade where the baseboard meets the wall, and a little light on its upper edge.
 line(start,Y(.205),length,.01,'rgba(20,6,20,.34)');line(start,Y(.193),length,.012,'rgba(255,214,240,.12)')
 // The rounded edges are a little paler, like the edges of the wood.
 for(const box of [[0,Y(TOP),ACROSS,ROUND],[MARGIN,0,ROUND,TALL/PX],[ACROSS-MARGIN-ROUND,0,ROUND,TALL/PX]])line(...box,'rgba(255,206,236,.1)')
}

// The fine bumps that a paint roller leaves. It repeats, and is too fine to see from the opening view.
function drawPlaster(paint,size){
 const image=paint.createImageData(size,size)
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
  const at=n=>noise(x/size*n,y/size*n),tone=255*(.5*at(64)+.32*at(128)+.18*at(256))
  image.data.set([tone,tone,tone,255],i)
 }
 paint.putImageData(image,0,0)
}

function cutWalls(){
 const at=[],normal=[],uv=[],grit=[],index=[]
 // nu, ny and no say which way the point faces. The baseboard is smooth, so all of it reads one spot of the plaster.
 function point(wall,u,y,o,nu,ny,no,isBoard=false){
  const {isBack}=wall
  at.push(...(isBack?[CORNER[0]-u,y,CORNER[1]+o]:[CORNER[0]-o,y,CORNER[1]+u]))
  normal.push(...(isBack?[-nu,ny,no]:[-no,ny,nu]))
  // The cut edges carry on into the margins of the picture.
  const past=Math.max(0,-o-ROUND),x=X(wall,u+(nu>.5?past:0)),row=Y(y+(ny>.5?past:0))
  uv.push(x/ACROSS,1-row*PX/TALL);grit.push(isBoard?0:x/TILE,isBoard?0:y/TILE)
  return at.length/3-1
 }
 // Four points around a face. The way they face decides their order.
 const p=new T.Vector3(),q=new T.Vector3(),n=new T.Vector3(),get=(out,from,i)=>out.fromArray(from,3*i)
 function quad(a,b,c,d){
  get(p,at,c).sub(get(n,at,a));get(q,at,d).sub(get(n,at,b))
  const isFront=p.cross(q).dot(get(n,normal,a).add(get(q,normal,c)))>0
  index.push(...(isFront?[a,b,c,a,c,d]:[a,c,b,a,d,c]))
 }
 const strip=rows=>{for(let i=1;i<rows.length;i++)quad(...rows[i-1],rows[i][1],rows[i][0])}
 for(const wall of [back,side]){
  const {long,hole}=wall,end=long-ROUND,high=TOP-ROUND
  // The face toward the room, and the one behind it, which keeps the sun out.
  for(const [o,us,ys] of [[0,[0,end],[LOW,high]],[-THICK,[-THICK,long],[LOW,TOP]]]){
   const across=hole?[us[0],hole[0],hole[1],us[1]]:us,up=hole?[ys[0],hole[2],hole[3],ys[1]]:ys
   const rows=up.map(y=>across.map(u=>point(wall,u,y,o,0,0,o?-1:1)))
   for(let i=1;i<up.length;i++)for(let j=1;j<across.length;j++)if(!hole||i!==2||j!==2)quad(rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1])
  }
  if(hole){
   const [left,right,low,top]=hole
   for(const [u0,y0,u1,y1,nu,ny] of [[left,low,left,top,1,0],[right,low,right,top,-1,0],[left,low,right,low,0,1],[left,top,right,top,0,-1]]){
    strip([0,-THICK].map(o=>[point(wall,u0,y0,o,nu,ny,0),point(wall,u1,y1,o,nu,ny,0)]))
   }
  }
  // The top and the open end are rounded over, and meet at the outer corner. The tops of both walls meet
  // on the line from the inner corner to the one behind it.
  const over=[],ending=[]
  for(let i=0;i<=STEPS+1;i++){
   const turn=Math.min(i/STEPS,1)*Math.PI/2,sin=Math.sin(turn),cos=Math.cos(turn),o=i>STEPS?-THICK:ROUND*(cos-1),grow=ROUND*sin
   over.push([point(wall,o,high+grow,o,0,sin,cos),point(wall,end+grow,high+grow,o,0,sin,cos)])
   ending.push([point(wall,end+grow,LOW,o,sin,0,cos),point(wall,end+grow,high+grow,o,sin,0,cos)])
  }
  strip(over);strip(ending)
  // The baseboard meets the other one in the corner, and stops where the open end rounds over.
  for(let i=1;i<BOARD.length;i++){
   const rows=[BOARD[i-1],BOARD[i]],[[o0,y0],[o1,y1]]=rows,size=Math.hypot(o1-o0,y1-y0),out=(y1-y0)/size,up=(o0-o1)/size
   strip(rows.map(([o,y])=>[point(wall,o,y,o,0,up,out,true),point(wall,end,y,o,0,up,out,true)]))
  }
  const cap=BOARD.map(([o,y])=>point(wall,end,y,o,1,0,0,true)),foot=point(wall,end,LOW,0,1,0,0,true)
  for(let i=1;i<cap.length;i++)index.push(foot,...(wall.isBack?[cap[i-1],cap[i]]:[cap[i],cap[i-1]]))
 }
 const shape=new T.BufferGeometry()
 for(const [name,values,size] of [['position',at,3],['normal',normal,3],['uv',uv,2],['uv1',grit,2]])shape.setAttribute(name,new T.Float32BufferAttribute(values,size))
 shape.setIndex(index)
 return shape
}

// onBack and onSide list the soft shades of what hangs on or stands near each wall and never moves, as
// {left,right,low,high,soft,strength,round}. soft is how far one blurs on both sides of its edge, and round
// the radius of its corners. Along the back wall, left and right are places in the room. Along the window
// wall they are in the space of the window.
export function buildWalls(scene,{onBack,onSide},{obj,texture,anisotropy}){
 const [paint,{map}]=texture(WIDE,TALL,{willReadFrequently:true})
 drawWalls(paint,[...onBack.map(box=>({x:X(back,CORNER[0]),...box})),...onSide.map(box=>({x:X(side,-CORNER[1]),...box}))])
 map.anisotropy=anisotropy
 const SIZE=512,[grit,{map:bumps}]=texture(SIZE,SIZE)
 drawPlaster(grit,SIZE)
 bumps.wrapS=bumps.wrapT=T.RepeatWrapping;bumps.channel=1;bumps.anisotropy=anisotropy
 return obj(scene,cutWalls(),new T.MeshStandardMaterial({map,bumpMap:bumps,bumpScale:.6,roughness:.72}),0,0,0)
}
