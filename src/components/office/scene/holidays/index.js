// The holidays that the office celebrates. Each file downloads only when its holiday is shown, on its own
// days or once a visitor picks it, so the rest of the year it adds nothing to the page's first load.
//
// To add a holiday, put its file in this folder and add it here, to the dates in previews.js and to the
// buttons in OfficeHoliday.jsx, then redraw the stills. Its build function receives tools from room.js and
// returns the parts below. Only hat is required. It must not add them to the scene, because room.js puts
// them in and takes them out again.
//  hat      {object,isWide,hidesHair}, placed relative to Alec's head. isWide opens the headphone band
//           further, to fit over it. hidesHair takes away the locks of hair on top.
//  room     an object with everything that stands or hangs in the room.
//  petHats  {dog,tortoise}, each placed relative to the pet's head.
//  sky      what happens outside the window: update(look,delta,motionOn,stretch), hide(), and isDry if it
//           stops the rain. See the sleigh and the fireworks.
//  isParty  whether Alec gets up and stretches when the room sees midnight strike.
//  update({t,yaw,hour,struck,isTraveling}) runs in every frame. yaw is how far the camera is turned. struck
//           counts the seconds since the room saw midnight. It is null before that, and Infinity if the time
//           only passed over it.
//  card()   what the monitor shows instead of the code: {key,draw(c)}, or null. It is drawn again when key
//           changes, in units of 1024×384.
//  dispose() releases what is not in the scene.
export const holidays={
 christmas:()=>import('./christmas.js').then(({build})=>build),
 'new-years-eve':()=>import('./newYear.js').then(({buildEve})=>buildEve),
 'new-years-day':()=>import('./newYear.js').then(({buildDay})=>buildDay),
}
