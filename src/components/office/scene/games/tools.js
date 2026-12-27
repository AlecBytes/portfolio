// Shared by the games.
const {max,min}=Math
export const clamp=(v,a=0,b=1)=>min(b,max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,smooth=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}
// The same sequence for the same seed, from 0 to 1.
export const dice=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647}
// Draws something once onto a canvas of its own.
export function picture(w,h,draw,scale=1){
 const canvas=document.createElement('canvas');canvas.width=w*scale;canvas.height=h*scale
 const c=canvas.getContext('2d');c.scale(scale,scale);draw(c,w,h)
 return canvas
}
