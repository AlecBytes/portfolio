import * as T from 'three-office'
// A graphite Logitech MX Master 3S for the right hand, wheel end toward -Z and thumb rest toward -X.
// It is built in millimeters at the same scale as the POP Mouse, with y=0 on the desk mat and the
// scroll wheel at x=0. Its paint is bluish so that it looks grey under the warm desk lamp.
export function buildMasterMouse(mouse,{obj,group,texture}){
const pi=Math.PI,SIDES=14,FINE=4,RINGS=40,FRONT=-62,LENGTH=124,W=1120,H=744
const body=group(mouse,0,-.0375,0);body.scale.setScalar(.00286)
// Front to back: [z, top height, top left edge, thumb rest edge, right edge, underside height].
const stations=[
 [-62,18,-19,-16,19,12],[-60,19.5,-23.5,-20,24,10],[-55,23,-26,-23,27,6],[-45,30,-26,-23,28,1],
 [-33,37,-26,-24,28.5,0],[-24,41.5,-26,-30,29.5,0],[-15,45,-26,-40,31,0],[-6,48,-26,-46,32,0],
 [8,50.5,-26,-49,32.7,0],[20,51,-25.5,-50.5,32.7,0],[30,48.5,-24,-50.5,32,0],[38,44.5,-21,-45.5,30.5,1],
 [46,39,-17,-37,27,4],[54,31.5,-11.5,-24.5,19.5,10],[59,26,-7,-14,11,15],[62,22,-3,-5,2,19],
]
const slope=(i,k)=>{const a=stations[Math.max(0,i-1)],b=stations[Math.min(stations.length-1,i+1)];return (b[k]-a[k])/(b[0]-a[0])}
function station(z){
 let i=0
 while(i<stations.length-2&&z>stations[i+1][0])i++
 const a=stations[i],b=stations[i+1],d=b[0]-a[0],t=(z-a[0])/d,u=t*t*(3-2*t)
 return a.map((v,k)=>v+(b[k]-v)*u+d*(t*(1-t)**2*slope(i,k)-t*t*(1-t)*slope(i+1,k)))
}
// The outline at z, from the right side of the base (s=0) over the top to the thumb side (s=SIDES).
function outline(z){
 const [,top,left,rest,right,base]=station(z),h=top-base,w=left-rest
 // Tighten the curves where the back narrows to a tip, so that the outline never folds over.
 const n=Math.min(1,(right-rest)/45)
 const points=[[right-7*n,0],[right-1.5*n,.12],[right,.3],[right-2.5*n,.55],[right-9*n,.78],[(right+left)/2,.94],[left+8*n,1],[left+1.5*n,.965],[left-.5*n,.87],[left-.5*n-.12*w,.62],[left-.45*w,.36],[left-.82*w,.17],[rest,.08],[rest+n,.02],[rest+7*n,0]]
 return s=>{
  const i=Math.min(SIDES-1,Math.floor(s)),t=s-i,p=j=>points[Math.max(0,Math.min(SIDES,j))]
  const mix=k=>{const [a,b,c,d]=[p(i-1)[k],p(i)[k],p(i+1)[k],p(i+2)[k]];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))}
  return [mix(0),base+h*mix(1)]
 }
}

const vertices=[],uv=[],index=[],COUNT=SIDES*FINE+1
function ring(z,open=true){
 const at=outline(z),[,top,,,,base]=station(z)
 // The front edge runs back toward the right.
 const skew=.2*Math.max(0,(-45-z)/17)
 for(let j=0;j<COUNT;j++){
  const [x,y]=open?at(j/FINE):[0,(top+base)/2]
  vertices.push(x,y,z+skew*(x+20));uv.push(j/(COUNT-1),1-(z-FRONT)/LENGTH)
 }
}
const rows=Array.from({length:RINGS+1},(_,i)=>FRONT+LENGTH*(.5-.5*Math.cos(i/RINGS*pi)))
for(const z of rows)ring(z)
// Close both ends, with a crisp front edge and a rounded back.
ring(rows[RINGS],false);ring(rows[0],false);ring(rows[0])
const join=(a,b)=>{for(let j=0;j<COUNT-1;j++){const p=a*COUNT+j,q=b*COUNT+j;index.push(p,p+1,q,p+1,q+1,q)}}
for(let i=0;i<=RINGS;i++)join(i,i+1)
join(RINGS+2,RINGS+3)
const shell=new T.BufferGeometry()
shell.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
shell.setIndex(index);shell.computeVertexNormals()

// Everything printed or grooved is drawn on the unrolled shell: s across, z down.
{
 const [paint,{map}]=texture(W,H),X=s=>s/SIDES*W,Y=z=>(z-FRONT)/LENGTH*H
 const across=(x,z)=>{const at=outline(z);let s=2;while(s<8&&at(s)[0]>x)s+=.02;return s}
 // Without a width, the shape is filled.
 const trace=(points,color,width)=>{
  paint.beginPath();for(const [s,z] of points)paint.lineTo(X(s),Y(z))
  if(width){paint.strokeStyle=color;paint.lineWidth=width;paint.stroke()}else{paint.fillStyle=color;paint.fill()}
 }
 // Points given as [x,z] on the top, with extra steps so that lines stay straight on the curve.
 const over=points=>points.flatMap(([x,z],i)=>{
  const [a,b]=points[i-1]||[x,z]
  return [.25,.5,.75,1].map(t=>[across(a+(x-a)*t,b+(z-b)*t),b+(z-b)*t])
 })
 const seam='#0d1013',light='#667684'
 paint.lineJoin=paint.lineCap='round'
 paint.fillStyle='#4a5762';paint.fillRect(0,0,W,H)
 // Side wall under the buttons, then the band around the back of the base.
 trace([[8.1,-62],[8.1,-14],[10,-24],[14,-24],[14,-62]],'#56646f')
 for(const e of [0,SIDES])trace([[0,16],[.7,30],[1.5,46],[2.6,55],[4,59],[4.6,62],[0,62]].map(([s,z])=>[Math.abs(e-s),z]),light)
 // Waves on the thumb rest and the back.
 for(let i=0;i<6;i++){
  const wave=Array.from({length:13},(_,k)=>[9.9+i*.45-.35*Math.sin(k/12*pi)-k*.09,-13+i*2+k*4.4])
  trace(wave,'rgba(12,16,20,.4)',5);trace(wave.map(([s,z])=>[s+.07,z]),'rgba(150,170,188,.3)',4)
 }
 trace([[8.1,-62],[8.1,-13]],seam,9)
 const groove=points=>trace(over(points),seam,4)
 groove([[-26,-13],[-6.2,-17.5],[-6.2,-49],[7.3,-49],[7.3,-14.6],[26,-9.4],[25.5,-50],[25.5,-61]])
 groove([[.5,-62],[.5,-49]])
 // The scroll wheel's well and the small button behind it.
 trace(over([[-4.6,-47],[5.4,-47],[5.4,-26],[-4.6,-26],[-4.6,-47]]),seam)
 const mode=[[-2.3,-17.5],[3.3,-17.5],[3.3,-9],[-2.3,-9],[-2.3,-17.5]]
 trace(over(mode),light);groove(mode)
 // The recess for the thumb wheel, its status light and the two side buttons.
 trace([[8.55,-9],[8.55,18]],seam,58);trace([[8.55,-9],[8.55,18]],'#3c4751',50)
 trace([[8.5,13],[8.5,17]],'#8dff5a',9)
 for(const [a,b] of [[-8,1.5],[6,15.5]]){trace([[9.45,a],[9.45,b]],seam,30);trace([[9.45,a],[9.45,b]],'#2b343c',20)}
 // One unit is a millimeter here. The shell unrolls from right to left, so the letters are flipped.
 const x=-19,z=-18,unit=X(across(x-2,z)-across(x+2,z))/4
 paint.setTransform(-unit,0,0,H/LENGTH,X(across(x,z)),Y(z))
 paint.fillStyle='#93a5b3';paint.font='600 5.4px "Trebuchet MS", sans-serif';paint.textAlign='center';paint.textBaseline='middle';paint.fillText('logi',0,0)
 map.needsUpdate=true;map.anisotropy=8
 obj(body,shell,new T.MeshStandardMaterial({map,roughness:.55}),0,0,0)
}

// Both wheels are ridged steel with a groove around the middle.
const [steel,{map}]=texture(256,32)
steel.fillStyle='#a3b0bb';steel.fillRect(0,0,256,32)
steel.fillStyle='#3f4a54';for(let i=0;i<32;i++)steel.fillRect(i*8,0,3.5,32)
steel.fillStyle='#b9c5cf';steel.fillRect(0,13,256,6);steel.fillRect(0,0,256,2);steel.fillRect(0,30,256,2)
map.needsUpdate=true;map.anisotropy=8
const metal=new T.MeshStandardMaterial({map,roughness:.3}),roller=new T.CylinderGeometry(1,1,1,32)
// The flat ends use one plain spot of the drawing.
const {normal,uv:spots}=roller.attributes
for(let i=0;i<spots.count;i++)if(Math.abs(normal.getY(i))>.5)spots.setXY(i,.5,.5)
const scroll=obj(body,roller,metal,.5,27.5,-36.5,11,8,11);scroll.rotation.z=pi/2
const thumb=obj(body,roller,metal,-26.8,39.5,-1.5,5,17,5);thumb.rotation.x=pi/2-.27
scroll.castShadow=thumb.castShadow=false
}
