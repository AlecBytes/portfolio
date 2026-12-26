import * as T from 'three-office'

// A pair of sandhill cranes that crosses the grass outside by day, about two thirds of the way to the
// water, and passes behind the oak. view.js asks for this file when the first pair is due.
// They are measured in heights of the taller crane, with x forward along the walk and y up.
const HEIGHT=.29,SPEED=.48
// One stride is two steps. A foot is on the ground for STANCE of it.
const STRIDE=.5,STANCE=.62
// Seconds that they stop to feed, and to start or stop walking.
const REST=4.6,EASE=.5
// The picture that follows them, and how many pixels a height gets.
const WIDE=3.2,TALL=1.4,PIXELS=230,GROUND=.12
// The view behind the window in the room's units, and the size of the painting it shows.
const LEFT=-.785,RIGHT=1.945,TOP=3.36,PAINTING=[1448,1086]
const place=([x,y])=>[LEFT+x/PAINTING[0]*(RIGHT-LEFT),TOP-y/PAINTING[1]*2.3]
// Where the oak's right edge is in the painting. Its roots reach the ground in front of the cranes.
const oak=[[110,640],[109,790],[111,830],[112,860],[115,885],[118,905],[121,920],[131,950],[155,970],[185,985],[205,992]].map(place)
// The nearer crane leads. gap is how far it is ahead, and lag how many seconds sooner it stops.
const pair=[
 {size:.91,gap:-.62,lag:.55,ground:place([0,958])[1],feeds:1},
 {size:1,gap:.62,lag:0,ground:place([0,966])[1],feeds:0},
]
const BODY='#94928f',LIGHT='#b9b6af',SHADE='#6b696d',RUST='#a07a58',LEG='#29272a'

const {lerp,smoothstep}=T.MathUtils
const blend=(a,b,k)=>a.map(([x,y],i)=>[lerp(x,b[i][0],k),lerp(y,b[i][1],k)])
function shape(ctx,color,points){
 ctx.fillStyle=color;ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 ctx.fill()
}

// phase counts strides, and stride is how long one is for this crane. feed is 1 with the bill in the grass, and look turns to 1 with the neck stretched.
function drawCrane(ctx,phase,stride,feed,look){
 const hip=[-.01,.465+.008*Math.cos(phase*4*Math.PI)]
 function leg(offset,color){
  const p=((phase+offset)%1+1)%1,isDown=p<STANCE,k=isDown?p/STANCE:(p-STANCE)/(1-STANCE),reach=stride*STANCE/2
  const foot=[isDown?reach*(1-2*k):-reach*Math.cos(Math.PI*k),isDown?0:.085*Math.sin(Math.PI*k)]
  // The joint halfway down a bird's leg is its ankle, which bends backward.
  const dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.min(.5,Math.hypot(dx,dy)),along=(d*d+.23**2-.275**2)/(2*d),out=Math.sqrt(Math.max(0,.23**2-along**2))
  const ankle=[hip[0]+dx/d*along+dy/d*out,hip[1]+dy/d*along-dx/d*out]
  ctx.strokeStyle=color
  ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(...hip);ctx.lineTo(...ankle);ctx.stroke()
  const droop=isDown?0:.05*Math.sin(Math.PI*k)
  ctx.lineWidth=.018;ctx.beginPath();ctx.moveTo(...ankle);ctx.lineTo(...foot);ctx.lineTo(foot[0]+.06,foot[1]-droop);ctx.moveTo(...foot);ctx.lineTo(foot[0]-.025,foot[1]+.01-droop/2);ctx.stroke()
 }
 leg(.5,'#3b383b')
 // The body tips forward to feed.
 ctx.save()
 ctx.translate(...hip);ctx.rotate(-.34*feed);ctx.translate(0,-.49)
 const nod=.014*Math.sin(phase*4*Math.PI)*(1-feed)
 const up=[[.15,.6],[.3,.63],[.15,.8],[.235+nod,.93+.03*look]],down=[[.15,.585],[.3,.55],[.43,.47],[.45,.3]]
 const [base,bend,throat,head]=blend(up,down,feed)
 const neck=(color,width,dx,dy)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(base[0]+dx,base[1]+dy)
  ctx.bezierCurveTo(bend[0]+dx,bend[1]+dy,throat[0]+dx,throat[1]+dy,...head);ctx.stroke()
 }
 // The neck widens toward the breast.
 shape(ctx,BODY,[[.02,.65],[.12,.665],[.215,.655],[.235,.615],[.2,.54],[.08,.5]])
 neck(SHADE,.062,0,0);neck(BODY,.046,-.006,.007);neck(LIGHT,.016,-.014,.014)
 // The body, in flat facets like the painting, with the drooping plumes over the tail.
 shape(ctx,SHADE,[[.21,.56],[.12,.49],[-.02,.455],[-.14,.475],[-.2,.52],[0,.58]])
 shape(ctx,BODY,[[.215,.64],[.21,.56],[.05,.53],[-.12,.51],[-.23,.55],[-.13,.635],[.03,.675],[.13,.67]])
 shape(ctx,LIGHT,[[.13,.67],[.03,.675],[-.13,.635],[-.04,.615],[.09,.625]])
 shape(ctx,RUST,[[.09,.625],[-.04,.615],[-.13,.56],[.02,.555]])
 shape(ctx,'#857f7a',[[.02,.555],[-.13,.56],[-.21,.52],[-.06,.515]])
 shape(ctx,SHADE,[[-.13,.635],[-.23,.59],[-.3,.5],[-.315,.4],[-.26,.45],[-.235,.395],[-.2,.47],[-.15,.55]])
 shape(ctx,BODY,[[-.12,.63],[-.22,.575],[-.27,.49],[-.2,.52],[-.14,.56]])
 shape(ctx,RUST,[[-.15,.6],[-.225,.55],[-.25,.49],[-.17,.55]])
 // The head: white cheek, red crown, amber eye and a long bill.
 ctx.translate(...head);ctx.rotate(lerp(-.1-.08*look,-.95,feed))
 shape(ctx,'#4b4745',[[.03,.017],[.09,.008],[.175,-.012],[.09,-.013],[.03,-.016]])
 ctx.fillStyle=LIGHT;ctx.beginPath();ctx.ellipse(.002,0,.043,.032,0,0,2*Math.PI);ctx.fill()
 shape(ctx,'#dedad2',[[-.03,.002],[.02,.004],[.03,-.016],[0,-.032],[-.03,-.02]])
 shape(ctx,'#c22f27',[[.052,.012],[.03,.03],[0,.036],[-.024,.028],[-.004,.012],[.022,.006]])
 ctx.fillStyle='#e8a02c';ctx.beginPath();ctx.arc(.013,.006,.0085,0,2*Math.PI);ctx.fill()
 ctx.fillStyle='#17120f';ctx.beginPath();ctx.arc(.014,.006,.0045,0,2*Math.PI);ctx.fill()
 ctx.restore()
 leg(0,LEG)
}

// Whole strides between stops, so that both feet are down whenever they stand still.
function plan(strides){
 const legs=[];let start=0,from=0
 for(const count of strides){
  const length=count*STRIDE,seconds=length/SPEED+EASE
  legs.push({start,from,seconds});start+=seconds+REST;from+=length
 }
 return {legs,length:from}
}
// How far a crane has walked, and how deep it is in which stop.
function follow({legs},time){
 const at=Math.max(0,legs.findLastIndex(({start})=>time>=start)),{start,from,seconds}=legs[at],t=T.MathUtils.clamp(time-start,0,seconds)
 const ramp=x=>Math.min(x,EASE)**2/(2*EASE)+Math.max(0,x-EASE)
 const distance=t<seconds/2?ramp(t):seconds-EASE-ramp(seconds-t)
 return {walked:from+distance*SPEED,stop:at,rest:at<legs.length-1?Math.max(0,time-start-seconds):0}
}

export function buildCranes(side,{obj,texture}){
 const width=WIDE*HEIGHT,height=TALL*HEIGHT
 const [ctx,material]=texture(WIDE*PIXELS,TALL*PIXELS),{map}=material
 material.transparent=true;material.depthWrite=false;material.toneMapped=false
 // Between the view and the layer of rain and glints.
 const mesh=obj(side,new T.PlaneGeometry(width,height),material,0,0,-.016)
 mesh.renderOrder=-1;mesh.raycast=()=>{};mesh.receiveShadow=false
 mesh.removeFromParent()
 const bottom=pair[1].ground-GROUND*HEIGHT
 mesh.position.y=bottom+height/2
 // They start just outside the window, and leave when the second one is past the other side.
 const outside=.5+pair[1].gap,across=(RIGHT-LEFT)/HEIGHT+2*outside
 let trip=null,elapsed=0,wait=0,way=1

 function start(){
  // The first pair heads for the oak, and the next comes back from it.
  way=-way;elapsed=0
  const first=8+Math.floor(3*Math.random()),second=6+Math.floor(3*Math.random())
  trip=plan([first,second,Math.ceil(across/STRIDE)-first-second])
  side.add(mesh)
 }
 function stop(seconds){
  trip=null;wait=seconds;mesh.removeFromParent()
 }
 function draw(){
  const cranes=pair.map(bird=>({...bird,...follow(trip,elapsed-bird.lag)}))
  const lead=cranes[1].walked-outside
  const middle=way>0?LEFT+lead*HEIGHT:RIGHT-lead*HEIGHT
  mesh.position.x=middle
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,WIDE*PIXELS,TALL*PIXELS)
  // From here on, the canvas is in the room's units.
  const scale=PIXELS/HEIGHT
  ctx.setTransform(scale,0,0,-scale,(width/2-middle)*scale,(height+bottom)*scale)
  ctx.save()
  // The oak and the edge of the view hide them.
  ctx.beginPath()
  for(const [x,y] of oak)ctx.lineTo(x,y)
  ctx.lineTo(oak.at(-1)[0],bottom);ctx.lineTo(RIGHT,bottom);ctx.lineTo(RIGHT,oak[0][1]);ctx.clip()
  ctx.lineCap=ctx.lineJoin='round'
  for(const {size,gap,ground,feeds,walked,stop,rest} of cranes){
   ctx.save()
   ctx.translate(middle+way*(gap+walked-cranes[1].walked)*HEIGHT,ground);ctx.scale(way*size*HEIGHT,size*HEIGHT)
   ctx.fillStyle='rgba(12,26,14,.42)';ctx.beginPath();ctx.ellipse(-.02,-.004,.3,.026,0,0,2*Math.PI);ctx.fill()
   // One feeds while the other keeps watch, and at the next stop they change over.
   const still=smoothstep(rest,0,.9)*(1-smoothstep(rest,REST-1.1,REST-.1)),isFeeding=stop%2===feeds
   drawCrane(ctx,walked/STRIDE,STRIDE/size,isFeeding?still*(.93+.07*Math.sin(rest*7)):0,isFeeding?0:still)
   ctx.restore()
  }
  ctx.restore()
  map.needsUpdate=true
 }
 return {
  // land is the color of the daylight on the grass, and shown how far the day picture has faded in.
  update({isDay,sunLevel,land},shown,delta,motionOn){
   // Never at night. They fade with the last of the sun.
   if(!isDay){if(trip)stop(20);return}
   if(motionOn){
    if(trip)elapsed+=delta
    else if((wait-=delta)<=0&&sunLevel>8)start()
   }
   if(!trip)return
   material.opacity=shown*smoothstep(sunLevel,0,4);material.color.copy(land)
   if(elapsed>trip.legs.at(-1).start+trip.legs.at(-1).seconds+pair[0].lag)stop(50+40*Math.random())
   else draw()
  },
  dispose(){mesh.geometry.dispose();map.dispose();material.dispose()},
 }
}
