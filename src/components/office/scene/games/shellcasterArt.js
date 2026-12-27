import {dice,lerp,picture} from './tools.js'
// The pictures of Shellcaster. Everything is drawn in whole pixels on a grid of 512×192, without smooth
// edges, like the consoles of the nineties. Each picture is drawn once.
export const W=512,H=192
const {sin,cos,abs,max,floor,round,sqrt,PI}=Math

export const rect=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
export function oval(c,color,x,y,rx,ry,from=-ry,to=ry){
 c.fillStyle=color
 for(let j=Math.ceil(from);j<=to;j++){
  const half=round(rx*sqrt(max(0,1-(j/(ry+.35))**2)))
  if(half)c.fillRect(round(x)-half,round(y)+j,2*half+1,1)
 }
}
export function line(c,color,x0,y0,x1,y1,thick=1){
 const count=max(1,Math.ceil(max(abs(x1-x0),abs(y1-y0))))
 c.fillStyle=color
 for(let i=0;i<=count;i++)c.fillRect(round(lerp(x0,x1,i/count)-thick/2),round(lerp(y0,y1,i/count)-thick/2),thick,thick)
}
// Rows of a picture as text. Each letter is a color and a dot is empty.
function stamp(c,colors,rows,x=0,y=0){
 rows.forEach((row,j)=>[...row].forEach((letter,i)=>{if(colors[letter]){c.fillStyle=colors[letter];c.fillRect(x+i,y+j,1,1)}}))
}

// Letters of five by seven. Each pair of digits is a column, with the top row in the lowest bit.
const FONT=Object.fromEntries(`0 3E5149453E 1 00427F4000 2 4261514946 3 2141454B31 4 1814127F10 5 2745454539 6 3C4A494930 7 0171090503 8 3649494936 9 064949291E : 0036360000 ; 0056360000 < 0814224100 = 1414141414 > 0041221408 ? 0201510906 A 7E1111117E B 7F49494936 C 3E41414122 D 7F4141221C E 7F49494941 F 7F09090901 G 3E4149497A H 7F0808087F I 00417F4100 J 2040413F01 K 7F08142241 L 7F40404040 M 7F020C027F N 7F0408107F O 3E4141413E P 7F09090906 Q 3E4151215E R 7F09192946 S 4649494931 T 01017F0101 U 3F4040403F V 1F2040201F W 3F4038403F X 6314081463 Y 0708700807 Z 6151494543 ! 00005F0000 . 0060600000 , 0050300000 ' 0005030000 - 0808080808 + 08083E0808 / 2010080402 _ 4040404040 ( 001C224100 ) 0041221C00 # 147F147F14`
 .split(' ').reduce((all,part,i,list)=>i%2?[...all,[list[i-1],part.match(/../g).map(pair=>parseInt(pair,16))]]:all,[]))
export const textWidth=(words,size=1)=>words.length*6*size-size
// colors is one color, or one for each of the seven rows.
export function text(c,words,x,y,colors='#fff',{size=1,align='left',shade}={}){
 const left=round(align==='center'?x-textWidth(words,size)/2:align==='right'?x-textWidth(words,size):x)
 const draw=(dx,dy,pick)=>[...words].forEach((letter,i)=>FONT[letter]?.forEach((column,k)=>{
  for(let j=0;j<7;j++)if(column>>j&1){c.fillStyle=pick(j);c.fillRect(left+dx+(i*6+k)*size,round(y)+dy+j*size,size,size)}
 }))
 if(shade){draw(size,size,()=>shade);if(size>2)draw(0,size,()=>shade)}
 draw(0,0,j=>Array.isArray(colors)?colors[j]:colors)
}

const HAT={h:'#7a3df0',d:'#4c1fa8',l:'#a673ff',g:'#ffd35c',w:'#fff6d0'}
// The tip hangs back. The brim is 19 wide.
const hatRows=[
 '..hhh..............',
 '.hhlhhh............',
 '.dh.hhlhh..........',
 '.g...hhllh.........',
 '.....dhhllh........',
 '....ddhhhllh.......',
 '....ddhhwhllh......',
 '...dddhwwwhllh.....',
 '...ddhhhwhhhlh.....',
 '...gggggggggggg....',
 '.ddhhhhhhhhhhhllhh.',
 'ddddhhhhhhhhhhhhhhl',
]
const hat=(c,x,y)=>stamp(c,HAT,hatRows,x,y)

// A red-footed tortoise: a dark shell with yellow in every plate, and red scales on the head and legs.
const SHELL='#2c2138',RIM='#150e20',LIT='#4b3a5c',YELLOW='#ffc548',PALE='#ffe79a',SKIN='#5b4038',RED='#ff4d35',DARKRED='#b92a25'
function shell(c,x,y,turn=0){
 oval(c,RIM,x,y,14,11,-11,6);oval(c,SHELL,x,y,13,10,-10,5);oval(c,LIT,x-2,y-3,8,5,-5,0);oval(c,SHELL,x-1,y-1,9,6,-6,2)
 for(const [px,py,r] of [[-1,-6,2],[-8,-2,2],[6,-2,2],[-1,0,2]]){oval(c,YELLOW,x+px+turn,y+py,r+1,r);rect(c,PALE,x+px+turn-1,y+py-1,2,1)}
 rect(c,RIM,x-14,y+5,29,2);for(let i=-12;i<13;i+=5)rect(c,YELLOW,x+i,y+5,3,1)
}
// The feet stand on y=38, below x=20. walk runs from 0 to 1 over two steps.
export const HERO=[48,42]
function drawHero(c,{walk=0,pose='run'}){
 const up=pose==='run'?round(abs(sin(walk*2*PI))*1.4):0,y=26-up
 const leg=(x,phase,far)=>{
  const swing=pose==='jump'?[3,-3][phase*2]:pose==='fall'?[-2,2][phase*2]:pose==='sit'?0:4*sin((walk+phase)*2*PI),lift=pose==='run'?max(0,2.5*cos((walk+phase)*2*PI)):pose==='jump'?2:0
  const fx=x+swing,fy=37-lift
  line(c,far?'#3a2830':SKIN,x,y+4,fx,fy-2,5);rect(c,far?DARKRED:RED,fx-3,fy-1,6,2);if(!far)rect(c,'#ff8a5c',fx-1,fy-4,2,2)
 }
 leg(13,.5,true);leg(28,0,true)
 rect(c,SKIN,3,y+3,4,2)
 shell(c,20,y)
 leg(10,0,false);leg(26,.5,false)
 // Neck, head and face.
 const hy=y-(pose==='jump'?8:pose==='fall'?4:6)
 line(c,SKIN,31,y+1,35,hy+3,6);oval(c,'#6d4c40',37,hy,6,5);oval(c,RED,36,hy-2,3,2);rect(c,RED,41,hy+1,2,2);rect(c,YELLOW,38,hy+3,4,1)
 rect(c,'#fff',38,hy-2,3,3);rect(c,'#120c1c',39,hy-1,2,2)
 if(pose==='hurt'){rect(c,'#6d4c40',38,hy-2,3,3);line(c,'#120c1c',38,hy-2,40,hy);line(c,'#120c1c',40,hy-2,38,hy)}
 hat(c,26,hy-14)
}
export function heroes(){
 const make=options=>picture(...HERO,c=>drawHero(c,options))
 return {
  run:Array.from({length:8},(_,i)=>make({walk:i/8})),jump:make({pose:'jump'}),fall:make({pose:'fall'}),hurt:make({pose:'hurt'}),sit:make({pose:'sit'}),
  // Tucked in, with the hat floating above.
  spin:[0,1,2,3].map(i=>picture(...HERO,c=>{c.translate(20,28);c.rotate(i*PI/2);c.translate(-20,-28);shell(c,20,29);oval(c,RIM,20,35,12,2);c.setTransform(1,0,0,1,0,0);hat(c,10,3+i%2)})),
 }
}

export const beetles=()=>[0,1,2,3].map(i=>picture(30,24,c=>{
 for(const [x,s] of [[8,1],[14,-1],[20,1]]){const swing=s*2*sin(i*PI/2);line(c,'#a83a52',x,17,x+swing-1,22,2)}
 oval(c,'#1b0f1e',14,13,11,8,-8,6);oval(c,'#e0364f',14,13,10,7,-7,4);oval(c,'#ff7d7d',10,9,4,2)
 rect(c,'#1b0f1e',14,6,1,12);for(const [x,y] of [[9,14],[19,13],[18,8]])rect(c,'#1b0f1e',x,y,3,3)
 oval(c,'#1b0f1e',24,14,5,5);rect(c,'#9dff6b',25,12,3,3);line(c,'#a83a52',25,9,28,4);line(c,'#a83a52',22,9,23,4)
 // Broken pixels.
 rect(c,'#5cf6ff',i%2?2:5,10+i,4,1);rect(c,'#ff5cf0',i%2?20:17,16-i,5,1)
}))
export const moths=()=>[0,1,2,1].map(i=>picture(34,28,c=>{
 const top=[2,8,14][i]
 for(const s of [-1,1]){
  const x=17+s*8
  oval(c,'#3c2f6b',x+s*2,top+5,7,6);oval(c,'#b9a4ff',x+s*2,top+5,6,5);oval(c,'#3c2f6b',x+s*2,top+5,2,2);oval(c,'#8f76e0',x,16,4,4)
 }
 oval(c,'#2a2050',17,14,3,8);rect(c,'#fff',14,8,3,3);rect(c,'#fff',18,8,3,3);line(c,'#b9a4ff',16,6,12,1);line(c,'#b9a4ff',18,6,22,1)
}))
// A caterpillar that chases its own tail.
export const rings=()=>Array.from({length:12},(_,f)=>picture(40,40,c=>{
 for(let i=9;i>=0;i--){
  const a=(f/12+1)*2*PI/10-i*2*PI/11.5+f/12*2*PI*.9,x=20+13*cos(a),y=20+13*sin(a)
  oval(c,'#14331f',x,y,5,5);oval(c,i?(i%2?'#4fd06a':'#8bf08a'):'#ffd35c',x,y,4,4)
  if(!i){rect(c,'#14331f',x-2,y-1,2,2);rect(c,'#14331f',x+1,y-1,2,2)}
 }
}))

const LEATHER=['#8e2f4a','#2f6f86','#b8792f','#4b3f94','#2f7d57','#a84a2f','#6b2f86','#3a5a9c']
// A shelf seen from the front, with a plank above the books.
export const shelf=()=>picture(1024,48,(c,w,h)=>{
 const random=dice(31)
 rect(c,'#170d1f',0,0,w,h)
 for(let x=0;x<w;){
  const wide=4+floor(random()*6),tall=24+floor(random()*12),color=LEATHER[floor(random()*8)]
  if(random()<.06){x+=6;continue}
  rect(c,color,x,46-tall,wide,tall);rect(c,'rgba(255,255,255,.18)',x,46-tall,1,tall);rect(c,'rgba(10,4,20,.45)',x+wide-1,46-tall,1,tall)
  if(wide>5){rect(c,'#ffd98a',x+1,50-tall,wide-2,1);rect(c,'#ffd98a',x+1,40,wide-2,1)}
  x+=wide
 }
 rect(c,'rgba(12,5,24,.42)',0,7,w,h);rect(c,'rgba(12,5,24,.4)',0,7,w,5)
 rect(c,'#7a4a2c',0,0,w,7);rect(c,'#c98a4e',0,0,w,2);rect(c,'#4a2a1e',0,6,w,1)
 for(let x=0;x<w;x+=34+floor(random()*30))rect(c,'#5f3822',x,2,9,1)
})
// A closed book that floats, seen from its open side.
export const books=()=>LEATHER.map(color=>[44,56,68].map(w=>picture(w,16,c=>{
 rect(c,'#170d1f',0,0,w,14);rect(c,color,1,1,w-2,4);rect(c,'rgba(255,255,255,.3)',1,1,w-2,1);rect(c,'#f2e3bd',3,5,w-5,5);rect(c,'#c9b58a',3,7,w-5,1);rect(c,color,1,10,w-2,3);rect(c,'rgba(10,4,20,.4)',1,12,w-2,1)
 rect(c,'#ffd35c',1,4,5,7);rect(c,'#a8651f',2,7,3,1)
})))

export const heart=isFull=>picture(11,10,c=>stamp(c,isFull?{o:'#2a0a1c',r:'#ff4668',w:'#ffd0d8'}:{o:'#2a0a1c',r:'#4b2a48',w:'#4b2a48'},['.ooo...ooo.','orrro.orrro','orwrrorrrro','orwrrrrrrro','orrrrrrrrro','.orrrrrrro.','..orrrrro..','...orrro...','....oro....','.....o.....']))
export const semicolon=()=>picture(8,13,c=>stamp(c,{o:'#6b3a10',g:'#ffc93c',w:'#fff3b8'},['.oooo...','owggo...','oggggo..','oggggo..','.oooo...','........','.oooo...','owgggo..','oggggo..','.oggggo.','..oggo..','.oggo...','.ooo....']))
// Alec's green cup.
export const latte=()=>picture(20,16,c=>stamp(c,{o:'#17301a',g:'#7ccf5a',l:'#b9f28f',b:'#7a4524',w:'#ffe9c8'},['..oooooooooooo..','.obbbwwbwwbbbbo.','.obbwwwwwwwbbbo.','.ogggwwwwwggggooo','.oglgggggggggggo.o','.oglggggggggggo..o','.oglggggggggggo..o','.oglgggggggggooo.','..ogggggggggo...','...ogggggggo....','....ooooooo.....'].map(row=>row.padEnd(20,'.')),1,3))
export const candle=()=>picture(10,22,c=>{rect(c,'#2a1a3a',2,8,6,14);rect(c,'#f3e2c4',3,8,4,14);rect(c,'#fff',3,8,1,14);rect(c,'#d8bd94',3,12,1,4);rect(c,'#2a1a3a',4,6,1,2)})
// Soft light. It is the only picture with smooth edges.
export const glow=(color,alpha,r)=>picture(2*r,2*r,c=>{const g=c.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,`rgba(${color},${alpha})`);g.addColorStop(1,`rgba(${color},0)`);c.fillStyle=g;c.fillRect(0,0,2*r,2*r)})

// The wall of the library, with moonlit windows. It joins up at both ends.
export const wall=()=>picture(600,H,(c,w,h)=>{
 const random=dice(8)
 rect(c,'#131636',0,0,w,h)
 for(let y=0;y<h;y+=12)for(let x=(y/12%2)*13;x<w;x+=26)if(random()<.32)rect(c,random()<.5?'#181c42':'#10122e',x,y,24,10)
 for(let k=0;k<3;k++){
  const x=100+k*200
  // An arch of stone around the glass.
  oval(c,'#2a3066',x,62,50,46,-46,0);rect(c,'#2a3066',x-50,62,101,88);oval(c,'#0b0d24',x,62,45,41,-41,0);rect(c,'#0b0d24',x-45,62,91,84)
  for(let y=22;y<144;y++){
   const half=y<62?round(43*sqrt(max(0,1-((62-y)/39)**2))):43,f=(y-22)/122
   if(half)rect(c,['#1f4f8f','#2a69a6','#3a88b4','#57a9bd','#86cbc0'][Math.min(4,floor(f*5+(y%2?.25:0)))],x-half,y,2*half+1,1)
  }
  for(let i=0;i<16;i++)rect(c,'#d8f4ff',x-36+random()*72,34+random()*60,1,1)
  if(k===1){oval(c,'#fff3cf',x+12,66,15,15);oval(c,'#f0d9a4',x+7,62,3,3);oval(c,'#f0d9a4',x+17,72,4,3);oval(c,'#f0d9a4',x+18,60,2,2)}
  // Towers far away.
  for(const [dx,tall,wide] of [[-30,34,12],[-14,20,16],[22,28,10],[34,44,9]].map(([a,b,d])=>[a+(k-1)*4,b+k*3,d])){rect(c,'#1c3a6e',x+dx-wide/2,144-tall,wide,tall);for(let i=0;i<wide/2+1;i++)rect(c,'#1c3a6e',x+dx-i,144-tall-wide+i*2-2,2*i+1,2);rect(c,'#ffd98a',x+dx-1,150-tall,2,3)}
  for(const dx of [-22,0,22])rect(c,'#0b0d24',x+dx-1,24,2,122);for(const y of [62,102])rect(c,'#0b0d24',x-44,y,89,2)
  rect(c,'#353c7a',x-54,146,109,5);rect(c,'#1d2150',x-54,151,109,3)
  // A pillar between two windows.
  rect(c,'#1e2250',x+86,0,28,h);rect(c,'#2b3170',x+90,0,5,h);rect(c,'#141738',x+108,0,6,h);rect(c,'#353c7a',x+82,16,36,6);rect(c,'#353c7a',x+82,150,36,5)
 }
})
// Tall bookcases in front of it, with gaps, ladders and candles.
export const cases=()=>picture(900,H,(c,w,h)=>{
 const random=dice(19)
 for(const [left,wide,top] of [[20,150,54],[250,110,20],[420,170,70],[680,140,36]]){
  rect(c,'#0e0a22',left-4,top-5,wide+8,h);rect(c,'#38285a',left-4,top-5,wide+8,4);rect(c,'#241a42',left,top,wide,h)
  for(let y=top+4;y<h;y+=27){
   rect(c,'#130d29',left+4,y,wide-8,23)
   for(let x=left+5;x<left+wide-9;){const b=3+floor(random()*4),t=13+floor(random()*8);if(random()>.1)rect(c,['#4b2a56','#2a3a68','#5e3a3e','#2a4a58','#463266','#66472f'][floor(random()*6)],x,y+23-t,b,t);x+=b+(random()<.12?4:0)}
   rect(c,'#38285a',left,y+23,wide,3)
  }
  if(wide>140){const x=left+wide*.62;for(const s of [0,14])line(c,'#6b4a5e',x+s+14,top-8,x+s-8,h,2);for(let y=top;y<h;y+=11)line(c,'#6b4a5e',x+14-(y-top+8)*22/(h-top+8),y,x+28-(y-top+8)*22/(h-top+8),y,2)}
 }
 return w
})

// One of the two heads of the Merge Conflict, facing left. mood is calm, open, dizzy or kind.
export const heads=color=>Object.fromEntries(['calm','open','dizzy','kind'].map(mood=>[mood,picture(62,50,c=>{
 const {skin,dark,lit}=mood==='kind'?{skin:'#b98cff',dark:'#5a3aa8',lit:'#e2ccff'}:color,open=mood==='open'
 // Horns, skull and snout.
 for(const [x,tip] of [[36,44],[46,57]]){line(c,'#241533',x,14,tip,2,5);line(c,'#ffe9b8',x,14,tip,2,3)}
 oval(c,'#241533',38,23,17,14);oval(c,'#241533',18,25,17,9);oval(c,skin,38,23,15,12);oval(c,skin,18,24,15,7);oval(c,lit,38,16,9,3);oval(c,lit,16,20,8,2)
 rect(c,dark,7,21,3,2);rect(c,dark,14,20,3,2)
 if(open){
  oval(c,'#241533',20,37,15,7);oval(c,skin,20,38,13,5);oval(c,'#3b0d2a',21,33,14,4);oval(c,'#ff6f8f',22,35,8,2)
  for(let i=0;i<4;i++){rect(c,'#fff',8+i*7,29,3,3-i%2);rect(c,'#fff',11+i*7,35,2,2)}
 }else{
  oval(c,'#241533',22,31,15,5,0,5);oval(c,dark,22,31,13,3,0,3);line(c,'#241533',5,30,33,mood==='kind'?33:30)
  if(mood!=='kind')for(let i=0;i<3;i++)rect(c,'#fff',9+i*8,31,2,3)
 }
 if(mood==='dizzy'){line(c,'#241533',34,16,41,23,2);line(c,'#241533',41,16,34,23,2)}
 else if(mood==='kind'){line(c,'#241533',33,20,37,17,2);line(c,'#241533',37,17,41,20,2);rect(c,'#ff9ac8',28,26,5,2)}
 else{oval(c,'#fff',38,20,5,4);rect(c,'#241533',34,18,4,5);line(c,'#241533',31,12,43,17,3)}
})]))
