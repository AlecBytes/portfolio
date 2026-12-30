import * as T from 'three-office'
import {pictures,sharpen} from '../pictures.js'
import {moonPhase} from '../moon.js'
import {paintMoon} from './moonFace.js'
import {FIREWORKS,SLEIGH_SIZE} from './holidays/sky.js'
import {weather} from './weather.js'
// The lake outside the window. Night is a painting. For the rest of the day, a second copy of its
// land and trees stands in front of a live sky, which the water reflects. The sun and the moon are
// live, behind the leaves and above the water, and the moon has tonight's real phase.
export function buildView(side,loader,anisotropy,{obj,texture}){
const picture=(from,url,onLoad,onError)=>{const map=from.load(url,onLoad,undefined,onError);map.colorSpace=T.SRGBColorSpace;map.anisotropy=anisotropy;return map}
const uniforms={
 painting:{value:null},land:{value:null},live:{value:0},night:{value:1},time:{value:0},
 zenith:{value:new T.Color()},horizon:{value:new T.Color()},tint:{value:new T.Color()},
 sunColor:{value:new T.Color()},sun:{value:new T.Vector2()},paintingTint:{value:new T.Color(0xd8dbff)},
 sunSize:{value:0},sunLow:{value:0},sunPath:{value:0},facing:{value:new T.Matrix2()},
 moonFace:{value:null},moon:{value:new T.Vector2()},moonColor:{value:new T.Color()},moonShine:{value:0},moonSize:{value:1},moonTilt:{value:0},moonLight:{value:new T.Vector3()},
 sleighPicture:{value:null},sleigh:{value:new T.Vector4()},
 fireworksPicture:{value:null},fireworks:{value:0},burst:{value:new T.Color(0)},
}
const [moonPaint,{map:moonFace}]=texture(256,256)
paintMoon(moonPaint,256);moonFace.generateMipmaps=false;moonFace.minFilter=T.LinearFilter;uniforms.moonFace.value=moonFace
const {age,lit}=moonPhase(),phase=2*Math.PI*age
uniforms.moonLight.value.set(Math.sin(phase),0,-Math.cos(phase))
// What the holiday puts in the sky, or null.
let sky=null
const shine=T.MathUtils.lerp(.6,1,lit)
uniforms.painting.value=picture(loader,pictures.pond.small)
let isDisposed=false
let isLoaded=false,isDrawn=false,isSharp=false,shown=0
const material=new T.ShaderMaterial({
 uniforms,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
varying vec2 vUv;
uniform sampler2D painting,land,moonFace,sleighPicture,fireworksPicture;
uniform float live,night,time,sunSize,sunLow,sunPath,moonShine,moonSize,moonTilt,fireworks;
uniform vec3 zenith,horizon,tint,sunColor,paintingTint,moonColor,moonLight,burst;
uniform vec2 sun,moon;
// Its place, tilt and how visible it is.
uniform vec4 sleigh;
// Turns a distance on the window into one on screen, so the sun and moon are round from any angle.
uniform mat2 facing;
const float SHORE=.289;
const vec2 SLEIGH_SIZE=vec2(${SLEIGH_SIZE}),FIREWORKS=vec2(${FIREWORKS});
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4358.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// Light broken up by ripples below the sun or moon. x is where it stands.
float glitter(float x){
 float near=(SHORE-vUv.y)/.129,row=vUv.y*118.,line=floor(row),f=fract(row),r=hash(vec2(line,3.));
 float width=(.007+.017*near)*(.35+r)*(.75+.25*sin(time*(1.1+r*1.6)+line*2.4));
 float away=vUv.x-x,dash=(away-.005*sin(time*.9+line*1.7))/width,glow=away/(.02+.035*near);
 return exp(-dash*dash)*smoothstep(0.,.3,f)*smoothstep(1.,.7,f)+.22*exp(-glow*glow);
}
vec3 skyAt(vec2 p){
 vec3 color=mix(horizon,zenith,pow(clamp((p.y-.34)/.6,0.,1.),.75));
 vec2 q=vec2(p.x*3.2-time*.012,p.y*8.);
 float cloud=.5*noise(q)+.27*noise(q*2.1+3.)+.15*noise(q*4.3+7.)+.08*noise(q*8.7);
 float d=length(facing*(p-sun));
 color=mix(color,mix(vec3(1.),sunColor,.45)*(.55+.45*dot(horizon,vec3(.33))),smoothstep(.5,.78,cloud)*.75);
 color+=sunColor*(.3*exp(-d*6.)+mix(.45,.2,sunLow)*exp(-d*20.));
 // Low in the sky the sun turns gold above and red below.
 vec3 low=mix(vec3(1.,.2,.04),vec3(1.,.66,.16),smoothstep(-.8,.9,(p.y-sun.y)/sunSize));
 return mix(color,mix(vec3(1.,.97,.88),low,sunLow),smoothstep(sunSize,sunSize*.86,d));
}
void main(){
 vec3 painted=texture2D(painting,vUv).rgb,color=painted*paintingTint;
 // The open sky and water are the blue parts of the painting.
 painted=pow(painted,vec3(.4545));
 float blue=painted.b-painted.g,above=step(SHORE,vUv.y);
 float open=above*smoothstep(.24,.4,blue)*smoothstep(.5,.68,painted.b);
 float water=(1.-above)*smoothstep(0.,.12,blue)*smoothstep(.16,.168,vUv.y)*step(.08,vUv.x);
 float day=live*(1.-night);
 if(day>0.){
  vec4 ground=texture2D(land,vUv);
  vec2 p=vUv;
  float below=SHORE-vUv.y;
  if(below>0.){p.y=SHORE+.05+below*2.4;p.x+=.006*sin(vUv.y*620.+time*1.6)*(.4+below*4.);}
  vec3 sky=skyAt(p);
  if(below>0.)sky=sky*.84;
  // Leaves near the sun let some of it through.
  float near=exp(-4.5*length(facing*(vUv-sun)));
  vec3 lit=ground.rgb*(tint+sunColor*near*.6);
  color=mix(color,mix(sky,lit,ground.a),day);
  open=mix(open,above*(1.-ground.a),day);
  if(sunPath>0.)color+=sunColor*day*sunPath*water*glitter(sun.x);
 }
 if(moonShine>0.){
  vec2 away=facing*(vUv-moon);
  float d=length(away);
  color+=moonColor*moonShine*open*(.16*exp(-d*9.)+.3*exp(-d*30.));
  // A faint ring, which is said to mean rain.
  color+=moonColor*moonShine*open*night*.035*exp(-pow((d-.125)/.012,2.));
  // Leaves in front of the moon catch its light.
  color+=color*moonColor*moonShine*above*(1.-open)*1.6*exp(-d*13.);
  color+=moonColor*moonShine*water*.85*glitter(moon.x);
  float c=cos(moonTilt),s=sin(moonTilt);
  vec2 q=mat2(c,-s,s,c)*away/moonSize;
  vec3 face=texture2D(moonFace,q*.5+.5).rgb*moonColor;
  float r=length(q),lit=smoothstep(-.05,.3,dot(vec3(q,sqrt(max(0.,1.-r*r))),moonLight));
  // Earthlight keeps the dark side just visible.
  color=mix(color,face,open*smoothstep(1.,.92,r)*(.07+.93*lit));
 }
 // Santa's sleigh, in front of the moon and behind the leaves.
 if(sleigh.w>0.){
  float c=cos(sleigh.z),s=sin(sleigh.z);
  vec2 q=mat2(c,-s,s,c)*(facing*(vUv-sleigh.xy))/SLEIGH_SIZE+.5;
  vec4 team=texture2D(sleighPicture,q);
  vec2 inside=step(0.,q)*step(q,vec2(1.));
  color=mix(color,team.rgb,team.a*inside.x*inside.y*open*sleigh.w);
 }
 // Fireworks, behind the leaves and mirrored in the ripples of the lake. burst is their light on both.
 // They hide the sky behind them, because added to its blue every color would turn white. The sky is
 // darker on such a night.
 if(fireworks>0.){
  float below=SHORE-vUv.y,seen=open;
  vec2 p=vUv;
  if(below>0.){p.y=SHORE+.1+below*2.6;p.x+=.007*sin(vUv.y*620.+time*1.6)*(.4+below*4.);seen=water*.6;}
  vec2 q=vec2(p.x,(p.y-FIREWORKS.x)/(FIREWORKS.y-FIREWORKS.x)),inside=step(0.,q)*step(q,vec2(1.));
  color*=1.-fireworks*(.62*open+.45*water);
  color+=color*burst*(1.5-open);
  vec3 sparks=texture2D(fireworksPicture,q).rgb*inside.x*inside.y*seen*fireworks;
  color=color*(1.-min(1.,1.6*max(sparks.r,max(sparks.g,sparks.b))))+1.25*sparks;
 }
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`,
})
const pane=new T.PlaneGeometry(2.73,2.3)
obj(side,pane,material,.58,2.21,-.02).castShadow=false
// A separate layer keeps the tree line sharp at high zoom.
const [paint,layer]=texture(768,640)
layer.transparent=true;layer.depthWrite=false
obj(side,pane,layer,.58,2.21,-.012)

// Animals that come by now and then. Their code is not part of the page's download. Each is fetched
// once it is due, after wait seconds in which it could have come.
const wildlife=[
 {wait:15,load:()=>import('./cranes.js'),canCome:look=>look.isDay&&shown===1},
 {wait:20,load:()=>import('./gators.js'),canCome:()=>true},
]
function updateWildlife(look,delta,motionOn){
 for(const animal of wildlife){
  if(animal.live)animal.live.update(look,shown,delta,motionOn)
  else if(motionOn&&animal.canCome(look)&&(animal.wait-=delta)<=0){
   // Also how long to wait before asking again, if it fails.
   animal.wait=60
   animal.load().then(({build})=>{if(!isDisposed)animal.live??=build(side,{obj,texture})}).catch(()=>{})
  }
 }
}

let last=''
return {
 // What a holiday may change outside. setSky puts it there, or takes it away with null.
 festive:{sleighPicture:uniforms.sleighPicture,sleigh:uniforms.sleigh,fireworksPicture:uniforms.fireworksPicture,fireworks:uniforms.fireworks,burst:uniforms.burst},
 setSky(next){sky?.hide();sky=next;last=''},
 // Until the day picture arrives, or if it cannot, the window keeps the night. It skips the shared
 // loader, whose errors would close the room. Settles either way.
 loadDay:()=>new Promise(resolve=>{
  uniforms.land.value=picture(new T.TextureLoader(),pictures.pondDay[isSharp?'full':'small'],()=>{isLoaded=true;resolve()},()=>resolve())
 }),
 // dayPicture is what loadDay returned, if a small day picture was already asked for.
 sharpen(dayPicture){
  isSharp=true
  return Promise.all([
   sharpen(uniforms.painting.value,pictures.pond.full),
   dayPicture?.then(()=>isLoaded&&sharpen(uniforms.land.value,pictures.pondDay.full)),
  ])
 },
 // yaw and pitch are the camera's.
 update(look,t,delta,motionOn,yaw,pitch){
  // Nearly edge-on, a round moon would not fit in the window, so it stops widening.
  const wide=2.73/2.3,across=Math.max(.35,-Math.sin(yaw))
  uniforms.facing.value.set(wide*across,0,-wide*Math.sin(pitch)*Math.cos(yaw),Math.cos(pitch))
  const isNew=isLoaded&&shown<1
  if(isNew)shown=motionOn&&isDrawn?Math.min(1,shown+delta/.6):1
  isDrawn=true
  sky?.update(look,delta,motionOn,wide*across)
  updateWildlife(look,delta,motionOn)
  const key=t+' '+look.hour
  if(!isNew&&last===key)return
  last=key
  uniforms.live.value=shown;uniforms.night.value=look.night;uniforms.time.value=t
  uniforms.zenith.value.copy(look.zenith);uniforms.horizon.value.copy(look.horizon);uniforms.tint.value.copy(look.land)
  uniforms.sunColor.value.copy(look.sun);uniforms.sun.value.set(look.sunX,look.sunY)
  uniforms.sunLow.value=look.sunLow;uniforms.sunSize.value=.031+.01*look.sunLow
  uniforms.sunPath.value=look.isDay?.7*look.sunLow*Math.min(1,look.sunLevel/6):0
  uniforms.moonShine.value=shine*look.moonUp
  uniforms.moon.value.set(look.moonX,look.moonY);uniforms.moonColor.value.copy(look.moonColor)
  uniforms.moonSize.value=look.moonSize;uniforms.moonTilt.value=look.moonTilt
  paint.clearRect(0,0,768,640)
  const day=shown*Math.min(1,look.sunLevel/9),dusk=shown*look.dusk
  weather(paint,t,{night:sky?.isDry?0:1-shown*(1-look.night),day,dusk})
  layer.map.needsUpdate=true
 },
 dispose(){isDisposed=true;for(const {live} of wildlife)live?.dispose();moonFace.dispose();uniforms.painting.value.dispose();uniforms.land.value?.dispose()},
}
}
