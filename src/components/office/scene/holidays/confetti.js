import * as T from 'three-office'

// Confetti for the whole room in one draw. It falls once and stays where it lands.
const COUNT=340,COLORS=['#f0b23c','#a457ec','#57cf86','#f06aa6','#6fb0f5','#f3ead8'].map(color=>new T.Color(color))
// Seconds until the last piece appears, how fast pieces fall and where they appear, in the room's units.
const SPAN=2.6,SPEED=.85,TOP=3.65
// The open floor in front of the desk, and the free wood at the right end of the desk. Each is left, right,
// back, front, height and its share of the pieces. Keep them clear of the green, where the ball rolls.
const areas=[[-2.98,1.92,-.08,2.24,.042,.95],[1.08,1.74,-1.15,-.26,1.129,1]]
const {clamp,lerp,smoothstep}=T.MathUtils

// The same scatter every time, so the stills match the live scene.
const random=seed=>{const n=Math.sin(seed*127.1+31.7)*43758.5453;return n-Math.floor(n)}

const pieces=Array.from({length:COUNT},(_,i)=>{
 const [left,right,back,front,height]=areas.find(area=>random(i+.7)<=area[5])
 // No two lie at the same height, or they would flicker where they cross.
 return {x:lerp(left,right,random(i+.1)),z:lerp(back,front,random(i+.2)),y:height+.007*i/COUNT,turn:random(i+.3)*2*Math.PI,start:SPAN*random(i+.4)**1.5,from:TOP-.5*random(i+.5),spin:3+4*random(i+.6),sway:.05+.1*random(i+.8),size:.75+.6*random(i+.9)}
})

// Returns a function that shows the confetti seconds after it was thrown. Infinity shows it on the floor, and
// null hides it.
export function buildConfetti(parent){
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(.056,.034).rotateX(-Math.PI/2),new T.MeshStandardMaterial({roughness:.6,side:T.DoubleSide}),COUNT)
 pieces.forEach((_,i)=>mesh.setColorAt(i,COLORS[i%COLORS.length]))
 mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.raycast=()=>{}
 parent.add(mesh)
 const at=new T.Matrix4(),place=new T.Vector3(),turn=new T.Quaternion(),tilt=new T.Euler(0,0,0,'YXZ'),size=new T.Vector3()
 let shown
 return time=>{
  if(time>SPAN+TOP/SPEED)time=Infinity
  if(time===shown)return
  shown=time;mesh.visible=time!==null
  if(time===null)return
  pieces.forEach((piece,i)=>{
   const {x,y,z,start,from,spin,sway}=piece,age=time-start,fall=(from-y)/SPEED,k=clamp(age/fall,0,1)
   // It flutters on the way and lies flat at the end.
   const loose=1-smoothstep(k,.93,1),swing=age===Infinity?0:age*2.6+i
   place.set(x+sway*loose*Math.sin(swing),lerp(from,y,k),z+sway*loose*Math.cos(swing*.8))
   tilt.set(loose*(age===Infinity?0:Math.sin(age*spin+i)*1.3),piece.turn,loose*(age===Infinity?0:Math.cos(age*spin*.7+i)*1.3))
   mesh.setMatrixAt(i,at.compose(place,turn.setFromEuler(tilt),size.setScalar(piece.size*clamp(age/.25,0,1))))
  })
  mesh.instanceMatrix.needsUpdate=true
 }
}
