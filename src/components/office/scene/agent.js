// A local animation on the monitor texture. The tasks and test runs are fictional.
const tasks=[
 ['Spin the PC fans','fans.js','angle = 0','angle = t * speed','fans rotate'],
 ['Animate the rain','rain.js','drop.y = y','drop.y = (y + t) % 1','drops loop'],
 ['Make the dog blink','pup.js','eye.scale.y = 1','eye.scale.y = blink(t)','eyes reopen']
]
const peach='#fab387',mint='#a6e3a1',lilac='#cba6f7',white='#f1eeff',blue='#89dceb'
// Seconds that the question stays open, from the start of Alec's move to the mouse.
export const ASKING=3.84
// The agent works between two clicks. It asks before it applies an edit, runs the tests once Alec has
// clicked, then reads and edits for the next task until he reaches for the mouse again.
// progress runs from 0 to 14.5 over a task, and typed is the seconds since the edit began.
function agentWork({count,phase,span}){
 if(phase<ASKING)return {task:count,progress:10,typed:Infinity,asking:true}
 const rest=span-ASKING,edit=span-rest*6/12.16,p=(phase-ASKING)/rest,typed=phase-edit
 if(typed>=0)return {task:count+1,progress:4+6*typed/(span-edit),typed}
 if(p<.29)return {task:count,progress:10+4.5*p/.29}
 if(p<.41)return {task:count,progress:14.5}
 return {task:count+1,progress:4*(p-.41)/((edit-ASKING)/rest-.41)}
}
// t moves the spinner and the robot. m is where Alec is between two clicks. While he is away from the
// desk that stands still, so the agent waits for him.
export function drawAgent(c,t,m,isAway){
 const {task,progress:u,typed,asking}=agentWork(m)
 const [prompt,file,before,after,test]=tasks[task%tasks.length]
 const done=u>=14.5,editing=u>=4,testing=!asking&&u>=10
 const age=m.phase-2.44,waiting=!done&&(isAway||asking&&age<0)
 const action=done?'All tests passed':isAway?'Waiting for Alec':asking?(age<0?'Needs approval':'Applying edits'):
  testing?'Running tests':editing?'Editing '+file:'Reading '+file
 c.save()
 c.translate(502,0)
 const rect=(x,y,w,h,color,r=0)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const text=(s,x,y,size,color=white,font='monospace',width=470)=>{
  c.fillStyle=color;c.font='bold '+size+'px '+font;c.textBaseline='middle';c.fillText(s,x,y,width)
 }
 rect(0,0,522,384,'#13131f')
 rect(0,0,522,77,'#262338')
 // Small pixel robot with blinking eyes and a bobbing antenna.
 c.save();c.translate(22,19+Math.round(Math.sin(t*4)*2))
 rect(28,-8,6,11,peach);rect(24,-12,14,7,mint)
 rect(3,3,56,38,peach,5);rect(-3,14,7,16,peach);rect(58,14,7,16,peach)
 rect(10,11,42,21,'#191827',4)
 for(const x of [18,37])rect(x,17,7,t%4.3<.15?3:10,blue)
 rect(13,40,9,6,peach);rect(40,40,9,6,peach);c.restore()
 for(let i=0;i<3;i++)rect(432+i*25,33,13,13,done?mint:i===Math.floor(t*4)%3?white:'#68627e',7)
 rect(22,91,478,57,'#41345d',12)
 text('>',38,120,35,lilac);text(prompt,76,121,32,white,'monospace',409)
 if(done)text('✓',27,186,39,mint)
 else if(waiting)text('?',31,186,39,peach)
 else{
  c.strokeStyle=blue;c.lineWidth=6;c.lineCap='round'
  c.beginPath();c.arc(43,185,14,5*t,5*t+4.6);c.stroke()
 }
 text(action,76,186,35,done?mint:waiting?peach:blue,'sans-serif',419)
 if(!editing){
  text('$ cat '+file,29,239,29)
  for(let i=0;i<3;i++)rect(31,271+20*i,[310,409,244][i],9,i===Math.floor(t*3)%3?lilac:'#5b5874',3)
 }else if(!testing){
  rect(22,218,478,47,'#462637',6);rect(22,270,478,47,'#1f4037',6)
  text('- '+before,34,242,27,'#f9a6be')
  text('+ '+after.slice(0,Math.floor(typed*7))+(typed<3.7?'▌':''),34,295,27,mint,'monospace',450)
 }else{
  text('$ npm test',30,236,30,white)
  text((u>11.4?'✓ ':'  ')+test,31,278,28,u>11.4?mint:lilac)
  text(done?'✓ ready for review':'checking changes' + '.'.repeat(Math.floor(t*3)%4),31,317,25,done?mint:lilac)
 }
 rect(22,351,478,11,'#353147',6);rect(22,351,478*Math.min(1,u/14.5),11,done?mint:lilac,6)
 if(m.phase>0&&asking){
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  const opacity=smooth(m.phase/.32)*smooth((ASKING-m.phase)/.4)
  const x=-98+221*m.travel,y=184+113*m.travel-22*Math.sin(Math.PI*m.travel)
  const hover=x>=34&&x<=176&&y>=267&&y<=327
  c.save()
  c.globalAlpha=opacity
  c.translate(0,15*(1-opacity))
  rect(12,206,498,166,'#0c0b18',18)
  rect(14,204,494,160,'#a88bdb',16)
  rect(17,207,488,154,'#28253e',14)
  if(age<.32){
   text('Apply edits?',36,237,32)
   c.textAlign='center'
   for(const [i,label] of ['Apply','Review','Skip'].entries()){
    const left=34+i*156,active=i===0&&hover,press=active?3*m.click:0
    rect(left,267+press,142,60-press,active?(age>=0?mint:lilac):'#474262',10)
    text(label,left+71,298+press,29,active?'#181426':white,'sans-serif',125)
   }
   if(age>=0){
    c.globalAlpha*=1-age/.32;c.strokeStyle=mint;c.lineWidth=5
    c.beginPath();c.arc(x,y,9+age*95,0,Math.PI*2);c.stroke()
   }
  }else{
   c.textAlign='center'
   text('✓ Edits applied',261,284,36,mint)
  }
  c.restore()
  c.save()
  c.globalAlpha=m.reach
  c.translate(x,y);c.scale(1-.15*m.click,1-.15*m.click)
  c.fillStyle='#fff';c.strokeStyle='#141120';c.lineWidth=4;c.lineJoin='round'
  c.beginPath();c.moveTo(0,0);c.lineTo(6,44);c.lineTo(16,32);c.lineTo(25,50)
  c.lineTo(34,45);c.lineTo(25,28);c.lineTo(41,26);c.closePath();c.fill();c.stroke()
  c.restore()
 }
 c.restore()
}
