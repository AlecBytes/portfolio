import {drawPython} from './algorithms.js'
import {drawAgent} from './agent.js'
import {weather} from './weather.js'
import {buildLesPaul} from './guitar.js'
import {buildSpeakers} from './speakers.js'
import {buildViolin} from './violin.js'
import {buildTortoise} from './tortoise.js'
import {buildController} from './controller.js'
import {buildPopMouse} from './mouse.js'
import {buildMasterMouse} from './masterMouse.js'
import {buildLighting} from './lighting.js'
import * as T from 'three-office'
// Builds the room once. The engine moves its canvas between hosts and calls render().
// select receives the id of a clicked object. assets is the LoadingManager for textures.
// onInput runs when a visitor changes the room, which may not be drawing at the time.
export function createRoom({select,assets,onInput}){
const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,60),pi=Math.PI
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const canvas=renderer.domElement,loader=new T.TextureLoader(assets)
function add(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
const group=(p,x=0,y=0,z=0)=>add(p,new T.Group(),x,y,z),cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1),mats={}
function material(c){if(c.isMaterial)return c;return mats[c]??=(c[0]=='!'?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.74}))}
function obj(p,g,c,x,y,z,w=1,h=1,d=1){let a=add(p,new T.Mesh(g,material(c)),x,y,z);a.scale.set(w,h,d);a.receiveShadow=true;a.castShadow=!a.material.isMeshBasicMaterial;return a}
const box=(p,c,x,y,z,w,h,d)=>obj(p,cube,c,x,y,z,w,h,d),ball=(p,c,x,y,z,w,h,d)=>obj(p,orb,c,x,y,z,w,h,d),cyl=(p,c,x,y,z,r,h,r2=r)=>obj(p,new T.CylinderGeometry(r,r2,h,16),c,x,y,z)
function rod(p,c,a,b,r){let v=new T.Vector3(...a),u=new T.Vector3(...b),mid=v.clone().lerp(u,.5),o=cyl(p,c,...mid,r,v.distanceTo(u));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return o}
function texture(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;return [a.getContext('2d'),new T.MeshBasicMaterial({map:tex})]}
// Drawings and photos that the room lights, unlike screens and signs, which glow.
const printed=(map,color=0xffffff)=>new T.MeshStandardMaterial({map,color,roughness:.8})
const dark='#241f32',black='#151524',silver='#9792a7',wood='#97513c',brown='#543035',cream='#fff1ce',purple='#7941ad',violet='!#cd89ff',mint='!#a5fba5',gold='#df9857',wall='#613953',skin='#dc9166',hair='#291d2a',red='#b12736'
box(scene,brown,0,-.13,0,6.2,.24,4.7)
for(let i=0;i<20;i++)box(scene,['#ae6245','#a45841','#ba7050'][i%3],0,0,i*.232-2.2,6.16,.046,.226)
box(scene,wall,0,1.89,-2.31,6.2,3.8,.13)
const side=group(scene,3,0,0);side.rotation.y=-pi/2
for(let [x,y,w,h] of [[-1.54,1.9,1.56,3.8],[2.13,1.9,.42,3.8],[.58,.54,2.68,1.08],[.58,3.57,2.68,.46]])box(side,wall,x,y,0,w,h,.13)
for(let x of [-.76,.58,1.92])box(side,wood,x,2.21,.07,.09,2.38,.17)
for(let y of [1.08,2.45,3.34])box(side,wood,.58,y,.07,2.83,.1,.23)
// Separate landscape and rain layers keep the tree line sharp at high zoom.
const lake=loader.load('/office/pond.webp')
lake.colorSpace=T.SRGBColorSpace
lake.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
obj(side,new T.PlaneGeometry(2.73,2.3),new T.MeshBasicMaterial({map:lake,color:0xd8dbff}),.58,2.21,-.02)
const [v,view]=texture(768,640)
view.transparent=true;view.depthWrite=false
obj(side,new T.PlaneGeometry(2.73,2.3),view,.58,2.21,-.012)
function pond(t){
 v.clearRect(0,0,768,640)
 weather(v,t)
 view.map.needsUpdate=true
}
box(scene,wood,-.55,1.05,-1.12,4.76,.15,1.87)
for(let x of [-2.53,1.48]){box(scene,brown,x,.5,-1.14,.68,1,1.57);for(let i=0;i<3;i++){box(scene,dark,x,.19+.32*i,-.34,.65,.30,.05);box(scene,silver,x,.24+.32*i,-.3,.25,.025,.04)}}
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
 const shell='#534962',pad='#171525',accent='#a879ee'
 function band(radius,width,start,end,color){
  const arc=new T.Mesh(new T.TorusGeometry(radius,width,8,32,end-start),material(color))
  arc.rotation.z=start;arc.scale.z=1.8;arc.castShadow=true
  headsetBand.add(arc)
 }
 band(.248,.021,0,pi,shell)
 band(.224,.011,.4,pi-.4,pad)
 band(.263,.006,.12,pi-.12,accent)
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
  layer(.041,.104,.012,accent)
  layer(.058,.095,.029,black)
  layer(.076,.066,.009,shell)
  const cushion=obj(cup,new T.TorusGeometry(.088,.03,8,24),pad,-s*.079,0,0)
  cushion.rotation.y=pi/2;cushion.scale.y=1.2
 }
}
// The band opens from its hanging shape to fit the head. spread holds the cups clear of the ears.
function flexHeadset(fit,spread){
 const wide=1+.39*fit+.3*spread
 headsetBand.scale.set(wide,1+.4*fit,1+.15*fit)
 for(const {s,slider,cup} of headsetSides){
  slider.position.x=s*.248*wide
  cup.position.x=s*(.228+.097*fit+.09*spread)
  cup.rotation.z=-s*(.15-.1*fit)
 }
}
box(scene,dark,-.55,1.13,-.76,2.6,.025,.98)
const targets=[]
function target(n,p,x,y,z){let g=group(p,x,y,z);g.userData.id=n;targets.push(g);return g}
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
box(scene,wood,-1.41,3.51,-2,1.32,.07,.45)
for(let i=0;i<2;i++)box(scene,[purple,'#78a57a'][i],-1.52,3.59+i*.11,-1.98,.67,.1,.3)
// Three floating walnut shelves beside the sign.
const shelves=group(scene,-2.6,0,-2.02)
for(const y of [3.46,2.94,2.08])box(shelves,wood,0,y,0,.8,.059,.45)
for(const y of [3.46,2.94])cyl(shelves,brown,0,y+.046,.03,.093,.034)
const baseball=group(shelves,0,3.67,.03)
baseball.rotation.set(-.21,-.77,.19,'YXZ')
obj(baseball,new T.IcosahedronGeometry(.165,3),'#fff7db',0,0,0)
for(const s of [-1,1]){
 const seam=[]
 for(let i=0;i<48;i++){
  const a=i*pi/24,x=s*(.061+.027*Math.cos(2*a)),r=Math.sqrt(.165**2-x*x)
  const v=new T.Vector3(x,r*Math.sin(a),r*Math.cos(a))
  seam.push(v)
  if(i%2===0)rod(baseball,red,[x-.016,v.y-.006*v.z/.165,v.z+.006*v.y/.165],[x+.016,v.y+.006*v.z/.165,v.z-.006*v.y/.165],.0048)
 }
 obj(baseball,new T.TubeGeometry(new T.CatmullRomCurve3(seam,true),64,.003,5,true),red,0,0,0)
}
const billiard=group(shelves,0,3.136,.03)
billiard.rotation.set(-.28,-.78,0,'YXZ')
obj(billiard,new T.IcosahedronGeometry(.15,3),new T.MeshStandardMaterial({color:0x100d19,roughness:.18}),0,0,0)
const [badge,numberMat]=texture(128,128)
badge.fillStyle='#fff6dc';badge.fillRect(0,0,128,128)
badge.fillStyle='#100d19';badge.font='bold 105px sans-serif';badge.textAlign='center';badge.fillText('8',64,101)
obj(billiard,new T.SphereGeometry(.151,32,12,0,2*pi,0,.58),cream,0,0,0).rotation.x=pi/2
obj(billiard,new T.CircleGeometry(.08,36),printed(numberMat.map),0,0,.152)
ball(billiard,'!#dfcde6',-.072,.092,.095,.021,.012,.01)
const cooper=target(8,shelves,0,2.446,.025)
cooper.rotation.set(-.09,-.44,0,'YXZ')
box(cooper,brown,0,0,0,.6,.67,.05)
box(cooper,gold,0,0,.026,.566,.636,.009)
box(cooper,cream,0,0,.032,.546,.616,.006)
const dogPhoto=loader.load('/office/cooper.webp')
dogPhoto.colorSpace=T.SRGBColorSpace
dogPhoto.repeat.set(.57,.485);dogPhoto.offset.set(.18,.35)
obj(cooper,new T.PlaneGeometry(.5,.57),printed(dogPhoto,new T.Color(2.6,2.6,2.6)),0,0,.037)
const deskLamp=target(12,scene,.42,3.43,-1.56)
rod(deskLamp,dark,[0,-.22,-.69],[0,.13,0],.035);cyl(deskLamp,dark,0,0,0,.09,.22,.28)
const bulb=cyl(deskLamp,new T.MeshBasicMaterial(),0,-.115,0,.25,.02)
// The computer stands under the desk between the drawers and the chair.
const pc=target(4,scene,-1.62,.455,-.6)
pc.scale.set(.72,.72,.5)
box(pc,black,0,0,0,.84,1.15,.87)
for(let h of [-.56,.56])box(pc,cream,0,h,0,.9,.075,.95)
// The LED bezels stay fixed while the swept blades turn behind the glass.
const bladeShape=new T.Shape()
bladeShape.moveTo(.031,-.011)
bladeShape.quadraticCurveTo(.074,-.036,.119,-.009)
bladeShape.quadraticCurveTo(.12,.019,.106,.045)
bladeShape.quadraticCurveTo(.067,.008,.031,.013)
bladeShape.closePath()
const bladeGeometry=new T.ExtrudeGeometry(bladeShape,{depth:.005,bevelEnabled:false,curveSegments:5})
const rotors=[-1,0,1].map(row=>{
 const y=row*.34
 obj(pc,new T.TorusGeometry(.14,.016,8,36),violet,.16,y,.457)
 const rotor=group(pc,.16,y,.45)
 for(let k=0;k<7;k++){
  const blade=obj(rotor,bladeGeometry,k===0?'!#d4bbff':'!#9670da',0,0,0)
  blade.rotation.z=k*2*pi/7
 }
 cyl(rotor,dark,0,0,.006,.041,.018).rotation.x=pi/2
 cyl(rotor,silver,0,0,.017,.03,.006).rotation.x=pi/2
 return rotor
})
for(let x of [-.32,-.23])box(pc,mint,x,.17,.45,.04,.37,.025)
box(pc,new T.MeshStandardMaterial({transparent:true,opacity:.18,color:'#998acc'}),0,0,.49,.84,1.04,.015)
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
const updateSpeakers=buildSpeakers(scene,[[-2.5,1.125,-1.6,0],[1.2,1.125,-1.55,-.25]],{obj,box,cyl,group})
box(scene,black,-.62,1.16,-.57,1.12,.05,.41)
for(let i=0;i<14;i++)for(let j=0;j<5;j++)box(scene,i*j&&i<13?cream:silver,-1.125+i*.077,1.204,-.72+j*.074,.069,.046,.065)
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
// Single brushed-steel watch on a small walnut stand.
const watch=group(scene,-1.36,1.315,-1.23)
box(watch,wood,0,-.165,0,.36,.05,.305)
const steel=new T.MeshStandardMaterial({color:0xe3e6f2,metalness:.32,roughness:.3})
const brushed=new T.MeshStandardMaterial({color:0xa6adbf,metalness:.23,roughness:.54})
cyl(watch,brown,0,0,0,.125,.165).rotation.z=pi/2
for(let i=3;i<25;i++){
 const a=i*pi/14
 const link=group(watch,0,.134*Math.sin(a),.134*Math.cos(a))
 link.rotation.x=-a
 for(let j of [-1,1])box(link,steel,j*.046,0,0,.024,.028,.013)
 box(link,brushed,0,.006,0,.063,.028,.015)
}
const dial=group(watch,0,.046,.136)
dial.rotation.x=-.35
for(let s of [-1,1])for(let j of [-1,1])box(dial,steel,j*.067,s*.096,-.012,.02,.066,.034)
cyl(dial,steel,0,0,0,.117,.033).rotation.x=pi/2
cyl(dial,steel,.12,0,0,.013,.019).rotation.z=pi/2
obj(dial,new T.TorusGeometry(.107,.009,8,48),steel,0,0,.016)
const [face,faceMat]=texture(256,256)
face.translate(128,128)
face.fillStyle='#111117';face.fillRect(-128,-128,256,256)
face.fillStyle='#f0f2f4'
for(let i=0;i<12;i++){
 face.fillRect(i%3===0?-5:-3,-120,i%3===0?10:6,26)
 face.rotate(pi/6)
}
face.textAlign='center';face.font='bold 20px serif';face.fillText('SEIKO',0,-45)
face.fillRect(75,-13,30,26)
face.fillStyle='#101116';face.font='bold 22px sans-serif';face.fillText('6',90,8)
for(const [angle,length,width] of [[-1.02,73,10],[.9,102,7],[-1.82,110,2]]){
 face.save();face.rotate(angle);face.fillStyle='#f8f7ec';face.fillRect(-width/2,-length,width,length+14);face.restore()
}
obj(dial,new T.CircleGeometry(.099,48),printed(faceMat.map),0,0,.019)
let game=target(1,scene,-.41,1.32,-1.22);game.rotation.x=-.22
box(game,purple,0,0,0,.28,.39,.08);box(game,dark,0,.063,.047,.225,.18,.015)
for(let a of [0,pi/2])box(game,black,-.071,-.09,.053,.03,.096,.018).rotation.z=a
for(let x of [.044,.094])ball(game,red,x,x-.15,.053,.021,.021,.016)
// Turned slightly toward the opening view.
const pad=target(3,scene,.16,1.1425,-1.14);pad.rotation.y=-.3;pad.scale.setScalar(2/3)
buildController(pad,{obj,box,ball,cyl,group,texture})
// Latte on a walnut coaster at the near left corner.
{
 const latte=group(scene,-2.67,1.125,-.55)
 cyl(latte,brown,0,.012,0,.21,.024)
 cyl(latte,wood,0,.026,0,.202,.008)
 cyl(latte,cream,0,.135,0,.163,.21,.104)
 obj(latte,new T.TorusGeometry(.070,.019,8,24),cream,-.152,.144,0)
 obj(latte,new T.TorusGeometry(.154,.009,8,40),cream,0,.24,0).rotation.x=pi/2
 const [foam,coffee]=texture(512,512)
 const crema=foam.createRadialGradient(240,244,0,256,256,256)
 for(const [p,c] of [[0,'#bf6c34'],[.68,'#a75222'],[.92,'#eaa258'],[1,'#93421b']])crema.addColorStop(p,c)
 foam.fillStyle=crema;foam.fillRect(0,0,512,512)
 foam.translate(256,256);foam.rotate(-.82)
 foam.fillStyle='#fff4d5'
 // Each pair of leaves sweeps back toward the center of the pour.
 for(const side of [-1,1]){
  foam.save();foam.scale(side,1)
  for(const [y,w] of [[104,182],[55,166],[7,142],[-40,109]]){
   foam.beginPath();foam.moveTo(-2,y+56)
   foam.bezierCurveTo(w*.72,y+49,w*1.12,y-21,w*.94,y-77)
   foam.bezierCurveTo(w*.8,y-111,w*.71,y+3,0,y+9)
   foam.fill()
  }
  foam.restore()
 }
 foam.beginPath();foam.moveTo(0,-48)
 foam.bezierCurveTo(-170,-166,-42,-212,0,-153)
 foam.bezierCurveTo(42,-212,170,-166,0,-48);foam.fill()
 foam.beginPath();foam.moveTo(-13,-103);foam.quadraticCurveTo(-21,80,0,212)
 foam.quadraticCurveTo(19,75,13,-103);foam.fill()
 coffee.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
 obj(latte,new T.CircleGeometry(.147,48),printed(coffee.map),0,.241,0).rotation.x=-pi/2
}
// Seated figure facing the keyboard
const man=group(scene,-.61,0,.32)
const chair=target(9,scene,-.61,0,.32)
cyl(chair,black,0,.37,.2,.065,.64)
for(let i=0;i<5;i++){let x=.52*Math.sin(i*1.257),z=.2+.52*Math.cos(i*1.257);rod(chair,dark,[0,.24,.2],[x,.13,z],.05);ball(chair,black,x,.1,z,.087,.095,.086)}
box(chair,dark,0,.69,.19,.94,.17,.84);box(chair,black,0,1.34,.63,.87,1.34,.16).rotation.x=.16;box(chair,dark,0,2.01,.73,.58,.27,.22)
const hips=group(man,0,.87,.14)
// Keep the trouser front inside the shirt hem. Round only the seat and
// the two thigh attachments so the legs can pivot independently.
sculpt(hips,black,[
 [-.135,.235,-.088,.147],
 [-.09,.301,-.128,.202],
 [-.045,.332,-.148,.224],
 [.005,.34,-.156,.228],
 [.058,.327,-.153,.208]
],16)
for(const side of [-1,1]){
 ball(hips,black,side*.19,-.016,.03,.164,.132,.166)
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
sculpt(torso,shirt,[[-.078,.357,-.22,.22],[.11,.35,-.23,.22],[.23,.315,-.219,.206],[.54,.365,-.247,.21],[.71,.421,-.264,.20],[.81,.427,-.225,.187],[.872,.328,-.193,.165],[.92,.177,-.157,.129]],16)
sculpt(torso,skin,[[.86,.16,-.144,.121],[.99,.137,-.133,.127],[1.21,.148,-.172,.142]])
sculpt(torso,trim,[[.889,.196,-.17,.147],[.929,.174,-.158,.142],[.935,.151,-.139,.124]])
const head=group(torso,0,1.285,-.058)
const complexion=new T.MeshStandardMaterial({color:skin,roughness:.86})
sculpt(head,complexion,[
 [-.314,.06,-.28,-.155],[-.298,.109,-.308,-.082],[-.26,.157,-.311,.012],
 [-.214,.194,-.305,.035,0,.72],[-.158,.214,-.306,.122,0,.68],
 [-.106,.224,-.294,.189,0,.76],[-.048,.239,-.296,.236,0,.72],
 [.004,.237,-.277,.26,0,.68],[.055,.241,-.302,.275,0,.72],
 [.142,.245,-.296,.281],[.209,.24,-.274,.264],[.273,.216,-.21,.236],
 [.329,.142,-.139,.173],[.353,.034,-.019,.066]],32)
sculpt(head,complexion,[[-.107,.027,-.323,-.273],[-.089,.052,-.355,-.267],[-.069,.044,-.362,-.269],[-.047,.036,-.355,-.26],[.043,.022,-.309,-.255],[.067,.022,-.294,-.261]],12)
const lids=[],beard='#462925'
function stroke(p,c,coords,radii){
 const path=new T.CatmullRomCurve3(coords.map(a=>new T.Vector3(...a)))
 const geo=new T.TubeGeometry(path,12,1,6,false),pos=geo.attributes.position
 for(let i=0;i<=12;i++){
  const f=i/12*(radii.length-1),k=Math.floor(f),r=T.MathUtils.lerp(radii[k],radii[k+1]??radii[k],f-k)
  const center=path.getPointAt(i/12)
  for(let j=0;j<=6;j++){
   const m=i*7+j,v=new T.Vector3().fromBufferAttribute(pos,m).sub(center).multiplyScalar(r).add(center)
   pos.setXYZ(m,...v)
  }
 }
 return obj(p,geo,c,0,0,0)
}
for(let s of [-1,1]){
 let ear=group(head,s*.236,-.046,.003)
 ball(ear,skin,0,0,0,.043,.089,.055)
 ball(ear,'#ab5944',s*.032,.008,.002,.01,.057,.033)
 ball(ear,skin,s*.04,-.006,-.012,.009,.036,.017)
 ball(head,skin,s*.041,-.086,-.315,.029,.021,.029)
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
// Tapered sides, temple cutouts and side-swept crown
const fade='#402c31'
sculpt(head,fade,[[-.158,.134,.056,.143],[-.113,.186,.04,.21],[-.058,.207,.047,.25],[.03,.237,.016,.28],[.106,.252,-.135,.297],[.215,.228,-.221,.269]],24)
for(let s of [-1,1]){
 const temple=new T.BufferGeometry()
 temple.setAttribute('position',new T.Float32BufferAttribute([
  s*.248,.081,-.078,s*.223,.142,-.163,s*.165,.198,-.235,
  s*.245,.202,-.161,s*.188,.238,-.224,s*.262,.16,-.066],3))
 temple.setIndex([0,1,3,1,2,4,1,4,3,0,3,5]);temple.computeVertexNormals()
 obj(head,temple,new T.MeshStandardMaterial({color:'#33222a',side:T.DoubleSide}),0,0,0)
 ball(head,fade,s*.227,.105,-.029,.027,.094,.121)
 stroke(head,fade,[[s*.23,-.006,-.066],[s*.242,.072,-.082],[s*.211,.148,-.158],[s*.167,.196,-.225]],[.009,.02,.025,.021])
}
sculpt(head,'#33232a',[[.089,.244,-.122,.285],[.126,.25,-.161,.29],[.165,.253,-.222,.294],[.2,.252,-.285,.296],[.243,.247,-.275,.274]],28)
sculpt(head,'#271b25',[[.103,.25,-.142,.293],[.165,.259,-.205,.299],[.211,.257,-.282,.297],[.273,.243,-.286,.251],[.34,.204,-.236,.206,-.016],[.388,.104,-.16,.077,-.031],[.4,.043,-.11,.003,-.052]])
for(let i=0;i<25;i++){
 const u=i/24,x=-.221+.44*u,h=.414-.087*(2*u-1)**2,z=-.307+.151*(2*u-1)**2
 stroke(head,['#241a23','#34232b','#291b23','#3d282d'][i%4],[[x,.204+.022*Math.sin(u*4),z+.019],[x-.024,.281,z-.014],[x-.072,h-.026,z+.096],[x-.069,h+.018*Math.sin(i*7),z+.21],[x*.65-.035,h-.079,z+.28]],[.007,.029,.036,.026,.001])
}
for(let s of [-1,1])for(let i=0;i<10;i++){
 const z=-.124+i*.032,x=s*(.251-.05*(i/10)**2)
 stroke(head,i%2?'#35232a':'#261922',[[x,.119,z],[x,.196,z+.022],[x*.89,.266,z+.088],[x*.61,.279,z+.064]],[.002,.022,.029,.002])
}
// Aim the upper arm and forearm at a moving palm without stretching either bone.
function mouseArm(sleeve,side,mouse){
 const home=mouse.position.x,keyX=side*.236
 // The right mouse is taller and slopes down toward its buttons.
 const [rise,tip]=side>0?[.036,.2]:[.006,0]
 const V=T.Vector3,shoulder=sleeve.position,upper=.51,lower=.714
 stroke(sleeve,skin,[[0,-.24,0],[0,-.34,0],[0,-upper,0]],[.106,.095,.077])
 const fore=group(man),palm=group(man)
 palm.scale.x=side
 ball(fore,skin,0,0,0,.08,.08,.08)
 stroke(fore,skin,[[0,0,0],[0,0,-.145],[0,0,-.48],[0,0,-.68]],[.078,.091,.059,.048])
 ball(palm,skin,0,0,0,.093,.052,.109)
 const fingers=[]
 for(let i=0;i<4;i++){
  const digit=group(palm,i*.038-.055,.006,-.044)
  stroke(digit,skin,[[0,0,0],[0,-.013,-.051],[0,-.059,-.104+.017*Math.abs(i-1)]],[.021,.018,.014])
  ball(digit,skin,0,-.059,-.104+.017*Math.abs(i-1),.014,.014,.014)
  fingers.push(digit)
 }
 stroke(palm,skin,[[-.055,0,.026],[-.09,-.027,-.01],[-.099,-.049,-.046]],[.027,.024,.018])
 const down=new V(0,-1,0),forward=new V(0,0,-1),axis=new V(),bend=new V(),elbow=new V()
 return (t,m,pose)=>{
  const {rest}=m
  const {reach,dx,dz,click}=m.side===side?m:idleMouse
  mouse.position.set(home+dx,1.18,-.56+dz)
  const lift=.137*4*reach*(1-reach)
  palm.position.set(T.MathUtils.lerp(keyX,home-man.position.x,reach)+dx,1.307+rise*reach+lift+.008*Math.sin(16*t+side-1)*(1-rest),-.74-.11*reach+dz)
  const {free,sweep}=pose
  shoulder.set(side*.355,.79,0).applyQuaternion(torso.quaternion).add(torso.position);shoulder.z+=.003
  // Start with bent elbows in front, open wide, then reach overhead.
  const angle=-.58+1.93*sweep
  const span=.36+.81*sweep+.265*Math.sin(pi*sweep)
  palm.position.x=T.MathUtils.lerp(palm.position.x,shoulder.x+side*span*Math.cos(angle),free)
  palm.position.y=T.MathUtils.lerp(palm.position.y,shoulder.y+span*Math.sin(angle)-.12*(1-sweep),free)+.14*Math.sin(pi*free)
  palm.position.z=T.MathUtils.lerp(palm.position.z,shoulder.z-.65+.49*sweep,free)
  palm.rotation.set(free*(.12+1.43*sweep)-tip*reach*(1-free),side*((.19*(1-reach)-.04*reach)*(1-free)-.65*free*(1-sweep)),0)
  for(const digit of fingers)digit.rotation.x=.36*sweep
  fingers[0].rotation.x-=.101*click*(1-free)
  if(pose.g){
   const {ready,pickup,carry,stride,moving,back}=pose.g
   const swing=side*.32*Math.cos(pi*stride)*moving*(1-2*back)
   const hold=side>0?pickup:carry
   palm.position.lerp(gripPoint.set(side*.49,shoulder.y-1.12+.09*moving,-.77+swing),ready)
   const f=side>0?.79:.89
   gripPoint.set(-.036+.123*f,.185+1.59*f,.1+.47*f)
   man.worldToLocal(club.localToWorld(gripPoint))
   palm.position.lerp(gripPoint,hold)
   palm.rotation.x+=ready*(-1.39+hold*1.35)
   palm.rotation.z=side*hold*1.42
   for(const digit of fingers)digit.rotation.x=-1.2*hold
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
  const distance=axis.length(),along=(upper*upper-lower*lower+distance*distance)/(2*distance)
  axis.normalize()
  bend.set(side*(.26+reach*.24+.37*free+.5*raised),-1+sweep,.2+.8*free-.35*raised).projectOnPlane(axis).normalize()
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
const idleMouse={reach:0,dx:0,dz:0,click:0},arms=[],legs=[]
for(let j of [-1,1]){
 const thigh=rod(man,black,[0,0,0],[0,1,0],.166)
 const shin=rod(man,dark,[0,0,0],[0,1,0],.128)
 const knee=ball(man,black,0,0,0,.16,.16,.16)
 const shoe=group(scene,j*.28+man.position.x,0,0)
 shoe.name="sneaker"
 ball(shoe,cream,0,.128,-.135,.156,.098,.27);ball(shoe,purple,0,.2,-.115,.148,.114,.229)
 const hip=new T.Vector3(),ankle=new T.Vector3(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
 function fit(mesh,a,b){
  mesh.position.lerpVectors(a,b,.5)
  mesh.scale.y=dir.subVectors(b,a).length()
  mesh.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 legs.push((roll,g)=>{
  hip.set(j*.19,hips.position.y,hips.position.z+.03)
  // Feet use floor coordinates. Offset the steps slightly, with a planted
  // foot between strides. Only convert to chair space for the leg solver.
  const step=(start,duration=.15)=>T.MathUtils.smoothstep(roll,start,start+duration)
  const start=j<0?.08:.23
  const stride=step(start)+step(start+.31)+step(j<0?.74:.88,.12)
  shoe.position.set(j*.28-.61,0,-.29+.34*stride)
  shoe.rotation.y=0
  shoe.position.y=.07*Math.abs(Math.sin(pi*stride))
  if(g&&g.turn)walkFoot(shoe,j,g)
  ankle.copy(shoe.position)
  ankle.y+=.211
  man.worldToLocal(ankle)
  // Bend forward in the current walking direction, also on diagonal steps.
  const d=dir.subVectors(ankle,hip).length()
  const along=(d*d+.672**2-.619**2)/(2*d),bend=Math.sqrt(Math.max(0,.672**2-along**2))
  dir.normalize()
  knee.position.set(0,0,-1).projectOnPlane(dir).normalize().multiplyScalar(bend).addScaledVector(dir,along).add(hip)
  fit(thigh,hip,knee.position);fit(shin,knee.position,ankle)
 })
 let sleeve=group(man,j*.355,1.69,.052);sleeve.rotation.z=j*.265;sleeve.rotation.x=.15
 sculpt(sleeve,shirt,[[-.286,.131,-.15,.14],[-.06,.158,-.182,.149],[.03,.147,-.158,.135],[.089,.092,-.099,.096],[.102,.03,-.056,.05]],12)
 cyl(sleeve,trim,0,-.278,0,.139,.018,.138)
 arms.push(mouseArm(sleeve,j,j<0?leftMouse:rightMouse))

}
let pet=target(5,scene,1.5,.16,1.36)
const walkTortoise=buildTortoise(pet,{obj,ball,rod,group,texture})
// Framed sunset print, inset into a walnut and brass surround
const photo=group(side,-1.52,2.93,.12)
box(photo,brown,0,0,0,1.32,1.06,.115)
box(photo,gold,0,0,.059,1.24,.98,.025)
box(photo,cream,0,0,.076,1.19,.93,.012)
const print=loader.load('/office/family-portrait.webp')
print.colorSpace=T.SRGBColorSpace;print.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
obj(photo,new T.PlaneGeometry(1.075,.81),printed(print),0,0,.087)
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
}

// One complete break. The work clock stops while the hands are away.
// The outbound and return trips share the same footfalls in reverse order.
const startPoint=new T.Vector3(-.61,0,.73),stance=new T.Vector3(1.62,0,1.66)
const heading=-pi/2-Math.atan2(.93,2.23)
const address=new T.Vector3(2.54,.061,1.83),travel=new T.Vector3(),gripPoint=new T.Vector3(),restClub=club.position.clone()
const clubRest=club.quaternion.clone(),clubAim=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-pi/2)
const stepCurve=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
function golfPose(u){
 const v=Math.min(u,18.4-u),step=(a,b)=>stepCurve(v,a,b)
 const ready=step(2.14,2.78),pickup=step(5.83,6.58),carry=step(6.58,7.66)
 const stride=7*T.MathUtils.clamp((v-3.4)/2.38,0,1)
 const back=stepCurve(u,11.95,12.8),turn=step(2.77,3.4)
 const moving=step(3.4,3.74)-step(5.44,5.78)
 const yaw=heading*turn+(-pi/2-heading)*step(5.78,6.15)+pi*back*turn
 const walk=Math.sin(pi*stride),bend=step(5.79,6.56)
 const p=T.MathUtils.clamp((stride-.5)/6,0,1)
 travel.lerpVectors(startPoint,stance,p)
 man.rotation.y=yaw
 man.position.set(travel.x+.61*Math.sin(yaw),0,travel.z+.61*Math.cos(yaw))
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
 return {ready,pickup,carry,stride,walk,bend,moving,turn,yaw,back}
}
function walkFoot(shoe,j,g){
 const {stride,yaw}=g
 const k=Math.floor(stride),f=stride-k
 const stepping=(k%2===0)===(j<0)
 const foot=T.MathUtils.clamp((k-1+(stepping?stepCurve(f,0,1)*2:1))/6,0,1)
 const progress=stepping&&k===0?stepCurve(f,0,1)/6:
  stepping&&k===6?(5+stepCurve(f,0,1))/6:foot
 const spread=.28-.105*g.moving
 const height=stepping?.115*Math.sin(pi*f):0
 shoe.rotation.y=yaw
 shoe.position.lerpVectors(startPoint,stance,progress)
 shoe.position.x+=Math.cos(yaw)*j*spread
 shoe.position.z-=Math.sin(yaw)*j*spread
 shoe.position.y=height+.06*Math.abs(Math.sin(2*yaw))* (1-g.moving)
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
function stretch(u,g){
 const phase=(a,b,c,d)=>T.MathUtils.smoothstep(u,a,b)-T.MathUtils.smoothstep(u,c,d)
 const free=phase(0,.62,7.55,8.17),roll=phase(.32,1.56,6.61,7.85)
 const rise=phase(1.68,2.73,5.44,6.49),shift=phase(1.42,2.52,5.65,6.75)
 const sweep=g?0:phase(2.45,3.96,4.58,5.96)
 const lean=4*shift*(1-shift)
 chair.position.z=.32+1.02*roll
 if(!g||!g.turn){man.position.set(-.61,0,chair.position.z);man.rotation.y=0}
 hips.position.set(0,.87+.622*rise,.14-.77*shift)
 if(g)hips.position.y-=.085*g.bend+g.moving*(.059+.038*g.walk*g.walk)+.022*Math.abs(Math.sin(g.yaw*2))
 torso.position.set(0,hips.position.y+.03,hips.position.z+.05)
 torso.rotation.x=-.18+.16*rise-.36*lean+.08*sweep
 if(g)torso.rotation.x-=.49*g.bend+.09*g.moving
 man.updateMatrix()
 for(const move of legs)move(roll,g)
 return {free,rise,sweep,g}
}
let zoomTarget=null
let yaw=-.96,pitch=.29,zoom=1,start,drag,ray=new T.Raycaster(),w=0,h=0
let host=null,isExpanded=false,inset={top:0,right:0,bottom:0,left:0}
const clampYaw=v=>T.MathUtils.clamp(v,-1.42,.02),clampPitch=v=>T.MathUtils.clamp(v,.13,1.13),clampZoom=v=>T.MathUtils.clamp(v,.75,2.5)
function hit(e){let r=canvas.getBoundingClientRect();ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam);let o=ray.intersectObjects(targets,true)[0]?.object;while(o&&o.userData.id===undefined)o=o.parent;return o?.userData.id}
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
// The view that a visitor left, easing back to the opening view in the hero.
let settling=null
function settle(delta){
 if(!settling)return
 const {view,isTurned}=settling,left=Math.max(0,settling.left-delta/.7),k=left**3,angle=[yaw,pitch]
 resetView()
 // A visitor who turns the room meanwhile keeps that angle.
 if(isTurned)[yaw,pitch]=angle
 else{yaw+=(view.yaw-yaw)*k;pitch+=(view.pitch-pitch)*k}
 zoom+=(view.zoom-zoom)*k;panX=view.panX*k;panY=view.panY*k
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
function activate(i){
 if(i===9||i===10){
  startBreak(i)
 }
 else if(i===6)affection=clock
 else if(i===12)lighting.toggleLamp()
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
 isTouch=e.pointerType!=='mouse'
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
  let index=hit(e);canvas.style.cursor=index==null?'grab':'pointer';canvas.title=['Portfolio','ROMnomicon','Aligner Tray Tracker','MinPoke','GitHub','Red-footed tortoise','Pet the Chi-Poo',null,'Cooper','Take a stretch break','Practice a putt','My musical background','Turn the lamp on or off'][index]||''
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
 if(e.pointerType!=='touch'){activate(hit(e));return}
 const x=e.clientX,y=e.clientY
 if(pendingTap&&Math.hypot(x-pendingTap.x,y-pendingTap.y)<32){
  cancelTap();resetView();return
 }
 cancelTap()
 const index=hitNear(e)
 // Preserve the direct touch gesture for mobile audio autoplay.
 if(index===11){activate(index);return}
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
 if(index!==undefined)activate(index)
}
function zoomWheel(e){
 e.preventDefault()
 if(zoom<=1 && e.deltaY<0)zoomTarget=hit(e)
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
  if(!o.isMesh)return
  resources.add(o.geometry)
  for(const m of [o.material].flat()){resources.add(m);if(m.map)resources.add(m.map);if(m.envMap)resources.add(m.envMap)}
 })
 for(const resource of resources)resource.dispose()
 renderer.dispose();renderer.forceContextLoss();canvas.remove()
}
let old=-1
function render(t,agentTime,delta,motionOn,music){
 if(!host?.clientHeight)return
 settle(delta)
 if(w!==host.clientWidth||h!==host.clientHeight)measure()
 const offsetX=(inset.left-inset.right)/2,offsetY=(inset.top-inset.bottom)/2
 const unit=Math.max((7.05+Math.max(0,pitch-.37)*2.8)/Math.max(1,h-inset.top-inset.bottom),8.25/Math.max(1,w-inset.left-inset.right))/zoom
 const limitX=Math.min(w*.38,3.6/unit),limitY=Math.min(h*.38,3/unit)
 panX=T.MathUtils.clamp(panX,-limitX,limitX)
 panY=T.MathUtils.clamp(panY,-limitY,limitY)
 Object.assign(cam,{left:(-w/2-panX-offsetX)*unit,right:(w/2-panX-offsetX)*unit,top:(h/2+panY+offsetY)*unit,bottom:(-h/2+panY+offsetY)*unit});cam.updateProjectionMatrix()
 cam.position.set(12*Math.sin(yaw)*Math.cos(pitch),1.78+12*Math.sin(pitch),12*Math.cos(yaw)*Math.cos(pitch));const focus=T.MathUtils.smoothstep(zoom,1,2.5)
 const center=new T.Vector3()
 if(zoomTarget===6)center.set(-2.07,.55-1.78,1.26)
 if(zoomTarget===0)center.set(-.67,2.01-1.78,-1.76)
 center.multiplyScalar(focus)
 cam.position.add(center);cam.lookAt(center.x,1.78+center.y,center.z)
 advanceBreak(delta,motionOn)
 advanceHeadset(delta,motionOn)
 const active=breakTime!==null
 if(active||isWearing()){
  workOffset+=Math.max(0,t-old)
 }
 const u=breakTime??0
 const golf=putting?golfPose(u):null
 // Reuse the chair animation on both ends, holding its standing pose during play.
 const chairTime=u<9.2?Math.min(u,2.76):Math.max(5.41,u-10.23)
 const pose=stretch(putting?chairTime:u,golf)
 if(active&&breakTime>=(putting?18.4:8.17))finishBreak()
 const work=t-workOffset,beat=mouseBeat(work)
 if(t!==old){pond(t);write(beat.typing,beat,agentTime);old=t}
 const wear=pose.wear=wearPose()
 torso.rotation.x-=.22*wear.lean;torso.rotation.z=-.3*wear.lean
 head.rotation.x=.164+.16*pose.sweep+.025*Math.sin(t*1.6);head.rotation.y=.52-.34*pose.rise+.065*Math.sin(t*.91)-.22*beat.side*beat.reach-1.4*beat.dx
 if(golf){
  head.rotation.y*=1-golf.ready
  head.rotation.x-=.19*golf.ready+.28*golf.bend
  head.rotation.y+=.53*(stepCurve(u,8.86,9.75)-stepCurve(u,10.8,11.5))
 }
 head.rotation.y=head.rotation.y*(1-wear.level)-.85*wear.look;head.rotation.x-=.3*wear.look
 placeHeadset(wear)
 for(const move of arms)move(work,beat,pose)
 lids.forEach(l=>l.scale.y=1-.96*Math.max(0,Math.cos(t*1.45+1))**260)
 // The lap starts with the tortoise's head toward the opening view.
 const lap=t*.24-2.72
 pet.position.x=1.16+.37*Math.cos(lap);pet.position.z=1.33-.45*Math.sin(lap);pet.rotation.y=Math.atan2(-.45*Math.cos(lap),.37*Math.sin(lap));walkTortoise(t)
 if(golf){
  const aside=stepCurve(Math.min(u,18.4-u),0,3.3)
  pet.position.x+=(.42-pet.position.x)*aside
  pet.position.z+=(1.92-pet.position.z)*aside
 }
 rotors.forEach((rotor,i)=>rotor.rotation.z=i*.39-t*(4.6+i*.23))
 animateDog(t)
 updateSpeakers(music,!isMuted,delta,motionOn)
 renderer.render(scene,cam)
}
const lighting=buildLighting(scene,renderer,{texture,bulb})
return {
 canvas,attach,render,activate,resetView,setMuted,dispose,
 compile:()=>renderer.compileAsync(scene,cam),
 orbit(x,y){turnTo(yaw+x,pitch+y)},
 zoomBy,
 // Something a visitor started is still moving, even if the room is paused.
 isBusy:()=>contacts.size>0||settling!==null||queuedBreak!==null||(breakTime!==null&&!automatic)
}
}
