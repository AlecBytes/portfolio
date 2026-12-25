import * as T from 'three-office'
// An adult red-footed tortoise, Chelonoidis carbonaria, facing -X. The origin is just under the
// shell's rim and the soles are .135 below it. Returns a function that walks it.
export function buildTortoise(pet,{obj,ball,rod,group,texture}){
const pi=Math.PI,{smoothstep}=T.MathUtils
const skin=new T.MeshStandardMaterial({color:'#33262a',flatShading:true,roughness:.85}),horn=new T.MeshStandardMaterial({color:'#d9a95c',flatShading:true,roughness:.6})
const eye=new T.MeshStandardMaterial({color:'#0d0a0c',roughness:.12}),scale=new T.MeshStandardMaterial({flatShading:true,roughness:.55})
const RED='#e03a20',ORANGE='#f2742c',YELLOW='#f0b04e',CLAW='#cdb393'

// Scutes on a flattened map of the shell, front at x=1: five down the spine, four on each side and
// a rim of marginals. This genus has no small scute over the neck, and the two over the tail are one.
const scutes=[]
for(const x of [-.64,-.33,0,.33,.64])scutes.push([x,0])
for(const x of [-.52,-.18,.18,.52])for(const s of [-1,1])scutes.push([x,s*.45])
for(let i=0;i<24;i++)if(i!==11&&i!==12){const a=(i+.5)*pi/12;scutes.push([.92*Math.cos(a),.92*Math.sin(a)])}
scutes.push([-.93,0])
// 0 at the middle of a scute and 1 on the seam between two.
function seam(x,y){
 // Runs for every pixel of the shell, so it compares squared distances.
 let near=81,next=81
 for(const [a,b] of scutes){
  const u=x-a,v=y-b,d=u*u+v*v
  if(d<near){next=near;near=d}else if(d<next)next=d
 }
 near=Math.sqrt(near)
 return 2*near/(near+Math.sqrt(next))
}

const size=384,[paint,{map}]=texture(size,size),pixels=paint.createImageData(size,size)
const dark=new T.Color('#2a1c18'),ring=new T.Color('#4a3024'),groove=new T.Color('#0f0a0b'),pale=new T.Color('#e8b257'),amber=new T.Color('#a8652a'),mix=new T.Color()
for(let row=0;row<size;row++)for(let col=0;col<size;col++){
 const x=(col+.5)/size*2-1,y=1-(row+.5)/size*2,wobble=.03*Math.sin(x*41+y*17)+.025*Math.sin(y*53-x*23),k=seam(x,y)
 // A pale center, then growth rings out to a black seam.
 mix.copy(dark).lerp(ring,.5+.5*Math.sin(k*44))
 mix.lerp(amber,1-smoothstep(k+wobble,.3,.46)).lerp(pale,1-smoothstep(k+wobble,.2,.33)).lerp(groove,smoothstep(k,.88,.96))
 const at=(row*size+col)*4,hex=mix.getHex()
 pixels.data[at]=hex>>16;pixels.data[at+1]=hex>>8&255;pixels.data[at+2]=hex&255;pixels.data[at+3]=255
}
paint.putImageData(pixels,0,0);map.needsUpdate=true;map.anisotropy=8

// The long, flat-topped shell narrows at the waist and flares over the neck and tail.
{
 const around=84,rings=30,vertices=[],uv=[],index=[]
 for(let j=0;j<=rings;j++)for(let i=0;i<around;i++){
  const s=j/rings,a=i/around*2*pi,X=Math.cos(a),Z=Math.sin(a),turn=s*pi/2,rim=smoothstep(s,.8,1)
  const r=Math.sin(turn)**.88*(1+.05*rim*X*X),waist=1-.09*Math.exp(-((X*r/.38)**2))-.04*X
  const p=new T.Vector3(-.335*r*X,.235*Math.cos(turn)**.72,.218*r*Z*waist)
  // Each scute is a low mound.
  const out=new T.Vector3(p.x/.112,p.y/.055+.001,p.z/.048).normalize()
  p.addScaledVector(out,.013*(1-seam(s*X,s*Z)**2))
  vertices.push(p.x,p.y+.028*rim*X**4,p.z);uv.push(.5+.5*s*X,.5+.5*s*Z)
  if(j){const n=(i+1)%around,b=(j-1)*around;index.push(b+i,b+around+i,b+n,b+n,b+around+i,b+around+n)}
 }
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shell.setIndex(index);shell.computeVertexNormals()
 obj(pet,shell,new T.MeshStandardMaterial({map,roughness:.42,side:T.DoubleSide}),0,0,0)
}
ball(pet,horn,0,-.004,0,.285,.05,.172)
ball(pet,skin,0,.02,0,.3,.05,.178)

// Scales and claws, drawn together. Each is [x,y,z,width,height,depth,color,turn], turned around Y.
const grain=new T.IcosahedronGeometry(1,1)
function scales(parent,items){
 const mesh=new T.InstancedMesh(grain,scale,items.length),matrix=new T.Matrix4(),size=new T.Vector3(),tint=new T.Color()
 items.forEach(([x,y,z,w,h,d,color,turn=0],i)=>{
  mesh.setMatrixAt(i,matrix.makeRotationY(turn).scale(size.set(w,h,d)).setPosition(x,y,z));mesh.setColorAt(i,tint.set(color))
 })
 mesh.receiveShadow=true;parent.add(mesh)
}
// Rows of flat, overlapping scales around the front and outside of a leg.
function plates(items,side,{x,y,z,w,h,d},rows,colors){
 rows.forEach(([atY,big],row)=>{
  const bulge=.98*Math.sqrt(Math.max(0,1-((atY-y)/h)**2))
  for(let i=0;i<5;i++){
   const a=-1.05+i*.58+(row%2)*.29
   items.push([x-Math.cos(a)*w*bulge,atY,side*(z+Math.sin(a)*d*bulge),big*.42,big*1.12,big*1.08,colors[(row*2+i)%colors.length],side*a])
  }
 })
}
const legs=[]
for(const side of [-1,1]){
 // Front: flattened, turned out, covered in large red scales, with five claws.
 {
  const leg=group(pet,-.205,-.002,side*.125),items=[],arm={x:-.04,y:-.072,z:.055,w:.044,h:.066,d:.04}
  ball(leg,skin,-.015,-.022,side*.03,.064,.046,.056)
  ball(leg,skin,arm.x,arm.y,side*arm.z,arm.w,arm.h,arm.d)
  ball(leg,skin,-.05,-.115,side*.055,.047,.018,.042)
  plates(items,side,arm,[[-.026,.0125],[-.045,.0145],[-.065,.015],[-.085,.0145],[-.103,.012]],[RED,RED,ORANGE,RED,ORANGE,RED,YELLOW])
  for(let i=0;i<5;i++)items.push([-.095+.005*Math.abs(i-2),-.124,side*.055+(i-2)*.0165,.015,.0075,.0065,CLAW])
  scales(leg,items);legs.push({leg,phase:side<0?.5:0})
 }
 // Back: a round column, like an elephant's, with four claws.
 {
  const leg=group(pet,.2,-.002,side*.115),items=[],shin={x:.022,y:-.075,z:.035,w:.047,h:.075,d:.045}
  ball(leg,skin,.012,-.026,side*.022,.07,.052,.06)
  ball(leg,skin,shin.x,shin.y,side*shin.z,shin.w,shin.h,shin.d)
  ball(leg,skin,.016,-.115,side*.035,.05,.02,.046)
  plates(items,side,shin,[[-.058,.0105],[-.077,.013],[-.097,.0135]],[ORANGE,RED,RED,YELLOW,RED])
  for(let i=0;i<4;i++)items.push([-.033+.005*Math.abs(i-1.5),-.124,side*.035+(i-1.5)*.019,.014,.0075,.007,CLAW])
  scales(leg,items);legs.push({leg,phase:side<0?.25:.75})
 }
}

const head=group(pet,-.29,.035,0)
rod(head,skin,[.08,-.02,0],[-.07,.018,0],.042)
ball(head,skin,-.1,.032,0,.07,.045,.047)
ball(head,skin,-.146,.026,0,.036,.032,.035)
ball(head,horn,-.122,.004,0,.056,.018,.037)
const eyes=[-1,1].map(s=>{
 const socket=ball(head,eye,-.138,.042,s*.036,.0125,.0125,.008)
 ball(head,'!#fff4e4',-.143,.047,s*.0435,.003,.003,.002)
 return socket
})
{
 // Yellow and orange shields on the crown, nose and cheeks.
 const items=[[-.142,.0585,0,.017,.008,.015,YELLOW],[-.176,.034,0,.009,.011,.017,ORANGE]]
 for(const s of [-1,1])items.push(
  [-.112,.072,s*.014,.018,.008,.013,ORANGE],[-.08,.074,s*.016,.016,.008,.014,YELLOW],[-.054,.066,s*.019,.013,.008,.013,RED],
  [-.124,.064,s*.03,.012,.006,.007,ORANGE],[-.078,.028,s*.045,.016,.014,.006,YELLOW],[-.106,.018,s*.042,.013,.009,.006,ORANGE],
  [-.05,.036,s*.041,.01,.01,.006,RED],[-.022,.03,s*.038,.008,.008,.006,ORANGE],[-.034,.012,s*.041,.007,.007,.006,ORANGE])
 scales(head,items)
}
const tail=group(pet,.285,-.008,0)
{
 const tip=new T.Vector3(.72,-.66,.22).normalize(),cone=obj(tail,new T.ConeGeometry(.03,.105,9),skin,...tip.clone().multiplyScalar(.045))
 cone.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tip)
 scales(tail,[[.04,-.012,.012,.012,.006,.011,RED],[.056,-.03,.017,.01,.006,.009,ORANGE]])
}

// One step cycle covers the ground that the body moves in that time, so planted feet stay put.
const CYCLE=1.25,STANCE=.76,REACH=.36
return function walk(t){
 const cycle=t/CYCLE
 for(const {leg,phase} of legs){
  const p=(cycle+phase)%1,isDown=p<STANCE,k=isDown?p/STANCE:(p-STANCE)/(1-STANCE)
  leg.rotation.z=isDown?REACH*(2*k-1):REACH*Math.cos(k*pi)
  leg.position.y=-.002+(isDown?0:.02*Math.sin(k*pi))
 }
 pet.rotation.x=.022*Math.sin(cycle*2*pi)
 const look=Math.sin(t*.43)+.5*Math.sin(t*.97)
 head.position.x=-.29-.014*Math.sin(t*.6);head.position.y=.035+.005*Math.sin(cycle*4*pi)
 head.rotation.y=.26*look;head.rotation.z=-.06+.09*Math.sin(t*.31)
 tail.rotation.y=.2*Math.sin(cycle*2*pi)
 const open=1-.92*Math.max(0,Math.cos(t*1.1+2))**180
 for(const socket of eyes)socket.scale.y=.0125*open
}
}
