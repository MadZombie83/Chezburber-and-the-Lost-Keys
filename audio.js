// A single audio context is shared with the short keystroke effects.
const music=(()=>{
 let buffer,source,bus,track=-1,offset=0,started=0,volume=32,unlocked=false,ducked=false;
 try{const v=localStorage.getItem(players.key('lostkeysMusic'));if(v!==null)volume=Math.max(0,Math.min(100,Number(v)||0))}catch{}
 function audio(){
  ac??=new AudioContext();
  if(ac.state==='suspended')ac.resume();
  if(!bus){bus=ac.createGain();bus.connect(ac.destination);bus.gain.value=gainLevel()}
 }
 const gainLevel=()=>volume/100*(ducked?.25:1);
 function duck(on){
  ducked=!!on;
  if(bus&&ac)bus.gain.setTargetAtTime(gainLevel(),ac.currentTime,.03)
 }
 function stop(){
  if(source){offset=(ac.currentTime-started+offset)%buffer.duration;source.stop();source=null}
 }
 function play(id){
  if(id!==track){stop();offset=0;buffer=null;track=id}
  if(!volume||source||!unlocked||id<0)return;
  try{
   audio();
   if(!buffer){
    const data=Jukebox.render(id);
    buffer=ac.createBuffer(1,data.length,Jukebox.rate);
    buffer.getChannelData(0).set(data)
   }
   source=ac.createBufferSource();source.buffer=buffer;source.loop=id!==7&&id!==8;
   source.connect(bus);started=ac.currentTime;source.start(0,offset);
  }catch{stop();unlocked=false}
 }
 const want=()=>typeof titleOpen!=='undefined'&&titleOpen?9:(typeof mode==='undefined'||mode==='end'||mode==='built')?-1:mode==='race'?1:training?0:level+1;
 function sync(){
  if(document.hidden||$('panel').open){stop();return}
  play(want())
 }
 function wake(){unlocked=true;if(!source)sync()}
 function set(v){
  volume=Number(v);
  try{localStorage.setItem(players.key('lostkeysMusic'),volume)}catch{}
  if(bus)bus.gain.setTargetAtTime(gainLevel(),ac.currentTime,.015);
  if(!volume)stop();else wake();
  $('music').textContent=volume?'♫':'♫̸';
  $('music').setAttribute('aria-label','Music volume '+volume+' percent')
 }
 function settings(){
  const voice=typeof voices!=='undefined'?[
   ['Voice '+voices.volume()+'%'+(voices.muted()?' · muted':''),()=>{voices.cycle();settings()},'Device speech'],
   [voices.muted()?'Unmute voice':'Mute voice',()=>{voices.toggleMute();settings()}]
  ]:[];
  dialog('Music • '+Jukebox.songs[training?0:level+1][0],'Original MIDI soundtrack  •  '+volume+'% volume',[
   ...[0,16,32,60,100].map(v=>[v?v+'%':'Mute music',()=>{set(v);sync()},v===volume?'Selected':'']),
   [aud?'Mute typing sounds':'Enable typing sounds',()=>{aud=!aud;tone(520);sync()}],...voice,['Back',sync]
  ])
 }
 function end(win){stop();track=-1;play(win?7:8)}
 function refresh(){
  if(typeof mode==='undefined'){stop();return}
  if(document.hidden||($('panel').open&&track<7))stop();
  else if(!$('panel').open&&mode!=='end'&&mode!=='built'&&(track!==want()||!source&&volume&&unlocked))sync()
 }
 $('music').onclick=settings;
 $('music').textContent=volume?'♫':'♫̸';
 for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,wake);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {refresh,end,stop,sync,duck}
})();
