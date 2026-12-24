import * as T from 'three-office'

// Heights are above the desk. The coffee sits just under the lip, because the opening view is low
// enough for a deeper cup to hide it.
const COASTER=.03,COFFEE=.232,LIP=.241
// The room's violet light cools every color, so the greens are mixed warm.
const JADE='#62a847',RIBBONS=3,ROWS=18,RISE=.46

// The same scatter every time, so the poster matches the live scene.
function scatter(seed){
 let n=seed
 return ()=>(n=n*16807%2147483647)/2147483647
}

// A rippled heart, poured in thin rings so that more crema shows than milk.
function pour(paint){
 const random=scatter(41)
 // Turned so the heart points at the opening view.
 paint.translate(256,256);paint.rotate(.96)
 const crema=paint.createRadialGradient(0,0,20,0,0,256)
 for(const [stop,color] of [[0,'#b5682a'],[.5,'#a0521e'],[.8,'#7d3a14'],[.91,'#b8702f'],[.96,'#e0a35c'],[1,'#8a431b']])crema.addColorStop(stop,color)
 paint.fillStyle=crema;paint.fillRect(-370,-370,740,740)
 // Fine bubbles where the crema meets the cup.
 for(let i=0;i<90;i++){
  const a=random()*2*Math.PI,r=222+random()*22
  paint.fillStyle=i%3?'rgba(255,214,150,.4)':'rgba(92,40,14,.4)'
  paint.beginPath();paint.arc(r*Math.cos(a),r*Math.sin(a),1+random()*2.6,0,2*Math.PI);paint.fill()
 }
 // Milk and crema in turn, each heart inside the last. Milk gathers toward the point.
 for(const [size,rise,isMilk] of [[1,0,true],[.83,-13,false],[.67,-17,true],[.51,-27,false],[.36,-29,true]]){
  paint.save();paint.translate(0,rise);paint.scale(size,size)
  paint.fillStyle=isMilk?'#ffeccb':crema
  paint.shadowColor=isMilk?'#d9924c':'transparent';paint.shadowBlur=8
  paint.beginPath();paint.moveTo(0,196)
  paint.bezierCurveTo(-58,132,-196,66,-190,-52)
  paint.bezierCurveTo(-186,-156,-52,-178,0,-92)
  paint.bezierCurveTo(52,-178,186,-156,190,-52)
  paint.bezierCurveTo(196,66,58,132,0,196);paint.fill()
  paint.restore()
 }
}

// One green glaze from lip to foot, paler where it thins at the lip and darker where it pools.
// The top of the picture is the inside.
function glaze(paint){
 const random=scatter(7),coat=paint.createLinearGradient(0,0,0,256)
 for(const [stop,color] of [[0,'#7dbd58'],[.26,'#79ba53'],[.36,JADE],[.62,'#4c9a3a'],[.88,'#357a30'],[1,'#2c6829']])coat.addColorStop(stop,color)
 paint.fillStyle=coat;paint.fillRect(0,0,1024,256)
 for(let i=0;i<260;i++){
  paint.fillStyle=i%3?'rgba(30,72,30,.35)':'rgba(214,240,170,.35)'
  paint.beginPath();paint.arc(random()*1024,random()*256,.6+random()*1.3,0,2*Math.PI);paint.fill()
 }
}

// Returns a function that moves the steam. yaw keeps it facing the camera.
export function buildLatte(parent,x,y,z,{group,obj,texture,wood,brass}){
 const latte=group(parent,x,y,z)
 const turned=(points,material)=>obj(latte,new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),56),material,0,0,0)

 // A dark walnut coaster with a rounded edge and a brass ring let into it.
 turned([[.001,.001],[.2,.001],[.214,.007],[.217,.015],[.213,.024],[.203,COASTER],[.001,COASTER]],new T.MeshStandardMaterial({color:wood,roughness:.5}))
 obj(latte,new T.RingGeometry(.179,.187,64),new T.MeshStandardMaterial({color:brass,roughness:.3}),0,COASTER+.0008,0).rotation.x=-Math.PI/2

 // A round bowl on a small foot. Even spacing keeps the glaze from stretching.
 const [paint,{map}]=texture(1024,256)
 glaze(paint)
 map.wrapS=T.RepeatWrapping
 const profile=new T.CatmullRomCurve3([[.074,COASTER],[.08,.038],[.083,.05],[.122,.068],[.153,.112],[.166,.168],[.17,.225],[.168,LIP],[.161,LIP+.001],[.156,.232],[.152,.21]].map(([r,h])=>new T.Vector3(r,h,0)))
 turned(profile.getSpacedPoints(48).map(p=>[p.x,p.y]),new T.MeshStandardMaterial({map,roughness:.24}))

 const ear=new T.CatmullRomCurve3([[-.155,.2],[-.2,.213],[-.236,.187],[-.236,.142],[-.203,.106],[-.142,.092]].map(([px,py])=>new T.Vector3(px,py,0)))
 obj(latte,new T.TubeGeometry(ear,32,.0155,12),new T.MeshStandardMaterial({color:JADE,roughness:.24}),0,0,0).scale.z=1.35

 const [milk,{map:art}]=texture(512,512)
 pour(milk)
 art.anisotropy=8
 obj(latte,new T.CircleGeometry(.157,56),new T.MeshStandardMaterial({map:art,roughness:.5}),0,COFFEE,0).rotation.x=-Math.PI/2

 // Steam: soft ribbons that are clear at their edges and ends.
 const steam=group(latte,0,COFFEE,0)
 const vapor=new T.MeshBasicMaterial({color:'#e6d9ff',vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
 const ribbons=Array.from({length:RIBBONS},(_,i)=>{
  const shape=new T.PlaneGeometry(1,1,4,ROWS)
  shape.setAttribute('color',new T.BufferAttribute(new Float32Array(shape.attributes.position.count*4).fill(1),4))
  const ribbon=obj(steam,shape,vapor,0,0,0)
  ribbon.receiveShadow=false;ribbon.frustumCulled=false
  // Clicks and taps go to whatever is behind it.
  ribbon.raycast=()=>{}
  return {shape,home:(i-1)*.058,phase:i*2.3,height:RISE*[.8,1,.7][i]}
 })
 return (t,yaw)=>{
  steam.rotation.y=yaw
  for(const {shape,home,phase,height} of ribbons){
   const {position,color}=shape.attributes
   for(let row=0;row<=ROWS;row++){
    const up=row/ROWS
    const sway=home*(1-.35*up)+up*(.045*Math.sin(up*6.5-t*1.05+phase)+.02*Math.sin(up*11-t*1.7+phase*2))
    const wide=.016+.034*up
    // Thicker patches drift upward.
    const dense=.3*Math.sin(Math.PI*up**.7)*(.62+.38*Math.sin(up*8-t*1.3+phase))
    for(let column=0;column<5;column++){
     const i=row*5+column,across=column/2-1
     position.setXYZ(i,sway+across*wide,up*height,0)
     color.setW(i,dense*(1-across*across))
    }
   }
   position.needsUpdate=color.needsUpdate=true
  }
 }
}
