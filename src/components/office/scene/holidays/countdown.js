// What the monitor shows around midnight on New Year's Eve, in units of 1024×384.
const GOLD='#ffd27a',VIOLET='#c685ff',MINT='#bbffb8',ROSE='#ff8fc0'
const COLORS=[GOLD,VIOLET,MINT,ROSE]

function backdrop(c){
 const shade=c.createRadialGradient(512,192,20,512,192,560)
 shade.addColorStop(0,'#3d2160');shade.addColorStop(1,'#120b1d')
 c.fillStyle=shade;c.fillRect(0,0,1024,384)
 c.textAlign='center';c.textBaseline='middle'
}
function reset(c){c.globalAlpha=1;c.textAlign='left';c.textBaseline='alphabetic';c.lineCap='butt'}

// left is how many seconds of the year remain, from 10 to 0.
export function drawCountdown(c,left,year){
 const number=Math.ceil(left),part=number-left
 backdrop(c)
 // The ring runs out once every second.
 c.lineWidth=14;c.lineCap='round'
 c.strokeStyle='#5b3a80';c.beginPath();c.arc(512,192,158,0,2*Math.PI);c.stroke()
 c.strokeStyle=GOLD;c.beginPath();c.arc(512,192,158,-Math.PI/2,-Math.PI/2+2*Math.PI*Math.max(.001,1-part));c.stroke()
 c.fillStyle='#fff6e0';c.font=`bold ${Math.round(212-22*Math.min(1,part*3))}px sans-serif`;c.fillText(number,512,202)
 c.font='bold 54px sans-serif'
 c.fillStyle=VIOLET;c.fillText('Goodbye',170,160);c.fillStyle=GOLD;c.fillText(year-1,170,226)
 c.fillStyle=MINT;c.fillText('Hello',854,160);c.fillStyle=GOLD;c.fillText(year,854,226)
 reset(c)
}

// t is how many seconds the new year has lasted.
export function drawGreeting(c,t,year){
 backdrop(c)
 for(let i=0;i<70;i++){
  const x=(i*.618%1)*1024+18*Math.sin(t*1.7+i),y=((i*.377+t*(.09+i%5*.018))%1.1)*420-20
  c.save();c.translate(x,y);c.rotate(i+t*(1+i%3));c.scale(1,Math.cos(t*3+i))
  c.fillStyle=COLORS[i%4];c.fillRect(-9,-5,18,10);c.restore()
 }
 const pop=Math.min(1,t/.35)
 c.save();c.translate(512,192);c.scale(.7+.3*pop,.7+.3*pop)
 c.shadowColor='#120b1d';c.shadowBlur=26
 c.fillStyle='#fff6e0';c.font='bold 88px sans-serif';c.fillText('Happy New Year',0,-92)
 c.fillStyle=GOLD;c.font='bold 212px sans-serif';c.fillText(year,0,62)
 c.restore()
 reset(c)
}
