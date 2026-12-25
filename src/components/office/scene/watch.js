import * as T from 'three-office'
// A brushed-steel watch on a small walnut stand. Its hands show the room's time, and clicking it
// opens the time panel. Returns a function that turns the hands.
export function buildWatch(watch,{obj,box,cyl,group,texture,printed,wood,strap}){
const pi=Math.PI
box(watch,wood,0,-.165,0,.36,.05,.305)
const steel=new T.MeshStandardMaterial({color:0xe3e6f2,metalness:.32,roughness:.3})
const brushed=new T.MeshStandardMaterial({color:0xa6adbf,metalness:.23,roughness:.54})
cyl(watch,strap,0,0,0,.125,.165).rotation.z=pi/2
for(let i=3;i<25;i++){
 const a=i*pi/14
 const link=group(watch,0,.134*Math.sin(a),.134*Math.cos(a))
 link.rotation.x=-a
 for(let j of [-1,1])box(link,steel,j*.046,0,0,.024,.028,.013)
 box(link,brushed,0,.006,0,.063,.028,.015)
}
const dial=group(watch,0,.046,.136)
dial.rotation.x=-.35
for(let s of [-1,1])for(let j of [-1,1])box(dial,steel,j*.067,s*.096,-.012,.02,.066,.034)
cyl(dial,steel,0,0,0,.117,.033).rotation.x=pi/2
cyl(dial,steel,.12,0,0,.013,.019).rotation.z=pi/2
obj(dial,new T.TorusGeometry(.107,.009,8,48),steel,0,0,.016)
const [face,{map}]=texture(256,256)
face.translate(128,128)
obj(dial,new T.CircleGeometry(.099,48),printed(map),0,0,.019)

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
