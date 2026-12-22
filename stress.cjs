// Stress and fuzz checks: corrupt saves, long sessions, storage failures, many players, date rollover and import fuzz.
const {readFileSync}=require('fs'),vm=require('vm'),assert=require('assert');
const noop=()=>{},els={};
function element(tag){return {tagName:String(tag||'').toUpperCase(),style:{setProperty:noop},children:[],value:'6',clientHeight:85,scrollTop:0,getBoundingClientRect:()=>({width:390,height:220,left:0,top:0}),getContext(){return new Proxy({canvas:this,measureText:t=>({width:String(t||'').length*8}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(a,k)=>a[k]||noop})},getAttribute(k){return this[k]},setAttribute(k,v){this[k]=v},addEventListener:noop,removeEventListener:noop,prepend(...items){this.children.unshift(...items);this.firstChild=this.children[0]},append(...items){this.children.push(...items);this.firstChild=this.children[0]},replaceChildren(...items){this.children=[...items];this.firstChild=this.children[0]??null},querySelector:noop,showModal(){this.open=true},close(){this.open=false}}}
const document={getElementById:id=>els[id]??=element(),addEventListener:noop,createElement:element};
const html=readFileSync('LostKeys.html','utf8');
const game=html.split('<script>').slice(1).map(v=>v.split('</script>')[0]).join('\n');
function storageMock(seed={}){
 const data=new Map(Object.entries(seed));let blocked=false;
 return {data,setBlocked(v){blocked=v},getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error('blocked');data.set(k,String(v))},removeItem:k=>data.delete(k),get length(){return data.size},key:i=>[...data.keys()][i]??null};
}
function makeBoot(seed={},extra={}){
 const st=extra.localStorage||storageMock(seed),session=extra.sessionStorage||storageMock();
 const cls=new Set(),body={append:noop,classList:{add(...c){c.forEach(x=>cls.add(x))},remove(...c){c.forEach(x=>cls.delete(x))},contains:c=>cls.has(c)}};
 const make=()=>{const el=element();el.focus=()=>{nodes.__focused=el};return el};
 const nodes={},page={...document,getElementById:id=>nodes[id]??=make(),createElement(tag){const el=document.createElement(tag);el.focus=()=>{nodes.__focused=el};return el},body};
 let loads=0;
 const context=vm.createContext({document:page,performance:{now:()=>0},console,localStorage:st,sessionStorage:session,location:{reload:()=>{loads++}},ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:390,requestAnimationFrame:noop,...extra});
 vm.runInContext(game,context);
 const ctx={run:code=>vm.runInContext(code,context),nodes,data:st.data,st,get loads(){return loads},close(){nodes.panel?.close()}};
 ctx.txtOf=el=>[el.textContent||'',...(el.children||[]).map(ctx.txtOf)].join(' ');
 ctx.heading=()=>nodes.heading?.textContent;
 ctx.findButton=label=>[...(nodes.opts?.children||[])].find(b=>typeof b.onclick==='function'&&String(b.textContent).startsWith(label));
 return ctx;
}
function fillSetup(ctx,pin='2468'){const f=ctx.nodes.opts.children[0];f.children[0].value=pin;f.children[1].value=pin;f.onsubmit({preventDefault(){}})}
function fillUnlock(ctx,pin='2468'){const f=ctx.nodes.opts.children[0];f.children[0].value=pin;f.onsubmit({preventDefault(){}})}
const results=[];
function ok(name,fn){try{fn();results.push('Pass: '+name)}catch(e){console.error('FAIL:',name,'-',e&&e.stack||e);process.exitCode=1}}
// 1. Corrupt, empty, oversized and wrongly typed saved values must never crash startup or core screens.
ok('corrupt saves stay safe across boot, menus, reports, rewards, kingdom and practice',()=>{
 const keys=['lostkeys1','lostkeysMusic','preferences','voice.1','tutor.1','lostkeys.rewards.1','lostkeys.kingdom.1','lostkeys.workshop.1','lostkeys.players.1','lostkeys.parent.pin.1','lostkeys.classroom.1'];
 const values=['{bad json','null','true','0','""','[]','{}','{"keys":[],"best":[],"history":[],"next":0,"seconds":-1}','{"keys":"abc","best":{},"history":[],"next":0}','{"keys":{"a":{"hits":-1,"total":"x","recent":"no","delay":null,"samples":0}},"best":{},"history":[],"next":0}',
  '{"columns":["x"],"letters":-5}','{"wardrobe":[],"season":"monsoon","treasures":[],"daily":5,"claimed":{}}','{"v":1,"salt":"xyz","iters":0,"hash":"abc"}','{"active":"ghost","list":[{"id":"bad id","name":5}]}','{"username":"x"}','{"0":999,"hero":77}'];
 let runs=0,errors=[];
 for(const key of keys)for(const val of values){
  runs++;
  try{
   const ctx=makeBoot({[key]:val});
   const ops=['showTitle()','optionsMenu()','$("panel").close()','crew()','$("panel").close()','map()','$("panel").close()','tutor.menu()','$("panel").close()','tutor.report()','$("panel").close()','rewards.open()','$("panel").close()','kingdom.open()','kingdom.close()','reset(true,0)','press("x")','press("f")','tutor.start(0)','press("x")','press(text()[0]||"a")','$("panel").close()','training=true;step=6;tutor.today()','$("panel").close()','guard.classroom()'];
   for(const code of ops){try{ctx.run(code)}catch(e){errors.push(key+'='+val.slice(0,30)+' :: '+code+' :: '+e.message);break}}
  }catch(e){errors.push(key+'='+val.slice(0,30)+' :: BOOT :: '+e.message)}
 }
 assert.equal(errors.length,0,'crashes on corrupt saves:\n'+errors.slice(0,12).join('\n'));
 assert(runs>150);
});
// 2. Long sessions cap history and keep export/import valid.
ok('long reward history and repeated practice stay within export limits',()=>{
 let now=Date.parse('2025-01-01T10:00:00Z');
 class Clock extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
 // Deterministic day rollover using a controllable clock in the VM.
 const clockCtx=makeBoot({}, {Date:Clock});
 const start=Date.parse('2025-01-01T10:00:00Z');
 for(let day=0;day<650;day++){
  now=start+day*86400000;
  clockCtx.run('{const g=rewards.ensureDaily();g.keys=g.target-1;rewards.progress(true)}');
  if(day%50===0)clockCtx.run('rewards.claim("bonus-"+rewards.claimed().length)');
 }
 const claimed=clockCtx.run('rewards.claimed()');
 assert(claimed.length<=500,'claimed reward history capped before storage limits: '+claimed.length);
 const exported=clockCtx.run('players.exportData()');
 assert(exported.length<131072,'export stays under the import size limit: '+exported.length);
 const fresh=makeBoot();
 assert.equal(fresh.run('players.importData('+JSON.stringify(exported)+')'),true,'own export still validates: '+fresh.nodes.copy.textContent);
 assert(fresh.heading()==='Import player');
 assert.equal(fresh.run('players.importData('+JSON.stringify(exported)+')'),true);
 // Repeated completed lessons cap the result history and key samples stay finite.
 const P=makeBoot();
 P.run('tutor.start(0)');
 for(let i=0;i<90;i++){
  P.run('tutor.start(0)');
  for(const k of P.run('text()'))P.run('tick(last+300);press('+JSON.stringify(k)+')');
  P.close();
 }
 assert(P.run('tutor.report()'));P.close();
 const saved=JSON.parse(P.data.get('tutor.1'));
 assert(saved.history.length<=60,'result history capped: '+saved.history.length);
 assert(saved.keys.a.total>0&&Number.isFinite(saved.keys.a.delay));
 assert(P.run('players.exportData()').length<131072);
});
// 3. Blocked localStorage and quota errors must not crash the game or authorize protected actions.
ok('blocked storage fails soft for play and closed for PIN gates',()=>{
 const blocked={getItem(){throw Error('denied')},setItem(){throw Error('denied')},removeItem(){throw Error('denied')},get length(){throw Error('denied')},key(){throw Error('denied')}};
 let errors=[];
 try{
  const ctx=makeBoot({}, {localStorage:blocked,sessionStorage:blocked});
  for(const code of ['showTitle()','optionsMenu()','$("panel").close()','tutor.today()','press("x");press("f")','$("panel").close()','tutor.menu()','$("panel").close()','tutor.report()','$("panel").close()','rewards.open()','$("panel").close()','kingdom.open();kingdom.close()','guard.adultControls()','$("panel").close()']){
   try{ctx.run(code)}catch(e){errors.push(code+' :: '+e.message)}
  }
  // PIN setup cannot be saved, so no protected view opens.
  ctx.run('optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Parent dashboard")).onclick()');
  assert.equal(ctx.heading(),'Create a parent PIN');
  fillSetup(ctx,'2468');
  assert.equal(ctx.nodes.copy.textContent,'Could not save the PIN. Check browser storage.');
  assert(!ctx.nodes.heading.textContent.includes('dashboard'));
 }catch(e){errors.push('boot :: '+e.message)}
 assert.equal(errors.length,0,errors.join('\n'));
});
// 4. Many players, dashboard with PIN, deletion of one player and erase-all isolation.
ok('forty-player dashboard, deletion and erase-all stay isolated',()=>{
 const list=[{id:'original',name:'Player 1'}],seed={};
 for(let i=1;i<40;i++){const id='p'+i;list.push({id,name:'Student '+String(i).padStart(2,'0')});seed['lostkeys.'+id+'.tutor.1']=JSON.stringify({keys:{},pairs:{},history:[],next:0,best:{},seconds:i});seed['lostkeys.'+id+'.lostkeys1']=JSON.stringify({0:80+i%20});seed['keep.'+id]='untouched'}
 seed['lostkeys.players.1']=JSON.stringify({active:'original',list});seed['tutor.1']=JSON.stringify({keys:{},pairs:{},history:[],next:0,best:{},seconds:1});seed['lostkeys1']='{"0":90}';seed['unrelated']='keep';
 const ctx=makeBoot(seed);
 ctx.run('tutor.dashboard()');fillSetup(ctx,'2468');
 assert.equal(ctx.heading(),'Parent dashboard');
 const txt=ctx.txtOf(ctx.nodes.opts.children[0]);
 assert(txt.includes('Student 01')&&txt.includes('Student 39'),'all players listed');
 assert(txt.includes('Player 1 · 0/21 stars')&&txt.includes('Student 39 · 0/21 stars'),txt.slice(0,500));
 ctx.close();
 // Open a later player's report from the dashboard and confirm it is read only.
 ctx.run('tutor.dashboard()');fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Parent dashboard');
 ctx.findButton('Student 39').onclick();assert.equal(ctx.heading(),'Student 39 · Progress');assert(ctx.nodes.copy.textContent.includes('Read only'));ctx.close();
 // Delete one student through the PIN-gated list.
 ctx.run('players.deleteList()');fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Delete a player or saved data');
 ctx.findButton('Delete Student 39').onclick();ctx.findButton('Delete Student 39').onclick();
 assert.equal(ctx.data.get('lostkeys.p39.tutor.1'),undefined);assert.equal(ctx.data.get('lostkeys.p39.lostkeys1'),undefined);
 assert.equal(ctx.data.get('keep.p39'),'untouched');assert.equal(ctx.data.get('tutor.1'),seed['tutor.1']);
 assert(JSON.parse(ctx.data.get('lostkeys.players.1')).list.length===39);
 // Erase all keeps PIN and unrelated keys.
 ctx.run('players.deleteList()');fillUnlock(ctx,'2468');ctx.findButton('Erase all players').onclick();
 ctx.nodes.opts.children.find(b=>b.textContent==='Erase everything').onclick();
 assert.equal(ctx.data.get('lostkeys.p39.lostkeys1'),undefined);assert.equal(ctx.data.get('lostkeys1'),undefined);assert.equal(ctx.data.get('unrelated'),'keep');
 assert(ctx.data.has('lostkeys.parent.pin.1'));
 assert(![...ctx.data.keys()].some(k=>/^lostkeys\.p\d+\./.test(k)),'student keys erased');
});
// 4b. Corrupt non-active saves cannot crash the dashboard or reports, and damaged saves still export and re-import.
ok('corrupt other-player saves stay safe in dashboard, reports and export',()=>{
 const dir=JSON.stringify({active:'original',list:[{id:'original',name:'Alex'},{id:'pkid',name:'Sam'}]});
 const corruptTutors=['{"keys":{"a":5},"best":{},"history":[]}','{"keys":{"a":{"hits":"x","total":-2,"recent":"no","delay":null,"samples":0}},"pairs":{"zzz":5},"history":"bad","best":{"99":150},"seconds":-5,"pace":[],"tips":[],"mastery":{"a":5},"junk":1}','{bad json','[]'];
 for(const badTutor of corruptTutors){
  let parsedTutor=null;try{parsedTutor=JSON.parse(badTutor)}catch{}
  const seed={'lostkeys.players.1':dir,'lostkeys1':'{"0":90,"junk":1,"hero":99}',
   'tutor.1':'{"keys":{"a":{"hits":1,"total":2,"recent":[1,0],"delay":1,"samples":1,"junk":1}},"best":{"0":90,"99":150},"history":[{"title":"x","accuracy":95,"speed":null,"win":true,"date":1,"junk":1}],"next":1,"seconds":5,"junk":1}',
   'lostkeys.pkid.tutor.1':badTutor,'lostkeys.pkid.lostkeys1':'{"0":88,"junk":1,"2":"bad"}',
   'lostkeys.pkid.lostkeys.rewards.1':JSON.stringify({wardrobe:'banana',season:'monsoon',reduced:'yes',treasures:{a:true,b:'no'},daily:{date:'bad'},claimed:Array.from({length:600},(_,i)=>'c'+i),junk:1}),
   'lostkeys.pkid.lostkeys.workshop.1':JSON.stringify({'0':{finished:'yes','120':{keys:30,accuracy:98,wpm:40,junk:1},'180':{keys:-1,accuracy:'x',wpm:0}},'9':{},junk:1}),
   'lostkeys.pkid.lostkeys.kingdom.1':JSON.stringify({letters:-4,school:'no',columns:[['x',1,2]],junk:1}),
   'lostkeys.pkid.voice.1':JSON.stringify({volume:999,mute:'no',junk:1}),
   'lostkeys.pkid.preferences':JSON.stringify({speed:999,hands:'yes',junk:1}),
   'lostkeys.pkid.lostkeys.workshop.1.extra':'x'};
  const ctx=makeBoot(seed);
  ctx.run('tutor.dashboard()');fillSetup(ctx,'2468');
  assert.equal(ctx.heading(),'Parent dashboard');
  const txt=ctx.txtOf(ctx.nodes.opts.children[0]);
  assert(txt.includes('Sam')&&txt.includes('Alex'),'dashboard lists both players with corrupt saves');
  ctx.findButton('Sam').onclick();assert.equal(ctx.heading(),'Sam · Progress');assert(ctx.nodes.copy.textContent.includes('Read only'));ctx.close();
  for(const id of ['pkid','original']){
   const exported=ctx.run('players.exportData('+JSON.stringify(id)+')');
   assert(exported.length<131072);
   const fresh=makeBoot();
   assert.equal(fresh.run('players.importData('+JSON.stringify(exported)+')'),true,'own damaged save still imports: '+fresh.nodes.copy?.textContent);
   fresh.nodes.opts.children[0].onclick();
   assert.equal(JSON.parse(fresh.data.get('lostkeys.players.1')).list.length,2);
   const saved=JSON.parse(fresh.data.get('lostkeys.players.1')).list[1].id;
   if(id==='original'||(parsedTutor&&typeof parsedTutor==='object'&&!Array.isArray(parsedTutor)))assert(fresh.data.has('lostkeys.'+saved+'.tutor.1'),'repaired tutor saves on import for '+id);
   else assert(!fresh.data.has('lostkeys.'+saved+'.tutor.1'),'unreadable tutor field is left out instead of blocking import');
  }
 }
});
// 5. Random invalid imports are rejected without touching the player list; export/import round-trip survives.
ok('import fuzz rejects malformed payloads without writes',()=>{
 const ctx=makeBoot({'lostkeys.players.1':JSON.stringify({active:'original',list:[{id:'original',name:'Alpha'}]}),'lostkeys1':'{"0":94}','lostkeys.rewards.1':JSON.stringify({wardrobe:'hat',season:'winter',reduced:false,treasures:{},daily:null,claimed:[]}),'lostkeys.workshop.1':JSON.stringify({'0':{finished:true,'120':{keys:30,accuracy:98,wpm:40}}}),'lostkeys.kingdom.1':JSON.stringify({letters:10,school:false,columns:Array.from({length:81},()=>[])}),'tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:1,best:{0:94},seconds:12,pace:{},tips:{}}),'voice.1':JSON.stringify({volume:70,mute:false})});
 const valid=JSON.parse(ctx.run('players.exportData()'));
 let accepted=0;
 for(let i=0;i<250;i++){
  const p=JSON.parse(JSON.stringify(valid));
  const mode=i%8;
  if(mode===0)p.version=2;
  else if(mode===1)p.saved['tutor.1']={keys:{},history:'bad',next:0,best:{},seconds:1};
  else if(mode===2)p.saved['lostkeys.kingdom.1']={letters:1,school:false,columns:[]};
  else if(mode===3)p.saved['lostkeys.rewards.1'].claimed=['x'.repeat(60)];
  else if(mode===4)p.saved['lostkeys.workshop.1']={'0':{finished:'yes'}};
  else if(mode===5)p.extra={};
  else if(mode===6)p.name='x'.repeat(30);
  else p.saved['voice.1']={volume:300,mute:false};
  const before=ctx.data.get('lostkeys.players.1')||null;
  const beforeSize=ctx.data.size;
  const r=ctx.run('players.importData('+JSON.stringify(JSON.stringify(p))+')');
  if(r){accepted++;ctx.run('$("panel").close()');continue}
  assert.equal(ctx.data.get('lostkeys.players.1')||null,before);
  assert.equal(ctx.data.size,beforeSize,'rejected import writes nothing');
 }
 assert.equal(accepted,0,'all malformed imports rejected');
 // Prototype pollution keys are rejected too.
 const polluted=JSON.parse(JSON.stringify(valid));const s=JSON.stringify(polluted).replace('"format":"lostkeys-player"','"format":"lostkeys-player","__proto__":{"polluted":true}');
 assert.equal(ctx.run('players.importData('+JSON.stringify(s)+')'),false);
 assert.equal(ctx.run('({}).polluted'),undefined);
 const fresh=makeBoot();
 assert.equal(fresh.run('players.importData('+JSON.stringify(JSON.stringify(valid))+')'),true);
 fresh.nodes.opts.children[0].onclick();
 assert.equal(JSON.parse(fresh.data.get('lostkeys.players.1')).list.length,2);
 assert(fresh.data.has('lostkeys.'+JSON.parse(fresh.data.get('lostkeys.players.1')).list[1].id+'.tutor.1'));
});
// 6. Rapid menu/navigation stress: no exceptions and dialogs remain consistent.
ok('rapid dialog churn and gameplay input stay stable',()=>{
 const ctx=makeBoot();
 const ms=Date.now();
 let steps=0;
 for(let i=0;i<150;i++){
  ctx.run('showTitle();optionsMenu()');steps++;ctx.close();
  ctx.run('map()');steps++;ctx.close();
  ctx.run('crew()');steps++;ctx.close();
  ctx.run('tutor.menu()');steps++;ctx.close();
  ctx.run('tutor.report()');steps++;ctx.close();
  ctx.run('rewards.open()');steps++;ctx.close();
  ctx.run('kingdom.open()');steps++;ctx.run('kingdom.close()');steps++;
  ctx.run('reset(true,0)');steps++;
  for(let j=0;j<20;j++){ctx.run('press("f");press("x");tick(last+200)');steps+=3}
  ctx.run('if($("panel").open)$("panel").close()');
 }
 ctx.run('reset(true,0)');
 assert(ctx.run('Number.isFinite(n)&&Number.isFinite(attempts)&&Number.isFinite(t)'));
 const elapsed=Date.now()-ms;
 assert(elapsed<15000,'churn stress stays responsive: '+elapsed+'ms for '+steps+' steps');
 console.log('  stress timing: '+steps+' steps in '+elapsed+'ms');
});
for(const line of results)console.log(line);
if(process.exitCode)process.exit(process.exitCode);
