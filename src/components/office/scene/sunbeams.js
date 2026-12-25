import * as T from 'three-office'
// Light hanging in the air between the window and whatever it lands on, with dust drifting in it.
// Each pane casts a few upright sheets of light that soften into one beam.
export function buildSunbeams(scene,panes,{texture}){
const SHEETS=13,DUST=36,WINDOW=2.9
const [paint,sheet]=texture(128,64)
{
 const image=paint.createImageData(128,64)
 for(let y=0;y<64;y++)for(let x=0;x<128;x++){
  const u=x/127,along=(1-u)**1.35*Math.min(1,u/.16),edge=Math.min(1,Math.min(y,63-y)/14),i=(y*128+x)*4
  image.data[i]=image.data[i+1]=image.data[i+2]=255
  image.data[i+3]=255*along*edge*edge*(3-2*edge)
 }
 paint.putImageData(image,0,0)
}
Object.assign(sheet,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
const starts=panes.flatMap(([front,back,low,high])=>Array.from({length:SHEETS},(_,i)=>[front+(back-front)*(i+.5)/SHEETS,low,high]))
const beams=new T.BufferGeometry(),corners=new Float32Array(starts.length*12)
beams.setAttribute('position',new T.BufferAttribute(corners,3))
beams.setAttribute('uv',new T.Float32BufferAttribute(starts.flatMap(()=>[0,0,1,0,1,1,0,1]),2))
beams.setIndex(starts.flatMap((_,i)=>[0,1,2,0,2,3].map(k=>i*4+k)))
const light=new T.Mesh(beams,sheet)

const specks=new T.BufferGeometry(),spots=new Float32Array(DUST*3)
specks.setAttribute('position',new T.BufferAttribute(spots,3))
const glow=new Float32Array(DUST*3)
specks.setAttribute('color',new T.BufferAttribute(glow,3))
const [dot,{map:round}]=texture(32,32)
{
 const soft=dot.createRadialGradient(16,16,2,16,16,16)
 soft.addColorStop(0,'#fff');soft.addColorStop(.35,'rgba(255,255,255,.7)');soft.addColorStop(1,'rgba(255,255,255,0)')
 dot.fillStyle=soft;dot.fillRect(0,0,32,32)
}
const speck=new T.PointsMaterial({map:round,vertexColors:true,sizeAttenuation:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
const dust=new T.Points(specks,speck)
for(const o of [light,dust]){o.frustumCulled=false;o.raycast=()=>{};o.visible=false;scene.add(o)}

// How far a ray gets before it leaves the room through the floor, a wall or the open side.
const reach=(y,z,d)=>Math.min((y-.03)/-d.y,(WINDOW+2.95)/-d.x,d.z<0?(z+2.2)/-d.z:(2.35-z)/Math.max(d.z,1e-3))
const into=new T.Vector3()
// pixels is how many canvas pixels one unit of the room covers.
return function update(toSun,color,strength,t,pixels){
 light.visible=dust.visible=strength>.01
 if(!light.visible)return
 speck.size=T.MathUtils.clamp(.013*pixels,1.5,6)
 into.copy(toSun).negate()
 starts.forEach(([z,low,high],i)=>{
  const length=Math.min(4.6,reach((low+high)/2,z,into))
  ;[[low,0],[low,length],[high,length],[high,0]].forEach(([y,s],k)=>{
   corners.set([WINDOW+into.x*s,y+into.y*s,z+into.z*s],(i*4+k)*3)
  })
 })
 for(let i=0;i<DUST;i++){
  const [front,back,low,high]=panes[i%panes.length],u=(i*.377)%1,v=(i*.619+.03*Math.sin(t*.21+i))%1
  const y=low+(high-low)*Math.abs(v),z=front+(back-front)*u,along=(i*.283+t*.006)%1,s=reach(y,z,into)*along
  spots.set([WINDOW+into.x*s,y+into.y*s+.03*Math.sin(t*.35+i*2),z+into.z*s+.03*Math.cos(t*.27+i)],i*3)
  // Each speck fades in and out along the beam, and some stay fainter than others.
  glow.fill(Math.sin(Math.PI*along)*(.35+.65*((i*.457)%1)),i*3,i*3+3)
 }
 beams.attributes.position.needsUpdate=specks.attributes.position.needsUpdate=specks.attributes.color.needsUpdate=true
 sheet.color.copy(color);sheet.opacity=.055*strength
 speck.color.copy(color);speck.opacity=.3*strength
}
}
