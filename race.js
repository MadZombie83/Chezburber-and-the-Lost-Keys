// Sibling Race: two runners, one keyboard, one shared text.
// The keyboard is split by hand. Left-half keys belong to the left racer and
// right-half keys belong to the right racer. Each racer types the letters of
// the passage that belong to their half; spaces fill in for both. Each
// racer's lane uses the same scroll and lead rules as Adventure. Guest races
// never write tutor, mastery or profile saves. Only two different named
// profiles who opt in get a race history entry and key practice stats.
const race=(()=>{
 const levels={
  beginner:{name:'Beginner',theme:0,text:'a glad lad has a flask; all lads add half a flag. look up, jump up and see the big moon.'},
  explorer:{name:'Explorer',theme:2,text:'the quick brown fox jumps over the lazy dog and runs up the big hill'},
  master:{name:'Master',theme:5,text:'the quiet river bends past the mill, then climbs above the mist; you will find the lost keys and go up the hill.'}
 };
 const levelIds=['beginner','explorer','master'];
 const stageOrder=['beginner','apprentice','explorer','adventurer','architect','master'];
 const stageNames={beginner:'Beginner',apprentice:'Apprentice',explorer:'Explorer',adventurer:'Adventurer',architect:'Architect',master:'Master'};
 const stageLevel={beginner:'beginner',apprentice:'beginner',explorer:'explorer',adventurer:'explorer',architect:'master',master:'master'};
 let active=false,config=null,state=null,els=null,setup=null,setupBox=null;
 const chars=s=>[...s];
 function sideOf(k){
  if(typeof k!=='string'||k.length!==1)return null;
  const ch=k.toLowerCase(),i=finger(ch);
  return i<0||i===8?null:i<4?'left':'right';
 }
 function keysFor(text,side){
  const out=[];
  chars(text).forEach((ch,i)=>{if(sideOf(ch)===side)out.push({ch:ch.toLowerCase(),at:i})});
  return out;
 }
 function accuracy(r){return r.attempts?Math.round(r.hits*100/r.attempts):100}
 function racerWpm(r){return state&&state.clock>0?Math.min(999,Math.round(r.hits*12/state.clock)):0}
 function stageOfProfile(id){
  if(typeof tutor!=='undefined'&&tutor.stageFor)return tutor.stageFor(id);
  return {id:'beginner',name:'Beginner'};
 }
 function profiles(){return [{id:null,name:'Guest'},...(typeof players!=='undefined'?players.list():[])]}
 function profileName(id){if(!id)return 'Guest';const p=profiles().find(p=>p.id===id);return p?p.name:'Guest'}
 function setupDefaults(){
  const hero0=typeof saved!=='undefined'&&Number.isInteger(saved.hero)&&saved.hero>=0&&saved.hero<9?saved.hero:0;
  const right=hero0===2?1:2;
  return {left:{runner:hero0,profileId:null},right:{runner:right,profileId:null},level:'beginner',optIn:false};
 }
 function bothNamed(){return !!(setup&&setup.left.profileId&&setup.right.profileId)}
 function distinctProfiles(){return bothNamed()&&setup.left.profileId!==setup.right.profileId}
 function autoStage(){
  if(!bothNamed())return null;
  const a=stageOfProfile(setup.left.profileId),b=stageOfProfile(setup.right.profileId);
  const low=stageOrder.indexOf(a.id)<=stageOrder.indexOf(b.id)?a:b;
  return {id:low.id,name:stageNames[low.id]||low.name,level:stageLevel[low.id]||'beginner'};
 }
 function currentConfig(){
  if(!setup)setup=setupDefaults();
  const auto=autoStage();
  const level=auto?auto.level:(levelIds.includes(setup.level)?setup.level:'beginner');
  const pick=side=>({runner:setup[side].runner,profileId:setup[side].profileId||null,profileName:profileName(setup[side].profileId)});
  return {level,stageName:auto?auto.name:levels[level].name,auto:auto?auto.name:null,left:pick('left'),right:pick('right'),optIn:!!(setup.optIn&&distinctProfiles())};
 }
 function cycleRunner(side,dir=1){
  if(!setup||!setup[side])return;
  setup[side].runner=(setup[side].runner+(dir<0?8:1))%9;
  renderSetup();
 }
 function cycleProfile(side,dir=1){
  if(!setup||!setup[side])return;
  const list=profiles(),at=list.findIndex(p=>p.id===setup[side].profileId);
  setup[side].profileId=list[(at+(dir<0?list.length-1:1))%list.length].id;
  if(!distinctProfiles())setup.optIn=false;
  renderSetup();
 }
 function setProfile(side,id){
  if(!setup||!setup[side])return false;
  if(id!==null&&!profiles().some(p=>p.id===id))return false;
  setup[side].profileId=id;
  if(!distinctProfiles())setup.optIn=false;
  renderSetup();return true;
 }
 function setRunner(side,i){
  if(!setup||!setup[side]||!actors[i])return false;
  setup[side].runner=i;renderSetup();return true;
 }
 function setLevel(level){
  if(!setup||!levelIds.includes(level))return false;
  setup.level=level;renderSetup();return true;
 }
 function toggleOptIn(){
  if(!setup)return false;
  if(!distinctProfiles()){setup.optIn=false;renderSetup();return false}
  setup.optIn=!setup.optIn;renderSetup();return setup.optIn;
 }
 function setOptIn(on){
  if(!setup)return false;
  setup.optIn=!!on&&distinctProfiles();renderSetup();return setup.optIn;
 }
 function renderSetup(){
  if(!setupBox)return;
  setupBox.replaceChildren();
  const auto=autoStage();
  const note=document.createElement('div');note.className='raceNote';
  note.textContent='Same text for both racers. Left racer types left-half keys (F-side). Right racer types right-half keys (J-side). A key counts only on its own half. Spaces and other keys do nothing. First runner to reach the key wins.';
  setupBox.append(note);
  const lanes=document.createElement('div');lanes.className='raceLanes';
  for(const side of ['left','right']){
   const lane=document.createElement('div');lane.className='raceLane '+side;
   const head=document.createElement('strong');head.textContent=side==='left'?'LEFT RACER · F-side':'RIGHT RACER · J-side';
   const art=document.createElement('div');art.className='raceRacerArt';portrait(art,setup[side].runner);
   const name=document.createElement('span');name.className='raceRacerName';name.textContent=actors[setup[side].runner];
   const pick=document.createElement('div');pick.className='racePick';
   const prev=document.createElement('button');prev.type='button';prev.textContent='‹ Runner';prev.setAttribute('aria-label','Previous runner for the '+side+' racer');prev.onclick=()=>cycleRunner(side,-1);
   const next=document.createElement('button');next.type='button';next.textContent='Runner ›';next.setAttribute('aria-label','Next runner for the '+side+' racer');next.onclick=()=>cycleRunner(side,1);
   pick.append(prev,next);
   const who=document.createElement('button');who.type='button';who.className='raceProfile';
   who.textContent='Player · '+profileName(setup[side].profileId);
   who.setAttribute('aria-label','Choose a profile or Guest for the '+side+' racer');
   who.onclick=()=>cycleProfile(side,1);
   lane.append(head,art,name,pick,who);lanes.append(lane);
  }
  setupBox.append(lanes);
  const diff=document.createElement('div');diff.className='raceDifficulty';
  if(auto){
   const b=document.createElement('strong');b.textContent='Difficulty · '+auto.name+' · from the lower of the two players’ stages';
   diff.append(b);
  }else{
   const label=document.createElement('span');label.textContent='Difficulty for guests:';
   diff.append(label);
   for(const id of levelIds){
    const b=document.createElement('button');b.type='button';b.className='raceLevel'+(setup.level===id?' gold':'');
    b.textContent=levels[id].name;b.setAttribute('aria-pressed',String(setup.level===id));b.onclick=()=>setLevel(id);diff.append(b);
   }
  }
  setupBox.append(diff);
  const opt=document.createElement('div');opt.className='raceOptIn';
  const ob=document.createElement('button');ob.type='button';
  if(distinctProfiles()){
   ob.textContent='Record race for '+profileName(setup.left.profileId)+' and '+profileName(setup.right.profileId)+' · '+(setup.optIn?'On':'Off');
   ob.setAttribute('aria-pressed',String(setup.optIn));ob.onclick=()=>toggleOptIn();
  }else{
   ob.disabled=true;
   ob.textContent=bothNamed()?'Choose two different players to record progress':'Guests only · race does not change profiles, mastery or saves';
  }
  opt.append(ob);
  const small=document.createElement('small');
  small.textContent=distinctProfiles()?'Off by default. Progress is saved only when both named players opt in.':'Race results never change lesson mastery or saved progress in guest mode.';
  opt.append(small);setupBox.append(opt);
  const sum=document.createElement('div');sum.className='raceSummary';
  sum.textContent='Level: '+(auto?auto.name:levels[setup.level].name)+' · Left: '+profileName(setup.left.profileId)+' · Right: '+profileName(setup.right.profileId);
  setupBox.append(sum);
 }
 function open(){
  setup=setupDefaults();setup.optIn=false;
  dialog('Sibling Race · Two players, one keyboard','Two runners, one keyboard, the same text. Pick a runner for each side and start the race.',[]);
  setupBox=document.createElement('div');setupBox.className='raceSetup';
  const startBtn=document.createElement('button');startBtn.type='button';startBtn.className='gold raceStart';startBtn.textContent='Start race ›';startBtn.onclick=()=>start(currentConfig());
  const backBtn=document.createElement('button');backBtn.type='button';backBtn.className='raceBack';backBtn.textContent='Back';
  backBtn.onclick=()=>{const p=$('panel');if(p&&p.open)p.close();if(typeof last!=='undefined')last=performance.now();if(typeof titleOpen!=='undefined'&&!titleOpen&&typeof showTitle==='function')showTitle()};
  $('opts').append(setupBox,startBtn,backBtn);
  renderSetup();
  startBtn.focus?.();
 }
 function mkRacer(side,o,text){
  return {side,runner:Number.isInteger(o?.runner)&&o.runner>=0&&o.runner<9?o.runner:0,profileId:o?.profileId||null,profileName:profileName(o?.profileId),keys:keysFor(text,side),n:0,hits:0,attempts:0,streak:0,bestStreak:0,lead:4,scroll:0,shown:4,caught:false,done:false,lastKeyAt:-9,missAt:-9,byKey:{}};
 }
 function start(cfg){
  if(!cfg)cfg=currentConfig();
  const level=levels[cfg.level]?cfg.level:'beginner';
  const rawL=cfg.left?.profileId||null,rawR=cfg.right?.profileId||null;
  const optIn=!!cfg.optIn&&!!rawL&&!!rawR&&rawL!==rawR;
  const L={runner:Number.isInteger(cfg.left?.runner)&&cfg.left.runner>=0&&cfg.left.runner<9?cfg.left.runner:0,profileId:rawL,profileName:profileName(rawL)};
  const R={runner:Number.isInteger(cfg.right?.runner)&&cfg.right.runner>=0&&cfg.right.runner<9?cfg.right.runner:2,profileId:rawR,profileName:profileName(rawR)};
  const p=$('panel');if(p&&p.open)try{p.close()}catch{}
  stop();
  if(typeof titleOpen!=='undefined'&&titleOpen)leaveTitle();
  if(typeof job!=='undefined')job=null;
  try{mode='race';training=false}catch{}
  const text=levels[level].text;
  config={level,stageName:cfg.auto?stageNames[cfg.auto]||levels[level].name:levels[level].name,left:L,right:R,optIn};
  active=true;
  state={level,stageName:config.stageName,text,left:mkRacer('left',L,text),right:mkRacer('right',R,text),clock:0,countdown:3,ended:false,won:false,winner:null};
  els={cells:[]};
  try{gallery=[]}catch{}
  const game=$('game');if(game){game.className='race';game.hidden=false}
  try{titleOpen=false}catch{}
  if($('titleScreen'))$('titleScreen').hidden=true;
  const reading=$('reading');if(reading)reading.className='race';
  renderText();syncText();ui();
  if(typeof music!=='undefined'&&music.stop)music.stop();
  if(typeof music!=='undefined'&&music.sync)music.sync();
 }
 function stop(){
  if(state)state.ended=true;
  active=false;state=null;els=null;
  const game=$('game');if(game&&typeof game.className==='string'&&game.className.includes('race'))game.className='';
  const reading=$('reading');if(reading)reading.className='';
  if($('prompt'))$('prompt').replaceChildren();
  if($('banner'))$('banner').textContent='';
  try{mode='teach';training=true}catch{}
 }
 function renderText(){
  const prompt=$('prompt');if(!prompt||!state)return;
  prompt.replaceChildren();els={cells:[]};
  let word=null;
  chars(state.text).forEach((ch,i)=>{
   const side=sideOf(ch);
   if(ch===' '){
    if(word){prompt.append(word);word=null}
    const sp=document.createElement('span');sp.className='rc neutral space';sp.textContent=' ';sp.setAttribute('aria-label','Space');
    prompt.append(sp);els.cells[i]={el:sp,side:null,space:true};return;
   }
   if(!word){word=document.createElement('span');word.className='word'}
   const cell=document.createElement('span');cell.className='rc '+(side||'neutral');cell.textContent=ch;
   const owner=side?state[side]:null;
   const pos=owner?owner.keys.findIndex(k=>k.at===i):-1;
   els.cells[i]={el:cell,side,pos};word.append(cell);
  });
  if(word)prompt.append(word);
 }
 function syncText(){
  if(!els||!state)return;
  for(const item of els.cells){
   if(!item||!item.el)continue;
   let cls='rc '+(item.side||'neutral');
   if(item.space)cls+=' space';
   if(item.side){
    const r=state[item.side];
    if(item.pos>=0&&item.pos<r.n)cls+=' done';
    else if(item.pos===r.n&&!state.ended&&state.countdown<=0&&!r.caught&&!r.done)cls+=' next-'+item.side;
   }
   item.el.className=cls;
  }
 }
 function updateHud(){
  if(!state)return;
  const L=state.left,R=state.right;
  if($('team'))$('team').textContent='◀ '+actors[L.runner]+'  '+accuracy(L)+'% accuracy  ·  streak '+L.streak+(L.caught?'  ·  caught':'');
  if($('score'))$('score').textContent=actors[R.runner]+'  '+accuracy(R)+'% accuracy  ·  streak '+R.streak+(R.caught?'  ·  caught':'')+' ▶';
  syncBanner();
 }
 function syncBanner(){
  if(!state||!$('banner'))return;
  let msg='';
  if(state.countdown>0)msg=String(Math.ceil(state.countdown));
  else if(state.ended)msg='';
  else if(state.clock<.6)msg='Go!';
  else if(state.left.caught&&!state.right.caught)msg='Right runner keeps going!';
  else if(state.right.caught&&!state.left.caught)msg='Left runner keeps going!';
  if($('banner').textContent!==msg)$('banner').textContent=msg;
 }
 function ui(){
  if(!active||!state)return;
  const L=state.left,R=state.right;
  if($('tag'))$('tag').textContent='Sibling Race   /   Two players, one keyboard   /   '+state.stageName+' text';
  if($('title'))$('title').textContent='Sibling Race · '+state.stageName;
  if($('hint'))$('hint').textContent='Left racer: F-side keys (A S D F…). Right racer: J-side keys (J K L ;…). First runner to reach the key wins.';
  if($('finger'))$('finger').textContent='LEFT · '+actors[L.runner]+' · '+accuracy(L)+'% accuracy   |   RIGHT · '+actors[R.runner]+' · '+accuracy(R)+'% accuracy';
  updateHud();syncText();
 }
 function updateKeyStat(r,ch,correct){
  const row=r.byKey[ch]??={hits:0,total:0};
  row.total++;if(correct)row.hits++;
 }
 function press(key){
  if(!active||!state||state.ended)return;
  if(state.countdown>0)return;
  const side=sideOf(key);if(!side)return;
  const r=state[side];
  if(r.caught||r.done)return;
  const next=r.keys[r.n];
  r.attempts++;
  if(next&&key.toLowerCase()===next.ch){
   r.hits++;r.n++;r.streak++;if(r.streak>r.bestStreak)r.bestStreak=r.streak;r.lead++;r.lastKeyAt=state.clock;
   updateKeyStat(r,next.ch,true);
   try{tone(440*2**(([0,4,7,12,7][r.n%5]-69)/12))}catch{}
   syncText();updateHud();
   if(r.n>=r.keys.length){r.done=true;finish(r);return}
  }else{
   r.streak=0;r.missAt=state.clock;
   if(next)updateKeyStat(r,next.ch,false);
   try{tone(130)}catch{}
   updateHud();
  }
 }
 function tick(dt){
  if(!active||!state||state.ended)return;
  if($('panel').open||$('realm').open)return;
  if(state.countdown>0){
   state.countdown-=dt;
   if(state.countdown<=0){state.countdown=0;state.clock=0;try{tone(650)}catch{};syncText()}
   syncBanner();return;
  }
  state.clock+=dt;
  for(const r of [state.left,state.right]){
   if(r.caught||r.done)continue;
   r.scroll+=dt*pace()/12;
   r.shown=Math.max(r.scroll+.1,r.shown+(r.lead-r.shown)*(1-Math.exp(-dt*17)));
   if(r.lead<=r.scroll){r.caught=true;try{tone(130)}catch{}}
  }
  syncText();
  if(state.left.caught&&state.right.caught){finish(null);return}
  syncBanner();
 }
 function recordOptIn(){
  if(!state||!config||!config.optIn)return;
  for(const r of [state.left,state.right]){
   if(!r.profileId)continue;
   try{
    if(typeof tutor!=='undefined'&&tutor.recordRace)tutor.recordRace(r.profileId,{title:'Sibling Race · '+state.stageName,accuracy:accuracy(r),speed:racerWpm(r),win:state.winner===r.side,byKey:r.byKey});
   }catch{}
  }
 }
 function resultCard(){
  const L=state.left,R=state.right,card=document.createElement('div');card.className='raceResult';
  for(const [side,r] of [['left',L],['right',R]]){
   const box=document.createElement('div');box.className='side '+side;
   const big=document.createElement('strong');big.textContent=accuracy(r)+'%';
   const label=document.createElement('span');label.textContent='accuracy · '+actors[r.runner];
   const streak=document.createElement('span');streak.textContent='Best streak '+r.bestStreak;
   const small=document.createElement('small');small.textContent=r.hits+' correct keys · '+racerWpm(r)+' WPM';
   box.append(big,label,streak,small);card.append(box);
  }
  return card;
 }
 function finish(winner){
  if(!state||state.ended)return;
  state.ended=true;state.winner=winner?winner.side:null;state.won=!!winner;
  try{mode='end'}catch{}
  syncText();syncBanner();
  if(typeof music!=='undefined'&&music.end)music.end(true);
  try{if(aud)tone(990)}catch{}
  recordOptIn();
  const L=state.left,R=state.right,aL=accuracy(L),aR=accuracy(R);
  const title=winner?actors[winner.runner]+' reaches the key!':'Great race!';
  const copy=winner
   ? actors[winner.runner]+' reached the key first. Left: '+actors[L.runner]+' '+aL+'% accuracy · best streak '+L.bestStreak+'. Right: '+actors[R.runner]+' '+aR+'% accuracy · best streak '+R.bestStreak+'. Both runners ran a strong race!'
   : 'Both runners kept going to the end. Left: '+actors[L.runner]+' '+aL+'% accuracy · best streak '+L.bestStreak+'. Right: '+actors[R.runner]+' '+aR+'% accuracy · best streak '+R.bestStreak+'. Great effort from both!';
  dialog(title,copy,[['Race again',()=>start(config)],['New race',()=>{stop();open()}],['Back to title',()=>{stop();if(typeof showTitle==='function')showTitle()}]]);
  const card=resultCard();$('opts').prepend(card);
  if(typeof voices!=='undefined'&&voices.encourage)try{voices.encourage(0,true)}catch{}
 }
 function pause(){
  if(!active||!state)return;
  dialog('Race paused','Both runners are frozen.',[['Resume',()=>ui()],['Options',optionsMenu],['Restart race',()=>start(config)],['New race',()=>{stop();open()}],['Main menu',()=>{stop();if(typeof showTitle==='function')showTitle()}],['Exit game',exitGame]]);
 }
 function drawLane(r,Y,accent,index,reduced,phase){
  const s=Math.min(Math.max(u*.62,1.1),2.4),pitch=w/12;
  const theme=themes[(levels[state.level]||levels.beginner).theme]||themes[0];
  c.fillStyle=theme[2]+'cc';c.fillRect(0,Y,w,Math.max(5,u*1.6));
  c.fillStyle=accent+'aa';c.fillRect(0,Y,w,2);
  const off=reduced?0:((r.scroll*pitch)%pitch+pitch)%pitch;
  for(let x=-pitch+off;x<w+pitch;x+=pitch){
   cube(x,Y+1,pitch*.42,Math.max(2,u*.45),u*.5,accent+'55');
  }
  const X=Math.min(w*.9,Math.max(w*.04,((r.shown-r.scroll)/12)*w));
  const remaining=r.keys.length-r.n;
  const kx=X+remaining*pitch;
  if(kx<w-12&&kx>0&&remaining>0)try{lostKey(kx,Y-10*u,Math.max(.55,u*.55))}catch{}
  for(let i=0;i<Math.min(remaining,8);i++){
   const tx=X+i*pitch*.5;
   if(tx<w-6)cube(tx,Y-1.5*u,Math.max(2,u*.42),Math.max(2,u*.42),u*.3,accent+'44');
  }
  const recent=state.clock-r.lastKeyAt<.22&&state.clock-r.missAt>=.22;
  actor(r.runner,X,Y,s,recent&&!reduced&&r.streak>0,c,reduced?.2:phase,typeof rewards!=='undefined'?rewards.accessory():'none');
  c.save();c.font='bold '+Math.max(10,Math.min(13,Math.round(w/110)))+'px system-ui,sans-serif';c.textAlign='left';c.textBaseline='alphabetic';
  c.fillStyle=accent;c.fillText((r.side==='left'?'◀ LEFT · ':'RIGHT · ')+actors[r.runner]+(r.caught?' · caught':''),10,Y-6);
  const barW=Math.min(150,w*.16),barX=w-barW-10;
  c.fillStyle='#0a1a33cc';c.fillRect(barX,Y-14,barW,6);
  c.fillStyle=accent;c.fillRect(barX,Y-14,barW*(r.keys.length?r.n/r.keys.length:0),6);
  c.restore();
 }
 function paint(now){
  if(!active||!state||!w||!h)return;
  const reduced=typeof rewards!=='undefined'&&rewards.reduced?rewards.reduced():false;
  const theme=themes[(levels[state.level]||levels.beginner).theme]||themes[0];
  const phase=reduced?.2:now/1000;
  let bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,theme[0]);bg.addColorStop(.72,theme[1]);bg.addColorStop(1,'#fff1ba');
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  const r0=Math.min(w,h)*.09,sx=w*.84,sy=h*.28,glow=c.createRadialGradient(sx,sy,0,sx,sy,r0*3);
  glow.addColorStop(0,'#fff8b8');glow.addColorStop(1,'#fff1ba00');c.fillStyle=glow;c.fillRect(0,0,w,h);
  c.fillStyle=theme[2]+'70';c.fillRect(0,h*.3,w,h*.22);
  c.fillStyle=theme[3]+'55';c.fillRect(0,h*.24,w,h*.08);
  drawLane(state.left,h*.45,'#ffd873',0,reduced,phase);
  drawLane(state.right,h*.93,'#7ee3cb',1,reduced,phase);
  c.fillStyle=theme[2];c.fillRect(0,h*.96,w,h*.04);
 }
 function snapshot(){
  if(!state)return null;
  const pack=r=>({runner:r.runner,profileId:r.profileId,profileName:r.profileName,n:r.n,total:r.keys.length,hits:r.hits,attempts:r.attempts,accuracy:accuracy(r),streak:r.streak,bestStreak:r.bestStreak,lead:r.lead,scroll:r.scroll,caught:r.caught,done:r.done,wpm:racerWpm(r)});
  return {level:state.level,stageName:state.stageName,text:state.text,clock:state.clock,countdown:state.countdown,ended:state.ended,won:state.won,winner:state.winner,optIn:!!(config&&config.optIn),left:pack(state.left),right:pack(state.right)};
 }
 return {
  open,start,stop,pause,press,tick,paint,ui,
  get active(){return active},
  finished:()=>!!(state&&state.ended),
  stageOfProfile,sideOf,keysFor,levels,levelIds,stageNames,stageLevel,
  setup:()=>setup?JSON.parse(JSON.stringify(setup)):null,
  setupInfo:()=>setup?currentConfig():null,
  setRunner,setLevel,setProfile,setOptIn,cycleRunner,cycleProfile,toggleOptIn,autoStage,
  snapshot,
  passage:level=>(levels[level]||levels.beginner).text,
  accuracy
 };
})();
