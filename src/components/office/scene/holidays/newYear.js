import * as T from 'three-office'
import {buildConfetti} from './confetti.js'
import {drawCountdown,drawGreeting} from './countdown.js'
import {buildDecorations} from './decorations.js'
import {RISE,buildFireworks} from './fireworks.js'
import {buildCrown,buildPartyHats} from './partyHat.js'

// New Year's Eve and the day after. The eve turns into the party once the room sees midnight: a countdown on
// the monitor, a finale over the lake and confetti, which still lies there the next day.
const COUNT=10
// The year that begins, or began today.
function newYear(){
 const now=new Date(),isFirst=now.getMonth()===0&&now.getDate()===1
 return now.getFullYear()+(isFirst?0:1)
}

function build(isEve,tools){
 const year=newYear(),room=new T.Group(),{obj}=tools
 const sway=buildDecorations(room,{year,isEve},tools),throwConfetti=buildConfetti(room)
 // Seconds until midnight, and seconds since. See index.js.
 let left=Infinity,since=null,frame=0
 // The shortest and longest time between shells.
 const fireworks=buildFireworks(tools,()=>{
  if(!isEve)return [2.2,5.5]
  // The first shell of the new year bursts as the countdown ends.
  if(left<COUNT&&left>RISE)return null
  if(left<=RISE||since<40&&since!==null)return [.45,.95]
  return since<600&&since!==null?[.8,2]:[1.1,2.8]
 })
 const partyHat=buildPartyHats(tools),dog=partyHat(.74),tortoise=partyHat(.3)
 dog.position.set(.02,.225,-.01);dog.rotation.set(.05,0,-.14)
 tortoise.position.set(-.095,.07,0);tortoise.rotation.z=.12
 let hat
 if(isEve){
  // Behind the headphone band, tilted back.
  hat=partyHat(1);hat.position.set(-.035,.335,.17);hat.rotation.set(.42,0,.1)
 }else hat=buildCrown({obj})
 return {
  hat:{object:hat,isWide:!isEve,hidesHair:false},
  room,petHats:{dog,tortoise},sky:fireworks,isParty:isEve,
  update({t,yaw,hour,struck,isTraveling}){
   left=isTraveling?Infinity:86400-hour*3600;since=struck;frame=Math.floor(t*12)
   sway(t,yaw);throwConfetti(isEve?struck:Infinity)
  },
  card(){
   if(!isEve)return null
   if(left<=COUNT)return {key:'countdown '+Math.floor(left*12),draw:c=>drawCountdown(c,left,year)}
   const seconds=86400-left
   return since!==null&&seconds<60?{key:'greeting '+frame,draw:c=>drawGreeting(c,seconds,year)}:null
  },
  dispose(){fireworks.map.dispose()},
 }
}
export const buildEve=tools=>build(true,tools)
export const buildDay=tools=>build(false,tools)
