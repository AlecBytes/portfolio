import * as T from 'three-office'
import {MOONRISE,MOONSET,SUNRISE,SUNSET,TWILIGHT} from '../time.js'
// What the light is like at every hour. Values between two rows are blended.
// sky and ground fill the room, front comes from the open side, and sun shines through the window.
// zenith, horizon and land color the view outside, and windowLevel is how much soft light it sends in.
// glow scales the small lights of the sign, computer, shelves and picture, which fade next to daylight.
const night={sky:'#cdbcff',ground:'#8a6a9c',skyLevel:.6,windowLevel:.14,front:'#dcb0ff',frontLevel:1.05,sun:'#ff8a4a',sunLevel:0,zenith:'#1b2360',horizon:'#5a4a92',land:'#2c3260',exposure:1.75,glow:1,shine:1.6}
const table=[
 [0,night],
 [5,night],
 [5.9,{sky:'#a9a4f0',ground:'#85669c',skyLevel:.8,windowLevel:.4,front:'#d0a8f4',frontLevel:1.1,sun:'#ff9a70',sunLevel:0,zenith:'#2f3f92',horizon:'#d98a9c',land:'#5a5480',exposure:1.6,glow:.85,shine:1.5}],
 [6.9,{sky:'#ffc6cc',ground:'#a5748c',skyLevel:1.15,windowLevel:.85,front:'#ffc0c4',frontLevel:1.25,sun:'#ffa66e',sunLevel:9,zenith:'#6f93dc',horizon:'#ffc690',land:'#e0a892',exposure:1.3,glow:.5,shine:1.4}],
 [8.6,{sky:'#e6ecff',ground:'#ad867c',skyLevel:1.6,windowLevel:1.7,front:'#ffeadc',frontLevel:1.8,sun:'#ffdcaa',sunLevel:11,zenith:'#4d99e8',horizon:'#dceffa',land:'#fff0dc',exposure:1.08,glow:.3,shine:1.3}],
 [12.5,{sky:'#ecf4ff',ground:'#b48e7c',skyLevel:1.95,windowLevel:2.2,front:'#fff6ec',frontLevel:2.1,sun:'#fff2d8',sunLevel:13,zenith:'#3b8de6',horizon:'#cfeaf9',land:'#ffffff',exposure:1,glow:.25,shine:1.3}],
 [16,{sky:'#f6eeee',ground:'#b48a76',skyLevel:1.7,windowLevel:1.8,front:'#ffecd6',frontLevel:1.9,sun:'#ffdf9f',sunLevel:13,zenith:'#4590e0',horizon:'#dcecf2',land:'#fff2d6',exposure:1.04,glow:.3,shine:1.3}],
 [18.1,{sky:'#ffdcc6',ground:'#a87c78',skyLevel:1.25,windowLevel:1.2,front:'#ffceb0',frontLevel:1.25,sun:'#ffa94c',sunLevel:15,zenith:'#5f8fd2',horizon:'#ffd48c',land:'#ffc588',exposure:1.14,glow:.42,shine:1.4}],
 [19.1,{sky:'#d9aee0',ground:'#8a6490',skyLevel:.95,windowLevel:.9,front:'#f0a8d0',frontLevel:1.05,sun:'#ff8038',sunLevel:14,zenith:'#5b5fb4',horizon:'#ff8f5c',land:'#bd766c',exposure:1.32,glow:.65,shine:1.5}],
 [20,{sky:'#a996f2',ground:'#7f5e9a',skyLevel:.8,windowLevel:.6,front:'#cd9cff',frontLevel:1.08,sun:'#ff6a3c',sunLevel:0,zenith:'#2c3182',horizon:'#cf6a90',land:'#54497a',exposure:1.56,glow:.9,shine:1.55}],
 [21,night],
 [24,night],
].map(([hour,row])=>[hour,Object.fromEntries(Object.entries(row).map(([name,value])=>[name,typeof value==='string'?new T.Color(value):value]))])

const {smoothstep,lerp,degToRad}=T.MathUtils
const look=Object.fromEntries(Object.entries(table[0][1]).map(([name,value])=>[name,value.isColor?value.clone():value]))
look.toSun=new T.Vector3();look.toMoon=new T.Vector3();look.moonColor=new T.Color();look.window=new T.Color()
const moonLow=new T.Color('#ffb45e'),moonHigh=new T.Color('#fff8e8')
// Returns the same object every time. Read it before the next call.
export function daylightAt(hour){
 const i=table.findIndex(([end])=>hour<end),[start,from]=table[i-1],[end,to]=table[i],k=smoothstep(hour,start,end)
 for(const name in from){
  if(from[name].isColor)look[name].lerpColors(from[name],to[name],k)
  else look[name]=lerp(from[name],to[name],k)
 }
 const path=(hour-SUNRISE)/(SUNSET-SUNRISE),p=T.MathUtils.clamp(path,0,1)
 look.isDay=path>0&&path<1
 // Hours since sunset or until sunrise. 0 by day.
 look.dark=look.isDay?0:hour<SUNRISE?SUNRISE-hour:hour-SUNSET
 look.sunLevel*=smoothstep(path,0,.035)*(1-smoothstep(path,.965,1))
 look.window.lerpColors(look.sky,look.horizon,.5)
 // 0 at sunrise and sunset, when lighting.js passes lights from the sun and the sky to the lamp or back.
 look.settled=look.isDay?smoothstep(path,0,.08)*(1-smoothstep(path,.92,1)):smoothstep(look.dark,.02,.5)
 // The window faces south, so the sun crosses it from left to right. In the evening it reaches the
 // desk and the instruments on the back wall.
 const height=degToRad(6+50*Math.sin(Math.PI*p)**1.3),turn=degToRad(lerp(-14,64,p**1.3))
 look.toSun.set(Math.cos(height)*Math.cos(turn),Math.sin(height),Math.cos(height)*Math.sin(turn))
 // Place in the view, from 0 to 1. It dips below the trees before it rises and after it sets.
 look.sunX=lerp(.16,.88,path);look.sunY=.33+.62*Math.sin(Math.PI*T.MathUtils.clamp(path,-.1,1.1))
 // The night painting, with its moon and rain, takes over from the live sky.
 look.night=look.isDay?0:smoothstep(look.dark,.55,TWILIGHT)
 look.moon=smoothstep(look.dark,.3,1.6)
 // The moon crosses the same way in a lower arc, so most of the night it hangs in the open sky
 // between the trees and the oak. Near the horizon it is larger and golden.
 const trip=((hour-MOONRISE+24)%24)/(MOONSET-MOONRISE+24),climb=Math.sin(Math.PI*Math.min(1,trip))**.6
 // Its glow and reflection fade in and out while the trees still hide it.
 look.moonUp=smoothstep(climb,0,.35)
 look.moonX=lerp(.12,.95,trip);look.moonY=.345+.15*climb
 look.moonSize=lerp(.036,.029,climb);look.moonTilt=lerp(.6,-.6,trip)
 look.moonColor.lerpColors(moonLow,moonHigh,smoothstep(climb,.35,.85))
 look.toMoon.set(3.6,4.38,lerp(-1.7,1.7,trip)).normalize()
 // 1 when the sun touches the horizon, and 0 once it is well up.
 look.sunLow=1-smoothstep(Math.sin(Math.PI*p),.12,.6)
 look.dusk=hour>SUNSET?smoothstep(look.dark,.1,.7)*(1-smoothstep(look.dark,1.6,2.4)):0
 // Beams show best when the sun is low.
 look.beam=look.sunLevel/13*lerp(1,.35,smoothstep(Math.sin(Math.PI*p),.3,.9))
 look.hour=hour
 return look
}
