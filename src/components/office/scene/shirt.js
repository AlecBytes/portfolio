import * as T from 'three-office'

// Each row is a height, half width, front and back, with the front facing -Z. The body slopes from
// the neck to the shoulders, where the sleeves join, and is cut loose in front to clear the legs.
const BODY=[[-.088,.376,-.291,.238],[0,.368,-.28,.232],[.11,.352,-.262,.224],[.25,.328,-.24,.212],[.42,.345,-.24,.212],[.58,.376,-.25,.208],[.7,.4,-.252,.2],[.78,.394,-.238,.19],[.84,.338,-.212,.176],[.885,.25,-.18,.158],[.915,.186,-.158,.142],[.93,.168,-.15,.134]]
const HEM=[[-.097,.379,-.294,.241],[-.077,.381,-.296,.243]]
// Relative to the shoulder, with the arm hanging down.
const SLEEVE=[[-.3,.13,-.148,.138],[-.2,.138,-.159,.143],[-.1,.149,-.168,.147],[0,.151,-.163,.143],[.06,.133,-.142,.125],[.1,.092,-.1,.092],[.118,.045,-.055,.05],[.122,.008,-.012,.01]]
const CUFF=[[-.309,.132,-.15,.14],[-.287,.134,-.153,.141]]

const near=(y,middle,reach)=>Math.exp(-(((y-middle)/reach)**2))
// How far the cloth stands out, by the angle around the body and the height. It gathers at the waist,
// mostly at the sides, and hangs in soft folds from the shoulder blades.
const bodyFolds=(a,y)=>.008*Math.sin(y*44+2.2*Math.sin(a*2+.6)+a)*near(y,.1,.13)*(.35+.65*Math.sin(a)**2)+.006*Math.sin(a*7+y*8)*near(y,.38,.2)
const sleeveFolds=side=>(a,y)=>.007*Math.sin(y*58+side*a*2)*near(y,-.13,.09)

// A smooth tube through the rows. The lower end is closed by its own disc, so the edge stays crisp.
function loft(rows,steps,around,folds=()=>0){
 const curve=new T.CatmullRomCurve3(rows.map(([y,width],i)=>new T.Vector3(width,y,i)))
 const points=[],indices=[]
 for(let j=0;j<=steps;j++){
  const {x:width,y,z:row}=curve.getPoint(j/steps),k=Math.min(rows.length-2,Math.max(0,Math.floor(row))),f=T.MathUtils.clamp(row-k,0,1)
  const front=T.MathUtils.lerp(rows[k][2],rows[k+1][2],f),back=T.MathUtils.lerp(rows[k][3],rows[k+1][3],f)
  for(let i=0;i<around;i++){
   const a=i*2*Math.PI/around,out=folds(a,y)
   points.push((width+out)*Math.sin(a),y,(back+front)/2-((back-front)/2+out)*Math.cos(a))
   if(j){
    const low=(j-1)*around+i,next=(j-1)*around+(i+1)%around
    indices.push(low,low+around,next,next,low+around,next+around)
   }
  }
 }
 // The top closes smoothly.
 const top=steps*around
 for(let i=1;i<around-1;i++)indices.push(top,top+i+1,top+i)
 const disc=points.length/3
 points.push(...points.slice(0,around*3))
 for(let i=1;i<around-1;i++)indices.push(disc,disc+i,disc+i+1)
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(points,3));shape.setIndex(indices);shape.computeVertexNormals()
 return shape
}

// Returns a function that adds a sleeve to an arm. side is -1 or 1.
export function buildShirt(torso,{obj,color,trim}){
 const cloth=new T.MeshStandardMaterial({color,roughness:.88}),edge=new T.MeshStandardMaterial({color:trim,roughness:.88})
 obj(torso,loft(BODY,44,56,bodyFolds),cloth,0,0,0)
 obj(torso,loft(HEM,1,56),edge,0,0,0)
 return (arm,side)=>{
  obj(arm,loft(SLEEVE,22,32,sleeveFolds(side)),cloth,0,0,0)
  obj(arm,loft(CUFF,1,32),edge,0,0,0)
 }
}
