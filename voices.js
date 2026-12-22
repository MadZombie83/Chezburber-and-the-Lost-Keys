// Optional device-local speech for narration and character reactions.
// Silent when muted, when no local voice is installed, or when the browser
// has no speech support. Never uses network audio. Per-player settings live
// in the logical field voice.1 so player export and import carry them too.
const voices=(()=>{
 const slot=players.key('voice.1');
 let prefs={volume:70,mute:false};
 try{
  const v=JSON.parse(localStorage.getItem(slot));
  if(v&&Number.isInteger(v.volume)&&v.volume>=0&&v.volume<=100&&typeof v.mute==='boolean')prefs=v
 }catch{}
 const synth=typeof speechSynthesis!=='undefined'?speechSynthesis:null;
 const Utter=typeof SpeechSynthesisUtterance!=='undefined'?SpeechSynthesisUtterance:null;
 // Distinct short character styles. The game does not claim these are recorded voices.
 const styles=[
  {pitch:1.05,rate:.97},{pitch:1.25,rate:1.05},{pitch:0.98,rate:1.0},{pitch:0.9,rate:1.0},
  {pitch:1.18,rate:.95},{pitch:1.32,rate:1.03},{pitch:0.86,rate:.93},{pitch:1.22,rate:1.04},
  {pitch:0.8,rate:.9},{pitch:0.65,rate:.86}
 ];
 let token=0,current=null,activeTag='',lastAt=0,lastKey='',turn=0;
 function persist(){try{localStorage.setItem(slot,JSON.stringify(prefs))}catch{}}
 function pickVoice(){
  if(!synth||typeof synth.getVoices!=='function')return null;
  let list=[];try{list=synth.getVoices()||[]}catch{return null}
  const local=list.filter(v=>v&&v.localService!==false&&/^en/i.test(v.lang||''));
  return local.find(v=>/^en[-_]US/i.test(v.lang))||local[0]||null
 }
 function duck(on){try{if(typeof music!=='undefined'&&music.duck)music.duck(on)}catch{}}
 function cancel(){
  token++;activeTag='';
  if(current){current=null;duck(false)}
  try{if(synth&&synth.cancel)synth.cancel()}catch{}
 }
 function speak(text,opts={}){
  if(!text||prefs.mute||!prefs.volume)return false;
  if(!synth||!Utter)return false;
  const voice=pickVoice();if(!voice)return false;
  try{
   const now=typeof performance!=='undefined'&&performance.now?performance.now():Date.now();
   const sig=opts.tag?opts.tag+'|'+text:'';
   if(sig&&current&&activeTag===sig)return false;
   if(opts.cooldown&&current&&opts.key&&opts.key===lastKey&&now-lastAt<opts.cooldown)return false;
   try{if(synth.cancel)synth.cancel()}catch{}
   token++;const mine=token;
   const u=new Utter(text);
   const st=opts.actor!=null?styles[Math.max(0,Math.min(styles.length-1,opts.actor))]:{pitch:1,rate:1};
   u.voice=voice;u.lang=voice.lang||'en-US';
   u.pitch=opts.pitch??st.pitch;u.rate=opts.rate??st.rate;u.volume=prefs.volume/100;
   u.onend=u.onerror=()=>{if(mine===token){current=null;activeTag='';duck(false)}};
   current=u;activeTag=sig;lastAt=now;lastKey=opts.key||'';
   duck(true);synth.speak(u);return true
  }catch{return false}
 }
 function narration(text,opts={}){return speak(text,{pitch:.95,rate:.95,tag:opts.tag||'film',...opts})}
 function scene(id,text){return speak(text,{actor:id,tag:'scene'})}
 function intro(id){return speak(voiceManifest.introductions[id]||cast[id][3],{actor:id,tag:'intro',cooldown:3000,key:'intro'})}
 function rescue(id){return speak(voiceManifest.rescues[id]||cast[id][3],{actor:id,tag:'rescue'})}
 function encourage(id=0,good=true){
  const lines=voiceManifest.encouragement[good?'good':'try'];
  return speak(lines[turn++%lines.length],{actor:id,tag:'encourage'})
 }
 function milestone(name){return speak(voiceManifest.milestones[name]||'',{actor:0,tag:'milestone'})}
 function setVolume(v){prefs.volume=Math.max(0,Math.min(100,Math.round(v)));persist()}
 function toggleMute(){prefs.mute=!prefs.mute;persist();if(prefs.mute)cancel()}
 function cycle(){const steps=[0,25,50,70,100];prefs.volume=steps[(steps.indexOf(prefs.volume)+1)%steps.length];persist();if(!prefs.volume)cancel()}
 return {
  narration,scene,intro,rescue,encourage,milestone,cancel,speak,
  volume:()=>prefs.volume,muted:()=>prefs.mute,setVolume,toggleMute,cycle,
  available:()=>{try{return !!(synth&&Utter&&pickVoice())}catch{return false}},
  speaking:()=>!!current
 }
})();
