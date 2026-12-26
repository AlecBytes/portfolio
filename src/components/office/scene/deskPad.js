import * as T from 'three-office'
// Alec's LTT Northern Lights desk pad, 900 mm wide at the same scale as the keyboard and the mice. The
// print is drawn in the units of a photo of the pad, whose cloth starts at 8,8 and is 1110 by 629.
const WIDTH=2.574,DEPTH=WIDTH*629/1110,CORNER=.045,THICK=.0175
const PINK='#dc5cc4',VIOLET='#7b69d6',TEAL='#1fd0c6',PALE='#b9d8ff',ROSE='#ff2f80',RED='#f5404c',ORANGE='#ff9448',BLUE='#1e9cf2',NAVY='#33509a'
// The lights, from left to right: where a group starts and ends, how often it leaves a gap, how far down
// the shortest and longest streaks reach, and their colors.
const LIGHTS=[
 [18,64,.9,90,300,['#4a4c8c',NAVY]],
 [66,238,.34,70,330,[PINK,PINK,VIOLET,'#5d59b4']],
 [238,302,.25,130,330,[PALE,TEAL,VIOLET]],
 [303,446,.17,150,440,[TEAL,TEAL,'#17a797',VIOLET,'#8ce3f0']],
 [447,562,.1,190,465,[ROSE,ROSE,RED,'#cc5fb8']],
 [569,600,.75,220,475,[ORANGE,'#ff5c4a',ORANGE]],
 [605,636,.45,170,500,[VIOLET]],
 [638,698,.15,180,400,[BLUE,BLUE,'#4f86de']],
 [705,772,.4,120,395,[VIOLET,'#665bb8']],
 [774,905,.85,70,330,[NAVY,'#2a4380']],
]
// From back to front: the tip, how far each side slopes out per unit down, the color, and how many
// blotches and fine specks it has.
const BACK='#1f3a86',MIDDLE='#2543a6',FRONT='#0a3cc4'
const TREES=[
 [208,265,.24,BACK,60,900],[300,285,.24,BACK,40,900],[128,60,.25,BACK,520,1500],[400,375,.24,BACK,20,700],[260,190,.24,MIDDLE,130,900],
 [357,310,.24,MIDDLE,70,900],[500,345,.24,MIDDLE,60,1100],[598,425,.23,MIDDLE,30,700],[728,405,.23,MIDDLE,40,900],[440,355,.22,MIDDLE,60,500],
 [645,410,.23,MIDDLE,30,700],[780,410,.23,MIDDLE,40,900],[690,435,.23,MIDDLE,20,500],[820,480,.22,MIDDLE,12,250],[855,545,.2,MIDDLE,3,60],
 [871,545,.21,MIDDLE,3,60],[25,115,.22,FRONT,620,700],[140,290,.215,FRONT,90,250],[265,370,.19,FRONT,20,200],[445,470,.2,FRONT,6,120],
 [543,400,.2,FRONT,20,200],[690,540,.19,FRONT,2,30],
]
const LOGO=[[200,305,278,285,282,578,485,532,485,605,205,695],[300,270,632,168,632,242,425,305,425,530,350,552,350,325,300,342],
 [450,385,635,335,635,400,580,418,580,585,505,605,505,440,450,458]]

function outline(){
 const shape=new T.Shape(),x=WIDTH/2,y=DEPTH/2,r=CORNER
 shape.moveTo(r-x,-y);shape.lineTo(x-r,-y);shape.quadraticCurveTo(x,-y,x,r-y)
 shape.lineTo(x,y-r);shape.quadraticCurveTo(x,y,x-r,y)
 shape.lineTo(r-x,y);shape.quadraticCurveTo(-x,y,-x,y-r)
 shape.lineTo(-x,r-y);shape.quadraticCurveTo(-x,-y,r-x,-y)
 return shape
}

function draw(paint,forest){
 // The same picture on every visit.
 let seed=2024
 const random=(from=0,to=1)=>{seed=seed*16807%2147483647;return from+(to-from)*seed/2147483647}
 const cloth=paint.createLinearGradient(8,0,1118,0)
 cloth.addColorStop(0,'#262a35');cloth.addColorStop(.6,'#292e3a');cloth.addColorStop(1,'#171c26')
 paint.fillStyle=cloth;paint.fillRect(0,0,1125,645)

 // Rows of round dots. In a few streaks they run together into a line.
 paint.lineCap='round'
 const streak=(x,from,to,color,gap)=>{
  paint.strokeStyle=color;paint.lineWidth=3.1;paint.setLineDash([0,gap]);paint.lineDashOffset=random(0,gap)
  paint.beginPath();paint.moveTo(x,from);paint.lineTo(x,to);paint.stroke()
 }
 for(const [left,right,gaps,shortest,longest,colors] of LIGHTS){
  const pick=()=>colors[Math.floor(random(0,colors.length))]
  let color=pick()
  for(let x=left;x<right;x+=random()<gaps?random(6,12):3.2){
   if(random()<.45)color=pick()
   const end=random(shortest,longest),change=random(.45,1.5)*end,gap=random()<.14?2.2:4.4
   streak(x,random()<.2?random(20,end*.5):8,Math.min(change,end),color,gap)
   if(change<end)streak(x,change,end,pick(),4.4)
  }
 }
 paint.setLineDash([])
 paint.fillStyle='#fff'
 for(let i=0;i<74;i++){paint.beginPath();paint.arc(random(165,845),18+240*random()**1.2,2.1,0,2*Math.PI);paint.fill()}

 // Ragged holes in the trees let the lights behind them through.
 for(const [x,y,slope,color,blotches,specks] of TREES){
  const foot=645-y
  forest.globalCompositeOperation='source-over';forest.fillStyle=color
  forest.beginPath();forest.moveTo(x,y);forest.lineTo(x+slope*foot,645);forest.lineTo(x-slope*foot,645);forest.fill()
  forest.globalCompositeOperation='destination-out';forest.beginPath()
  for(let i=0;i<blotches+specks;i++){
   // More of them toward the foot, as on the pad.
   const down=foot*random()**.55,isBlotch=i<blotches
   let atX=x+slope*down*random(-1,1),atY=y+down
   for(let j=isBlotch?random(2,9):1;j>0;j--){
    const size=isBlotch?random(1.2,3):random(.7,1.3)
    // Stay inside this tree, so that its holes do not tear the ones beside it.
    if(Math.abs(atX-x)<slope*(atY-y)-2)forest.rect(atX,atY,size,size)
    atX+=random(-2.4,2.4);atY+=random(-2.4,2.4)
   }
  }
  forest.fill()
 }
 paint.drawImage(forest.canvas,0,0,1125,645)

 paint.save();paint.translate(18,18);paint.scale(.06,.06);paint.fillStyle='#ff3b2c'
 for(const letter of LOGO){
  paint.beginPath()
  for(let i=0;i<letter.length;i+=2)paint.lineTo(letter[i],letter[i+1])
  paint.fill()
 }
 paint.restore()

 // Black stitching around the edge.
 const edge=(width,color)=>{paint.lineWidth=width;paint.strokeStyle=color;paint.beginPath();paint.roundRect(10.5,10.5,1105,624,17);paint.stroke()}
 paint.lineCap='butt';edge(6,'#0b0c10');paint.setLineDash([1.5,1.7]);edge(4,'#2a2c35')
}

// y is the top of the desk. Returns the height of the pad's surface, for whatever stands on it.
export function buildDeskPad(scene,x,y,z,{group,obj,texture,printed,anisotropy}){
 const pad=group(scene,x,y,z),shape=outline(),scale=2048/1110
 pad.rotation.x=-Math.PI/2
 obj(pad,new T.ExtrudeGeometry(shape,{depth:THICK-.007,bevelSize:.005,bevelThickness:.005,bevelOffset:-.005,bevelSegments:2}),'#0d0e13',0,0,0)
 // Drawn by the processor. The graphics card needs twice as long to hand back two canvases this large.
 const settings={willReadFrequently:true}
 const [paint,{map}]=texture(2048,Math.round(629*scale),settings),[forest]=texture(Math.round(1125*scale),Math.round(645*scale),settings)
 paint.scale(scale,scale);paint.translate(-8,-8);forest.scale(scale,scale)
 draw(paint,forest)
 map.needsUpdate=true;map.anisotropy=anisotropy
 const print=new T.ShapeGeometry(shape),uv=print.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/WIDTH,.5+uv.getY(i)/DEPTH)
 obj(pad,print,printed(map),0,0,THICK).castShadow=false
 return y+THICK
}
