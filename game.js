const GAME_VERSION='12.5.0';
let firstClear=false,lastPaceTip=null;
const lessons=[
 ['Rivet','Gearworks','fj fj ff jj fj jf fff jjj fj jf fj fj'],
 ['Tumble','Tumbling Dunes','asdf jkl; fdsa ;lkj dad lad ask fall salad flask'],
 ['Wisp','Lantern Peak','qw er ty ui op we row tree quiet power tower'],
 ['Bramble','Rootlight Grove','zx cv bn m zig mix van cave climb brave branch'],
 ['Zella','Tidepool Port','wave, swim, dive. the tide is high. jump in.'],
 ['Professor Clack','The Last Key','the lost keys are back. every light in town shines again.']
];
const drills=[
 ['Find the bumps on F and J.','Rest your index fingers there. Follow the gold highlight at the top.','fjfj'],
 ['Let your middle fingers settle on D and K.','Keep your index fingers on F and J.','dkdk'],
 ['Place your ring fingers on S and L.','Keep your wrists relaxed and your fingers curved.','slsl'],
 ['Set your little fingers on A and semicolon.','Try both outside keys without moving your wrists.','a;a;'],
 ['Let your thumbs hover over Space.','Tap Space when the gold highlight is blank.','f j '],
 ['Try the full home row.','Keep your eyes on the gold key. Take your time.','asdfjkl;']
];
let mode='teach',training=true,level=0,hero=0,n=0,attempts=0,step=0,t=0,scroll=0,lead=4,shown=4,hop=-4,lastKey=-4,bad=-1,hands=true,aud=true,ac,elapsed=0,remaining=0,last=performance.now(),saved={};
let okStreak=0,bestStreak=0,easyFont=false,guideLeft=false;
try{
 const raw=JSON.parse(localStorage.getItem(players.key('lostkeys1')));
 if(raw&&typeof raw==='object'&&!Array.isArray(raw)){
  const clean={};for(let i=0;i<6;i++)if(Number.isInteger(raw[i])&&raw[i]>=0&&raw[i]<=100)clean[i]=raw[i];
  if(Number.isInteger(raw.hero)&&raw.hero>=0&&raw.hero<=8)clean.hero=raw.hero;
  saved=clean
 }
 hero=unlocked(saved.hero)?saved.hero:0
}catch{}
let storageOK=true;
function save(){saved.hero=hero;try{localStorage.setItem(players.key('lostkeys1'),JSON.stringify(saved))}catch{storageOK=false}}
const paceChoices=[6,12,18,24,36,48],text=()=>job?projects[job.i][2]:training?drills[step][2]:lessons[level][2],key=()=>(text()[n]||'').toLowerCase(),pace=()=>{const v=parseInt($('speed').value,10);return paceChoices.includes(v)?v:6},accuracy=()=>attempts?Math.round(n/attempts*100):100;
function tone(f){
 if(!aud)return;
 try{ac??=new AudioContext();ac.resume();let o=ac.createOscillator(),a=ac.createGain();o.type='triangle';o.frequency.value=f;o.connect(a);a.connect(ac.destination);a.gain.value=.036;a.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.15);o.start();o.stop(ac.currentTime+.16)}catch{}
}
function stats(){
 $('score').textContent=training?'Untimed  ·  '+n+' / '+text().length:accuracy()+'%  ·  '+Math.round(n*12/Math.max(elapsed,3))+' WPM  ·  '+n+'/'+text().length
}
function makeCells(box,source){
 box.replaceChildren();const cells=[];
 // Keep every space attached to its preceding word, even when highlighted.
 for(const token of source.match(/\S+ */g)){
  const word=document.createElement('span');word.className='word';
  for(const ch of token){
   const cell=document.createElement('span');cell.textContent=ch;
   if(ch===' ')cell.setAttribute('aria-label','Space');
   word.append(cell);cells.push(cell)
  }
  box.append(word)
 }
 box.scrollTop=0;
 return cells
}
let promptText='',promptCells=[];
function ui(){
 if(race.active)return race.ui();
 const ts=training&&step===6&&tutor.session?tutor.session():null;
 $('practice').hidden=!training||!!ts;tutor.resume();tutor.showTip();
 $('watch').hidden=!training||step===6;
 if(training){
  $('game').className=step===6?'extended':'';
  $('shift').className=shiftKey?'gold':text()[n]!==undefined&&text()[n]!==key()?'wanted':'';
  $('shift').setAttribute('aria-pressed',String(shiftKey))
 }
 if(job)return buildUI();
 const i=finger(key());
 $('team').textContent=actors[hero]+'  •  '+(training?(ts?'Today’s practice':'Typing school'):lessons[level][1]);
 $('tag').textContent=training?(ts?'Chezburber   /   Today’s practice   /   '+(ts.index+1)+' of '+ts.total+' · '+({warmup:'Warm-up',lesson:'Lesson',review:'Review'}[ts.kind]):step===6?'Chezburber   /   Practice':'Professor Clack   /   '+(step+1)+' of 6'):lessons[level][0]+'   /   Route 0'+(level+1);
 $('title').textContent=training?drills[step][0]:battleLabel();
 $('hint').textContent=training?drills[step][1]:cast[hero][1]+' • '+cast[hero][2];
 if(!training&&currentFoe())$('hint').textContent='Type each gold key to attack. Mistakes cost ground.';
 $('go').textContent=training?'Adventure ›':'Restart';
 $('speed').disabled=!training&&mode!=='end';
 $('finger').textContent=i<0?'Well done!':(training&&step===6&&text()[n]!==key()?'Shift + ':'')+(i===8?'Either thumb':(i<4?'Left ':'Right ')+names[i]+' finger')+'   ·   '+(key()===' '?'Space':key().toUpperCase());
 const source=text();
 if(promptText!==source){
  promptText=source;promptCells=makeCells($('prompt'),source)
 }
 promptCells.forEach((cell,j)=>{
  cell.className=j<n?'typed':j===n?'current'+(t<bad?' miss':''):''
 })
 stats()
}
function leaveTitle(){
 titleOpen=false;$('titleScreen').hidden=true;$('game').hidden=false;last=performance.now()
}
function reset(tutorial=false,l=level){
 if(race.active)race.stop();
 leaveTitle();tutor.clear();job=null;shiftKey=false;
 gallery=[];
 $('game').className='';music.stop();training=tutorial;mode=tutorial?'teach':'count';level=l;step=n=attempts=elapsed=scroll=0;lead=shown=4;remaining=3;hop=bad=lastKey=-5;okStreak=bestStreak=0;
 firstClear=!unlocked(level+3);buildTrail();abilityStart();if(tutorial)lead=shown=4;
 $('banner').textContent=tutorial?'':'3';ui()
}
function accuracyCard(acc,streak,o={}){
 const card=document.createElement('div');card.className='accuracyCard';
 const big=document.createElement('strong');big.textContent=acc+'%';
 const label=document.createElement('span');label.textContent=(o.title||'accuracy')+(o.clean?' · clean run':'');
 const st=document.createElement('span');st.className='accStreak';st.textContent='Best streak '+streak;
 card.append(big,label,st);
 if(o.note){const note=document.createElement('span');note.className='accNote';note.textContent=o.note;card.append(note)}
 const bits=[];if(o.keys!=null)bits.push(o.keys+' correct keys');if(o.speed!=null)bits.push(o.speed+' WPM');
 if(bits.length){const small=document.createElement('small');small.textContent=bits.join(' · ');card.append(small)}
 return card
}
function showStatCard(node){const box=$('statCard');if(!box)return;box.replaceChildren(node);box.hidden=false}
function dialog(title,copy,items){
 if($('panel').className==='coaching')leaveCoach();
 gallery=[];$('panel').className='';$('opts').className='';$('heading').textContent=title;$('copy').textContent=copy;$('opts').replaceChildren();
 const sc=$('statCard');if(sc){sc.replaceChildren();sc.hidden=true}
 let primary=null;
 for(let [label,fn,note] of items){
 if(!fn){const h=document.createElement('div');h.className='optGroup';h.textContent=label;$('opts').append(h);continue}
 let b=document.createElement('button');b.textContent=label;
 if(!primary)primary=b;
 if(!$('opts').querySelector('button'))b.className='gold';
 if(note){let s=document.createElement('small');s.textContent=note;b.append(s)}
 b.onclick=()=>{$('panel').close();last=performance.now();fn()};$('opts').append(b)
 }
 $('panel').showModal();
 // Keyboard-first: put focus on the first choice so Enter works at once.
 if(primary)primary.focus?.()
}
function back(){if(race.active){if(race.finished&&race.finished()){showTitle();return}return ui()}if(mode==='end')reset(true);else ui()}
function hasSomeProgress(){return tutor.hasProgress()||Object.keys(saved).some(k=>k!=='hero')}
// This uses the game's pause dialog so the trail and workshop clocks freeze too.
const setupSteps=[["Sit back", "Let the chair support your back.", "Rest both feet on the floor or a footrest."], ["Look ahead", "Center the screen and keyboard in front of you.", "Keep your head level and relax your shoulders."], ["Relax your arms", "Keep your elbows close to your sides.", "Set the keyboard about as high as your elbows."], ["Float your wrists", "Keep your wrists in line with your arms.", "Curve your fingers gently, like holding a bubble."], ["Find the bumps", "Feel the little ridges on F and J.", "Left index on F. Right index on J."], ["Left hand", "From your pinky to your index finger,", "rest lightly on A, S, D and F."], ["Right hand", "From your index finger to your pinky,", "rest lightly on J, K, L and semicolon."], ["Tap and return", "Hover both thumbs over the spacebar.", "Tap with one thumb. Keep your fingers on the home row."], ["Your turn", "Look up and try F, then J, then Space.", "After each tap, come back home."]];
const coachPlayer=$('coach');
setupSteps.forEach(([title,a,b],i)=>{
 const option=document.createElement('option'),step=document.createElement('li');
 option.value=i;option.textContent=(i+1)+' · '+title;
 step.textContent=a+' '+b;$('scene').append(option);$('steps').append(step)
});
let filmChapter=-1;
function narrateLabel(){
 $('narrate').textContent=voices.muted()?'Narration off':'Narration on';
 $('narrate').setAttribute('aria-pressed',String(!voices.muted()))
}
function narrateFilm(t){
 const i=Math.max(0,Math.min(setupSteps.length-1,Math.floor((t||0)/7)));
 narrateLabel();filmChapter=i;
 voices.narration(voiceManifest.film.chapters[i],{tag:'film-'+i})
}
function playStep(i){
 try{coachPlayer.currentTime=i*7}catch{}
 try{const pr=coachPlayer.play&&coachPlayer.play();if(pr&&pr.catch)pr.catch(()=>{})}catch{} // Native controls remain available when autoplay is blocked.
 narrateFilm(i*7)
}
function leaveCoach(){
 try{if(coachPlayer.pause)coachPlayer.pause()}catch{}
 voices.cancel();$('panel').className=''
}
// The guided (first-run) flow opens this film as chapter 1 of the typing tutorial.
function watchCoach(guided=false){
 music.stop();$('notes').open=false;
 dialog(guided?'Typing tutorial · Posture & hand placement':'Posture & hand placement',guided?'Chapter 1 of 2 · Watch the posture and hand film, then start typing school. Use the chapter menu to replay any part.':'Nine short chapters. Use the chapter menu, then start typing school when you are ready.',[
  ['Start typing school',()=>{leaveCoach();reset(true,0)},guided?'Chapter 2 · Typing school':'Untimed practice'],
  [guided?'Back to title':'Back',leaveCoach]
 ]);
 $('panel').className='coaching';
 playStep(0)
}
$('watch').onclick=()=>watchCoach(false);
$('replay').onclick=()=>playStep(0);
$('scene').onchange=()=>playStep(Number($('scene').value));
$('narrate').onclick=()=>{
 voices.toggleMute();narrateLabel();
 if(!voices.muted())narrateFilm(coachPlayer.currentTime)
};
coachPlayer.addEventListener?.('play',()=>{if($('panel').className==='coaching')narrateFilm(coachPlayer.currentTime)});
coachPlayer.addEventListener?.('pause',()=>{if($('panel').className==='coaching')voices.cancel()});
coachPlayer.addEventListener?.('seeked',()=>{if($('panel').className==='coaching')narrateFilm(coachPlayer.currentTime)});
coachPlayer.ontimeupdate=()=>{
 const i=Math.min(setupSteps.length-1,Math.floor(coachPlayer.currentTime/7));
 $('scene').value=String(i);
 if(i!==filmChapter&&!coachPlayer.paused&&$('panel').className==='coaching')narrateFilm(coachPlayer.currentTime)
};
$('notes').ontoggle=()=>{if($('notes').open)coachPlayer.pause()};
function map(){
 const rec=tutor.recommend();
 dialog('Lost Keys • '+lessons.filter((_,i)=>unlocked(i+3)).length+' / 6','Choose a route. Finish a route to unlock its companion.',[
 ['Posture & hand placement',watchCoach,'▶ 1:03'],['Keycap Kingdom',kingdom.open,'Explore & create'],['Sibling Race',()=>race.open(),'Two players · One keyboard'],['Builder’s Workshop',workshop,'Timed paragraphs'],['Practice with Chezburber',tutor.menu,tutor.count+' lessons'],['Progress report',tutor.report,'For parents'],...(guard.classroom()?[]:[['Parent dashboard',tutor.dashboard,'Compare players']]),['Typing school',()=>reset(true,0),'Untimed'],...lessons.map(([a,b],i)=>[(unlocked(i+3)?'🔑 ':'')+b,()=>chapter(i),a+(unlocked(i+3)?' · '+saved[i]+'%':'')]),[rec.note+' · '+rec.label,rec.run,'Suggested next'],['Back',back]])
}
function result(win,afterScene=false){
 let paceTip=null;
 if(!afterScene){tutor.summary(lessons[level][1],win,'run');paceTip=tutor.paceResult(win,cleanWins,wins,accuracy(),pace())}
 if(win&&!afterScene){
  wonAll=lessons.every((_,i)=>unlocked(i+3)||i===level);
  saved[level]=Math.max(accuracy(),saved[level]||0);save();
  lastPaceTip=paceTip;epilogue();return
 }
 mode='end';ui();music.end(win);
 const recruit=level+3,fresh=firstClear;
 const tip=afterScene?lastPaceTip:paceTip;if(afterScene)lastPaceTip=null;
 if(win)voices.rescue(recruit);else voices.encourage(0,false);
 if(win&&typeof rewards!=='undefined'){
  rewards.earn('first-key');if(accuracy()===100)rewards.earn('flawless');
  if(level===5&&battles.some(b=>b.boss&&!b.hit))rewards.earn('clean-boss')
 }

 const r=Math.round(n*12/Math.max(.01,elapsed));
 const accNow=accuracy(),cleanRun=win&&accNow===100&&cleanWins===wins;
 dialog(win?(fresh?actors[recruit]+' unlocked!':'Key recovered!'):'The Backspacer caught up!',accNow+'% accuracy · best streak '+bestStreak+(cleanRun?' · clean run':'')+' · '+n+' correct keys · '+r+' WPM. '+(win&&firstClear?'New kingdom landmark • +10 blocks! ':'')+wins+' enemies cleared, '+cleanWins+' clean. '+(win?'“'+cast[recruit][3]+'” '+cast[recruit][1]+' • '+cast[recruit][2]+(storageOK?'':' Progress is temporary in this browser.'):'The path kept moving. Try short, steady taps.'),[
 ...(tip?[['Use suggested pace · '+tip.speed+' WPM',()=>{setPace(tip.speed);reset()},tip.faster?'Suggested after clean wins · faster pace':'Suggested after repeated losses · slower pace']]:[]),
 ...(win?[['Play as '+actors[recruit],()=>{choose(recruit);chapter((level+1)%6)},level<5?'Next route':'First route']]:[]),
 ...(win&&level<5?[['Next route',()=>chapter(level+1)]]:[]),['Play again',()=>reset()],['Visit kingdom',kingdom.open],['All lessons',map],['Back to school',()=>reset(true,0)]])
 showStatCard(accuracyCard(accNow,bestStreak,{clean:cleanRun,keys:n,speed:r}));
 if(win){let box=document.createElement('div');box.className='prize';portrait(box,recruit);$('opts').prepend(box)}
}
function press(k){
 if(race.active)return race.press(k);
 if($('realm').open)return;
 if(job&&!$('panel').open)return typeBlock(k);
 if($('panel').open||!['teach','run'].includes(mode))return;
 tick(performance.now());if(mode==='end')return;
 attempts++;
 const expected=training&&step===6?text()[n]:key();
 tutor.note(expected,k===expected);shiftKey=false;
 if(k!==expected){okStreak=0;if(!training&&currentFoe()){counterattack(currentFoe());if(mode==='end')return}streak=0;if(!training&&hero===5){slow=1;flare('Glow!')}bad=t+.32;tone(130);if(training&&!($('toast')&&$('toast').hidden===false))$('banner').textContent='Try again';ui();return}
 if(training)$('banner').textContent='';
 okStreak++;if(okStreak>bestStreak)bestStreak=okStreak;
 if(!training){stepJump();foeHit()}
 kingdom.earn(training&&step===5&&n===text().length-1);
 n++;bad=-1;lastKey=t;tone(440*2**((Jukebox.songs[training?0:level+1][2]+[0,4,7,12,7][n%5]-69)/12));
 if(!training){lead++;abilityKey(k);scroll=Math.max(scroll,lead-7);encounter()}
 if(n===text().length){
 if(!training){shown=lead;return result(true)}
 if(step===6)return tutor.finish();
 tutor.summary(drills[step][0],true,'drill');
 if(step===5){mode='end';ui();dialog('Ready for the trail!','After the countdown the path moves on its own. Each correct key moves you right. Stay clear of the falling left edge.',[['Start at '+pace()+' WPM',()=>chapter(level)],['Practice with Chezburber',tutor.menu],['Visit kingdom',kingdom.open],['Choose route',map],['Practice again',()=>reset(true)]]);return}
 step++;n=attempts=0
 }
 ui()
}
function exitGame(){
 if(globalThis.chezburberDesktop)return globalThis.chezburberDesktop.quit();
 dialog('Exit game','Close this tab or window to leave the game. Your progress is saved.',[['Back',back]])
}
let titleOpen=true;
function startGame(fn){return()=>{leaveTitle();fn()}}
function startToday(){if(titleOpen)startGame(()=>tutor.today())();else tutor.today()}
function optionsMenu(){
 dialog('Options','Sound, rewards, lessons and more.',[
  ['Settings'],
  ['Music & sound',()=>$('music').onclick(),'Volume and typing sounds'],
  ['Typing pace',paceMenu,pace()+' WPM · parents & teachers'],
  ['Letter-friendly font',()=>{setEasyFont(!easyFont);players.preferences();optionsMenu()},easyFont?'On · easier letter shapes':'Off · standard font'],
  ['Left-handed finger guide',()=>{setGuideLeft(!guideLeft);players.preferences();optionsMenu()},guideLeft?'On · guide mirrored':'Off · standard guide'],
  ['Adult controls',guard.adultControls,'Parent PIN'],
  ['Destinations'],
  ['Rewards & wardrobe',()=>rewards.open(),'Treasures, hats and seasons'],
  ['Typing tutorial',()=>reset(true,0),'Start at lesson 1'],
  ['Posture & hand placement',()=>watchCoach(false),'▶ 1:03 · 9 chapters'],
  ['Lessons & routes',map,'Six routes, '+tutor.count+' lessons'],
  ...(hasSomeProgress()?[['Keycap Kingdom',()=>kingdom.open(),'Explore & create']]:[]),
  ['Builder’s Workshop',()=>workshop(),'Timed paragraphs'],
  ['Sibling Race',()=>race.open(),'Two players · One keyboard'],
  ['Change runner',crew,actors[hero]],
  ...(guard.classroom()?[]:[['Parent dashboard',tutor.dashboard,'Compare players']]),
  ...(guard.classroom()?[]:[['Delete player or saved data',()=>players.deleteList(),'Remove players or progress']]),
  ['Exit game',exitGame]
 ])
}
function setEasyFont(on){
 easyFont=!!on;
 if(document.body&&document.body.classList){if(easyFont)document.body.classList.add('easyread');else document.body.classList.remove('easyread')}
 return easyFont
}
function setGuideLeft(on){
 guideLeft=!!on;lastGuide='';
 if(!titleOpen&&typeof ui==='function')ui();
 return guideLeft
}
function setPace(speed){
 const sel=$('speed'),idx=[6,12,18,24,36,48].indexOf(Number(speed));
 if(idx<0)return false;
 sel.selectedIndex=idx;sel.value=String(speed);players.preferences();return true
}
function paceMenu(){
 const cur=pace();
 dialog('Typing pace','Choose the starting typing pace for this player. The game suggests a faster or slower pace after clean wins or repeated losses. Manual pace choice lives here for parents and teachers.',[
  ...[6,12,18,24,36,48].map(s=>[(s===cur?'✓ ':'')+s+' WPM',()=>setPace(s),s===cur?'Current pace':(s<cur?'Slower':'Faster')]),
  ['Back',()=>{}]
 ])
}
function aboutGame(){
 dialog('About Chezburber and the Lost Keys','Version '+GAME_VERSION+'. © Chezburber Studios. A typing adventure through Keycap Kingdom with nine runners, six routes and '+tutor.count+' typing lessons in six stages. It works offline with no accounts. Your progress stays on this device.',[['Back',()=>{}]])
}
function paceResetNote(reopenChooser=false){
 dialog('Typing pace reset','The saved typing pace could not be read, so it was reset to 6 WPM. Pick a new pace in Options → Typing pace.',[
  ['Got it',()=>{if(reopenChooser)players.menu()}],
  ['Typing pace…',paceMenu]
 ])
}
function titleMenu(){
 const keys=lessons.filter((_,i)=>unlocked(i+3)).length;
 const fresh=!tutor.hasProgress()&&keys===0;
 const stage=tutor.stageFor().name;
 const nextRoute=lessons.find((_,i)=>!unlocked(i+3));
 const playNote=fresh?'Start typing school · '+(nextRoute?nextRoute[1]:'Gearworks')+' · '+stage:'Continue · '+(nextRoute?nextRoute[1]:'Today’s practice')+' · '+stage;
 const items=[
  ['▶ Play',playNote,()=>{if(fresh)watchCoach(true);else startGame(()=>tutor.today())()},'play',true],
  ['Explore',keys?'Keycap Kingdom · '+keys+' / 6 keys':'Finish your first route to explore',()=>kingdom.open(),'explore',false],
  [$('players').textContent||'Players · Player 1','',()=>$('players').onclick(),'mini',true],
  ['About','',aboutGame,'mini',true]
 ];
 $('titleMenu').replaceChildren();
 for(const [label,note,fn,cls,stays] of items){
  const b=document.createElement('button');b.className=cls;b.textContent=label;
  if(note){const s=document.createElement('small');s.textContent=note;b.append(s)}
  if(cls==='explore'&&!keys){b.disabled=true;b.className='explore locked';b.title='Finish your first route to explore'}
  else b.onclick=stays?fn:startGame(fn);
  $('titleMenu').append(b)
 }
}
let panelClosedAt=-1e9;
function exitConfirm(){
 if($('panel').open||performance.now()-panelClosedAt<300)return;
 dialog('Exit game?','Close Chezburber and the Lost Keys? Your progress is saved.',[['Keep playing',()=>{}],['Exit game',exitGame]])
}
function showTitle(){
 if(race.active)race.stop();
 if($('realm').open)$('realm').close();
 music.stop();titleOpen=true;$('game').hidden=true;$('titleScreen').hidden=false;titleMenu()
}
function pause(){if(titleOpen)return;if(race.active)return race.pause();if($('panel').open)return;if(job)return buildPause();if(!$('panel').open)dialog('Trail paused','Your position is frozen.',[['Resume',back],['Options',optionsMenu],['Change runner',crew],['Lessons',map],['Restart',()=>reset(training)],['Main menu',showTitle],['Exit game',exitGame]])}
$('crew').onclick=crew;$('map').onclick=map;$('options').onclick=optionsMenu;$('titleOptions').onclick=optionsMenu;$('pause').onclick=pause;$('build').onclick=workshop;$('rewards').onclick=()=>rewards.open();

$('shift').onclick=()=>{if(job||training&&step===6){shiftKey=!shiftKey;ui()}};
$('go').onclick=()=>job?build(job.i,job.limit||120):training?chapter(level):reset();
$('next').onclick=()=>advanceScene();$('skip').onclick=()=>advanceScene(true);
$('hands').onclick=()=>{hands=!hands;players.preferences();$('hands').textContent=hands?'Hide hands':'Show hands'};

$('speed').onchange=()=>{players.preferences();$('speed').blur()};
 $('panel').oncancel=e=>{e.preventDefault();if($('panel').className==='coaching')leaveCoach();$('panel').close();panelClosedAt=performance.now();last=performance.now();if(!titleOpen)back()};
document.addEventListener('keydown',e=>{
 if(e.key==='F11'&&globalThis.chezburberDesktop){e.preventDefault();if(!e.repeat)globalThis.chezburberDesktop.toggleFullscreen();return}
 if(document.body.classList?.contains?.('preview')){
  if(e.key==='Escape'){e.preventDefault();$('awardClose').onclick?.()}
  return
 }
 if(titleOpen){if(e.key==='Escape'&&!$('panel').open){e.preventDefault();exitConfirm()}return}
 if($('realm').open||$('panel').open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(mode==='story'&&['Enter',' '].includes(e.key)&&(!e.target?.closest?.('button')||e.target===$('next'))){e.preventDefault();if(!e.repeat)advanceScene();return}
 if(e.key==='Escape'){e.preventDefault();pause();return}
 if(e.key.length===1){e.preventDefault();if(!e.repeat)press(job||training&&step===6?e.key:e.key.toLowerCase())}
});
$('board').onpointerdown=e=>{
 const r=$('board').getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const b=boxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<b.y+b.h);if(b)press((job||training&&step===6)&&shiftKey?b.k.toUpperCase():b.k)
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!training&&!$('realm').open)pause()});
function tick(now){
 const dt=Math.max(0,(now-last)/1000);last=Math.max(now,last);if($('panel').open||$('realm').open)return;t+=dt;
 if(race.active){race.tick(dt);return}
 if(job){buildTick(dt);return}
 if(mode==='count'){
 remaining-=dt;$('banner').textContent=Math.ceil(remaining);
 if(remaining<=0){mode='run';$('banner').textContent='Go!';tone(650)}
 }else if(mode==='run'){
 elapsed+=dt;advance(dt);encounter();if(mode==='end')return;shown=Math.max(scroll+.1,shown+(lead-shown)*(1-Math.exp(-dt*17)));
 $('banner').textContent=t<until?signal:elapsed<.55?'Go!':lead-scroll<2?'Keep typing!':'';
 stats();if(lead<=scroll)result(false)
 }
}
function frame(now){if($('realm').open){last=now;kingdom.paint(now);requestAnimationFrame(frame);return}tick(now);music.refresh();if(race.active)race.paint(now);else if(gallery.length&&$('panel').open)animateGallery(now);else{if(job)island();else world();if(mode!=='story'&&!job?.done)board()}requestAnimationFrame(frame)}
players.start();fit();new ResizeObserver(fit).observe($('sky'));ui();showTitle();
if(players.takePaceReset()){
 const chooser=$('panel').open&&$('heading').textContent==='Who’s playing?';
 if(!$('panel').open||chooser){if($('panel').open)$('panel').close();paceResetNote(chooser)}
}
requestAnimationFrame(frame);

new ResizeObserver(showPage).observe($('passage'));
