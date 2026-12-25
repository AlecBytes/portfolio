import * as T from 'three-office'
import {pictures,sharpen} from '../pictures.js'
import {weather} from './weather.js'
// The lake outside the window. Night is a painting. For the rest of the day, a second copy of its
// land and trees stands in front of a live sky, which the water reflects.
export function buildView(side,loader,anisotropy,{obj,texture}){
const picture=(from,url,onLoad,onError)=>{const map=from.load(url,onLoad,undefined,onError);map.colorSpace=T.SRGBColorSpace;map.anisotropy=anisotropy;return map}
const uniforms={
 painting:{value:null},land:{value:null},live:{value:0},night:{value:1},time:{value:0},
 zenith:{value:new T.Color()},horizon:{value:new T.Color()},tint:{value:new T.Color()},
 sunColor:{value:new T.Color()},sun:{value:new T.Vector2()},paintingTint:{value:new T.Color(0xd8dbff)},
}
uniforms.painting.value=picture(loader,pictures.pond.small)
let isLoaded=false,isDrawn=false,isSharp=false,shown=0
const material=new T.ShaderMaterial({
 uniforms,
 vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
varying vec2 vUv;
uniform sampler2D painting,land;
uniform float live,night,time;
uniform vec3 zenith,horizon,tint,sunColor,paintingTint;
uniform vec2 sun;
const float SHORE=.289;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4358.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 skyAt(vec2 p){
 vec3 color=mix(horizon,zenith,pow(clamp((p.y-.34)/.6,0.,1.),.75));
 vec2 q=vec2(p.x*3.2-time*.012,p.y*8.);
 float cloud=.5*noise(q)+.27*noise(q*2.1+3.)+.15*noise(q*4.3+7.)+.08*noise(q*8.7);
 vec2 away=(p-sun)*vec2(1.33,1.);
 float d=length(away);
 color=mix(color,mix(vec3(1.),sunColor,.45)*(.55+.45*dot(horizon,vec3(.33))),smoothstep(.5,.78,cloud)*.75);
 color+=sunColor*(.3*exp(-d*6.)+.45*exp(-d*20.));
 return mix(color,vec3(1.,.97,.88),smoothstep(.034,.029,d));
}
void main(){
 vec3 color=texture2D(painting,vUv).rgb*paintingTint;
 float day=live*(1.-night);
 if(day>0.){
  vec4 ground=texture2D(land,vUv);
  vec2 p=vUv;
  float below=SHORE-vUv.y;
  if(below>0.){p.y=SHORE+.05+below*2.4;p.x+=.006*sin(vUv.y*620.+time*1.6)*(.4+below*4.);}
  vec3 sky=skyAt(p);
  if(below>0.)sky=sky*.84;
  // Leaves near the sun let some of it through.
  float near=exp(-4.5*length((vUv-sun)*vec2(1.33,1.)));
  vec3 lit=ground.rgb*(tint+sunColor*near*.6);
  color=mix(color,mix(sky,lit,ground.a),day);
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

let last=''
return {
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
 update(look,t,delta,motionOn){
  const isNew=isLoaded&&shown<1
  if(isNew)shown=motionOn&&isDrawn?Math.min(1,shown+delta/.6):1
  isDrawn=true
  const key=t+' '+look.hour
  if(!isNew&&last===key)return
  last=key
  uniforms.live.value=shown;uniforms.night.value=look.night;uniforms.time.value=t
  uniforms.zenith.value.copy(look.zenith);uniforms.horizon.value.copy(look.horizon);uniforms.tint.value.copy(look.land)
  uniforms.sunColor.value.copy(look.sun);uniforms.sun.value.set(look.sunX,look.sunY)
  paint.clearRect(0,0,768,640)
  const day=shown*Math.min(1,look.sunLevel/9),dusk=shown*look.dusk
  weather(paint,t,{night:1-shown*(1-look.night),day,dusk})
  layer.map.needsUpdate=true
 },
 dispose(){uniforms.painting.value.dispose();uniforms.land.value?.dispose()},
}
}
