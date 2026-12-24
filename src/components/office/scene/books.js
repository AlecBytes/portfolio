import * as T from 'three-office'

// Spine colors nod to well-known editions without copying their covers. Sizes keep real thickness,
// but the books are shorter than real ones so they fit under the top of the wall. The sign's violet
// light turns cream pink, so pale cloth is mixed toward yellow.
const BOOKS=[
 {title:['The Pragmatic Programmer'],by:'Hunt · Thomas',cloth:'#22345c',ink:'#ffd993',thick:.09,tall:.42},
 {title:['Clean Code'],by:'Martin',cloth:'#23262f',ink:'#f4f1e6',band:'#4f9fc4',thick:.085,tall:.41},
 {title:['Design Patterns'],by:'Gamma et al.',cloth:'#e6e6b0',ink:'#8a2230',band:'#8a2230',thick:.09,tall:.43},
 {title:['Refactoring'],by:'Fowler',cloth:'#1f7a78',ink:'#fff3d8',thick:.09,tall:.42},
 {title:['Structure and Interpretation','of Computer Programs'],by:'Abelson · Sussman',cloth:'#7a45b8',ink:'#ffe39a',thick:.11,tall:.41,isSerif:true},
 {title:['Code Complete'],by:'McConnell',cloth:'#d98a2b',ink:'#2a1a14',band:'#2a1a14',thick:.12,tall:.42},
 {title:['Introduction to Algorithms'],by:'Cormen et al.',cloth:'#b03a34',ink:'#fff3d8',band:'#e9c46a',thick:.14,tall:.45,isSerif:true},
 {title:['Domain-Driven Design'],by:'Evans',cloth:'#2f5f43',ink:'#f6efd6',thick:.1,tall:.43},
 {title:['The Mythical Man-Month'],by:'Brooks',cloth:'#d2c07c',ink:'#4a2418',band:'#8f4a2a',thick:.07,tall:.39,isSerif:true},
]
const DEEP=.27,BOARD=.007,LENGTH=768

// The largest size that fits, so long titles are not cut off.
function fit(paint,text,font,size,room){
 paint.font=font(size)
 const width=paint.measureText(text).width
 if(width>room)paint.font=font(size*room/width)
}

// One picture holds every spine as a row, lying on its side with the top of the book at the left.
function printSpines(texture){
 const rows=BOOKS.map(({thick,tall})=>Math.round(LENGTH*thick/tall))
 const height=rows.reduce((sum,row)=>sum+row,0),[paint,{map}]=texture(LENGTH,height)
 paint.textBaseline='middle'
 let y=0
 const spans=BOOKS.map(({title,by,cloth,ink,band,isSerif},i)=>{
  const row=rows[i],middle=y+row/2,face=isSerif?'Georgia, serif':'Arial, sans-serif'
  paint.fillStyle=cloth;paint.fillRect(0,y,LENGTH,row)
  // Cloth creases darken where the spine turns into the covers.
  const turn=paint.createLinearGradient(0,y,0,y+row)
  for(const [stop,color] of [[0,'rgba(0,0,0,.4)'],[.14,'rgba(0,0,0,0)'],[.86,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.4)']])turn.addColorStop(stop,color)
  paint.fillStyle=turn;paint.fillRect(0,y,LENGTH,row)
  paint.fillStyle=band??ink
  for(const x of band?[22,LENGTH-36]:[28,LENGTH-32])paint.fillRect(x,y,band?14:4,row)
  paint.fillStyle=ink;paint.textAlign='left'
  title.forEach((line,j)=>{
   const size=title.length>1?row*.33:row*.52
   fit(paint,line,n=>`bold ${n}px ${face}`,size,505)
   paint.fillText(line,54,middle+(j-(title.length-1)/2)*row*.36)
  })
  paint.textAlign='right'
  fit(paint,by,n=>`${n}px ${face}`,row*.25,135)
  paint.fillText(by,LENGTH-50,middle)
  const span=[1-y/height,1-(y+row)/height]
  y+=row
  return span
 })
 return {map,spans}
}

// Stands the books upright from left to right. x is the left end and y the top of the shelf.
export function buildBooks(parent,x,y,z,{group,obj,box,texture}){
 const {map,spans}=printSpines(texture)
 map.anisotropy=8
 const print=new T.MeshStandardMaterial({map,roughness:.62})
 let left=x
 BOOKS.forEach(({cloth,thick,tall},i)=>{
  const isLast=i===BOOKS.length-1,lean=isLast?.2:0
  // Pivots on its lower left corner. The last book rests its top against the one before it.
  const book=group(parent,left+tall*Math.sin(lean),y,z+[0,.006,-.004][i%3])
  book.rotation.z=lean
  for(const s of [0,1])box(book,cloth,s?thick-BOARD/2:BOARD/2,tall/2,0,BOARD,tall,DEEP)
  box(book,'#ead9b8',thick/2,tall/2,-.004,thick-2*BOARD,tall-.02,DEEP-.012)

  // A slightly rounded spine. Titles read downward, as on English books.
  const spine=new T.PlaneGeometry(thick,tall,8,1),{position,uv}=spine.attributes,[top,bottom]=spans[i]
  for(let k=0;k<position.count;k++){
   const across=position.getX(k)/thick+.5
   position.setZ(k,.014*(1-(2*across-1)**2))
   uv.setXY(k,.5-position.getY(k)/tall,bottom+(top-bottom)*across)
  }
  spine.computeVertexNormals()
  obj(book,spine,print,thick/2,tall/2,DEEP/2)
  left+=thick+.003
 })
}
