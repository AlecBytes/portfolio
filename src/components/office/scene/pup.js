import * as T from 'three-office'
// Apricot Chi-Poo. Locks taper toward the ends of the coat. Returns move, which animates it, and
// greet, for when a visitor pets it.
export function buildPup(pup,{obj,ball,rod,group,stroke,shadow,canvas}){
const ginger='#b8733e',honey='#de9e5f',milk='#f3c58b'
pup.rotation.y=-.76
shadow(pup,0,.006,0,1.16,.87)
const tuftGeo=new T.SphereGeometry(1,7,5)
const positions=tuftGeo.attributes.position
for(let i=0;i<positions.count;i++){
 const y=positions.getY(i),r=.74+.49*y
 positions.setXYZ(i,positions.getX(i)*r,y,positions.getZ(i)*r)
}
tuftGeo.computeVertexNormals()
function tuft(p,c,x,y,z,w,h,d,angle,lean=0){
 const lock=obj(p,tuftGeo,c,x,y,z,w,h,d)
 lock.rotation.set(lean,0,angle);return lock
}
const coat=[honey,'#e7ad6c','#cd8b4d','#efbb7e']
ball(pup,ginger,0,.289,-.088,.226,.285,.27)
ball(pup,honey,0,.401,.024,.205,.202,.188)
ball(pup,honey,0,.521,.031,.166,.13,.158)
// Soft overlapping locks from the throat to the forelegs.
ball(pup,honey,0,.338,.111,.157,.163,.102)
for(let j=-3;j<=3;j++){
 const edge=Math.abs(j)/3
 tuft(pup,coat[(j+4)%4],j*.04,.334+.038*edge,.193-.045*edge,.059,.114-.022*edge,.041,j*.09,.12)
 tuft(pup,coat[(j+6)%4],j*.048,.431-.022*edge,.199-.071*edge,.057,.089,.035,j*.12,-.14)
}
for(let s of [-1,1]){
 ball(pup,honey,s*.165,.16,-.108,.134,.154,.17)
 ball(pup,ginger,s*.205,.073,.001,.091,.062,.122)
 rod(pup,honey,[s*.125,.32,.089],[s*.127,.079,.164],.074)
 ball(pup,'#e8af70',s*.126,.065,.194,.089,.065,.108)
 for(let i=-1;i<2;i++)ball(pup,milk,s*.126+i*.042,.046,.266-.01*i*i,.034,.037,.046)
 for(let j=0;j<5;j++){
  tuft(pup,coat[j%4],s*(.106+.021*j),.218+.012*Math.sin(j*4),.186-.012*j,.041,.099,.028,s*.17,.21)
  tuft(pup,coat[(j+1)%4],s*(.135+.014*j),.435,.099-.041*j,.076,.099,.047,s*.41)
 }
}
const tail=group(pup,.187,.161,-.23)
stroke(tail,honey,[[0,0,0],[.128,.063,-.052],[.208,.17,-.031],[.165,.24,.008]],[.05,.065,.058,.017])
for(let i=0;i<6;i++)tuft(tail,coat[i%4],.15+.01*i,.106+i*.02,-.008,.04,.088,.039,.78+i*.22)
const muzzle=group(pup,0,.705,.065),eyes=[],ears=[]
ball(muzzle,honey,0,.014,0,.239,.218,.197)
ball(muzzle,ginger,0,-.048,.016,.235,.166,.187)
ball(muzzle,milk,0,-.14,.166,.134,.073,.095)
for(let s of [-1,1]){
 const flap=group(muzzle,s*.174,.148,-.022);ears.push(flap)
 tuft(flap,ginger,s*.103,-.102,.007,.139,.175,.095,s*.48)
 for(let j=0;j<9;j++){
  const u=j/8
  tuft(flap,['#af6539','#d9934f','#c47e46','#e9a960'][j%4],s*(.04+.133*u),-.094+.046*u+.015*Math.sin(j*4),.065-.033*u,.055,.17-.037*u,.052,s*(.17+u*.99),-.14)
 }
 for(let j=0;j<6;j++)tuft(muzzle,coat[j%4],s*(.164+.011*j),-.052+.022*Math.sin(j*3),.099-.013*j,.055,.118,.054,s*.28)
 const eye=group(muzzle,s*.107,.034,.173);eyes.push(eye)
 ball(eye,'#6c3e29',0,0,-.009,.066,.064,.035)
 ball(eye,'#281917',0,0,.004,.047,.049,.032)
 ball(eye,'#160f16',-s*.006,.002,.019,.035,.039,.023)
 ball(eye,'!#fff6e4',-.012,.021,.039,.01,.009,.004)
 ball(eye,'!#9f8a89',.019,-.013,.039,.004,.004,.003)
 for(let j=0;j<6;j++){
  tuft(muzzle,coat[j%4],s*(.026+.03*j),.139+.016*Math.sin(j*.85),.137-.009*j,.057,.109,.047,s*(.12+j*.11),-.28)
  tuft(muzzle,coat[(j+3)%4],s*(.054+.019*j),.109-.005*j,.193-.009*j,.036,.06,.028,s*.88,-.19)
 }
 ball(muzzle,milk,s*.071,-.062,.214,.102,.077,.083)
 for(let j=0;j<7;j++)tuft(muzzle,['#f5c98b','#dfa365','#eeb477'][j%3],s*(.046+.019*j),-.069-.007*j,.277-.012*j,.039,.075+.022*Math.sin(j*4),.028,s*(.38+.073*j),.08)
 for(let j=0;j<4;j++)tuft(muzzle,coat[j],s*(.089+.038*j),.208-.009*j,.012,.046,.066+.014*Math.sin(j*2),.056,s*(2.75-j*.32))
}
ball(muzzle,'#df9e60',0,-.006,.22,.079,.06,.073)
ball(muzzle,'#58332c',0,-.024,.298,.065,.043,.043)
ball(muzzle,'#392427',0,-.045,.304,.047,.034,.033)
for(let s of [-1,1])ball(muzzle,'#1b1012',s*.034,-.029,.331,.018,.014,.009)
ball(muzzle,'!#eac3ad',-.01,-.002,.332,.018,.005,.003)
stroke(muzzle,'#412628',[[-.084,-.108,.268],[0,-.116,.283],[.084,-.108,.268]],[.003,.009,.003])
stroke(muzzle,'#422925',[[0,-.065,.301],[0,-.092,.292],[0,-.115,.284]],[.008,.005,.004])
for(let i=-3;i<=3;i++)tuft(muzzle,i%2?milk:'#ffe2b9',i*.016,-.161,.246,.024,.045,.018,i*.11,.14)
const tongue=ball(muzzle,'#e38485',0,-.134,.275,.037,.03,.019)
let affection=-10,clock=0
function move(t){
 clock=t
 let excited=Math.max(0,1-(t-affection)/3)
 muzzle.rotation.z=-.085+.08*Math.sin(t*1.1)+excited*.32
 muzzle.rotation.y=.21*Math.sin(t*.76)-.075
 muzzle.rotation.x=-.18-.042*Math.cos(t*1.37)-excited*.088
 muzzle.position.y=.705+.006*Math.sin(t*3)+excited*.015*Math.sin(t*12)
 tail.rotation.z=.25+(.26+excited*.54)*Math.sin(t*6+excited*28)
 tongue.visible=excited>.05
 tongue.scale.y=.039*Math.min(1,excited*4)+.004*Math.sin(t*8)
 eyes.forEach(o=>o.scale.y=1-.95*Math.pow(Math.max(0,Math.cos(1.72*t)),160))
 ears.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.037*Math.sin(t*2)+excited*.21*Math.sin(t*12-.5)))
 if(excited>0)canvas.title='Good dog!'
 else if(canvas.title==='Good dog!')canvas.title=''
}
return {head:muzzle,move,greet(){affection=clock}}
}
