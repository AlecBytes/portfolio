import * as T from 'three-office'
// Alec's Herman Miller Sayl gaming chair in neon green, facing -Z with y=0 on the floor. The seat, back
// and arms are measured in millimeters from photos of the chair: across, up from the top of the seat,
// and back from the column. They are drawn at the scale of the seated figure, whose body is long, so the
// back is a little taller.
const S=.00175,SEAT=.775,AXIS=.2,TALL=1.13
// How far the arm pads stand above the seat. His forearms pass just over them as he gets up, and his hand
// passes just in front of them as he leaves for the putter.
const ARM=140
const V=T.Vector3,at=(x,y,z)=>new V(x*S,SEAT+y*S*(y>0?TALL:1),AXIS+z*S),pi=Math.PI

// The mesh hangs between a line down its middle and a line down each side, both from the bottom up.
const MIDDLE=new T.CatmullRomCurve3([[0,-66,250],[0,0,192],[0,83,142],[0,200,138],[0,340,167],[0,474,195]].map(p=>at(...p)))
const SIDE=new T.CatmullRomCurve3([[295,-20,-15],[284,55,22],[256,130,52],[213,240,93],[178,360,138],[158,480,195]].map(p=>at(...p)))
const middle=new V(),side=new V()
// A point of the mesh. u runs from -1 to 1 across and v from 0 to 1 up.
function mesh(u,v){
 MIDDLE.getPoint(v,middle);SIDE.getPoint(v,side)
 const k=u*u
 return new V(side.x*u,T.MathUtils.lerp(middle.y,side.y,k),T.MathUtils.lerp(middle.z,side.z,k))
}
const STEP=.004
// Points away from the sitter.
function outward(u,v){
 const across=mesh(u+STEP,v).sub(mesh(u-STEP,v)),up=mesh(u,Math.min(1,v+STEP)).sub(mesh(u,Math.max(0,v-STEP)))
 return across.cross(up).normalize()
}

// Collects bars with rounded sections into one shape. Each stop is a point, the way its flat side faces,
// and its width and depth.
function bars(){
 const vertices=[],index=[],along=new V(),across=new V(),facing=new V(),p=new V()
 return {
  add(stops,sides=4){
   const first=vertices.length/3
   stops.forEach(([point,face,width,depth],i)=>{
    along.subVectors(stops[Math.min(i+1,stops.length-1)][0],stops[Math.max(i-1,0)][0]).normalize()
    across.crossVectors(along,face).normalize();facing.crossVectors(across,along)
    for(let j=0;j<sides;j++){
     const a=(j+.5)*2*pi/sides,c=Math.cos(a),s=Math.sin(a)
     p.copy(point).addScaledVector(across,Math.sign(c)*Math.abs(c)**.6*width/2).addScaledVector(facing,Math.sign(s)*Math.abs(s)**.6*depth/2)
     vertices.push(p.x,p.y,p.z)
     if(i){const now=first+i*sides,next=(j+1)%sides;index.push(now+j-sides,now+j,now+next-sides,now+next-sides,now+j,now+next)}
    }
   })
   const last=first+(stops.length-1)*sides
   for(let j=1;j<sides-1;j++)index.push(first,first+j,first+j+1,last,last+j+1,last+j)
  },
  shape(){
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));shape.setIndex(index);shape.computeVertexNormals()
   return shape
  },
 }
}
// Smooth stops through points in millimeters, with the width and depth at each.
function curve(points,face,count=14){
 const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>at(x,y,z)))
 return Array.from({length:count+1},(_,i)=>{
  const t=i/count,f=t*(points.length-1),k=Math.min(points.length-2,Math.floor(f)),[a,b]=[points[k],points[k+1]]
  return [path.getPoint(t),face,T.MathUtils.lerp(a[3],b[3],f-k)*S,T.MathUtils.lerp(a[4],b[4],f-k)*S]
 })
}
// Joins outlines of one size, from the first to the last, and closes both ends.
function loft(rings){
 const vertices=rings.flat(2),index=[],n=rings[0].length,last=(rings.length-1)*n
 for(let j=0;j<n;j++){
  const next=(j+1)%n
  for(let p=0;p<last;p+=n)index.push(p+j,p+n+j,p+next,p+next,p+n+j,p+n+next)
  if(j&&next)index.push(0,j,next,last,last+next,last+j)
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3));shape.setIndex(index);shape.computeVertexNormals()
 return shape
}

export function buildChair(chair,{obj,box,cyl,group}){
const neon=new T.MeshStandardMaterial({color:'#74e01c',roughness:.45}),black=new T.MeshStandardMaterial({color:'#1b1a21',roughness:.5})
const cloth=new T.MeshStandardMaterial({color:'#211f29',roughness:.95}),steel=new T.MeshStandardMaterial({color:'#8d8b98',metalness:.5,roughness:.3})

// The strands. Toward the top the upright ones spread to the corners, and new ones start in the middle.
// The others arch down to the sides.
const web=bars(),strand=(points,width=.0105)=>web.add(points.map(([u,v])=>[mesh(u,v),outward(u,v),width,.012]))
const spread=v=>.55*T.MathUtils.smoothstep(v,.2,1)
for(let k=-12;k<10;k++)for(const s of [-1,1]){
 const from=1-k/10,points=[]
 let low=0
 while(from*(1-spread(low))>1&&low<1)low+=.004
 if(low>.97)continue
 const count=Math.ceil((1-low)*22)+2
 for(let i=0;i<=count;i++){const v=low+(1-low)*i/count;points.push([s*Math.max(0,1-from*(1-spread(v))),v])}
 strand(points)
}
const ARCH=.35
for(let b=1/30;b<.99/(1-ARCH);b+=1/30){
 const inner=b>1?Math.sqrt((1-1/b)/ARCH):0,count=Math.ceil((1-inner)*12)+1
 const half=s=>Array.from({length:count+1},(_,i)=>{const u=inner+(1-inner)*i/count;return [s*u,b*(1-ARCH*u*u)]})
 if(inner){strand(half(1));strand(half(-1))}
 else strand([...half(-1).reverse(),...half(1).slice(1)])
}
// Thicker around the outside. The sides have no frame.
const run=(count,point)=>Array.from({length:count+1},(_,i)=>point(i/count))
for(const s of [-1,1])strand(run(26,t=>[s,t]),.024)
strand(run(24,t=>[2*t-1,0]),.024);strand(run(24,t=>[2*t-1,1]),.036)
obj(chair,web.shape(),neon,0,0,0)

// Solid at the lower corners, where the mesh meets the arms.
for(const s of [-1,1]){
 const layer=way=>run(6,t=>t).map(t=>run(5,k=>{const u=s*(1-(1-k)*.34*(1-t)),v=.24*t;return mesh(u,v).addScaledVector(outward(u,v),way*.01).toArray()}))
 const front=layer(-1),back=layer(1),rings=front.map((row,i)=>[...row,...back[i].toReversed()])
 obj(chair,loft(s<0?rings.toReversed():rings),neon,0,0,0)
}

// Behind the mesh: a Y from the top corners down the middle, and a band around the seat to the arms.
const frame=bars(),behind=new V(0,0,1)
for(const s of [-1,1]){
 frame.add(curve([[s*141,462,212,30,24],[s*118,415,218,38,28],[s*66,315,206,40,30],[s*22,225,196,40,32],[s*15,130,192,38,32],[s*15,40,208,38,32],[s*15,-66,252,38,26]],behind,26),10)
 box(chair,neon,...at(s*139,458,199).toArray(),.05,.06,.03)
}
frame.add(run(28,t=>{
 const a=pi*t,x=Math.cos(a),z=Math.sin(a)
 return [at(x*288,-114+16*z,28+210*z),new V(x,0,z*1.4).normalize(),(62-22*z)*S,26*S]
}),10)

// Each arm: a post that leans forward, and a flat pad.
const outside=new V(1,0,0)
for(const s of [-1,1])frame.add(curve([[s*303,-128,72,82,30],[s*304,-20,46,66,30],[s*303,ARM-85,10,48,28],[s*297,ARM-16,-28,66,34]],outside),10)
obj(chair,frame.shape(),black,0,0,0)
const oval=(x,y,z,w,d,power=.6)=>run(27,t=>t).slice(0,-1).map(t=>{const a=t*2*pi,c=Math.cos(a),n=Math.sin(a);return [x+Math.sign(c)*Math.abs(c)**power*w,y,z+Math.sign(n)*Math.abs(n)**power*d]})
for(const s of [-1,1]){
 const [x,y,z]=at(s*284,ARM,-98).toArray()
 obj(chair,loft([oval(x,y-.052,z,.058,.156),oval(x,y-.03,z,.062,.162),oval(x,y-.028,z,.08,.192),oval(x,y-.008,z,.084,.196),oval(x,y,z,.074,.186)]),black,0,0,0)
}

// The cushion rolls over at the front. Below it are the pan and the tilt.
const cushion=(size,y)=>oval(0,y,.11,.455*size,.34*size,.6).map(([x,h,z])=>[x*(1-.24*T.MathUtils.smoothstep(z,.12,.5)),h-.075*T.MathUtils.smoothstep(-z,-.02,.24)+.012*(x/.455)**2,z])
obj(chair,loft([cushion(.93,.675),cushion(.99,.69),cushion(1,.722),cushion(.975,.75),cushion(.91,.768),cushion(.75,SEAT)]),cloth,0,0,0)
obj(chair,loft([oval(0,.5,.2,.18,.19),oval(0,.56,.2,.2,.215),oval(0,.575,.19,.27,.25),oval(0,.64,.15,.4,.32),oval(0,.69,.14,.42,.33)]),black,0,0,0)

// The controls: a ring on his right and a paddle on his left.
const levers=bars(),front=new V(0,0,1)
levers.add([[at(90,-134,-70),front,.02,.02],[at(214,-134,-70),front,.02,.02]],8)
levers.add([[at(-90,-134,-70),front,.02,.02],[at(-190,-134,-70),front,.02,.02],[at(-215,-134,-72),front,.05,.016],[at(-250,-130,-78),front,.058,.012]],8)
obj(chair,levers.shape(),neon,0,0,0)
obj(chair,new T.TorusGeometry(.036,.011,10,28),neon,...at(240,-134,-70).toArray())

// The column, the five legs and their casters.
cyl(chair,steel,0,.43,AXIS,.03,.2);cyl(chair,black,0,.37,AXIS,.052,.03);cyl(chair,black,0,.27,AXIS,.058,.2,.075)
const legs=bars(),up=new V(0,1,0),ROLL=.062,GROUND=.028
for(let i=0;i<5;i++){
 const a=i*2*pi/5,x=Math.sin(a),z=Math.cos(a),stop=(r,y,width,depth)=>[new V(x*r,y,AXIS+z*r),up,width,depth]
 legs.add([stop(.02,.29,.085,.11),stop(.1,.285,.08,.09),stop(.24,.245,.066,.06),stop(.4,.205,.054,.044),stop(.48,.185,.05,.04),stop(.515,.17,.046,.034)],8)
 const caster=group(chair,x*.52,GROUND+ROLL,AXIS+z*.52);caster.rotation.y=a*2.3+.5
 cyl(caster,black,0,.045,0,.016,.07)
 for(const s of [-1,1]){
  const wheel=cyl(caster,black,s*.025,0,.012,ROLL,.032);wheel.rotation.z=pi/2
  cyl(caster,steel,s*.0415,0,.012,.02,.002).rotation.z=pi/2
 }
}
obj(chair,legs.shape(),black,0,0,0)

// Clicks do not fall through the gaps in the mesh.
const hitArea=box(chair,new T.MeshBasicMaterial({visible:false}),...at(0,220,150).toArray(),.62,.9,.08)
hitArea.castShadow=hitArea.receiveShadow=false
}
