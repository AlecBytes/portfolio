import * as T from 'three-office'

// The hair on top, relative to the head, which faces -Z. Its middle, and how far it reaches to the
// side, up, forward and back.
const MIDDLE=.14,SIDE=.258,UP=.272,FRONT=.298,BACK=.29
const LOCKS=33,SHADES=['#2b1d25','#352730','#2f2129','#3a2a31'],BASE='#271b25'
const {degToRad,smoothstep}=T.MathUtils

// A direction from the middle, by its turn from the face and its height, in degrees.
function toward(turn,height){
 const a=degToRad(turn),b=degToRad(height)
 return new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b))
}
function onHead(direction,lift){
 const {x,y,z}=direction.normalize()
 return [x*SIDE*lift,MIDDLE+y*UP*lift,z*(z<0?FRONT:BACK)*lift]
}

// One lock, from the hairline over to the back. across runs from -1 to 1 between the temples.
function lock(across,i,strand){
 // The hairline drops at the temples.
 const temple=Math.max(0,Math.abs(across)-.4)
 const start=toward(across*80,Math.max(-8,13-130*temple*temple)),end=toward(180-across*32,14+7*Math.sin(i*2.1))
 // The top is swept to one side.
 const lean=degToRad(across*76-13*(1-across*across)),top=new T.Vector3(Math.sin(lean),Math.cos(lean),0)
 const points=[]
 for(let j=0;j<=7;j++){
  const p=j/7,direction=start.clone().multiplyScalar((1-p)**2).addScaledVector(top,2.6*p*(1-p)).addScaledVector(end,p*p)
  // Fuller above the forehead, and tucked in at both ends.
  const quiff=.2*(1-across*across)*(1-.25*across)*Math.exp(-(((p-.19)/.15)**2))
  const uneven=.026*Math.sin(i*2.7+p*5)*Math.sin(Math.PI*p)
  points.push(onHead(direction,1+quiff+uneven-.05*(2*p-1)**4))
 }
 const full=.027+.005*Math.sin(i*4.3)
 return strand(points,[.004,full,full*1.15,full,full*.8,.004])
}

// The scalp under the locks, so that no gap shows skin.
function scalp(){
 const shape=new T.SphereGeometry(1,28,10,0,2*Math.PI,0,Math.PI/2),{position}=shape.attributes,p=new T.Vector3()
 for(let i=0;i<position.count;i++)position.setXYZ(i,...onHead(p.fromBufferAttribute(position,i),.96))
 return shape
}

// Where the hair lies under the headphone band, which circles the head at z=0.
const BAND_MIDDLE=.105,BAND_ROOM=.287
function press(x,y,z){
 const reach=Math.hypot(x,y-BAND_MIDDLE)/BAND_ROOM
 if(y<BAND_MIDDLE||reach<1)return [0,0,0]
 const pull=(1/reach-1)*(1-smoothstep(Math.abs(z),.05,.15))
 return [x*pull,(y-BAND_MIDDLE)*pull,0]
}

// Joins pieces into one mesh. Its second shape is the hair pressed down by the band.
function join(pieces){
 const points=[],colors=[],pressed=[],indices=[],color=new T.Color()
 for(const [{attributes:{position},index},shade] of pieces){
  const first=points.length/3
  color.set(shade)
  for(let i=0;i<position.count;i++){
   const point=[position.getX(i),position.getY(i),position.getZ(i)]
   points.push(...point);colors.push(color.r,color.g,color.b);pressed.push(...press(...point))
  }
  for(const i of index.array)indices.push(first+i)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(points,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 shape.setIndex(indices);shape.computeVertexNormals()
 shape.morphAttributes.position=[new T.Float32BufferAttribute(pressed,3)];shape.morphTargetsRelative=true
 return shape
}

export function buildHair(head,{obj,strand}){
 const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.74})
 const under=obj(head,join([[scalp(),BASE]]),material,0,0,0)
 const locks=obj(head,join(Array.from({length:LOCKS},(_,i)=>[lock(2*i/(LOCKS-1)-1,i,strand),SHADES[i*3%4]])),material,0,0,0)
 return {
  // Flattens the hair under the band, from 0 to 1.
  press(amount){under.morphTargetInfluences[0]=locks.morphTargetInfluences[0]=amount},
  // A hat covers the locks.
  showLocks(isShown){locks.visible=isShown},
 }
}
