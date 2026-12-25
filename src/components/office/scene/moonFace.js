// The side of the moon that faces Earth, north up: its dark seas, then bright craters and their rays.
// Positions run from -1 to 1 across the disc: [x, y, width, height, turn, strength].
const seas=[
 [-.34,.52,.31,.27,.2,1],[.2,.45,.17,.16,0,1],[.36,.14,.23,.18,-.4,1],[.63,.29,.1,.075,1.4,1],[.6,-.1,.13,.19,.2,.85],[.42,-.26,.09,.09,0,.8],
 [-.62,.18,.25,.42,.12,.9],[-.28,.12,.2,.16,0,.6],[-.2,-.3,.24,.17,-.2,.8],[-.56,-.4,.12,.12,0,.95],[-.1,.8,.5,.055,0,.6],[.04,.2,.1,.1,0,.7],
]
const craters=[[-.13,-.67,.038,.62],[-.33,.17,.032,.2],[-.6,.14,.02,.13],[-.68,.4,.026,.1],[.3,-.62,.02,.14],[.5,.42,.016,.1]]
export function paintMoon(ctx,size){
 const r=size/2
 ctx.save();ctx.translate(r,r);ctx.scale(r,-r)
 ctx.fillStyle='#f4f1e8';ctx.fillRect(-1,-1,2,2)
 // Uneven highlands.
 for(let i=0;i<150;i++){
  const a=i*2.4,d=Math.sqrt((i+.5)/150),s=.03+(i*.37%1)*.07
  ctx.globalAlpha=.1;ctx.fillStyle=i%2?'#b9b7b8':'#ffffff'
  ctx.beginPath();ctx.arc(d*Math.cos(a),d*Math.sin(a),s,0,2*Math.PI);ctx.fill()
 }
 // Each sea is a few overlapping patches, so its shore is ragged.
 ctx.fillStyle='#8b90a3'
 for(const [x,y,w,h,turn,strength] of seas)for(let i=0;i<7;i++){
  const a=i*2.3+x*9,shift=i?.34:0,k=i?.62+.12*Math.sin(i*5):.86
  ctx.globalAlpha=.24*strength
  ctx.beginPath();ctx.ellipse(x+shift*w*Math.cos(a),y+shift*h*Math.sin(a),w*k,h*k,turn,0,2*Math.PI);ctx.fill()
 }
 ctx.strokeStyle=ctx.fillStyle='#fffdf6'
 for(const [x,y,s,reach] of craters){
  for(let i=0;i<13;i++){
   const a=i*2*Math.PI/13+x*5,far=reach*(.45+.55*Math.abs(Math.sin(i*2.7+y*4)))
   ctx.globalAlpha=.2;ctx.lineWidth=s*.42
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+far*Math.cos(a),y+far*Math.sin(a));ctx.stroke()
  }
  ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(x,y,s,0,2*Math.PI);ctx.fill()
 }
 ctx.restore()
}
