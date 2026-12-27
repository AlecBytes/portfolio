// The games Alec can play on the monitor. Each file downloads the first time its game is due, so a game
// adds nothing to the page's first load. He starts with the first and takes the next one each time.
//
// To add a game, put its file in this folder, export createGame() from it and add a line below. glow
// is the color that the game casts on him from the monitor. createGame returns:
//  pad      what he does with the controller at this moment. gaming.js moves his thumbs, fingers and body
//           from it, so a game must read the same pad to move its player. See newPad.
//  reset()  back to the title screen, when he picks up or puts down the controller.
//  start(isShort) he has settled in the chair and presses a button on the title screen. isShort asks for
//           a round of under a minute, for when he takes a break by himself.
//  isOver() whether a round has ended and its result has been up long enough to read.
//  step(dt) moves the game on by up to a tenth of a second. It is not called while the room is paused.
//  draw(c)  draws the whole monitor in units of 1024×384 on a 2D canvas. It may be drawn at twice the size.
export const games=[
 {name:'Neon Coast',glow:0xff86b8,load:()=>import('./racing.js')},
 {name:'Shellcaster',glow:0x8fd0c8,load:()=>import('./shellcaster.js')},
]

// steer and lift move the left stick from -1 to 1, right and up. gas and brake pull the triggers, from 0
// to 1. button is the letter that the right thumb is on, or null, and press is how far down it is.
// thrill leans him toward the screen at 1 and back into the chair at -1. jolt shakes him, and cheer raises
// the controller, both from 0 to 1.
export const newPad=()=>({steer:0,lift:0,gas:0,brake:0,button:null,press:0,thrill:0,jolt:0,cheer:0})
