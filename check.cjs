const {readFileSync}=require('fs'),vm=require('vm'),assert=require('assert');
const noop=()=>{},els={};
function element(){return {style:{setProperty:noop},children:[],value:'6',getBoundingClientRect:()=>({width:390,height:220,left:0,top:0}),getContext(){return new Proxy({canvas:this,createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(a,k)=>a[k]||noop})},getAttribute(k){return this[k]},setAttribute(k,v){this[k]=v},prepend:noop,append(...items){this.children.push(...items);this.firstChild=this.children[0]},replaceChildren(...items){this.children=[...items];this.firstChild=this.children[0]??null},querySelector:noop,showModal(){this.open=true},close(){this.open=false}}}
const document={getElementById:id=>els[id]??=element(),addEventListener:noop,createElement:element};
const html=readFileSync('LostKeys.html','utf8');
// Audio wake events before game.js has run must not touch game state variables.
{
 const handlers={},musicEl={textContent:'',setAttribute(){},onclick:null},panelEl={open:false};
 const ctx={document:{hidden:false,getElementById:id=>id==='music'?musicEl:panelEl,addEventListener:(ev,fn)=>{handlers[ev]=fn}},localStorage:{getItem:()=>null,setItem(){}},players:{key:k=>k},Jukebox:{songs:[]},$:id=>id==='music'?musicEl:panelEl,console};
 vm.runInNewContext(readFileSync('audio.js','utf8')+'\nthis.__music=music;',ctx);
 handlers.pointerdown();handlers.keydown();
 assert.doesNotThrow(()=>ctx.__music.refresh(),'audio refresh before game state is safe');
}
assert(!html.includes('\u2423'));
for(const id of ['prompt','passage'])assert(html.indexOf('id="'+id+'"')>html.indexOf('<main')&&html.indexOf('id="'+id+'"')<html.indexOf('<canvas id="sky"'));
const tipAt=html.indexOf('id="tip"');
assert(tipAt>html.indexOf('<section>')&&tipAt<html.indexOf('</section>'),'the hint tip sits over the scene dirt strip');
assert(/#tip\{[^}]*position:absolute/.test(html),'the hint tip is an overlay and does not push the keyboard panel');
const toastAt=html.indexOf('id="toast"');
assert(toastAt>html.indexOf('<section>')&&toastAt<html.indexOf('</section>'),'the daily reward message sits in the scene');
assert(toastAt>html.indexOf('<header>')&&toastAt<html.indexOf('<nav>'),'the daily reward message sits in the header gap');
assert(!/#toast\{[^}]*position:fixed/.test(html),'the daily reward message is not fixed across the footer buttons');
assert(html.includes('header>.identity,header>nav{flex:none}'),'the header logo and menu keep their size while the reward message sits between them');
assert(html.includes('section:has(#toast:not([hidden])) #banner{visibility:hidden}'),'the reward message hides the scene banner instead of overlapping it');
// Settings gear: header order, inline SVG, text label, tooltip, 44px target, icon-only below 640px and title corner gear.
const navHtml=html.match(/<header>[\s\S]*?<nav>([\s\S]*?)<\/nav>/)[1];
assert(navHtml.indexOf('id="crew"')<navHtml.indexOf('id="map"')&&navHtml.indexOf('id="map"')<navHtml.indexOf('id="music"')&&navHtml.indexOf('id="music"')<navHtml.indexOf('id="options"')&&navHtml.indexOf('id="options"')<navHtml.indexOf('id="pause"'),'header order is Crew, Lessons, music, Options gear and Pause');
assert(/<button id="options" class="gearBtn" aria-label="Options" title="Options">[\s\S]*?<svg[\s\S]*?<\/svg>[\s\S]*?<span class="gearLabel">Options<\/span><\/button>/.test(navHtml),'header Options gear has inline SVG, text label, aria-label and tooltip');
assert(/<div class="titlePanel">[\s\S]*?<div id="titleMenu"><\/div>[\s\S]*?<button id="titleOptions" class="gearBtn titleGear" aria-label="Options" title="Options">[\s\S]*?<svg[\s\S]*?<\/svg>[\s\S]*?<span class="gearLabel">Options<\/span><\/button>/.test(html),'title panel corner Options gear matches the header gear');
assert(html.indexOf('id="titleMenu"')<html.indexOf('id="titleOptions"'),'title gear comes after the title menu so Tab reaches Play first');
assert(!html.includes('\u2699'),'the gear icon is inline SVG, not the gear emoji');
assert(html.includes('.gearBtn{display:inline-flex')&&html.includes('min-width:44px;min-height:44px'),'gear button has at least a 44px target');
assert(html.includes('.gearBtn .gearLabel{display:none}.gearBtn{width:44px;padding:7px}'),'gear button shows its text label on wide screens and is icon-only below 640px');
assert(html.includes('.optGroup{'),'Options group headings style exists');
const game=html.split('<script>').slice(1).map(v=>v.split('</script>')[0]).join('\n');
vm.runInNewContext(game+`
aud=false; world();board();
let playing=false;coachPlayer.play=()=>{playing=true;return Promise.resolve()};coachPlayer.pause=()=>playing=false;
$('watch').onclick();assert(playing&&$('panel').open);assert.equal($('scene').children.length,9);
$('scene').value='4';$('scene').onchange();assert.equal(coachPlayer.currentTime,28);
$('replay').onclick();assert.equal(coachPlayer.currentTime,0);$('opts').children[1].onclick();assert(!playing&&!$('panel').open);
map();$('opts').children[0].onclick();$('opts').children[0].onclick();assert(training&&!playing&&step===0&&!titleOpen&&$('titleScreen').hidden&&!$('game').hidden);
showTitle();
// Title page and menu open first, close on a choice, and reopen from the pause menu.
assert(titleOpen&&$('titleScreen').hidden===false&&$('game').hidden===true);
assert.equal($('titleMenu').children.length,4);
assert(!$('titleMenu').children.some(b=>b.textContent==='Options'),'no Options mini button in the title menu');
assert.equal($('titleOptions').onclick,optionsMenu,'title corner gear opens Options');
assert.equal($('options').onclick,optionsMenu,'header gear opens Options');
const playBtn=$('titleMenu').children[0],expBtn=$('titleMenu').children[1];
assert(playBtn.className==='play'&&playBtn.textContent.startsWith('▶ Play'),'big primary Play button');
assert(playBtn.children[0].textContent.includes('Start typing school')&&playBtn.children[0].textContent.includes('Gearworks')&&playBtn.children[0].textContent.includes('Beginner')&&!playBtn.textContent.includes('WPM'),playBtn.textContent);
assert(expBtn.disabled===true&&expBtn.className==='explore locked'&&expBtn.children[0].textContent.includes('Finish your first route to explore'),expBtn.textContent);
assert.equal($('titleMenu').children.at(-1).textContent,'About');
assert($('titleMenu').children.find(b=>b.textContent.includes('Players')).textContent.includes('Players · '));
// Fresh Play opens the guided tutorial film as chapter 1; chapter 2 starts typing school.
playBtn.onclick();assert(titleOpen&&$('panel').open&&$('panel').className==='coaching'&&playing);
assert.equal($('heading').textContent,'Typing tutorial · Posture & hand placement');
assert.equal($('opts').children[0].textContent,'Start typing school');assert($('opts').children[0].children[0].textContent.includes('Chapter 2'));
$('opts').children[0].onclick();assert(!titleOpen&&$('titleScreen').hidden&&!$('game').hidden&&training&&step===0&&!playing);
reset(false,1);pause();assert($('opts').children.some(b=>b.textContent==='Options'),'pause dialog has Options');assert($('opts').children.some(b=>b.textContent==='Main menu'));
$('opts').children.find(b=>b.textContent==='Options').onclick();assert($('panel').open&&$('heading').textContent==='Options','pause dialog Options opens Options');
$('panel').close();pause();$('opts').children.find(b=>b.textContent==='Main menu').onclick();assert(titleOpen&&!$('titleScreen').hidden&&$('game').hidden);
assert($('titleMenu').children[0].children[0].textContent.includes('Start typing school'));
$('titleMenu').children[0].onclick();assert(titleOpen&&$('panel').className==='coaching'&&$('opts').children[0].textContent==='Start typing school');
$('opts').children[0].onclick();assert(!titleOpen&&$('titleScreen').hidden&&training&&step===0);
// Options and About open from the title page and keep the title page underneath.
showTitle();$('titleOptions').onclick();
assert($('panel').open&&$('heading').textContent==='Options');
const optLabels=$('opts').children.map(b=>b.onclick?b.textContent:'['+b.textContent+']');
assert.deepEqual(optLabels,['[Settings]','Music & sound','Typing pace','Letter-friendly font','Left-handed finger guide','Adult controls','[Destinations]','Rewards & wardrobe','Typing tutorial','Posture & hand placement','Lessons & routes','Builder’s Workshop','Sibling Race','Change runner','Parent dashboard','Delete player or saved data','Exit game'],'Options groups settings first, then destinations');
for(const label of ['Music & sound','Rewards & wardrobe','Typing tutorial','Posture & hand placement','Lessons & routes','Builder’s Workshop','Change runner','Exit game'])assert($('opts').children.some(b=>b.textContent.startsWith(label)));
$('panel').close();$('titleMenu').children.find(b=>b.textContent==='About').onclick();
assert($('panel').open&&$('heading').textContent.startsWith('About'));$('panel').close();
// Escape on the title page asks for confirmation before exit.
titleOpen=true;$('titleScreen').hidden=false;$('game').hidden=true;exitConfirm();
assert($('panel').open&&$('heading').textContent==='Exit game?');
assert.deepEqual($('opts').children.map(b=>b.textContent),['Keep playing','Exit game']);
$('opts').children[0].onclick();assert(!$('panel').open&&titleOpen&&!$('titleScreen').hidden);
exitConfirm();$('opts').children[1].onclick();assert($('panel').open&&$('heading').textContent==='Exit game');
$('panel').close();titleOpen=false;$('titleScreen').hidden=true;$('game').hidden=false;
const store={};
globalThis.localStorage={setItem:(k,v)=>store[k]=v};
assert.equal(actors.length,9);
crew();assert.equal(gallery.length,9);animateGallery(32);
gallery[4][0].onclick();assert($('opts').children[10].disabled);
gallery[1][0].onclick();$('opts').children[10].onclick();assert.equal(hero,1);choose(0);
for(let row of fingers)for(let ch of row){
 const old=drills[0][2];drills[0][2]=ch;board();
 assert($('guide').innerHTML.includes('class="cue"'));
 assert($('finger'));drills[0][2]=old;
}

assert.equal(skins.length,9);
for(const m of skins)for(const row of m)for(const char of row)assert(char==='.'||pal[char]);
for(let i=3;i<9;i++){assert(!unlocked(i));assert(!choose(i))}
saved={0:77,4:80,hero:2};
assert(unlocked(3)&&unlocked(7)&&!unlocked(8));save();
assert.equal(JSON.parse(store.lostkeys1)[4],80);saved={};

press('x');assert.equal(n,0);
for(let i=0;i<6;i++)for(const k of text()){board();let b=boxes.find(obj=>obj.k===k);assert(b);$('board').onpointerdown({clientX:b.x+1,clientY:b.y+1})}
assert.equal(mode,'end');$('panel').close();
for(let j=0;j<6;j++){
 chapter(j);assert.equal(mode,'story');let lines=script.length;
 for(let line=0;line<lines;line++){
 assert.equal(page,line);tick(last+5000);world();press(key());assert.equal(n,0);assert.equal(scroll,0);
 advanceScene()
 }
 assert.equal(mode,'count');tick(last+3100);
 const originalCells=promptCells;
 for(const k of text()){
  tick(last+1500);world();board();assert(finger(k)>=0);
  assert.equal(promptCells,originalCells);assert.equal(promptCells[n].textContent,k);
  assert.equal(promptCells[n].className,'current');
  if(k===' ')assert.equal(promptCells[n].getAttribute('aria-label'),'Space');
  press(k)
 }
 assert.equal(mode,'story');assert(ending);assert.equal(wins,3);assert.equal(cleanWins,3);
 assert.equal(JSON.parse(store.lostkeys1)[j],100);
 assert.equal(wonAll,j===5);assert.equal(script.length,j===5?4:1);
 while(mode==='story'){world();advanceScene()}
 assert.equal(saved[j],100);assert(unlocked(j+3));if(j<5)assert(!unlocked(j+4));$('panel').close()
}
assert.equal(actors.filter((a,i)=>unlocked(i)).length,9);
const startRun=(id,l=0)=>{assert(choose(id));reset(false,l);tick(last+3100);world();board()};
startRun(0);for(const k of text().slice(0,6))press(k);assert.equal(lead,11);
startRun(1);for(const k of text().slice(0,5))press(k);assert.equal(lead,10);
startRun(2);assert.equal(lead,6);
startRun(3);tick(last+8100);assert(spent&&lead===6&&mode==='run');tick(last+4100);assert.equal(mode,'end');$('panel').close();
startRun(4);press('f');press('j');assert.equal(lead,7);
startRun(5);press('x');tick(last+1000);assert.equal(scroll,.25);
startRun(6);for(const k of text().slice(0,8))press(k);const stop=scroll;tick(last+1000);assert.equal(stop,scroll);
startRun(7);for(const k of 'fj ')press(k);assert.equal(lead,9);
startRun(8);for(const k of text().slice(0,Math.ceil(text().length/2)))press(k);assert.equal(hold,2);
assert.equal(JSON.parse(store.lostkeys1).hero,8);
for(let j=0;j<9;j++){
 startRun(j,j%6);for(const k of text()){press(k);world();board()}
 assert.equal(mode,'story');advanceScene(true);assert.equal(mode,'end');$('panel').close()
}
choose(0);
chapter(0);advanceScene(true);tick(last+3100);
while(!currentFoe())press(key());
let before=scroll;press('x');assert(currentFoe().hit);assert.equal(scroll,before+.6);
press('x');assert.equal(scroll,before+.6);
while(currentFoe())press(key());assert.equal(wins,1);assert.equal(cleanWins,0);
while(!currentFoe())press(key());
tick(last+1000*(currentFoe().deadline-elapsed+.05));assert(currentFoe().hit);
startRun(0,5);let shields=new Set();
for(let k of text()){if(currentFoe()?.boss)shields.add(battleLabel().split(' ·')[0]);press(k)}
assert.equal(shields.size,3);advanceScene(true);$('panel').close();

for(let speed of [6,12,18,24,36,48]){
 $('speed').value=speed;reset();tick(last+3001);pause();assert($('opts').children.some(b=>b.textContent==='Exit game'));tick(last+20000);assert.equal(scroll,0);$('panel').close();
 tick(last+48000/speed+5);assert.equal(mode,'end');assert($('heading').textContent.includes('caught'));$('panel').close()
}
// Header gear is reachable mid-lesson and mid-run; Options freezes the trail clock like pause.
reset(true,0);assert(!titleOpen&&training);$('options').onclick();assert($('panel').open&&$('heading').textContent==='Options','header gear opens Options mid-lesson');$('panel').close();
reset(false,1);tick(last+3001);assert.equal(mode,'run');press(key());tick(last+1500);
const gearBefore=JSON.stringify({elapsed,scroll,t});
$('options').onclick();assert($('panel').open&&$('heading').textContent==='Options','header gear opens Options mid-run');
tick(last+20000);assert.equal(JSON.stringify({elapsed,scroll,t}),gearBefore,'opening Options from the header freezes the trail clock like pause');
$('panel').close();tick(last+500);assert(JSON.stringify({elapsed,scroll,t})!==gearBefore,'closing Options resumes the run');
// A full 344 keys in 119s is under the 35 WPM goal even though it rounds to 35.
build(2,120);for(const k of text().slice(0,-1))press(k);
tick(last+(119-elapsed)*1000);press('.');
assert(job.failed&&!job.done);assert.equal(job.score.keys,343);assert.equal(job.deadline,117);assert(placed()<job.blocks.length);
assert(!kingdom.complete(9));$('panel').close();
build(2,120);for(const k of text().slice(0,-1))press(k);
tick(last+120000);$('panel').close();press('.');assert(job.failed&&!job.done);assert(!kingdom.complete(9));
for(let i=0;i<3;i++){
 build(i,60);board();island();assert.equal(placed(),0);assert.equal(elapsed,0);
 tick(last+10000);assert.equal(elapsed,0);
 press(text()[0].toLowerCase());assert.equal(n,0);assert(job.started);
 press(text()[0]);assert.equal(n,1);assert(placed()>0);
 tick(last+10000);pause();assert($('opts').children.some(b=>b.textContent==='Exit game'));assert($('opts').children.some(b=>b.textContent==='Resume'));assert($('opts').children.some(b=>b.textContent==='Options'),'workshop pause has Options');tick(last+60000);assert.equal(elapsed,10);$('panel').close();
 tick(last+50100);assert(job.failed);assert.equal(elapsed,job.deadline);assert.equal(job.score.keys,1);
 $('panel').close();const locked=JSON.stringify(job.score);
 for(const k of text().slice(1))press(k);
 assert.equal(n,1);assert(!job.done);assert.equal(JSON.stringify(job.score),locked);
 assert(!records[i].finished);assert.equal(records[i][60].keys,1);assert(!kingdom.complete(7+i));island();
 build(i,0);assert(job.failed);assert(!job.done);
 build(i,180);
 const cells=job.cells.slice();
 const box=$('passage');box.clientHeight=85;
 cells.forEach((c,j)=>{c.offsetHeight=25;c.offsetTop=5+25*Math.floor(j/20)});
 assert.equal(cells.map(c=>c.textContent).join(''),text());
 for(const k of text()){
  assert.equal(box.scrollTop,75*Math.floor(n/60));assert.equal(job.cells[n],cells[n]);assert.equal(cells[n].className,'current');
  tick(last+300);press(k)
 }
 assert(job.done);assert(!job.failed);assert.equal(placed(),job.blocks.length);
 build(i,0);assert(job.done);assert.equal(n,text().length);island();
 build(i,60);press(text()[0]);tick(last+60001);assert(job.failed);assert(records[i].finished);$('panel').close();
 assert.equal(records[i][180].accuracy,100);assert.equal(records[i][180].keys,text().length);
}
build(0,120);board();$('shift').onclick();let targetKey=boxes.find(q=>q.k==='n');$('board').onpointerdown({clientX:targetKey.x+1,clientY:targetKey.y+1});assert.equal(n,1);
reset(true,0);assert.equal(job,null);press('f');assert.equal(n,1);
assert(kingdom.complete(10));assert.equal(kingdom.layout(0).length,0);
for(let i=1;i<=10;i++){assert(kingdom.complete(i));assert(kingdom.layout(i).length>0)}
assert(kingdom.layout(2).some(v=>v.y===0));
const initial=kingdom.supply();
for(let j=0;j<5;j++)kingdom.earn();
assert.equal(kingdom.supply(),initial+1);
kingdom.open();assert($('realm').open);let held=n;press(key());assert.equal(n,held);
const fake=$('sky').getContext('2d');fake.measureText=()=>({width:78});
kingdom.draw(fake,720,640);
kingdom.focus(0);kingdom.visit();kingdom.draw(fake,720,640);
kingdom.pointer({clientX:360,clientY:640*.61});assert.equal(kingdom.layout(0).length,1);
kingdom.mutate(40);assert.equal(kingdom.layout(0).length,2);
assert.equal(kingdom.supply(),initial-1);kingdom.mutate(40,true);assert.equal(kingdom.supply(),initial);
kingdom.undo();assert.equal(kingdom.layout(0).length,2);
for(let i=0;i<20;i++)kingdom.mutate(40);assert.equal(kingdom.layout(0).length,10);
assert.equal(JSON.parse(store['lostkeys.kingdom.1']).columns[40].length,10);
for(let r=0;r<4;r++){$('rotatePlot').onclick();kingdom.draw(fake,720,640)}
$('returnMap').onclick();kingdom.focus(8);kingdom.visit();kingdom.draw(fake,720,640);kingdom.close();assert(!$('realm').open)
`,{document,performance:{now:()=>0},assert,ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:390,requestAnimationFrame:noop})
console.log('Pass: drills, touch hitboxes, six levels, six speeds, pause, failure, 9 runners, abilities, unlocks and legacy records, chapter intros, 18 encounters, counterattacks, three shields finale, three timed builds, timeout lock, WPM goal, fixed text, gallery, kingdom landmarks, rewards and construction')
// Exercise profile forms and full reloads against shared simulated browser storage.
function storageMock(){
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),get length(){return data.size},key:i=>[...data.keys()][i]??null}
}
const localStorage=storageMock(),sessionStorage=storageMock();
let loads=0;
function boot(){
 const nodes={},page={...document,getElementById:id=>nodes[id]??=element()};
 const context=vm.createContext({document:page,performance:{now:()=>0},assert,localStorage,sessionStorage,
  location:{reload:()=>loads++},ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:390,requestAnimationFrame:noop});
 vm.runInContext(game,context);
 return code=>vm.runInContext(code,context)
}
localStorage.setItem('lostkeys1','{"0":94,"hero":3}');
localStorage.setItem('lostkeys.workshop.1','{"0":{"finished":true}}');
const first=boot();
first(`
 assert.equal(hero,3);assert(kingdom.complete(7));assert(!$('panel').open);
 $('players').onclick();$('opts').children[2].onclick();
 function submitName(name){
  const form=$('opts').children[0];form.children[0].value=name;form.onsubmit({preventDefault(){}})
 }
 submitName('First');$('opts').children[1].onclick();submitName(' first ');
 assert($('copy').textContent.includes('taken'));submitName('Second');
 $('opts').children[1].onclick()
`);
assert.equal(loads,1);
const second=boot();
second(`
 assert(!$('panel').open);assert(!unlocked(3));assert.equal(hero,0);assert(!kingdom.complete(7));
 assert.equal(kingdom.supply(),40);choose(2);$('hands').onclick();
 for(let j=0;j<5;j++)kingdom.earn();
 build(1,180);for(const k of text())press(k);
 assert(kingdom.complete(8));assert(!kingdom.complete(7))
`);
first('save()');
assert.equal(JSON.parse(localStorage.getItem('lostkeys1')).hero,3);
boot()(`
 assert($('panel').open);assert.equal(hero,2);assert(!hands);assert(kingdom.complete(8));
 $('opts').children[1].onclick();press('f');$('players').onclick();$('opts').children[0].onclick();
 assert($('heading').textContent.includes('Switch'));$('opts').children[1].onclick()
`);
assert.equal(loads,2);
boot()(`
 assert(hands);assert.equal(hero,3);assert(kingdom.complete(7));assert(!kingdom.complete(8));assert.equal(saved[0],94)
`);
console.log('Pass: legacy profile, rename, duplicate rejection, independent saves across tabs, new-player defaults, switching, reloads and confirmation')
const learner=boot();
learner(`
 $('opts').children[0].onclick();
 tutor.start(0);
 press('x');press('x');press('x');press('x');press('x');
 for(const k of text()){tick(last+500);press(k)}
 assert.equal(mode,'end');assert(accuracy()<90);$('panel').close();
 tutor.start(-1);assert(text().includes('a'));
 for(const k of text()){tick(last+400);press(k)}
 $('panel').close();
 for(let i=0;i<21;i++){
  tutor.start(i);
  for(const k of text()){
   tick(last+300);board();
   const b=boxes.find(v=>v.k===k.toLowerCase());assert(b,k);
   if(k!==k.toLowerCase())$('shift').onclick();
   $('board').onpointerdown({clientX:b.x+1,clientY:b.y+1})
  }
  assert.equal(mode,'end');assert.equal(accuracy(),100);$('panel').close()
 }
 tutor.report();assert($('copy').textContent.includes('21/21'));$('panel').close();
 for(let i=0;i<3;i++)for(const limit of [60,120,180]){
  build(i,limit);
  const deadline=job.deadline;
  assert(deadline<=limit&&deadline*job.goal<=text().length*12);
  for(const k of text().slice(0,-1))press(k);
  tick(last+deadline*1000-100);press('.');assert(job.done);
  build(i,limit);press(text()[0]);tick(last+deadline*1000+1);
  assert(job.failed);$('panel').close()
 }
`);
boot()(`
 assert($('panel').open);$('opts').children[0].onclick();
 tutor.report();assert($('copy').textContent.includes('21/21'));$('panel').close();
 $('players').onclick();$('opts').children[1].onclick()
`);
boot()(`tutor.report();assert($('copy').textContent.includes('0/21'))`);
console.log('Pass: adaptive drills, 21 stage lessons with on-screen typing, Shift, numbers, progress isolation, all nine timed win and loss boundaries')
// Export and import a single player as versioned JSON.
{
 const data=new Map(),students={};
 function makeStorage(limit){return {getItem:k=>data.get(k)??null,setItem:(k,v)=>{v=String(v);let total=0;for(const [x,y] of data)total+=x.length+y.length;if(limit&&total-x.length-(data.get(k)?.length||0)+k.length+v.length>limit)throw Error('QuotaExceeded');data.set(k,v)},removeItem:k=>data.delete(k)}}
 let current=makeStorage();
 let limit=0;
 const localStorageProxy={getItem:k=>current.getItem(k),setItem:(k,v)=>{if(limit&&[...data].reduce((s,[x,y])=>s+x.length+y.length,0)+k.length+String(v).length>limit&&!(data.get(k)?.length>String(v).length))throw Error('Quota');current.setItem(k,v)},removeItem:k=>current.removeItem(k)};
 const storage={getItem:k=>current.getItem(k),setItem:(k,v)=>localStorageProxy.setItem(k,v),removeItem:k=>current.removeItem(k)};
 const session=storageMock();
 function launch(){
  const nodes={},page={...document,getElementById:id=>nodes[id]??=element(),body:{append:noop}};
  const context=vm.createContext({document:page,performance:{now:()=>0},assert,localStorage:storage,sessionStorage:session,
   location:{reload:()=>{}},Blob:class{},URL:{},ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:390,requestAnimationFrame:noop});
  vm.runInContext(game,context);
  return {run:code=>vm.runInContext(code,context),nodes,page}
 }
 // Populate Player 1 with every field, then export.
 data.set('lostkeys1',JSON.stringify({'0':94,'1':88,hero:4}));
 data.set('lostkeysMusic','60');
 data.set('preferences',JSON.stringify({speed:18,hands:false}));
 data.set('voice.1',JSON.stringify({volume:40,mute:false}));
 data.set('lostkeys.rewards.1',JSON.stringify({wardrobe:'hat',season:'winter',reduced:true,treasures:{'first-key':true},daily:null,claimed:['daily-2026-01-02']}));
 data.set('lostkeys.kingdom.1',JSON.stringify({letters:37,school:true,columns:Array.from({length:81},(_,j)=>j===40?[1,2,3]:[])}));
 data.set('lostkeys.workshop.1',JSON.stringify({'0':{finished:true,'120':{keys:200,accuracy:98,wpm:40}}}));
 data.set('tutor.1',JSON.stringify({keys:{j:{hits:8,total:10,recent:[1,0,1,1],delay:12,samples:4}},history:[{title:'Home row rhythm',accuracy:95,speed:22,win:true,date:1700000000000}],next:1,best:{0:95},seconds:120}));
 data.set('lostkeys.players.1',JSON.stringify({active:'original',list:[{id:'original',name:'Ada'}]}));
 const a=launch();
 const exported=a.run('players.exportData()');
 const parsed=JSON.parse(exported);
 assert.equal(parsed.format,'lostkeys-player');assert.equal(parsed.version,1);assert.equal(parsed.name,'Ada');
 assert.deepEqual(Object.keys(parsed.saved).sort(),['lostkeys.kingdom.1','lostkeys.rewards.1','lostkeys.workshop.1','lostkeys1','lostkeysMusic','preferences','tutor.1','voice.1']);
 assert.deepEqual(parsed.saved['lostkeys.rewards.1'],{wardrobe:'hat',season:'winter',reduced:true,treasures:{'first-key':true},daily:null,claimed:['daily-2026-01-02']});
 assert.deepEqual(parsed.saved['voice.1'],{volume:40,mute:false});
 assert(!exported.includes('lostkeys.players.1'));assert(!exported.includes('lostkeys.enter'));
 // Round-trip to an empty browser.
 data.clear();
 const b=launch();
 assert(b.run('players.importData('+JSON.stringify(exported)+')'));
 let heading=b.nodes.heading.textContent,copy=b.nodes.copy.textContent;
 assert.equal(heading,'Import player');assert(copy.includes('Ada · 2/6 routes · 1/21 stars · 1/3 builds'),copy);
 assert(!data.has('lostkeys1'));
 b.nodes.opts.children[0].onclick();
 assert.equal(data.size,9); // 8 records + directory
 assert.equal(data.get('lostkeys.players.1').includes('Ada'),true);
 assert(!data.has('lostkeys.players.1')||JSON.parse(data.get('lostkeys.players.1')).active==='original');
 // Fresh browser save writes under a new player prefix, not Player 1.
 assert(!data.has('lostkeys1'));assert(!data.has('lostkeys.kingdom.1'));assert(!data.has('tutor.1'));
 const created=JSON.parse(data.get('lostkeys.players.1')).list.find(p=>p.name==='Ada');assert(created&&created.id!=='original');
 for(const f of ['lostkeys1','lostkeysMusic','preferences','voice.1','lostkeys.rewards.1','lostkeys.kingdom.1','lostkeys.workshop.1','tutor.1'])assert(data.has('lostkeys.'+created.id+'.'+f),f);
 const plot=JSON.parse(data.get('lostkeys.'+created.id+'.lostkeys.kingdom.1'));
 assert.equal(plot.letters,37);assert.equal(plot.school,true);assert.equal(plot.columns.length,81);assert.deepEqual(plot.columns[40],[1,2,3]);
 // Duplicate names require a distinct nickname.
 const c=launch();
 c.run('players.importData('+JSON.stringify(exported)+')');
 assert(c.nodes.heading.textContent==='Import player');
 assert(c.nodes.opts.children[0].textContent.includes('Choose a different nickname'));
 c.nodes.opts.children[0].onclick();
 assert(c.nodes.heading.textContent==='Choose a nickname');
 const form=c.nodes.opts.children[0];form.children[0].value=' ada ';form.onsubmit({preventDefault(){}});
 assert(c.nodes.copy.textContent.includes('taken'));
 form.children[0].value='Ada Two';form.onsubmit({preventDefault(){}});
 assert(c.nodes.copy.textContent.includes('Imported Ada Two'));
 assert.equal(JSON.parse(data.get('lostkeys.players.1')).list.filter(p=>p.name==='Ada Two').length,1);
 // Corrupt, unsupported, oversized and invalid files are rejected without writes.
 const before=data.get('lostkeys.players.1');
 const bad=[
  'not json',
  JSON.stringify({...parsed,version:2}),
  JSON.stringify({...parsed,format:'other'}),
  JSON.stringify({...parsed,extra:1}),
  JSON.stringify({...parsed,name:'   '}),
  JSON.stringify({...parsed,name:'x'.repeat(21)}),
  JSON.stringify({...parsed,saved:{...parsed.saved,evil:'x'}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,lostkeys1:{0:150,hero:2}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,lostkeys1:{hero:99}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,lostkeys1:{abc:5}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.kingdom.1':{letters:1,school:false,columns:Array.from({length:80},()=>[])}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.kingdom.1':{letters:1,school:false,columns:Array.from({length:81},(_,j)=>j?[]:Array(11).fill(0))}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.kingdom.1':{letters:1,school:false,columns:Array.from({length:81},(_,j)=>j?[]:[10])}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.workshop.1':{'0':{finished:true,'60':{keys:10,accuracy:200,wpm:20}}}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'tutor.1':{keys:{},history:[],next:99,best:{},seconds:1}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,preferences:{speed:99}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'voice.1':{volume:200,mute:false}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'voice.1':{volume:50,mute:'no'}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.rewards.1':{wardrobe:'crown',season:'winter',reduced:false,treasures:{},daily:null,claimed:[]}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.rewards.1':{wardrobe:'hat',season:'monsoon',reduced:false,treasures:{},daily:null,claimed:[]}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.rewards.1':{wardrobe:'hat',season:'winter',reduced:false,treasures:{},daily:{date:'21-12-2026',target:30,keys:0,claimed:false},claimed:[]}}}),
  JSON.stringify({...parsed,saved:{...parsed.saved,'lostkeys.rewards.1':{wardrobe:'hat',season:'winter',reduced:false,treasures:{},daily:{date:'2026-12-21',target:30,keys:31,claimed:false},claimed:[]}}}),
  'x'.repeat(140000)
 ];
 for(const text of bad){
  data.set('lostkeys.players.1',before);
  c.run('players.importData('+JSON.stringify(text)+')');
  assert(!c.nodes.opts.children.some(b=>b.textContent.includes('Import ')),'accepted bad file: '+text.slice(0,60));
  assert.equal(data.get('lostkeys.players.1'),before);
 }
 // Quota failure rolls back only the new records and leaves everything else intact.
 data.set('lostkeys.players.1',JSON.stringify({active:'original',list:[{id:'original',name:'Original'}]}));
 const snapshot=new Map(data);
 const d=launch();
 d.run('players.importData('+JSON.stringify(exported)+')');
 limit=[...data].reduce((s,[k,v])=>s+k.length+v.length,0)+250;
 d.nodes.opts.children[0].onclick();
 assert(d.nodes.heading.textContent==='Import failed',d.nodes.heading.textContent);
 assert.equal(data.get('lostkeys.players.1'),snapshot.get('lostkeys.players.1'));
 for(const [k,v] of snapshot)assert.equal(data.get(k),v);
 assert.equal(data.size,snapshot.size);
 limit=0;
 // Repeat import keeps the original player's saves byte-identical.
 const e=launch();
 e.run('players.importData('+JSON.stringify(exported)+')');
 e.nodes.opts.children[0].onclick();
 const imported=JSON.parse(data.get('lostkeys.players.1')).list.find(p=>p.name==='Ada'&&p.id!=='original');
 e.run('players.menu()');
 const originalBefore=e.nodes.opts.children[0].textContent;
 assert.equal(JSON.parse(data.get('lostkeys.players.1')).active,'original');
 // Later export of the original still matches the first export.
 assert.equal(data.get('lostkeys1'),snapshot.get('lostkeys1'));assert.equal(data.get('tutor.1'),snapshot.get('tutor.1'));assert(data.get('lostkeys.players.1').includes('Original'));
}
console.log('Pass: player export, import round-trip, preview, duplicate rename, corrupt files, quota rollback and isolation')
// Adaptive teacher: pairs, cues, retirement, pace suggestions, recommendations and report charts.
{
 function m2boot(seed={},extra={}){
  const data=new Map(Object.entries(seed)),session=storageMock();
  const ls={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
  const make=()=>{const el=element();el.prepend=(...items)=>{el.children.unshift(...items);el.firstChild=el.children[0]};el.focus=()=>{nodes.__focused=el};return el};
  const cls=new Set(),body={append:noop,classList:{add(...c){c.forEach(x=>cls.add(x))},remove(...c){c.forEach(x=>cls.delete(x))},contains:c=>cls.has(c)}};
  const nodes={},page={...document,getElementById:id=>nodes[id]??=make(),createElement(tag){const el=document.createElement(tag);el.focus=()=>{nodes.__focused=el};return el},body};
  const context=vm.createContext({document:page,performance:{now:()=>0},assert,localStorage:ls,sessionStorage:session,
   location:{reload:()=>{}},ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:390,requestAnimationFrame:noop,...extra});
  vm.runInContext(game,context);
  return {run:code=>vm.runInContext(code,context),nodes,data}
 }
 const A=m2boot();
 A.run(`
  tutor.start(0);
  const seq=['t','h','t','h','t','h','t','h'];
  seq.forEach((k,i)=>{tick(last+300);tutor.note(k,i%2===0)});
  tutor.clear();
  const f=tutor.recentFocus();
  assert(f.pairs.includes('th'),'pair th tracked: '+JSON.stringify(f));
  tutor.start(-1);
  assert(text().includes('the thin path'),'TH practice phrase: '+text());
  assert($('hint').textContent.includes('TH (Left index')&&$('hint').textContent.includes('Right index'),$('hint').textContent);
  // Repeated misses show one dismissible tip, not a blocking dialog.
  const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');
  for(let i=0;i<3;i++)tutor.note('j',false);
  tutor.showTip();
  assert(!$('tip').hidden&&txtOf($('tip')).includes('Find the bump on J'),txtOf($('tip')));
  const got=$('tip').children.find(b=>b.textContent==='Got it');assert(got);got.onclick();
  assert($('tip').hidden);
  for(let i=0;i<3;i++)tutor.note('j',false);tutor.showTip();assert($('tip').hidden);
  // Recent accuracy retires a focus key and its pair.
  for(let i=0;i<32;i++){tick(last+300);tutor.note(i%2?'h':'t',true)}
  const after=tutor.recentFocus();
  assert(!after.keys.includes('h'),'retired h: '+JSON.stringify(after));
  assert(!after.pairs.includes('th'),'retired th: '+JSON.stringify(after));
  // A pair with Space reads clearly in hints and reports.
  tutor.clear();
  for(let i=0;i<8;i++){tick(last+300);tutor.note(i%2?' ':'f',true)}
  tutor.clear();
  tutor.start(-1);
  assert($('hint').textContent.includes('Space + F')||$('hint').textContent.includes('F + Space'),'space pair hint: '+$('hint').textContent);
  tutor.report();
  const rtxt=[...$('opts').children].map(txtOf).join(' ');
  assert(rtxt.includes('Pair Space + F')||rtxt.includes('Pair F + Space'),'space pair report: '+rtxt.slice(0,900));
 `);
 assert(A.run(`tutor.recommend().label`)==='Home row rhythm');
 assert(A.run(`tutor.recommend().note`).includes('school lesson'));
 // Two profiles with different weak keys keep recommendations and drills separate.
 const dirA=JSON.stringify({active:'original',list:[{id:'original',name:'Alpha'}]});
 const dirB=JSON.stringify({active:'px1',list:[{id:'original',name:'Alpha'},{id:'px1',name:'Beta'}]});
 const seedA={'lostkeys.players.1':dirA,'tutor.1':JSON.stringify({keys:{t:{hits:4,total:12,recent:[0,0,1,0,0,1,0,0],delay:9,samples:4},h:{hits:5,total:13,recent:[0,1,0,0,1,0,0,0],delay:8,samples:4}},pairs:{th:{hits:0,total:8,recent:[0,0,0,0,0,0,0,0],delay:9,samples:4}},history:[],next:0,best:{},seconds:125,pace:{},tips:{}})};
 const seedB={'lostkeys.players.1':dirB,'lostkeys.px1.lostkeys1':JSON.stringify({0:100}),
  'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:0,best:{},seconds:0,pace:{},tips:{}}),
  'lostkeys.px1.tutor.1':JSON.stringify({keys:{m:{hits:2,total:10,recent:[0,0,0,1,0,0,1,0,0],delay:11,samples:3},',':{hits:3,total:9,recent:[0,1,0,0,1,0,0],delay:7,samples:2}},pairs:{},history:[],next:21,best:Object.fromEntries([...Array(21)].map((_,i)=>[i,93])),seconds:300,pace:{},tips:{}})};
 const profA=m2boot(seedA),profB=m2boot(seedB);
 profA.run(`tutor.start(-1)`);
 profB.run(`$('panel').close();tutor.start(-1)`);
 const textA=profA.run('text()'),textB=profB.run('text()');
 assert(textA.includes('the thin path')&&!textA.includes('man'),textA);
 assert(!textB.includes('the thin path')&&textB.includes('man'),textB);
 const recA=profA.run(`tutor.recommend().label`),recB=profB.run(`tutor.recommend().label`);
 assert.equal(recA,'Home row rhythm');assert.equal(recB,'Tumbling Dunes');
 profA.run(`reset(true);tutor.report()`);
 profB.run(`reset(true);tutor.report()`);
 const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');
 const repA=txtOf(profA.nodes.opts.children[0]),repB=txtOf(profB.nodes.opts.children[0]);
 assert(repA.includes('T (Left index')&&!repA.includes('M (Right index'),repA.slice(0,300));
 assert(repB.includes('M (Right index')&&!repB.includes('T (Left index'),repB.slice(0,300));
 assert(repA.includes('Recommended · Beginner · school lesson 1'));assert(repB.includes('Recommended · next adventure'));
 assert(!repB.includes('Recommended · school lesson'));
 // Report charts, filters and separate partial attempts.
 const hist=[
  {title:'Home row rhythm',accuracy:96,speed:22,win:true,date:1700000000000,kind:'drill'},
  {title:'Gearworks',accuracy:98,speed:30,win:true,date:1700086400000,kind:'run'},
  {title:'Pine Hollow Cabin',accuracy:97,speed:41,win:true,date:1700172800000,kind:'paragraph'},
  {title:'Gearworks',accuracy:71,speed:19,win:false,date:1700259200000,kind:'run'},
  {title:'Beacon Bay',accuracy:64,speed:12,win:false,date:1700345600000,kind:'paragraph'},
  {title:'Short starter',accuracy:100,speed:null,win:true,date:1700432000000,kind:'drill'}
 ];
 const repC=m2boot({'tutor.1':JSON.stringify({keys:{t:{hits:1,total:5,recent:[0,0,0,1,0],delay:4,samples:2}},pairs:{},history:hist,next:0,best:{0:96},seconds:185,pace:{},tips:{}})});
 repC.run('tutor.report()');
 repC.run(`globalThis.txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ')`);
 let txt=repC.run(`txtOf($('opts').children[0])`);
 assert(txt.includes('WPM chart')&&txt.includes('Accuracy chart'),'charts');
 assert(txt.includes('WPM chart by date')&&txt.includes('Accuracy chart by date')&&txt.includes('30 WPM')&&txt.includes('98%'),'text equivalents: '+txt.slice(-500));
 // Accuracy is primary: the heatmap, mastery and accuracy chart come before the secondary WPM chart.
 const boxes=repC.run(`[...$('opts').children[0].children].filter(el=>String(el.className).includes('chartBox')).map(el=>({cls:el.className,txt:txtOf(el)}))`);
 assert.equal(boxes.length,2);
 assert(boxes[0].txt.includes('Accuracy chart')&&!boxes[0].cls.includes('secondary'),'accuracy chart first and primary: '+JSON.stringify(boxes));
 assert(boxes[1].txt.includes('WPM chart')&&boxes[1].cls.includes('secondary'),'WPM chart second and visually secondary: '+JSON.stringify(boxes));
 assert(txt.includes('Typing speed · average 31 WPM · best 41 WPM · secondary to accuracy'),'WPM summary line: '+txt.slice(0,1200));
 const kidTxts=repC.run(`[...$('opts').children[0].children].map(el=>txtOf(el))`);
 const heatAt=kidTxts.findIndex(s=>s.includes('Key accuracy')||/R\s*C\s*V/.test(s)),accChartAt=kidTxts.findIndex(s=>s.includes('Accuracy chart')&&s.includes('Accuracy chart by date')),wpmChartAt=kidTxts.findIndex(s=>s.includes('WPM chart')&&s.includes('WPM chart by date'));
 assert(heatAt>=0&&heatAt<accChartAt&&accChartAt<wpmChartAt,'heatmap, accuracy chart, then WPM chart order: '+[heatAt,accChartAt,wpmChartAt]);
 const resultRow=repC.run(`(() => { const walk=el=>{ if(String(el.className).includes('resultBar'))return el; for(const c of el.children){const r=walk(c);if(r)return r} }; return txtOf(walk($('opts').children[0])) })()`);
 assert(resultRow.includes('% correct')&&!resultRow.includes('WPM'),'completed result row leads with accuracy: '+resultRow);
 assert(txt.includes('WPM · 30 · secondary stat'),'WPM is a separate secondary line: '+txt.slice(-700));
 assert(!txt.includes('null WPM'),'WPM chart leaves out results without a speed: '+txt.slice(-500));
 assert(txt.includes('Short starter')&&txt.includes('Short drill'),'completed list still names a short drill without a speed');
 assert(txt.includes('Practice time · 3m 5s'),'practice time');
 assert(txt.includes('Completed results')&&txt.includes('Short drill')&&txt.includes('Scrolling run')&&txt.includes('Paragraph attempt'));
 assert(txt.includes('Partial attempts')&&txt.includes('not finished')&&txt.includes('Beacon Bay'));
 assert(txt.includes('Suggested next drill'));
 // Filter to short drills only.
 const filter=repC.run(`(() => { const box=$('opts').children[0]; const walk=el=>{ if(el.textContent==='Short drills'&&el.type==='button')return el; for(const c of el.children){const r=walk(c);if(r)return r} }; return walk(box) })()`);
 assert(filter,'filter button');
 filter.onclick();
 txt=repC.run(`txtOf($('opts').children[0])`);
 assert(txt.includes('Home row rhythm')&&!txt.includes('Gearworks')&&!txt.includes('Beacon Bay'),'filtered report: '+txt.slice(0,500));
 assert(txt.includes('No partial attempts for this filter.'));
 // A WPM chart with only no-speed results does not claim there are no completed results.
 const onlyNull=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[{title:'Old drill',accuracy:100,speed:null,win:true,date:1700432000000,kind:'drill'}],next:0,best:{},seconds:1,pace:{},tips:{}})});
 onlyNull.run('tutor.report()');
 const ntxt=txtOf(onlyNull.nodes.opts.children[0]);
 assert(ntxt.includes('Completed results')&&ntxt.includes('Old drill'),'list still shows the no-speed result');
 assert(!ntxt.includes('No completed results for this filter yet.'),'WPM chart empty note does not deny the listed result: '+ntxt.slice(0,500));
 assert(ntxt.includes('No speeds to chart for this filter yet.'),ntxt.slice(0,500));
 // Pace suggestions: three clean wins at 95% or better, two losses offer a slower pace.
 const pace=m2boot();
 assert.equal(pace.run(`tutor.paceResult(true,3,3,90,12)`),null);
 assert.equal(pace.run(`tutor.paceResult(true,3,3,96,12)`),null);
 assert.equal(pace.run(`tutor.paceResult(true,3,3,95,12)`),null);
 const faster=pace.run(`tutor.paceResult(true,3,3,97,12)`);
 assert.equal(faster.speed,18);assert.equal(faster.faster,true);
 assert.equal(pace.run(`tutor.paceResult(false,3,3,80,24)`),null);
 const slower=pace.run(`tutor.paceResult(false,3,3,80,24)`);
 assert.equal(slower.speed,18);assert.equal(slower.faster,false);
 assert.equal(pace.run(`tutor.paceResult(true,3,3,97,48)`),null); // no pace above 48
 // Six-stage curriculum, old saves, stage certificates and the parent dashboard.
 {
  const C=m2boot();
  const out=C.run(`tutor.outline()`);
  assert.deepEqual(out.map(s=>s.name),['Beginner','Apprentice','Explorer','Adventurer','Architect','Master']);
  assert(out.every(s=>s.lessons.length>=3),'each stage has several lessons: '+out.map(s=>s.lessons.length));
  const flat=out.flatMap(s=>s.lessons.map(l=>({...l,stage:s.name})));
  assert.equal(flat.length,21);assert.equal(C.run(`tutor.count`),21);
  assert.deepEqual([...flat].sort((a,b)=>a.index-b.index).map(l=>l.index),[...Array(21)].map((_,i)=>i));
  assert.deepEqual(flat.filter(l=>l.index<12).sort((a,b)=>a.index-b.index).map(l=>l.name),['Home row rhythm','Reach inward','Top row left','Top row right','Bottom row left','Bottom row right','Trail words','Sentence stops','Capital letters','Number row','Supply run','The last lantern']);
  assert.deepEqual(out.map(s=>s.lessons.filter(l=>l.index<12).length),[2,4,2,3,1,0]);
  // Old save with the original 12 stars keeps its stars and moves to the new Beginner lesson.
  const old=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:12,best:Object.fromEntries([...Array(12)].map((_,i)=>[i,95])),seconds:30,pace:{},tips:{}})});
  assert.equal(old.run(`tutor.recommend().label`),'Home row review');
  assert(old.run(`tutor.recommend().note`).includes('Beginner'));
  old.run('tutor.report()');assert(old.run(`$('copy').textContent`).includes('12/21 stars'));
  assert(!old.run(`$('copy').textContent`).includes('Read only'));
  old.run(`$('panel').close()`);
  // Fresh player: the stage order walks Beginner, Apprentice, Explorer, Adventurer, Architect, Master.
  assert.equal(C.run(`tutor.recommend().label`),'Home row rhythm');
  C.run(`tutor.start(0);for(const k of text()){tick(last+300);press(k)}$('panel').close()`);
  assert.equal(C.run(`tutor.recommend().label`),'Reach inward');
  C.run(`tutor.start(1);for(const k of text()){tick(last+300);press(k)}$('panel').close()`);
  assert.equal(C.run(`tutor.recommend().label`),'Home row review');
  C.run(`tutor.start(12);for(const k of text()){tick(last+300);press(k)}$('panel').close()`);
  assert.equal(C.run(`tutor.recommend().label`),'Top row left');
  // Practice menu groups lessons under stage headings.
  C.run('tutor.menu()');
  const menuText=txtOf(C.nodes.opts);
  for(const s of out)assert(menuText.includes(s.name+' · '+s.note),'stage heading '+s.name);
  assert(menuText.includes('Parent dashboard'));
  C.run(`$('panel').close()`);
  // Parent dashboard: compare two players, open a read-only report, print a stage certificate.
  let printed=0;
  const dirAB=JSON.stringify({active:'px1',list:[{id:'original',name:'Alpha'},{id:'px1',name:'Beta'}]});
  const D=m2boot({
   'lostkeys.players.1':dirAB,
   'lostkeys1':JSON.stringify({0:96,1:91}),
   'tutor.1':JSON.stringify({keys:{j:{hits:9,total:10,recent:[1,1,1],delay:6,samples:3}},pairs:{},history:[{title:'Home row rhythm',accuracy:96,speed:20,win:true,date:1700000000000,kind:'drill'}],next:1,best:{0:96},seconds:90}),
   'lostkeys.px1.lostkeys1':JSON.stringify({0:88,1:92,2:90}),
   'lostkeys.px1.tutor.1':JSON.stringify({keys:{m:{hits:2,total:10,recent:[0,0,1,0],delay:9,samples:3}},pairs:{},history:[{title:'Home row rhythm',accuracy:80,speed:14,win:true,date:1700086400000,kind:'drill'}],next:0,best:{0:95,1:95,2:95,12:94},seconds:200})
  },{window:{print:()=>{printed++}}});
  // The Parent dashboard asks for a new parent PIN the first time.
  D.run('tutor.dashboard()');
  assert.equal(D.nodes.heading.textContent,'Create a parent PIN');
  const pinForm=D.nodes.opts.children[0];
  pinForm.children[0].value='12';pinForm.children[1].value='12';pinForm.onsubmit({preventDefault(){}});
  assert.equal(D.nodes.copy.textContent,'Use 4 to 8 digits.');
  pinForm.children[0].value='2468';pinForm.children[1].value='1357';pinForm.onsubmit({preventDefault(){}});
  assert.equal(D.nodes.copy.textContent,'The PINs do not match. Try again.');
  pinForm.children[0].value='2468';pinForm.children[1].value='2468';pinForm.onsubmit({preventDefault(){}});
  assert.equal(D.nodes.heading.textContent,'Parent dashboard');
  const pinSaved=JSON.parse(D.data.get('lostkeys.parent.pin.1'));
  assert.equal(pinSaved.v,1);assert.equal(pinSaved.salt.length,32);assert.equal(pinSaved.hash.length,64);
  assert(!D.data.get('lostkeys.parent.pin.1').includes('2468'),'PIN is not stored in plain text');
  const dash=txtOf(D.nodes.opts.children[0]);
  assert(dash.includes('Alpha · 1/21 stars · 2/6 routes · 1m 30s active · 90% accuracy'),dash);
  assert(dash.includes('Beta · 4/21 stars · 3/6 routes · 3m 20s active · 20% accuracy'),dash);
  assert(dash.includes('Alpha · 1/21 stars · 2/6 routes · 1m 30s active · 90% accuracy · WPM average 20 · best 20'),dash);
  assert(dash.includes('Beta · 4/21 stars · 3/6 routes · 3m 20s active · 20% accuracy · WPM average 14 · best 14'),dash);
  assert(dash.includes('Next · Beginner · school lesson 2 · Reach inward'),dash);
  assert(dash.includes('Next · Apprentice · school lesson 4 · Top row right'),dash);
  const isBtn=el=>typeof el.onclick==='function';
  const openAlpha=[...D.nodes.opts.children].find(el=>isBtn(el)&&String(el.textContent).startsWith('Alpha'));
  assert(openAlpha,'Alpha report button');openAlpha.onclick();
  assert.equal(D.nodes.heading.textContent,'Alpha · Progress');
  assert(D.nodes.copy.textContent.includes('1/21 stars')&&D.nodes.copy.textContent.includes('Read only'),D.nodes.copy.textContent);
  const alphaText=txtOf(D.nodes.opts.children[0]);
  assert(alphaText.includes('Beginner 1/3')&&alphaText.includes('Apprentice 0/4'),alphaText.slice(0,300));
  assert(alphaText.includes('Recommended · Beginner · school lesson 2 · Reach inward'),alphaText.slice(0,200));
 assert(alphaText.includes('Typing speed · average 20 WPM · best 20 WPM · secondary to accuracy'),alphaText.slice(0,700));
  assert(![...D.nodes.opts.children].some(el=>isBtn(el)&&el.textContent==='Personal practice'),'read-only report has no practice button');
  D.run(`$('panel').close()`);
  D.run('tutor.report()');
  assert.equal(D.nodes.heading.textContent,'Beta · Progress');
  assert([...D.nodes.opts.children].some(el=>isBtn(el)&&el.textContent==='Personal practice'),'active player report keeps practice');
  const certBtn=[...D.nodes.opts.children].find(el=>isBtn(el)&&el.textContent==='Print Beginner certificate');
  assert(certBtn,'Beginner certificate');certBtn.onclick();
  assert.equal(D.nodes.graduate.textContent,'Beta');assert.equal(D.nodes.certTitle.textContent,'Beginner Stage Certificate');
  assert(D.nodes.certBody.textContent.includes('Completed all 3 Beginner lessons')&&printed===1);
  assert.equal(D.nodes.heading.textContent,'Beta · Progress','report reopens after printing');
  D.run(`$('panel').close()`);
  // Desktop print preview: the app shows an in-app preview and prints through the desktop bridge.
  const calls=[],saved=[];let resultCb=null,pdfCb=null,browserPrints=0;
  const W=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:6,best:{0:95,1:95,12:95,6:95,7:95,13:95,14:95},seconds:60,pace:{},tips:{}})},{window:{print:()=>{browserPrints++}},chezburberDesktop:{printCertificate:()=>calls.push('print'),onPrintResult:cb=>{resultCb=cb},saveCertificatePdf:n=>saved.push(n),onPdfResult:cb=>{pdfCb=cb}}});
  W.run('tutor.report()');
  const wBtn=[...W.nodes.opts.children].find(el=>isBtn(el)&&el.textContent==='Print Explorer certificate');
  assert(wBtn,'Explorer certificate');wBtn.onclick();
  assert(W.run(`document.body.classList.contains('preview')`));
  assert.equal(browserPrints,0);assert.equal(calls.length,0);
  assert.equal(W.nodes.certTitle.textContent,'Explorer Stage Certificate');assert.equal(W.nodes.graduate.textContent,'Player 1');
  assert(W.nodes.certBody.textContent.includes('Completed all 4 Explorer lessons'));
  W.run(`$('awardPrint').onclick()`);
  assert.deepEqual(calls,['print']);assert(W.run(`document.body.classList.contains('award')`));
  // Buttons lock while a native dialog is open, so a second click cannot stack dialogs.
  assert.equal(W.nodes.awardPrint.disabled,true);assert.equal(W.nodes.awardPdf.disabled,true);assert.equal(W.nodes.awardClose.disabled,true);
  W.run(`$('awardPrint').onclick()`);W.run(`$('awardPdf').onclick()`);
  assert.deepEqual(calls,['print']);assert.equal(saved.length,0);
  resultCb('no printers available');
  assert(!W.run(`document.body.classList.contains('award')`));
  assert.equal(W.nodes.awardPrint.disabled,false);assert.equal(W.nodes.awardPdf.disabled,false);assert.equal(W.nodes.awardClose.disabled,false);
  assert(W.nodes.awardMsg.textContent.includes('Could not print: no printers available'),W.nodes.awardMsg.textContent);
  // Save as PDF uses the same preview state and reports saved, canceled and failed results.
  assert.equal(typeof pdfCb,'function','PDF result listener registered');
  W.run(`$('awardPdf').onclick()`);
  assert.deepEqual(saved,['Chezburber-Explorer-Stage-Certificate-Player-1.pdf']);
  assert(W.run(`document.body.classList.contains('award')`));
  assert.equal(W.nodes.awardPdf.disabled,true);
  W.run(`$('awardPdf').onclick()`);assert.equal(saved.length,1,'busy PDF button ignores a repeat click');
  pdfCb({ok:true,path:'/home/ada/Documents/Chezburber-Explorer-Stage-Certificate-Player-1.pdf'});
  assert(!W.run(`document.body.classList.contains('award')`));
  assert.equal(W.nodes.awardPdf.disabled,false);
  assert.equal(W.nodes.awardMsg.textContent,'Saved PDF to /home/ada/Documents/Chezburber-Explorer-Stage-Certificate-Player-1.pdf');
  W.run(`$('awardPdf').onclick()`);pdfCb(undefined);
  assert.equal(W.nodes.awardMsg.textContent,'Could not save: no result from the desktop app');
  W.run(`$('awardPdf').onclick()`);pdfCb({canceled:true});
  assert.equal(W.nodes.awardMsg.textContent,'Save canceled.');
  W.run(`$('awardPdf').onclick()`);pdfCb({ok:false,reason:'disk full'});
  assert.equal(W.nodes.awardMsg.textContent,'Could not save: disk full');
  assert(!W.run(`document.body.classList.contains('award')`));
  W.run(`$('awardClose').onclick()`);
  assert(!W.run(`document.body.classList.contains('preview')`));
  assert.equal(W.nodes.heading.textContent,'Player 1 · Progress');
  W.run(`$('panel').close()`);
 }
}
console.log('Pass: pair tracking, TH phrase and hand hints, dismissible cues, focus retirement, two-profile isolation, recommendations, report charts, filters, partial attempts, pace suggestions, six-stage curriculum, stage certificates and parent dashboard')
// Voices: manifest, optional local speech, ducking, stale cancellation, mute, no-voice fallback and profile isolation.
{
 const makeSynth=voices=>{const spoken=[],cancelled=[];const synth={speaking:false,getVoices:()=>voices,speak(u){spoken.push(u);synth.speaking=true},cancel(){cancelled.push(1);synth.speaking=false}};return {synth,spoken,cancelled}};
 class Utter{constructor(t){this.text=t}}
 const localVoice={lang:'en-US',localService:true,name:'Local'};
 let m=makeSynth([localVoice]);
 const V=m2boot({}, {speechSynthesis:m.synth,SpeechSynthesisUtterance:Utter});
 assert(V.run(`voiceManifest.film.chapters.length`)===9);
 assert(V.run(`voiceManifest.film.chapters.every(x=>x.length>20)&&Object.keys(voiceManifest.introductions).length===9&&Object.keys(voiceManifest.rescues).length===9`));
 assert(V.run(`setupSteps.every((s,i)=>voiceManifest.film.chapters[i].includes(s[0]))`));
 V.run(`globalThis.duckCalls=[];music.duck=on=>duckCalls.push(on)`);
 assert(V.run(`voices.available()`)===true);
 assert(V.run(`voices.scene(0,'Hello from Chezburber')`)===true);
 assert.equal(m.spoken.length,1);assert(m.spoken[0].text.includes('Hello'));assert.equal(m.spoken[0].volume,0.7);
 const pitch0=m.spoken[0].pitch;
 assert(V.run(`voices.scene(1,'Hello from Kernel')`)===true);
 assert.equal(m.spoken.length,2);assert.notEqual(m.spoken[1].pitch,pitch0,'characters have distinct voices');
 assert(m.cancelled.length>=1,'stale line cancelled');
 // A stale onend must not clear the current line or restore the music early.
 m.spoken[0].onend();assert(V.run(`voices.speaking()`)===true);
 assert.deepEqual(V.run(`duckCalls.slice()`),[true,true]);
 m.spoken[1].onend();assert(V.run(`voices.speaking()`)===false);
 assert.deepEqual(V.run(`duckCalls.slice()`),[true,true,false]);
 // Same-tag narration does not restart.
 assert(V.run(`voices.narration(voiceManifest.film.chapters[0],{tag:'film-0'})`)===true);
 assert(V.run(`voices.narration(voiceManifest.film.chapters[0],{tag:'film-0'})`)===false);
 // Cancel restores ducking; later stale callbacks do nothing.
 const ending=m.spoken.at(-1);
 V.run(`voices.cancel()`);assert(V.run(`voices.speaking()`)===false);assert.equal(V.run(`duckCalls.at(-1)`),false);
 ending.onend();assert.equal(V.run(`duckCalls.at(-1)`),false);
 // Mute and zero volume keep silent and persist per player.
 V.run(`voices.toggleMute()`);assert.equal(V.run(`voices.muted()`),true);
 assert(V.run(`voices.scene(2,'Muted line')`)===false);
 assert.equal(V.run(`JSON.parse(localStorage.getItem('voice.1')).mute`),true);
 V.run(`voices.toggleMute()`);V.run(`voices.setVolume(0)`);
 assert(V.run(`voices.scene(2,'Zero volume')`)===false);V.run(`voices.setVolume(70)`);
 // Encouragement rotates without interrupting every keystroke.
 assert(V.run(`voices.encourage(0,true)`)===true);
 assert(m.spoken.at(-1).text===V.run(`voiceManifest.encouragement.good[0]`));
 assert(V.run(`voices.encourage(0,false)`)===true);
 assert(V.run(`voiceManifest.encouragement.try.includes(${JSON.stringify(m.spoken.at(-1).text)})`));
 // Film narration follows watch, chapter select and replay.
 V.run(`globalThis.filmCalls=[];voices.narration=(text,opts)=>{filmCalls.push([text,opts&&opts.tag]);return true};coachPlayer.play=()=>Promise.resolve();coachPlayer.pause=()=>{};$('watch').onclick()`);
 assert.deepEqual(V.run(`filmCalls[0]`),[V.run(`voiceManifest.film.chapters[0]`),'film-0']);
 V.run(`$('scene').value='4';$('scene').onchange()`);
 assert.deepEqual(V.run(`filmCalls[1]`),[V.run(`voiceManifest.film.chapters[4]`),'film-4']);
 V.run(`$('replay').onclick()`);
 assert.deepEqual(V.run(`filmCalls[2]`),[V.run(`voiceManifest.film.chapters[0]`),'film-0']);
 V.run(`$('narrate').onclick()`);assert.equal(V.run(`$('narrate').textContent`),'Narration off');
 V.run(`$('narrate').onclick()`);assert.equal(V.run(`$('narrate').textContent`),'Narration on');
 V.run(`$('opts').children[1].onclick()`);
 // Skipping dialogue cancels the current scene voice.
 V.run(`voices.narration=()=>false;chapter(0)`);const before=m.cancelled.length;V.run(`advanceScene(true)`);
 assert(m.cancelled.length>before,'skip cancels narration');
 // No installed local voice stays silent.
 const none=makeSynth([]);
 const N=m2boot({}, {speechSynthesis:none.synth,SpeechSynthesisUtterance:Utter});
 assert(N.run(`voices.available()`)===false);assert(N.run(`voices.narration('no voice')`)===false);assert.equal(none.spoken.length,0);
 // No speech API at all stays silent and never throws.
 const plain=m2boot();assert(plain.run(`voices.available()`)===false);assert(plain.run(`voices.narration('silent')`)===false);assert(plain.run(`voices.scene(0,'silent')`)===false);
 // Per-player voice settings are isolated.
 const dir=JSON.stringify({active:'px1',list:[{id:'original',name:'Alpha'},{id:'px1',name:'Beta'}]});
 const P=m2boot({'lostkeys.players.1':dir,'voice.1':JSON.stringify({volume:80,mute:false}),'lostkeys.px1.voice.1':JSON.stringify({volume:20,mute:true})},{speechSynthesis:makeSynth([localVoice]).synth,SpeechSynthesisUtterance:Utter});
 assert.equal(P.run(`voices.volume()`),20);assert.equal(P.run(`voices.muted()`),true);
 assert.equal(P.run(`voices.speak('muted for beta')`),false);
}
console.log('Pass: voice manifest, nine film chapters, local speech fallback, ducking, stale cancel, mute, profile isolation and skip handling')
// Rewards: daily challenge, treasures, wardrobe, seasonal scenery and profile isolation.
{
 const fixedDate='2026-12-21';
 function fakeDate(iso){const base=new Date(iso+'T10:00:00');return class extends Date{constructor(...a){super(...(a.length?a:[base.getTime()]))}static now(){return base.getTime()}}}
 const R=m2boot({}, {Date:fakeDate(fixedDate)});
 assert.equal(R.run(`rewards.accessory()`),'none');
 assert.equal(R.run(`rewards.season()`),'default');
 assert.equal(R.run(`rewards.reduced()`),false);
 // Daily challenge for the local date, difficulty scaled to progress.
 assert.equal(R.run(`rewards.daily().date`),'2026-12-21');
 assert.equal(R.run(`rewards.daily().target`),30);
 assert.equal(R.run(`rewards.progress(false)`),false);
 for(let i=0;i<29;i++)assert.equal(R.run(`rewards.progress(true)`),false);
 assert.equal(R.run(`rewards.progress(true)`),true);
 assert.equal(R.run(`rewards.daily().claimed`),true);
 assert.equal(R.nodes.toast.textContent,'Daily challenge complete! Daily typing reward earned.');
 assert.equal(R.nodes.toast.hidden,false,'the daily reward message is shown');
 assert.equal(R.run(`rewards.progress(true)`),false,'repeat claims are harmless');
 assert.deepEqual(R.run(`rewards.claimed()`),['daily-2026-12-21']);
 const toastTimers=[],TM=m2boot({}, {Date:fakeDate(fixedDate),setTimeout:fn=>toastTimers.push(fn),clearTimeout:id=>{toastTimers[id-1]=null}});
 TM.run(`rewards.toast('First');rewards.toast('Second')`);
 assert.equal(TM.nodes.toast.textContent,'Second');
 assert.equal(toastTimers.filter(Boolean).length,1,'a new message cancels the old hide timer');
 toastTimers.filter(Boolean)[0]();assert.equal(TM.nodes.toast.hidden,true,'the reward message hides after its timer');
 // Every seasonal title builds its own reward message.
 for(const [season,title] of [['winter','Winter warm-up'],['spring','Spring sprint'],['summer','Summer streak'],['autumn','Autumn amble']]){
  const SM=m2boot({}, {Date:fakeDate(fixedDate)});
  SM.run(`rewards.setSeason(${JSON.stringify(season)});for(let i=0;i<30;i++)rewards.progress(true)`);
  assert.equal(SM.nodes.toast.textContent,'Daily challenge complete! '+title+' reward earned.');
  assert.equal(SM.nodes.toast.hidden,false);
 }
 // A wrong key does not put Try again under an open reward message.
 const DM=m2boot({}, {Date:fakeDate(fixedDate)});
 DM.run(`tutor.today();for(let i=0;i<30;i++)rewards.progress(true)`);
 assert.equal(DM.nodes.toast.hidden,false);
 const dWrong=DM.run(`key()==='x'?'q':'x'`);
 DM.run(`tick(last+300);press(${JSON.stringify(dWrong)})`);
 assert.equal(DM.nodes.banner.textContent,'','no Try again banner while the reward message is open');
 DM.run(`$('toast').hidden=true`);
 DM.run(`tick(last+300);press(${JSON.stringify(dWrong)})`);
 assert.equal(DM.nodes.banner.textContent,'Try again','Try again returns after the reward message hides');
 // Reload keeps the claim and retries stay safe.
 const R2=m2boot(Object.fromEntries(R.data), {Date:fakeDate(fixedDate)});
 assert.equal(R2.run(`rewards.daily().claimed`),true);assert.equal(R2.run(`rewards.progress(true)`),false);
 // Next date starts a fresh challenge without penalty for the missed days.
 const R3=m2boot(Object.fromEntries(R.data), {Date:fakeDate('2026-12-24')});
 assert.equal(R3.run(`rewards.daily().date`),'2026-12-24');assert.equal(R3.run(`rewards.daily().keys`),0);assert.equal(R3.run(`rewards.daily().claimed`),false);
 assert.deepEqual(R3.run(`rewards.claimed()`),['daily-2026-12-21']);
 // Higher progress gets a harder daily target.
 const hardSeed={...Object.fromEntries(R.data),'lostkeys.rewards.1':JSON.stringify({wardrobe:'none',season:'default',reduced:false,treasures:{},daily:null,claimed:[]}),'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:12,best:Object.fromEntries([...Array(12)].map((_,i)=>[i,95])),seconds:1,pace:{},tips:{}}),'lostkeys1':JSON.stringify({0:100,1:100,2:100,3:100})};
 const RH=m2boot(hardSeed, {Date:fakeDate(fixedDate)});
 assert.equal(RH.run(`rewards.daily().target`),120);
 // Seasonal update keeps blocks and items, and reduced motion is opt-in.
 R.run(`const fake=$('sky').getContext('2d');kingdom.open();kingdom.focus(0);kingdom.visit();kingdom.mutate(40);kingdom.close()`);
 R.run(`rewards.setSeason('winter');rewards.setAccessory('scarf')`);
 R.run(`kingdom.draw($('sky').getContext('2d'),720,640);kingdom.draw($('sky').getContext('2d'),720,640)`);
 assert.equal(R.run(`kingdom.layout(0).length`),1);
 assert.equal(R.run(`rewards.season()`),'winter');assert.equal(R.run(`rewards.accessory()`),'scarf');
 R.run(`rewards.setReduced(true)`);assert.equal(R.run(`rewards.reduced()`),true);
 assert.equal(R.run(`JSON.parse(localStorage.getItem('lostkeys.rewards.1')).season`),'winter');
 assert.equal(R.run(`JSON.parse(localStorage.getItem('lostkeys.rewards.1')).reduced`),true);
 R.run(`rewards.setSeason('spring');rewards.setSeason('summer');rewards.setSeason('autumn');rewards.setSeason('default')`);
 assert.equal(R.run(`kingdom.layout(0).length`),1,'blocks survive theme changes');
 // Treasures: clues and earned state, repeat claims harmless.
 assert.equal(R.run(`rewards.earn('first-key')`),true);assert.equal(R.run(`rewards.earn('first-key')`),false);
 assert.equal(R.run(`rewards.earn('not-a-treasure')`),false);
 assert.equal(R.run(`rewards.earned('first-key')`),true);assert.equal(R.run(`rewards.earned('punctuation')`),false);
 R.run(`rewards.open()`);
 const rewardText=(()=>{const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');return txtOf(R.nodes.opts.children[R.nodes.opts.children.length-1]>''?R.nodes.opts.children[0]:R.nodes.opts.children[0])})();
 assert(rewardText.includes('Daily challenge'),rewardText.slice(0,200));
 assert(rewardText.includes('Brass Key Badge')&&rewardText.includes('Earned'),'earned treasure');
 assert(rewardText.includes('Comma Charm')&&rewardText.includes('Hidden')&&rewardText.includes('Sentence stops'),'clue for hidden treasure');
 assert(rewardText.includes('Hidden treasures · 1/9 found'),'treasure count '+rewardText.slice(0,200));
 assert(rewardText.includes('Wardrobe is in Crew'));
 // Wardrobe previews and persistent selection across reload, with all nine runners.
 R.run(`crew()`);
 assert.equal(R.run(`[...$('opts').children].filter(b=>b.className==='tile').length`),9);
 const wearButtons=R.run(`(() => { const walk=el=>{ if(el.className==='wear')return el; for(const c of el.children||[]){const r=walk(c);if(r)return r} }; return walk($('opts')).children.filter(b=>b.type==='button').map(b=>[b.textContent,b.getAttribute('aria-pressed')]) })()`);
 assert.deepEqual(wearButtons,[['None','false'],['Scarf','true'],['Hat','false'],['Backpack','false']]);
 R.run(`(() => { const walk=el=>{ if(el.className==='wear')return el; for(const c of el.children||[]){const r=walk(c);if(r)return r} }; walk($('opts')).children.find(b=>b.textContent==='Hat').onclick(); animateGallery(32) })()`);
 assert.equal(R.run(`rewards.accessory()`),'hat');
 assert.equal(R.run(`JSON.parse(localStorage.getItem('lostkeys.rewards.1')).wardrobe`),'hat');
 R.run(`$('panel').close()`);
 const R4=m2boot(Object.fromEntries(R.data), {Date:fakeDate(fixedDate)});
 assert.equal(R4.run(`rewards.accessory()`),'hat');
 assert.equal(R4.run(`rewards.season()`),'default');assert.equal(R4.run(`rewards.reduced()`),true);
 R.run(`rewards.setAccessory('backpack');rewards.setAccessory('not-real')`);assert.equal(R.run(`rewards.accessory()`),'backpack');
 // Typing accomplishments claim treasures through real flows.
 const T=m2boot({}, {Date:fakeDate(fixedDate)});
 T.run(`tutor.start(7)`);
 T.run(`for(const k of text()){tick(last+300);press(k)}`);
 assert.equal(T.run(`rewards.earned('punctuation')`),true,'punctuation lesson treasure');
 T.run(`$('panel').close();build(0,180);for(const k of text()){tick(last+300);press(k)}`);
 assert.equal(T.run(`rewards.earned('cabin-builder')`),true,'cabin treasure');
 T.run(`$('panel').close();choose(0);chapter(0);advanceScene(true);tick(last+3100);for(const k of text()){press(k);world();board()}advanceScene(true)`);
 assert.equal(T.run(`rewards.earned('first-key')`),true,'first key treasure');
 assert.equal(T.run(`rewards.earned('flawless')`),true,'flawless run treasure');
 // Star collector from the final lesson star.
 const S=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:11,best:Object.fromEntries([...Array(11)].map((_,i)=>[i,95])),seconds:1,pace:{},tips:{}})},{Date:fakeDate(fixedDate)});
 S.run(`tutor.start(11);for(const k of text()){tick(last+300);press(k)}`);
 assert.equal(S.run(`rewards.earned('star-collector')`),true,'all stars treasure');
 // Profile isolation for rewards.
 const dir=JSON.stringify({active:'px1',list:[{id:'original',name:'Alpha'},{id:'px1',name:'Beta'}]});
 const P=m2boot({'lostkeys.players.1':dir,'voice.1':JSON.stringify({volume:80,mute:false}),'lostkeys.px1.voice.1':JSON.stringify({volume:20,mute:true}),'lostkeys.rewards.1':JSON.stringify({wardrobe:'scarf',season:'spring',reduced:false,treasures:{'first-key':true},daily:null,claimed:[]}),'lostkeys.px1.lostkeys.rewards.1':JSON.stringify({wardrobe:'backpack',season:'winter',reduced:true,treasures:{},daily:null,claimed:[]})},{Date:fakeDate(fixedDate)});
 assert.equal(P.run(`rewards.accessory()`),'backpack');assert.equal(P.run(`rewards.season()`),'winter');assert.equal(P.run(`rewards.earned('first-key')`),false);
 assert.equal(P.run(`rewards.progress(true)`),false);for(let i=0;i<29;i++)P.run(`rewards.progress(true)`);assert.equal(P.run(`rewards.daily().claimed`),true);
 assert.deepEqual(R.run(`rewards.claimed()`),['daily-2026-12-21'],'original daily claim unaffected by beta');
 assert.deepEqual(P.run(`rewards.claimed()`),['daily-2026-12-21']);
 assert.equal(P.run(`rewards.earned('first-key')`),false,'beta keeps its own treasures');
}
console.log('Pass: daily challenge, retries, date change, difficulty, treasures and clues, wardrobe previews and persistence, seasonal scenery, reduced motion and per-profile isolation')
// Building interiors: cabin, bay and castle, workbench tasks, treasure, exits and paused-run preservation.
{
 const completed={'lostkeys.workshop.1':JSON.stringify({'0':{finished:true},'1':{finished:true},'2':{finished:true}})};
 const K=m2boot(completed);
 const fake=K.run(`(() => { const f=$('sky').getContext('2d'); return f })()`);
 K.run(`kingdom.open();const fake=$('sky').getContext('2d');`);
 // Locked buildings stay inaccessible.
 const L=m2boot();
 L.run(`kingdom.open();kingdom.focus(1);kingdom.enter()`);
 assert.equal(L.run(`kingdom.view()`),'map');assert.equal(L.run(`$('enterSite').hidden`),true);
 // Pine Hollow Cabin detail offers Enter cabin alongside replay and map.
 K.run(`kingdom.focus(7);kingdom.visit()`);
 assert.equal(K.run(`kingdom.view()`),'detail');
 assert.equal(K.run(`$('enterSite').hidden`),false);'Enter cabin'
 assert.equal(K.run(`$('enterSite').textContent`),'Enter cabin');
 assert.equal(K.run(`$('visit').textContent`),'Replay lesson');
 K.run(`kingdom.enter();kingdom.draw($('sky').getContext('2d'),720,640)`);
 assert.equal(K.run(`kingdom.view()`),'inside');
 assert.equal(K.run(`kingdom.insideHits().length`),4);
 assert(K.run(`kingdom.insideHits().map(h=>h.id).join(',')`)==='fire,bench,treasure,exit');
 // Discover the hidden treasure by tap, with no duplicate payout.
 const treasure=K.run(`(() => { const h=kingdom.insideHits().find(h=>h.id==='treasure'); return {x:h.x+h.w/2,y:h.y+h.h/2} })()`);
 K.run(`kingdom.pointer({clientX:${treasure.x},clientY:${treasure.y}});kingdom.draw($('sky').getContext('2d'),720,640)`);
 assert.equal(K.run(`rewards.earned('cabin-treasure')`),true);
 K.run(`kingdom.pointer({clientX:${treasure.x},clientY:${treasure.y}})`);
 assert(K.run(`$('instructions').textContent.includes('already found')`));
 assert.equal(K.run(`rewards.earned('cabin-treasure')`),true);
 // Workbench: keyboard select + Enter starts a typing task; navigation keys are ignored while typing.
 K.run(`kingdom.enter();kingdom.keys({key:'ArrowRight',preventDefault(){},repeat:false,target:$('atlas')});kingdom.keys({key:'Enter',preventDefault(){},repeat:false,target:$('atlas')})`);
 assert.equal(K.run(`kingdom.task().text`),'fix the hinge');
 assert(K.run(`$('instructions').textContent.includes('fix the hinge')`));
 K.run(`kingdom.keys({key:'ArrowRight',preventDefault(){},repeat:false,target:$('atlas')})`);
 assert.equal(K.run(`kingdom.task().pos`),0,'arrows stay out of the typing task');
 K.run(`kingdom.keys({key:'z',preventDefault(){},repeat:false,target:$('atlas')})`);
 assert.equal(K.run(`kingdom.task().pos`),0,'wrong key does not advance');
 K.run(`(() => { for(const ch of 'fix the hinge')kingdom.keys({key:ch,preventDefault(){},repeat:false,target:$('atlas')}) })()`);
 assert.equal(K.run(`kingdom.task()`),null);
 assert.deepEqual(K.run(`rewards.claimed().filter(x=>x==='bench-7')`),['bench-7']);
 const claims=K.run(`rewards.claimed().length`);
 // Repeat the workbench freely: no second payout.
 K.run(`kingdom.keys({key:'Enter',preventDefault(){},repeat:false,target:$('atlas')})`);
 assert.equal(K.run(`kingdom.task().pos`),0);
 K.run(`kingdom.keys({key:'Escape',preventDefault(){},repeat:false,target:$('atlas')})`);assert.equal(K.run(`kingdom.task()`),null);
 K.run(`kingdom.actInside()`);
 assert.equal(K.run(`kingdom.task().pos`),0);
 K.run(`(() => { for(const ch of 'fix the hinge')kingdom.keys({key:ch,preventDefault(){},repeat:false,target:$('atlas')}) })()`);
 assert.equal(K.run(`rewards.claimed().length`),claims,'repeat workbench claim is harmless');
 // Exit returns to the same island detail view.
 K.run(`kingdom.enter();kingdom.keys({key:'ArrowLeft',preventDefault(){},repeat:false,target:$('atlas')});kingdom.keys({key:'Enter',preventDefault(){},repeat:false,target:$('atlas')})`);
 assert.equal(K.run(`kingdom.view()`),'detail');
 assert.equal(K.run(`$('placeName').textContent`),'Pine cabin');
 // Tap exit works too.
 K.run(`kingdom.enter();kingdom.draw($('sky').getContext('2d'),720,640)`);
 const exit2=K.run(`(() => { const h=kingdom.insideHits().find(h=>h.id==='exit'); return {x:h.x+2,y:h.y+2} })()`);
 K.run(`kingdom.pointer({clientX:${exit2.x},clientY:${exit2.y}})`);
 assert.equal(K.run(`kingdom.view()`),'detail');
 // Beacon Bay and Cloudkeep Castle follow the same pattern with their own tasks and treasures.
 for(const [site,name,label,task,treasureId] of [[8,'Beacon Bay','Enter bay','trim the wick','bay-treasure'],[9,'Cloudkeep Castle','Enter castle','ring the bell','cloudkeep-treasure']]){
  K.run(`$('returnMap').onclick();kingdom.focus(${site});kingdom.visit();kingdom.enter();kingdom.draw($('sky').getContext('2d'),720,640)`);
  assert.equal(K.run(`kingdom.view()`),'inside');
  assert.equal(K.run(`$('enterSite').hidden`),true,'enter button hidden inside');
  assert.equal(K.run(`$('enterSite').textContent`),label);
  K.run(`kingdom.keys({key:'ArrowRight',preventDefault(){},repeat:false,target:$('atlas')});kingdom.keys({key:'Enter',preventDefault(){},repeat:false,target:$('atlas')})`);
  assert.equal(K.run(`kingdom.task().text`),task);
  K.run(`(() => { for(const ch of ${JSON.stringify(task)})kingdom.keys({key:ch,preventDefault(){},repeat:false,target:$('atlas')}) })()`);
  assert.equal(K.run(`rewards.claimed().filter(x=>x==='bench-${site}').length`),1);
  const t=K.run(`(() => { const h=kingdom.insideHits().find(h=>h.id==='treasure'); return {x:h.x+h.w/2,y:h.y+h.h/2} })()`);
  K.run(`kingdom.pointer({clientX:${t.x},clientY:${t.y}})`);
  assert.equal(K.run(`rewards.earned('${treasureId}')`),true);
  K.run(`kingdom.keys({key:'ArrowRight',preventDefault(){},repeat:false,target:$('atlas')});kingdom.keys({key:'Enter',preventDefault(){},repeat:false,target:$('atlas')})`);
  assert.equal(K.run(`kingdom.view()`),'detail');
 }
 K.run(`kingdom.close()`);
 // A paused run keeps its clock, position and score while a building is open.
 K.run(`choose(0);reset(false,0);tick(last+3100);press('f');press('j')`);
 const beforeRun=K.run(`({elapsed,scroll,t,n,attempts,score:$('score').textContent})`);
 K.run(`kingdom.open();kingdom.focus(7);kingdom.visit();kingdom.enter();kingdom.draw($('sky').getContext('2d'),720,640);kingdom.exitInside();kingdom.close()`);
 const afterRun=K.run(`({elapsed,scroll,t,n,attempts,score:$('score').textContent})`);
 assert.equal(afterRun.elapsed,beforeRun.elapsed,'clock preserved');
 assert.equal(afterRun.score,beforeRun.score,'score display preserved');
 assert.equal(afterRun.scroll,beforeRun.scroll,'position preserved');
 assert.equal(afterRun.t,beforeRun.t,'timer preserved');
 assert.equal(afterRun.n,beforeRun.n,'typed progress preserved');
 K.run(`tick(last+500);assert.equal(elapsed,${beforeRun.elapsed}+0.5,'run clock restarts normally after closing')`);
}
console.log('Pass: enterable cabin, bay and castle interiors, locked access, treasure discovery, repeat-safe workbench tasks, touch and keyboard exits, and paused-run preservation')

// Deleting a player or saved data removes the right records and nothing else.
{
 const st=storageMock(),ss=storageMock(),nodes={},page={...document,getElementById:id=>nodes[id]??=element()};
 let loads=0;
 const $=id=>nodes[id]??=element();
 st.setItem('lostkeys.players.1',JSON.stringify({active:'pabc',list:[{id:'original',name:'Player 1'},{id:'pabc',name:'Kid'}]}));
 st.setItem('lostkeys1','{"0":90,"hero":1}');
 st.setItem('lostkeys.kingdom.1','{"1":[1,2]}');
 st.setItem('lostkeys.pabc.lostkeys1','{"1":80,"hero":2}');
 st.setItem('lostkeys.pabc.tutor.1','{"stars":{}}');
 st.setItem('unrelated','keep');
 const ctx=vm.createContext({document:page,performance:{now:()=>0},assert,localStorage:st,sessionStorage:ss,location:{reload:()=>loads++},ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:390,requestAnimationFrame:noop});
 vm.runInContext(game,ctx);
 const run=code=>vm.runInContext(code,ctx);
 // The Players menu and Options both reach the delete list.
 run(`players.menu()`);
 assert($('opts').children.some(b=>b.textContent.startsWith('Delete player or saved data')));
 // Deleting saved analytics asks for a parent PIN first.
 run(`players.deleteList()`);
 assert.equal($('heading').textContent,'Create a parent PIN');
 {
  const form=$('opts').children[0];form.children[0].value='2468';form.children[1].value='2468';form.onsubmit({preventDefault(){}})
 }
 assert.equal($('heading').textContent,'Delete a player or saved data');
 function unlockPin(value){run(`players.deleteList()`);assert.equal($('heading').textContent,'Parent PIN');const form=$('opts').children[0];form.children[0].value=value;form.onsubmit({preventDefault(){}})}
 assert($('opts').children.some(b=>b.textContent.startsWith('Delete Kid')));
 assert($('opts').children.some(b=>b.textContent.startsWith('Delete Player 1’s saved data')));
 assert($('opts').children.some(b=>b.textContent.startsWith('Erase all players and saved data')));
 // Cancel in the confirmation goes back to the list and keeps the data.
 run(`$('opts').children.find(b=>b.textContent.startsWith('Delete Kid')).onclick()`);
 assert.equal($('heading').textContent,'Delete Kid?');
 assert($('copy').textContent.includes('cannot be undone'));
 run(`$('opts').children[0].onclick()`);
 assert.equal($('heading').textContent,'Delete a player or saved data');
 assert(st.getItem('lostkeys.pabc.lostkeys1')&&st.getItem('lostkeys1'));
 // Deleting the current child player removes them, switches to Player 1 and reloads.
 run(`$('opts').children.find(b=>b.textContent.startsWith('Delete Kid')).onclick();$('opts').children.find(b=>b.textContent==='Delete Kid').onclick()`);
 assert.equal(loads,1);
 assert.equal(JSON.parse(st.getItem('lostkeys.players.1')).active,'original');
 assert.deepEqual(JSON.parse(st.getItem('lostkeys.players.1')).list.map(p=>p.id),['original']);
 assert.equal(st.getItem('lostkeys.pabc.lostkeys1'),null);
 assert.equal(st.getItem('lostkeys.pabc.tutor.1'),null);
 assert.equal(st.getItem('lostkeys1'),'{"0":90,"hero":1}');
 assert.equal(st.getItem('lostkeys.kingdom.1'),'{"1":[1,2]}');
 assert.equal(st.getItem('unrelated'),'keep');
 // Reset Player 1 erases only Player 1's fields.
 unlockPin('2468');
 assert.equal($('heading').textContent,'Delete a player or saved data');
 run(`$('opts').children.find(b=>b.textContent.startsWith('Delete Player 1’s saved data')).onclick()`);
 assert.equal($('heading').textContent,'Delete Player 1’s saved data?');
 run(`$('opts').children.find(b=>b.textContent==='Delete Player 1’s data').onclick()`);
 assert.equal(loads,2);
 assert.equal(st.getItem('lostkeys1'),null);
 assert.equal(st.getItem('lostkeys.kingdom.1'),null);
 assert.equal(st.getItem('unrelated'),'keep');
 assert.deepEqual(JSON.parse(st.getItem('lostkeys.players.1')).list.map(p=>p.id),['original']);
 // Erase everything clears every save key but not unrelated keys.
 st.setItem('lostkeys1','{"0":10}');
 st.setItem('lostkeys.other.1','1');
 unlockPin('2468');
 assert.equal($('heading').textContent,'Delete a player or saved data');
 run(`$('opts').children.find(b=>b.textContent.startsWith('Erase all players and saved data')).onclick()`);
 assert.equal($('heading').textContent,'Erase all players and saved data?');
 run(`$('opts').children.find(b=>b.textContent==='Erase everything').onclick()`);
 assert.equal(loads,3);
 assert.equal(st.getItem('lostkeys.players.1'),null);
 assert.equal(st.getItem('lostkeys1'),null);
 assert.equal(st.getItem('lostkeys.other.1'),null);
 assert.equal(st.getItem('unrelated'),'keep');
 assert(st.getItem('lostkeys.parent.pin.1'),'erase all keeps the parent PIN');
 // Title page Options offers the same PIN-gated delete list and adult controls.
 run(`showTitle();optionsMenu()`);
 assert($('opts').children.some(b=>b.textContent.startsWith('Delete player or saved data')));
 assert($('opts').children.some(b=>b.textContent.startsWith('Adult controls')));
}
console.log('Pass: delete players, reset single player data, erase all saved data, cancel safety and unrelated storage untouched');
// Today's practice: three-part daily session, entry points, lasting mastery and mastery in reports.
{
 const fixedDate='2026-12-21';
 function fakeDate(iso){const base=new Date(iso+'T10:00:00');return class extends Date{constructor(...a){super(...(a.length?a:[base.getTime()]))}static now(){return base.getTime()}}}
 const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');
 const isBtn=el=>typeof el.onclick==='function';
 const typeAll=ctx=>ctx.run(`for(const k of text()){tick(last+300);press(k)}`);
 // Play now on the title page starts Today's practice: warm-up, next lesson, review.
 // Active time counts short typing gaps only; a break over 15 seconds is left out.
 const AT=m2boot();
 AT.run(`tick(last+300);tutor.note('f',true);tick(last+20000);tutor.note('f',true);tick(last+300);tutor.note('f',true)`);
 const atSave=JSON.parse(AT.data.get('tutor.1'));
 assert(Math.abs(atSave.seconds-0.3)<0.01,'active time excludes a break over 15 seconds: '+atSave.seconds);
 const W=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[{title:'Old drill',accuracy:95,speed:20,win:true,date:1700000000000,kind:'drill'}],next:0,best:{},seconds:0,pace:{},tips:{}})}, {Date:fakeDate(fixedDate)});
 W.run(`showTitle();$('titleMenu').children[0].onclick()`);
 assert(W.run(`!titleOpen&&training&&step===6&&!$('game').hidden`));
 assert.deepEqual(W.run(`tutor.session().parts`),['warmup','lesson','review']);
 assert.deepEqual(W.run(`[tutor.session().index,tutor.session().total,tutor.session().kind]`),[0,3,'warmup']);
 assert(W.nodes.tag.textContent.includes('Today’s practice')&&W.nodes.tag.textContent.includes('1 of 3')&&W.nodes.tag.textContent.includes('Warm-up'),W.nodes.tag.textContent);
 assert.equal(W.nodes.practice.hidden,true,'practice button stays out of the way during the session');
 assert.equal(W.run(`drills[6][0]`),'Warm-up');
 assert(W.nodes.hint.textContent.includes('Chezburber says')&&W.nodes.hint.textContent.includes('Keys:'),W.nodes.hint.textContent);
 const warmupText=W.run(`drills[6][2]`);
 assert(warmupText.includes('fan')||warmupText.includes('jam'),'warm-up uses F and J: '+warmupText);
 typeAll(W);
 assert.equal(W.nodes.heading.textContent,'Warm-up done!');
 assert.equal(W.nodes.__focused,W.nodes.opts.children[0],'warm-up dialog focuses the Next button');
 assert(!W.nodes.copy.textContent.includes('★ Star earned!'),'warm-up does not announce a lesson star');
 const nextBtn=[...W.nodes.opts.children].find(el=>isBtn(el)&&el.textContent.startsWith('Next · '));
 assert(nextBtn,'next part button');
 nextBtn.onclick();
 assert.equal(W.run(`tutor.session().kind`),'lesson');
 assert.equal(W.run(`tutor.session().index`),1);
 assert.equal(W.run(`drills[6][0]`),'Home row rhythm');
 assert(W.nodes.tag.textContent.includes('2 of 3')&&W.nodes.tag.textContent.includes('Lesson'),W.nodes.tag.textContent);
 assert.equal(W.nodes.title.textContent,'Home row rhythm');
 typeAll(W);
 assert.equal(W.nodes.heading.textContent,'Lesson done!');
 assert.equal(W.nodes.__focused,W.nodes.opts.children[0],'lesson dialog focuses the Next button');
 assert(W.nodes.copy.textContent.includes('100% accuracy · 35 correct keys. ★ Star earned! Next: Review · Home row review.'),W.nodes.copy.textContent);
 W.run(`$('opts').children[0].onclick()`);
 assert.equal(W.run(`tutor.session().kind`),'review');
 assert(W.nodes.tag.textContent.includes('3 of 3')&&W.nodes.tag.textContent.includes('Review'),W.nodes.tag.textContent);
 assert(W.run(`drills[6][0]`).startsWith('Review · '));
 assert(W.nodes.title.textContent.startsWith('Review · '));
 assert(W.nodes.hint.textContent.includes('Review: use your slow keys'),W.nodes.hint.textContent);
 const reviewText=W.run(`drills[6][2]`);
 assert(reviewText&&reviewText!==warmupText&&reviewText!=='asdf jkl; fdsa ;lkj ask dad a flask','review uses a different passage: '+reviewText);
 typeAll(W);
 assert.equal(W.nodes.heading.textContent,'Today’s practice done!');
 assert.equal(W.nodes.__focused,W.nodes.opts.children[0],'final dialog focuses its first choice');
 assert(W.nodes.copy.textContent.includes('Three parts finished')&&W.nodes.copy.textContent.includes('Warm-up 100%')&&W.nodes.copy.textContent.includes('Home row rhythm 100%')&&W.nodes.copy.textContent.includes('Review · '),W.nodes.copy.textContent);
 assert(W.nodes.copy.textContent.includes('Mastered keys · 0')&&W.nodes.copy.textContent.includes('Under review · '),W.nodes.copy.textContent);
 assert.equal(W.run(`tutor.session()`),null);
 // The lesson part earned its star, saved the next lesson and counted toward the daily challenge.
 const wSave=JSON.parse(W.data.get('tutor.1'));
 assert(wSave.best[0]>=90);assert.equal(wSave.next,1);
 assert(Math.abs(wSave.seconds-24)<0.01,'active practice time accumulates across the three parts: '+wSave.seconds);
 assert(wSave.history.some(h=>h.title==='Today · Warm-up'&&h.kind==='drill'));
 assert(wSave.history.some(h=>h.title==='Home row rhythm'));
 assert(wSave.history.some(h=>h.title.startsWith('Today · Review · ')&&h.kind==='drill'));
 assert(wSave.mastery&&Object.values(wSave.mastery).some(m=>m.days[fixedDate]),'mastery recorded for today');
 assert(W.run(`rewards.claimed().includes('daily-${fixedDate}')`),'daily challenge claimed during Today practice');
 assert.equal(W.nodes.practice.hidden,false);
 // Report and dashboard show mastery.
 W.run(`$('panel').close();tutor.report()`);
 let wtxt=txtOf(W.nodes.opts.children[0]);
 assert(wtxt.includes('Mastered keys · 0')&&wtxt.includes('Under review · '),wtxt.slice(0,400));
 assert(wtxt.includes('Practice time · 0m 24s active'),wtxt.slice(0,500));
 W.run(`$('panel').close();tutor.dashboard()`);
 assert.equal(W.nodes.heading.textContent,'Create a parent PIN');
 {
  const form=W.nodes.opts.children[0];form.children[0].value='2468';form.children[1].value='2468';form.onsubmit({preventDefault(){}})
 }
 wtxt=txtOf(W.nodes.opts.children[0]);
 assert(wtxt.includes('Mastered 0')&&wtxt.includes('Under review '),wtxt);
 assert(wtxt.includes('0m 24s active'),wtxt);
 // Continue button starts Today's practice once there is progress.
 W.run(`$('panel').close();reset(true,0)`);
 assert.equal(W.nodes.practice.textContent,'Continue · Today’s practice');
 W.run(`$('practice').onclick()`);
 assert(W.run(`training&&tutor.session()&&tutor.session().index===0&&tutor.session().kind==='warmup'`));
 // Rewards daily challenge card starts Today's practice and counts the keys typed.
 const R=m2boot({}, {Date:fakeDate(fixedDate)});
 for(let i=0;i<29;i++)R.run(`rewards.progress(true)`);
 R.run(`reset(true,0);rewards.open()`);
 const startBtn=[...R.nodes.opts.children].find(el=>isBtn(el)&&el.textContent==='Start Today’s practice');
 assert(startBtn,'daily challenge start button');
 assert.equal(R.nodes.heading.textContent,'Rewards & wardrobe');
 startBtn.onclick();
 assert(R.run(`!titleOpen&&training&&step===6&&tutor.session()&&tutor.session().index===0`));
 assert.equal(R.run(`rewards.daily().claimed`),false);
 R.run(`tick(last+300);press(text()[0])`);
 assert.equal(R.run(`rewards.daily().claimed`),true,'Today practice progress claims the daily challenge');
 // Practice menu lists Today's practice first and starts it.
 const N=m2boot({}, {Date:fakeDate(fixedDate)});
 N.run(`tutor.menu()`);
 const todayBtn=[...N.nodes.opts.children].find(el=>isBtn(el)&&el.textContent.startsWith('Today’s practice'));
 assert(todayBtn,'menu Today practice button');
 assert.equal(N.nodes.__focused,todayBtn,'Practice menu restores focus to its first button after grouping lessons by stage');
 assert(txtOf(todayBtn).includes('Warm-up · Home row rhythm · Review'),txtOf(todayBtn));
 todayBtn.onclick();
 assert(N.run(`training&&step===6&&tutor.session()&&tutor.session().index===0`));
 // Starting Today's practice from the title Options path also leaves the title and shows the game.
 const T=m2boot({}, {Date:fakeDate(fixedDate)});
 T.run(`showTitle();$('titleOptions').onclick()`);
 T.run(`$('opts').children.find(b=>String(b.textContent).startsWith('Lessons & routes')).onclick()`);
 assert.equal(T.nodes.heading.textContent,'Lost Keys • 0 / 6');
 T.run(`$('opts').children.find(b=>String(b.textContent).startsWith('Practice with Chezburber')).onclick()`);
 assert.equal(T.nodes.heading.textContent,'Practice with Chezburber');
 T.run(`$('opts').children[0].onclick()`);
 assert(T.run(`!titleOpen&&$('titleScreen').hidden&&!$('game').hidden&&training&&step===6&&tutor.session()?.kind==='warmup'`),'title Options path starts Today practice on the game screen');
 // A mistake flashes the prompt but keeps the hint text, so the panel above the keyboard does not change height.
 const H=m2boot({}, {Date:fakeDate(fixedDate)});
 H.run(`tutor.today()`);
 const hintBefore=H.nodes.hint.textContent;
 const expectedKey=H.run(`key()`);
 const wrongKey=expectedKey==='x'?'q':'x';
 H.run(`tick(last+300);press(${JSON.stringify(wrongKey)})`);
 assert.equal(H.run('n'),0,'a wrong key makes no progress');
 assert.equal(H.nodes.hint.textContent,hintBefore,'a wrong key keeps the hint text');
 assert.equal(H.nodes.banner.textContent,'Try again','a wrong key shows Try again in the scene banner');
 H.run(`tick(last+300);press(${JSON.stringify(wrongKey)});tick(last+300);press(${JSON.stringify(wrongKey)})`);
 assert.equal(H.nodes.tip.hidden,false,'three misses show the hint tip');
 assert.equal(H.nodes.banner.textContent,'Try again','the scene banner stays Try again while misses continue');
 assert.equal(H.nodes.hint.textContent,hintBefore,'the hint tip does not replace the hint text');
 assert.equal(H.nodes.title.textContent,'Warm-up');
 const tipSpan=H.nodes.tip.children[0];
 H.run('ui()');
 assert.equal(H.nodes.tip.children[0],tipSpan,'the tip is not rebuilt while its text is unchanged');
 assert.equal(H.nodes.tip.children.length,2,'the tip keeps its Got it button');
 H.run(`tick(last+300);press(${JSON.stringify(expectedKey)})`);
 assert.equal(H.run('n'),1,'a correct key moves on');
 assert.equal(H.nodes.banner.textContent,'','the Try again banner clears on a correct key');
 assert.equal(H.nodes.tip.hidden,true,'a correct key clears the tip');
 assert.equal(H.nodes.hint.textContent,hintBefore,'the hint text stays after a correct key');
 // Lasting mastery: three good days on separate dates, then a weak day puts the key back under review.
 let day='2026-12-18';
 const baseMs=()=>new Date(day+'T10:00:00').getTime();
 class DayDate extends Date{constructor(...a){super(...(a.length?a:[baseMs()]))}static now(){return baseMs()}}
 const M=m2boot({}, {Date:DayDate});
 const goodJ=`for(let i=0;i<8;i++){tick(last+300);tutor.note('j',true)}`;
 M.run(goodJ);day='2026-12-19';M.run(goodJ);
 assert.deepEqual(M.run(`tutor.mastery().mastered`),[],'two days are not enough to master a key');
 day='2026-12-20';M.run(goodJ);
 assert.deepEqual(M.run(`tutor.mastery().mastered`),['j']);
 const masteredSave=JSON.parse(M.data.get('tutor.1'));
 assert.deepEqual(Object.keys(masteredSave.mastery.j.days).sort(),['2026-12-18','2026-12-19','2026-12-20']);
 const keepMastery=new Map(M.data);
 M.run(`tutor.report()`);
 let mtxt=txtOf(M.nodes.opts.children[0]);
 assert(mtxt.includes('Mastered keys · 1 (J)')&&mtxt.includes('Under review · none'),mtxt.slice(0,500));
 M.run(`$('panel').close();tutor.dashboard()`);
 assert.equal(M.nodes.heading.textContent,'Create a parent PIN');
 {
  const form=M.nodes.opts.children[0];form.children[0].value='2468';form.children[1].value='2468';form.onsubmit({preventDefault(){}})
 }
 mtxt=txtOf(M.nodes.opts.children[0]);
 assert(mtxt.includes('Mastered 1 [J]')&&mtxt.includes('Under review none'),mtxt);
 M.run(`$('panel').close()`);
 // Mastery survives a reload for the same player.
 const reload=m2boot(Object.fromEntries(keepMastery), {Date:DayDate});
 assert.deepEqual(reload.run(`tutor.mastery().mastered`),['j']);
 // A weak key is under review, and Today's review passage watches that key.
 day='2026-12-21';
 M.run(`for(let i=0;i<8;i++){tick(last+300);tutor.note('t',false)}`);
 assert.deepEqual(M.run(`tutor.mastery().mastered`),['j']);
 assert(M.run(`tutor.mastery().review`).includes('t'));
 M.run(`tutor.today()`);
 assert.equal(M.run(`tutor.session().kind`),'warmup');
 typeAll(M);M.run(`$('opts').children[0].onclick()`);
 assert.equal(M.run(`tutor.session().kind`),'lesson');
 typeAll(M);M.run(`$('opts').children[0].onclick()`);
 assert.equal(M.run(`tutor.session().kind`),'review');
 assert.equal(M.run(`drills[6][0]`),'Review · Home row review');
 const watch=M.nodes.hint.textContent.split('Watch: ')[1];
 if(watch)for(const lab of watch.replace(/\.$/,'').split(' · ')){
  const ch=lab==='Space'?' ':lab.toLowerCase();
  assert(M.run(`drills[6][2]`).toLowerCase().includes(ch),'Watch lists a key missing from the review passage: '+lab)
 }
 assert(!watch||!watch.split(' · ').includes('T'),'first lesson review does not name T without a T in the passage: '+M.nodes.hint.textContent);
 M.run(`$('panel').close();tutor.report()`);
 mtxt=txtOf(M.nodes.opts.children[0]);
 assert(mtxt.includes('Mastered keys · 1 (J)')&&mtxt.includes('Under review · '),mtxt.slice(0,500));
 assert(M.run(`tutor.mastery().review.includes('t')`),'review still lists T');
 M.run(`$('panel').close()`);
 // A mastered key that becomes weak drops out of mastered and returns to review.
 M.run(`for(let i=0;i<9;i++){tick(last+300);tutor.note('j',false)}`);
 assert.deepEqual(M.run(`tutor.mastery().mastered`),[]);
 assert(M.run(`tutor.mastery().review`).includes('j'));
 M.run(`tutor.report()`);
 mtxt=txtOf(M.nodes.opts.children[0]);
 assert(mtxt.includes('Mastered keys · 0')&&mtxt.includes('Under review · ')&&mtxt.split('Under review · ')[1].split(' ').includes('J'),mtxt.slice(0,500));
 // A later lesson reviews an earlier-stage passage that uses the fresh weak key.
 const C=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:6,best:{0:95,1:95,2:95,3:95,4:95,5:95,12:95},seconds:1,pace:{},tips:{}})}, {Date:fakeDate(fixedDate)});
 C.run(`for(let i=0;i<8;i++){tick(last+300);tutor.note('t',false)}`);
 C.run(`tutor.today()`);
 assert.equal(C.run(`drills[6][0]`),'Warm-up');
 assert.equal(C.run(`tutor.session().parts.includes('lesson')`),true);
 assert(C.run(`drills[6][1]`).includes('Keys: T ('),C.nodes.hint.textContent);
 typeAll(C);C.run(`$('opts').children[0].onclick()`);
 assert.equal(C.run(`drills[6][0]`),'Trail words','next stage lesson part');
 typeAll(C);C.run(`$('opts').children[0].onclick()`);
 assert.equal(C.run(`tutor.session().kind`),'review');
 const reviewPassage=C.run(`drills[6][2]`);
 assert(reviewPassage.includes('t'),'review passage uses weak key T: '+reviewPassage);
 assert(reviewPassage!=='quick fox jumps over six blue wagons');
 assert(C.nodes.hint.textContent.includes('Watch: ')&&C.nodes.hint.textContent.includes('T'),C.nodes.hint.textContent);
 assert.equal(C.nodes.title.textContent.startsWith('Review · '),true);
 const reviewOrigin=C.run(`tutor.outline().flatMap(s=>s.lessons).find(l=>l.text===${JSON.stringify(reviewPassage)})`);
 assert(reviewOrigin&&reviewOrigin.name!=='Trail words','review passage comes from an earlier lesson: '+JSON.stringify(reviewOrigin));
 // When every lesson already has its star, Lesson done! does not announce a new star.
 const F=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:21,best:Object.fromEntries([...Array(21)].map((_,i)=>[i,95])),seconds:1,pace:{},tips:{}})}, {Date:fakeDate(fixedDate)});
 F.run(`tutor.today()`);
 typeAll(F);F.run(`$('opts').children[0].onclick()`);
 typeAll(F);
 assert.equal(F.nodes.heading.textContent,'Lesson done!');
 assert(!F.nodes.copy.textContent.includes('★ Star earned!'),'no star note when the lesson star was already earned: '+F.nodes.copy.textContent);
 assert.equal(F.run(`tutor.session().kind`),'lesson');
 F.run(`$('opts').children[0].onclick()`);
 assert.equal(F.run(`tutor.session().kind`),'review');
 // Import accepts mastery data and rejects malformed mastery records.
 const exported=JSON.parse(reload.run(`players.exportData()`));
 assert(exported.saved['tutor.1'].mastery.j,'exported mastery');
 assert.equal(reload.run('players.importData('+JSON.stringify(JSON.stringify(exported))+')'),true,'valid mastery imports');
 assert.equal(reload.nodes.heading.textContent,'Import player');
 const badMastery=[
  {j:{days:{'2026-12-20':{hits:9,total:8}}}},
  {j:{days:{'2026-12-20':{hits:1,total:1,extra:1}}}},
  {j:{days:{'20-12-2026':{hits:1,total:1}}}},
  {j:{days:{'2026-12-20':{hits:-1,total:1}}}},
  {jj:{days:{}}},
  {j:{days:Object.fromEntries([...Array(15)].map((_,i)=>['2026-01-'+String(i+1).padStart(2,'0'),{hits:1,total:1}]))}},
  {j:{days:{'2026-12-20':{hits:1,total:1e7+1}}}}
 ];
 for(const m of badMastery){
  const bad=JSON.parse(JSON.stringify(exported));bad.saved['tutor.1'].mastery=m;
  assert.equal(reload.run('players.importData('+JSON.stringify(JSON.stringify(bad))+')'),false,'rejected mastery '+JSON.stringify(m).slice(0,60));
  assert(reload.nodes.copy.textContent.includes('Invalid'),reload.nodes.copy.textContent)
 }
}
console.log('Pass: Today practice warm-up, lesson and review, title, Continue, menu and daily challenge entry points, lasting mastery over days, weak-key review and report and dashboard mastery');
// Sibling Race: balanced text, split-key routing, wrong-half keys, pauses, win/both-caught, guests and opt-in profiles.
{
 const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');
 const R0=m2boot();
 for(const lvl of ['beginner','explorer','master']){
  const left=R0.run(`race.keysFor(race.passage(${JSON.stringify(lvl)}),'left')`),right=R0.run(`race.keysFor(race.passage(${JSON.stringify(lvl)}),'right')`);
  assert(left.length>0&&left.length===right.length,`${lvl} passage balanced: ${left.length} left vs ${right.length} right`);
 }
 R0.run(`showTitle();optionsMenu()`);
 assert([...R0.nodes.opts.children].some(b=>typeof b.onclick==='function'&&b.textContent.startsWith('Sibling Race')),'Options has Sibling Race');
 R0.run(`$('panel').close();map()`);
 assert([...R0.nodes.opts.children].some(b=>typeof b.onclick==='function'&&b.textContent.startsWith('Sibling Race')),'Lessons map has Sibling Race');
 R0.run(`$('panel').close()`);
 const G=m2boot();
 G.run(`localStorage.setItem('tutor.1',JSON.stringify({keys:{j:{hits:7,total:10,recent:[1,1,1,1,1,1,1,0,0,0],delay:9,samples:4}},pairs:{},history:[],next:0,best:{},seconds:12,pace:{},tips:{},mastery:{j:{days:{'2026-12-20':{hits:7,total:10}}}}}))`);
 const beforeTutor=G.data.get('tutor.1'),beforeKeys=[...G.data.keys()].sort().join('|');
 G.run(`race.open()`);
 assert.equal(G.nodes.heading.textContent,'Sibling Race · Two players, one keyboard');
 assert.equal(G.run(`race.setupInfo().optIn`),false);
 assert.equal(G.run(`race.setupInfo().left.profileId`),null,'left starts as Guest');
 assert.equal(G.run(`race.setupInfo().right.profileId`),null,'right starts as Guest');
 assert.equal(G.run(`race.toggleOptIn()`),false,'guests cannot opt in');
 assert.equal(G.run(`race.toggleOptIn()`),false);
 assert.equal(G.run(`race.setLevel('explorer')`),true);assert.equal(G.run(`race.setupInfo().level`),'explorer');
 G.run(`race.setLevel('beginner')`);
 assert.equal(G.run(`race.setRunner('left',4)`),true);
 G.run(`race.start({level:'beginner',left:{runner:4,profileId:null},right:{runner:2,profileId:null},optIn:true})`);
 let s=G.run(`race.snapshot()`);
 assert.equal(s.left.runner,4);assert.equal(s.right.runner,2);
 assert.equal(s.left.total,s.right.total,'both racers have the same key count');
 assert.equal(s.optIn,false,'guest race never records');
 assert.equal(s.countdown,3);
 G.run(`race.press('f')`);s=G.run(`race.snapshot()`);assert.equal(s.left.n,0,'keys do nothing during the countdown');
 G.run(`race.tick(3.1);race.tick(0.1)`);
 s=G.run(`race.snapshot()`);assert(s.countdown===0&&s.clock>0);
 const leftKeys=G.run(`race.keysFor(race.passage('beginner'),'left').map(k=>k.ch)`);
 const rightKeys=G.run(`race.keysFor(race.passage('beginner'),'right').map(k=>k.ch)`);
 let sl=G.run(`race.snapshot().left`),sr=G.run(`race.snapshot().right`);
 G.run(`race.press(${JSON.stringify(rightKeys[sr.n])})`);
 let s2=G.run(`race.snapshot()`);
 assert.equal(s2.left.n,sl.n,'right-half key does not move left racer');
 assert.equal(s2.right.n,sr.n+1,'right-half key moves right racer when it matches');
 sl=G.run(`race.snapshot().left`);sr=G.run(`race.snapshot().right`);
 const wrongLeft=leftKeys.find(k=>k!==leftKeys[sl.n]);
 G.run(`race.press(${JSON.stringify(wrongLeft)})`);
 s2=G.run(`race.snapshot()`);
 assert.equal(s2.left.n,sl.n,'wrong own-half key does not move left racer');
 assert.equal(s2.right.n,sr.n,'left-half key does nothing to right racer');
 assert.equal(s2.left.lead,sl.lead,'wrong key costs no ground');
 assert(s2.left.accuracy<100,'wrong own-half key lowers only that racer accuracy');
 assert.equal(s2.right.accuracy,sr.accuracy);
 sl=G.run(`race.snapshot().left`);sr=G.run(`race.snapshot().right`);
 const wrongRight=rightKeys.find(k=>k!==rightKeys[sr.n]);
 G.run(`race.press(${JSON.stringify(wrongRight)})`);
 s2=G.run(`race.snapshot()`);
 assert.equal(s2.left.n,sl.n,'right-half key does nothing to left racer');assert.equal(s2.left.accuracy,sl.accuracy);assert.equal(s2.left.lead,sl.lead);
 assert.equal(s2.right.n,sr.n,'right racer does not move on a wrong own-half key');
 sl=G.run(`race.snapshot().left`);sr=G.run(`race.snapshot().right`);
 G.run(`race.press(' ')`);
 s2=G.run(`race.snapshot()`);
 assert.equal(s2.left.attempts,sl.attempts);assert.equal(s2.right.attempts,sr.attempts,'Space does nothing for both racers');
 G.run(`const beforePause=race.snapshot();pause()`);
 assert.equal(G.nodes.heading.textContent,'Race paused');
 assert.deepEqual(G.nodes.opts.children.map(b=>b.textContent),['Resume','Options','Restart race','New race','Main menu','Exit game']);
 G.run(`race.tick(5)`);
 const paused=G.run(`race.snapshot()`);
 assert.equal(paused.clock,G.run(`beforePause.clock`),'pause freezes the race clock');
 assert.equal(paused.left.scroll,G.run(`beforePause.left.scroll`));
 G.run(`$('opts').children[0].onclick()`);
 assert.equal(G.nodes.panel.open,false);assert.equal(G.run(`race.snapshot().left.scroll`),G.run(`beforePause.left.scroll`));
 let gk=G.run(`race.snapshot().left.n`);
 for(let i=sl.n;i<leftKeys.length;i++){
  if(i===sl.n&&gk>0)break;
  G.run(`race.tick(0.2);race.press(${JSON.stringify(leftKeys[i])})`);
 }
 if(!G.run(`race.snapshot().ended`)){for(let i=G.run(`race.snapshot().left.n`);i<leftKeys.length;i++)G.run(`race.tick(0.1);race.press(${JSON.stringify(leftKeys[i])})`)}
 s=G.run(`race.snapshot()`);
 assert.equal(s.ended,true,'left racer finished');assert.equal(s.won,true);assert.equal(s.winner,'left');assert.equal(s.left.done,true);assert.equal(s.left.n,s.left.total);
 assert.equal(G.nodes.heading.textContent.includes('reaches the key'),true,G.nodes.heading.textContent);
 const copy=G.nodes.copy.textContent;
 assert(/both runners/i.test(copy)&&!/loser|lost/i.test(copy),copy);
 const optText=txtOf(G.nodes.opts.children[0]);
 assert(optText.includes(s.left.accuracy+'%')&&optText.includes(s.right.accuracy+'%'),'both accuracies shown: '+optText);
 assert(optText.includes('WPM'),'WPM stays as a secondary stat: '+optText);
 assert(!G.data.has('lostkeys.players.1'),'guest race does not create profiles');
 assert.equal(G.data.get('tutor.1'),beforeTutor,'guest race leaves tutor save untouched');
 assert.equal([...G.data.keys()].sort().join('|'),beforeKeys,'guest race writes no save keys');
 // Reduced-motion paint and muted sound settings work while racing.
 G.run(`rewards.setReduced(true);aud=false;race.paint(1000);race.tick(0.05)`);
 assert.equal(G.run('rewards.reduced()'),true);
 G.run(`rewards.setReduced(false);aud=true;race.paint(1000)`);
 assert.equal([...G.data.keys()].filter(k=>k!=='lostkeys.rewards.1').sort().join('|'),beforeKeys,'later race actions add no save keys');
 const again=[...G.nodes.opts.children].find(b=>typeof b.onclick==='function'&&b.textContent==='Race again');assert(again);
 again.onclick();
 s=G.run(`race.snapshot()`);
 assert.equal(s.ended,false);assert.equal(s.left.n,0);assert.equal(s.right.n,0);assert.equal(s.countdown,3);
 G.run(`race.tick(3.1);race.tick(9)`);
 s=G.run(`race.snapshot()`);
 assert.equal(s.ended,true);assert.equal(s.won,false);assert.equal(s.winner,null);
 assert.equal(G.nodes.heading.textContent,'Great race!');
 assert(/both/i.test(G.nodes.copy.textContent),G.nodes.copy.textContent);
 assert.equal(G.data.get('tutor.1'),beforeTutor,'guest no-winner race leaves saves untouched');
 assert.equal(G.run('race.finished()'),true);
 assert([...G.nodes.opts.children].some(b=>typeof b.onclick==='function'&&b.textContent==='Back to title'),'result has Back to title');
 // Escape on the race result dialog returns to the title instead of dead-ending an ended race.
 G.run(`$('panel').oncancel({preventDefault(){}})`);
 assert.equal(G.nodes.panel.open,false,'Escape closes the race result dialog');
 assert.equal(G.run(`titleOpen`),true,'Escape on race results returns to title');assert.equal(G.run(`race.active`),false);
 assert.equal(G.nodes.titleScreen.hidden,false);assert.equal(G.nodes.game.hidden,true);
 console.log('Pass: Sibling Race split-key routing, wrong-half keys, neutral Space, pause, win, both-caught, race again and guest saves untouched');
 const P=m2boot({
  'lostkeys.players.1':JSON.stringify({active:'original',list:[{id:'original',name:'Alex'},{id:'px1',name:'Sam'}]}),
  'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:7,best:Object.fromEntries(['0','1','12','2','3','4','5','6'].map(i=>[i,95])),seconds:40}),
  'lostkeys.px1.tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:21,best:Object.fromEntries([...Array(21)].map((_,i)=>[i,95])),seconds:80})
 });
 P.run(`race.open()`);
 assert.equal(P.run(`race.autoStage()`),null,'guests have no auto stage');
 assert.equal(P.run(`race.setProfile('left','original')`),true);
 assert.equal(P.run(`race.setProfile('right','px1')`),true);
 let info=P.run(`race.setupInfo()`);
 assert.equal(info.auto,'Explorer');assert.equal(info.level,'explorer','lower stage Explorer picks Explorer text');
 assert.equal(info.optIn,false,'profiles do not opt in by default');
 assert.equal(P.run(`race.toggleOptIn()`),true);
 assert.equal(P.run(`race.setupInfo().optIn`),true);
 P.run(`race.setProfile('right',null)`);assert.equal(P.run(`race.setupInfo().optIn`),false);
 assert.equal(P.run(`race.setProfile('right','px1')`),true);P.run(`race.toggleOptIn()`);
 assert.equal(P.run(`race.setupInfo().optIn`),true);
 P.run(`(()=>{const c=race.setupInfo();c.optIn=true;race.start(c)})()`);
 const keysR=P.run(`race.keysFor(race.passage('explorer'),'right').map(k=>k.ch)`);
 const keysL=P.run(`race.keysFor(race.passage('explorer'),'left').map(k=>k.ch)`);
 P.run(`race.tick(3.1)`);
 for(let i=0;i<3;i++)P.run(`race.tick(0.1);race.press(${JSON.stringify(keysL[i])})`);
 for(const k of keysR)P.run(`race.tick(0.2);race.press(${JSON.stringify(k)})`);
 const ps=P.run(`race.snapshot()`);
 assert.equal(ps.winner,'right');assert.equal(ps.optIn,true);
 const leftSave=JSON.parse(P.data.get('tutor.1')),rightSave=JSON.parse(P.data.get('lostkeys.px1.tutor.1'));
 const lh=leftSave.history.at(-1),rh=rightSave.history.at(-1);
 assert.equal(lh.kind,'race');assert.equal(rh.kind,'race');
 assert(lh.title.startsWith('Sibling Race · Explorer')&&rh.title.startsWith('Sibling Race · Explorer'),JSON.stringify({lh,rh,info,ps}));
 assert.equal(lh.win,false);assert.equal(rh.win,true);
 assert.equal(rh.accuracy,100);assert(rh.speed>0,'WPM is recorded for opted-in races');
 assert(leftSave.mastery&&Object.keys(leftSave.mastery).length>0,'left profile gets race key stats when opted in');
 assert(rightSave.mastery&&Object.keys(rightSave.mastery).length>0,'right profile gets race key stats when opted in');
 P.run(`$('panel').close();tutor.report()`);
 const rtxt=txtOf(P.nodes.opts.children[0]);
 assert(rtxt.includes('Sibling Race · Explorer'),'race history appears in the report');
 P.run(`$('panel').close()`);
 const Q=m2boot({'lostkeys.players.1':JSON.stringify({active:'original',list:[{id:'original',name:'Alex'},{id:'px1',name:'Sam'}]}),
  'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:0,best:{},seconds:1}),
  'lostkeys.px1.tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:0,best:{},seconds:1})});
 Q.run(`race.open();race.setProfile('left','original');race.setProfile('right','px1');race.start(race.setupInfo())`);
 Q.run(`race.tick(3.1)`);
 const qkeys=Q.run(`race.keysFor(race.passage('beginner'),'left').map(k=>k.ch)`);
 for(const k of qkeys)Q.run(`race.tick(0.1);race.press(${JSON.stringify(k)})`);
 assert.equal(Q.run(`race.snapshot().winner`),'left');
 assert.equal(JSON.parse(Q.data.get('tutor.1')).history.length,0,'no opt-in writes no race history');
 assert.equal(JSON.parse(Q.data.get('lostkeys.px1.tutor.1')).history.length,0);
 assert.equal(JSON.parse(Q.data.get('tutor.1')).mastery,undefined,'no opt-in leaves mastery untouched');
 console.log('Pass: Sibling Race lower-stage difficulty, opt-in recording for two profiles, report listing and no-opt-in isolation');
}
// Simplified title: one Play door, guided tutorial for fresh players, greyed Explore until the first route, two-click destinations.
{
 const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');
 const stub=ctx=>{ctx.run(`$('coach').play=()=>{globalThis.__playing=true;return Promise.resolve()};$('coach').pause=()=>globalThis.__playing=false`);return ctx};
 const F=stub(m2boot());
 F.run(`showTitle()`);
 assert.equal(F.nodes.titleMenu.children.length,4,'four title buttons: Play, Explore, Players and About');
 const fp=F.nodes.titleMenu.children[0],fe=F.nodes.titleMenu.children[1];
 assert.equal(fp.className,'play','Play is the dominant button');
 assert.equal(fp.textContent,'▶ Play');
 assert(fp.children[0].textContent.includes('Start typing school')&&fp.children[0].textContent.includes('Gearworks')&&fp.children[0].textContent.includes('Beginner'),fp.children[0].textContent);
 assert(!txtOf(fp).includes('WPM'),'Play sublabel does not advertise WPM');
 assert.equal(fe.disabled,true,'Explore is greyed before the first route');
 assert.equal(fe.className,'explore locked');
 assert(txtOf(fe).includes('Finish your first route to explore'),txtOf(fe));
 assert(!txtOf(fe).includes('Keycap Kingdom'));
 assert(F.nodes.titleMenu.children[2].textContent.includes('Players'));
 assert.equal(F.nodes.titleMenu.children[3].textContent,'About');
 assert(!F.nodes.titleMenu.children.some(b=>b.textContent==='Options'),'the title menu has no Options mini button');
 assert(F.nodes.titleOptions&&typeof F.nodes.titleOptions.onclick==='function','the title panel corner gear is wired to Options');
 // Fresh Play opens the guided tutorial film as chapter 1 and Back to title returns to the title.
 fp.onclick();
 assert(F.run(`titleOpen&&$('panel').open&&$('panel').className==='coaching'&&__playing`));
 assert.equal(F.nodes.heading.textContent,'Typing tutorial · Posture & hand placement');
 assert.equal(F.nodes.opts.children[0].textContent,'Start typing school');
 assert(F.nodes.opts.children[0].children[0].textContent.includes('Chapter 2'));
 F.nodes.opts.children[1].onclick();
 assert(F.run(`titleOpen&&!$('panel').open&&!__playing&&$('titleScreen').hidden===false`));
 // Two clicks from the title reach Typing tutorial, the posture film and Lessons map; one click reaches Players and About.
 F.run(`showTitle();$('titleOptions').onclick()`);
 assert.equal(F.nodes.heading.textContent,'Options');
 assert.equal(F.nodes.opts.children[0].textContent,'Settings');
 assert.equal(F.nodes.opts.children[6].textContent,'Destinations');
 assert.equal(F.nodes.opts.children.at(-1).textContent,'Exit game');
 assert(F.nodes.opts.children.some(b=>b.textContent==='Typing tutorial'));
 assert(F.nodes.opts.children.some(b=>b.textContent.startsWith('Posture & hand placement')));
 assert(!F.nodes.opts.children.some(b=>b.textContent==='Keycap Kingdom'),'fresh Options has no Keycap Kingdom shortcut');
 F.nodes.opts.children.find(b=>b.textContent==='Typing tutorial').onclick();
 assert(F.run(`!titleOpen&&training&&step===0&&$('titleScreen').hidden&&!$('game').hidden`),'Options then Typing tutorial starts typing school');
 F.run(`showTitle();$('titleOptions').onclick()`);
 F.nodes.opts.children.find(b=>b.textContent.startsWith('Posture & hand placement')).onclick();
 assert(F.run(`titleOpen&&$('panel').open&&$('panel').className==='coaching'&&__playing`),'Options then posture film opens over the title');
 assert.equal(F.nodes.heading.textContent,'Posture & hand placement');
 assert.equal(F.nodes.opts.children[1].textContent,'Back');
 F.nodes.opts.children[1].onclick();
 assert(F.run(`titleOpen&&!$('panel').open&&!__playing`),'Back from the posture film returns to the title');
 F.run(`showTitle();$('titleOptions').onclick()`);
 F.nodes.opts.children.find(b=>b.textContent==='Lessons & routes').onclick();
 assert.equal(F.nodes.heading.textContent,'Lost Keys • 0 / 6','Options then Lessons reaches the map');
 F.run(`$('panel').close();showTitle();$('titleMenu').children[3].onclick()`);
 assert(F.nodes.heading.textContent.startsWith('About'));
 F.run(`$('panel').close();showTitle();$('titleMenu').children[2].onclick()`);
 assert(F.run(`$('panel').open`),'Players opens from the title in one click');
 F.run(`$('panel').close()`);
 // Returning player with lesson progress only: Play continues with route/stage, Explore still waits for a route.
 const L=stub(m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[{title:'Old drill',accuracy:95,speed:20,win:true,date:1700000000000,kind:'drill'}],next:0,best:{},seconds:1})}));
 L.run(`showTitle()`);
 const lp=L.nodes.titleMenu.children[0];
 assert(lp.children[0].textContent.startsWith('Continue · Gearworks · Beginner'),lp.children[0].textContent);
 assert(!txtOf(lp).includes('WPM'));
 assert.equal(L.nodes.titleMenu.children[1].disabled,true,'Explore needs a completed route');
 // Returning lesson-only player still reaches Keycap Kingdom within two clicks through Options.
 L.run('optionsMenu()');
 const lk=L.nodes.opts.children.find(b=>b.textContent==='Keycap Kingdom');assert(lk,'returning Options has Keycap Kingdom');
 lk.onclick();
 assert(L.run(`$('realm').open&&titleOpen`),'Options then Keycap Kingdom opens in two clicks');
 L.run(`$('realm').close();showTitle()`);
 L.run(`$('titleMenu').children[0].onclick()`);
 assert(L.run(`!titleOpen&&training&&step===6&&tutor.session()&&tutor.session().kind==='warmup'`),'returning Play continues Today practice');
 // Returning player with one route complete: Explore is active and still opens Keycap Kingdom.
 const R=stub(m2boot({'lostkeys1':JSON.stringify({0:94,hero:1})}));
 R.run(`showTitle()`);
 const rp=R.nodes.titleMenu.children[0],re=R.nodes.titleMenu.children[1];
 assert(rp.children[0].textContent.startsWith('Continue · Tumbling Dunes · Beginner'),rp.children[0].textContent);
 assert(!txtOf(rp).includes('WPM'));
 assert(!re.disabled,'Explore unlocks after the first route');
 assert(txtOf(re).includes('Keycap Kingdom')&&txtOf(re).includes('1 / 6 keys'),txtOf(re));
 re.onclick();
 assert(R.run(`!titleOpen&&$('realm').open&&$('titleScreen').hidden`),'Explore opens Keycap Kingdom');
 R.run(`$('realm').close();showTitle();$('titleMenu').children[0].onclick()`);
 assert(R.run(`!titleOpen&&training&&step===6&&tutor.session()&&tutor.session().kind==='warmup'`),'returning Play continues Today practice');
 console.log('Pass: simplified title (one Play door, guided tutorial film, greyed then active Explore, route/stage sublabel without WPM, two-click destinations, returning Play continues)');
}
// Accuracy is the hero number: stat cards, 90% star rule intact, WPM secondary, pace suggestions default and manual pace in Options.
{
 const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');
 assert(html.includes('#speed{display:none}'),'manual speed select is hidden from the play screen');
 const speedOpts=[...html.match(/<select[^>]*id="speed"[^>]*>([\s\S]*?)<\/select>/)[1].matchAll(/<option(?:\s+value="([^"]*)")?[^>]*>([^<]+)<\/option>/g)].map(m=>[m[1]??null,m[2].trim()]);
 assert.deepEqual(speedOpts,[['6','6 WPM'],['12','12 WPM'],['18','18 WPM'],['24','24 WPM'],['36','36 WPM'],['48','48 WPM']],'every pace option has its numeric value');
 const A=m2boot();
 A.run(`$('speed').value='12';optionsMenu()`);
 const paceBtn=A.nodes.opts.children.find(b=>b.textContent==='Typing pace');
 assert(paceBtn&&paceBtn.children[0].textContent.includes('12 WPM'),'Options lists Typing pace');
 paceBtn.onclick();
 assert.equal(A.nodes.heading.textContent,'Typing pace');
 const p24=A.nodes.opts.children.find(b=>b.textContent==='24 WPM');assert(p24,'24 WPM choice');
 p24.onclick();
 assert.equal(A.run(`$('speed').value`),'24','manual pace choice sets the starting pace');
 assert.equal(A.run(`$('speed').value='';pace()`),6,'an unreadable speed value falls back to 6 WPM');
 A.run(`$('speed').value='24'`);
 assert.equal(JSON.parse(A.data.get('preferences')).speed,24,'manual pace choice is saved for the player');
 assert.equal(A.nodes.panel.open,false);
 // A clean route win shows a big accuracy card, best streak, clean run, and WPM only as a small secondary stat.
 const R=m2boot();
 R.run(`$('speed').value='12';chapter(0);advanceScene(true);tick(last+3100);for(const k of text()){tick(last+300);press(k)};while(mode==='story')advanceScene(true);`);
 const rc=txtOf(R.nodes.statCard);
 assert.equal(R.nodes.statCard.hidden,false,'route celebration shows the accuracy card');
 assert(rc.includes('100%')&&rc.includes('Best streak '+R.run('text().length'))&&rc.includes('clean run')&&rc.includes('WPM'),rc);
 const rcopy=R.nodes.copy.textContent;
 assert(rcopy.startsWith('100% accuracy · best streak '),rcopy.slice(0,120));
 assert(rcopy.indexOf('accuracy')<rcopy.indexOf('WPM'),'accuracy comes before WPM in the result copy');
 assert.equal(JSON.parse(R.data.get('lostkeys1'))[0],100,'route score still saved');
 assert.equal(R.run('unlocked(3)'),true,'route companion still unlocks on a win');
 // Stars still need 90% or better: 5 misses give 88% and no star; 3 misses give 92% and a star.
 const T=m2boot();
 T.run(`tutor.start(0);for(let i=0;i<5;i++){tick(last+300);press('z')};for(const k of text()){tick(last+300);press(k)}`);
 const r1=T.run('accuracy()'),tc=txtOf(T.nodes.statCard);
 assert(r1<90,String(r1));
 assert.equal(T.nodes.heading.textContent,'Practice complete');
 assert(tc.includes(r1+'%')&&tc.includes('Best streak '+T.run('text().length'))&&tc.includes('WPM')&&tc.indexOf('Best streak')<tc.indexOf('WPM'),'tutor card leads with accuracy and streak, WPM is secondary: '+tc);
 assert(T.nodes.copy.textContent.includes('best streak '+T.run('text().length')),T.nodes.copy.textContent.slice(0,120));
 assert(JSON.parse(T.data.get('tutor.1')).best[0]<90,'below 90% earns no star');
 T.run(`$('panel').close();tutor.start(0);for(let i=0;i<3;i++){tick(last+300);press('z')};for(const k of text()){tick(last+300);press(k)}`);
 const r2=T.run('accuracy()');assert(r2>=90&&r2<100,String(r2));
 assert.equal(T.nodes.heading.textContent,'Steady hands!');
 assert(txtOf(T.nodes.statCard).includes(r2+'%')&&txtOf(T.nodes.statCard).includes('Best streak '+T.run('text().length')));
 assert(T.nodes.copy.textContent.startsWith(r2+'% accuracy · best streak '),T.nodes.copy.textContent.slice(0,120));
 assert(JSON.parse(T.data.get('tutor.1')).best[0]>=90,'90% accuracy rule still awards the star');
 // Today practice part card and final session card.
 const P=m2boot();P.run('tutor.today()');P.run(`for(const k of text()){tick(last+300);press(k)}`);
 assert.equal(P.nodes.heading.textContent,'Warm-up done!');
 const wc=txtOf(P.nodes.statCard);
 assert(wc.includes('100%')&&wc.includes('Best streak')&&wc.includes('WPM')&&wc.indexOf('Best streak')<wc.indexOf('WPM'),'practice part card is accuracy-first with WPM secondary: '+wc);
 P.run(`$('opts').children[0].onclick();for(const k of text()){tick(last+300);press(k)}`);
 assert.equal(P.nodes.heading.textContent,'Lesson done!');
 assert(txtOf(P.nodes.statCard).includes('100%')&&txtOf(P.nodes.statCard).includes('clean run'));
 P.run(`$('opts').children[0].onclick();for(const k of text()){tick(last+300);press(k)}`);
 assert.equal(P.nodes.heading.textContent,'Today’s practice done!');
 const pc=txtOf(P.nodes.statCard);
 assert(pc.includes('practice accuracy')&&pc.includes('Best streak')&&pc.includes('3 of 3 parts clean')&&pc.includes('WPM')&&pc.indexOf('Best streak')<pc.indexOf('WPM'),pc);
 assert(P.nodes.copy.textContent.includes('Best streak ')&&P.nodes.copy.textContent.includes('3 of 3 parts clean'),P.nodes.copy.textContent.slice(0,260));
 // Pace suggestion is the first, default action after clean wins; manual pace lives in Options.
 const PT=m2boot({'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:0,best:{},seconds:0,pace:{'12':{clean:2,loss:0}},tips:{}})});
 PT.run(`$('speed').value='12';chapter(0);advanceScene(true);tick(last+3100);for(const k of text()){tick(last+300);press(k)};while(mode==='story')advanceScene(true);`);
 const first=[...PT.nodes.opts.children].find(b=>typeof b.onclick==='function');
 assert.equal(first.textContent,'Use suggested pace · 18 WPM','suggested pace is the first/default action');
 assert.equal(PT.nodes.__focused,first,'the suggested pace button has default focus');
 assert(first.children[0].textContent.includes('Suggested after clean wins'),first.children[0].textContent);
 assert(!PT.nodes.opts.children.some(b=>b.textContent==='Slow down'),'manual slow-down button removed from results');
 first.onclick();
 assert.equal(PT.run(`$('speed').value`),'18','suggestion applies the new pace');
 assert.equal(JSON.parse(PT.data.get('preferences')).speed,18);
 const stat=PT.nodes.statCard;
 assert.equal(stat.hidden,false);
 console.log('Pass: accuracy-first stat cards, streaks and clean runs, 90% star rule intact, WPM secondary in results and reports, dashboard WPM, pace suggestion default, manual pace in Options');
}
// Version in About and the one-time pace reset note for a bad saved pace from the old bug.
{
 const version=JSON.parse(readFileSync('desktop/package.json','utf8')).version;
 assert.equal(game.match(/const GAME_VERSION='([^']+)'/)?.[1],version,'game version matches desktop/package.json');
 const B=m2boot({'preferences':JSON.stringify({speed:null,hands:true})});
 assert.equal(B.nodes.heading.textContent,'Typing pace reset','bad saved pace shows the reset note');
 assert(B.nodes.copy.textContent.includes('reset to 6 WPM')&&B.nodes.copy.textContent.includes('Options → Typing pace'),B.nodes.copy.textContent);
 assert.equal(B.nodes.statCard.hidden,true,'reset note has no stat card');
 assert.equal(B.run('pace()'),6,'bad saved pace loads at 6 WPM');
 const healed=JSON.parse(B.data.get('preferences'));
 assert.equal(healed.speed,6,'bad saved pace is saved as 6 WPM');
 assert.equal(healed.hands,true,'other saved preferences stay');
 assert.deepEqual(B.nodes.opts.children.map(b=>b.textContent),['Got it','Typing pace…']);
 assert.equal(B.nodes.__focused,B.nodes.opts.children[0],'Got it has default focus');
 B.nodes.opts.children[1].onclick();
 assert.equal(B.nodes.heading.textContent,'Typing pace');
 B.nodes.opts.children.find(b=>b.textContent==='24 WPM').onclick();
 assert.equal(JSON.parse(B.data.get('preferences')).speed,24,'the note opens Typing pace and saves the new choice');
 const C=m2boot({'preferences':JSON.stringify({speed:24,hands:true})});
 assert(!C.nodes.panel.open,'no reset note for a valid saved pace');
 const D=m2boot({'preferences':JSON.stringify({hands:true})});
 assert(!D.nodes.panel.open,'no reset note when no pace was saved');
 D.run('showTitle();aboutGame()');
 assert.equal(D.nodes.heading.textContent,'About Chezburber and the Lost Keys');
 assert(D.nodes.copy.textContent.startsWith('Version '+version+'.'),D.nodes.copy.textContent.slice(0,80));
 // A second player with a bad saved pace gets the note on boot, and Got it reopens the player chooser.
 const P=m2boot({'lostkeys.players.1':JSON.stringify({active:'original',list:[{id:'original',name:'Alex'},{id:'px1',name:'Sam'}]}),'preferences':JSON.stringify({speed:null})});
 assert.equal(P.nodes.heading.textContent,'Typing pace reset','bad pace on a multi-player boot shows the note');
 P.nodes.opts.children[0].onclick();
 assert.equal(P.nodes.heading.textContent,'Who’s playing?','Got it reopens the player chooser');
 assert.equal(JSON.parse(P.data.get('preferences')).speed,6);
 console.log('Pass: version in About and one-time pace reset note heals a bad saved pace to 6 WPM without touching other preferences');
}
// Extras: letter-friendly font and left-handed mirrored finger guide, per profile and persisted.
{
 const txtOf=el=>[el.textContent||'',...(el.children||[]).map(txtOf)].join(' ');
 assert(html.includes('body.easyread')&&html.includes('data-mirrored'),'easy-read and mirrored guide styles exist');
 const U=m2boot();
 U.run(`$('speed').value='12';optionsMenu()`);
 const fontBtn=()=>U.nodes.opts.children.find(b=>b.textContent==='Letter-friendly font');
 const guideBtn=()=>U.nodes.opts.children.find(b=>b.textContent==='Left-handed finger guide');
 assert(fontBtn()&&guideBtn(),'Options has font and finger-guide toggles');
 assert(txtOf(fontBtn()).includes('Off · standard font'),txtOf(fontBtn()));
 assert(txtOf(guideBtn()).includes('Off · standard guide'),txtOf(guideBtn()));
 fontBtn().onclick();
 assert(U.run('easyFont===true'),'font toggle on');
 assert(U.run(`document.body.classList.contains('easyread')`),'easyread class on body');
 assert.equal(JSON.parse(U.data.get('preferences')).easyFont,true,'font preference saved');
 assert(txtOf(fontBtn()).includes('On · easier letter shapes'),txtOf(fontBtn()),'Options reopens with font On');
 assert.equal(U.nodes.heading.textContent,'Options');
 guideBtn().onclick();
 assert(U.run('guideLeft===true'),'guide mirror toggle on');
 assert.equal(JSON.parse(U.data.get('preferences')).guideLeft,true,'guide preference saved');
 assert(txtOf(guideBtn()).includes('On · guide mirrored'),txtOf(guideBtn()));
 U.run(`$('panel').close();reset(true,0);board()`);
 const mir=U.nodes.guide.innerHTML;
 assert(mir.includes('data-mirrored="left"'),'mirrored guide marker');
 assert(mir.includes('class="cue" d="M 323 21'),'active F finger mirrors to the right side: '+mir.slice(0,500));
 U.run(`setGuideLeft(false);board()`);
 const norm=U.nodes.guide.innerHTML;
 assert(!norm.includes('data-mirrored="left"'));
 assert(norm.includes('class="cue" d="M 123 21'),'standard F finger stays on the left side');
 assert.notEqual(mir,norm);
 U.run(`$('panel').close();showTitle();optionsMenu()`);
 fontBtn().onclick();
 assert(U.run('easyFont===false')&&!U.run(`document.body.classList.contains('easyread')`),'font toggle off');
 assert.equal(JSON.parse(U.data.get('preferences')).easyFont,false);
 // Per-profile persistence: a second player's saved preferences load at boot without touching Player 1.
 const P=m2boot({'lostkeys.players.1':JSON.stringify({active:'px1',list:[{id:'original',name:'Alex'},{id:'px1',name:'Sam'}]}),'lostkeys.px1.preferences':JSON.stringify({speed:18,hands:true,easyFont:true,guideLeft:true})});
 assert(P.run('easyFont===true&&guideLeft===true'),'second profile loads its own font and guide prefs');
 assert(P.run(`document.body.classList.contains('easyread')`));
 P.run(`reset(true,0);board()`);
 assert(P.nodes.guide.innerHTML.includes('data-mirrored="left"'));
 assert(P.data.get('preferences')===undefined,'Player 1 preferences stay separate');
 const O=m2boot();
 assert(O.run('easyFont===false&&guideLeft===false'),'default profile has standard font and guide');
 assert(!O.run(`document.body.classList.contains('easyread')`));
 // Export keeps the new preference fields and import rejects non-boolean values.
 const EX=m2boot({'preferences':JSON.stringify({speed:18,hands:true,easyFont:true,guideLeft:true})});
 const exp=JSON.parse(EX.run('players.exportData()'));
 assert.deepEqual(exp.saved.preferences,{speed:18,hands:true,easyFont:true,guideLeft:true});
 const bad=JSON.parse(JSON.stringify(exp));bad.saved.preferences.easyFont='yes';
 assert.equal(EX.run('players.importData('+JSON.stringify(JSON.stringify(bad))+')'),false,'import rejects a non-boolean font prefs value');
 console.log('Pass: letter-friendly font and left-handed mirrored finger guide are in Options, saved per profile, reload on boot, export/import and stay separate between profiles');
}
