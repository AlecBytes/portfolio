import * as T from 'three-office'
// Every light in the room, and how surfaces respond to it. The general light stays low so that the
// lamp, monitor, sign, computer and moon do the work. Intensities for one time of day live together.
const night={
 exposure:1.75,
 sky:.6,front:1.05,
 lamp:30,wallWash:2.6,
 screen:12,sign:2.6,computer:.8,
 shelf:1.3,picture:1.4,
 moon:220,
}
// Call this after everything else is in the scene. bulb is the glowing disk under the lamp's shade.
export function buildLighting(scene,renderer,{texture,bulb}){
const place=(light,x,y,z)=>{scene.add(light);light.position.set(x,y,z);return light}
const point=(color,intensity,reach,x,y,z)=>place(new T.PointLight(color,intensity,reach),x,y,z)
function spot(color,intensity,reach,angle,softness,from,to){
 const light=place(new T.SpotLight(color,intensity,reach,angle,softness),...from)
 light.target.position.set(...to);scene.add(light.target)
 return light
}
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=night.exposure

scene.add(new T.HemisphereLight(0xcdbcff,0x8a6a9c,night.sky))
// A low violet light from the open side, so dark furniture keeps its edges.
place(new T.DirectionalLight(0xdcb0ff,night.front),-7,2,3.5)

// Only the desk lamp casts shadows. A second shadow slows every pixel on weak graphics hardware.
const lamp=spot(0xffbc80,night.lamp,5,.86,.75,[.42,3.3,-1.56],[.05,1.1,-.95])
lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.normalBias=.02;lamp.shadow.camera.near=.12
const lampBounce=point(0xffa055,night.wallWash,4,-.3,2.75,-1.2)
let isLampOn=false
// Only the brightness changes. Adding or removing a light would make every material compile again.
function showLamp(){
 lamp.intensity=isLampOn?night.lamp:0;lampBounce.intensity=isLampOn?night.wallWash:0
 lamp.shadow.autoUpdate=isLampOn
 bulb.material.color.set(isLampOn?'#ffe599':'#4b3d3a')
}
showLamp()
spot(0x9fb4ff,night.screen,4,1.15,1,[-.67,2,-1.55],[-.62,1.55,.6])
point(0xd654ff,night.sign,2.1,-.8,3,-1.8)
point(0x9b5cff,night.computer,1.7,-1.45,.5,.05)
point(0xffd4ad,night.shelf,2.4,-2.45,3,-1.05)
point(0xffbd84,night.picture,2.4,1.9,3.45,-1.35)

// Moonlight is a narrow beam through the window, so it cannot spill over the open top of the wall.
// Instead of casting shadows, it projects a picture of the four panes, seen from the moon.
const moon=spot(0x8fb0ff,night.moon,0,.27,.35,[6.6,5.9,.75],[1.75,0,.5])
{
 const size=256,[panes,{map}]=texture(size,size),view=new T.PerspectiveCamera(T.MathUtils.radToDeg(2*moon.angle),1)
 view.position.copy(moon.position);view.lookAt(moon.target.position);view.updateMatrixWorld()
 panes.fillRect(0,0,size,size);panes.fillStyle='#fff'
 for(const [front,back] of [[-.7,.52],[.64,1.86]])for(const [low,high] of [[1.14,2.39],[2.51,3.28]]){
  panes.beginPath()
  for(const [z,y] of [[front,low],[back,low],[back,high],[front,high]]){
   const corner=new T.Vector3(2.95,y,z).project(view)
   panes.lineTo((corner.x+1)/2*size,(1-corner.y)/2*size)
  }
  panes.fill()
 }
 moon.map=map
}

// Glossy things reflect a rough drawing of the room: the lamp, the monitor and the window.
const [paint,{map:reflection}]=texture(256,128)
const shade=paint.createLinearGradient(0,0,0,128)
shade.addColorStop(0,'#2c2138');shade.addColorStop(.6,'#3a2440');shade.addColorStop(1,'#4a2a2c')
paint.fillStyle=shade;paint.fillRect(0,0,256,128)
for(const [color,x,y,w,h] of [['#ffd9a0',66,14,22,18],['#8ea2e8',42,46,44,22],['#7fa0ff',112,38,15,26],['#7fa0ff',130,38,15,26],['#7d5aa8',196,40,48,30]]){paint.fillStyle=color;paint.fillRect(x,y,w,h)}
reflection.mapping=T.EquirectangularReflectionMapping;reflection.needsUpdate=true
scene.traverse(({material})=>{
 // Screens, signs and lit rings keep the exact colors they were drawn in.
 if(material?.isMeshBasicMaterial)material.toneMapped=false
 if(material?.isMeshStandardMaterial&&material.roughness<=.35){material.envMap=reflection;material.envMapIntensity=1.6}
})

return {toggleLamp(){isLampOn=!isLampOn;showLamp()}}
}
