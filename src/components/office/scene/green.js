import * as T from 'three-office'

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

// The track is one outline drawn along the way. It ends flush with the edge of the green, where the rails
// taper off.
function buildTrack(mat,obj){
 const rows=[OUT],now={}
 const fill=(from,to,count)=>{for(let i=1;i<=count;i++)rows.push(from+(to-from)*i/count)}
 fill(OUT,way[2].from,14);fill(way[2].from,way[3].from,1);fill(way[3].from,OFF+.1,80)
 // Across the track, as [offset, is on the rail's top, is on the floor of the room].
 const outline=[[-WIDE,0,1],[-WIDE,1],[-INSIDE,1],[-INSIDE,0],[INSIDE,0],[INSIDE,1],[WIDE,1],[WIDE,0,1]]
 const cuts=rows.map(s=>{
  wayAt(s,now)
  const x=n=>now.x-n*Math.sin(now.a),limit=-EDGE-.002
  return outline.map(([n,isTop,isGround])=>{
   const isOpen=s>way[3].from&&x(Math.sign(n)*INSIDE)>=limit
   return [Math.min(limit,x(n)),isGround?0:bed(s)+(isTop&&!isOpen?RAIL:0),now.z+n*Math.cos(now.a)]
  })
 })
 const strip=(color,from,to)=>{
  const points=[]
  for(let i=1;i<cuts.length;i++)for(let j=from;j<to;j++){
   const a=cuts[i-1][j],b=cuts[i-1][j+1],c=cuts[i][j],d=cuts[i][j+1]
   points.push(...a,...b,...c,...b,...d,...c)
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(points,3));shape.computeVertexNormals()
  obj(mat,shape,color,0,0,0)
 }
 strip('#97513c',0,3);strip('#d9a066',3,4);strip('#97513c',4,7)
}

// Two cups, with the lanes marked. The track returns the ball from the one by the wall.
export function buildGreen(mat,{obj,box,cyl,group,material,shadow}){
 const turf='#338e53',edge='#125337',line='#e4f1ce',length=Math.hypot(RUN,RISE)
 box(mat,edge,0,.013,.21,.7,.026,3.92)
 box(mat,turf,0,.029,-.38,.7,.014,2.74)
 const ramp=group(mat,0,.036,RAMP)
 ramp.rotation.x=-Math.atan2(RISE,RUN)
 box(ramp,turf,0,-.007,length/2,.7,.014,length)
 const wedge=new T.Shape()
 wedge.moveTo(0,0);wedge.lineTo(-RUN,0);wedge.lineTo(-RUN,RISE);wedge.closePath()
 obj(mat,new T.ExtrudeGeometry(wedge,{depth:.696,bevelEnabled:false}),edge,-.348,.021,RAMP).rotation.y=pi/2
 const cups=[[-.15,.102],[.15,.082]],middle=TOP-CUP
 for(const [x,radius] of cups){
  cyl(mat,'#081d18',x,FLOOR-.003,CUP,radius,.006)
  box(mat,line,x,.038,-.185,.012,.003,2.35)
  box(ramp,line,x,.002,length/2,.012,.003,length)
  box(mat,line,x,.228,1.76,.012,.003,.10)
 }
 // The raised end in three layers: solid, with a way out of the cup, and the turf on top.
 function layer(from,to,top,holes,isOpen){
  const deck=new T.Shape()
  deck.moveTo(-EDGE,0);deck.lineTo(EDGE,0);deck.lineTo(EDGE,-.46);deck.lineTo(-EDGE,-.46)
  if(isOpen){
   const [x,radius]=cups[0],half=.068,a=Math.asin(half/radius)
   deck.lineTo(-EDGE,middle-half);deck.absarc(x,middle,radius,pi+a,3*pi-a,false);deck.lineTo(-EDGE,middle+half)
  }
  deck.closePath()
  for(const [x,radius] of holes){
   const hole=new T.Path()
   hole.absarc(x,middle,radius,0,2*pi,false);deck.holes.push(hole)
  }
  const part=obj(mat,new T.ExtrudeGeometry(deck,{depth:to-from,bevelEnabled:false,curveSegments:24}),turf,0,from,TOP)
  part.material=[material(top),material(edge)]
  part.rotation.x=-pi/2
 }
 layer(.024,.09,edge,[])
 layer(.09,.21,edge,cups.slice(1),true)
 layer(.21,.226,turf,cups)
 box(mat,edge,0,.263,2.17,.71,.125,.036)
 for(let i=0;i<9;i++)box(mat,line,.35-(i%2?.026:.05),.038,-1.32+i*.28,i%2?.052:.1,.003,.014)
 buildTrack(mat,obj)
 const shade=shadow(mat,LANE,.04,SPOT,.18,.17),ball=group(mat,LANE,height(SPOT),SPOT)
 obj(ball,new T.SphereGeometry(BALL,24,16),new T.MeshStandardMaterial({color:'#fffaf0',roughness:.4}),0,0,0)
 // A line to aim with, which shows how the ball rolls.
 obj(ball,new T.TorusGeometry(BALL-.001,.003,6,32),'#7941ad',0,0,0).rotation.y=pi/2
 return {ball,shade}
}
