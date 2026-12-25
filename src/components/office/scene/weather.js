// What moves outside, drawn over the view behind both sets of panes. night fades the rain in, day
// is how high the sun is, and dusk brings out the fireflies.
export function weather(ctx,t,{night,day,dusk}){
 ctx.save()
 ctx.scale(768,640)
 ctx.lineWidth=.0015
 if(night>0){
  ctx.globalAlpha=night
  ctx.strokeStyle='#c3ddff88'
  ctx.beginPath()
  for(let i=0;i<132;i++){
    const x=(i*67%768)/768,y=(i*.237+t*(.49+i%5*.086))%1
    ctx.moveTo(x,y);ctx.lineTo(x-.003,y+.019)
  }
  ctx.stroke()
  for(let i=0;i<29;i++){
    const x=.112+(i*.173)% .85,y=.728+(i*.037)%.092
    if(x>.75 && y<.775)continue
    let r=(i*.39+t*.71)%1
    ctx.globalAlpha=night*.95*(1-r)
    ctx.beginPath();ctx.ellipse(x,y,.032*r,.006*r,0,0,2*Math.PI);ctx.stroke()
  }
 }
 if(day>0){
  // Glints on the lake.
  ctx.strokeStyle='#fffbe6';ctx.lineWidth=.0022
  for(let i=0;i<34;i++){
   const x=.12+(i*.157)%.84,y=.735+(i*.041)%.09,flash=Math.sin(t*(1.1+i%4*.35)+i*2.4)
   if(flash<.2||(x>.75&&y<.775))continue
   ctx.globalAlpha=day*.75*(flash-.2)
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.006+.008*(i%3),y);ctx.stroke()
  }
  // A few birds cross the open sky.
  ctx.strokeStyle='#33405c';ctx.lineWidth=.0026;ctx.globalAlpha=day*.8
  for(let i=0;i<5;i++){
   const x=1.1-(t*.021+i*.026+(i%2)*.012)%1.5,y=.475+.02*Math.sin(t*.4+i)+i*.011,flap=.006*Math.sin(t*7+i*1.7),size=.011-.0008*i
   ctx.beginPath();ctx.moveTo(x-size,y-flap);ctx.quadraticCurveTo(x-size*.4,y-.004,x,y);ctx.quadraticCurveTo(x+size*.4,y-.004,x+size,y-flap);ctx.stroke()
  }
 }
 if(dusk>0){
  for(let i=0;i<22;i++){
   const pulse=Math.sin(t*(.8+i%5*.17)+i*1.9)
   if(pulse<0)continue
   const x=(i*.137+.03*Math.sin(t*.23+i))%1,y=.83+(i*.029)%.13+.014*Math.sin(t*.4+i*2)
   ctx.fillStyle='#e8ff8c'
   ctx.globalAlpha=dusk*.22*pulse;ctx.beginPath();ctx.arc(x,y,.011,0,2*Math.PI);ctx.fill()
   ctx.globalAlpha=dusk*pulse;ctx.beginPath();ctx.arc(x,y,.0032,0,2*Math.PI);ctx.fill()
  }
 }
 ctx.restore()
}
