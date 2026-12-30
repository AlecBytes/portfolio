import * as T from 'three-office'
import {joinParts} from '../join.js'

const pi=Math.PI,GOLD='#eeb23e',PURPLE='#8b3fd0',MINT='#4fc47c'
const V=T.Vector3

// Pennants on a cord that hangs a little in the middle, with a star between the words.
const PENNANTS=['HAPPY','NEW','YEAR'].join('*'),WIDE=1536,TALL=200
function drawBanner(paint){
 const cell=WIDE/PENNANTS.length,hang=x=>16+22*(1-(2*x/WIDE-1)**2)
 paint.lineCap=paint.lineJoin='round'
 paint.strokeStyle='#f3dca6';paint.lineWidth=5;paint.beginPath()
 for(let x=4;x<=WIDE-4;x+=19)paint.lineTo(x,hang(x))
 paint.stroke()
 paint.textAlign='center';paint.textBaseline='middle';paint.font='bold 96px sans-serif'
 ;[...PENNANTS].forEach((letter,i)=>{
  const x=(i+.5)*cell,w=cell*.45
  paint.save();paint.translate(x,hang(x));paint.rotate(Math.atan((hang(x+1)-hang(x-1))/2))
  if(letter==='*'){
   paint.fillStyle=GOLD;paint.beginPath()
   for(let k=0;k<10;k++){const r=k%2?17:40,a=k*pi/5-pi/2;paint.lineTo(r*Math.cos(a),62+r*Math.sin(a))}
   paint.fill();paint.restore();return
  }
  paint.shadowColor='rgba(16,4,20,.55)';paint.shadowBlur=9;paint.shadowOffsetY=5
  paint.beginPath();paint.moveTo(-w,-2);paint.lineTo(w,-2);paint.lineTo(w,112);paint.lineTo(0,148);paint.lineTo(-w,112);paint.closePath()
  paint.fillStyle=i%2?'#1f7a4a':'#6a2bb0';paint.fill()
  paint.shadowColor='transparent';paint.strokeStyle=GOLD;paint.lineWidth=5;paint.stroke()
  paint.fillStyle='#fff3d6';paint.fillText(letter,0,62);paint.restore()
 })
}

// The middle of each foil digit as strokes, one unit high. A digit is as wide as .9. A stroke that ends where
// it starts is a loop.
const DIGITS=[
 [[[0,1],[-.3,.86],[-.38,.5],[-.3,.14],[0,0],[.3,.14],[.38,.5],[.3,.86],[0,1]]],
 [[[-.2,.8],[.06,1]],[[.06,1],[.06,0]]],
 [[[-.36,.74],[-.24,.95],[.04,1],[.32,.86],[.32,.6],[.02,.28],[-.36,0]],[[-.36,0],[.38,0]]],
 [[[-.34,.88],[0,1],[.32,.8],[.2,.58],[-.06,.54]],[[-.06,.54],[.28,.46],[.36,.22],[.06,0],[-.36,.1]]],
 [[[.16,1],[-.38,.32]],[[-.38,.32],[.4,.32]],[[.16,1],[.16,0]]],
 [[[.34,1],[-.28,1]],[[-.28,1],[-.32,.56]],[[-.32,.56],[.04,.64],[.36,.36],[.08,.02],[-.36,.1]]],
 [[[.26,.98],[-.14,.8],[-.37,.34],[-.2,.05],[.08,0],[.36,.22],[.22,.5],[-.06,.54],[-.34,.36]]],
 [[[-.38,1],[.38,1]],[[.38,1],[-.08,0]]],
 [[[0,.54],[.3,.7],[.24,.93],[0,1],[-.24,.93],[-.3,.7],[0,.54],[-.36,.36],[-.3,.1],[0,0],[.3,.1],[.36,.36],[0,.54]]],
 [[[-.26,.02],[.14,.2],[.37,.66],[.2,.95],[-.08,1],[-.36,.78],[-.22,.5],[.06,.46],[.34,.64]]],
]
const DIGIT=.46,FAT=.145
// The balloons. Each has a color, how high it floats above its weight and where it lies the next day. Floating,
// they stay clear of the window in the opening view, and on the floor, of the green and the way to it.
const WEIGHT=[2.75,2.25],balloons=[
 {color:'#9a4fe6',height:2.75,lean:[0,.09],floor:[-1.05,2.04],turn:.4},
 {color:'#ffce4e',height:2.32,lean:[-.03,.05],floor:[-.62,2.13],turn:1.5},
 {color:MINT,height:1.92,lean:[.02,.1],floor:[-2.66,.62],turn:-.7},
]

// Fills room with what hangs and stands there. Returns a function that sways the balloons.
export function buildDecorations(room,{year,isEve},{obj,cyl,group,texture,printed,shadow,anisotropy}){
 // Paler than gold, because the room's violet light turns it orange at night.
 const foil=new T.MeshStandardMaterial({color:'#ffc94e',roughness:.24,metalness:.4})
 const still=group(room)

 // The window wall, where x runs toward the open side of the room.
 const side=group(still,3,0,0);side.rotation.y=-pi/2
 const [paint,{map}]=texture(WIDE,TALL)
 drawBanner(paint);map.anisotropy=anisotropy
 const cloth=printed(map,new T.Color(1.5,1.5,1.5));cloth.transparent=true;cloth.depthWrite=false
 const banner=obj(side,new T.PlaneGeometry(2.62,2.62*TALL/WIDE),cloth,.58,3.585,.082);banner.castShadow=false
 // Below the window, high enough for the ball's track.
 const tube=(points,isLoop)=>{
  const path=new T.CatmullRomCurve3(points.slice(isLoop?1:0).map(([x,y])=>new V(x,y,0)),isLoop,'centripetal')
  return new T.TubeGeometry(path,points.length*5,FAT,12,isLoop)
 }
 const end=new T.SphereGeometry(FAT,14,10)
 ;[...String(year)].forEach((digit,i,all)=>{
  const number=group(side,-.16+i*.455,.36,.14);number.scale.setScalar(DIGIT)
  for(const stroke of DIGITS[digit]){
   const first=stroke[0],last=stroke.at(-1),isLoop=first[0]===last[0]&&first[1]===last[1]
   obj(number,tube(stroke,isLoop),foil,0,0,0)
   if(!isLoop)for(const [x,y] of [first,last])obj(number,end,foil,x,y,0)
  }
  // By the next day the last one is losing its gas.
  if(!isEve&&i===all.length-1){number.rotation.z=-.36;number.position.y-=.07}
 })

 // Tinsel in swags along the top of the back wall, with small lights in it.
 {
  const HOOKS=6,BEADS=26,left=-2.98,step=1.16,tinsel=[],lights=[]
  for(let i=0;i<(HOOKS-1)*BEADS+1;i++){
   const f=i/BEADS,sag=4*(f%1)*(1-f%1),spot=new V(left+f*step,3.7-.15*sag,-2.2)
   ;(i%5===2?lights:tinsel).push(spot)
  }
  const at=new T.Matrix4(),turn=new T.Quaternion(),size=new V()
  const strung=(shape,material,spots,colors)=>{
   const mesh=new T.InstancedMesh(shape,material,spots.length)
   spots.forEach((spot,i)=>{
    mesh.setMatrixAt(i,at.compose(spot,turn.setFromEuler(new T.Euler(i*1.7,i*2.3,i*.9)),size.setScalar(.85+.3*(i*.618%1))))
    if(colors)mesh.setColorAt(i,colors[i%colors.length])
   })
   mesh.raycast=()=>{};still.add(mesh)
  }
  strung(new T.OctahedronGeometry(.037),new T.MeshStandardMaterial({roughness:.3,metalness:.3,flatShading:true}),tinsel,[GOLD,GOLD,PURPLE,GOLD,MINT].map(color=>new T.Color(color)))
  strung(new T.IcosahedronGeometry(.021,1),new T.MeshBasicMaterial({color:'#ffe2a0'}),lights)
 }

 // A bottle on ice and two glasses at the right end of the desk.
 {
  const bar=group(still,1.5,1.125,-.62);bar.scale.setScalar(1.55)
  const turned=(parent,points,material,x=0,y=0,z=0)=>obj(parent,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),28),material,x,y,z)
  const steel=new T.MeshStandardMaterial({color:'#c3c8d8',metalness:.45,roughness:.26,side:T.DoubleSide})
  const bottleGreen=new T.MeshStandardMaterial({color:'#23553a',roughness:.3}),ice=new T.MeshStandardMaterial({color:'#d5e8ff',roughness:.3,flatShading:true})
  turned(bar,[[0,0],[.082,0],[.09,.012],[.106,.19],[.114,.194],[.114,.206],[.103,.206],[.098,.17]],steel)
  for(let i=0;i<9;i++){
   const a=i*2.4,r=i?.062:0,cube=obj(bar,new T.BoxGeometry(.042,.042,.042),ice,r*Math.cos(a),.183+.006*(i%3),r*Math.sin(a))
   cube.rotation.set(i,i*1.7,0)
  }
  const bottle=group(bar,-.018,.07,.004);bottle.rotation.set(-.1,0,.24)
  turned(bottle,[[0,0],[.045,0],[.045,.175],[.038,.215],[.02,.262],[.0165,.3]],bottleGreen)
  turned(bottle,[[.0462,.105],[.0462,.165]],'#f3e2b8')
  turned(bottle,[[.0325,.226],[.0212,.262],[.0185,.3],[.0195,.312],[.0195,.322],[.012,.326]],foil)
  if(isEve)turned(bottle,[[.012,.32],[.021,.336],[.019,.352],[0,.357]],foil)
  // The cork, once the bottle is open.
  else cyl(bar,'#c99a66',.13,.013,.2,.013,.036).rotation.set(pi/2,0,1.1)
  const glass=new T.MeshStandardMaterial({color:'#e8ecff',transparent:true,opacity:.34,roughness:.12,side:T.DoubleSide,depthWrite:false})
  const bubbly=new T.MeshStandardMaterial({color:'#ffcf6b',roughness:.4,emissive:'#5a3a08'})
  for(const [x,z] of [[-.13,.14],[.1,.175]]){
   const flute=group(bar,x,0,z)
   turned(flute,[[0,.003],[.038,.003],[.034,.007],[.006,.014],[.0045,.085],[.016,.1],[.027,.135],[.028,.18],[.024,.225]],glass).castShadow=false
   if(isEve)turned(flute,[[0,.1],[.0145,.103],[.0245,.136],[.0255,.18],[.0235,.198],[0,.198]],bubbly)
   shadow(room,1.5+1.55*x,1.1275,-.62+1.55*z,.17,.17)
  }
  shadow(room,1.5,1.1272,-.62,.56,.56)
 }

 // Round balloons on ribbons beside the window. The next day they lie on the floor.
 const skin=color=>new T.MeshStandardMaterial({color,roughness:.27})
 const profile=Array.from({length:19},(_,i)=>{const a=i/18*pi,y=-Math.cos(a);return new T.Vector2(.165*Math.sin(a),.19*y*(y<0?1.2:1))})
 const round=new T.LatheGeometry(profile,26),knot=new T.ConeGeometry(.026,.036,10)
 const ribbon=new T.MeshStandardMaterial({color:'#f3dca6',roughness:.5}),swaying=[]
 const tied=(parent,color,x,y,z)=>{const one=group(parent,x,y,z),latex=skin(color);obj(one,round,latex,0,0,0);obj(one,knot,latex,0,-.24,0);return one}
 const string=(parent,points)=>{obj(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new V(...p))),24,.0045,4,false),ribbon,0,0,0).castShadow=false}
 for(const {color,height,lean:[x,z],floor:[fx,fz],turn} of balloons){
  if(isEve){
   const float=group(room,WEIGHT[0],.1,WEIGHT[1])
   tied(float,color,x,height,z)
   string(float,[[0,0,0],[x*.2+.012,height*.35,z*.2],[x*.7-.01,height*.7,z*.7],[x,height-.255,z]])
   swaying.push(float)
  }else{
   const lying=group(still,fx,.21,fz);lying.rotation.set(1.25,turn,0,'YXZ')
   tied(lying,color,0,0,0);shadow(room,fx,.0385,fz,.42,.42)
   const back=group(still,fx,.05,fz);back.rotation.y=turn
   string(back,[[0,.09,-.24],[.03,0,-.33],[-.05,0,-.42],[.06,0,-.5],[-.04,0,-.6]])
  }
 }
 if(isEve)cyl(still,GOLD,WEIGHT[0],.075,WEIGHT[1],.05,.09,.07)
 // Curled paper streamers, off the path of the tortoise.
 else for(const [color,x,z,turn,curls] of [[PURPLE,-.3,2.17,.1,3],[GOLD,-2.15,1.98,-.5,5],[MINT,1.62,.55,1.2,5]]){
  const path=Array.from({length:curls*10+1},(_,i)=>{const a=i/10*2*pi;return new V(i*.013,.048+.036*Math.sin(a),.05*Math.cos(a)+.02*Math.sin(i*.21))})
  const curl=group(still,x,.03,z);curl.rotation.y=turn
  obj(curl,new T.TubeGeometry(new T.CatmullRomCurve3(path),curls*18,.0085,4,false),color,0,0,0)
 }

 joinParts(still,obj)
 // From behind the ball they would hide Alec's face, so they lean out of the room as it turns that way.
 return (t,yaw)=>{
  const aside=T.MathUtils.smoothstep(yaw,-.6,-.1)
  swaying.forEach((float,i)=>{float.rotation.z=.018*Math.sin(t*.7+i*1.9)-.2*aside;float.rotation.x=.014*Math.sin(t*.53+i*2.6)+.12*aside})
 }
}
