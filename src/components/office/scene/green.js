import * as T from 'three-office'
import {drawWalnut,fill,layOut,noise,oiled,shades} from './walnut.js'

// The putting green, and the wood track between it and the window wall. The ball drops into the cup, comes
// out of the side and rolls down the track to the spot he putts from. On the green, z runs from the open
// edge toward the desk, and the wall is at -x.
const V=T.Vector3,clamp=T.MathUtils.clamp,pi=Math.PI
export const BALL=.055,LANE=-.15,SPOT=-1.18
export const CUP=1.927
const LIP=CUP-.07,TURF=.038,RISE=.19,RAMP=.99,RUN=.72,TOP=RAMP+RUN,EDGE=.35
const surface=z=>TURF+RISE*clamp((z-RAMP)/RUN,0,1)
export const height=z=>surface(z)+BALL

// The way back, as straights and bends from the bottom of the cup. a is the heading, from +x toward +z.
const FLOOR=.091,WIDE=.085,INSIDE=.063,RAIL=.045,SIDE=EDGE+.002+WIDE,CORNER=.087,BEND=.25
const corner=SPOT+SIDE+LANE,cut=BEND*Math.tan(pi/8)
const way=[]
let total=0
for(const [length,bend] of [[EDGE+LANE,0],[CORNER*pi/2,1/CORNER],[CUP-CORNER-corner-cut,0],[BEND*pi/4,1/BEND],[(SIDE+LANE)*Math.SQRT2-cut,0]]){
 const last=way.at(-1),start=last?along(last,last.length,{}):{x:LANE,z:CUP,a:pi}
 way.push({...start,from:total,length,bend});total+=length
}
function along({x,z,a,bend},d,out){
 out.a=a+d*bend
 out.x=x+(bend?(Math.sin(out.a)-Math.sin(a))/bend:d*Math.cos(a))
 out.z=z+(bend?(Math.cos(a)-Math.cos(out.a))/bend:d*Math.sin(a))
 return out
}
const wayAt=(s,out)=>{const part=way.findLast(({from})=>s>=from)??way[0];return along(part,s-part.from,out)}
// Where it leaves the cup, and where it leaves the track for the green.
const OUT=way[1].from,OFF=total-(EDGE+LANE)*Math.SQRT2
const bed=s=>T.MathUtils.lerp(FLOOR,TURF,clamp((s-OUT)/(OFF-OUT),0,1))

// Rolls from place to place, given as [place, speed]. The speed changes evenly in between.
function roll(stops){
 const legs=stops.slice(1).map(([to,end],i)=>{
  const [from,v]=stops[i]
  return {from,v,gain:(end*end-v*v)/(2*(to-from)),time:2*(to-from)/(v+end)}
 })
 return {time:legs.reduce((sum,{time})=>sum+time,0),at(t){
  for(const {from,v,gain,time} of legs){
   if(t<time)return from+v*t+gain*t*t/2
   t-=time
  }
  return stops.at(-1)[0]
 }}
}
const there=roll([[SPOT,2.7],[RAMP,2.05],[TOP,1.05],[LIP,.8]]),back=roll([[0,.45],[OUT,.9],[OFF,1.25],[total,0]])
// Seconds from the strike until it drops, and until it is back. It rests in the cup for a moment.
const FALL=.23
export const HOLED=there.time,RETURNED=HOLED+FALL+back.time

// How the ball has turned at each step of the way back. It ends as it lies on the spot, so the next putt
// starts without a jump.
const STEP=.02,turns=[new T.Quaternion()]
{
 const steps=Math.ceil(total/STEP),now={},axis=new V()
 for(let i=0;i<steps;i++){
  wayAt((i+.5)*total/steps,now)
  turns.push(new T.Quaternion().setFromAxisAngle(axis.set(Math.sin(now.a),0,-Math.cos(now.a)),total/steps/BALL).multiply(turns[i]))
 }
 const settle=turns.at(-1).clone().invert()
 for(const turn of turns)turn.multiply(settle)
}

// Places and turns the ball t seconds after the strike. Returns the size of its shadow, 0 in the cup.
const pitch=new V(1,0,0),spin=new T.Quaternion(),point={}
export function ballAt(t,place,turn){
 const over=t-HOLED
 if(over<FALL){
  const z=over<0?there.at(Math.max(0,t)):Math.min(CUP,LIP+.8*over),drop=Math.max(0,over)
  place.set(LANE,over<0?height(z):Math.max(FLOOR+BALL,height(z)-8*drop*drop),z)
  turn.setFromAxisAngle(pitch,(z-SPOT)/BALL)
  if(drop)turn.slerp(turns[0],drop/FALL)
  return over<0?1:0
 }
 const s=back.at(over-FALL),i=s/total*(turns.length-1),k=Math.min(Math.floor(i),turns.length-2)
 wayAt(s,point)
 place.set(point.x,bed(s)+BALL,point.z)
 turn.copy(turns[k]).slerp(spin.copy(turns[k+1]),i-k)
 // Kept between the rails.
 return s<OUT+.06?0:.68+.32*clamp((s-OFF)/(total-OFF),0,1)
}

// The mat lies in a walnut frame, flush with the turf. Its outside runs from the open edge, at FRONT, to
// the stop behind the cups. The marks count the feet to the cup at the scale of the desk.
const FRONT=-1.75,BACK=2.16,FRAME=.02,BEND_IN=.035,FOOT=.872
const CUPS=[{x:LANE,radius:.102,isOpen:true},{x:-LANE,radius:.082}],LINER=.008,WAY_OUT=.068
// The turf from front to back as if it were rolled out flat, and its slope around the ends of the ramp,
// which is eased so that the light does not break there.
const SLOPE=RISE/RUN,STRETCH=Math.hypot(1,SLOPE),EASE=.05
const unroll=z=>z-FRONT+(STRETCH-1)*clamp(z-RAMP,0,RUN)
const slope=z=>SLOPE*(T.MathUtils.smoothstep(z,RAMP-EASE,RAMP+EASE)-T.MathUtils.smoothstep(z,TOP-EASE,TOP+EASE))
const CREASES=[RAMP-EASE,RAMP,RAMP+EASE,TOP-EASE,TOP,TOP+EASE]

// The picture of the turf, with the front at the left and the edge next to the room on top. A strip below it
// colors the inside of the cups, from the lip down to the bottom.
const WIDE_PX=2048,PX=WIDE_PX/unroll(BACK),TURF_PX=Math.ceil(2*EDGE*PX),TALL_PX=TURF_PX+28
const onTurf=(z,x)=>[unroll(z)*PX/WIDE_PX,1-(EDGE-x)*PX/TALL_PX]
const inCup=k=>[k*256/WIDE_PX,1-(TURF_PX+16)/TALL_PX]
function drawTurf(paint){
 // The same turf every time, so the poster matches the live scene.
 let seed=407
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 const X=z=>unroll(z)*PX,Y=x=>(EDGE-x)*PX,long=unroll(BACK)
 // It is mown in bands, which lean one way and then the other.
 fill(paint,0,0,WIDE_PX,TURF_PX,512,92,(u,v)=>{
  const s=u*long,x=v*2*EDGE
  return .5+.12*clamp(5*Math.sin(pi*s/.31),-1,1)+.07*(noise(s*2.6,x*2.6)-.5)+.17*(noise(s*24,x*24)-.5)
 },shades(['#1b3a1e','#2f5a2e','#4a7a3d','#6c9a54']))
 // Short blades, which mostly lie toward the cups.
 const grow=(rows)=>{
  for(const [color,count] of rows){
   paint.strokeStyle=color;paint.lineWidth=1;paint.beginPath()
   for(let i=0;i<count;i++){
    const x=random()*WIDE_PX,y=random()*TURF_PX,size=2.5+4*random(),lean=1.5*(random()-.5)
    paint.moveTo(x,y);paint.lineTo(x+size*Math.cos(lean),y+size*Math.sin(lean))
   }
   paint.stroke()
  }
 }
 grow([['rgba(14,34,14,.32)',11000],['rgba(150,190,110,.2)',9000],['rgba(212,226,150,.14)',3000]])
 // The marks are woven in, so blades cross them.
 paint.fillStyle=paint.strokeStyle='rgba(238,244,226,.9)'
 for(const {x,radius} of CUPS)paint.fillRect(X(-1.36),Y(x)-3,X(CUP-radius-.035)-X(-1.36),6)
 paint.font=`bold ${Math.round(.075*PX)}px sans-serif`;paint.textAlign='center';paint.textBaseline='middle'
 // Words face the room, which looks at the mat from the other side.
 const write=(words,x,y)=>{paint.save();paint.translate(x,y);paint.rotate(pi);paint.fillText(words,0,0);paint.restore()}
 for(let half=1;half<=8;half++){
  const x=X(CUP)-half*FOOT/2*PX,isFoot=half%2===0
  paint.fillRect(x-3,Y(EDGE-FRAME-.012),6,(isFoot?.055:.03)*PX)
  if(isFoot)write(half/2,x,Y(.215))
 }
 paint.font=`bold ${Math.round(.13*PX)}px sans-serif`;write('</>',X(-1.545),Y(-.02))
 paint.beginPath();paint.arc(X(SPOT),Y(LANE),.017*PX,0,2*pi);paint.fill()
 grow([['rgba(34,70,34,.3)',9000],['rgba(170,204,136,.12)',4000]])
 // Soft shade along the frame, the track and the stop, at the foot of the ramp and around the cups.
 const shadeFrom=(x,y,w,h,dx,dy,strength)=>{
  const fade=paint.createLinearGradient(dx<0?x+w:x,dy<0?y+h:y,dx>0?x+w:x,dy>0?y+h:y)
  fade.addColorStop(0,`rgba(4,18,14,${strength})`);fade.addColorStop(.4,`rgba(4,18,14,${strength*.32})`);fade.addColorStop(1,'rgba(4,18,14,0)')
  paint.fillStyle=fade;paint.fillRect(x,y,w,h)
 }
 const inside=Y(EDGE-FRAME),far=Y(FRAME-EDGE),soft=.035*PX
 shadeFrom(0,inside,WIDE_PX,soft,0,1,.4);shadeFrom(0,far-soft,WIDE_PX,soft,0,-1,.4)
 shadeFrom(X(FRONT+FRAME),0,soft,TURF_PX,1,0,.4)
 shadeFrom(X(-.86),far-.16*PX,X(TOP)-X(-.86),.16*PX,0,-1,.42)
 shadeFrom(X(BACK)-.14*PX,0,.14*PX,TURF_PX,-1,0,.6)
 shadeFrom(X(RAMP)-.12*PX,0,.12*PX,TURF_PX,-1,0,.16)
 for(const {x,radius} of CUPS){
  const from=radius*PX,to=(radius+.03)*PX,fade=paint.createRadialGradient(X(CUP),Y(x),from,X(CUP),Y(x),to)
  fade.addColorStop(0,'rgba(4,18,14,.5)');fade.addColorStop(1,'rgba(4,18,14,0)')
  paint.fillStyle=fade;paint.beginPath();paint.arc(X(CUP),Y(x),to,0,2*pi);paint.fill()
 }
 const cup=paint.createLinearGradient(0,0,256,0)
 for(const [place,color] of [[0,'#f1f4ee'],[.16,'#f1f4ee'],[.2,'#c3cbc6'],[.5,'#76837e'],[.82,'#26332f'],[1,'#111b18']])cup.addColorStop(place,color)
 paint.fillStyle=cup;paint.fillRect(0,TURF_PX+2,300,26)
}

// The walnut of the frame, the stop and the track, from one log. s runs along the grain and d across it.
const plank=layOut({length:2.6,depth:.34,thick:.012,corner:.01,round:.004,wide:1024,log:161.3,boards:[[.34,.12,.3,.03]]})
const onWood=(s,d)=>[s/plank.length,1-(plank.thick+d)*plank.px/plank.tall]

// Gathers points and triangles into one shape. A skin joins rows of points. It faces up when each row is ahead
// of the last one and its points run from the left to the right, as seen from above with x to the right.
function gather(){
 const at=[],normal=[],uv=[],index=[]
 const point=(x,y,z,nx,ny,nz,[u,v])=>{at.push(x,y,z);normal.push(nx,ny,nz);uv.push(u,v);return at.length/3-1}
 const skin=rows=>{
  for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++){
   const a=rows[i-1][j-1],b=rows[i-1][j],c=rows[i][j-1],d=rows[i][j]
   index.push(a,b,c,b,d,c)
  }
 }
 const shape=()=>{
  const all=new T.BufferGeometry()
  for(const [name,values,size] of [['position',at,3],['normal',normal,3],['uv',uv,2]])all.setAttribute(name,new T.Float32BufferAttribute(values,size))
  all.setIndex(index)
  return all
 }
 return {point,skin,index,shape}
}

// The frame around the mat, and the stop behind the cups. Each is a cross section that follows a path around
// the outside, with the inside on the right.
function addFrame({point,skin}){
 const ROUND=.006
 // Each step is a place on the outside, the heading there and how far along the grain it is.
 const follow=(steps,section)=>skin(steps.map(step=>{
  const {x,z,a,s}=step,nx=-Math.sin(a),nz=Math.cos(a)
  return section(step).map(([inset,y,out,up,d])=>{
   const k=up?slope(z):0,size=Math.hypot(1,k)
   return point(x+inset*nx,y,z+inset*nz,-out*nx,up/size,-out*nz-up*k/size,onWood(s,d))
  })
 }))
 const steps=[],turn=(x,z,radius,from,to,count,s)=>{for(let i=0;i<=count;i++){const a=from+(to-from)*i/count;steps.push({x:x+radius*Math.sin(a),z:z-radius*Math.cos(a),a,s:s+radius*(a-from)})}}
 // The ball leaves the cup through a gap in the side by the wall.
 const [low,high]=[CUP-WAY_OUT,CUP+WAY_OUT],start=FRONT+BEND_IN,inner=EDGE-BEND_IN
 for(const [z,isGap] of [[BACK],[high],[high,true],[low,true],[low],...CREASES.toReversed().map(z=>[z]),[start]])steps.push({x:-EDGE,z,a:-pi/2,s:BACK-z,isGap})
 turn(-inner,start,BEND_IN,-pi/2,0,8,BACK-start)
 turn(inner,start,BEND_IN,0,pi/2,8,BACK-start+2*inner)
 for(const z of [start,...CREASES,BACK])steps.push({x:EDGE,z,a:pi/2,s:z-start+.4})
 follow(steps,({z,isGap})=>{
  const y=surface(z)+.001
  return [[0,isGap?.205:0,1,0,isGap?.205:0],[0,y-ROUND,1,0,y],[ROUND,y,0,1,.24],[FRAME,y,0,1,.255],[FRAME,y,-1,0,.255],[FRAME,y-.01,-1,0,.265]]
 })
 const HALF=.018,y=.326
 steps.length=0
 turn(HALF-.36,BACK+HALF-.004,HALF,-pi,0,12,0);turn(.36-HALF,BACK+HALF-.004,HALF,0,pi,12,.7);steps.push({...steps[0],s:1.4})
 follow(steps,()=>[[0,0,1,0,0],[0,y-ROUND,1,0,y-ROUND],[ROUND,y,0,1,y],[HALF,y,0,1,y+.012]].map(([inset,h,out,up,d])=>[inset,h,out,up,d]))
}

// The track follows the way back. Its rails sink into the frame where the ball rolls onto the green. The
// channel between them is lined with the same turf.
function addTrack(wood,turf){
 const ROUND=.007,LIMIT=-EDGE-.002,stops=[OUT],now={},rows=[[],[],[]]
 const fillTo=(to,count)=>{const from=stops.at(-1);for(let i=1;i<=count;i++)stops.push(from+(to-from)*i/count)}
 fillTo(way[2].from,14);fillTo(way[3].from,1);fillTo(OFF+.1,80)
 for(const s of stops){
  wayAt(s,now)
  const nx=-Math.sin(now.a),nz=Math.cos(now.a),low=bed(s)
  const put=(shape,n,y,out,up,uv)=>shape.point(Math.min(LIMIT,now.x+n*nx),y,now.z+n*nz,out*nx,up,out*nz,uv)
  // side is -1 for the rail by the wall and 1 for the one by the green, which is close to the frame.
  for(const [i,side,near] of [[0,-1,.08],[1,1,.02]]){
   const isFree=s<=way[3].from,rail=RAIL*(isFree?1:T.MathUtils.smoothstep(LIMIT-now.x-side*INSIDE*nx,0,near)),top=low+rail,r=Math.min(ROUND,rail)
   const section=[[WIDE,0,1,0,0],[WIDE,top-r,1,0,top-r],[WIDE-r,top,0,1,top],[INSIDE+r,top,0,1,top+.012],[INSIDE,top-r,-1,0,top+.02],[INSIDE,low-.004,-1,0,top+.07]]
   const row=section.map(([n,y,out,up,d])=>put(wood,side*n,y,side*out,up,onWood(s+.9,d+.03)))
   rows[i].push(side>0?row.reverse():row)
  }
  rows[2].push([-INSIDE,INSIDE].map(n=>put(turf,n,low,0,1,onTurf(1.7-.85*(s-OUT),n))))
 }
 wood.skin(rows[0]);wood.skin(rows[1]);turf.skin(rows[2])
}

// The turf in the frame, and the cups in it with their white liners.
function addTurf({point,skin,index}){
 const reach=EDGE-FRAME+.004,DECK=surface(TOP)-.002,LOW=.0885,lift=z=>{const k=slope(z),size=Math.hypot(1,k);return [0,1/size,-k/size]}
 skin([FRONT+FRAME-.004,...CREASES].map(z=>[reach,-reach].map(x=>point(x,surface(z)-.002,z,...lift(z),onTurf(z,x)))))
 // The flat part behind the ramp, around the cups.
 const deck=new T.Shape([[-reach,-TOP-EASE],[reach,-TOP-EASE],[reach,-BACK],[-reach,-BACK]].map(([x,y])=>new T.Vector2(x,y)))
 for(const {x,radius} of CUPS){const hole=new T.Path();hole.absarc(x,-CUP,radius,0,2*pi,true);deck.holes.push(hole)}
 const flat=new T.ShapeGeometry(deck,24),{position}=flat.attributes,first=[]
 for(let i=0;i<position.count;i++)first.push(point(position.getX(i),DECK,-position.getY(i),0,1,0,onTurf(-position.getY(i),position.getX(i))))
 for(const i of flat.index.array)index.push(first[i])
 for(const {x,radius,isOpen} of CUPS){
  const inner=radius-LINER,half=isOpen?Math.asin((WAY_OUT-.002)/inner):0,COUNT=40,ROOF=.206
  const around=(from,to,section)=>skin(Array.from({length:COUNT+1},(_,i)=>{
   const a=from+(to-from)*i/COUNT,cos=Math.cos(a),sin=Math.sin(a)
   return section.map(([r,y,up,k])=>point(x+r*cos,y,CUP+r*sin,up?0:-cos,up,up?0:-sin,inCup(k)))
  }))
  // The lip and the top of the liner go all the way around. Below, one side is open for the ball.
  around(0,2*pi,[[radius+.001,DECK-.001,1,.04],[inner,DECK-.001,1,.12],[inner,DECK-.001,0,.18],[inner,ROOF,0,.34]])
  around(pi+half,3*pi-half,[[inner,ROOF,0,.34],[inner,LOW,0,.86]])
  const middle=point(x,LOW,CUP,0,1,0,inCup(.98)),rim=Array.from({length:COUNT+1},(_,i)=>{const a=i/COUNT*2*pi;return point(x+inner*Math.cos(a),LOW,CUP+inner*Math.sin(a),0,1,0,inCup(.86))})
  for(let i=0;i<COUNT;i++)index.push(middle,rim[i+1],rim[i])
  if(!isOpen)continue
  // The short way from the cup to the track.
  const from=x-inner*Math.cos(half),to=-EDGE-.004,wide=WAY_OUT-.002
  skin([from+.03,to].map(px=>[CUP+wide,CUP-wide].map(z=>point(px,FLOOR-.001,z,0,1,0,onTurf(1.7,z-CUP))).reverse()))
  for(const side of [-1,1]){
   const wall=[from,to].map(px=>[ROOF,LOW].map(y=>point(px,y,CUP+side*wide,0,0,-side,inCup(y===LOW?.86:.5))))
   skin(side>0?wall:wall.reverse())
  }
 }
}

// White, with dimples and a line to aim with, which shows how it rolls. The dimples are pressed in by the
// same picture.
function drawBall(paint,w,h){
 paint.fillStyle='#fbf8f0';paint.fillRect(0,0,w,h)
 const COUNT=260,SIZE=.088
 for(let i=0;i<COUNT;i++){
  const y=1-2*(i+.5)/COUNT,around=Math.sqrt(1-y*y),x=(i*.381966%1)*w,top=Math.acos(y)/pi*h
  if(around<.15)continue
  for(const shift of [-w,0,w]){
   paint.save();paint.translate(x+shift,top);paint.scale(SIZE/pi*h/around,SIZE/pi*h)
   const dent=paint.createRadialGradient(0,0,0,0,0,1)
   dent.addColorStop(0,'rgba(120,112,132,.5)');dent.addColorStop(.6,'rgba(132,124,142,.4)');dent.addColorStop(1,'rgba(150,142,158,0)')
   paint.fillStyle=dent;paint.beginPath();paint.arc(0,0,1,0,2*pi);paint.fill();paint.restore()
  }
 }
 // A great circle through the poles is two straight lines here, which widen toward them.
 paint.fillStyle='#7941ad'
 for(const middle of [.25,.75])for(let y=0;y<h;y++){const half=Math.min(w/4,.05/Math.sin((y+.5)/h*pi)/(2*pi)*w);paint.fillRect(middle*w-half,y,2*half,1)}
}

// Two cups, with the lanes marked. The track returns the ball from the one by the wall. The green, its frame
// and the ball are one draw each.
export function buildGreen(mat,{obj,group,shadow,texture,anisotropy}){
 const [paint,{map}]=texture(WIDE_PX,TALL_PX,{willReadFrequently:true}),[ink,{map:walnut}]=texture(plank.wide,plank.tall,{willReadFrequently:true})
 drawTurf(paint);drawWalnut(ink,plank)
 map.anisotropy=walnut.anisotropy=anisotropy;walnut.wrapS=T.MirroredRepeatWrapping
 const turf=gather(),wood=gather()
 addTurf(turf);addFrame(wood);addTrack(wood,turf)
 // The color is over 1 so that lighting.js brightens the green at night.
 obj(mat,turf.shape(),new T.MeshStandardMaterial({map,color:new T.Color(2.3,2.3,2.3),bumpMap:map,roughness:.95}),0,0,0)
 obj(mat,wood.shape(),oiled(walnut),0,0,0)
 const shade=shadow(mat,LANE,.04,SPOT,.18,.17),[dots,{map:dimples}]=texture(512,256)
 drawBall(dots,512,256);dimples.anisotropy=anisotropy
 const ball=group(mat,LANE,height(SPOT),SPOT)
 obj(ball,new T.SphereGeometry(BALL,32,24),new T.MeshStandardMaterial({map:dimples,bumpMap:dimples,roughness:.4}),0,0,0)
 return {ball,shade}
}
