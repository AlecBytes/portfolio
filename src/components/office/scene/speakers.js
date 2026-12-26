import * as T from 'three-office'
// A pair of studio monitors. Both play the same music, so they share the materials that light up.
// place makes the clickable group for each one. Each spot is [x,y,z,turn]: the middle of the base on the desk, and how far it turns to face Alec.
export function buildSpeakers(place,spots,{obj,box,cyl,group}){
const pi=Math.PI,WIDTH=.5,HEIGHT=.84,DEPTH=.34,WOOFER=.32,TWEETER=.635,BARS=9
const shell=new T.MeshStandardMaterial({color:'#2b2739',roughness:.5}),front=new T.MeshStandardMaterial({color:'#1a1726',roughness:.38})
const rubber=new T.MeshStandardMaterial({color:'#100e18',roughness:.55}),cone=new T.MeshStandardMaterial({color:'#5a4a86',roughness:.6,side:T.DoubleSide})
const cap=new T.MeshStandardMaterial({color:'#8168bd',roughness:.35}),dome=new T.MeshStandardMaterial({color:'#b7afca',roughness:.3,metalness:.3})
const wooferLight=new T.MeshBasicMaterial(),tweeterLight=new T.MeshBasicMaterial(),barLight=new T.MeshBasicMaterial()

const rounded=(w,h,r,hole)=>{
 const shape=new T.Shape(),x=w/2
 shape.moveTo(r-x,0);shape.lineTo(x-r,0);shape.quadraticCurveTo(x,0,x,r)
 shape.lineTo(x,h-r);shape.quadraticCurveTo(x,h,x-r,h)
 shape.lineTo(r-x,h);shape.quadraticCurveTo(-x,h,-x,h-r)
 shape.lineTo(-x,r);shape.quadraticCurveTo(-x,0,r-x,0)
 if(hole)shape.holes.push(new T.Path().absarc(0,hole.y,hole.r,0,2*pi,true))
 return shape
}
const extrude=(shape,depth,bevel)=>new T.ExtrudeGeometry(shape,{depth,curveSegments:20,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,bevelOffset:-bevel})
const cabinet=extrude(rounded(WIDTH,HEIGHT,.055),DEPTH-.06,.012)
// The woofer sits in a real opening, so its cone has room to travel.
const baffle=extrude(rounded(WIDTH-.03,HEIGHT-.03,.045,{y:WOOFER-.015,r:.176}),.05,0)
const profile=new T.LatheGeometry([[.05,-.034],[.09,-.014],[.13,.003],[.15,.008]].map(p=>new T.Vector2(...p)),36)
const surround=new T.TorusGeometry(.16,.017,10,40),wooferRing=new T.TorusGeometry(.193,.009,8,56),tweeterRing=new T.TorusGeometry(.083,.006,8,40)

// A soft halo in front of the woofer and a pool of light on the desk.
const glow=document.createElement('canvas');glow.width=glow.height=128
{
 const paint=glow.getContext('2d'),fade=paint.createRadialGradient(64,64,0,64,64,64)
 for(const [stop,alpha] of [[0,.75],[.35,.4],[.7,.1],[1,0]])fade.addColorStop(stop,`rgba(190,110,255,${alpha})`)
 paint.fillStyle=fade;paint.fillRect(0,0,128,128)
}
const map=new T.CanvasTexture(glow);map.colorSpace=T.SRGBColorSpace
const halo=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),plane=new T.PlaneGeometry()

const meters=[],cones=[]
for(const [x,y,z,turn] of spots){
 const speaker=place(x,y,z);speaker.rotation.y=turn
 box(speaker,rubber,0,.02,0,WIDTH-.08,.04,DEPTH-.06)
 const body=group(speaker,0,.04,0)
 obj(body,cabinet,shell,0,0,-DEPTH/2)
 obj(body,baffle,front,0,.015,DEPTH/2-.055)
 const face=group(body,0,0,DEPTH/2-.005)
 const flat=(geometry,color,atY,atZ)=>{const o=obj(face,geometry,color,0,atY,atZ);o.castShadow=false;return o}
 flat(wooferRing,wooferLight,WOOFER,.002)
 // The cone, its cap and the rubber edge travel together.
 const driver=group(face,0,WOOFER,-.012);cones.push(driver)
 for(const [geometry,color,atZ] of [[profile,cone,0],[surround,rubber,.004]]){
  const o=obj(driver,geometry,color,0,0,atZ);o.castShadow=false
  if(geometry===profile)o.rotation.x=pi/2
 }
 const middle=obj(driver,new T.SphereGeometry(.06,20,8,0,2*pi,0,pi/2),cap,0,0,-.032,1,.6,1);middle.rotation.x=pi/2;middle.castShadow=false
 flat(tweeterRing,tweeterLight,TWEETER,.002)
 const guide=cyl(face,rubber,0,TWEETER,.001,.078,.006);guide.rotation.x=pi/2;guide.castShadow=false
 const tweeter=obj(face,new T.SphereGeometry(.036,18,8,0,2*pi,0,pi/2),dome,0,TWEETER,.003,1,.7,1);tweeter.rotation.x=pi/2;tweeter.castShadow=false
 const bars=new T.InstancedMesh(new T.BoxGeometry(.028,.016,.006),barLight,BARS)
 for(let i=0;i<BARS;i++)bars.setMatrixAt(i,new T.Matrix4().makeTranslation((i-(BARS-1)/2)*.037,.07,.002))
 face.add(bars);meters.push(bars)
 for(const [atY,atZ,size,isFlat] of [[WOOFER,.03,.8,false],[-.02,.2,.85,true]]){
  const o=flat(plane,halo,atY,atZ);o.scale.set(size,isFlat?.6:size,1);o.receiveShadow=false;o.raycast=()=>{};if(isFlat)o.rotation.x=-pi/2
 }
}

const standby=new T.Color('#3b2a5c'),violet=new T.Color('#a55cff'),bright=new T.Color('#f3dcff')
const asleep=new T.Color('#24382c'),mint=new T.Color('#7dff9a'),unlit=new T.Color('#241f33'),tint=new T.Color()
const quiet={bass:.3,mid:.35,high:0,beat:0}
const shown={power:0,bass:0,mid:0,high:0,beat:0}
let hum=0
// levels is null when no music is playing. While the office is paused the lights hold steady.
// Returns the eased levels, which the headphones share.
return function update(levels,isOn,delta,motionOn){
 const isPlaying=motionOn&&levels,ease=motionOn?1-Math.exp(-delta/.18):1
 shown.power+=((isOn?1:0)-shown.power)*ease
 // The levels already rise and fall smoothly. Only starting and stopping needs easing.
 for(const name in quiet)shown[name]=isPlaying?levels[name]:shown[name]+(quiet[name]-shown[name])*ease
 const {power,bass,mid,high,beat}=shown
 // Each hit pushes the cones out. A held bass note keeps them trembling.
 hum+=delta*2*pi*7
 const travel=motionOn?power*(.034*beat+.012*bass*bass*(1+.6*Math.sin(hum))):0
 for(const driver of cones)driver.position.z=-.012+travel
 const pulse=Math.min(1,.6*bass+.5*beat)
 wooferLight.color.copy(standby).lerp(tint.copy(violet).lerp(bright,Math.max(0,pulse-.35)*1.1),power*(.35+.65*pulse))
 tweeterLight.color.copy(asleep).lerp(mint,power*(.3+.7*high))
 halo.opacity=power*(.1+.42*pulse)
 const lit=power*BARS*Math.min(1,.55*mid+.45*bass+.15*beat)
 for(let i=0;i<BARS;i++){
  tint.copy(mint).lerp(violet,i/(BARS-1))
  tint.lerpColors(unlit,tint,T.MathUtils.clamp(lit-i,0,1))
  for(const bars of meters)bars.setColorAt(i,tint)
 }
 for(const bars of meters)bars.instanceColor.needsUpdate=true
 return shown
}
}
