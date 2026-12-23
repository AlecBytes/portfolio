// The same moonlit shoreline is visible through both sets of panes.
export const landscape = new Image()
landscape.src = './pond.png'
export function weather(ctx,t){
 ctx.save()
 ctx.scale(768,640)
 ctx.lineWidth=.0015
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
   ctx.globalAlpha=.95*(1-r)
   ctx.beginPath();ctx.ellipse(x,y,.032*r,.006*r,0,0,2*Math.PI);ctx.stroke()
 }
 ctx.restore()
}
