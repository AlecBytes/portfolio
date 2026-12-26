import * as T from 'three-office'

// Santa's sleigh crosses the night sky again and again, from right to left and in front of the moon.
// WAIT is how long the night has been showing before it first sets off, EVERY the time from one start
// to the next, and FLIGHT how long it takes. All are in seconds.
const WAIT=30,EVERY=120,FLIGHT=12
// The picture flies to the left, with Rudolph ahead of the pairs.
// SLEIGH_SIZE is in window heights.
export const SLEIGH_SIZE=[.4,.1]
const WIDTH=1024,HEIGHT=256,PAIRS=3,GAP=138,SLEIGH=608
// The moon is behind it, so everything is nearly black.
const COAT='#1d1218',FAR_COAT='#2b2030',WOOD='#3a0d1a',CLOTH='#5c1420',FUR='#a9a5bd',GOLD='#c98f45'

function limb(ctx,points,width){
 ctx.lineWidth=width;ctx.beginPath()
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
 ctx.stroke()
}
function oval(ctx,color,x,y,w,h,turn=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,turn,0,2*Math.PI);ctx.fill()
}

// x and y are the middle of the body.
function reindeer(ctx,x,y,stride,color){
 ctx.save();ctx.translate(x,y+4*Math.sin(stride));ctx.rotate(.05*Math.cos(stride))
 ctx.strokeStyle=color
 oval(ctx,color,0,0,38,16,.05);oval(ctx,color,-24,-1,17,18)
 // Neck, head, ear and tail.
 limb(ctx,[[-28,-6],[-46,-34]],15)
 oval(ctx,color,-56,-39,16,8,-.35)
 limb(ctx,[[-44,-43],[-35,-49]],5)
 limb(ctx,[[35,-6],[45,-13]],7)
 // Two antlers.
 for(const back of [0,7]){
  limb(ctx,[[-48+back,-45],[-47+back,-60],[-38+back,-73],[-41+back,-86]],3.6)
  limb(ctx,[[-47+back,-60],[-58+back,-68],[-59+back,-78]],3)
  limb(ctx,[[-38+back,-73],[-28+back,-80]],3)
 }
 // A gallop: the front legs reach while the back legs push.
 for(const [hip,way,lag] of [[-27,-1,0],[-20,-1,.7],[24,1,.3],[30,1,1]]){
  const swing=Math.sin(stride+lag)*way,knee=[hip+13*swing-4,30]
  limb(ctx,[[hip,8],knee],7)
  limb(ctx,[knee,[knee[0]+15*swing+(way<0?-3:7),50-7*Math.abs(swing)]],4.6)
 }
 ctx.restore()
}

function santa(ctx,x,y){
 ctx.save();ctx.translate(x,y)
 // Runners, then the sleigh with its curled front and high back.
 ctx.strokeStyle=GOLD
 ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(150,54);ctx.lineTo(12,54);ctx.bezierCurveTo(-24,54,-30,18,-6,16);ctx.stroke()
 limb(ctx,[[34,30],[30,54]],5);limb(ctx,[[118,30],[122,54]],5)
 // The sack behind him.
 oval(ctx,'#33221f',104,-38,30,36,.25);oval(ctx,'#33221f',110,-72,10,9)
 oval(ctx,CLOTH,56,-26,25,32)
 ctx.fillStyle=WOOD;ctx.beginPath();ctx.moveTo(2,-14)
 ctx.bezierCurveTo(-16,-22,-20,2,-2,14);ctx.bezierCurveTo(10,34,24,36,50,36);ctx.lineTo(112,36)
 ctx.bezierCurveTo(146,36,150,-2,160,-42);ctx.bezierCurveTo(140,-44,128,-30,118,-10);ctx.lineTo(22,-4);ctx.closePath();ctx.fill()
 ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(2,-14);ctx.lineTo(22,-4);ctx.lineTo(118,-10);ctx.bezierCurveTo(128,-30,140,-44,160,-42);ctx.stroke()
 // Santa's arm, face, beard and hat.
 ctx.strokeStyle=CLOTH;limb(ctx,[[54,-40],[34,-28],[14,-34]],14)
 oval(ctx,FUR,13,-34,7,7)
 oval(ctx,'#8a5a4c',48,-68,14,14);oval(ctx,FUR,43,-56,13,15,.3)
 ctx.fillStyle=CLOTH;ctx.beginPath();ctx.moveTo(33,-76);ctx.quadraticCurveTo(46,-108,84,-92);ctx.quadraticCurveTo(66,-90,64,-72);ctx.closePath();ctx.fill()
 ctx.strokeStyle=FUR;limb(ctx,[[33,-77],[64,-72]],8)
 oval(ctx,FUR,86,-90,7,7)
 ctx.restore()
}

// color is six hex digits.
function glow(ctx,x,y,radius,color,strength){
 const light=ctx.createRadialGradient(x,y,0,x,y,radius)
 light.addColorStop(0,color);light.addColorStop(1,color+'00')
 ctx.globalAlpha=strength;ctx.fillStyle=light;ctx.fillRect(x-radius,y-radius,2*radius,2*radius);ctx.globalAlpha=1
}

function draw(ctx,t){
 const y=142,rise=x=>7*Math.sin(t*2.1+x*.006),stride=i=>t*11-i*1.1
 ctx.clearRect(0,0,WIDTH,HEIGHT)
 ctx.lineCap=ctx.lineJoin='round'
 // Gold dust falls behind the sleigh.
 for(let i=0;i<46;i++){
  const age=(i*.381+t*.42)%1,twinkle=.5+.5*Math.sin(t*9+i*2.4)
  glow(ctx,SLEIGH+130+age*270,y+30*Math.sin(i*4.7)*(.4+age)+34*age,5+2.5*(i%3),'#ffd98a',(1-age)*(.35+.65*twinkle))
 }
 const team=Array.from({length:PAIRS+1},(_,i)=>70+GAP*i)
 team.forEach((x,i)=>{if(i)reindeer(ctx,x+24,y-9+rise(x),stride(i)+.8,FAR_COAT)})
 // The reins run from Santa's hand along the team.
 ctx.strokeStyle=GOLD
 limb(ctx,[...team.map(x=>[x-22,y-12+rise(x)]),[SLEIGH+13,y-34+rise(SLEIGH)]],2.6)
 team.forEach((x,i)=>reindeer(ctx,x,y+rise(x),stride(i),COAT))
 santa(ctx,SLEIGH,y+rise(SLEIGH))
 // Rudolph's nose.
 const nose=y-34+rise(team[0])+4*Math.sin(stride(0))
 glow(ctx,10,nose,28,'#ff3b30',.8);glow(ctx,10,nose,9,'#ffd0c0',1)
}

// How far above the moon it flies. away is how far right of the moon it is. It comes in high on the
// right, dips under the hanging leaves, then climbs past the moon toward the oak.
const climb=away=>away>0?.2*away*away-.1*away:-.1*away/(1-8*away)

// place receives the middle of the picture in the view, its tilt, and how visible it is.
export function buildSleigh(texture,place){
 const [ctx,{map}]=texture(WIDTH,HEIGHT)
 let elapsed=0,start=1.2
 return {
  map,
  // stretch is how many window heights its width spans, which shrinks as the camera turns.
  update(look,delta,motionOn,stretch){
   // Daylight gets it ready for the next night.
   if(look.night<.5)elapsed=0
   else if(motionOn&&(elapsed||look.night===1))elapsed+=delta
   const progress=(elapsed-WAIT)%EVERY/FLIGHT
   // It starts just outside the window, wherever the camera has turned since the last flight.
   if(progress<=0||progress>=1){start=1+SLEIGH_SIZE[0]/2/stretch;place.w=0;return}
   const x=T.MathUtils.lerp(start,-.25,progress),away=x-look.moonX
   const tilt=Math.atan((climb(away+.01)-climb(away-.01))/.02/stretch)
   // Santa sits above the middle of the picture, so it flies a little low to put him on the moon.
   place.set(x,look.moonY-.014+climb(away),tilt,look.night)
   draw(ctx,elapsed)
   map.needsUpdate=true
  },
 }
}
