import * as T from 'three-office'
// A 1959 Les Paul in cherry sunburst, front facing +Z and neck up. The origin is the middle of the
// body, against the wall. Sizes keep the real guitar's proportions at 1.8 units to the metre.
export function buildLesPaul(guitar,{obj,box,cyl,rod,group,texture}){
const pi=Math.PI,cream='#ecd8ab',nickel=new T.MeshStandardMaterial({color:'#cfc8bd',roughness:.3,metalness:.35})
const mahogany=new T.MeshStandardMaterial({color:'#6b2320',roughness:.45}),black='#14111a'
const BRIDGE=-.125,NUT=1.005,SCALE=NUT-BRIDGE,BOARD_END=BRIDGE+SCALE*2**(-22/12)
const curves=(start,...rest)=>{
 const shape=new T.Shape();shape.moveTo(...start)
 for(const c of rest)c.length===6?shape.bezierCurveTo(...c):shape.lineTo(...c)
 return shape
}
const extrude=(shape,depth,color,z,parent=guitar)=>obj(parent,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:10}),color,0,0,z)
// Clockwise from the neck joint on the bass side, with the cutaway on the right.
const outline=curves([-.04,.385],
 [-.13,.385,-.235,.37,-.235,.265],[-.235,.19,-.185,.16,-.19,.09],[-.195,.02,-.3,-.02,-.3,-.165],
 [-.3,-.32,-.18,-.395,0,-.395],[.18,-.395,.3,-.32,.3,-.165],[.3,-.02,.195,.02,.19,.09],
 [.187,.14,.225,.17,.232,.225],[.236,.29,.19,.31,.155,.285],[.11,.255,.1,.2,.045,.2],[.045,.385])
const edge=outline.getPoints(10)
if(edge[0].distanceTo(edge.at(-1))<1e-4)edge.pop()
extrude(outline,.074,mahogany,0)
extrude(outline,.013,cream,.074)

// The burst follows the outline: dark cherry at the rim, honey in the middle, with flame across.
const size=512,[paint,{map}]=texture(size,size)
const px=x=>(x/.8+.5)*size,py=y=>(.5-y/.8)*size,middle=-.05
const trace=r=>{paint.beginPath();for(const {x,y} of edge)paint.lineTo(px(x*r),py(middle+(y-middle)*r));paint.closePath()}
const rim=new T.Color('#6d1713'),red=new T.Color('#b8391b'),honey=new T.Color('#f2a93b'),mix=new T.Color()
paint.fillStyle='#6d1713';paint.fillRect(0,0,size,size)
for(let i=0;i<=48;i++){
 const k=i/48
 mix.copy(k<.4?rim:red).lerp(k<.4?red:honey,k<.4?k/.4:(k-.4)/.6)
 paint.fillStyle=`#${mix.getHexString()}`;trace(1-.62*k);paint.fill()
}
for(let i=0;i<46;i++){
 const y=i*size/46,side=i%2
 paint.strokeStyle=side?'rgba(255,214,120,.17)':'rgba(96,24,8,.15)';paint.lineWidth=5+3*Math.sin(i*2.3)
 for(const half of [-1,1]){
  // Bookmatched: the flame mirrors at the centre seam.
  paint.beginPath();paint.moveTo(size/2,y)
  paint.quadraticCurveTo(size/2+half*size*.2,y-13+5*Math.sin(i*1.7),size/2+half*size*.5,y-20-8*Math.sin(i));paint.stroke()
 }
}
map.needsUpdate=true
// Carved top: rings shrink toward the middle while they rise.
{
 const rings=[1,.985,.93,.85,.72,.55,.3,0],n=edge.length,vertices=[],uv=[],index=[]
 rings.forEach((r,j)=>edge.forEach(({x,y},i)=>{
  const X=x*r,Y=middle+(y-middle)*r
  vertices.push(X,Y,.087+.031*(1-r**3.2));uv.push(X/.8+.5,Y/.8+.5)
  if(j){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;index.push(a,b,a+n,b,b+n,a+n)}
 }))
 const carved=new T.BufferGeometry()
 carved.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 carved.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 carved.setIndex(index);carved.computeVertexNormals()
 obj(guitar,carved,new T.MeshStandardMaterial({map,roughness:.32}),0,0,0)
}

// Neck, bound rosewood board, frets and trapezoid inlays.
const quad=(y0,w0,y1,w1)=>curves([-w0,y0],[w0,y0],[w1,y1],[-w1,y1])
extrude(quad(.2,.047,NUT+.02,.036),.07,mahogany,.05)
extrude(quad(BOARD_END,.053,NUT,.041),.018,cream,.118)
const [wood,{map:grain}]=texture(128,1024),fretY=k=>SCALE*(1-2**(-k/12))/(NUT-BOARD_END)*1024
wood.fillStyle='#3a1f1a';wood.fillRect(0,0,128,1024)
wood.fillStyle='#d9e0d2'
for(const k of [3,5,7,9,12,15,17,19,21]){
 const a=fretY(k-1)+7,b=fretY(k)-7,q=(b-a)*.12
 wood.beginPath();wood.moveTo(22,a);wood.lineTo(106,a+q);wood.lineTo(106,b-q);wood.lineTo(22,b);wood.fill()
}
wood.fillStyle='#d8d2c6'
for(let k=1;k<=22;k++)wood.fillRect(0,fretY(k)-2.5,128,5)
grain.needsUpdate=true;grain.anisotropy=8
{
 const board=new T.BufferGeometry()
 board.setAttribute('position',new T.Float32BufferAttribute([-.049,BOARD_END,0,.049,BOARD_END,0,.0375,NUT,0,-.0375,NUT,0],3))
 board.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
 board.setIndex([0,1,2,0,2,3]);board.computeVertexNormals()
 obj(guitar,board,new T.MeshStandardMaterial({map:grain,roughness:.6}),0,0,.1372)
}
box(guitar,cream,0,NUT+.004,.13,.08,.012,.026)

// Headstock, tipped back, with the open-book top.
const head=group(guitar,0,NUT+.01,.12);head.rotation.x=-.28
const face=curves([-.038,0],[-.05,.04,-.078,.05,-.08,.09],[-.094,.29],[-.092,.33,-.05,.335,-.034,.318],[-.02,.305,-.01,.302,0,.316],
 [.01,.302,.02,.305,.034,.318],[.05,.335,.092,.33,.094,.29],[.08,.09],[.078,.05,.05,.04,.038,0])
extrude(face,.026,mahogany,-.026,head)
extrude(face,.004,black,0,head)
const [ink,label]=texture(256,512)
ink.clearRect(0,0,256,512);ink.textAlign='center'
ink.fillStyle='#ecd9a0';ink.font='italic bold 62px Georgia, serif';ink.fillText('Gibson',128,96)
ink.fillStyle='#ecd9a0';ink.font='italic 34px Georgia, serif'
ink.save();ink.translate(140,330);ink.rotate(-pi/2);ink.fillText('Les Paul',0,0);ink.restore()
label.map.needsUpdate=true;label.map.anisotropy=8;label.transparent=true;label.depthWrite=false
const decal=obj(head,new T.PlaneGeometry(.16,.32),label,0,.165,.0052);decal.castShadow=false
extrude(curves([-.014,.012],[.014,.012],[.012,.05,.004,.06,0,.072],[-.004,.06,-.012,.05,-.014,.012]),.003,cream,.0042,head)
for(const s of [-1,1])for(let i=0;i<3;i++){
 const y=.105+i*.075,x=s*(.056+i*.004)
 cyl(head,nickel,x,y,.014,.0085,.024).rotation.x=pi/2
 cyl(head,nickel,s*.1,y,-.014,.005,.045).rotation.z=pi/2
 obj(head,new T.IcosahedronGeometry(1,1),'#cfd9ac',s*.132,y,-.014,.017,.02,.009)
}

// Hardware on the top.
for(const y of [.128,-.052]){
 box(guitar,cream,0,y,.119,.158,.086,.02)
 box(guitar,nickel,0,y,.131,.13,.066,.02)
 for(let i=0;i<6;i++)cyl(guitar,'#8d8780',-.045+i*.018,y+.017,.1415,.0045,.003).rotation.x=pi/2
}
rod(guitar,nickel,[-.082,BRIDGE-.006,.137],[.082,BRIDGE+.006,.137],.0105)
rod(guitar,nickel,[-.092,BRIDGE-.082,.133],[.092,BRIDGE-.082,.133],.0135)
for(const s of [-1,1])for(const y of [BRIDGE+s*.006,BRIDGE-.082])cyl(guitar,nickel,s*.086,y,.128,.013,.028).rotation.x=pi/2
extrude(curves([.056,.185],[.082,.192],[.12,.13,.152,.09,.15,.03],[.148,-.03,.13,-.075,.098,-.098],[.084,-.098],[.084,.08],[.056,.08]),.006,cream,.126)
for(const [x,y] of [[.178,-.125],[.243,-.172],[.13,-.232],[.196,-.272]]){
 cyl(guitar,'#c98f35',x,y,.122,.021,.026,.026).rotation.x=pi/2
 cyl(guitar,'#f0c874',x,y,.1355,.014,.003).rotation.x=pi/2
}
cyl(guitar,cream,-.15,.268,.104,.034,.006).rotation.x=pi/2
rod(guitar,nickel,[-.15,.268,.105],[-.15,.268,.122],.009)
rod(guitar,cream,[-.15,.268,.12],[-.146,.278,.146],.008)
const string=new T.MeshStandardMaterial({color:'#e6dfd2',roughness:.35,metalness:.2})
for(let i=0;i<6;i++){
 const k=i-2.5,r=.0031-.00025*i
 rod(guitar,string,[k*.0205,BRIDGE-.082,.146],[k*.0205,BRIDGE,.1495],r)
 rod(guitar,string,[k*.0205,BRIDGE,.1495],[k*.0135,NUT,.1435],r)
}
}
