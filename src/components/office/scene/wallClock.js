import * as T from 'three-office'
// A round purple clock with green numerals, facing +Z with its back at z=0. It shows the same time as
// the watch, and clicking either one opens the time panel. After sunset the numerals, marks and hands
// light up. By day the marks are deeper, so that sunlight does not bleach them.
const DIAL=.35,SIZE=512,GREEN=['#5fe57b','#93f7a0'],VIOLET=['#c07df5','#d9a6ff']
// How far each hand reaches past the center and behind it, its half width, its height off the wall and
// its colors by day and night.
const HANDS=[[.18,.035,.016,.06,VIOLET],[.275,.04,.011,.066,VIOLET],[.295,.075,.0035,.072,GREEN]]

// Returns a function that turns the hands and sets the glow, from 0 to 1.
export function buildWallClock(clock,{group,obj,cyl,texture,printed}){
 const pi=Math.PI,glowing=[]
 const glow=(material,strength=1)=>{material.transparent=true;material.depthWrite=false;glowing.push([material,strength]);return material}
 obj(clock,new T.CylinderGeometry(DIAL,DIAL,.05,64),'#3b1d63',0,0,.025).rotation.x=pi/2
 obj(clock,new T.TorusGeometry(DIAL+.008,.026,14,72),new T.MeshStandardMaterial({color:'#8245d6',roughness:.3,metalness:.25}),0,0,.045)

 const [face,{map}]=texture(SIZE,SIZE),[light,lit]=texture(SIZE,SIZE)
 function marks(c,isGlow=false){
  const green=GREEN[+isGlow],violet=VIOLET[+isGlow]
  c.save();c.translate(SIZE/2,SIZE/2)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 58px "Trebuchet MS", sans-serif'
  // The last pass keeps the marks crisp on top of their halo.
  for(const blur of isGlow?[40,18,0]:[0]){
   for(let i=0;i<60;i++){
    const isHour=i%5===0
    c.fillStyle=isHour?green:violet;c.shadowColor=isHour?'#2fe05a':'#a044ff';c.shadowBlur=blur
    if(isHour)c.fillRect(-4,-244,8,24)
    else c.fillRect(-1.5,-244,3,12)
    c.rotate(pi/30)
   }
   c.fillStyle=green;c.shadowColor='#2fe05a'
   for(let i=1;i<=12;i++)c.fillText(i,183*Math.sin(i*pi/6),4-183*Math.cos(i*pi/6))
  }
  c.restore()
 }
 const shade=face.createRadialGradient(SIZE/2,SIZE/2,30,SIZE/2,SIZE/2,SIZE/2)
 shade.addColorStop(0,'#4a2578');shade.addColorStop(1,'#29113f')
 face.fillStyle=shade;face.fillRect(0,0,SIZE,SIZE)
 marks(face);marks(light,true)
 for(const drawing of [map,lit.map]){drawing.needsUpdate=true;drawing.anisotropy=8}
 const disk=new T.CircleGeometry(DIAL,64)
 obj(clock,disk,printed(map),0,0,.052)
 obj(clock,disk,glow(lit),0,0,.054)

 const hands=HANDS.map(([reach,tail,half,z,[paint,color]])=>{
  const hand=group(clock,0,0,z)
  // Wider at the tail than at the tip.
  const blade=new T.Shape([[-half,-tail],[half,-tail],[half*.55,reach],[-half*.55,reach]].map(([x,y])=>new T.Vector2(x,y)))
  const shape=new T.ShapeGeometry(blade)
  obj(hand,shape,new T.MeshStandardMaterial({color:paint,roughness:.5}),0,0,0)
  obj(hand,shape,glow(new T.MeshBasicMaterial({color})),0,0,.001)
  const [halo,soft]=texture(64,256),w=half*2+.09,h=reach+tail+.09
  halo.shadowColor=color;halo.shadowBlur=22;halo.shadowOffsetX=200
  halo.fillRect(-200+32-half/w*64,.045/h*256,half*2/w*64,256-.09/h*256)
  soft.map.needsUpdate=true
  obj(hand,new T.PlaneGeometry(w,h),glow(soft,.6),0,(reach-tail)/2,-.002)
  return hand
 })
 cyl(clock,'#8245d6',0,0,.07,.02,.02).rotation.x=pi/2

 return function showClock(hour,second,level){
  hands[0].rotation.z=-hour/12*2*pi
  hands[1].rotation.z=-hour%1*2*pi
  hands[2].rotation.z=-second/60*2*pi
  for(const [material,strength] of glowing){material.opacity=level*strength;material.visible=level>0}
 }
}
