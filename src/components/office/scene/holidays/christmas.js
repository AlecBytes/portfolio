import {buildSantaHat} from './santaHat.js'
import {buildSleigh} from './sleigh.js'

export function build({obj,sculpt,texture,red,sky}){
 const sleigh=buildSleigh(texture,sky.sleigh.value)
 sky.sleighPicture.value=sleigh.map
 return {
  hat:{object:buildSantaHat({obj,sculpt,red,white:'#f3ecea'}),isWide:true,hidesHair:true},
  sky:sleigh,
  dispose(){sleigh.map.dispose()},
 }
}
