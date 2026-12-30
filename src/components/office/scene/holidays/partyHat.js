import * as T from 'three-office'
import {ruffle} from './ruffle.js'

const GOLD='#eeb23e',pi=Math.PI

// Glossy purple paper with gold stripes and stars, unrolled around the cone.
function drawPaper(paint,w,h){
 const shade=paint.createLinearGradient(0,0,0,h)
 shade.addColorStop(0,'#a453ee');shade.addColorStop(1,'#6322b4')
 paint.fillStyle=shade;paint.fillRect(0,0,w,h)
 paint.fillStyle=GOLD
 for(let i=0;i<8;i++){
  const x=i*w/8
  paint.beginPath();paint.moveTo(x,h);paint.lineTo(x+w/22,h);paint.lineTo(x+w/8+w/40,0);paint.lineTo(x+w/8,0);paint.fill()
 }
 // The same scatter every time, so the stills match the live scene.
 for(let i=0;i<70;i++){
  const x=(i*.618%1)*w,y=(i*.377%1)*h,r=1.2+i%3*1.1
  paint.fillStyle=i%2?'#ffe6a6':'#e2c0ff';paint.beginPath();paint.arc(x,y,r,0,2*pi);paint.fill()
 }
}

// Party hats that share their paper and tinsel. Each stands on y=0, with its tip up. The first is Alec's
// size, and a pet's is a smaller copy.
export function buildPartyHats({obj,texture}){
 const [paint,{map}]=texture(512,256)
 drawPaper(paint,512,256);map.anisotropy=8
 const paper=new T.MeshStandardMaterial({map,roughness:.42,side:T.DoubleSide}),tinsel=new T.MeshStandardMaterial({color:GOLD,roughness:.5,metalness:.25,flatShading:true})
 const cone=new T.ConeGeometry(.142,.34,30,1,true).translate(0,.17,0)
 const trim=ruffle(new T.TorusGeometry(.142,.024,7,34).rotateX(pi/2),.034),pom=ruffle(new T.SphereGeometry(.052,12,9),.036)
 return scale=>{
  const hat=new T.Group();hat.scale.setScalar(scale)
  obj(hat,cone,paper,0,0,0);obj(hat,trim,tinsel,0,.006,0);obj(hat,pom,tinsel,0,.345,0)
  return hat
 }
}

// A gold paper crown, relative to the head. It stands clear of the hair, and the headphone band goes over it.
export function buildCrown({obj}){
 const POINTS=11,COLUMNS=POINTS*6,SIDE=.302,FRONT=.372,BACK=.332,positions=[],uvs=[],indices=[]
 for(let i=0;i<=COLUMNS;i++){
  const a=i/COLUMNS*2*pi,x=SIDE*Math.sin(a),z=-Math.cos(a)*(Math.cos(a)>0?FRONT:BACK)
  const up=1-Math.abs(2*(i/6%1)-1)
  // It leans out a little toward the top.
  positions.push(x,0,z,x*1.03,.085+.085*up,z*1.03);uvs.push(i/COLUMNS,0,i/COLUMNS,1)
  if(i)indices.push(2*i-2,2*i,2*i-1,2*i-1,2*i,2*i+1)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(positions,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 shape.setIndex(indices);shape.computeVertexNormals()
 const crown=new T.Group(),paper=new T.MeshStandardMaterial({color:'#f0b23c',roughness:.34,metalness:.35,side:T.DoubleSide})
 obj(crown,shape,paper,0,0,0)
 // A jewel below each point.
 const jewel=new T.OctahedronGeometry(.019)
 for(let i=0;i<POINTS;i++){
  const a=(i+.5)/POINTS*2*pi,x=SIDE*Math.sin(a),z=-Math.cos(a)*(Math.cos(a)>0?FRONT:BACK)
  obj(crown,jewel,i%2?'#8b3fd0':'#4fc47c',x*1.03,.075,z*1.03,1,1.35,1)
 }
 crown.position.set(0,.158,0);crown.rotation.x=.1
 return crown
}
