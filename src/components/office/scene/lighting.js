import * as T from 'three-office'
import {buildSunbeams} from './sunbeams.js'
import {panes} from './window.js'
// Every light in the room, and how surfaces respond to it. daylight.js says what the sky, sun and
// moon are like at each hour. The lights below belong to the room. At night the general light stays
// low, so that the lamp, monitor, sign, computer and moon do the work.
const levels={lamp:30,wallWash:2.6,screen:12,sign:2.6,computer:.8,shelf:1,picture:1.4,moon:220}
const windowMiddle=new T.Vector3(3,2.2,.58)
// Call this after everything else is in the scene, and adopt for anything added later. bulb is the
// glowing disk under the lamp's shade.
export function buildLighting(scene,renderer,{texture,bulb}){
const place=(light,x,y,z)=>{scene.add(light);light.position.set(x,y,z);return light}
const point=(color,intensity,reach,x,y,z)=>place(new T.PointLight(color,intensity,reach),x,y,z)
const spot=()=>{const light=new T.SpotLight();scene.add(light,light.target);return light}
renderer.toneMapping=T.ACESFilmicToneMapping

const sky=new T.HemisphereLight();scene.add(sky)
// A low light from the open side, so dark furniture keeps its edges.
const front=place(new T.DirectionalLight(),-7,2,3.5)

// Shadows slow every pixel on weak graphics hardware, so only one light may cast them. By day that
// is the sun, and at night the lamp. The other spot light is then the lamp by day and the moon at
// night. They trade places at sunrise and sunset, when the sun and moon are out.
const [blank,{map:open}]=texture(4,4);blank.fillStyle='#fff';blank.fillRect(0,0,4,4)
const [paint,{map:windowMap}]=texture(256,256)
const caster=spot(),helper=spot()
caster.castShadow=true;caster.shadow.mapSize.set(1024,1024);caster.shadow.normalBias=.02
function shape(light,{color,from,to,angle,softness,reach=0,decay=2,map,near=.12,far=40}){
 light.color.set(color);light.position.copy(from);light.target.position.copy(to)
 light.angle=angle;light.penumbra=softness;light.distance=reach;light.decay=decay;light.map=map
 Object.assign(light.shadow.camera,{near,far:reach||far});light.shadow.camera.updateProjectionMatrix()
}
const lampShape={color:0xffbc80,from:new T.Vector3(.42,3.3,-1.56),to:new T.Vector3(.05,1.1,-.95),angle:.86,softness:.75,reach:5,map:open}
// Its light enters low through the window and moves across the floor as it crosses the sky.
const moonSpot=new T.Vector3(3,1.52,.56)
const moonShape={color:0x8fb0ff,from:new T.Vector3(),to:moonSpot,angle:.27,softness:.35,map:windowMap}
const sunShape={color:0xffffff,from:new T.Vector3(),to:new T.Vector3(),angle:.15,softness:.1,decay:0,map:windowMap,near:7,far:22}
const lampBounce=point(0xffa055,0,4,-.3,2.75,-1.2)
let isLampOn=false,isDay=null,lampLight=caster

const screen=spot()
shape(screen,{color:0x9fb4ff,from:new T.Vector3(-.67,2,-1.55),to:new T.Vector3(-.62,1.55,.6),angle:1.15,softness:1,reach:4,map:null})
const small=[
 [point(0xd654ff,0,2.1,-.8,3,-1.8),levels.sign],
 [point(0x9b5cff,0,1.7,-2.3,.5,.1),levels.computer],
 [point(0xffb878,0,1.9,-2.5,3.16,-1.2),levels.shelf],
 [point(0xffbd84,0,2.4,1.9,3.45,-1.35),levels.picture],
 [screen,levels.screen],
]

// Sunlight and moonlight enter as a narrow beam through the window, so they cannot spill over the
// open top of the wall. The beam carries a picture of the four panes, seen from the sun or moon.
const eye=new T.PerspectiveCamera(),corner=new T.Vector3()
const [leafPaint,{map:leafMap}]=texture(64,64),leaf=leafPaint.canvas
{
 const fade=leafPaint.createRadialGradient(32,32,4,32,32,32)
 fade.addColorStop(0,'rgba(0,0,0,.85)');fade.addColorStop(.55,'rgba(0,0,0,.5)');fade.addColorStop(1,'rgba(0,0,0,0)')
 leafPaint.fillStyle=fade;leafPaint.fillRect(0,0,64,64);leafMap.dispose()
}
function paintPanes(shape,leaves,t){
 const size=256
 eye.fov=T.MathUtils.radToDeg(2*shape.angle);eye.updateProjectionMatrix()
 eye.position.copy(shape.from);eye.lookAt(shape.to);eye.updateMatrixWorld()
 const project=(y,z)=>{corner.set(2.95,y,z).project(eye);return [(corner.x+1)/2*size,(1-corner.y)/2*size]}
 paint.fillStyle='#000';paint.fillRect(0,0,size,size);paint.fillStyle='#fff'
 for(const [front,back,low,high] of panes){
  paint.beginPath()
  for(const [z,y] of [[front,low],[back,low],[back,high],[front,high]])paint.lineTo(...project(y,z))
  paint.fill()
 }
 // The oak outside breaks up the sun, more toward the top of the window, and sways a little.
 if(leaves)for(let i=0;i<64;i++){
  const u=(i*.618)%1,v=1-((i*.367)%1)**1.7,sway=.035*Math.sin(t*.8+u*5)+.012*Math.sin(t*2.1+i)
  const [x,y]=project(1.2+2.1*v,-.75+2.65*u+sway),[x2]=project(1.2+2.1*v,-.65+2.65*u+sway),r=Math.abs(x2-x)*(.9+(i*.53)%1*1.5)
  paint.globalAlpha=leaves*(.35+.5*v);paint.drawImage(leaf,x-r,y-r*.8,2*r,1.6*r)
 }
 paint.globalAlpha=1
 windowMap.needsUpdate=true
}

// Glossy things reflect a rough drawing of the room: the lamp, the monitor and the window.
const [ink,{map:reflection}]=texture(256,128)
const shade=ink.createLinearGradient(0,0,0,128)
shade.addColorStop(0,'#2c2138');shade.addColorStop(.6,'#3a2440');shade.addColorStop(1,'#4a2a2c')
ink.fillStyle=shade;ink.fillRect(0,0,256,128)
for(const [color,x,y,w,h] of [['#ffd9a0',66,14,22,18],['#8ea2e8',42,46,44,22],['#7fa0ff',112,38,15,26],['#7fa0ff',130,38,15,26],['#7d5aa8',196,40,48,30]]){ink.fillStyle=color;ink.fillRect(x,y,w,h)}
reflection.mapping=T.EquirectangularReflectionMapping;reflection.needsUpdate=true
const glossy=new Set(),boosted=new Map()
const respond=({material})=>{
 // Screens, signs and lit rings keep the exact colors they were drawn in.
 if(material?.isMeshBasicMaterial)material.toneMapped=false
 if(!material?.isMeshStandardMaterial)return
 if(material.roughness<=.35){material.envMap=reflection;glossy.add(material)}
 // Photos, the rug and the desk are brightened to show up at night. Daylight does that by itself.
 const {r,g,b}=material.color,most=Math.max(r,g,b)
 if(most>1.05)boosted.set(material,{night:material.color.clone(),day:material.color.clone().multiplyScalar(1.05/most)})
}
scene.traverse(respond)
// Built last, so the loop above leaves its materials alone.
const updateBeams=buildSunbeams(scene,panes,{texture})

function showLamp(look){
 lampLight.intensity=isLampOn?levels.lamp:0;lampBounce.intensity=isLampOn?levels.wallWash:0
 caster.shadow.autoUpdate=look.isDay||isLampOn
 bulb.material.color.set(isLampOn?'#ffe599':'#4b3d3a')
}
let last=null,lastTime=0,lastPixels=0,look=null
const codeGlow=screen.color.clone(),gameGlow=new T.Color()
return {
 // The monitor lights him in the colors of a game, from 0 to 1.
 tintScreen(k,color){screen.color.lerpColors(codeGlow,gameGlow.set(color),k)},
 // Gives something built later the same reflections and exact colors as the rest of the room.
 adopt(root){
  root.traverse(respond)
  if(look)for(const material of glossy)material.envMapIntensity=look.shine
 },
 toggleLamp(){isLampOn=!isLampOn;if(look)showLamp(look)},
 update(next,t,pixels=0){
  look=next
  const isMoved=last===null||Math.abs(look.hour-last)>.002
  if(!isMoved&&(!look.isDay||(t===lastTime&&pixels===lastPixels)))return
  if(isMoved){
   last=look.hour
   renderer.toneMappingExposure=look.exposure
   sky.color.copy(look.sky);sky.groundColor.copy(look.ground);sky.intensity=look.skyLevel
   front.color.copy(look.front);front.intensity=look.frontLevel
   for(const [light,level] of small)light.intensity=level*look.glow
   for(const material of glossy)material.envMapIntensity=look.shine
   for(const [material,{night,day}] of boosted)material.color.lerpColors(day,night,T.MathUtils.smoothstep(look.exposure,1,1.75))
   if(isDay!==look.isDay){
    isDay=look.isDay
    lampLight=isDay?helper:caster
    shape(lampLight,lampShape)
   }
   if(isDay){
    sunShape.color=look.sun
    sunShape.from.copy(windowMiddle).addScaledVector(look.toSun,13);sunShape.to.copy(windowMiddle)
    shape(caster,sunShape);caster.intensity=look.sunLevel
   }else{
    moonShape.from.copy(moonSpot).addScaledVector(look.toMoon,5.7)
    shape(helper,moonShape);paintPanes(moonShape,.45,0)
    helper.intensity=levels.moon*look.moon
   }
   // The lamp's shadow fades before it hands the shadow map to the sun.
   caster.shadow.intensity=isDay?1:T.MathUtils.smoothstep(look.dark,.02,.5)
   showLamp(look)
  }
  if(isDay)paintPanes(sunShape,.8,t)
  lastTime=t;lastPixels=pixels
  updateBeams(look.toSun,look.sun,look.beam,t,pixels)
 },
}
}
