import {drawPython} from './algorithms.js'
import {drawAgent} from './agent.js'
import {isDaylit,isDecember,localHour} from '../time.js'
import {pictures,sharpen} from '../pictures.js'
import {daylightAt} from './daylight.js'
import {buildView} from './view.js'
import {buildWatch} from './watch.js'
import {buildWallClock} from './wallClock.js'
import {buildLesPaul} from './guitar.js'
import {buildBaseball} from './baseball.js'
import {buildBilliard} from './billiard.js'
import {buildBooks} from './books.js'
import {buildComputer} from './computer.js'
import {buildSpeakers} from './speakers.js'
import {buildHeadphoneLights} from './headphoneLights.js'
import {buildViolin} from './violin.js'
import {buildTortoise} from './tortoise.js'
import {buildSantaHat} from './santaHat.js'
import {buildHair} from './hair.js'
import {buildHand} from './hand.js'
import {buildShirt} from './shirt.js'
import {AHEAD,STAND_Z,STRETCH,buildBreakHand,chairMoves,noReach,reachMoves} from './stretch.js'
import {WALK_END,WALK_START,placeShoe,walkPose} from './walk.js'
import {buildShoe} from './shoe.js'
import {buildController} from './controller.js'
import {buildLatte} from './latte.js'
import {buildDeskPad} from './deskPad.js'
import {buildHandheld} from './handheld.js'
import {buildKeyboard} from './keyboard.js'
import {buildPopMouse} from './mouse.js'
import {buildMasterMouse} from './masterMouse.js'
import {buildLighting} from './lighting.js'
import * as T from 'three-office'
// Builds the room once. The engine moves its canvas between hosts and calls render().
// select receives the id of a clicked object. assets is the LoadingManager for textures.
// mute turns the site music off, or on when it receives false.
// onInput runs when a visitor changes the room, which may not be drawing at the time.
// onTime receives the time to show in minutes, and whether a whole day is playing.
export function createRoom({select,mute,assets,onInput,onTime}){
const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,60),pi=Math.PI
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
// Reading shader errors makes the page wait for the graphics card, so only development does it.
renderer.debug.checkShaderErrors=process.env.NODE_ENV!=='production'
const canvas=renderer.domElement,loader=new T.TextureLoader(assets)
function add(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z),cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1),mats={}
function material(c){if(c.isMaterial)return c;return mats[c]??=(c[0]=='!'?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.74}))}
function obj(p,g,c,x,y,z,w=1,h=1,d=1){let a=add(p,new T.Mesh(g,material(c)),x,y,z);a.scale.set(w,h,d);a.receiveShadow=true;a.castShadow=!a.material.isMeshBasicMaterial;return a}
const box=(p,c,x,y,z,w,h,d)=>obj(p,cube,c,x,y,z,w,h,d),ball=(p,c,x,y,z,w,h,d)=>obj(p,orb,c,x,y,z,w,h,d),cyl=(p,c,x,y,z,r,h,r2=r)=>obj(p,new T.CylinderGeometry(r,r2,h,16),c,x,y,z)
function rod(p,c,a,b,r){let v=new T.Vector3(...a),u=new T.Vector3(...b),mid=v.clone().lerp(u,.5),o=cyl(p,c,...mid,r,v.distanceTo(u));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return o}
function texture(w,h,settings){let a=document.createElement('canvas');a.width=w;a.height=h;let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;return [a.getContext('2d',settings),new T.MeshBasicMaterial({map:tex})]}
// Drawings and photos that the room lights, unlike screens and signs, which glow.
const printed=(map,color=0xffffff)=>new T.MeshStandardMaterial({map,color,roughness:.8})
const dark='#241f32',black='#151524',silver='#9792a7',wood='#97513c',brown='#543035',cream='#fff1ce',purple='#7941ad',violet='!#cd89ff',mint='!#a5fba5',gold='#df9857',wall='#613953',hair='#291d2a',red='#b12736'
const skin=new T.MeshStandardMaterial({color:'#dc9166',roughness:.86})
box(scene,brown,0,-.13,0,6.2,.24,4.7)
for(let i=0;i<20;i++)box(scene,['#ae6245','#a45841','#ba7050'][i%3],0,0,i*.232-2.2,6.16,.046,.226)
box(scene,wall,0,1.89,-2.31,6.2,3.8,.13)
const side=group(scene,3,0,0);side.rotation.y=-pi/2
for(let [x,y,w,h] of [[-1.54,1.9,1.56,3.8],[2.13,1.9,.42,3.8],[.58,.54,2.68,1.08],[.58,3.57,2.68,.46]])box(side,wall,x,y,0,w,h,.13)
for(let x of [-.76,.58,1.92])box(side,wood,x,2.21,.07,.09,2.38,.17)
for(let y of [1.08,2.45,3.34])box(side,wood,.58,y,.07,2.83,.1,.23)
const view=buildView(side,loader,Math.min(8,renderer.capabilities.getMaxAnisotropy()),{obj,texture})
box(scene,wood,-.55,1.05,-1.12,4.76,.15,1.87)
for(let x of [-2.53,1.48]){box(scene,brown,x,.5,-1.1275,.68,1,1.595);for(let i=0;i<3;i++){box(scene,dark,x,.19+.32*i,-.34,.65,.30,.05);box(scene,silver,x,.24+.32*i,-.3,.25,.025,.04)}}
// Under-desk hanger and wireless over-ear headphones on the right. They hang here while music
// plays, and Alec wears them while it is muted.
const headset=group(scene,.67,.637,-.445),headsetHook=headset.position.clone()
headset.rotation.y=-.22
const headsetTurn=headset.quaternion.clone(),headsetSides=[],headsetBand=group(headset)
{
 const hook=group(scene,.67,.975,-.55)
 box(hook,black,0,-.019,0,.17,.038,.13)
 box(hook,dark,0,-.085,0,.069,.14,.057)
 box(hook,dark,0,-.145,.082,.085,.039,.21)
 box(hook,dark,0,-.119,.174,.085,.075,.036)
 const shell='#534962',pad='#171525'
 function band(radius,width,start,end,color){
  const arc=new T.Mesh(new T.TorusGeometry(radius,width,8,32,end-start),material(color))
  arc.rotation.z=start;arc.scale.z=1.8;arc.castShadow=true
  headsetBand.add(arc)
 }
 band(.248,.021,0,pi,shell)
 band(.224,.011,.4,pi-.4,pad)
 for(const s of [-1,1]){
  const slider=group(headset)
  box(slider,silver,0,-.045,0,.025,.122,.055)
  box(slider,shell,0,-.004,0,.047,.085,.082)
  const cup=group(headset,0,-.155,0)
  headsetSides.push({s,slider,cup})
  function layer(x,radius,depth,color){
   const piece=cyl(cup,color,s*x,0,0,radius,depth)
   piece.rotation.z=pi/2;piece.scale.x=1.2
  }
  layer(-.05,.116,.062,pad)
  layer(.007,.124,.058,shell)
  layer(.058,.095,.029,black)
  layer(.076,.066,.009,shell)
  const cushion=obj(cup,new T.TorusGeometry(.088,.03,8,24),pad,-s*.079,0,0)
  cushion.rotation.y=pi/2;cushion.scale.y=1.2
 }
}
const lightHeadphones=buildHeadphoneLights({band:headsetBand,cups:headsetSides},{obj,texture})
// Alec wears a Santa hat all December, by the visitor's calendar, unless the visitor takes it off.
const hasHat=isDecember()
let isHatOn=hasHat
// The band opens from its hanging shape to fit the head, and further over the Santa hat. spread holds
// the cups clear of the ears.
function flexHeadset(fit,spread){
 const wide=1+(isHatOn?.48:.39)*fit+.3*spread
 headsetBand.scale.set(wide,1+(isHatOn?.54:.4)*fit,1+.15*fit)
 for(const {s,slider,cup} of headsetSides){
  slider.position.x=s*.248*wide
  cup.position.x=s*(.228+.097*fit+.09*spread)
  cup.rotation.z=-s*(.15-.1*fit)
 }
}
const padTop=buildDeskPad(scene,-.55,1.125,-.98,{group,obj,texture,printed,anisotropy:Math.min(8,renderer.capabilities.getMaxAnisotropy())})
const targets=[]
function target(n,p,x,y,z){let g=group(p,x,y,z);g.userData.id=n;targets.push(g);return g}
// The headphones and both speakers turn the music on and off.
const MUSIC=14
headset.userData.id=MUSIC;targets.push(headset)
let screen=target(0,scene,-.67,2.01,-1.76)
box(screen,black,0,-.46,-.09,.105,.85,.11)
const [code,display]=texture(1024,384)
display.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
function write(t,m,clock){
 drawPython(code,t,clock)
 drawAgent(code,clock,m)
 display.map.needsUpdate=true}
for(let i=0;i<15;i++){
 let a=(i-7)*.042,g=group(screen,Math.sin(a)*4.7,0,4.7*(1-Math.cos(a)));g.rotation.y=-a
 box(g,black,0,0,0,.206,1.15,.084)
 let geo=new T.PlaneGeometry(.199,1.06),uv=geo.attributes.uv;for(let k=0;k<4;k++)uv.setX(k,(i+uv.getX(k))/15);obj(g,geo,display,0,0,.046)
}
const [sign,ink]=texture(1024,200);sign.fillStyle='#241b32';sign.fillRect(0,0,1024,200);sign.font='bold 135px sans-serif';sign.textBaseline='middle';sign.shadowBlur=18;sign.shadowColor='#df84ff';sign.fillStyle='#bbffb8';sign.fillText('</>',46,105);sign.fillStyle='#efbafa';sign.fillText('Alec',358,105,275);sign.fillStyle='#bcffbc';sign.fillText('Bytes',638,105,355)
box(scene,dark,-.77,3,-2.11,2.45,.55,.12);obj(scene,new T.PlaneGeometry(2.4,.49),ink,-.77,3,-2.04)
// The bookshelf stops short of hiding the sign below it.
box(scene,wood,-1.41,3.355,-2.06,1.32,.05,.33)
buildBooks(scene,-1.95,3.38,-2.075,{group,obj,box,texture})
// Three floating walnut shelves beside the sign.
const shelves=group(scene,-2.6,0,-2.02)
for(const y of [3.46,2.94,2.08])box(shelves,wood,0,y,0,.8,.059,.45)
buildBaseball(shelves,3.4895,{group,obj,cyl,wood:brown,red})
// The handheld is on the left, where the 8 ball does not hide it in the opening view.
buildBilliard(shelves,.2,2.9695,{group,obj,cyl,wood:brown,texture})
const handheld=target(1,shelves,-.17,2.9695,-.01);handheld.rotation.y=-.44
buildHandheld(handheld,{obj,box,group,texture,wood:brown})
const cooper=target(8,shelves,0,2.446,.025)
cooper.rotation.set(-.09,-.44,0,'YXZ')
box(cooper,brown,0,0,0,.6,.67,.05)
box(cooper,gold,0,0,.026,.566,.636,.009)
box(cooper,cream,0,0,.032,.546,.616,.006)
const dogPhoto=loader.load(pictures.cooper.small)
dogPhoto.colorSpace=T.SRGBColorSpace
dogPhoto.repeat.set(.57,.485);dogPhoto.offset.set(.18,.35)
obj(cooper,new T.PlaneGeometry(.5,.57),printed(dogPhoto,new T.Color(2.6,2.6,2.6)),0,0,.037)
const deskLamp=target(12,scene,.42,3.43,-1.56)
rod(deskLamp,dark,[0,-.22,-.69],[0,.13,0],.035);cyl(deskLamp,dark,0,0,0,.09,.22,.28)
const bulb=cyl(deskLamp,new T.MeshBasicMaterial(),0,-.115,0,.25,.02)
// The computer stands under the desk between the drawers and the chair.
const pc=target(4,scene,-1.62,.023,-.36)
const spinFans=buildComputer(pc,{obj,box,cyl,group,texture})
// Hung by their necks on the wall beside the monitor.
const violin=target(11,scene,2.345,2.67,-2.16)
// A slightly larger invisible target makes the thin neck easy to tap.
const violinHit=box(violin,new T.MeshBasicMaterial({visible:false}),0,.29,0,.45,1.28,.22)
violinHit.castShadow=violinHit.receiveShadow=false
buildViolin(group(violin,0,.055,-.072),{obj,box,ball,cyl,rod,group,texture})
box(violin,wood,0,.72,-.065,.2,.27,.04)
for(const j of [-1,1])rod(violin,dark,[j*.046,.655,-.05],[j*.046,.675,.085],.016)
const lesPaul=group(scene,1.78,2.36,-2.222)
buildLesPaul(lesPaul,{obj,box,cyl,rod,group,texture})
box(lesPaul,wood,0,1.03,-.008,.2,.27,.03)
for(const j of [-1,1])rod(lesPaul,dark,[j*.062,.965,0],[j*.062,.99,.17],.018)
const updateSpeakers=buildSpeakers((...at)=>target(MUSIC,scene,...at),[[-2.5,1.125,-1.6,0],[1.2,1.125,-1.55,-.25]],{obj,box,cyl,group})
// The letters are left of the middle, so the keyboard stands a little to his right.
const tapKey=buildKeyboard(scene,-.542,padTop,-.593,{obj,group,texture})
const leftMouse=group(scene,-1.48,1.18,-.56),rightMouse=group(scene,.23,1.18,-.56)
buildPopMouse(leftMouse,{obj,texture})
buildMasterMouse(rightMouse,{obj,group,texture})

// Magnetic charging stand and iPhone share the existing project hit target.
{
 const stand=target(2,scene,-2.06,1.125,-1.2)
 const white='#f6f7ff',metal=new T.MeshStandardMaterial({color:0xe1e3eb,roughness:.26,metalness:.24})
 function rounded(w,h,r){
  const path=new T.Shape(),x=w/2,y=h/2
  path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r)
  path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y)
  path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r)
  path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y)
  return path
 }
 cyl(stand,'#96949e',0,.006,0,.187,.012)
 cyl(stand,white,0,.026,0,.20,.034,.202)
 cyl(stand,white,0,.045,0,.195,.006,.20)
 obj(stand,new T.ShapeGeometry(rounded(.194,.15,.031)),'#e1e7ef',0,.049,.023).rotation.x=-pi/2
 cyl(stand,white,0,.054,-.098,.026,.013)
 cyl(stand,metal,0,.234,-.098,.015,.354)
 const device=group(stand,0,.379,.013)
 device.rotation.x=-.32
 cyl(device,white,0,0,-.037,.104,.042).rotation.x=pi/2
 cyl(device,metal,0,0,-.084,.035,.058).rotation.x=pi/2
 obj(device,new T.ExtrudeGeometry(rounded(.261,.546,.048),{depth:.026,bevelSize:.004,bevelThickness:.004,bevelSegments:3}),metal,0,0,-.013)
 for(const s of [-1,1]){
  for(const y of [-.204,.204])box(device,'#787582',s*.134,y,0,.002,.005,.025)
  for(const y of s<0?[.05,.118]:[.06])box(device,'#888591',s*.136,y,0,.005,s<0?.049:.077,.012)
 }
 const [glass,face]=texture(480,1000)
 const gleam=glass.createLinearGradient(0,0,420,1000)
 for(const [stop,color] of [[0,'#28252a'],[.42,'#08080a'],[.72,'#101013'],[1,'#212025']])gleam.addColorStop(stop,color)
 glass.fillStyle=gleam;glass.fillRect(0,0,480,1000)
 glass.fillStyle='#000';glass.beginPath();glass.roundRect(170,30,140,44,22);glass.fill()
 glass.fillStyle='#262439';glass.beginPath();glass.arc(284,52,9,0,2*pi);glass.fill()
 glass.strokeStyle=glass.fillStyle='#00fa76';glass.lineWidth=27
 glass.beginPath();glass.arc(240,496,157,0,2*pi);glass.stroke()
 glass.beginPath();glass.moveTo(275,426);glass.lineTo(191,508);glass.lineTo(235,508);glass.lineTo(206,566);glass.lineTo(290,481);glass.lineTo(246,481);glass.closePath();glass.fill()
 glass.font='27px sans-serif';glass.fillStyle='white';glass.textAlign='center';glass.fillText('100% Charged',240,711)
 face.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 const panel=new T.ShapeGeometry(rounded(.254,.539,.045)),uv=panel.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/.254,.5+uv.getY(i)/.539)
 obj(device,new T.ShapeGeometry(rounded(.264,.549,.048)),'!#040405',0,0,.0175)
 obj(device,panel,face,0,0,.018)
}
// Along the back edge of the pad, clear of the phone in the opening view. 12 o'clock is on the right.
const watch=target(13,scene,-.98,padTop,-1.595);watch.rotation.y=-pi/2
const showTime=buildWatch(watch,{obj,box,cyl,group,texture,printed})
// At the back of the desk pad, turned slightly toward the opening view.
const pad=target(3,scene,.16,padTop,-1.57);pad.rotation.y=-.3;pad.scale.setScalar(2/3)
buildController(pad,{obj,box,ball,cyl,group,texture})
// Latte at the near left corner of the desk.
const drawSteam=buildLatte(scene,-2.67,1.125,-.55,{group,obj,texture,wood:brown,brass:gold})
// Seated figure facing the keyboard
const man=group(scene,-.61,0,.32)
const chair=target(9,scene,-.61,0,.32)
cyl(chair,black,0,.37,.2,.065,.64)
for(let i=0;i<5;i++){let x=.52*Math.sin(i*1.257),z=.2+.52*Math.cos(i*1.257);rod(chair,dark,[0,.24,.2],[x,.13,z],.05);ball(chair,black,x,.1,z,.087,.095,.086)}
box(chair,dark,0,.69,.19,.94,.17,.84);box(chair,black,0,1.34,.63,.87,1.34,.16).rotation.x=.16;box(chair,dark,0,2.01,.73,.58,.27,.22)
const hips=group(man,0,.87,.14),trousers='#1d1c30'
// Keep the trouser front inside the shirt hem. Round only the seat and
// the two thigh attachments so the legs can pivot independently.
sculpt(hips,trousers,[
 [-.135,.235,-.088,.147],
 [-.09,.301,-.128,.202],
 [-.045,.332,-.148,.224],
 [.005,.34,-.156,.228],
 [.058,.327,-.153,.208]
],16)
const joint=new T.SphereGeometry(1,18,12)
for(const side of [-1,1]){
 obj(hips,joint,trousers,side*.185,-.016,.03,.152,.132,.158)
}
const torso=group(man,0,.90,.19)
torso.rotation.x=-.18
// Cross sections run upward, with the front facing -Z.
function sculpt(parent,color,rows,n=24){
 const vertices=[],indices=[]
 rows.forEach(([y,width,front,back,offset=0,power=1],j)=>{
  for(let i=0;i<n;i++){
   const a=i*2*pi/n,cs=Math.cos(a),sn=Math.sin(a)
   vertices.push(offset+width*sn,y,(back+front)/2-(back-front)/2*Math.sign(cs)*Math.abs(cs)**power)
   if(j){const a0=(j-1)*n+i,b=(j-1)*n+(i+1)%n
    indices.push(a0,a0+n,b,b,a0+n,b+n)}
  }
 })
 const end=(rows.length-1)*n
 for(let i=1;i<n-1;i++)indices.push(0,i,i+1,end,end+i+1,end+i)
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setIndex(indices);geom.computeVertexNormals()
 return obj(parent,geom,color,0,0,0)
}
const shirt='#722da2',trim='#542270'
const addSleeve=buildShirt(torso,{obj,color:shirt,trim})
sculpt(torso,skin,[[.86,.16,-.144,.121],[.99,.137,-.133,.127],[1.21,.148,-.172,.142]])
sculpt(torso,trim,[[.889,.196,-.17,.147],[.929,.174,-.158,.142],[.935,.151,-.139,.124]])
const head=group(torso,0,1.285,-.058)
sculpt(head,skin,[
 [-.314,.06,-.28,-.155],[-.298,.109,-.308,-.082],[-.26,.157,-.311,.012],
 [-.214,.194,-.305,.035,0,.72],[-.158,.214,-.306,.122,0,.68],
 [-.106,.224,-.294,.189,0,.76],[-.048,.239,-.296,.236,0,.72],
 [.004,.237,-.277,.26,0,.68],[.055,.241,-.302,.275,0,.72],
 [.142,.245,-.296,.281],[.209,.24,-.274,.264],[.273,.216,-.21,.236],
 [.329,.142,-.139,.173],[.353,.034,-.019,.066]],32)
sculpt(head,skin,[[-.107,.027,-.323,-.273],[-.089,.052,-.355,-.267],[-.069,.044,-.362,-.269],[-.047,.036,-.355,-.26],[.043,.022,-.309,-.255],[.067,.022,-.294,-.261]],12)
const lids=[],beard='#462925'
function strand(coords,radii,sides=6){
 const path=new T.CatmullRomCurve3(coords.map(a=>new T.Vector3(...a)))
 const geo=new T.TubeGeometry(path,12,1,sides,false),pos=geo.attributes.position
 for(let i=0;i<=12;i++){
  const f=i/12*(radii.length-1),k=Math.floor(f),r=T.MathUtils.lerp(radii[k],radii[k+1]??radii[k],f-k)
  const center=path.getPointAt(i/12)
  for(let j=0;j<=sides;j++){
   const m=i*(sides+1)+j,v=new T.Vector3().fromBufferAttribute(pos,m).sub(center).multiplyScalar(r).add(center)
   pos.setXYZ(m,...v)
  }
 }
 return geo
}
const stroke=(p,c,coords,radii)=>obj(p,strand(coords,radii),c,0,0,0)
for(let s of [-1,1]){
 let ear=group(head,s*.236,-.046,.003)
 obj(ear,joint,skin,0,0,0,.043,.089,.055)
 obj(ear,joint,'#c4774f',s*.037,.008,.002,.01,.057,.033)
 obj(ear,joint,skin,s*.045,-.006,-.012,.009,.036,.017)
 obj(head,joint,skin,s*.041,-.086,-.315,.029,.021,.029)
 ball(head,'#753c32',s*.038,-.099,-.337,.014,.006,.009)
 let eye=group(head,s*.108,.006,-.26);eye.rotation.y=-s*.39;lids.push(eye)
 ball(eye,'#edd0b4',0,0,0,.054,.019,.014)
 ball(eye,'#482821',-.004,.001,-.013,.018,.018,.007)
 ball(eye,'#1c141c',-.004,.001,-.018,.011,.013,.004)
 ball(eye,'!#ffeccc',-.01,.007,-.022,.0035,.0035,.002)
 stroke(eye,beard,[[-.057,0,0],[0,.017,-.013],[.057,0,0]],[.002,.006,.002])
 stroke(head,hair,[[s*.038,.047,-.301],[s*.097,.063,-.289],[s*.148,.067,-.262],[s*.19,.049,-.215]],[.009,.016,.012,.002])
 stroke(head,beard,[[0,-.137,-.311],[s*.038,-.129,-.31],[s*.082,-.139,-.292],[s*.119,-.172,-.263]],[.009,.015,.013,.002])
 stroke(head,'#7f3d36',[[0,-.173,-.31],[s*.057,-.174,-.302],[s*.104,-.163,-.278]],[.006,.005,.002])
 stroke(head,beard,[[0,-.292,-.306],[s*.062,-.289,-.294],[s*.109,-.26,-.255],[s*.134,-.239,-.227]],[.012,.013,.008,.001])
}
ball(head,'#b86752',0,-.19,-.303,.063,.01,.009)
ball(head,beard,0,-.217,-.305,.027,.006,.003)
// Tapered sides and temples
const fade='#402c31'
sculpt(head,fade,[[-.158,.134,.056,.143],[-.113,.186,.04,.21],[-.058,.207,.047,.25],[.03,.237,.016,.28],[.106,.252,-.135,.297],[.215,.228,-.221,.269]],24)
for(let s of [-1,1]){
 ball(head,fade,s*.227,.105,-.029,.027,.094,.121)
 // Fills in behind the hairline.
 stroke(head,fade,[[s*.232,.05,-.045],[s*.222,.13,-.118],[s*.18,.2,-.185]],[.028,.036,.034])
 stroke(head,fade,[[s*.23,-.006,-.066],[s*.242,.072,-.082],[s*.211,.148,-.158],[s*.167,.196,-.225]],[.009,.02,.025,.021])
}
sculpt(head,'#33232a',[[.089,.244,-.122,.285],[.126,.25,-.161,.29],[.165,.253,-.222,.294],[.2,.252,-.285,.296],[.243,.247,-.275,.274]],28)
const topHair=buildHair(head,{obj,strand})
const santaHat=hasHat?buildSantaHat(head,{group,obj,sculpt,red,white:'#f3ecea'}):null
function setHat(isOn){
 if(!hasHat)return
 isHatOn=isOn;santaHat.visible=isOn;topHair.showLocks(!isOn)
}
setHat(true)
// How far down a finger is while typing, from 0 to 1. Fingers 0 to 3 are on the right hand and 4 to 7
// on the left, each from the index finger out. Keys follow each other in no clear order.
const KEYS_PER_SECOND=7
function keyPress(t,finger){
 const beat=t*KEYS_PER_SECOND,key=Math.floor(beat)
 let down=0
 // A press runs on into the next key.
 for(const k of [key-1,key]){
  const pick=Math.abs(Math.sin(k*12.9898)*43758.5453)%1
  if(Math.floor(pick*8)===finger)down=Math.max(down,Math.sin(pi*(beat-k)/2))
 }
 return down
}
// Aim the upper arm and forearm at a moving palm without stretching either bone.
function mouseArm(sleeve,side,mouse,hip,knee){
 const home=mouse.position.x,keyX=side*.195
 // The right mouse is taller and slopes down toward its buttons.
 const [rise,tip]=side>0?[.036,.2]:[.006,0]
 const V=T.Vector3,shoulder=sleeve.position,upper=.51,lower=.714
 obj(sleeve,strand([[0,-.24,0],[0,-.37,0],[0,-upper,0]],[.101,.096,.086,.077],16),skin,0,0,0)
 const fore=group(man),palm=group(man)
 palm.scale.x=side
 obj(fore,joint,skin,0,0,0,.077,.077,.077)
 obj(fore,strand([[0,0,0],[0,0,-.33],[0,0,-.66]],[.077,.082,.081,.073,.062,.053,.046,.04],16),skin,0,0,0)
 const fingers=buildHand(palm,{group,obj,sculpt,strand,joint,skin})
 const down=new V(0,-1,0),forward=new V(0,0,-1),axis=new V(),bend=new V(),elbow=new V()
 const breakHand=buildBreakHand(side,{man,torso,hip,knee})
 return (t,m,pose)=>{
  const {rest}=m
  const {reach,dx,dz,click}=m.side===side?m:idleMouse
  mouse.position.set(home+dx,1.18,-.56+dz)
  const lift=.137*4*reach*(1-reach)
  palm.position.set(T.MathUtils.lerp(keyX,home-man.position.x,reach)+dx,1.307+rise*reach+lift+.008*Math.sin(16*t+side-1)*(1-rest),-.74-.11*reach+dz)
  const {free,reach:{up}}=pose
  // The shoulders rise with raised arms.
  shoulder.set(side*.355,.79+.05*up,0).applyQuaternion(torso.quaternion).add(torso.position);shoulder.z+=.003
  palm.rotation.set(-tip*reach,side*(.19*(1-reach)-.04*reach),0)
  bend.set(side*(.26+reach*.24),-1,.2)
  const typing=(1-rest)*(1-reach)*(1-free)
  palm.position.x+=.012*Math.sin(m.typing*1.7+side)*typing
  const hand=breakHand(palm,bend,shoulder,pose)
  palm.position.copy(hand.at);palm.quaternion.copy(hand.turn);bend.copy(hand.elbow)
  fingers.forEach((digit,i)=>{
   const finger=side>0?i:i+4,press=keyPress(m.typing,finger)
   digit.rotation.x=hand.curl+typing*(.13-.27*press)
   tapKey(finger,typing*press)
  })
  fingers[0].rotation.x-=.101*click*(1-free)
  if(pose.g){
   const hold=side>0?pose.g.pickup:pose.g.carry
   const f=side>0?.79:.89
   gripPoint.set(-.036+.123*f,.185+1.59*f,.1+.47*f)
   man.worldToLocal(club.localToWorld(gripPoint))
   palm.position.lerp(gripPoint,hold)
   palm.quaternion.slerp(gripTurn.setFromEuler(gripAngle.set(.08,-side*.65,side*1.42)),hold)
   bend.lerp(axis.set(side*.63,-1,1),hold)
   for(const digit of fingers)digit.rotation.x=T.MathUtils.lerp(hand.curl,-1.2,hold)
  }
  const {away,grab,join,cups,release}=pose.wear
  const hold=(side>0?grab:join)*(1-release),raised=(side>0?cups:join)*(1-release)
  if(side>0)palm.position.lerp(gripPoint.set(.86,1.25,-.17),away*(1-release))
  if(hold){
   // The right hand lifts the band off its hook, then each hand takes a cup.
   const cup=headsetSides[side>0?1:0].cup.position
   gripPoint.set(cup.x+side*.13,cup.y-.02,0)
   if(side>0)gripPoint.lerp(bandGrip,1-cups)
   man.worldToLocal(headset.localToWorld(gripPoint))
   palm.position.lerp(gripPoint,hold)
   palm.position.x+=side*.2*Math.sin(pi*release)
   palm.rotation.x=T.MathUtils.lerp(palm.rotation.x,.9*raised-.5*(hold-raised),hold)
   palm.rotation.z=-side*1.45*raised
   for(const digit of fingers)digit.rotation.x=-.75*(hold-raised)+.25*raised
  }
  axis.subVectors(palm.position,shoulder)
  // A palm out of reach comes as close as the arm allows.
  const distance=Math.min(axis.length(),upper+lower-.004),along=(upper*upper-lower*lower+distance*distance)/(2*distance)
  axis.normalize()
  palm.position.copy(shoulder).addScaledVector(axis,distance)
  bend.x+=side*.5*raised;bend.z-=.35*raised
  bend.projectOnPlane(axis).normalize()
  elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-along*along)))
  sleeve.quaternion.setFromUnitVectors(down,axis.subVectors(elbow,shoulder).normalize())
  fore.position.copy(elbow)
  fore.quaternion.setFromUnitVectors(forward,axis.subVectors(palm.position,elbow).normalize())
 }
}
// Stagger the pauses, keeping motion tied to the room's pause-aware clock.
const intervals=[16,22,14,19],period=intervals.reduce((a,b)=>a+b,0)
function mouseBeat(t){
 const elapsed=t-5
 let u=elapsed%period,count=Math.floor(elapsed/period)*intervals.length
 if(elapsed<0){u=-1;count=0}
 for(const span of intervals){if(u<span)break;u-=span;count++}
 const step=(a,b)=>T.MathUtils.smoothstep(u,a,b)
 const reach=step(.15,.83)-step(3.14,3.83),rest=step(0,.14)-step(3.83,4)
 const approach=step(.78,1.85),returning=step(2.93,3.52)
 const click=step(2.31,2.44)-step(2.44,2.62)
 const side=count%3===1?-1:1
 const travel=approach-returning
 const dx=.077*travel,dz=.046*travel
 return {side,reach,rest,dx,dz,click,phase:u,travel,typing:t-4*count-T.MathUtils.clamp(u,0,4)}
}
// From the knee at the bottom to the ankle, with a turned-up end. Its height is stretched to fit.
const ankleCut=new T.LatheGeometry([[.141,-.5],[.136,-.2],[.126,.15],[.119,.38],[.119,.43],[.131,.432],[.133,.5],[.11,.5]].map(([r,y])=>new T.Vector2(r,y)),20)
const idleMouse={reach:0,dx:0,dz:0,click:0},arms=[],legs=[]
for(let j of [-1,1]){
 // One trouser leg, narrowing from the hip to the ankle.
 const thigh=obj(man,new T.CylinderGeometry(.141,.149,1,18),trousers,0,0,0)
 const shin=obj(man,ankleCut,trousers,0,0,0)
 const knee=obj(man,joint,trousers,0,0,0,.141,.141,.141)
 const shoe=group(scene,j*.28+man.position.x,0,0)
 shoe.name="sneaker"
 buildShoe(shoe,{obj,sculpt,strand,color:purple,sole:cream,lace:trim})
 const hip=new T.Vector3(),ankle=new T.Vector3(),up=new T.Vector3(0,1,0),dir=new T.Vector3(),step={y:0,yaw:0}
 function fit(mesh,a,b){
  mesh.position.lerpVectors(a,b,.5)
  mesh.scale.y=dir.subVectors(b,a).length()
  mesh.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 // Sets the shoe down and returns how high its leg lets the hips be.
 function plant(tuck,walk,tiptoe){
  // Feet use floor coordinates. Only convert to chair space for the leg solver.
  const air=Math.sin(pi*tuck[j])
  step.x=j*.28-.61;step.y=.06*air;step.z=T.MathUtils.lerp(-.29,STAND_Z,tuck[j]);step.pitch=-tiptoe-.2*air
  placeShoe(shoe,walk?walk.feet[j]:step)
  ankle.set(0,.211,0).applyQuaternion(shoe.quaternion).add(shoe.position)
  man.worldToLocal(ankle)
  hip.set(j*.19,0,.03).applyQuaternion(hips.quaternion).add(hips.position)
  return ankle.y+Math.sqrt(Math.max(0,1.283**2-(ankle.x-hip.x)**2-(ankle.z-hip.z)**2))
 }
 function bendLeg(walk){
  hip.set(j*.19,0,.03).applyQuaternion(hips.quaternion).add(hips.position)
  const d=dir.subVectors(ankle,hip).length()
  const along=(d*d+.672**2-.619**2)/(2*d),bend=Math.sqrt(Math.max(0,.672**2-along**2))
  dir.normalize()
  // The knee points between the way he faces and the way the foot does.
  const turn=walk?(walk.feet[j].yaw-walk.yaw)/2:0
  knee.position.set(-Math.sin(turn),0,-Math.cos(turn)).projectOnPlane(dir).normalize().multiplyScalar(bend).addScaledVector(dir,along).add(hip)
  fit(thigh,hip,knee.position);fit(shin,knee.position,ankle)
 }
 legs.push({plant,bendLeg})
 let sleeve=group(man,j*.355,1.69,.052);sleeve.rotation.z=j*.265;sleeve.rotation.x=.15
 addSleeve(sleeve,j)
 arms.push(mouseArm(sleeve,j,j<0?leftMouse:rightMouse,hip,knee.position))
}
let pet=target(5,scene,1.5,.16,1.36)
const walkTortoise=buildTortoise(pet,{obj,ball,rod,group,texture})
// Framed sunset print, inset into a walnut and brass surround
const photo=group(side,-1.52,2.93,.12)
box(photo,brown,0,0,0,1.32,1.06,.115)
box(photo,gold,0,0,.059,1.24,.98,.025)
box(photo,cream,0,0,.076,1.19,.93,.012)
const print=loader.load(pictures.family.small)
print.colorSpace=T.SRGBColorSpace;print.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
obj(photo,new T.PlaneGeometry(1.075,.81),printed(print),0,0,.087)
const showClock=buildWallClock(target(13,side,-1.52,1.87,.065),{group,obj,cyl,texture,printed})
// Soft contact shadows, which reach past the floor and never take a click, and woven rug
const [shade,shadeMat]=texture(128,128),falloff=shade.createRadialGradient(64,64,0,64,64,64)
falloff.addColorStop(0,'rgba(22,9,27,.72)');falloff.addColorStop(1,'rgba(26,9,22,0)')
shade.fillStyle=falloff;shade.fillRect(0,0,128,128);shadeMat.transparent=true;shadeMat.depthWrite=false
function shadow(parent,x,y,z,w,d){let o=obj(parent,new T.PlaneGeometry(w,d),shadeMat,x,y,z);o.rotation.x=-pi/2;o.raycast=()=>{};return o}
const [weave,rug]=texture(768,512)
for(let [n,c] of [[0,'#392941'],[8,'#b98688'],[16,'#4a3148'],[34,'#855575'],[40,'#352639']]){weave.fillStyle=c;weave.fillRect(n,n,768-2*n,512-2*n)}
for(let i=0;i<12;i++)for(let j=0;j<8;j++){let x=54+i*60,y=46+j*60;if(x>713||y>466)continue;weave.fillStyle=(i+j)%2?'#483149':'#412d44';weave.beginPath();weave.moveTo(x-16,y);weave.lineTo(x,y-11);weave.lineTo(x+16,y);weave.lineTo(x,y+11);weave.fill()}
obj(scene,new T.PlaneGeometry(3.55,2.36),printed(rug.map,new T.Color(1.5,1.5,1.5)),-.63,.029,.7).rotation.x=-pi/2
shadow(chair,-.01,.034,.24,2.12,1.61)
shadow(scene,-.66,.037,-.33,4.6,1.13)
for(let i of [-2.53,1.48])shadow(scene,i,.035,-.99,1.86,2.63)
let turtleShade=shadow(scene,1,.036,1,.94,.68)
let golfBall,ballShade,club,clubShade
// Two-cup practice green parallel to the window wall.
{
 const mat=group(scene,2.39,.024,.42)
 mat.rotation.y=pi // Cups at the desk, ball at the open edge.
 const turf='#338e53',edge='#125337',line='#e4f1ce'
 const lane=.35, rise=.19, run=.72, slope=Math.atan2(rise,run)
 const length=Math.hypot(run,rise)
 box(mat,edge,0,.013,.21,.7,.026,3.92)
 box(mat,turf,0,.029,-.38,.7,.014,2.74)
 const ramp=group(mat,0,.036,.99)
 ramp.rotation.x=-slope
 box(ramp,turf,0,-.007,length/2,.7,.014,length)
 const wedge=new T.Shape()
 wedge.moveTo(0,0);wedge.lineTo(-run,0);wedge.lineTo(-run,rise);wedge.closePath()
 obj(mat,new T.ExtrudeGeometry(wedge,{depth:.696,bevelEnabled:false}),edge,-.348,.021,.99).rotation.y=pi/2
 const deck=new T.Shape()
 deck.moveTo(-lane,0);deck.lineTo(lane,0);deck.lineTo(lane,-.46);deck.lineTo(-lane,-.46);deck.closePath()
 for(const x of [-.15,.15]){
  const hole=new T.Path(),radius=x<0?.102:.082
  hole.absarc(x,-.217,radius,0,2*pi,true);deck.holes.push(hole)
  cyl(mat,'#081d18',x,.19,1.927,radius,.012)
  box(mat,line,x,.038,-.185,.012,.003,2.35)
  box(ramp,line,x,.002,length/2,.012,.003,length)
  box(mat,line,x,.228,1.76,.012,.003,.10)
 }
 const platform=obj(mat,new T.ExtrudeGeometry(deck,{depth:.202,bevelEnabled:false}),turf,0,.024,1.71)
 platform.material=[material(turf),material(edge)]
 platform.rotation.x=-pi/2
 box(mat,edge,0,.263,2.17,.71,.125,.036)
 for(let i=0;i<9;i++)box(mat,line,.35-(i%2?.026:.05),.038,-1.32+i*.28,i%2?.052:.1,.003,.014)
 ballShade=shadow(mat,-.15,.04,-1.24,.18,.17)
 golfBall=obj(mat,new T.IcosahedronGeometry(.055,2),'#fffaf0',-.15,.093,-1.24)
}
// Blade putter resting on the floor between the green and the window wall.
{
 club=target(10,scene,2.805,.024,1.67)
 const steel=new T.MeshStandardMaterial({color:0xdce4ef,metalness:.32,roughness:.25})
 const grip='#292138'
 clubShade=shadow(scene,2.805,.027,1.67,.25,.55)
 box(club,steel,0,.042,0,.102,.081,.356)
 box(club,dark,-.052,.043,0,.008,.055,.292)
 box(club,black,.051,.046,0,.048,.061,.26)
 box(club,cream,.022,.084,0,.101,.004,.012)
 rod(club,steel,[0,.08,.102],[0,.158,.102],.025)
 rod(club,steel,[0,.158,.102],[-.036,.185,.1],.023)
 const point=t=>[-.036+.123*t,.185+1.59*t,.1+.47*t]
 const hitArea=rod(club,new T.MeshBasicMaterial({visible:false}),point(0),point(1),.115)
 hitArea.castShadow=hitArea.receiveShadow=false
 rod(club,steel,point(0),point(.682),.017)
 rod(club,grip,point(.68),point(1),.037)
 for(const t of [.687,.956])rod(club,silver,point(t),point(t+.012),.038)
 rod(club,purple,point(.975),point(1.002),.041)
}
// Apricot Chi-Poo. Locks taper toward the ends of the coat.
const pup=target(6,scene,-2.07,.033,1.26),ginger='#b8733e',honey='#de9e5f',milk='#f3c58b'
pup.rotation.y=-.76
shadow(pup,0,.006,0,1.16,.87)
const tuftGeo=new T.SphereGeometry(1,7,5)
const positions=tuftGeo.attributes.position
for(let i=0;i<positions.count;i++){
 const y=positions.getY(i),r=.74+.49*y
 positions.setXYZ(i,positions.getX(i)*r,y,positions.getZ(i)*r)
}
tuftGeo.computeVertexNormals()
function tuft(p,c,x,y,z,w,h,d,angle,lean=0){
 const lock=obj(p,tuftGeo,c,x,y,z,w,h,d)
 lock.rotation.set(lean,0,angle);return lock
}
const coat=[honey,'#e7ad6c','#cd8b4d','#efbb7e']
ball(pup,ginger,0,.289,-.088,.226,.285,.27)
ball(pup,honey,0,.401,.024,.205,.202,.188)
ball(pup,honey,0,.521,.031,.166,.13,.158)
// Soft overlapping locks from the throat to the forelegs.
ball(pup,honey,0,.338,.111,.157,.163,.102)
for(let j=-3;j<=3;j++){
 const edge=Math.abs(j)/3
 tuft(pup,coat[(j+4)%4],j*.04,.334+.038*edge,.193-.045*edge,.059,.114-.022*edge,.041,j*.09,.12)
 tuft(pup,coat[(j+6)%4],j*.048,.431-.022*edge,.199-.071*edge,.057,.089,.035,j*.12,-.14)
}
for(let s of [-1,1]){
 ball(pup,honey,s*.165,.16,-.108,.134,.154,.17)
 ball(pup,ginger,s*.205,.073,.001,.091,.062,.122)
 rod(pup,honey,[s*.125,.32,.089],[s*.127,.079,.164],.074)
 ball(pup,'#e8af70',s*.126,.065,.194,.089,.065,.108)
 for(let i=-1;i<2;i++)ball(pup,milk,s*.126+i*.042,.046,.266-.01*i*i,.034,.037,.046)
 for(let j=0;j<5;j++){
  tuft(pup,coat[j%4],s*(.106+.021*j),.218+.012*Math.sin(j*4),.186-.012*j,.041,.099,.028,s*.17,.21)
  tuft(pup,coat[(j+1)%4],s*(.135+.014*j),.435,.099-.041*j,.076,.099,.047,s*.41)
 }
}
const tail=group(pup,.187,.161,-.23)
stroke(tail,honey,[[0,0,0],[.128,.063,-.052],[.208,.17,-.031],[.165,.24,.008]],[.05,.065,.058,.017])
for(let i=0;i<6;i++)tuft(tail,coat[i%4],.15+.01*i,.106+i*.02,-.008,.04,.088,.039,.78+i*.22)
const muzzle=group(pup,0,.705,.065),eyes=[],ears=[]
ball(muzzle,honey,0,.014,0,.239,.218,.197)
ball(muzzle,ginger,0,-.048,.016,.235,.166,.187)
ball(muzzle,milk,0,-.14,.166,.134,.073,.095)
for(let s of [-1,1]){
 const flap=group(muzzle,s*.174,.148,-.022);ears.push(flap)
 tuft(flap,ginger,s*.103,-.102,.007,.139,.175,.095,s*.48)
 for(let j=0;j<9;j++){
  const u=j/8
  tuft(flap,['#af6539','#d9934f','#c47e46','#e9a960'][j%4],s*(.04+.133*u),-.094+.046*u+.015*Math.sin(j*4),.065-.033*u,.055,.17-.037*u,.052,s*(.17+u*.99),-.14)
 }
 for(let j=0;j<6;j++)tuft(muzzle,coat[j%4],s*(.164+.011*j),-.052+.022*Math.sin(j*3),.099-.013*j,.055,.118,.054,s*.28)
 const eye=group(muzzle,s*.107,.034,.173);eyes.push(eye)
 ball(eye,'#6c3e29',0,0,-.009,.066,.064,.035)
 ball(eye,'#281917',0,0,.004,.047,.049,.032)
 ball(eye,'#160f16',-s*.006,.002,.019,.035,.039,.023)
 ball(eye,'!#fff6e4',-.012,.021,.039,.01,.009,.004)
 ball(eye,'!#9f8a89',.019,-.013,.039,.004,.004,.003)
 for(let j=0;j<6;j++){
  tuft(muzzle,coat[j%4],s*(.026+.03*j),.139+.016*Math.sin(j*.85),.137-.009*j,.057,.109,.047,s*(.12+j*.11),-.28)
  tuft(muzzle,coat[(j+3)%4],s*(.054+.019*j),.109-.005*j,.193-.009*j,.036,.06,.028,s*.88,-.19)
 }
 ball(muzzle,milk,s*.071,-.062,.214,.102,.077,.083)
 for(let j=0;j<7;j++)tuft(muzzle,['#f5c98b','#dfa365','#eeb477'][j%3],s*(.046+.019*j),-.069-.007*j,.277-.012*j,.039,.075+.022*Math.sin(j*4),.028,s*(.38+.073*j),.08)
 for(let j=0;j<4;j++)tuft(muzzle,coat[j],s*(.089+.038*j),.208-.009*j,.012,.046,.066+.014*Math.sin(j*2),.056,s*(2.75-j*.32))
}
ball(muzzle,'#df9e60',0,-.006,.22,.079,.06,.073)
ball(muzzle,'#58332c',0,-.024,.298,.065,.043,.043)
ball(muzzle,'#392427',0,-.045,.304,.047,.034,.033)
for(let s of [-1,1])ball(muzzle,'#1b1012',s*.034,-.029,.331,.018,.014,.009)
ball(muzzle,'!#eac3ad',-.01,-.002,.332,.018,.005,.003)
stroke(muzzle,'#412628',[[-.084,-.108,.268],[0,-.116,.283],[.084,-.108,.268]],[.003,.009,.003])
stroke(muzzle,'#422925',[[0,-.065,.301],[0,-.092,.292],[0,-.115,.284]],[.008,.005,.004])
for(let i=-3;i<=3;i++)tuft(muzzle,i%2?milk:'#ffe2b9',i*.016,-.161,.246,.024,.045,.018,i*.11,.14)
const tongue=ball(muzzle,'#e38485',0,-.134,.275,.037,.03,.019)
let affection=-10,clock=0
function animateDog(t){
 clock=t
 let excited=Math.max(0,1-(t-affection)/3)
 muzzle.rotation.z=-.085+.08*Math.sin(t*1.1)+excited*.32
 muzzle.rotation.y=.21*Math.sin(t*.76)-.075
 muzzle.rotation.x=-.18-.042*Math.cos(t*1.37)-excited*.088
 muzzle.position.y=.705+.006*Math.sin(t*3)+excited*.015*Math.sin(t*12)
 tail.rotation.z=.25+(.26+excited*.54)*Math.sin(t*6+excited*28)
 tongue.visible=excited>.05
 tongue.scale.y=.039*Math.min(1,excited*4)+.004*Math.sin(t*8)
 eyes.forEach(o=>o.scale.y=1-.95*Math.pow(Math.max(0,Math.cos(1.72*t)),160))
 ears.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.037*Math.sin(t*2)+excited*.21*Math.sin(t*12-.5)))
 if(excited>0)canvas.title='Good dog!'
 else if(canvas.title==='Good dog!')canvas.title=''
 turtleShade.position.x=pet.position.x;turtleShade.position.z=pet.position.z
}

// Putting the headphones on, in seconds. Taking them off plays the same moves backward, so a
// change of mind turns around from wherever the hands are.
const WEAR=3.6,bandGrip=new T.Vector3(-.22,.12,.05),besideDesk=new T.Vector3(.4,.78,.2)
// Relative to the head: in front of the chin, up past the face with the band just over the hair,
// then down onto the ears.
const overHead=new T.CatmullRomCurve3([[0,-.2,-.56],[0,.17,-.4],[0,.225,-.09],[0,.105,0]].map(a=>new T.Vector3(...a)))
const fitTurn=new T.Quaternion(),bandTilt=new T.Quaternion(),sideways=new T.Vector3(1,0,0),fitPoint=new T.Vector3()
let wearTime=WEAR,wearGoal=WEAR,queuedBreak=null,isMuted=true
const isWearing=()=>wearTime!==wearGoal&&breakTime===null
function setMuted(value){isMuted=value;wearGoal=value?WEAR:0}
function advanceHeadset(delta,motionOn){
 if(!motionOn)wearTime=wearGoal
 else if(isWearing())wearTime+=T.MathUtils.clamp(wearGoal-wearTime,-delta,delta)
 if(queuedBreak!==null&&wearTime===wearGoal){const next=queuedBreak;queuedBreak=null;startBreak(next)}
}
function wearPose(){
 const step=(a,b)=>T.MathUtils.smoothstep(wearTime,a,b)
 return {away:step(0,.5),grab:step(.4,.95),join:step(1.4,2.05),cups:step(1.35,1.95),release:step(2.95,WEAR),
  lean:step(.15,.9)-step(1.1,1.75),look:step(.05,.6)-step(1.1,1.7),
  out:step(1.05,1.55),lift:step(1.35,2.2),over:step(1.95,2.95),
  fit:step(1.4,2),spread:step(1.8,2.1)-step(2.65,2.95),level:step(1.45,2.1)-step(2.85,3.45)}
}
// Follows the head once worn, so nods, stretches and putts carry it along.
function placeHeadset({out,lift,over,fit,spread}){
 flexHeadset(fit,spread)
 headset.position.copy(headsetHook).lerp(besideDesk,out)
 headset.quaternion.copy(headsetTurn)
 if(lift){
  head.updateWorldMatrix(true,false)
  // The band tips forward until it is over the head.
  head.getWorldQuaternion(fitTurn).multiply(bandTilt.setFromAxisAngle(sideways,-.3*(1-over)))
  headset.quaternion.slerp(fitTurn,lift)
  headset.position.lerp(head.localToWorld(overHead.getPoint(over,fitPoint)),lift)
 }
 headset.updateMatrixWorld()
 topHair.press(lift*T.MathUtils.smoothstep(over,.7,1))
}

// One complete break. The work clock stops while the hands are away.
// He gets up, walks over, putts, puts the club back and walks home.
const PUTT=WALK_END+WALK_START
const address=new T.Vector3(2.54,.061,1.83),gripPoint=new T.Vector3(),gripTurn=new T.Quaternion(),gripAngle=new T.Euler(),restClub=club.position.clone()
const clubRest=club.quaternion.clone(),clubAim=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-pi/2)
const stepCurve=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
function golfPose(u){
 // He puts the club back the way he picked it up.
 const v=Math.min(u,18.4-u),step=(a,b)=>stepCurve(v,a,b)
 const pickup=step(5.83,6.58),carry=step(6.58,7.66),bend=step(5.79,6.56)
 const ready=stepCurve(Math.min(u,PUTT-u),2.14,2.78)
 const walk=u>WALK_START&&u<WALK_END?walkPose(u):null
 if(walk){
  man.rotation.y=walk.yaw
  man.position.set(walk.x+AHEAD*Math.sin(walk.yaw),0,walk.z+AHEAD*Math.cos(walk.yaw))
 }
 const load=stepCurve(u,8,8.56),swing=stepCurve(u,8.56,9.12),settle=stepCurve(u,9.48,10.16)
 const stroke=.145*load-.485*swing+.34*settle
 club.position.lerpVectors(restClub,address,carry)
 club.position.y+=.21*Math.sin(pi*carry)+.045*Math.abs(stroke)
 club.position.z+=.15*Math.sin(pi*carry)+stroke
 club.quaternion.slerpQuaternions(clubRest,clubAim,carry)
 club.rotateZ(stroke*.52)
 clubShade.visible=carry<.02
 club.updateMatrixWorld()
 man.updateMatrixWorld()
 const fraction=stepCurve(u,8.8,10.53)
 const progress=1-(1-fraction)**1.35
 const reset=stepCurve(u,12,12.45)
 const z=reset>0?-1.24:-1.24+3.167*progress
 const ground=.093+.19*T.MathUtils.clamp((z-.99)/.72,0,1)
 golfBall.position.set(-.15,ground-(reset>0?0:.18*stepCurve(u,10.4,10.68)),z)
 golfBall.scale.setScalar(reset>0?reset:1-stepCurve(u,10.52,10.69))
 ballShade.position.set(-.15,ground-.053,z)
 ballShade.scale.setScalar(golfBall.scale.x)
 return {ready,pickup,carry,bend,walk}
}

let putting=false,breakTime=null,workOffset=0
let nextBreak=9,deskSeconds=20,automatic=false,firstBreak=true
function startBreak(index,auto=false){
 if(breakTime!==null)return
 if(isWearing()){queuedBreak=index;return}
 automatic=auto
 putting=index===10
 breakTime=0
}
function advanceBreak(delta,motionOn){
 if(breakTime===null&&motionOn&&delta>0){
  deskSeconds-=delta
  if(deskSeconds<=0&&!contacts.size&&!pendingTap&&!isWearing())startBreak(nextBreak,true)
 }
 if(breakTime!==null&&(!automatic||motionOn))breakTime+=delta
}
function finishBreak(){
 nextBreak=putting?9:10
 // Show both early, then leave longer stretches of uninterrupted desk time.
 deskSeconds=firstBreak&&!putting?30+Math.random()*6:45+Math.random()*10
 firstBreak=false
 breakTime=null
 putting=false
}
// The chair, body and legs for a break. The arms follow the pose that this returns.
function stretch(u,g){
 const moves=chairMoves(Math.min(u,(g?PUTT:STRETCH)-u)),reach=g?noReach:reachMoves(u)
 const {rise,shift,lean}=moves,{up,sway}=reach,tiptoe=.24*up
 const walk=g?.walk,pace=walk?.pace??0,twist=(walk?.twist??0)*pace,weight=(walk?.shift??0)*pace
 chair.position.z=moves.chair
 if(!walk){man.position.set(-.61,0,moves.seat);man.rotation.y=0}
 // Walking, the hips turn with the leading leg and drop on the side of the raised foot. The
 // shoulders turn the other way.
 hips.position.set(.035*weight,.87+.622*rise+.066*up-.085*(g?.bend??0),.14-(AHEAD+.16)*shift-.05*up)
 hips.rotation.set(0,.16*twist,.05*weight)
 man.updateMatrix()
 const [left,right]=legs.map(leg=>leg.plant(moves.tuck,walk,tiptoe))
 // A long stride lowers the hips. Blend the two limits, so the drop has no corner.
 if(pace){
  const low=Math.min(left,right),room=low-Math.log(1+Math.exp(-40*Math.abs(left-right)))/40
  hips.position.y=T.MathUtils.lerp(hips.position.y,Math.min(hips.position.y,room),pace)
 }
 for(const leg of legs)leg.bendLeg(walk)
 torso.position.set(hips.position.x,hips.position.y+.03,hips.position.z+.05)
 torso.rotation.set(-.18+.1*moves.press+.16*rise-.5*lean+.1*up-.49*(g?.bend??0)-.05*pace,-.15*twist,.13*sway-.025*weight)
 return {...moves,reach,g}
}
// The wheel zooms toward zoomTarget. The monitor and the dog are framed whole.
const framed={0:new T.Vector3(-.67,2.01,-1.76),6:new T.Vector3(-2.07,.55,1.26)}
let zoomTarget=null
let yaw=-.96,pitch=.29,zoom=1,start,drag,ray=new T.Raycaster(),w=0,h=0
let host=null,isExpanded=false,inset={top:0,right:0,bottom:0,left:0}
const clampYaw=v=>T.MathUtils.clamp(v,-1.42,.02),clampPitch=v=>T.MathUtils.clamp(v,.13,1.13),clampZoom=v=>T.MathUtils.clamp(v,.75,8)
function hit(e){let r=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
 let clear=null
 for(const {object,distance} of ray.intersectObjects(targets,true)){
  let o=object;while(o.userData.id===undefined)o=o.parent
  // Alec often sits in front of the headphones and speakers. A click on him should not start music.
  if(o.userData.id===MUSIC&&distance>(clear??=clearDistance()))continue
  return o.userData.id
 }
}
// How far the ray gets before something solid stops it.
function clearDistance(){
 const isSolid=o=>{if(!o.isMesh||o.material.transparent||o.material.visible===false)return false;while(o?.visible)o=o.parent;return !o}
 return (ray.intersectObjects(scene.children,true).find(({object})=>isSolid(object))?.distance??Infinity)+.01
}
// Small objects are hard to tap, so a finger that misses gets the nearest one around it.
function hitNear(e){
 let index=hit(e)
 for(const reach of [9,18])for(let i=0;i<8&&index===undefined;i++){
  const a=i*pi/4
  index=hit({clientX:e.clientX+reach*Math.cos(a),clientY:e.clientY+reach*Math.sin(a)})
 }
 return index
}
// Any part of the room, not only the objects that do something.
function isOnRoom(e){
 hit(e)
 return ray.intersectObjects(scene.children,true).length>0
}
const contacts=new Map()
let panX=0,panY=0,pendingTap=null,isTouch=false
// A returning visitor's first touch may start their music before the click arrives.
let mutedAtPress=true
// The view that a visitor left, easing back to the opening view in the hero.
let settling=null
function settle(delta){
 if(!settling)return
 const {view,isTurned}=settling,left=Math.max(0,settling.left-delta/.7),k=left**3,angle=[yaw,pitch]
 resetView()
 // A visitor who turns the room meanwhile keeps that angle.
 if(isTurned)[yaw,pitch]=angle
 else{yaw+=(view.yaw-yaw)*k;pitch+=(view.pitch-pitch)*k}
 // In proportion, so a close-up shrinks into the hero quickly instead of filling its box.
 zoom=view.zoom**k;panX=view.panX*k;panY=view.panY*k
 if(left){zoomTarget=view.zoomTarget;settling={view,left,isTurned}}
}
function resetView(){
 yaw=-.96;pitch=.29;zoom=1;zoomTarget=null;panX=panY=0;settling=null
}
function turnTo(toYaw,toPitch){
 yaw=clampYaw(toYaw);pitch=clampPitch(toPitch)
 if(settling)settling.isTurned=true
}
function zoomBy(factor){
 zoom=clampZoom(zoom*factor);settling=null
}
// mutedBefore is whether the site was silent when the visitor pressed.
function activate(i,mutedBefore=isMuted){
 if(i===9||i===10){
  startBreak(i)
 }
 else if(i===6)affection=clock
 else if(i===12)lighting.toggleLamp()
 else if(i===MUSIC)mute(!mutedBefore)
 else if(i!=null)select(i)
 onInput()
}
function cancelTap(){
 clearTimeout(pendingTap?.timer)
 pendingTap=null
}
function pair(){
 const [a,b]=contacts.values(),r=canvas.getBoundingClientRect()
 return {x:(a.clientX+b.clientX-r.left*2-r.width-inset.left+inset.right)/2,
         y:(a.clientY+b.clientY-r.top*2-r.height-inset.top+inset.bottom)/2,
         distance:Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
}
function beginOrbit(e){
 start=[e.clientX,e.clientY,yaw,pitch]
}
canvas.onpointerdown=e=>{
 isTouch=e.pointerType!=='mouse';mutedAtPress=isMuted
 drag=contacts.size>0
 // In the hero, swipes and pinches belong to the page. Only a mouse turns the room.
 if(!isExpanded&&(isTouch||e.button))return
 canvas.setPointerCapture(e.pointerId)
 contacts.set(e.pointerId,e)
 if(drag)cancelTap()
 else beginOrbit(e)
 onInput()
}
canvas.onpointermove=e=>{
 if(!contacts.has(e.pointerId)){
  if(contacts.size||e.pointerType==='touch')return
  let index=hit(e);canvas.style.cursor=index==null?'grab':'pointer';canvas.title=['Portfolio','ROMnomicon','Aligner Tray Tracker','MinPoke','GitHub','Red-footed tortoise','Pet the Chi-Poo',null,'Cooper','Take a stretch break','Practice a putt','My musical background','Turn the lamp on or off','Set the time of day',isMuted?'Turn the music on':'Turn the music off'][index]||''
  return
 }
 const before=contacts.size===2?pair():null
 contacts.set(e.pointerId,e)
 if(before){
  const after=pair(),next=clampZoom(zoom*after.distance/before.distance)
  // Keep the point under the fingers fixed as their midpoint moves.
  const scale=next/zoom
  panX=(panX-before.x)*scale+after.x
  panY=(panY-before.y)*scale+after.y
  zoom=next;settling=null
  return
 }
 if(contacts.size!==1)return
 const dx=e.clientX-start[0],dy=e.clientY-start[1]
 if(Math.abs(dx)+Math.abs(dy)>5){drag=true;cancelTap()}
 if(drag)turnTo(start[2]+dx*.006,start[3]+dy*.005)
}
function release(e){
 if(!contacts.delete(e.pointerId))return
 if(contacts.size===1)beginOrbit(contacts.values().next().value)
 if(!isExpanded||contacts.size||drag||e.type!=='pointerup')return
 if(e.pointerType!=='touch'){activate(hit(e),mutedAtPress);return}
 const x=e.clientX,y=e.clientY
 if(pendingTap&&Math.hypot(x-pendingTap.x,y-pendingTap.y)<32){
  cancelTap();resetView();return
 }
 cancelTap()
 const index=hitNear(e)
 // Preserve the direct touch gesture for mobile audio autoplay.
 if(index===11||index===MUSIC){activate(index,mutedAtPress);return}
 pendingTap={x,y,timer:setTimeout(()=>{
  pendingTap=null
  if(isExpanded&&!contacts.size)activate(index)
 },300)}
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
// The hero acts on clicks, which browsers send for a tap but not for a scroll. The backdrop
// starts a search from any click that is not prevented here.
canvas.onclick=e=>{
 if(isExpanded)return
 const index=drag?undefined:isTouch?hitNear(e):hit(e)
 if(drag||index!==undefined||isOnRoom(e))e.preventDefault()
 if(index!==undefined)activate(index,mutedAtPress)
}
function zoomWheel(e){
 e.preventDefault()
 if(zoom<=1 && e.deltaY<0)zoomTarget=framed[hit(e)]??ray.intersectObjects(scene.children,true)[0]?.point??null
 zoomBy(Math.exp(-e.deltaY*.001))
}
canvas.ondblclick=()=>{resetView();onInput()}
Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block',userSelect:'none'})
// The host's padding keeps the room clear of controls while the canvas fills the whole box.
function measure(){
 w=host.clientWidth;h=host.clientHeight
 const css=getComputedStyle(host)
 inset={top:parseFloat(css.paddingTop)||0,right:parseFloat(css.paddingRight)||0,bottom:parseFloat(css.paddingBottom)||0,left:parseFloat(css.paddingLeft)||0}
 renderer.setSize(w,h,false)
}
// The host's padding can change while its size stays the same.
function remeasure(){w=h=0}
function attach(node,isLarge,isAnimated){
 host=node;isExpanded=isLarge;w=h=0
 // Swipes, pinches and the wheel over the hero scroll or zoom the page.
 canvas.style.touchAction=isExpanded?'none':'manipulation'
 canvas.onwheel=isExpanded?zoomWheel:null
 canvas.style.cursor='grab'
 canvas.title=''
 cancelTap();contacts.clear();drag=false
 // Expanding keeps the angle a visitor left the hero at. The hero returns to the opening view.
 if(!isExpanded){
  const view={yaw,pitch,zoom,panX,panY,zoomTarget}
  resetView()
  if(isAnimated)settling={view,left:1,isTurned:false}
 }
 host.append(canvas)
}
function dispose(){
 cancelTap()
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click','wheel','dblclick'])canvas['on'+type]=null
 const resources=new Set()
 scene.traverse(o=>{
  if(o.isLight){resources.add(o);if(o.map)resources.add(o.map)}
  if(!o.isMesh&&!o.isPoints)return
  resources.add(o.geometry)
  for(const m of [o.material].flat()){resources.add(m);if(m.map)resources.add(m.map);if(m.envMap)resources.add(m.envMap)}
 })
 for(const resource of resources)resource.dispose()
 view.dispose()
 renderer.dispose();renderer.forceContextLoss();canvas.remove()
}
// The room's clock. It follows the visitor's own until they pick a time, which it travels to and
// runs on from. It can also play a whole day.
const DAY_SECONDS=48
let hour=localHour(),second=0,isLocal=true,trip=null,dayLeft=0,told=''
// Only rooms that see daylight download the day picture.
let dayPicture=null
const redraw=()=>{if(host)onInput()}
const loadDay=()=>dayPicture??=view.loadDay().then(redraw)
// The expanded room can be zoomed, so it gets the full pictures.
function sharpenPictures(){
 for(const done of [sharpen(dogPhoto,pictures.cooper.full),sharpen(print,pictures.family.full),view.sharpen(dayPicture)])done.then(redraw)
}
function tellTime(){
 const minutes=Math.floor((trip?.isDirect?trip.to:hour)*60+1e-6)%1440,isPlaying=dayLeft>0,key=minutes+' '+isPlaying
 if(key!==told){told=key;onTime({minutes,isPlaying})}
}
// isDirect follows a slider closely. Otherwise the hours in between pass by.
function setTime(minutes,isDirect){
 const to=minutes/60,ahead=((to-hour)%24+24)%24,turn=isDirect&&ahead>12?ahead-24:ahead
 dayLeft=0;isLocal=false
 trip={from:hour,to,turn,isDirect,left:1,seconds:isDirect?.22:1.4+turn*.13}
 loadDay()
 tellTime();onInput()
}
function showLocalTime(){
 setTime(localHour()*60);isLocal=true
}
function playDay(isPlaying){
 trip=null;dayLeft=isPlaying?24:0
 if(!isPlaying)isLocal=false
 loadDay()
 tellTime();onInput()
}
function advanceClock(delta,motionOn){
 if(trip){
  trip.left=motionOn?Math.max(0,trip.left-delta/trip.seconds):0
  const k=1-trip.left
  hour=trip.left?trip.from+trip.turn*(trip.isDirect?k:k*k*(3-2*k)):trip.to
  if(!trip.left)trip=null
 }else if(motionOn&&isLocal&&!dayLeft)hour=localHour()
 else if(motionOn){
  const step=dayLeft?Math.min(dayLeft,delta*24/DAY_SECONDS):delta/3600
  if(dayLeft)dayLeft-=step
  hour+=step
 }
 hour=(hour%24+24)%24
 // The second hand waits while the hours fly by.
 if(!trip&&!dayLeft)second=Math.floor(hour*3600+.001)%60
 tellTime()
}
let old=-1
function render(t,agentTime,delta,motionOn,music,inHeadphones){
 if(!host?.clientHeight)return
 settle(delta)
 if(w!==host.clientWidth||h!==host.clientHeight)measure()
 const offsetX=(inset.left-inset.right)/2,offsetY=(inset.top-inset.bottom)/2
 const unit=Math.max((7.05+Math.max(0,pitch-.37)*2.8)/Math.max(1,h-inset.top-inset.bottom),8.25/Math.max(1,w-inset.left-inset.right))/zoom
 // Close up, a pinch can still reach the shelves and the window.
 const limitX=Math.min(Math.max(w*.38,2.7/unit),3.6/unit),limitY=Math.min(Math.max(h*.38,2.2/unit),3/unit)
 panX=T.MathUtils.clamp(panX,-limitX,limitX)
 panY=T.MathUtils.clamp(panY,-limitY,limitY)
 Object.assign(cam,{left:(-w/2-panX-offsetX)*unit,right:(w/2-panX-offsetX)*unit,top:(h/2+panY+offsetY)*unit,bottom:(-h/2+panY+offsetY)*unit});cam.updateProjectionMatrix()
 cam.position.set(12*Math.sin(yaw)*Math.cos(pitch),1.78+12*Math.sin(pitch),12*Math.cos(yaw)*Math.cos(pitch));const focus=T.MathUtils.smoothstep(zoom,1,2.5)
 const center=new T.Vector3()
 if(zoomTarget)center.copy(zoomTarget).setY(zoomTarget.y-1.78).multiplyScalar(focus)
 cam.position.add(center);cam.lookAt(center.x,1.78+center.y,center.z)
 advanceClock(delta,motionOn)
 advanceBreak(delta,motionOn)
 advanceHeadset(delta,motionOn)
 const active=breakTime!==null
 if(active||isWearing()){
  workOffset+=Math.max(0,t-old)
 }
 const u=breakTime??0
 const golf=putting?golfPose(u):null
 const pose=stretch(u,golf),{up}=pose.reach
 if(active&&breakTime>=(putting?PUTT:STRETCH))finishBreak()
 const work=t-workOffset,beat=mouseBeat(work)
 if(t!==old){write(beat.typing,beat,agentTime);old=t}
 const wear=pose.wear=wearPose()
 torso.rotation.x-=.22*wear.lean;torso.rotation.z-=.3*wear.lean
 head.rotation.x=.164+.3*pose.lean+.2*up+.025*Math.sin(t*1.6);head.rotation.y=.52-.34*pose.rise+.065*Math.sin(t*.91)-.22*beat.side*beat.reach-1.4*beat.dx
 if(golf){
  head.rotation.y*=1-golf.ready
  head.rotation.x-=.19*golf.ready+.28*golf.bend
  head.rotation.y+=.53*(stepCurve(u,8.86,9.75)-stepCurve(u,10.8,11.5))
 }
 // His eyes stay on the way ahead while the shoulders swing.
 if(golf?.walk)head.rotation.y+=golf.walk.look-torso.rotation.y
 head.rotation.y=head.rotation.y*(1-wear.level)-.85*wear.look;head.rotation.x-=.3*wear.look
 placeHeadset(wear)
 for(const move of arms)move(work,beat,pose)
 // He blinks, and closes his eyes for the best part of a stretch.
 lids.forEach(l=>l.scale.y=(1-.96*Math.max(0,Math.cos(t*1.45+1))**260)*(1-.9*T.MathUtils.smoothstep(up,.6,1)))
 // The lap starts with the tortoise's head toward the opening view.
 const lap=t*.24-2.72
 pet.position.x=1.16+.37*Math.cos(lap);pet.position.z=1.33-.45*Math.sin(lap);pet.rotation.y=Math.atan2(-.45*Math.cos(lap),.37*Math.sin(lap));walkTortoise(t)
 if(golf){
  const aside=stepCurve(Math.min(u,PUTT-u),0,3.3)
  pet.position.x+=(.42-pet.position.x)*aside
  pet.position.z+=(1.92-pet.position.z)*aside
 }
 spinFans(t)
 const look=daylightAt(hour)
 if(isDaylit(hour))loadDay()
 showTime(hour,second)
 // The clock lights up as the sun goes down.
 showClock(hour,second,T.MathUtils.smoothstep(look.glow,.42,.92))
 view.update(look,t,delta,motionOn,yaw,pitch)
 lighting.update(look,t,renderer.getPixelRatio()/unit)
 animateDog(t)
 drawSteam(t,yaw)
 lightHeadphones(updateSpeakers(music,!isMuted,delta,motionOn),inHeadphones,delta,motionOn,cam)
 renderer.render(scene,cam)
}
const lighting=buildLighting(scene,renderer,{texture,bulb})
// Compile for the opening hour, with every light in place.
lighting.update(daylightAt(hour),0)
// By day, wait a little for the day picture so that the window does not open on the night.
if(isDaylit(hour))loadDay()
const ready=()=>Promise.all([renderer.compileAsync(scene,cam),Promise.race([dayPicture,new Promise(resolve=>setTimeout(resolve,3000))])])
return {
 canvas,attach,render,activate,resetView,setMuted,hasHat,setHat,setTime,showLocalTime,playDay,remeasure,sharpenPictures,dispose,ready,
 orbit(x,y){turnTo(yaw+x,pitch+y)},
 zoomBy,
 // Something a visitor started is still moving, even if the room is paused.
 isBusy:()=>contacts.size>0||settling!==null||queuedBreak!==null||(breakTime!==null&&!automatic)
}
}
