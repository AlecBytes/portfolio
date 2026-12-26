import * as T from 'three-office'
// A solid American black walnut desktop, glued up from wide boards. Every board is cut from its own log,
// and the grain on the top, the edges and the ends is worked out from the rings of that log, so it lines
// up around the corners. It is drawn once in code, so there is no picture to download.
const LENGTH=4.76,DEPTH=1.87,THICK=.15,CORNER=.075,ROUND=.022
// The picture holds the top with the back and front edges folded flat, and below it the end grain with a
// margin above and below. PX and END are pixels per unit in the two parts.
const WIDE=2048,PX=WIDE/LENGTH,FLAT=Math.floor((DEPTH+2*THICK)*PX),END=WIDE/DEPTH,MARGIN=.025
const TALL=FLAT+Math.ceil((THICK+2*MARGIN)*END)
// Where each board ends, counted from the back, how far its log's heart lies from its middle and below
// its top, and how light it is.
const BOARDS=[[.38,.07,.34,-.02],[.84,-.33,.52,.035],[1.21,.05,.27,-.015],[DEPTH,-.42,.44,.015]]
const TONES=['#1f100b','#3d2217','#5d3722','#7b4d30','#99683f'].map(color=>new T.Color(color).convertLinearToSRGB())

// The same grain every time, so the poster matches the live scene.
let seed=73
const random=()=>(seed=seed*16807%2147483647)/2147483647

// Smooth noise from 0 to 1.
const table=new Float32Array(4096)
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v)
 const left=i&63,right=i+1&63,high=(j&63)<<6,low=(j+1&63)<<6
 return (table[left+high]*(1-a)+table[right+high]*a)*(1-b)+(table[left+low]*(1-a)+table[right+low]*a)*b
}
// How light the wood is, from 0 to 1, at x along the desk, z from its back edge and y below its top.
// depth is how strongly its rings show.
function grain(x,z,y,depth){
 let n=0;while(n<BOARDS.length-1&&z>BOARDS[n][0])n++
 const [end,heart,below,tone]=BOARDS[n],start=n?BOARDS[n-1][0]:0,own=n*17.3,across=z*1.7+own
 // The log tapers and wanders, which draws the long arches.
 const side=z-(start+end)/2-heart+.11*(noise(x*.62+own,across)-.5)+.022*(noise(x*2.1+own,z*7)-.5)
 const deep=below-y+.075*(x-LENGTH/2)*(n%2?1:-1)+.16*(noise(x*.45+own,3.5)-.5)
 const radius=Math.sqrt(side*side+deep*deep)
 const ring=radius*38+1.6*noise(radius*7+own,x*.3),part=ring-Math.floor(ring)
 // Each ring darkens slowly and ends in a sharp line.
 const line=part<.86?(part/.86)**2.4:(1-part)/.14
 const bold=depth*(.3+.7*noise(x*.7+own,across*2.3))
 const streak=noise(x*.4+own,radius*13)-.5,fiber=noise(x*2.6+own,(z+y)*95)-.5
 return .57+tone-bold*line+.42*streak+.13*fiber
}
// Works out the tones at w by h points and stretches them over the width of the picture.
function fill(paint,top,tall,w,h,light){
 const small=document.createElement('canvas');small.width=w;small.height=h
 const ink=small.getContext('2d',{willReadFrequently:true}),image=ink.createImageData(w,h),{data}=image
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){
  const place=T.MathUtils.clamp(light((k+.5)/w,(j+.5)/h),0,.999)*(TONES.length-1),n=Math.floor(place),mix=place-n,from=TONES[n],to=TONES[n+1]
  data[i]=255*(from.r+(to.r-from.r)*mix);data[i+1]=255*(from.g+(to.g-from.g)*mix);data[i+2]=255*(from.b+(to.b-from.b)*mix);data[i+3]=255
 }
 ink.putImageData(image,0,0)
 paint.drawImage(small,0,top,WIDE,tall)
}
function drawWood(paint){
 seed=73;for(let i=0;i<table.length;i++)table[i]=random()
 // Grain runs along the desk, so it needs fewer points that way than across.
 fill(paint,0,FLAT,256,FLAT,(u,v)=>{
  const z=v*FLAT/PX-THICK,inside=T.MathUtils.clamp(z,0,DEPTH)
  return grain(u*LENGTH,inside,Math.abs(z-inside),.3)
 })
 // Short pores follow the grain, most of them dark.
 for(const [color,count,width] of [['rgba(24,10,6,.2)',9000,.8],['rgba(18,7,4,.24)',1600,1.1],['rgba(190,132,86,.1)',2600,1]]){
  paint.strokeStyle=color;paint.lineWidth=width;paint.beginPath()
  for(let i=0;i<count;i++){
   const x=random()*WIDE,y=random()*FLAT,long=5+40*random()**2
   paint.moveTo(x,y);paint.lineTo(x+long,y+(random()-.5)*1.2)
  }
  paint.stroke()
 }
 // The ends cut across the rings and soak up more oil, so they are a little darker and calmer. That
 // fades out around the corners, where they meet the long edges.
 const tall=TALL-FLAT
 fill(paint,FLAT,tall,768,Math.round(tall/2),(u,v)=>{
  const y=v*tall/END-MARGIN,z=u*DEPTH,edge=z<DEPTH/2?0:DEPTH,k=T.MathUtils.smoothstep(Math.abs(z-edge),CORNER*.3,CORNER*1.6)
  return grain(CORNER*.3,edge+(z-edge)*k,y,.3-.1*k)+k*(.07*(noise(u*420,y*9)-.5)-.06)
 })
 paint.fillStyle='rgba(16,6,3,.3)'
 for(let i=0;i<7000;i++){const size=.8+1.1*random();paint.fillRect(random()*WIDE,FLAT+random()*tall,size,size)}
 // Sanding leaves the rounded top edges a little paler, so they catch whatever light there is.
 for(const [y,scale] of [[THICK*PX,PX],[(THICK+DEPTH)*PX,PX],[FLAT+(MARGIN+ROUND*.4)*END,END]])for(const [width,alpha] of [[.024,.12],[.011,.16]]){
  paint.fillStyle=`rgba(236,178,128,${alpha})`;paint.fillRect(0,y-width*scale/2,WIDE,width*scale)
 }
}
// Shade where things touch the desk: wide and soft, then close and dark. x0 and z0 are the back left
// corner of the desk in the room.
function shade(paint,resting,x0,z0){
 const AWAY=4*WIDE
 paint.save();paint.beginPath();paint.rect(0,THICK*PX,WIDE,DEPTH*PX);paint.clip()
 for(const [blur,alpha,grow] of [[.24,.5,.02],[.05,.7,.004]]){
  // Only the shadow lands on the picture. The shape itself is drawn far to the left of it.
  paint.shadowBlur=blur*PX;paint.shadowColor=`rgba(12,4,4,${alpha})`;paint.shadowOffsetX=AWAY
  for(const [x,z,w,d,r,turn=0] of resting){
   paint.save();paint.translate((x-x0)*PX-AWAY,(z-z0+THICK)*PX);paint.rotate(-turn);paint.scale(PX,PX)
   paint.beginPath();paint.roundRect(-w/2-grow,-d/2-grow,w+2*grow,d+2*grow,r+grow);paint.fill();paint.restore()
  }
 }
 paint.restore()
}

// A slab with rounded corners, and edges rounded over at the top and bottom. Its top is at y=0.
function slab(){
 const at=[],normal=[],uv=[],index=[],rim=[],STEPS=5,quarter=Math.PI/2
 const point=(x,y,z,nx,ny,nz,u,row)=>{at.push(x,y,z);normal.push(nx,ny,nz);uv.push(u,1-row/TALL);return at.length/3-1}
 const along=x=>(x+LENGTH/2)/LENGTH,across=z=>(z+DEPTH/2)/DEPTH,folded=z=>(z+DEPTH/2+THICK)*PX
 // The long edges carry the grain on from the top. The corners join it gradually, so it meets the ends.
 const hang=(z,drop,s)=>folded(s*DEPTH/2+(z-s*DEPTH/2)*Math.max(0,1-drop/ROUND)+s*drop)
 // From the top down: how far in from the edge, how far below the top, and how much it faces out and up.
 const rows=[]
 for(let i=0;i<=STEPS;i++){const out=Math.sin(i/STEPS*quarter),up=Math.cos(i/STEPS*quarter);rows.push([ROUND*(1-out),ROUND*(1-up),out,up])}
 for(let i=STEPS;i>=0;i--){const [inset,drop,out,up]=rows[i];rows.push([inset,THICK-drop,out,-up])}
 // The front, right, back and left edges. Each reaches halfway around the corners at both of its ends.
 for(let side=0;side<4;side++){
  const facing=quarter*(1-side),first=at.length/3
  for(const end of [1,-1]){
   const corner=facing+end*quarter/2,cx=(LENGTH/2-CORNER)*Math.sign(Math.cos(corner)),cz=(DEPTH/2-CORNER)*Math.sign(Math.sin(corner))
   for(let i=0;i<=STEPS;i++){
    const angle=(end>0?corner:facing)-i/STEPS*quarter/2,cos=Math.cos(angle),sin=Math.sin(angle)
    for(const [inset,drop,out,up] of rows){
     const x=cx+(CORNER-inset)*cos,z=cz+(CORNER-inset)*sin
     const [u,row]=side%2?[across(z),FLAT+(MARGIN+drop)*END]:[along(x),hang(z,drop,side?-1:1)]
     point(x,-drop,z,cos*out,up,sin*out,u,row)
    }
    rim.push([cx+(CORNER-ROUND)*cos,cz+(CORNER-ROUND)*sin])
   }
  }
  const tall=rows.length
  for(let i=0;i<2*STEPS+1;i++)for(let j=0;j<tall-1;j++){
   const a=first+i*tall+j,b=a+tall
   index.push(a,a+1,b,b,a+1,b+1)
  }
 }
 // The flat top and bottom.
 for(const up of [1,-1]){
  const put=(x,z)=>point(x,up>0?0:-THICK,z,0,up,0,along(x),folded(z)),middle=put(0,0),ring=rim.map(([x,z])=>put(x,z))
  ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length];index.push(...(up>0?[middle,a,b]:[middle,b,a]))})
 }
 const shape=new T.BufferGeometry()
 for(const [name,values,size] of [['position',at,3],['normal',normal,3],['uv',uv,2]])shape.setAttribute(name,new T.Float32BufferAttribute(values,size))
 shape.setIndex(index)
 return shape
}

// x and z are the middle of the desk, and y is the height of its top. resting lists what stands on it:
// the middle, width, depth and corner radius of each thing, and how far it turns.
export function buildDesk(scene,x,y,z,resting,{obj,texture,anisotropy}){
 const [paint,{map}]=texture(WIDE,TALL,{willReadFrequently:true})
 drawWood(paint);shade(paint,resting,x-LENGTH/2,z-DEPTH/2)
 map.anisotropy=anisotropy
 // Satin oil. The same picture presses the rings and the pores in a little. The color is
 // over 1 so that lighting.js brightens the wood at night. Keep the roughness above .35, or the drawn
 // reflections there turn the whole top gray.
 return obj(scene,slab(),new T.MeshStandardMaterial({map,color:new T.Color(1.25,1.25,1.25),bumpMap:map,roughness:.42}),x,y,z)
}
