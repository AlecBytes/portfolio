import * as T from 'three-office'
// A purple 8BitDo Ultimate 2 Wireless on its charging dock, facing +Z. The origin is the middle of
// the dock's underside. Positions follow a front view 875 units wide, centered on x=478, with the
// desk at y=685. Returns the parts that move: the body, which lifts out of the dock, its sticks, its face
// buttons by letter, and at, which gives a point on its face in the units of the body.
export function buildController(pad,{obj,box,ball,cyl,group,texture}){
const pi=Math.PI,S=.52/875,FACE=.036,X=x=>(x-478)*S,Y=y=>(685-y)*S
const shell=new T.MeshStandardMaterial({color:'#4c32a8',roughness:.42}),gloss=new T.MeshStandardMaterial({color:'#121017',roughness:.2})
// The dock is charcoal, so the purple controller stands out.
const charcoal=new T.MeshStandardMaterial({color:'#2b2b32',roughness:.5})
const rubber=new T.MeshStandardMaterial({color:'#1d1a22',roughness:.65}),glow=new T.MeshBasicMaterial({color:'#dcb8ff'}),white=new T.MeshBasicMaterial({color:'#e4edff'})
const plain=mesh=>{mesh.castShadow=false;return mesh}
// Faces the player, like every button here.
const disc=(parent,color,x,y,z,r,depth,r2)=>{const o=plain(cyl(parent,color,x,y,z,r*S,depth,(r2??r)*S));o.rotation.x=pi/2;return o}

box(pad,charcoal,0,.015,.004,668*S,.03,.142)
const dock=group(pad,0,.004,0),body=group(pad,0,.004,0),sticks=[],buttons={};dock.rotation.x=body.rotation.x=-.3

// Right half, from the top edge around the grip to the arch over the dock.
const half=new T.Path();half.moveTo(X(478),Y(57))
for(const [a,b,c,d,e,f] of [[620,57,740,60,790,85],[860,120,885,250,905,400],[922,520,910,590,870,630],[845,660,812,664,792,630],[745,545,725,450,650,432],[600,425,540,425,478,425]])
 half.bezierCurveTo(X(a),Y(b),X(c),Y(d),X(e),Y(f))
const right=half.getPoints(9),edge=[...right.map(({x,y})=>new T.Vector2(-x,y)),...right.slice(1,-1).reverse()]
obj(body,new T.ExtrudeGeometry(new T.Shape(edge),{depth:.055,bevelEnabled:false}),shell,0,0,-.055)

// Printed on the face: the glow around the sticks, the D-pad's dish, small buttons and lights.
const [paint,{map}]=texture(1024,720)
paint.scale(1024/916,1024/916);paint.translate(-20,-40)
paint.fillStyle='#4c32a8';paint.fillRect(20,40,916,644)
const round=(x,y,r,color)=>{paint.fillStyle=color;paint.beginPath();paint.arc(x,y,r,0,2*pi);paint.fill()}
for(const [x,y] of [[227,155],[597,277]]){
 const light=paint.createRadialGradient(x,y,58,x,y,112)
 light.addColorStop(0,'rgba(226,186,255,.95)');light.addColorStop(.35,'rgba(170,112,255,.45)');light.addColorStop(1,'rgba(120,70,230,0)')
 round(x,y,112,light)
}
const dish=paint.createRadialGradient(355,290,60,355,290,86)
dish.addColorStop(0,'#382384');dish.addColorStop(.85,'#3f2891');dish.addColorStop(1,'rgba(76,50,168,0)')
round(355,290,86,dish)
for(const [x,y] of [[370,102],[597,102],[421,155],[540,155]]){round(x,y,24,'#2c1b66');round(x,y,21,'#5b3fbd')}
round(484,102,33,'#2c1b66')
paint.fillStyle='#2c1b66';paint.beginPath();paint.roundRect(454,204,48,32,14);paint.fill()
paint.fillStyle='#5b3fbd';paint.beginPath();paint.roundRect(457,207,42,26,12);paint.fill()
paint.fillStyle='#22144f'
for(const [x,y,w,h] of [[360,99,20,6],[587,99,20,6],[594,92,6,20],[412,147,18,3],[412,153,18,3],[412,159,18,3],[531,152,18,5],[537,146,5,18]])paint.fillRect(x,y,w,h)
round(481,156,5,'#1a103c')
for(const y of [274,290,306])round(476,y,5.5,y===274?'#e9f2ff':'#1a103c')
map.needsUpdate=true;map.anisotropy=8
{
 // A flat face with a rounded edge.
 const rings=[1,.99,.965,.925,.87,.8,0],n=edge.length,middle=Y(330),vertices=[],uv=[],index=[]
 rings.forEach((r,j)=>edge.forEach((p,i)=>{
  const x=p.x*r,y=middle+(p.y-middle)*r,k=Math.max(0,(r-.8)/.2)
  vertices.push(x,y,FACE*Math.sqrt(1-k*k));uv.push((x/S+458)/916,1-(685-y/S-40)/644)
  if(j){const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;index.push(a,b,a+n,b,b+n,a+n)}
 }))
 const face=new T.BufferGeometry()
 face.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 face.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 face.setIndex(index);face.computeVertexNormals()
 obj(body,face,new T.MeshStandardMaterial({map,roughness:.42}),0,0,0)
}
// Shoulder buttons.
for(const x of [232,724])ball(body,gloss,X(x),Y(86),-.022,96*S,36*S,.03)

for(const [x,y] of [[227,155],[597,277]]){
 const well=group(body,X(x),Y(y),FACE),stick=group(well);sticks.push(stick)
 plain(obj(well,new T.TorusGeometry(62*S,6.5*S,8,40),glow,0,0,.001))
 disc(well,gloss,0,0,.002,57,.005)
 disc(stick,gloss,0,0,.014,34,.026,42)
 const cap=disc(stick,rubber,0,0,.03,51,.012,46);cap.castShadow=true
 plain(obj(stick,new T.TorusGeometry(43*S,8*S,8,32),rubber,0,0,.036))
}
{
 // The D-pad, with a dimple in the middle.
 const L=77*S,W=25*S,points=[[-W,L],[-W,W],[-L,W],[-L,-W],[-W,-W],[-W,-L],[W,-L],[W,-W],[L,-W],[L,W],[W,W],[W,L]].map(p=>new T.Vector2(...p))
 const cross=new T.ExtrudeGeometry(new T.Shape(points),{depth:.008,bevelSize:.0025,bevelThickness:.0025,bevelOffset:-.0025,bevelSegments:2})
 plain(obj(body,cross,gloss,X(355),Y(290),FACE))
 disc(body,rubber,X(355),Y(290),FACE+.0105,16,.001)
}
{
 // Black face buttons with colored letters.
 const [letters,ink]=texture(256,64);letters.clearRect(0,0,256,64)
 letters.font='bold 54px sans-serif';letters.textAlign='center';letters.textBaseline='middle'
 ;[['Y','#ffd21f',734,112],['B','#ff3b45',796,167],['X','#35b4ff',671,162],['A','#45e04f',732,220]].forEach(([letter,color,x,y],i)=>{
  letters.fillStyle=color;letters.fillText(letter,32+i*64,35)
  const button=buttons[letter.toLowerCase()]=group(body,X(x),Y(y),FACE)
  disc(button,gloss,0,0,.004,28,.01,31)
  const plane=new T.PlaneGeometry(46*S,46*S),uv=plane.attributes.uv
  for(let k=0;k<4;k++)uv.setX(k,(i+uv.getX(k))/4)
  plain(obj(button,plane,ink,0,0,.0096))
 })
 ink.transparent=true;ink.depthWrite=false;ink.map.needsUpdate=true;ink.map.anisotropy=8
}
plain(obj(body,new T.TorusGeometry(27*S,4*S,8,32),white,X(484),Y(102),FACE+.001))

// The dock's front plate, with a dark gap around it.
const plate=(grow,x=0,y=685)=>{
 const shape=new T.Shape(),a=grow*S
 shape.moveTo(X(140+x)-a,Y(y));shape.lineTo(X(238)-a,Y(452));shape.quadraticCurveTo(X(262)-a*.7,Y(402)+a,X(318),Y(402)+a)
 shape.lineTo(X(638),Y(402)+a);shape.quadraticCurveTo(X(694)+a*.7,Y(402)+a,X(718)+a,Y(452));shape.lineTo(X(816-x)+a,Y(y))
 return shape
}
plain(obj(dock,new T.ExtrudeGeometry(plate(9,24,628),{depth:.03,bevelEnabled:false}),gloss,0,0,.01))
obj(dock,new T.ExtrudeGeometry(plate(0),{depth:.04,bevelSize:.007,bevelThickness:.009,bevelOffset:-.007,bevelSegments:4}),charcoal,0,0,.012)
{
 const [stamp,logo]=texture(256,64);stamp.clearRect(0,0,256,64)
 stamp.fillStyle='#8f8c9c';stamp.font='bold 46px Georgia, serif';stamp.textAlign='center';stamp.textBaseline='middle';stamp.fillText('8BitDo',128,34)
 logo.transparent=true;logo.depthWrite=false;logo.map.needsUpdate=true
 plain(obj(dock,new T.PlaneGeometry(112*S,28*S),logo,X(478),Y(530),.0615))
}
return {body,sticks,buttons,at:(x,y)=>[X(x),Y(y),FACE]}
}
