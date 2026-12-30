# Home office

The office appears in the homepage hero, in an overlay above Home and at `/office`. This repository is the source for the portfolio version. See [ADR 0004](../decisions/0004-home-office.md) for the routing and renderer design.

## Find the right file

| Change | File in [src/components/office](../../src/components/office) |
| --- | --- |
| Furniture, characters, camera and gestures | `scene/room.js` |
| Les Paul and violin on the wall, and the walnut they hang from | `scene/guitar.js`, `scene/violin.js`, `scene/hangers.js` |
| Baseball and 8 ball on the shelves | `scene/baseball.js`, `scene/billiard.js` |
| Books above the sign, their titles and sizes | `scene/books.js` |
| How Alec picks up the controller, plays and puts it back | `scene/gaming.js` |
| Games on the monitor, and what a new one needs | `scene/games/index.js`, with one file for each game. `racing.js` is Neon Coast. `shellcaster.js` is Shellcaster, with its pictures in `shellcasterArt.js`. `tools.js` holds what they share. |
| Computer that holds up the left of the desk, its fans, cooling loop and lights | `scene/computer.js` |
| Latte, its cup and steam | `scene/latte.js` |
| Oak floor, and the foundation below it | `scene/floor.js` |
| Walnut desktop | `scene/desk.js` |
| Walnut grain, the shape of a slab and the shade on it, for the desk, shelves, windowsill, hangers and the frame of the green | `scene/walnut.js` |
| Floating shelves and the warm lights below them | `scene/shelves.js` |
| Black window frame, its glass and the walnut sill | `scene/window.js` |
| Painted walls, with their baseboard and soft shadows | `scene/walls.js` |
| Desk pad and its print | `scene/deskPad.js` |
| Purple GKD Pixel 2, which opens ROMnomicon and links to MinPoke | `scene/handheld.js` |
| Keyboard, its key colors and legends | `scene/keyboard.js` |
| Game controller on its dock, the left mouse and the right mouse | `scene/controller.js`, `scene/mouse.js`, `scene/masterMouse.js` |
| Colors, brightness and sun position for each hour | `scene/daylight.js` |
| Lights, sun and moon through the window, reflections and color response | `scene/lighting.js`, with beams and dust in `scene/sunbeams.js` |
| Watch, its hands and the time panel | `scene/watch.js`, `OfficeClock.jsx`, with shared times in `time.js` |
| Clock below the family picture, and its glow | `scene/wallClock.js` |
| Alec's hair, and how the headphones press it down | `scene/hair.js` |
| Alec's hands, shirt and sneakers | `scene/hand.js`, `scene/shirt.js`, `scene/shoe.js` |
| Alec's Herman Miller Sayl chair | `scene/chair.js` |
| How Alec gets up, stretches and sits down | `scene/stretch.js` |
| His walk to the putter and back | `scene/walk.js` |
| His putt and the putter | `scene/putt.js`, `scene/putter.js` |
| The green, its walnut frame, the cups, the ball and the track that returns it | `scene/green.js` |
| Joining parts that never move into one draw for each material | `scene/join.js` |
| Holidays, what each adds to the room and what a new one needs | `scene/holidays/index.js`. `christmas.js` has the Santa hat and the sleigh. `newYear.js` has New Year's Eve and New Year's Day, with their hats in `partyHat.js`, the banner, balloons and glasses in `decorations.js`, and `confetti.js`, `fireworks.js` and `countdown.js`. |
| Holiday button and its panel | `OfficeHoliday.jsx`. It shares `OfficePanel.jsx` with the time panel. |
| Red-footed tortoise and its walk | `scene/tortoise.js` |
| Chi-Poo, and how it reacts to being petted | `scene/pup.js` |
| Studio speakers and how they follow the music | `scene/speakers.js`, with levels from [musicLevels.js](../../src/components/musicLevels.js) |
| Lights on the headphones | `scene/headphoneLights.js`, with the same levels |
| Monitor code and coding agent | `scene/algorithms.js`, `scene/agent.js` |
| Santa's sleigh and the fireworks outside | `scene/holidays/sleigh.js`, `scene/holidays/fireworks.js`, shown by the window in `scene/view.js` |
| Sandhill cranes that cross the grass by day | `scene/cranes.js`, asked for by `scene/view.js` |
| Alligators that cross the lake, and their red eyes at night | `scene/gators.js`, asked for by `scene/view.js` |
| Edge of the oak that hides both, and the picture each is drawn in | `scene/pondside.js` |
| Lake, sky, rain, birds and fireflies outside | `scene/view.js`, `scene/weather.js` |
| Frame loop, visibility and cleanup | `scene/engine.js` |
| Loading, pause state and which stage has the canvas | `OfficeProvider.jsx` |
| Addresses of the four pictures, small and full | `pictures.js` |
| Stills shown while the room loads, which one a visitor gets, and the days of each holiday | `previews.js`, `OfficeStage.jsx`. [office-previews.mjs](../../scripts/office-previews.mjs) draws them. |
| Object names, descriptions and links | `content.js`. Ids match the targets in `room.js`. |
| Expanded controls | `OfficeExperience.jsx` |
| Object list, dialogs and the violin story, in the hero and expanded | `OfficeObjects.jsx`, `OfficeDialog.jsx`, `ViolinStory.jsx` |

The hero lives in [HeroOffice.jsx](../../src/components/home/HeroOffice.jsx). Runtime assets are in [public/office](../../public/office).

## Behavior to keep

- Expanding is one continuous move. The room grows from its place in the hero, the rest of the page floats away and the 3D graph keeps running behind it. Closing reverses it from any camera angle. See [ADR 0006](../decisions/0006-home-graph-3d.md).
- With reduced motion the page only fades, and the graph stays a still.
- Objects work in the hero and in the expanded view. The rest of the hero's gestures belong to the page, so a visitor can always scroll past it:

  | Input | Hero | Expanded |
  | --- | --- | --- |
  | Click, tap and object list | Yes | Yes |
  | Drag to rotate | Mouse only | Yes |
  | Wheel and pinch | Scroll or zoom the page | Zoom the room |
  | Arrow keys, plus, minus and 0 | No | Yes |

- The wheel zooms toward whatever is under the pointer when the zoom starts, and a pinch toward the fingers. The closest zoom is set so the book titles can be read.
- Expanding keeps the angle a visitor left the hero at. Closing eases back to the opening view.
- A tap that misses takes the nearest object within 18 pixels, because the lamp and other small objects are hard to hit on a phone.
- The Pause button beside the sound button stops the office and the [backdrop](presentation.md#homepage-backdrop), so it stays if only one of the two fails. Opening a story stops both.
- Loading starts after the page is idle. The small pictures download while the room is built. Asking for them together with the code slows down visitors who follow a link early. Shader errors are reported only in development, because checking them holds up the page. With reduced motion the hero keeps its still and downloads nothing until a visitor chooses Resume or Expand.
- Drawing stops when the hero is offscreen, the tab is hidden, a dialog is open or the hero is paused. The expanded view keeps drawing while paused so visitors can look around. A paused hero draws only while a visitor turns it, clicks the lamp or watches an action they started.
- Without WebGL 2, or if a script or texture fails, the still stays. Objects cannot be clicked, but the keyboard list still opens their links and stories.
- Keyboard visitors can focus the scene to rotate and zoom. The list of objects appears only while it has keyboard focus.
- The room opens at the visitor's local time and follows their clock, which never leaves the browser. The still shows the nearest of the times in `previews.js`, with the decorations of a holiday if it is one. Visitors with reduced motion or without WebGL 2 keep it in the hero. Without JavaScript it is the night.
- A short script in the page picks the still before the first paint, because the page is built ahead of time and cannot know the hour. Only that still downloads. It covers the canvas until the graphics card has finished the first frame, and then fades. Starting the fade any sooner shows an empty stage.
- Clicking the watch or the wall clock, or Set time in the expanded view, opens a panel that sets any hour, plays a whole day in 48 seconds or returns to the visitor's own time. A chosen time runs on in real time until the page reloads. The panel is not modal, so the light can be seen changing.
- The wall clock shows the same time as the watch. Its numerals, marks and hands light up as the sun goes down and fade at sunrise, following `glow` in `daylight.js`. They glow without a light of their own, so the clock costs almost nothing to draw.
- At night the general light stays low, and the lamp, monitor, sign, computer and moon do the work. The lamp starts off, as in the still. Clicking it turns it on or off until the page reloads.
- The computer is the left leg of the desk, so keep its top against the underside. Two intake fans fill its front and its left side is glass. Fans cool the graphics card. A pump, a reservoir with rising bubbles, tubes and a radiator cool the processor. The opening view looks down through the glass, so parts placed high on the wall hide behind the desk.
- Only one light casts shadows, because each shadow redraws the room and slows every pixel. By day it is the sun and at night the lamp, or the moon while the lamp is off. `arrange` in `lighting.js` decides. The sun and the night's light trade places at sunrise and sunset, when both have faded out. The moon's shadow is redrawn in every second frame, which keeps a night cheaper to draw than a day. Lights are never added or removed, so nothing compiles again.
- Every lit pixel pays for every light, even one that is off, so give an idle light a second job before adding one. The soft light of the window shares its light with the glow that the lamp throws back from the wall.
- By day the room is brightest near the window and fades away from it. `windowLevel` in `daylight.js` sets how much soft light the sky sends in, and `skyLevel` the light from everywhere. Raise one and lower the other, or the room turns flat or too bright. The light stands high behind the window wall, because lower down it leaves a gray shine on the oak.
- The sun and moon shine a picture of the window panes into the room. It uses `panes` from `window.js`, so it follows the window if that moves. The sun crosses the view from left to right, so it lands on the floor in the morning and on the guitar in the evening.
- The view outside resembles Alec's real office window. Keep its tree, lake, tree line and houses as they are. The sun and moon are drawn live in `view.js`, behind the leaves, with a path of light on the water below them. Never paint a sun, a moon or its reflection into a picture.
- The moon rises about 7:25 PM and sets about 6:35 AM every night, large and golden near the trees and paler higher up. Its phase is the real one for the visitor's date, worked out in `moon.js`, except that a thin crescent stays at new moon. The time panel shows the same phase and names it. `moonFace.js` draws its seas and craters.
- At Christmas, Santa's sleigh crosses the night sky. It first sets off after full night has shown for 30 seconds, then again every two minutes. It flies from right to left in front of the moon and behind the leaves, and takes 12 seconds. Daylight restarts the 30-second wait. The timing stops while paused, so visitors with reduced motion do not see it.
- By day a pair of sandhill cranes crosses the grass outside, about two thirds of the way to the water, and passes behind the oak. The first pair comes after 15 seconds of daylight and heads for the oak. The next comes back from it 50 to 90 seconds after the last has left, and so on. They stop twice to feed while one keeps watch, fade with the last of the sun and never show at night. They wait while paused, so visitors with reduced motion do not see them.
- Two alligators cross the lake, day and night, in either direction and behind the oak. The nearer one sets off after 20 seconds and the other 14 seconds later. Each returns 35 to 80 seconds after it leaves. Partway across, each sinks until little more than its eyes and back shows. As the light goes, their eyes start to shine red. Keep them small and dim. They also wait while paused.
- The cranes and alligators must not slow the page's first load. `wildlife` in `view.js` asks for each file only when the first of them is due, and they are drawn only while they cross. If a file cannot load, the window stays as it is and asks again later. Each picture needs a depth of its own between the view and the rain, set by `order` in `pondside.js`, or it flickers. `oak` in `pondside.js` traces the edge of the trunk in the painting, so trace it again if the painting changes.
- Night outside is the painting `pond.webp`. `pond-day.webp` is the same painting with its sky and open water cut out and its colors regraded for daylight, in front of a sky drawn in `view.js`. It downloads only when the room sees daylight, or once a visitor sets the time. By day the still waits up to three seconds for it. If it fails, the window stays at night.
- The room starts with the small pictures in [public/office/small](../../public/office/small), which are as sharp as the hero can show. The expanded view replaces them with the full ones after its move. If you change a picture, make its small copy again as WebP at quality 80: 640 pixels wide for the lake and 384 for the framed pictures.
- The diploma on the wall and in its dialog is [public/diploma.webp](../../public/diploma.webp), the same file that About shows, with its credential ID covered. If it changes, make its small copy again. It hangs just low enough that the shelf above does not hide its top in the opening view.
- Use `texture` alone for things that glow, and `printed` for drawings and photos that the room should light.
- Alec wears his headphones while the site is silent and hangs them under the desk while music plays. `useIsMuted` in [Sound](../../src/components/Sound.jsx) decides, so volume 0 counts as silent and music waiting for the violin does not. He finishes a stretch or putt first. While paused, they change place at once.
- Clicking the headphones or a speaker turns the site music on, or off if it is playing, and he takes the headphones off or puts them on. It works like the sound button, and also brings volume 0 back to 50. They count only where they can be seen, so a click on Alec never reaches the ones behind him.
- His hair flattens under the headphone band as it comes down, and springs back when he takes it off. If you change the band in `flexHeadset`, match `BAND_MIDDLE` and `BAND_ROOM` in `hair.js`.
- The desktop is a solid American black walnut slab. `walnut.js` works out its grain from the growth rings of four boards, so the top, edges and ends line up, and draws it once into a single picture. The shelves, the windowsill and the hangers of the instruments are cut by the same code, each from a log of its own.
- The soft shade under things on the desk is part of that picture, so it costs nothing to draw. If you move a speaker, the phone stand, the coffee, the monitor or the desk pad, update the list passed to `buildDesk` in `room.js`. Things on the pad have separate shades, set beside the other calls to `shadow`.
- The floor and its foundation are one slab of toasted white oak, cut by `cutWalnut` and drawn once into one picture. `floor.js` draws every board from a log of its own, so the ends on the left edge match the boards they belong to. The foundation is covered by a long board below a groove. Keep the tones a neutral brown, darker than they should look by day, because sunlight makes them paler and yellower. The shade around the walls, the rug, the green, the computer and the drawers is part of the picture. If you move one of those, update the list passed to `buildFloor` in `room.js`.
- The walls are one shape with one picture, drawn once by `walls.js`: plum plaster and a baseboard. The fine roller texture is a second, small picture that repeats, and shows only when zoomed in. The soft shade in the corner, above the floor and around everything on the walls is part of the large picture. If you move something that hangs on a wall or stands close to it, update the lists passed to `buildWalls` in `room.js`. The shelves and the window list their own shade, as `shelfShade` and `windowShade`. The baseboard is thin because the track of the green almost touches it.
- The two shelves on the left have warm lights in a groove below. Their light on the wall and the diploma is a picture, worked out once and added on top, so it costs one draw and no light. The small `shelf` light in `lighting.js` brightens the things on the shelves. Both follow `glow` in `daylight.js`. The bookshelf has none, because the sign hangs right under it. The room never turns far enough to show a shelf from below, so the grooves are not drawn.
- If you move something on a shelf, update the lists passed to `buildShelves` in `room.js`, which place the shade under it. Keep the shelves no thicker. The lower one would hide the top of the diploma, and the bookshelf the sign.
- The window frame is one shape, and the glass another. At the size of the hero its edges and grooves are thinner than a pixel and would break up into dashes, so the shader fades them in between 140 and 420 pixels a unit. Check the frame at both sizes after changing it.
- The glass follows the view back into the room to the monitor, the sign and the shelf lights, and adds a trace of each. Keep it faint, so the view outside stays clear.
- The right end of the windowsill stops just short of the leaning putter. Keep that gap if you change either one, and watch a whole putt.
- Keep the walnut's roughness above .35. Below that, `lighting.js` adds drawn reflections, which turn every flat top gray.
- The desk pad is Alec's LTT Northern Lights pad, 900 mm wide at the same scale as the keyboard and mice. `deskPad.js` draws its print in code from a photo, so there is no picture to download. Place anything that stands on it from `padTop`.
- The watch lies in the back right corner of the pad, along its right edge, with its bracelet open and 12 o'clock toward the monitor. It is 40 mm wide at the same scale, so an invisible box around it makes it easier to click.
- The controller stands at the back of the pad, below the monitor. Its dock is charcoal so that the purple controller stands out.
- Clicking the controller makes Alec stop coding and play. He rises over the desk with his left palm on the pad, lifts the controller out of its dock, takes it in both hands, rolls back and starts a game. Another click plays the same moves backward, also halfway through, and he goes on coding where he stopped. `time` in `gaming.js` runs from 0 at the keyboard to `TAKEN` in his chair. If you move the controller, the monitor, the desk or the chair, check that his right hand still reaches the dock.
- He finishes a stretch, a putt or his headphones before he picks up the controller, and puts it back before a stretch or a putt. If the music changes while he plays, he lays the controller in his lap and the game waits until his hands are back. No other break starts while he plays.
- By himself he takes breaks in turn, set by `ROUTINE` in `room.js`: a stretch, a game and a putt, with work in between. His own game is a short round, one lap or one short chapter, and he puts the controller back after the result. It waits while the room is paused. A click on the controller ends it.
- Play game in the expanded view starts a game and moves the camera over his shoulder, to `GAME_VIEW` in `room.js`. If he is already playing by himself, his round goes on and he stays for more. Stop game, or a click on the controller, moves the camera back to where it was, unless the visitor has moved it since. With reduced motion the camera jumps instead.
- Each game drives itself through a `pad`, the state of the controller. The car or the tortoise follows only that pad, and so do his thumbs, trigger fingers, shoulders and head, so what he does always matches the screen. Keep that rule in a new game. `games/index.js` says what a game must return and how to add one. He starts with Neon Coast and takes the next game each time. If a game could not load, it stays next.
- A game downloads only when he is about to play it for the first time, about a minute into a visit or after a click, so it never slows the page's first load. If it cannot load, he puts the controller back and the next click or break tries again. While he plays the monitor is drawn in every frame, and the light on him takes the game's `glow`. Pause freezes the game and shows PAUSED. With reduced motion a click still moves him, but the game waits on its title until Resume.
- The games are fictional and silent. Keep any part of a game's picture under three flashes a second. Average whole areas of the picture to measure that, because single pixels flicker as things pass.
- In Neon Coast, cars are placed by their true distance, never by interpolating between strips on the screen, or they hop as they pass.
- Shellcaster is a platform game in whole pixels at 512×192. A tortoise in a wizard's hat fixes bugs in a library and settles a two-headed Merge Conflict. Its look stays apart from the graph theme. Ten times a second Alec tries out several moves on a copy of the tortoise and presses the best. The copy and the game share `move`, `thumbs`, `bugAt` and `shotAt`, so change the rules there and never in only one of them. Bugs move by the clock alone, so that he can look ahead. Now and then he misses one on purpose. After such a change, play a few dozen rounds. He should win most of them, lose a heart in some, and never stand still for long.
- The purple GKD Pixel 2 stands on the middle shelf, left of the 8 ball so that the ball does not hide it in the opening view. It is 81 by 63 by 17 mm at the scale of the desk, drawn from the maker's picture of it, and has the same kind of box around it. Its back and bottom are bare, because the room never turns far enough to show them.
- The keyboard is Alec's Keychron K2 Wireless with 84 keys, at the same scale as the mice. In `keyboard.js`, a star marks a black key.
- The coding agent on the monitor follows Alec's mouse. It asks before it applies an edit, runs the tests once he has clicked and then starts the next task. While he is away on a break it waits for him. `agentWork` in `agent.js` fits each task between two clicks, so check every interval after changing `mouseBeat`.
- The monitor is redrawn 12 times a second, in every frame only while the pointer moves, and never while it is out of view. Zoomed in, its picture doubles in width and height so the text stays sharp, and zoomed out it returns to the small one. Draw it in units of 1024×384. `write` in `room.js` scales them.
- His fingers tap the keys while he types, and rest while a hand is on a mouse. The eight keys under them move too, so keep his hands over the home row when moving the keyboard.
- The chair is the neon green Sayl gaming chair, drawn from photos of it. The strands of its back are real shapes with gaps between them, so his shirt shows through. An invisible box behind them catches clicks. His elbows pass just over the arm pads, so check a stretch and a whole putt after changing the chair or his arms.
- To get up he first pushes the chair back, with his palms on the desk and his feet planted until his arms and legs are nearly straight. Then he tucks his feet in, pushes off his thighs and stands close to the desk. He sits down the same way in reverse. The putt shares these moves, so check both after changing `chairMoves`. For a putt the chair also rolls a little further, so that his hands clear its arms as he walks past. The walk starts and ends where he stands, so moving `STAND_Z` or the chair needs new footprints. Standing, he stretches with laced hands overhead, clear of the headphones and every hat.
- His walk to the putter is planned as footprints in `walk.js`. A planted foot never slides, and his hips, shoulders and arms follow his feet. He walks between the desk and the chair, and back on a wider route with steps of their own. Both ends must match the pose at the chair and at the ball.
- He putts three times in a row, set by `PUTTS` in `putt.js`. Each putt is one pendulum. His shoulders and the putter swing around the same point, and his head stays down until the ball is away. The ball leaves when the face reaches it, slows on the ramp and drops into the cup. He follows the ball back with his eyes and putts again, and after the last putt he leans the putter on the wall. The putter is sized to his arms, so a longer one bends his elbows and wrists. He holds it in his fingers, never in a fist. `wrap` in `hand.js` bends each finger until it rests on the grip, with the thumbs down the front. The forearm ends at the wrist, and the hand turns around it. The times after the strike, and when he walks off, follow from the ball's speed.
- The golf flag in the expanded view, Practice putting, starts the same putts and takes the camera behind the ball, in line with the cup. Once he has leaned the putter on the wall, it returns to the opening view. If he is stretching or walking back, the camera goes ahead and he putts next. If he is playing a game, he puts the controller back first. A visitor can turn and zoom the room meanwhile, and the return waits until they let go. Resetting the view or closing the office ends it, and he putts on. With reduced motion the camera cuts instead of moving. Clicking the putter leaves the camera alone. Play game during the putts takes the camera to the monitor, and Stop game then returns it to the opening view. `BEHIND_BALL` in `room.js` sets the view behind the ball, and `settleTo` makes every move of the camera that a visitor does not make by hand, also for Play game.
- The ball comes out of the side of the cup by the wall and rolls down a walnut track lined with turf to the spot it was hit from. `green.js` draws the track along the same straights and bends that the ball follows, so they cannot drift apart. The turf must stay at the height that `surface` gives, because the ball rolls on it. The ball stops at the angle it started from, so the next putt begins without a jump. The putter's head must stay clear of the end of the track, on the wall and in the swing.
- The turf, the lining of the track and the inside of the cups are one shape with one picture, and all the walnut around them is another. The numbers on the turf count the feet to the cup at the scale of the desk, so change `FOOT` with that scale. The turf's color is far over 1, so that `lighting.js` brightens it at night, when violet light would turn it almost black.
- The room opens with the holiday of the visitor's own date: Christmas from December 1 to 30, New Year's Eve on December 31 and New Year's Day on January 1. `previews.js` lists the days, and both the room and the still ask it, so they always agree. A page left open past midnight keeps its holiday.
- The Holiday button in the expanded view shows all year. It picks None, Christmas, New Year's Eve or New Year's Day until the page reloads, also for the hero. Nothing is stored. New Year's Eve also moves the time to 20 seconds before midnight, and picking it again replays it. The others keep the time.
- A holiday's file loads only when the holiday is first shown, so an ordinary day downloads none of them. If it cannot load, the room stays undecorated. `setHoliday` in `room.js` prepares the materials before the decorations appear. Keep that, because without it the first pick froze the room for more than a second.
- The Santa hat hides the locks of hair on top. The headphone band opens further to fit over it and over the crown of New Year's Day. The cone of New Year's Eve sits behind the band. A dog or tortoise that a visitor shows wears a party hat on both New Year's days.
- On both New Year's days fireworks go up across the lake at night, behind the leaves and mirrored in the water. On those nights the sky and the water are darker so that the colors show, and it never rains. The fireworks light the room through the general light, so they cost no extra light. Bursts are at least .45 seconds apart in `fireworks.js`, which keeps flashes under three a second. Never lower that. They stop while paused, so visitors with reduced motion do not see them.
- When the room sees midnight on New Year's Eve, by the visitor's clock or after a pick, the monitor counts down the last ten seconds and shows a greeting for a minute. Confetti falls and stays, the fireworks peak for 40 seconds, and Alec gets up and stretches. A game on the monitor goes on, and he stays seated. Setting the time past midnight, or playing a day, only leaves the confetti on the floor. While paused or with reduced motion, picking New Year's Eve shows midnight with the confetti already down.
- The gold balloons show the year that begins, worked out from the visitor's date. The stills leave them out, because next year they would be wrong.
- Decorations must stay clear of the window, the green, the putter, his walk and the tortoise's lap. The floating balloons lean out of the room when the camera goes behind the ball, or they would hide his face.
- The dog and the tortoise are not drawn at first, because together they were about a fifth of the room's draw calls. Show dog and Show tortoise in the expanded view build each one the first time it is asked for, in `setPets` in `room.js`. A pet stays, also in the hero, until the visitor hides it or reloads the page. While hidden it cannot be clicked and is not in the object list. The still never shows them. Never build them while the page loads.
- The buttons in the expanded view stay on one row at every width. Where space is short they show only their icons. There are seven, so check them again after adding one, also while paused.
- The speakers light up and their cones move with the site music. They read levels measured ahead of time from `invasion-freebeats.json`, by playback position, so the audio element is never rerouted. Muted, they show a dim standby light. While paused or during the violin recording, the lights hold steady. Keep flashes soft and under three a second. The lights on the headphones follow the same levels while they hang under the desk, out of sight from the opening view. While he wears them the site is silent, and they follow the liveliest part of the same track, as if only he could hear it. That needs the levels file, about 20 KB, once the room moves, but never the MP3. With reduced motion they glow without moving. After changing the lights, check that none flashes more than twice a second anywhere in the track.
- The violin recording loads and plays only on request, and stops when the story or office closes. Site music waits while the recording plays. The sound button moves into the overlay through `SoundSlot`, because the modal dialog covers the page's own button. Use `holdMusic` from [Sound](../../src/components/Sound.jsx) for any new audio.

## Change the music

The speakers follow a file that belongs to one track. After replacing the MP3 in [public/audio](../../public/audio), open [music-levels.html](../../scripts/music-levels.html) in a browser, choose the new MP3 and save the JSON beside it. Then update both paths and `LIVELY`, the part the worn headphones follow, in [Sound](../../src/components/Sound.jsx).

## Refresh the stills

The stills in [public/office/previews](../../public/office/previews) are opening frames of the live room on a transparent background, 780 and 1170 pixels wide. Each serves the time around it. See [ADR 0008](../decisions/0008-office-stills.md). Redraw them after changing the room, its light, the opening camera or the start times in `engine.js`.

1. Start the site with `npm run dev`.
2. Run `npm run office:previews`. It needs Google Chrome and takes about 45 seconds. For another address, add it after two dashes: `npm run office:previews -- http://localhost:3100`.
3. Look at the changed pictures before committing them. In a production build the browser keeps a still for an hour, so reload with the cache off.

A still that looks the same keeps its file. To redraw one after a very small change, delete it first.

- **Times** — Edit `times` in `previews.js` and run the script. It draws new times and removes the ones that are gone. Keep them close together around sunrise and sunset, when half an hour changes the whole room.
- **Holidays** — Decorations are a second, mostly transparent picture above the still, so a holiday does not need a whole set. The script opens the room once on the day of each holiday, then picks None on the same page and keeps what differs. For another holiday, add its days to `holidays` in `previews.js`, its file to `scene/holidays/index.js`, its name to `OfficeHoliday.jsx` and a day to draw it on to `DAYS` in the script. Clear anything that changes from year to year, as the script does for the gold balloons.
- **Moon** — The stills show a full moon. The visitor's real phase fades in with the room.

The README screenshots and [social preview](../../public/og-image.jpg) show 10:08 PM under a full moon on a day without a holiday. To take them again, set the browser's clock to 22:08:42 on a night such as November 24, 2026, for example with Playwright's `clock.setFixedTime`.

## Bring over an experiment

The [separate Site](https://homeoffice.alecbytes.com) stays independent, and `/homeoffice` still proxies it. Nothing syncs automatically, and the portfolio never loads assets from it.

1. Choose one change and compare it with the files above. Never copy the whole export.
2. Check every new asset. **Keep the real family photo, its popup and illustration mode out**, including copies inside inline data, posters and screenshots. Only the illustrated wall portrait may ship.
3. Confirm redistribution rights before committing audio. The Site's background music was left out because its terms are unconfirmed.
4. Adapt document-level code. Use the canvas and host passed in, load textures through the shared loader with `/office/` URLs, and release anything new in `dispose`.
5. Run the [office checks](../testing.md).

Keep [three-LICENSE.txt](../../public/office/three-LICENSE.txt) and [bach-violin-license.txt](../../public/office/bach-violin-license.txt) with the assets.
