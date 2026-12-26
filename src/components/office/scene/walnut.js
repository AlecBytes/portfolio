import * as T from 'three-office'
// Solid American black walnut, for the desktop, the shelves and the windowsill. Every board is cut from its
// own log, and the grain on the top, the edges and the ends is worked out from the rings of that log, so it
// lines up around the corners. It is drawn once in code, so there is no picture to download.
//
// A plank is a slab with rounded corners and edges:
//  length, depth, thick, corner and round are its size, in the room's units.
//  boards says where each board ends, counted from the back, how far its log's heart lies from its middle
//  and below its top, and how light it is.
//  log is any number, and gives the plank a grain of its own.
//  at is the middle of its top. left and top are its corner in the picture, and wide its width there.
//  Both ends share one drawing, which meets the edges at the left end, or at the right with isRight.
const MARGIN=.025
export const shades=colors=>colors.map(color=>new T.Color(color).convertLinearToSRGB())
const TONES=shades(['#1f100b','#3d2217','#5d3722','#7b4d30','#99683f'])

// The same grain every time, so the poster matches the live scene.
let seed=73
const random=()=>(seed=seed*16807%2147483647)/2147483647
const table=Float32Array.from({length:4096},random),pores=seed

// Smooth noise from 0 to 1.
export function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v)
 const left=i&63,right=i+1&63,high=(j&63)<<6,low=(j+1&63)<<6
 return (table[left+high]*(1-a)+table[right+high]*a)*(1-b)+(table[left+low]*(1-a)+table[right+low]*a)*b
}
// How light the wood is, from 0 to 1, at x along the plank, z from its back edge and y below its top.
// bite is how strongly its rings show.
function grain({length,boards,log},x,z,y,bite){
 let n=0;while(n<boards.length-1&&z>boards[n][0])n++
 const [end,heart,below,tone]=boards[n],start=n?boards[n-1][0]:0,own=log+n*17.3,across=z*1.7+own
 // The log tapers and wanders, which draws the long arches.
 const side=z-(start+end)/2-heart+.11*(noise(x*.62+own,across)-.5)+.022*(noise(x*2.1+own,z*7)-.5)
 const deep=below-y+.075*(x-length/2)*(n%2?1:-1)+.16*(noise(x*.45+own,3.5)-.5)
 const radius=Math.sqrt(side*side+deep*deep)
 const ring=radius*38+1.6*noise(radius*7+own,x*.3),part=ring-Math.floor(ring)
 // Each ring darkens slowly and ends in a sharp line.
 const line=part<.86?(part/.86)**2.4:(1-part)/.14
 const bold=bite*(.3+.7*noise(x*.7+own,across*2.3))
 const streak=noise(x*.4+own,radius*13)-.5,fiber=noise(x*2.6+own,(z+y)*95)-.5
 return .57+tone-bold*line+.42*streak+.13*fiber
}
// Works out the tones at w by h points and stretches them over part of the picture.
export function fill(paint,left,top,wide,tall,w,h,light,tones=TONES){
 const small=document.createElement('canvas');small.width=w;small.height=h
 const ink=small.getContext('2d',{willReadFrequently:true}),image=ink.createImageData(w,h),{data}=image
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){
  const place=T.MathUtils.clamp(light((k+.5)/w,(j+.5)/h),0,.999)*(tones.length-1),n=Math.floor(place),mix=place-n,from=tones[n],to=tones[n+1]
  data[i]=255*(from.r+(to.r-from.r)*mix);data[i+1]=255*(from.g+(to.g-from.g)*mix);data[i+2]=255*(from.b+(to.b-from.b)*mix);data[i+3]=255
 }
 ink.putImageData(image,0,0)
 paint.drawImage(small,left,top,wide,tall)
}
// A plank's part of the picture holds its top with the back and front edges folded flat, and below that the
// end grain with a margin above and below. px and end are pixels per unit in the two.
export function layOut(plank){
 const {length,depth,thick,wide}=plank,px=wide/length,flat=Math.floor((depth+2*thick)*px),end=Math.min(wide/depth,px*2.6)
 return {left:0,top:0,log:0,at:[0,0,0],margin:MARGIN,...plank,px,flat,end,tall:flat+Math.ceil((thick+2*MARGIN)*end)}
}
export function drawWalnut(paint,plank){
 const {length,depth,thick,corner,round,left,top,wide,px,flat,end,tall,log,isRight}=plank,near=isRight?length-corner*.3:corner*.3
 seed=pores+Math.round(log*1000)
 paint.save();paint.beginPath();paint.rect(left,top,wide,tall);paint.clip()
 // Grain runs along the plank, so it needs fewer points that way than across.
 fill(paint,left,top,wide,flat,Math.round(53.78*length),flat,(u,v)=>{
  const z=v*flat/px-thick,inside=T.MathUtils.clamp(z,0,depth)
  return grain(plank,u*length,inside,Math.abs(z-inside),.3)
 })
 // Short pores follow the grain, most of them dark. There are as many for each pixel on every plank.
 const share=wide*flat/(2048*933)
 for(const [color,count,width] of [['rgba(24,10,6,.2)',9000,.8],['rgba(18,7,4,.24)',1600,1.1],['rgba(190,132,86,.1)',2600,1]]){
  paint.strokeStyle=color;paint.lineWidth=width;paint.beginPath()
  for(let i=0;i<count*share;i++){
   const x=left+random()*wide,y=top+random()*flat,long=5+40*random()**2
   paint.moveTo(x,y);paint.lineTo(x+long,y+(random()-.5)*1.2)
  }
  paint.stroke()
 }
 // The ends cut across the rings and soak up more oil, so they are a little darker and calmer. That
 // fades out around the corners, where they meet the long edges.
 const low=tall-flat,across=depth*end
 fill(paint,left,top+flat,across,low,Math.round(Math.max(.375*across,Math.min(across,400))),Math.round(low/2),(u,v)=>{
  const y=v*low/end-MARGIN,z=u*depth,edge=z<depth/2?0:depth,k=T.MathUtils.smoothstep(Math.abs(z-edge),corner*.3,corner*1.6)
  return grain(plank,near,edge+(z-edge)*k,y,.3-.1*k)+k*(.07*(noise(u*420,y*9)-.5)-.06)
 })
 paint.fillStyle='rgba(16,6,3,.3)'
 for(let i=0;i<7000*across*low/(2048*220);i++){const size=.8+1.1*random();paint.fillRect(left+random()*across,top+flat+random()*low,size,size)}
 // Sanding leaves the rounded top edges a little paler, so they catch whatever light there is.
 for(const [y,scale] of [[thick*px,px],[(thick+depth)*px,px],[flat+(MARGIN+round*.4)*end,end]])for(const [width,alpha] of [[.024,.12],[.011,.16]]){
  paint.fillStyle=`rgba(236,178,128,${alpha})`;paint.fillRect(left,top+y-width*scale/2,wide,width*scale)
 }
 paint.restore()
}
// Shade where things touch the plank: wide and soft, then close and dark. resting lists the middle, width,
// depth and corner radius of each thing, and how far it turns. x0 and z0 are the back left corner of the
// plank in the same place. layers holds the softness, strength and spread of each pass.
export function shadeWalnut(paint,{depth,thick,left,top,wide,px},resting,x0,z0,layers){
 const AWAY=4*paint.canvas.width
 paint.save();paint.beginPath();paint.rect(left,top+thick*px,wide,depth*px);paint.clip()
 for(const [blur,alpha,grow] of layers){
  // Only the shadow lands on the picture. The shape itself is drawn far to the left of it.
  paint.shadowBlur=blur*px;paint.shadowColor=`rgba(12,4,4,${alpha})`;paint.shadowOffsetX=AWAY
  for(const [x,z,w,d,r,turn=0] of resting){
   paint.save();paint.translate(left+(x-x0)*px-AWAY,top+(z-z0+thick)*px);paint.rotate(-turn);paint.scale(px,px)
   paint.beginPath();paint.roundRect(-w/2-grow,-d/2-grow,w+2*grow,d+2*grow,r+grow);paint.fill();paint.restore()
  }
 }
 paint.restore()
}

// Slabs with rounded corners, and edges rounded over at the top and bottom, as one shape that shares a
// picture of width by height pixels.
export function cutWalnut(planks,width,height){
 const at=[],normal=[],uv=[],index=[],STEPS=5,quarter=Math.PI/2
 for(const {length,depth,thick,corner,round,left,top,wide,px,flat,end,at:[x0,y0,z0]} of planks){
  const rim=[]
  const point=(x,y,z,nx,ny,nz,u,row)=>{at.push(x+x0,y+y0,z+z0);normal.push(nx,ny,nz);uv.push((left+u*wide)/width,1-(top+row)/height);return at.length/3-1}
  const along=x=>(x+length/2)/length,across=z=>(z+depth/2)*end/wide,folded=z=>(z+depth/2+thick)*px
  // The long edges carry the grain on from the top. The corners join it gradually, so it meets the ends.
  const hang=(z,drop,s)=>folded(s*depth/2+(z-s*depth/2)*Math.max(0,1-drop/round)+s*drop)
  // From the top down: how far in from the edge, how far below the top, and how much it faces out and up.
  const rows=[]
  for(let i=0;i<=STEPS;i++){const out=Math.sin(i/STEPS*quarter),up=Math.cos(i/STEPS*quarter);rows.push([round*(1-out),round*(1-up),out,up])}
  for(let i=STEPS;i>=0;i--){const [inset,drop,out,up]=rows[i];rows.push([inset,thick-drop,out,-up])}
  // The front, right, back and left edges. Each reaches halfway around the corners at both of its ends.
  for(let side=0;side<4;side++){
   const facing=quarter*(1-side),first=at.length/3
   for(const e of [1,-1]){
    const turn=facing+e*quarter/2,cx=(length/2-corner)*Math.sign(Math.cos(turn)),cz=(depth/2-corner)*Math.sign(Math.sin(turn))
    for(let i=0;i<=STEPS;i++){
     const angle=(e>0?turn:facing)-i/STEPS*quarter/2,cos=Math.cos(angle),sin=Math.sin(angle)
     for(const [inset,drop,out,up] of rows){
      const x=cx+(corner-inset)*cos,z=cz+(corner-inset)*sin
      const [u,row]=side%2?[across(z),flat+(MARGIN+drop)*end]:[along(x),hang(z,drop,side?-1:1)]
      point(x,-drop,z,cos*out,up,sin*out,u,row)
     }
     rim.push([cx+(corner-round)*cos,cz+(corner-round)*sin])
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
   const put=(x,z)=>point(x,up>0?0:-thick,z,0,up,0,along(x),folded(z)),middle=put(0,0),ring=rim.map(([x,z])=>put(x,z))
   ring.forEach((a,i)=>{const b=ring[(i+1)%ring.length];index.push(...(up>0?[middle,a,b]:[middle,b,a]))})
  }
 }
 const shape=new T.BufferGeometry()
 for(const [name,values,size] of [['position',at,3],['normal',normal,3],['uv',uv,2]])shape.setAttribute(name,new T.Float32BufferAttribute(values,size))
 shape.setIndex(index)
 return shape
}
// Satin oil. The same picture presses the rings and the pores in a little. The color is over 1 so that
// lighting.js brightens the wood at night. Keep the roughness above .35, or the drawn reflections there
// turn every flat top gray.
export const oiled=map=>new T.MeshStandardMaterial({map,color:new T.Color(1.25,1.25,1.25),bumpMap:map,roughness:.42})
