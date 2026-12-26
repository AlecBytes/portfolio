import * as T from 'three-office'

// A low sneaker that points toward -Z, with the ankle above its origin. Each row is a height, half
// width, front and back.
const SOLE=[[.026,.126,-.372,.128],[.036,.14,-.392,.142],[.078,.142,-.394,.143],[.094,.134,-.38,.134]]
const UPPER=[[.085,.132,-.374,.131],[.125,.131,-.364,.13],[.16,.121,-.318,.127],[.19,.111,-.238,.124],[.22,.102,-.158,.12],[.246,.096,-.11,.115],[.254,.086,-.098,.104]]

export function buildShoe(shoe,{obj,sculpt,strand,color,sole,lace}){
 const cloth=new T.MeshStandardMaterial({color,roughness:.8}),rubber=new T.MeshStandardMaterial({color:sole,roughness:.6})
 sculpt(shoe,rubber,SOLE.map(row=>[...row,0,.86]),28)
 sculpt(shoe,cloth,UPPER.map(row=>[...row,0,.9]),28)
 // A line around the sole, and the rubber toe cap.
 sculpt(shoe,lace,[[.05,.1425,-.3955,.1445,0,.86],[.058,.1425,-.3955,.1445,0,.86]],28)
 sculpt(shoe,rubber,[[.085,.108,-.383,-.2],[.122,.1,-.373,-.21],[.146,.074,-.35,-.23],[.153,.03,-.325,-.26]],20)
 // Laces climb the slope toward the ankle.
 for(let i=0;i<4;i++){
  const y=.171+.019*i,z=-.292+.052*i,wide=.05+.003*i
  obj(shoe,strand([[-wide,y-.012,z+.018],[-wide*.5,y+.004,z-.002],[wide*.5,y+.004,z-.002],[wide,y-.012,z+.018]],[.007,.0085,.0085,.007],6),rubber,0,0,0)
 }
}
