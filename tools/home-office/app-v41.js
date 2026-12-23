const $=s=>document.getElementById(s), space=$('space'),panel=$('panel'),poster=$('poster')
const data=[
['Portfolio','Software projects and experience','https://alecbytes.com',480,405],
['ROMnomicon','Curate a retro game library and sync it to SD cards.','https://alecbytes.com/romnomicon-demo/',683,531],
['Aligner Tray Tracker','Track aligner wear time and tray changes.','https://alecbytes.com/Aligner-Tray-Tracker/demo/',381,598],
['MinPoke','Explore Pokémon game data on a retro handheld.','https://github.com/AlecBytes/MinPoke',778,497],
['GitHub','Browse my repositories and contributions.','https://github.com/AlecBytes',910,412],
['Red-footed tortoise','One of my three red-footed tortoises has claimed the warmest spot in the office.',null,1264,765]]
function show(i){
 if(i===11){openViolin();return}
 if(i===8){
  $('info').innerHTML='<h2>Cooper</h2><img style="position:static;width:100%;height:auto;max-height:62dvh;object-fit:contain;border-radius:8px" src="cooper.webp" alt="Cooper, my black dog with floppy ears and a white chest patch">'
  panel.showModal();return
 }
 const link=([name,desc,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+'<small>'+desc+'</small></a>'
 $('info').innerHTML=i<0?'<h2>Projects</h2>'+[1,2,3,0,4].map(j=>link(data[j])).join(''):'<h2>'+data[i][0]+'</h2><p>'+data[i][1]+'</p>'+(data[i][2]?link([['Visit portfolio','Try the demo','Try the demo','View repository','Visit GitHub'][i],'',data[i][2]]):'')
 panel.showModal()
}
panel.onclick=e=>{if(e.target===panel)panel.close()}
$('list').onclick=()=>show(-1)
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,room
function motion(){ $('play').setAttribute('d',paused?'M7 5L18 12 7 19Z':'M8 6V18M16 6V18');$('motion').setAttribute('aria-label',paused?'Play motion':'Pause motion')}
motion();$('motion').onclick=()=>{paused=!paused;motion()}
function openViolin(){
 if(panel.open)return
 $('info').innerHTML=`<h2>Music has always been part of my life</h2>
 <p>I started playing clarinet in elementary school. When I switched schools in fifth grade, my new school didn't have a band. An orchestra teacher came in and played the theme from <em>Jaws</em> on a viola. I was instantly hooked.</p>
 <p>I began playing violin that year and took to it quickly. I continued through middle school and went on to a performing arts high school, where I studied violin for all four years. During that time, I also played with the Florida Youth Orchestra.</p>
 <p>I took classical guitar lessons at school, too, and experimented with electric guitar on my own.</p>
 <section class="violin-track" aria-label="Classical violin recording">
  <strong>J. S. Bach</strong>
  <span>Violin Sonata No. 1 in G minor, BWV 1001 · Adagio</span>
  <audio id="violin-audio" controls preload="none" src="bach-violin-adagio.mp3" aria-label="Play Bach's Adagio"></audio>
  <span id="violin-status" role="status" hidden></span>
  <small>Recording from <a href="https://commons.wikimedia.org/wiki/File:J._S._Bach_%E2%80%93_Violin_Sonata_No.1_in_G_minor,_BWV_1001,_I._Adagio.ogg" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> · CC0</small>
 </section>`
 const audio=$('violin-audio'),status=$('violin-status')
 audio.addEventListener('error',()=>{status.textContent='The recording could not load.';status.hidden=false})
 panel.classList.add('music-story')
 panel.showModal()
}
panel.addEventListener('close',()=>{
 $('violin-audio')?.pause()
 panel.classList.remove('music-story')
})
let t=0,last=0,agentTime=0
function fallback(error){
 console.error(error)
 space.replaceChildren()
 space.hidden=true
 poster.hidden=false
 $('motion').hidden=true
 $('hint').textContent='3D unavailable · Showing a still preview'
}
function frame(now){
 if(now-last>=30){
  const delta=last?Math.min(.1,(now-last)/1000):0
  const running=!paused&&!panel.open
  if(running){t+=Math.min(.06,delta);agentTime+=delta}
  last=now
  try{room(t,agentTime,panel.open?0:delta,running)}
  catch(error){fallback(error);return}
 }
 requestAnimationFrame(frame)
}
async function start(){
 try{
  room=(await import('./room.js')).create(space,show)
  space.hidden=false
  room(0,0,0,!paused)
  poster.hidden=true
  $('hint').textContent=navigator.maxTouchPoints>0
   ?'Drag to orbit · Pinch to zoom · Tap objects'
   :'Drag to orbit · Scroll to zoom · Click objects'
  requestAnimationFrame(frame)
 }catch(error){fallback(error)}
}
start()
