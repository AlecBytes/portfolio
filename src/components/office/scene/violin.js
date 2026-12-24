import * as T from 'three-office'
// A classical violin, front facing +Z and scroll up. The origin is the middle of the body, against
// the wall. It keeps a real violin's proportions at 2 units to the metre, slightly larger than the
// guitar beside it so the details read.
export function buildViolin(violin,{obj,box,ball,cyl,rod,group,texture}){
const pi=Math.PI,NUT=.615,BRIDGE=-.03
const varnish=new T.MeshStandardMaterial({color:'#8a3d17',roughness:.32}),ebony=new T.MeshStandardMaterial({color:'#17121a',roughness:.35})
const maple=new T.MeshStandardMaterial({color:'#dba765',roughness:.6}),steel=new T.MeshStandardMaterial({color:'#e9e2d4',roughness:.35,metalness:.2})
const plain=mesh=>{mesh.castShadow=false;return mesh}
const polygon=(...points)=>new T.Shape(points.map(p=>new T.Vector2(...p)))
const extrude=(parent,shape,depth,color,x,y,z)=>obj(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:10}),color,x,y,z)

// One half from the neck to the end button: upper bout, corner, waist, corner, lower bout.
const half=new T.Path();half.moveTo(0,.352)
for(const curve of [
 [.07,.352,.168,.33,.168,.215],[.168,.15,.135,.125,.15,.078],[.112,.07,.106,.03,.107,-.01],
 [.108,-.06,.125,-.095,.176,-.105],[.165,-.135,.208,-.155,.208,-.215],[.208,-.32,.09,-.355,0,-.355],
])half.bezierCurveTo(...curve)
const right=half.getPoints(10),edge=[...right.map(({x,y})=>new T.Vector2(-x,y)),...right.slice(1,-1).reverse()]
const outline=new T.Shape(edge)
// The ribs sit just inside the overhanging edges of the back and top.
extrude(violin,outline,.01,varnish,0,0,0)
extrude(violin,outline,.054,varnish,0,0,.01).scale.set(.965,.98,1)
extrude(violin,outline,.01,varnish,0,0,.064)

// Varnished spruce, with the grain, the inlaid border and the f-holes painted on.
const W=.44,H=.74,wide=512,tall=861,[paint,{map}]=texture(wide,tall)
const px=x=>(x/W+.5)*wide,py=y=>(.5-y/H)*tall,unit=wide/W
const warm=paint.createRadialGradient(px(0),py(-.03),20,px(0),py(-.03),tall*.5)
for(const [stop,color] of [[0,'#e39a45'],[.4,'#cd7a2d'],[.75,'#a4511b'],[1,'#7a3110']])warm.addColorStop(stop,color)
paint.fillStyle=warm;paint.fillRect(0,0,wide,tall)
for(let i=0;i<90;i++){
 paint.fillStyle=i%2?'rgba(94,36,8,.17)':'rgba(255,206,120,.09)'
 paint.fillRect(i*wide/90+Math.sin(i*2.7)*1.6,0,1.6+Math.sin(i*1.9),tall)
}
const trace=()=>{paint.beginPath();for(const {x,y} of edge)paint.lineTo(px(x),py(y));paint.closePath()}
paint.lineJoin='round'
for(const [width,color] of [[.034,'#2a130c'],[.026,'#8d4215']]){trace();paint.strokeStyle=color;paint.lineWidth=width*unit;paint.stroke()}
paint.lineCap='round';paint.strokeStyle=paint.fillStyle='#160a08'
for(const s of [-1,1]){
 const at=(x,y)=>[px(s*x),py(y)]
 paint.lineWidth=.0095*unit;paint.beginPath();paint.moveTo(...at(.042,.038))
 for(const [a,b,c] of [
  [[.04,.058],[.052,.066],[.06,.055]],[[.07,.038],[.066,.01],[.072,-.018]],
  [[.078,-.05],[.074,-.075],[.084,-.092]],[[.094,-.102],[.104,-.092],[.104,-.074]],
 ])paint.bezierCurveTo(...at(...a),...at(...b),...at(...c))
 paint.stroke()
 for(const [x,y,r] of [[.043,.036,.0088],[.103,-.072,.0112]]){paint.beginPath();paint.arc(...at(x,y),r*unit,0,2*pi);paint.fill()}
 paint.lineWidth=.004*unit;paint.beginPath();paint.moveTo(...at(.062,-.016));paint.lineTo(...at(.082,-.02));paint.stroke()
}
map.needsUpdate=true;map.anisotropy=8
// Carved top: rings shrink toward the middle while they rise.
{
 const rings=[1,.975,.92,.83,.7,.52,.28,0],n=edge.length,vertices=[],uv=[],index=[]
 rings.forEach((r,j)=>edge.forEach(({x,y},i)=>{
  vertices.push(x*r,y*r,.074+.032*(1-r**2.4));uv.push(x*r/W+.5,y*r/H+.5)
  if(j){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;index.push(a,b,a+n,b,b+n,a+n)}
 }))
 const carved=new T.BufferGeometry()
 carved.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 carved.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 carved.setIndex(index);carved.computeVertexNormals()
 obj(violin,carved,new T.MeshStandardMaterial({map,roughness:.28}),0,0,0)
}

// The neck leans back, so the fingerboard rises over the body toward the bridge.
const neck=group(violin,0,NUT,.085);neck.rotation.x=-.074
extrude(neck,polygon([-.024,0],[-.028,-.27],[.028,-.27],[.024,0]),.034,varnish,0,0,-.034)
box(neck,varnish,0,-.262,-.03,.056,.04,.07)
extrude(neck,polygon([-.024,0],[-.042,-.54],[.042,-.54],[.024,0]),.016,ebony,0,0,0)
plain(box(neck,maple,0,.004,.01,.05,.009,.024))

// Pegbox, pegs and scroll.
const head=group(violin,0,NUT+.008,.085);head.rotation.x=-.14
extrude(head,polygon([-.026,0],[.026,0],[.02,.145],[-.02,.145]),.05,varnish,0,0,-.036)
plain(box(head,ebony,0,.066,.0145,.024,.112,.002))
for(const [radius,width] of [[.038,.04],[.026,.058],[.012,.074]])cyl(head,varnish,0,.168,-.018,radius,width).rotation.z=pi/2
;[.026,.054,.082,.11].forEach((y,i)=>{
 const s=i%2?1:-1
 plain(rod(head,ebony,[-s*.03,y,-.006],[s*.07,y,-.006],.0065))
 ball(head,ebony,s*.082,y,-.006,.019,.015,.008)
})

// Bridge, tailpiece, chinrest and end button.
{
 const shape=new T.Shape();shape.moveTo(-.043,0)
 shape.lineTo(-.024,0);shape.quadraticCurveTo(0,.026,.024,0);shape.lineTo(.043,0)
 shape.quadraticCurveTo(.03,.022,.041,.05);shape.quadraticCurveTo(0,.076,-.041,.05);shape.quadraticCurveTo(-.03,.022,-.043,0)
 plain(extrude(violin,shape,.009,maple,0,BRIDGE+.0045,.103)).rotation.x=pi/2
}
const tail=group(violin,0,-.115,.143);tail.rotation.x=.19
extrude(tail,polygon([-.024,0],[-.014,-.2],[.014,-.2],[.024,0]),.011,ebony,0,0,0)
for(let i=0;i<4;i++)plain(cyl(tail,steel,(i-1.5)*.0125,-.022,.017,.0045,.012)).rotation.x=pi/2
plain(rod(violin,ebony,[0,-.31,.105],[0,-.36,.078],.006))
ball(violin,ebony,0,-.366,.04,.013,.015,.013)
ball(violin,ebony,-.105,-.272,.112,.082,.056,.02)
box(violin,ebony,-.075,-.325,.098,.07,.03,.02)
for(const x of [-.1,-.06])plain(rod(violin,steel,[x,-.345,.012],[x,-.345,.095],.005))

for(let i=0;i<4;i++){
 const k=i-1.5,r=.0029-.0004*i
 plain(rod(violin,steel,[k*.0125,-.137,.156],[k*.0225,BRIDGE,.17],r))
 plain(rod(violin,steel,[k*.0225,BRIDGE,.17],[k*.011,NUT,.109],r))
}
}
