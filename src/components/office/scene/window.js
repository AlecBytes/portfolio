import * as T from 'three-office'
import {cutWalnut,drawWalnut,layOut,oiled,shadeWalnut} from './walnut.js'
import {buildSoftShade} from './softShade.js'
// A black aluminum window with four panes, and its walnut sill. Everything is in the space of the window
// wall, where x runs toward the open side of the room and z into it. The face of the wall is at WALL.
//
// From the wall to the glass, the frame steps back five times: a casing that stands proud of the wall, a
// narrow dark channel, the sash, a sloped bead around each pane and a rubber seal.
const WALL=.065,GLASS=-.006,MIDDLE=.58,HALF=1.375,LOW=1.06,HIGH=3.395
// How far in from the outside of the casing the sash ends, half the width of the dividers between the
// panes, and how far the bead and the seal reach over each pane.
const SASH=.084,BAR=.013,TRIM=.015,ACROSS=2.45
const sides=[[MIDDLE-HALF+SASH,MIDDLE-BAR],[MIDDLE+BAR,MIDDLE+HALF-SASH]],rows=[[LOW+SASH,ACROSS-BAR],[ACROSS+BAR,HIGH-SASH]]
const cells=sides.flatMap(([left,right])=>rows.map(([low,high])=>[left,right,low,high]))
// The glass of each pane: its left, right, low and high edges. lighting.js shines the sun and moon through
// them. Left there is world -z.
export const panes=cells.map(([left,right,low,high])=>[left+TRIM,right-TRIM,low+TRIM,high-TRIM])

// Cross sections, as [in from the edge, height off the wall's middle, how round the corner is, how light].
// The tone belongs to the stretch that starts there. Deep, hidden places are drawn darker.
const FRONT=1,EDGE=2.5
const casing=[[0,.05,0,.7],[0,.118,.009,FRONT],[.048,.118,.007,.8],[.048,.046,0,.16],[.058,.046,0,.5],[.058,.072,.004,FRONT],[SASH,.072,.006,.62],[SASH,.02,0,.4]]
const divider=[[-BAR,.02,0,.62],[-BAR,.066,.005,FRONT],[BAR,.066,.005,.62],[BAR,.02,0,.4]]
const bead=[[0,.036,0,.8],[.003,.036,.002,.72],[.009,.014,0,.12],[TRIM,.011,.002,.1],[TRIM,GLASS-.004,0,.1]]

// Rounds the corners of a cross section, and works out which way each point faces.
function round(corners){
 const out=[]
 let run=0,last=null
 const put=(i,z,ni,nz,tone)=>{if(last)run+=Math.hypot(i-last[0],z-last[1]);last=[i,z];out.push({i,z,ni,nz,tone,run})}
 const way=(a,b)=>{const di=b[0]-a[0],dz=b[1]-a[1],long=Math.hypot(di,dz);return [di/long,dz/long]}
 corners.forEach((corner,n)=>{
  const [i,z,r,tone]=corner,before=n&&way(corners[n-1],corner),after=n<corners.length-1&&way(corner,corners[n+1])
  if(!before||!after){const [di,dz]=before||after;put(i,z,-dz,di,before?corners[n-1][3]:tone);return}
  const earlier=corners[n-1][3]
  if(!r){put(i,z,-before[1],before[0],earlier);put(i,z,-after[1],after[0],tone);return}
  const from=Math.atan2(before[0],-before[1]),turn=Math.atan2(before[0]*after[1]-before[1]*after[0],before[0]*after[0]+before[1]*after[1])
  // The middle of the arc is the same distance from both sides.
  const back=r*Math.tan(Math.abs(turn)/2),s=Math.sign(turn)
  const ci=i-before[0]*back-before[1]*r*s,cz=z-before[1]*back+before[0]*r*s
  for(let k=0;k<=4;k++){
   const a=from+turn*k/4,ni=Math.cos(a),nz=Math.sin(a)
   // Powder coat is thinner on an edge, so it looks lighter there.
   put(ci-s*r*ni,cz-s*r*nz,ni,nz,k===0?earlier:k===4?tone:EDGE*Math.max(earlier,tone))
  }
 })
 return out
}

// All the metal is one shape. Each length ends in a fine groove, where it meets the next. calm is how light
// each part is from afar.
function buildMetal(){
 const at=[],normal=[],uv=[],tint=[],calm=[],index=[],GROOVE=.0022
 // place turns a distance in and a distance along into x and y. ends gives where the length starts and
 // stops for a distance in. toward is the direction of in, as [x, y].
 function extrude(section,place,ends,[dx,dy]){
  const first=at.length/3,n=section.length
  for(const k of [0,1,2,3])for(const {i,z,ni,nz,tone,run} of section){
   const isCut=k===0||k===3,sink=isCut?GROOVE:0,deep=i-ni*sink,[from,to]=ends(deep)
   const along=[from,from+GROOVE,to-GROOVE,to][k],[x,y]=place(deep,along),light=isCut?tone*.25:tone
   at.push(x,y,z-nz*sink);normal.push(ni*dx,ni*dy,nz);uv.push(along*3,run*3);tint.push(light,light,light);calm.push(.5+.5*Math.min(tone,1))
  }
  // Which way the triangles turn depends on the side of the window.
  const a=place(0,0),b=place(1,0),c=place(0,1),isFlipped=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0
  for(let k=0;k<3;k++)for(let j=0;j<n-1;j++){
   const p=first+k*n+j,q=p+n
   index.push(...(isFlipped?[p,q,p+1,q,q+1,p+1]:[p,p+1,q,q,p+1,q+1]))
  }
 }
 // Four lengths, cut at 45 degrees where they meet.
 function frame(section,left,right,low,high){
  extrude(section,(i,t)=>[left+i,t],i=>[low+i,high-i],[1,0])
  extrude(section,(i,t)=>[right-i,t],i=>[low+i,high-i],[-1,0])
  extrude(section,(i,t)=>[t,low+i],i=>[left+i,right-i],[0,1])
  extrude(section,(i,t)=>[t,high-i],i=>[left+i,right-i],[0,-1])
 }
 frame(round(casing),MIDDLE-HALF,MIDDLE+HALF,LOW,HIGH)
 const bar=round(divider)
 extrude(bar,(i,t)=>[MIDDLE+i,t],()=>[LOW+SASH,HIGH-SASH],[1,0])
 // The upright runs through, and the crossbar meets it from both sides.
 for(const [left,right] of sides)extrude(bar,(i,t)=>[t,ACROSS+i],()=>[left,right],[0,1])
 const rim=round(bead)
 for(const cell of cells)frame(rim,...cell)
 const shape=new T.BufferGeometry()
 for(const [name,values,size] of [['position',at,3],['normal',normal,3],['uv',uv,2],['color',tint,3],['calm',calm,1]])shape.setAttribute(name,new T.Float32BufferAttribute(values,size))
 shape.setIndex(index)
 return shape
}

// The four panes as one shape. uv is the distance from the middle of a pane, and uv1 half its size.
function buildPanes(){
 const at=[],uv=[],half=[],index=[]
 for(const [left,right,low,high] of panes){
  const first=at.length/3,w=(right-left)/2,h=(high-low)/2
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){at.push(left+w+i*w,low+h+j*h,GLASS);uv.push(i*w,j*h);half.push(w,h)}
  index.push(first,first+1,first+2,first,first+2,first+3)
 }
 const shape=new T.BufferGeometry()
 for(const [name,values,size] of [['position',at,3],['uv',uv,2],['uv1',half,2]])shape.setAttribute(name,new T.Float32BufferAttribute(values,size))
 shape.setIndex(index)
 return shape
}

// Its corners stop short of the putter, which leans on the wall just past the right end.
const sill=layOut({length:2.88,depth:.31,thick:.085,corner:.05,round:.02,wide:1024,at:[MIDDLE,1.1,.145],log:203.4,isRight:true,boards:[[.31,.12,.29,.005]]})

// Returns a function that sets the reflections in the glass and the detail of the frame. yaw and pitch are
// the camera's, and pixels is how many the screen shows for a unit of the room.
export function buildWindow(side,{obj,texture,anisotropy}){
 // Powder coat is slightly uneven up close.
 const [grit,{map:coat}]=texture(128,128),image=grit.createImageData(128,128)
 let seed=11
 for(let i=0;i<image.data.length;i+=4){seed=seed*16807%2147483647;const v=96+64*seed/2147483647;image.data.set([v,v,v,255],i)}
 grit.putImageData(image,0,0)
 coat.wrapS=coat.wrapT=T.RepeatWrapping;coat.colorSpace=T.NoColorSpace;coat.anisotropy=anisotropy
 const metal=new T.MeshStandardMaterial({color:'#3b3c45',vertexColors:true,roughness:.46,metalness:.3,bumpMap:coat,bumpScale:.35})
 // From afar the edges and grooves are thinner than a pixel and would break up into dashes. There every
 // part takes a plain tone and is lit almost like the front. The detail fades in on the way closer.
 const fine={value:0}
 metal.onBeforeCompile=shader=>{
  shader.uniforms.fine=fine
  shader.vertexShader='uniform float fine;attribute float calm;\n'+shader.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(mix(vec3(objectNormal.xy*.3,abs(objectNormal.z)+.6),objectNormal,fine));')
   .replace('#include <color_vertex>','#include <color_vertex>\nvColor=mix(vec3(calm),vColor,fine);')
 }
 obj(side,buildMetal(),metal,0,0,0)

 const [paint,{map}]=texture(sill.wide,sill.tall,{willReadFrequently:true}),[x,,z]=sill.at
 drawWalnut(paint,sill)
 shadeWalnut(paint,sill,[[MIDDLE,.03,2*HALF+.01,.18,0]],x-sill.length/2,z-sill.depth/2,[[.1,.5,.01],[.03,.75,.002]])
 map.anisotropy=anisotropy
 obj(side,cutWalnut([sill],sill.wide,sill.tall),oiled(map),0,0,0)

 buildSoftShade(side,WALL+.0015,[
  ...[MIDDLE-HALF,MIDDLE+HALF].map(x=>({left:x-.02,right:x+.02,low:1.1,high:HIGH+.01,soft:.05,strength:.6})),
  {left:MIDDLE-HALF,right:MIDDLE+HALF,low:HIGH-.03,high:HIGH+.012,soft:.04,strength:.45},
  {left:MIDDLE-1.42,right:MIDDLE+1.42,low:.93,high:1.05,soft:.1,strength:.62},
 ],{obj,texture})

 // The glass adds a little light and takes almost none away. It follows the view ray back into the room to
 // where the monitor, the sign and the shelf lights are, so they move across it as the room turns.
 const uniforms={ray:{value:new T.Vector3()},glow:{value:0},day:{value:0},sky:{value:new T.Color()}}
 const glass=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,premultipliedAlpha:true,
  vertexShader:'attribute vec2 uv1;varying vec2 at,inside,size;void main(){at=position.xy;inside=uv;size=uv1;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
varying vec2 at,inside,size;
uniform vec3 ray,sky;
uniform float glow,day;
// 1 inside a box, fading out over soft.
float box(vec2 p,vec2 middle,vec2 reach,float soft){
 vec2 d=smoothstep(reach+soft,reach-soft,abs(p-middle));
 return d.x*d.y;
}
void main(){
 // Glass mirrors more at a shallow angle.
 float mirror=.045+.5*pow(1.-abs(ray.z),3.);
 vec3 light=vec3(0.);
 if(ray.x<-.02){
  // Where the mirrored ray meets the back wall. It drops less than a real one, or the upper panes would
  // show only the desk.
  float far=(at.x+2.245)/-ray.x;
  vec2 p=vec2(3.+ray.z*far,at.y+.5*ray.y*far);
  light+=vec3(.42,.5,.95)*box(p,vec2(-.67,2.),vec2(1.3,.42),.22);
  light+=vec3(.85,.35,1.)*box(p,vec2(-.77,3.),vec2(1.,.12),.3);
  light+=vec3(1.,.62,.34)*box(p,vec2(-2.6,2.6),vec2(.3,.2),.4);
  light*=glow*.8;
 }
 // Broad, soft streaks that slide as the view turns.
 float slide=at.x*.8+at.y*.55-ray.x*2.6+ray.y*1.4;
 float streak=smoothstep(.0,.5,sin(slide*2.1))*smoothstep(1.,.2,sin(slide*2.1+.9))+.5*smoothstep(.86,1.,sin(slide*2.1+2.4));
 light+=(sky*day*.15+vec3(.3,.32,.5)*glow*.12)*streak;
 // The frame shades the edge of each pane, most of all from above.
 vec2 edge=size-abs(inside);
 float above=size.y-inside.y;
 float shade=.34*exp(-above/.055)+.2*exp(-edge.x/.03)+.12*exp(-edge.y/.02);
 gl_FragColor=vec4(light*mirror,shade);
 #include <colorspace_fragment>
}`})
 const mesh=obj(side,buildPanes(),glass,0,0,0)
 mesh.castShadow=mesh.receiveShadow=false;mesh.raycast=()=>{}
 // In front of the rain.
 mesh.renderOrder=1
 return function glaze(look,yaw,pitch,pixels){
  fine.value=T.MathUtils.smoothstep(pixels,140,420)
  uniforms.ray.value.set(-Math.cos(yaw)*Math.cos(pitch),-Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch))
  uniforms.glow.value=look.glow;uniforms.day.value=Math.min(1,look.sunLevel/11);uniforms.sky.value.copy(look.horizon)
 }
}
