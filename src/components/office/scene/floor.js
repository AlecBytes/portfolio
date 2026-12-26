import * as T from 'three-office'
import {cutWalnut,fill,layOut,noise,shadeWalnut,shades} from './walnut.js'
// A toasted white oak floor, and the foundation below it in the same wood. All of it is one slab, cut like the
// desk and drawn once into one picture, so it costs a single draw. The boards run from left to right. Along
// the edges their sides and ends show as a lip, above a groove and a long board that covers the foundation.
//
// The slab reaches a hair past the walls, so that no two faces share a plane.
const size={length:6.22,depth:4.7,thick:.273,corner:.03,round:.012},slab=layOut({...size,wide:2048})
const {length:LONG,depth:DEEP,thick:THICK,px,flat,end,margin,wide:WIDE,tall:TALL}=slab
const TOP=.023,LIP=.056,GROOVE=.011,TONES=shades(['#38251b','#5b3f2d','#7c5940','#966f51','#ad8763'])
// Where the boards of each row meet, from the left, with the back row first. Neighbors never meet close
// together. The front rows and the left end are the ones a visitor sees most.
const ROWS=[[2.1,4.4],[1.2,3.5],[2.7,5.2],[.8,3.1,4.9],[1.9,4.2],[1.1,3.6,5.4],[2.5,4.7],[.9,3.2,5.1],[2,4.3],[1.3,3.7,5.5],[2.6,4.8],[.75,3,5.2],[1.8,4.1],[1.15,3.4,5.35],[2.35,4.6]]
const ROW=DEEP/ROWS.length
// Thin washes that make some boards a little warmer, grayer or darker than others.
const TINTS=['rgba(146,88,48,.12)','rgba(106,94,84,.14)','rgba(62,38,24,.14)','rgba(182,146,104,.1)']

// The same floor every time, so the poster matches the live scene.
let seed
const random=()=>(seed=seed*16807%2147483647)/2147483647
const between=(low,high)=>low+(high-low)*random()

// A board from a log of its own. Most are cut close to the heart, which draws arches. The others are cut far
// from it, so their grain runs straight.
function saw(){
 const isStraight=random()<.38,turn=random()<.5?-1:1
 return {own:between(0,900),heart:turn*(isStraight?between(.42,.7):between(0,.1)),below:isStraight?between(.08,.22):between(.16,.36),lean:between(-.055,.055),tone:between(-.12,.11)}
}
// How light a board is, from 0 to 1, at x along it, z across from its middle and y below its top.
function grain({own,heart,below,lean,tone},x,z,y,bite=1){
 const side=z-heart+.075*(noise(x*.55+own,own)-.5)+.014*(noise(x*2.2+own,z*8+own)-.5)
 const deep=below-y+lean*x+.1*(noise(x*.42+own,3.5)-.5)
 const radius=Math.sqrt(side*side+deep*deep)
 const ring=radius*34+1.5*noise(radius*7+own,x*.3+own),part=ring-Math.floor(ring)
 // Each ring of oak opens with a sharp band of large pores, which thins out into dense, pale wood. The band
 // is made of short dashes, not a solid line.
 const band=part<.1?part/.1:(1-(part-.1)/.9)**2.6
 const dashes=.5+.5*noise(x*7+own,(z+y)*120+own)
 const streak=noise(x*.45+own,radius*15+own)-.5,fiber=noise(x*3+own,(z+y)*88+own)-.5
 return .66+tone-bite*.42*band*dashes*(.45+.55*noise(x*.8+own,z*4+own))+.2*streak+.13*fiber
}
// A fine dark gap between two boards, with a paler edge beside it where they are eased.
function seam(paint,x,y,w,h){
 const isAlong=w>h
 paint.fillStyle='rgba(38,22,14,.62)';paint.fillRect(x,y,w,h)
 paint.fillStyle='rgba(240,214,176,.16)';paint.fillRect(isAlong?x:x+w,isAlong?y+h:y,isAlong?w:1,isAlong?1:h)
}

function drawFloor(paint){
 seed=911
 paint.fillStyle='#8a6a4c';paint.fillRect(0,0,WIDE,TALL)
 // Grain runs along a board, so it needs fewer points that way than across.
 const board=(left,top,w,h,light)=>fill(paint,left,top,w,h,Math.ceil(w/9),h,light,TONES)
 const cover=(left,top,w,h,long,scale)=>{
  const wood={...saw(),heart:.05,below:.2,lean:.02,tone:-.1}
  board(left,top,w,h,(u,v)=>grain(wood,u*long,v*h/scale-.1,0))
  // The light from the open side is warmer than the light from above, and would turn it orange.
  paint.fillStyle='rgba(98,90,84,.2)';paint.fillRect(left,top,w,h)
 }
 // The front row carries its grain on over the edge.
 const front=Math.round((THICK+DEEP)*px)+Math.round(LIP*px),groove=Math.round(GROOVE*px),ends=[]
 ROWS.forEach((joints,n)=>{
  const top=Math.round((THICK+n*ROW)*px),bottom=n===ROWS.length-1?front:Math.round((THICK+(n+1)*ROW)*px),h=bottom-top
  for(const [i,from] of [0,...joints].entries()){
   const wood=saw(),to=joints[i]??LONG,left=Math.round(from*px),w=Math.round(to*px)-left
   if(!i)ends.push(wood)
   board(left,top,w,h,(u,v)=>{
    const z=(top+v*h)/px-THICK,drop=Math.max(0,z-DEEP)
    return grain(wood,u*(to-from),z-drop-(n+.5)*ROW,drop)
   })
   paint.fillStyle=TINTS[Math.floor(random()*TINTS.length)];paint.fillRect(left,top,w,h)
   if(i)seam(paint,left,top,2,h)
  }
  if(n)seam(paint,0,top,WIDE,2)
 })
 cover(0,front+groove,WIDE,flat-front-groove,LONG,px)
 // Pores follow the grain, most of them dark.
 for(const [color,count,width] of [['rgba(58,36,22,.2)',9000,.9],['rgba(226,200,164,.13)',3200,1]]){
  paint.strokeStyle=color;paint.lineWidth=width;paint.beginPath()
  for(let i=0;i<count;i++){
   const x=random()*WIDE,y=between(THICK*px,flat),long=4+26*random()**2
   paint.moveTo(x,y);paint.lineTo(x+long,y+random()-.5)
  }
  paint.stroke()
 }
 // The left end shows the rings of each board, a little darker because the ends soak up more oil.
 const lip=Math.round((margin+LIP)*end),low=flat+lip,cut=Math.round(GROOVE*end),across=Math.round(DEEP*end)
 ends.forEach((wood,n)=>{
  const left=Math.round(n*ROW*end),w=Math.round((n+1)*ROW*end)-left
  fill(paint,left,flat,w,lip,w,lip,(u,v)=>grain(wood,0,(u-.5)*ROW,Math.max(0,v*lip/end-margin),.7)-.07,TONES)
  if(n)seam(paint,left,flat,2,lip)
 })
 cover(0,low+cut,across,TALL-low-cut,DEEP,end)
 // The grooves, with a little light on the edge below.
 for(const [y,h,w] of [[front,groove,WIDE],[low,cut,across]]){
  paint.fillStyle='#21150f';paint.fillRect(0,y,w,h)
  paint.fillStyle='rgba(238,208,168,.3)';paint.fillRect(0,y+h,w,2)
 }
}

// resting lists what stands against the floor and never moves: the middle, width, depth and corner radius of
// each thing. The floor is darker around them, which is part of the picture.
export function buildFloor(scene,resting,{obj,texture,anisotropy}){
 const [paint,{map}]=texture(WIDE,TALL,{willReadFrequently:true})
 drawFloor(paint)
 // The shade is soft, so it is drawn at a quarter of the size, which takes far less time.
 const small=layOut({...size,wide:WIDE/4}),soft=document.createElement('canvas');soft.width=small.wide;soft.height=small.tall
 shadeWalnut(soft.getContext('2d',{willReadFrequently:true}),small,resting,-LONG/2,-DEEP/2,[[.3,.3,.02],[.06,.3,.004]])
 paint.drawImage(soft,0,0,WIDE,4*small.tall)
 map.anisotropy=anisotropy
 // A satin finish. Like the walnut, it stays above the roughness where lighting.js adds drawn reflections.
 // The color is over 1 so that lighting.js brightens the oak at night, when it would look like walnut.
 const oak=new T.MeshStandardMaterial({map,color:new T.Color(1.62,1.66,1.6),bumpMap:map,roughness:.5})
 return obj(scene,cutWalnut([slab],WIDE,TALL),oak,0,TOP,0)
}
