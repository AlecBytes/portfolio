import * as T from 'three-office'
// A 40 mm steel watch lying face up with its bracelet open, 12 o'clock toward -Z. It is built in
// millimeters at the same scale as the keyboard and the mice, with y=0 on the desk pad. Its hands show
// the room's time, and clicking it opens the time panel. Returns a function that turns the hands.
const PITCH=7,LUGS=24
export function buildWatch(watch,{obj,box,cyl,group,texture,printed}){
const pi=Math.PI,body=group(watch);body.scale.setScalar(.00286)
const steel=new T.MeshStandardMaterial({color:'#bcc2d2',metalness:.4,roughness:.26})
const brushed=new T.MeshStandardMaterial({color:'#7f8699',metalness:.35,roughness:.5})
// Gives a side view, z against y, its width along x.
const side=(shape,width,bevel=0)=>new T.ExtrudeGeometry(shape,{depth:width-bevel*2,curveSegments:4,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:2}).translate(0,0,bevel-width/2).rotateY(-pi/2)
const rounded=(length,height,r)=>{
 const shape=new T.Shape(),x=length/2,y=height/2
 shape.moveTo(r-x,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,r-y)
 shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y)
 shape.lineTo(r-x,y);shape.quadraticCurveTo(-x,y,-x,y-r)
 shape.lineTo(-x,r-y);shape.quadraticCurveTo(-x,-y,r-x,-y)
 return shape
}
const turned=(points,color)=>obj(body,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),64),color,0,0,0)

// The case back rests on the pad.
turned([[0,0],[15,0],[16.2,1],[19.3,2.4],[20,3.6],[20,7.4],[19.4,8.6]],brushed)
turned([[19.4,8.6],[19,9.4],[18.2,10.5],[17,10.9],[16.6,10.4],[16.5,9.7]],steel)
cyl(body,steel,22,5.4,0,3.1,4.2).rotation.z=pi/2
const lug=side(new T.Shape([[11,8.2],[17,7.8],[21.5,5.6],[23.6,2.6],[22.8,1.2],[12,2]].map(p=>new T.Vector2(...p))),4.2,.4)

// Each row of the bracelet has two polished links around a brushed one, and narrows toward the clasp.
const rows=[]
for(const [toward,count] of [[pi,8],[0,6]]){
 const half=group(body);half.rotation.y=toward
 for(const s of [-1,1])obj(half,lug,steel,s*12.4,0,0)
 obj(half,side(rounded(6,4,1.2),20),brushed,0,3.8,20.6)
 half.updateMatrix()
 for(let i=0;i<count;i++){
  // The first two rows slope down from the lugs to the pad.
  const width=20-4*i/8,row=new T.Matrix4().makeRotationX([.2,.09][i]??0)
  rows.push([half.matrix.clone().multiply(row.setPosition(0,[3.2,2.1][i]??1.75,LUGS+PITCH*(i+.5))),width])
 }
 // Dark between the links.
 box(half,'#23252e',0,1.2,LUGS+PITCH*(count+1)/2,15,1.6,PITCH*(count-1))
 if(toward)continue
 const clasp=obj(half,side(rounded(27,4.6,1.7),16.6,.5),brushed,0,2.3,LUGS+PITCH*count+13.7)
 for(const z of [-7,7])box(clasp,steel,0,2.32,z,16,.12,.7)
}
const link=side(rounded(PITCH-.5,3.3,1.3),1),at=new T.Matrix4()
for(const [color,parts] of [[brushed,[0]],[steel,[-1,1]]]){
 const links=new T.InstancedMesh(link,color,rows.length*parts.length)
 rows.forEach(([row,width],i)=>parts.forEach((s,j)=>{
  at.makeScale(width*(s?.265:.44),s?1:.94,1).setPosition(s*width*.367,0,0)
  links.setMatrixAt(i*parts.length+j,at.premultiply(row))
 }))
 links.castShadow=links.receiveShadow=true;body.add(links)
}

const [face,{map}]=texture(512,512)
map.anisotropy=8
face.translate(256,256);face.scale(2,2)
const dial=obj(body,new T.CircleGeometry(16.7,48),printed(map),0,9.9,0)
dial.rotation.x=-pi/2;dial.castShadow=false
// At its real size it is a small thing to click.
const hitArea=box(body,new T.MeshBasicMaterial({visible:false}),0,8,7,46,16,190)
hitArea.castShadow=hitArea.receiveShadow=false

let shown=''
return function showTime(hour,second){
 const key=Math.floor(hour*60)+':'+second
 if(key===shown)return
 shown=key
 face.fillStyle='#111117';face.fillRect(-128,-128,256,256)
 face.fillStyle='#f0f2f4'
 for(let i=0;i<12;i++){
  face.fillRect(i%3===0?-5:-3,-120,i%3===0?10:6,26)
  face.rotate(pi/6)
 }
 face.textAlign='center';face.font='bold 20px serif';face.fillText('SEIKO',0,-45)
 face.fillRect(75,-13,30,26)
 face.fillStyle='#101116';face.font='bold 22px sans-serif';face.fillText('6',90,8)
 for(const [turn,length,width] of [[hour/12,73,10],[hour,102,7],[second/60,110,2]]){
  face.save();face.rotate(turn*2*pi);face.fillStyle='#f8f7ec';face.fillRect(-width/2,-length,width,length+14);face.restore()
 }
 map.needsUpdate=true
}
}
