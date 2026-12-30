import {drawPython} from './algorithms.js'
import {ASKING,drawAgent} from './agent.js'
import {isDaylit,localHour} from '../time.js'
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
import {buildPup} from './pup.js'
import {buildTortoise} from './tortoise.js'
import {holidays} from './holidays/index.js'
import {buildHair} from './hair.js'
import {WRIST,buildHand} from './hand.js'
import {buildShirt} from './shirt.js'
import {AHEAD,STAND_Z,STRETCH,buildBreakHand,chairMoves,noReach,reachMoves} from './stretch.js'
import {WALK_END,WALK_START,placeShoe,walkPose} from './walk.js'
import {buildPutter} from './putter.js'
import {LANE,SPOT,buildGreen} from './green.js'
import {LEAVE,buildPutt} from './putt.js'
import {buildShoe} from './shoe.js'
import {buildChair} from './chair.js'
import {buildController} from './controller.js'
import {buildGaming} from './gaming.js'
import {buildLatte} from './latte.js'
import {buildFloor} from './floor.js'
import {buildDesk} from './desk.js'
import {buildShelves,shelfShade} from './shelves.js'
import {buildHangers} from './hangers.js'
import {buildWalls} from './walls.js'
import {buildWindow,windowShade} from './window.js'
import {buildDeskPad} from './deskPad.js'
import {buildHandheld} from './handheld.js'
import {buildKeyboard} from './keyboard.js'
import {buildPopMouse} from './mouse.js'
import {buildMasterMouse} from './masterMouse.js'
import {buildLighting} from './lighting.js'
import * as T from 'three-office'
// Builds the room once. The engine moves its canvas between hosts and calls render().
// openingHoliday is the holiday that the room opens with, or null.
// select receives the id of a clicked object. assets is the LoadingManager for textures.
// mute turns the site music off, or on when it receives false.
// onInput runs when a visitor changes the room, which may not be drawing at the time.
// onTime receives the time to show in minutes, and whether a whole day is playing.
// onPlay receives whether Alec is playing a game that a visitor asked for.
export function createRoom({openingHoliday,select,mute,assets,onInput,onTime,onPlay}){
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
const dark='#241f32',black='#151524',silver='#9792a7',brown='#543035',cream='#fff1ce',purple='#7941ad',violet='!#cd89ff',mint='!#a5fba5',gold='#df9857',hair='#291d2a',red='#b12736'
const skin=new T.MeshStandardMaterial({color:'#dc9166',roughness:.86})
const side=group(scene,3,0,0);side.rotation.y=-pi/2
const anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
// The painted walls. What hangs on them or stands close leaves a soft shade there, so move it here too.
buildWalls(scene,{onBack:[...shelfShade,
 // The sign, the diploma and the desk lamp.
 {left:-1.99,right:.45,low:2.69,high:3.26,soft:.1,strength:.45},
 {left:-3.04,right:-2.16,low:1.97,high:2.665,soft:.045,strength:.5},
 {left:.38,right:.46,low:3.13,high:3.25,soft:.05,strength:.45},
 // The Les Paul and the violin.
 {left:1.5,right:2.04,low:1.93,high:2.5,soft:.09,strength:.42,round:.25},
 {left:1.56,right:1.98,low:2.4,high:2.86,soft:.09,strength:.3,round:.15},
 {left:1.74,right:1.82,low:2.8,high:3.55,soft:.05,strength:.35},
 {left:2.13,right:2.55,low:2.22,high:2.88,soft:.08,strength:.4,round:.2},
 {left:2.3,right:2.39,low:2.85,high:3.5,soft:.05,strength:.35},
 // The monitor, both speakers, and the desk with what is below it.
 {left:-2.1,right:.75,low:1.45,high:2.55,soft:.3,strength:.24},
 ...[-2.5,1.2].map(x=>({left:x-.22,right:x+.22,low:1.1,high:1.85,soft:.2,strength:.28})),
 {left:-2.92,right:1.82,low:.97,high:1.12,soft:.09,strength:.5},
 {left:-2.92,right:1.82,low:-.2,high:1,soft:.15,strength:.25},
],onSide:[...windowShade,
 // The picture, the clock and the green.
 {left:-2.18,right:-.86,low:2.37,high:3.45,soft:.06,strength:.5},
 {left:-1.9,right:-1.14,low:1.46,high:2.22,soft:.06,strength:.5,round:.38},
 {left:-1.7,right:2.15,low:-.1,high:.1,soft:.12,strength:.4},
]},{obj,texture,anisotropy})
// The oak floor and its foundation. The walls, the rug, the green, the computer and the drawers each leave a
// soft shade there, so move it here too.
buildFloor(scene,[[0,-2.3,6.4,.11,0],[3,0,.13,4.7,0],[-.63,.7,3.55,2.36,.01],[2.39,.206,.7,3.93,.03],[2.83,-.09,.17,2.9,.08],[-2.53,-1.11,.68,1.56,.035],[1.48,-1.1275,.68,1.595,.01]],{obj,texture,anisotropy})
// The view is set back behind the glass, so the window has some depth.
const view=buildView(group(side,0,0,-.035),loader,anisotropy,{obj,texture})
const glaze=buildWindow(side,{obj,texture,anisotropy})
// The walnut desktop, and what stands on it: the desk pad, both speakers, the monitor, the phone stand
// and the coaster. Each leaves a soft shade there, so move it here too.
const speakerSpots=[[-2.5,1.125,-1.6,0],[1.2,1.125,-1.55,-.25]]
buildDesk(scene,-.55,1.125,-1.12,[[-.55,-.98,2.574,1.459,.045],...speakerSpots.map(([x,,z,turn])=>[x,z,.46,.32,.02,turn]),[-.67,-1.85,.105,.11,.004],[-2.06,-1.2,.4,.4,.2],[-2.67,-.55,.42,.42,.21]],{obj,texture,anisotropy})
// Drawers hold up the right end of the desk, and the computer the left.
box(scene,brown,1.48,.5,-1.1275,.68,1,1.595)
for(let i=0;i<3;i++){box(scene,dark,1.48,.19+.32*i,-.34,.65,.30,.05);box(scene,silver,1.48,.24+.32*i,-.3,.25,.025,.04)}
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
// The holiday that the room is showing, or null. See setHoliday.
let holiday=null
// The band opens from its hanging shape to fit the head, and further over some hats. spread holds the cups
// clear of the ears.
function flexHeadset(fit,spread){
 const isOverHat=holiday?.hat.isWide,wide=1+(isOverHat?.48:.39)*fit+.3*spread
 headsetBand.scale.set(wide,1+(isOverHat?.54:.4)*fit,1+.15*fit)
 for(const {s,slider,cup} of headsetSides){
  slider.position.x=s*.248*wide
  cup.position.x=s*(.228+.097*fit+.09*spread)
  cup.rotation.z=-s*(.15-.1*fit)
 }
}
const padTop=buildDeskPad(scene,-.55,1.125,-.98,{group,obj,texture,printed,anisotropy})
const targets=[]
function target(n,p,x,y,z){let g=group(p,x,y,z);g.userData.id=n;targets.push(g);return g}
// The headphones and both speakers turn the music on and off.
const MUSIC=14
headset.userData.id=MUSIC;targets.push(headset)
let screen=target(0,scene,-.67,2.01,-1.76)
box(screen,black,0,-.46,-.09,.105,.85,.11)
const [code,display]=texture(1024,384)
display.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
// Drawing the picture and sending it to the graphics card is slow, so it changes 12 times a second, in
// every frame only while the pointer moves, and never while the monitor is out of view. Zoomed in, it
// has twice the pixels in each direction. pixels is how many the screen shows for a unit of the room.
const SCREEN_RATE=12,screenBox=new T.Box3(),inView=new T.Frustum(),toView=new T.Matrix4()
// While he plays, it shows the game instead, in every frame. A holiday can put a card in front of the code.
let detail=1,drawnAt=null,drawnAway=null,drawnGame=null
function write(m,clock,isAway,pixels,isPaused){
 cam.updateMatrixWorld()
 if(!inView.setFromProjectionMatrix(toView.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(screenBox))return
 // The picture has about 350 pixels a unit. The gap keeps a slow zoom from switching back and forth.
 const sharper=pixels>(detail>1?330:400)?2:1
 const isDue=m.phase<ASKING&&!isAway?clock!==drawnAt:Math.floor(clock*SCREEN_RATE)!==Math.floor(drawnAt*SCREEN_RATE)
 const shown=gaming.shown(),card=shown?null:holiday?.card?.(),picture=shown?gaming.version()+' '+isPaused:card?.key??null
 if(drawnAt!==null&&sharper===detail&&picture===drawnGame&&(shown===1||card||isAway===drawnAway&&!isDue))return
 if(sharper!==detail){
  detail=sharper
  code.canvas.width=1024*detail;code.canvas.height=384*detail
  code.scale(detail,detail)
  // The graphics card cannot resize a texture that it already holds.
  display.map.dispose()
 }
 drawnAt=clock;drawnAway=isAway;drawnGame=picture
 if(card)card.draw(code)
 else if(shown<1){
  drawPython(code,m.typing,clock)
  drawAgent(code,clock,m,isAway)
 }
 if(shown){
  // The game opens from a line across the middle, like an old television.
  const half=192*shown
  code.save();code.beginPath();code.rect(0,192-half,1024,2*half);code.clip()
  gaming.draw(code,isPaused)
  code.restore()
  if(shown<1){code.fillStyle='#ffb3dc';for(const y of [192-half,190+half])code.fillRect(0,y,1024,2)}
 }
 display.map.needsUpdate=true
}
for(let i=0;i<15;i++){
 let a=(i-7)*.042,g=group(screen,Math.sin(a)*4.7,0,4.7*(1-Math.cos(a)));g.rotation.y=-a
 box(g,black,0,0,0,.206,1.15,.084)
 let geo=new T.PlaneGeometry(.199,1.06),uv=geo.attributes.uv;for(let k=0;k<4;k++)uv.setX(k,(i+uv.getX(k))/15);obj(g,geo,display,0,0,.046)
}
screenBox.setFromObject(screen)
const [sign,ink]=texture(1024,200);sign.fillStyle='#241b32';sign.fillRect(0,0,1024,200);sign.font='bold 135px sans-serif';sign.textBaseline='middle';sign.shadowBlur=18;sign.shadowColor='#df84ff';let signX=46;for(const [mark,color] of [['<','#c685ff'],['/','#bbffb8'],['>','#c685ff']]){sign.fillStyle=color;sign.fillText(mark,signX,105);signX+=sign.measureText(mark).width}sign.fillStyle='#efbafa';sign.fillText('Alec',358,105,275);sign.fillStyle='#bcffbc';sign.fillText('Bytes',638,105,355)
box(scene,dark,-.77,3,-2.11,2.45,.55,.12);obj(scene,new T.PlaneGeometry(2.4,.49),ink,-.77,3,-2.04)
// Two floating shelves beside the sign, and one for the books above it, which stops short of hiding it.
// Things on them leave a soft shade, so move it here too.
const lightShelves=buildShelves(scene,[[[-2.6,-1.99,.132,.132,.066]],[[-2.4,-1.99,.102,.102,.051],[-2.77,-2.026,.137,.109,.004,-.44]],[[-1.488,-2.075,.93,.27,.004]]],{obj,texture,anisotropy})
buildBooks(scene,-1.95,3.38,-2.075,{group,obj,box,texture})
const shelves=group(scene,-2.6,0,-2.02)
buildBaseball(shelves,3.4895,{group,obj,cyl,wood:brown,red})
// The handheld is on the left, where the 8 ball does not hide it in the opening view.
buildBilliard(shelves,.2,2.9695,{group,obj,cyl,wood:brown,texture})
const handheld=target(1,shelves,-.17,2.9695,-.01);handheld.rotation.y=-.44
buildHandheld(handheld,{obj,box,group,texture,wood:brown})
// His diploma hangs below them, low enough that the shelf does not hide its top in the opening view.
const diploma=target(8,scene,-2.6,2.33,-2.245)
box(diploma,brown,0,0,.02,.88,.68,.04)
box(diploma,gold,0,0,.041,.83,.63,.009)
box(diploma,cream,0,0,.047,.81,.61,.006)
const degree=loader.load(pictures.diploma.small)
degree.colorSpace=T.SRGBColorSpace;degree.anisotropy=anisotropy
obj(diploma,new T.PlaneGeometry(.75,.55),printed(degree),0,0,.052)
const deskLamp=target(12,scene,.42,3.43,-1.56)
rod(deskLamp,dark,[0,-.22,-.69],[0,.13,0],.035);cyl(deskLamp,dark,0,0,0,.09,.22,.28)
const bulb=cyl(deskLamp,new T.MeshBasicMaterial(),0,-.115,0,.25,.02)
const pc=target(4,scene,-2.53,.023,-.33)
const spinFans=buildComputer(pc,{obj,box,cyl,group,texture})
// Hung by their necks on the wall beside the monitor.
const violin=target(11,scene,2.345,2.67,-2.16)
// A slightly larger invisible target makes the thin neck easy to tap.
const violinHit=box(violin,new T.MeshBasicMaterial({visible:false}),0,.29,0,.45,1.28,.22)
violinHit.castShadow=violinHit.receiveShadow=false
buildViolin(group(violin,0,.055,-.072),{obj,box,ball,cyl,rod,group,texture})
for(const j of [-1,1])rod(violin,dark,[j*.046,.655,-.05],[j*.046,.675,.085],.016)
const lesPaul=group(scene,1.78,2.36,-2.222)
buildLesPaul(lesPaul,{obj,box,cyl,rod,group,texture})
buildHangers([{parent:violin,at:[0,.72,-.045],thick:.04,log:251.6},{parent:lesPaul,at:[0,1.03,.007],thick:.03,log:310.2}],{obj,texture,anisotropy})
for(const j of [-1,1])rod(lesPaul,dark,[j*.062,.965,0],[j*.062,.99,.17],.018)
const updateSpeakers=buildSpeakers((...at)=>target(MUSIC,scene,...at),speakerSpots,{obj,box,cyl,group})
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
// In the back right corner of the pad, as far from both edges, with 12 o'clock toward the monitor.
const watch=target(13,scene,.62,padTop,-1.43)
const showTime=buildWatch(watch,{obj,box,cyl,group,texture,printed})
// At the back of the desk pad, turned slightly toward the opening view. Alec picks it up to play a game.
const PLAY=15
const pad=target(PLAY,scene,.16,padTop,-1.57);pad.rotation.y=-.3;pad.scale.setScalar(2/3)
const controller=buildController(pad,{obj,box,ball,cyl,group,texture})
controller.body.userData.id=PLAY;targets.push(controller.body)
// His hands cover much of it, so a larger invisible box makes it easier to click.
const controllerHit=box(controller.body,new T.MeshBasicMaterial({visible:false}),0,.2,0,.66,.48,.24)
controllerHit.castShadow=controllerHit.receiveShadow=false
// Latte at the near left corner of the desk.
const drawSteam=buildLatte(scene,-2.67,1.125,-.55,{group,obj,texture,wood:brown,brass:gold})
// Seated figure facing the keyboard
const man=group(scene,-.61,0,.32)
const chair=target(9,scene,-.61,0,.32)
buildChair(chair,{obj,box,cyl,group})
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
 const V=T.Vector3,shoulder=sleeve.position,upper=.51,lower=.604,gripPoint=new V()
 obj(sleeve,strand([[0,-.24,0],[0,-.37,0],[0,-upper,0]],[.101,.096,.086,.077],16),skin,0,0,0)
 const fore=group(man),palm=group(man)
 palm.scale.x=side
 obj(fore,joint,skin,0,0,0,.077,.077,.077)
 obj(fore,strand([[0,0,0],[0,0,-.302],[0,0,-lower]],[.077,.082,.081,.074,.064,.055,.048,.041],16),skin,0,0,0)
 const fingers=buildHand(palm,{group,obj,sculpt,strand,joint,skin})
 const down=new V(0,-1,0),forward=new V(0,0,-1),axis=new V(),bend=new V(),elbow=new V()
 const breakHand=buildBreakHand(side,{man,torso,hip,knee})
 return {palm,move(t,m,pose,delta){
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
  const {away,grab,join,cups,release}=pose.wear,letGo=away*(1-release),off=Math.max(free,pose.play.busy)
  const typing=(1-rest)*(1-reach)*(1-off)
  palm.position.x+=.012*Math.sin(m.typing*1.7+side)*typing
  const hand=breakHand(palm,bend,shoulder,pose)
  gaming.moveHand(side,hand,letGo);gaming.moveThumb(side,fingers.thumb,delta,letGo)
  palm.position.copy(hand.at);palm.quaternion.copy(hand.turn);bend.copy(hand.elbow)
  fingers.forEach((digit,i)=>{
   const finger=side>0?i:i+4,press=keyPress(m.typing,finger)
   digit.rotation.x=hand.curl+hand.bends[2*i]+typing*(.13-.27*press)
   tapKey(finger,typing*press)
  })
  fingers[0].rotation.x-=.101*click*(1-off)
  if(pose.g){
   putt.moveHand(side,hand)
   palm.position.copy(hand.at);palm.quaternion.copy(hand.turn);bend.copy(hand.elbow)
   fingers.forEach((digit,i)=>{digit.rotation.x=hand.curl+hand.bends[2*i]})
  }
  fingers.forEach((digit,i)=>{digit.userData.tip.rotation.x=hand.bends[2*i+1]})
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
  // The arm carries the wrist, and the hand turns around it.
  palm.position.addScaledVector(axis.set(0,0,1).applyQuaternion(palm.quaternion),WRIST)
  axis.subVectors(palm.position,shoulder)
  // A palm out of reach comes as close as the arm allows. It slows down first, or the elbow would snap.
  const longest=upper+lower-.004,distance=longest-.012*Math.log1p(Math.exp((longest-axis.length())/.012)),along=(upper*upper-lower*lower+distance*distance)/(2*distance)
  axis.normalize()
  palm.position.copy(shoulder).addScaledVector(axis,distance)
  bend.x+=side*.5*raised;bend.z-=.35*raised
  bend.projectOnPlane(axis).normalize()
  elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-along*along)))
  sleeve.quaternion.setFromUnitVectors(down,axis.subVectors(elbow,shoulder).normalize())
  fore.position.copy(elbow)
  fore.quaternion.setFromUnitVectors(forward,axis.subVectors(palm.position,elbow).normalize())
  palm.position.addScaledVector(axis.set(0,0,1).applyQuaternion(palm.quaternion),-WRIST)
 }}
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
 return {side,reach,rest,dx,dz,click,count,span:intervals[count%intervals.length],phase:u,travel,typing:t-4*count-T.MathUtils.clamp(u,0,4)}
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
// Under the keyboard, the controller and the watch, and under each mouse, which carries its own.
shadow(scene,-.542,padTop+.002,-.593,1.2,.62);shadow(scene,.16,padTop+.002,-1.57,.52,.4);shadow(scene,.62,padTop+.002,-1.43,.24,.5)
for(const mouse of [leftMouse,rightMouse])shadow(mouse,0,padTop+.002-1.18,0,.36,.48)
// A practice green parallel to the window wall, with the cups at the desk and the ball at the open edge.
const green=group(scene,2.39,.024,.42);green.rotation.y=pi
const {ball:golfBall,shade:ballShade}=buildGreen(green,{obj,group,shadow,texture,anisotropy})
// The putter leans on the window wall beside the green.
const club=target(10,scene,2.805,.028,1.72),clubShade=shadow(scene,2.805,.027,1.74,.24,.44)
club.rotation.z=-.077
buildPutter(club,{obj,box,rod,group,texture,anisotropy})
// The dog and the tortoise. They are costly to build and draw, so each waits until a visitor asks for
// it in the expanded view. setPets builds a pet once, and takes it out of the scene while it is hidden.
const pets={
 dog(root){
  const body=group(root,-2.07,.033,1.26);body.userData.id=6
  return {body,...buildPup(body,{obj,ball,rod,group,stroke,shadow,canvas})}
 },
 tortoise(root){
  const body=group(root,1.5,.16,1.36),shade=shadow(root,1,.036,1,.94,.68),{head,walk}=buildTortoise(body,{obj,ball,rod,group,texture})
  body.userData.id=5
  return {body,head,move(t,aside){
   // The lap starts with the tortoise's head toward the opening view. It makes way for a putt.
   const lap=t*.24-2.72,{position:p}=body
   p.x=T.MathUtils.lerp(1.16+.37*Math.cos(lap),.42,aside);p.z=T.MathUtils.lerp(1.33-.45*Math.sin(lap),1.92,aside)
   body.rotation.y=Math.atan2(-.45*Math.cos(lap),.37*Math.sin(lap));walk(t)
   shade.position.x=p.x;shade.position.z=p.z
  }}
 },
}
const builtPets={}
const isShown=pet=>pet?.root.parent===scene
function setPets(wanted){
 for(const name in pets){
  if(wanted[name]===isShown(builtPets[name]))continue
  if(!wanted[name]){
   const {root,body}=builtPets[name]
   scene.remove(root);targets.splice(targets.indexOf(body),1)
   continue
  }
  if(!builtPets[name]){
   const root=new T.Group()
   builtPets[name]={root,...pets[name](root)}
   lighting.adopt(root)
  }
  scene.add(builtPets[name].root);targets.push(builtPets[name].body)
 }
 dressPets()
}

// Each holiday is fetched and built the first time it is shown, and its parts leave the scene while it is
// not. If its file cannot load, the room stays as it is without one.
const builtHolidays={}
let wantedHoliday=null,isDisposed=false
const partsOf=({hat,room,petHats={}})=>[hat.object,room,...Object.values(petHats)].filter(Boolean)
async function setHoliday(name,isOpening){
 wantedHoliday=name
 if(name&&!builtHolidays[name]){
  const build=await holidays[name]().catch(error=>console.warn('The holiday could not load.',error))
  if(isDisposed)return
  if(build&&!builtHolidays[name]){
   builtHolidays[name]=build({obj,box,cyl,group,sculpt,texture,printed,shadow,anisotropy,red,sky:view.festive,flash:lighting.flash})
   const parts=partsOf(builtHolidays[name])
   for(const part of parts)lighting.adopt(part)
   // Its materials are prepared before it appears, because the room would freeze for a second or more. While
   // the room opens, ready does that for everything at once.
   if(!isOpening)await Promise.all(parts.map(part=>renderer.compileAsync(part,cam,scene)))
   if(isDisposed)return
  }
  // Another one was picked meanwhile.
  if(wantedHoliday!==name)return
 }
 const next=builtHolidays[name]??null
 if(next===holiday)return
 if(holiday)for(const part of partsOf(holiday))part.removeFromParent()
 holiday=next
 if(holiday){
  head.add(holiday.hat.object)
  if(holiday.room)scene.add(holiday.room)
 }
 topHair.showLocks(!holiday?.hat.hidesHair)
 view.setSky(holiday?.sky??null)
 dressPets()
}
// A pet that was never shown has no head yet.
function dressPets(){
 for(const [name,hat] of Object.entries(holiday?.petHats??{}))builtPets[name]?.head.add(hat)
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
 else if(isWearing()&&gaming.areHandsFree())wearTime+=T.MathUtils.clamp(wearGoal-wearTime,-delta,delta)
 if(queuedBreak!==null&&wearTime===wearGoal&&breakTime===null&&!gaming.isOut()){const next=queuedBreak;queuedBreak=null;startBreak(next)}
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
const putt=buildPutt({man,torso,head,green,club,clubShade,ball:golfBall,ballShade})
const stepCurve=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
function golfPose(u){
 const ready=stepCurve(Math.min(u,PUTT-u),2.14,2.78)
 const walk=u>WALK_START&&u<WALK_END?walkPose(u):null
 if(walk){
  man.rotation.y=walk.yaw
  man.position.set(walk.x+AHEAD*Math.sin(walk.yaw),0,walk.z+AHEAD*Math.cos(walk.yaw))
 }
 return Object.assign(putt.moveClub(u),{ready,walk})
}

// A click on the controller. He finishes a stretch or a putt first.
const gaming=buildGaming({man,torso,head,dock:pad,controller,onChange:()=>{if(host)onInput()},onEnd:()=>planBreak(PLAY),onChoice(isPlaying){
 if(!isPlaying)leaveGame()
 onPlay(isPlaying)
}})
function setPlaying(value){
 queuedBreak=null
 gaming.setPlaying(value)
}

let putting=false,breakTime=null,workOffset=0
// What he does by himself between stretches of work, in turn: he gets up, plays a short game and putts.
const ROUTINE=[9,PLAY,10]
let nextBreak=ROUTINE[0],deskSeconds=20,automatic=false,firstBreak=true,isFetching=false
function startBreak(index,auto=false){
 if(breakTime!==null)return
 if(gaming.isOut())gaming.setPlaying(false)
 if(isWearing()||gaming.isOut()){queuedBreak=index;return}
 automatic=auto
 putting=index===10
 breakTime=0
}
// Until he has leaned the putter back on the wall.
const isPutting=()=>putting&&breakTime<LEAVE
// A putt that a visitor asked to watch. It replaces a game, and waits for a stretch or the walk back to end.
function requestPutt(){
 if(gaming.isOut())gaming.setPlaying(false)
 if(isPutting())automatic=false
 else if(breakTime!==null)queuedBreak=10
 else startBreak(10)
}
function advanceBreak(delta,motionOn){
 if(breakTime===null&&motionOn&&delta>0&&!gaming.isOut()){
  deskSeconds-=delta
  // On New Year's Eve he stays at the monitor for the countdown.
  const isCounting=holiday?.isParty&&hour>24-100/3600
  if(deskSeconds<=0&&!isCounting&&!contacts.size&&!pendingTap&&!isWearing()){
   if(nextBreak!==PLAY)startBreak(nextBreak,true)
   else if(gaming.isReady())gaming.setPlaying(true,true)
   else fetchGame()
  }
 }
 if(breakTime!==null&&(!automatic||motionOn))breakTime+=delta
}
// The game downloads when its turn comes. If it cannot, he works on until the next break.
function fetchGame(){
 if(isFetching)return
 isFetching=true
 gaming.load().then(isLoaded=>{isFetching=false;if(!isLoaded)planBreak(PLAY)})
}
function planBreak(last){
 nextBreak=ROUTINE[(ROUTINE.indexOf(last)+1)%ROUTINE.length]
 // Show both early, then leave longer stretches of uninterrupted desk time.
 deskSeconds=firstBreak&&last===9?30+Math.random()*6:45+Math.random()*10
 firstBreak=false
}
function finishBreak(){
 planBreak(putting?10:9)
 breakTime=null
 putting=false
}
// The chair, body and legs for a break. The arms follow the pose that this returns.
function stretch(u,g){
 const moves=chairMoves(Math.min(u,(g?PUTT:STRETCH)-u),!!g),reach=g?noReach:reachMoves(u)
 const {rise,shift,lean}=moves,{up,sway}=reach,tiptoe=.24*up,play=gaming.moveBody()
 const walk=g?.walk,pace=walk?.pace??0,twist=(walk?.twist??0)*pace,weight=(walk?.shift??0)*pace
 chair.position.z=moves.chair+play.back
 if(!walk){man.position.set(-.61,0,moves.seat+play.back);man.rotation.y=0}
 // Walking, the hips turn with the leading leg and drop on the side of the raised foot. The
 // shoulders turn the other way.
 hips.position.set(.035*weight+play.side,.87+.622*rise+.066*up-.12*(g?.crouch??0)+play.up,.14-(AHEAD+.16)*shift-.05*up+.05*(g?.crouch??0)-play.ahead)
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
 torso.rotation.set(-.18+.1*moves.press+.16*rise-.5*lean+.1*up-(g?.lean??0)-.05*pace-play.lean,1.1*(g?.swing??0)-.15*twist+play.twist,.13*sway-.025*weight+play.roll)
 return {...moves,reach,g,play}
}
// The wheel zooms toward zoomTarget. The monitor and the dog are framed whole.
const framed={0:new T.Vector3(-.67,2.01,-1.76),6:new T.Vector3(-2.07,.55,1.26)}
let zoomTarget=null
const OPENING={yaw:-.96,pitch:.29,zoom:1,panX:0,panY:0,zoomTarget:null}
// Straight behind the ball, looking along its way to the cup. nearAt is the zoom that centers the target.
const BEHIND_BALL={yaw:0,pitch:.3,zoom:2.1,panX:0,panY:0,zoomTarget:Object.assign(green.localToWorld(new T.Vector3(LANE,.95,SPOT+1.2)),{nearAt:2.1})}
// Over his shoulder, with the whole monitor and the controller in view.
const GAME_VIEW={yaw:-.86,pitch:.4,zoom:2.6,panX:0,panY:0,zoomTarget:new T.Vector3(-.78,1.84,-.8)}
let {yaw,pitch,zoom}=OPENING,start,drag,ray=new T.Raycaster(),w=0,h=0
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
// The middle of the view, relative to where the opening view looks. Zooming in moves it to the target.
const center=new T.Vector3(),offCenter=new T.Vector3()
function findCenter(){
 center.set(0,0,0)
 if(zoomTarget)center.copy(zoomTarget).setY(zoomTarget.y-1.78).multiplyScalar(T.MathUtils.smoothstep(zoom,1,zoomTarget.nearAt??2.5))
 if(settling)center.addScaledVector(offCenter,settling.curve(settling.left))
 return center
}
// Eases from the view that a visitor left to another one. left runs from 1 to 0, and curve shapes it.
// With 0 seconds the camera cuts.
let settling=null
const slowDown=left=>left**3,glide=left=>T.MathUtils.smootherstep(left,0,1)
const currentView=()=>({yaw,pitch,zoom,panX,panY,zoomTarget})
function settleTo(to,seconds,curve){
 const before=findCenter().clone()
 // Zooming all the way out, the target of a close-up stays until the zoom has left it.
 if(to.zoomTarget||to.zoom>1)zoomTarget=to.zoomTarget
 settling=null
 offCenter.subVectors(before,findCenter())
 settling={from:currentView(),to,seconds,curve,left:1,isTurned:false,isZoomed:false}
}
function settle(delta){
 if(!settling)return
 const {from,to,seconds,curve,isTurned,isZoomed}=settling,left=seconds?Math.max(0,settling.left-delta/seconds):0,k=curve(left),mix=name=>T.MathUtils.lerp(to[name],from[name],k)
 settling.left=left
 // A visitor who turns or zooms the room meanwhile keeps that.
 if(!isTurned){yaw=mix('yaw');pitch=mix('pitch')}
 // In proportion, so a close-up shrinks into the hero quickly instead of filling its box.
 if(!isZoomed){zoom=to.zoom*(from.zoom/to.zoom)**k;panX=mix('panX');panY=mix('panY')}
 if(left)return
 if(!isZoomed)zoomTarget=to.zoomTarget
 settling=null
}
// The buttons in the expanded view that move the camera. Each says whether it may glide, which it may not
// for visitors with reduced motion.
let isGliding=true
const glideTo=(to,seconds)=>settleTo(to,isGliding?seconds:0,glide)
// Where to go back to after a game, until a visitor moves the camera themselves.
let viewBefore=null
function leaveGame(){
 if(viewBefore)glideTo(viewBefore,1.5)
 viewBefore=null
}
function playGame(value,isAnimated){
 isGliding=isAnimated
 if(value){
  // The view behind the ball was not the visitor's choice, nor is one that the camera is passing through.
  viewBefore??=isWatching?OPENING:settling&&!settling.isTurned&&!settling.isZoomed?settling.to:currentView()
  isWatching=false
  glideTo(GAME_VIEW,1.5)
 }
 setPlaying(value)
 onInput()
}
// The golf flag. The camera goes behind the ball for the putts, and back to the opening view once he has
// put the putter away.
let isWatching=false
function watchPutt(isAnimated){
 isGliding=isAnimated
 viewBefore=null
 requestPutt()
 isWatching=true
 glideTo(BEHIND_BALL,2.6)
 onInput()
}
function followPutt(){
 // It never pulls the room out of a visitor's hand.
 if(!isWatching||isPutting()||queuedBreak===10||contacts.size)return
 isWatching=false
 glideTo(OPENING,2.6)
}
function resetView(){
 ({yaw,pitch,zoom,panX,panY,zoomTarget}=OPENING);settling=viewBefore=null;isWatching=false
}
function turnTo(toYaw,toPitch){
 yaw=clampYaw(toYaw);pitch=clampPitch(toPitch);viewBefore=null
 if(settling)settling.isTurned=true
}
function zoomTo(next){
 zoom=clampZoom(next);viewBefore=null
 if(settling)settling.isZoomed=true
}
const zoomBy=factor=>zoomTo(zoom*factor)
// mutedBefore is whether the site was silent when the visitor pressed.
function activate(i,mutedBefore=isMuted){
 if(i===9||i===10){
  startBreak(i)
 }
 else if(i===6)builtPets.dog?.greet()
 else if(i===12)lighting.toggleLamp()
 else if(i===PLAY)setPlaying(!gaming.isPlaying())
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
  let index=hit(e);canvas.style.cursor=index==null?'grab':'pointer';canvas.title=['Portfolio','ROMnomicon','Aligner Tray Tracker','MinPoke','GitHub','Red-footed tortoise','Pet the Chi-Poo',null,'My diploma','Take a stretch break','Practice putting','My musical background','Turn the lamp on or off','Set the time of day',isMuted?'Turn the music on':'Turn the music off',gaming.isPlaying()?'Go back to coding':'Play a game'][index]||''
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
  zoomTo(next)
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
  viewBefore=null;isWatching=false
  if(isAnimated)settleTo(OPENING,.7,slowDown)
  else resetView()
 }
 host.append(canvas)
}
function dispose(){
 cancelTap()
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click','wheel','dblclick'])canvas['on'+type]=null
 const resources=new Set()
 isDisposed=true
 // Hidden pets and other holidays are not in the scene.
 for(const root of [scene,...Object.values(builtPets).map(pet=>pet.root),...Object.values(builtHolidays).flatMap(partsOf)])root.traverse(o=>{
  if(o.isLight){resources.add(o);if(o.map)resources.add(o.map)}
  if(!o.isMesh&&!o.isPoints)return
  resources.add(o.geometry)
  for(const m of [o.material].flat()){resources.add(m);for(const map of [m.map,m.envMap,m.bumpMap])if(map)resources.add(map)}
 })
 for(const resource of resources)resource.dispose()
 for(const {dispose} of Object.values(builtHolidays))dispose?.()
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
 for(const done of [sharpen(degree,pictures.diploma.full),sharpen(print,pictures.family.full),view.sharpen(dayPicture)])done.then(redraw)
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
// Seconds since the room saw midnight strike. Null before that, and Infinity if a visitor only moved the time
// past it.
let struck=null
function toMidnight(isAnimated){
 // The countdown needs the monitor, so he ends a game that he started by himself.
 if(gaming.isByHimself())gaming.setPlaying(false)
 // Long enough before it for a first look at the fireworks. Without motion, the new year has just begun.
 // Close to midnight it goes straight there, and not once around the clock.
 if(isAnimated)setTime(1440-20/60,hour>23||hour<1)
 else{struck=Infinity;setTime(0)}
}
function advanceClock(delta,motionOn){
 const before=hour,isTraveling=trip!==null||dayLeft>0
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
 if(hour>=12)struck=null
 else if(before>18&&hour<6){
  struck=motionOn&&!isTraveling?0:Infinity
  if(!struck&&holiday?.isParty&&!gaming.isOut())startBreak(9,true)
 }else if(struck!==null&&motionOn)struck+=delta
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
 cam.position.set(12*Math.sin(yaw)*Math.cos(pitch),1.78+12*Math.sin(pitch),12*Math.cos(yaw)*Math.cos(pitch))
 findCenter()
 cam.position.add(center);cam.lookAt(center.x,1.78+center.y,center.z)
 advanceClock(delta,motionOn)
 advanceBreak(delta,motionOn)
 advanceHeadset(delta,motionOn)
 followPutt()
 const active=breakTime!==null
 gaming.advance(delta,motionOn,{isFree:!active&&!isWearing(),needsHands:isWearing()})
 const isAway=active||gaming.isBusy()
 if(isAway||isWearing()){
  workOffset+=Math.max(0,t-old)
 }
 const u=breakTime??0
 const golf=putting?golfPose(u):null
 const pose=stretch(u,golf),{up}=pose.reach
 if(active&&breakTime>=(putting?PUTT:STRETCH))finishBreak()
 const work=t-workOffset,beat=mouseBeat(work)
 old=t
 holiday?.update?.({t,yaw,hour,struck,isTraveling:trip!==null||dayLeft>0})
 write(beat,agentTime,isAway,renderer.getPixelRatio()/unit,!motionOn)
 const wear=pose.wear=wearPose()
 torso.rotation.x-=.22*wear.lean;torso.rotation.z-=.3*wear.lean
 head.rotation.x=.164+.3*pose.lean+.2*up+.025*Math.sin(t*1.6);head.rotation.y=.52-.34*pose.rise+.065*Math.sin(t*.91)-.22*beat.side*beat.reach-1.4*beat.dx
 if(golf){
  head.rotation.y*=1-golf.ready
  head.rotation.x-=.19*golf.ready
 }
 // His eyes stay on the way ahead while the shoulders swing.
 if(golf?.walk)head.rotation.y+=golf.walk.look-torso.rotation.y
 head.rotation.y=head.rotation.y*(1-wear.level)-.85*wear.look;head.rotation.x-=.3*wear.look
 putt.moveBall()
 if(golf)putt.moveHead()
 gaming.moveController()
 gaming.moveHead()
 placeHeadset(wear)
 for(const {move} of arms)move(work,beat,pose,delta)
 // He blinks, and closes his eyes for the best part of a stretch.
 lids.forEach(l=>l.scale.y=(1-.96*Math.max(0,Math.cos(t*1.45+1))**260)*(1-.9*T.MathUtils.smoothstep(up,.6,1)))
 spinFans(t)
 const look=daylightAt(hour)
 if(isDaylit(hour))loadDay()
 showTime(hour,second)
 // The clock lights up as the sun goes down.
 showClock(hour,second,T.MathUtils.smoothstep(look.glow,.42,.92))
 view.update(look,t,delta,motionOn,yaw,pitch)
 glaze(look,yaw,pitch,renderer.getPixelRatio()/unit)
 lightShelves(look.glow)
 lighting.tintScreen(gaming.shown(),gaming.glow())
 lighting.update(look,t,renderer.getPixelRatio()/unit)
 const aside=golf?stepCurve(Math.min(u,PUTT-u),0,3.3):0
 for(const pet of Object.values(builtPets))if(isShown(pet))pet.move(t,aside)
 drawSteam(t,yaw)
 lightHeadphones(updateSpeakers(music,!isMuted,delta,motionOn),inHeadphones,delta,motionOn,cam)
 renderer.render(scene,cam)
}
const lighting=buildLighting(scene,renderer,{texture,bulb})
// Compile for the opening hour, with every light in place.
lighting.update(daylightAt(hour),0)
// By day, wait a little for the day picture so that the window does not open on the night. The holiday comes
// first, so that the room matches its still.
if(isDaylit(hour))loadDay()
const dressed=setHoliday(openingHoliday,true)
const ready=()=>dressed.then(()=>Promise.all([renderer.compileAsync(scene,cam),Promise.race([dayPicture,new Promise(resolve=>setTimeout(resolve,3000))])]))
return {
 canvas,attach,render,activate,playGame,watchPutt,resetView,setMuted,setHoliday,setPets,setTime,toMidnight,showLocalTime,playDay,remeasure,sharpenPictures,dispose,ready,
 orbit(x,y){turnTo(yaw+x,pitch+y)},
 zoomBy,
 // Something a visitor started is still moving, even if the room is paused.
 isBusy:()=>contacts.size>0||settling!==null||queuedBreak!==null||gaming.isMoving()||(breakTime!==null&&!automatic)
}
}
