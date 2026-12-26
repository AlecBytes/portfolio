import * as T from 'three-office'
// Lights on Alec's headphones: a ring around each cup, a small ring in its middle, and a row along the
// band that climbs from both cups to the top. On the hook they follow the site music with the speakers.
// While the site is silent he wears them, and they follow the music only he can hear.
const LIGHTS=17,TOP=(LIGHTS-1)/2

// band is the group that stretches with the headband.
export function buildHeadphoneLights({band,cups},{obj,texture}){
 const pi=Math.PI,ringLight=new T.MeshBasicMaterial(),dotLight=new T.MeshBasicMaterial()
 const row=new T.InstancedMesh(new T.BoxGeometry(.034,.01,.03),new T.MeshBasicMaterial(),LIGHTS)
 for(let i=0;i<LIGHTS;i++){
  const a=.15+(pi-.3)*i/(LIGHTS-1)
  row.setMatrixAt(i,new T.Matrix4().makeRotationZ(a-pi/2).setPosition(.268*Math.cos(a),.268*Math.sin(a),0))
 }
 band.add(row)

 const [paint,halo]=texture(128,128),fade=paint.createRadialGradient(64,64,0,64,64,64)
 for(const [stop,alpha] of [[0,.75],[.35,.4],[.7,.1],[1,0]])fade.addColorStop(stop,`rgba(190,110,255,${alpha})`)
 paint.fillStyle=fade;paint.fillRect(0,0,128,128);halo.map.needsUpdate=true
 Object.assign(halo,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const halos=[],turn=new T.Quaternion(),plane=new T.PlaneGeometry(),ring=new T.TorusGeometry(.112,.011,10,48),dot=new T.TorusGeometry(.046,.006,8,32)
 for(const {s,cup} of cups){
  for(const [shape,light,x] of [[ring,ringLight,.041],[dot,dotLight,.08]]){
   const o=obj(cup,shape,light,s*x,0,0,1,1.2,1);o.rotation.y=pi/2
  }
  const o=obj(cup,plane,halo,s*.05,0,0,.62,.7,1)
  o.raycast=()=>{};halos.push(o)
 }

 // Resting colors, for a still room and until the levels have loaded.
 const resting=new T.Color('#7d4ccb'),violet=new T.Color('#a55cff'),bright=new T.Color('#f3dcff')
 const dim=new T.Color('#4a3476'),mint=new T.Color('#7dff9a'),asleep=new T.Color('#3f8a58'),tint=new T.Color()
 const shown={power:0,pulse:0,high:0,climb:0}
 // speakers are their eased levels. own is what he hears, or null. The halos turn to cam.
 return function update(speakers,own,delta,motionOn,cam){
  const level=name=>own?T.MathUtils.lerp(own[name],speakers[name],speakers.power):speakers[name]
  const bass=level('bass'),beat=level('beat')
  const next={power:own?1:speakers.power,pulse:Math.min(1,.6*bass+.5*beat),high:level('high'),climb:Math.min(1,.55*level('mid')+.45*bass+.15*beat)}
  // Quick to light up and slow to fade, so no light flashes more than twice a second.
  for(const name in next)shown[name]+=(next[name]-shown[name])*(motionOn?1-Math.exp(-delta/(next[name]>shown[name]?.08:.6)):1)
  const {power,pulse,high,climb}=shown
  tint.copy(dim).lerp(violet,Math.min(1,pulse*1.6)).lerp(bright,Math.max(0,pulse-.45)*1.1)
  ringLight.color.lerpColors(resting,tint,power)
  dotLight.color.copy(asleep).lerp(mint,power*(.2+.8*high))
  halo.opacity=power*(.08+.5*pulse);halo.visible=power>.01
  if(halo.visible)for(const o of halos)o.quaternion.copy(o.parent.getWorldQuaternion(turn).invert()).multiply(cam.quaternion)
  for(let i=0;i<LIGHTS;i++){
   const step=TOP-Math.abs(i-TOP)
   tint.copy(mint).lerp(violet,step/TOP)
   tint.lerpColors(dim,tint,T.MathUtils.clamp(climb*(TOP+1)-step,0,1))
   row.setColorAt(i,tint.lerpColors(resting,tint,power))
  }
  row.instanceColor.needsUpdate=true
 }
}
