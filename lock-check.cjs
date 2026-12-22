// Regression checks for the parent PIN lock, analytics/data deletion gate and Classroom edition boundary.
const {readFileSync}=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const noop=()=>{},els={};
function element(){return {style:{setProperty:noop},children:[],value:'6',getBoundingClientRect:()=>({width:390,height:220,left:0,top:0}),getContext(){return new Proxy({canvas:this,createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(a,k)=>a[k]||noop})},getAttribute(k){return this[k]},setAttribute(k,v){this[k]=v},prepend(...items){this.children.unshift(...items);this.firstChild=this.children[0]},append(...items){this.children.push(...items);this.firstChild=this.children[0]},replaceChildren(...items){this.children=[...items];this.firstChild=this.children[0]??null},querySelector:noop,showModal(){this.open=true},close(){this.open=false}}}
const document={getElementById:id=>els[id]??=element(),addEventListener:noop,createElement:element};
const html=readFileSync('LostKeys.html','utf8');
const srcHtml=readFileSync('index.html','utf8');
const game=html.split('<script>').slice(1).map(v=>v.split('</script>')[0]).join('\n');
assert(srcHtml.includes('<script src="guard.js"></script>'));
assert(srcHtml.indexOf('src="guard.js"')<srcHtml.indexOf('src="profiles.js"'),'guard loads before profiles');
assert(html.includes('const guard=')&&html.includes("Classroom edition · "),'guard and owner controls are in the built game');
assert(html.includes("guard.authorize('Parent dashboard'")&&html.includes("guard.authorize('Delete saved data'")&&html.includes("guard.authorize('Player report'"),'protected entry points are gated');
assert(!/Classroom edition/.test(srcHtml.replace(/<script[\s\S]*?<\/script>/g,'')),'no classroom label in the Home page markup');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
function expectedHash(pin,rec){let h=sha(rec.salt+'|'+pin);for(let i=1;i<rec.iters;i++)h=sha(h+rec.salt+'|'+pin);return h}
function hexOf(n){return Math.floor(Math.random()*16).toString(16)}
function pinRecord(pin){const salt=Array.from({length:32},hexOf).join(''),iters=1200;const h=(()=>{let x=sha(salt+'|'+pin);for(let i=1;i<iters;i++)x=sha(x+salt+'|'+pin);return x})();return JSON.stringify({v:1,salt,iters,hash:h})}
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
 const context=vm.createContext({document:page,performance:{now:()=>0},assert,localStorage:st,sessionStorage:session,location:{reload:()=>{loads++}},ResizeObserver:class{observe(){}},devicePixelRatio:1,innerWidth:390,requestAnimationFrame:noop,...extra});
 vm.runInContext(game,context);
 const ctx={run:code=>vm.runInContext(code,context),nodes,data:st.data,st,get loads(){return loads},close(){nodes.panel?.close()}};
 ctx.txtOf=el=>[el.textContent||'',...(el.children||[]).map(ctx.txtOf)].join(' ');
 ctx.heading=()=>nodes.heading.textContent;
 ctx.buttons=()=>[...(nodes.opts?.children||[])];
 ctx.findButton=label=>ctx.buttons().find(b=>typeof b.onclick==='function'&&String(b.textContent).startsWith(label));
 return ctx;
}
function fillSetup(ctx,pin,confirm=pin){const form=ctx.nodes.opts.children[0];assert(form&&form.onsubmit,'PIN setup form');assert.equal(form.children.length,4,'setup has PIN, confirm and two buttons');form.children[0].value=pin;form.children[1].value=confirm;form.onsubmit({preventDefault(){}})}
function fillUnlock(ctx,pin){const form=ctx.nodes.opts.children[0];assert(form&&form.onsubmit,'PIN unlock form');assert.equal(form.children.length,3,'unlock has PIN and two buttons');form.children[0].value=pin;form.onsubmit({preventDefault(){}})}
function setupPin(ctx,pin='2468'){
 ctx.run('guard.authorize("Parent dashboard",()=>{})');
 assert.equal(ctx.heading(),'Create a parent PIN');
 fillSetup(ctx,pin);
 assert(ctx.data.has('lostkeys.parent.pin.1'),'PIN saved');
 assert.equal(ctx.nodes.panel.open,false,'PIN dialog closes after setup');
 ctx.close();
}
function unlock(ctx,pin='2468'){
 assert.equal(ctx.heading(),'Parent PIN');
 fillUnlock(ctx,pin);
}
function assertAnalytics(ctx,keys,msg){
 for(const [k,v] of Object.entries(keys))assert.equal(ctx.data.get(k),v,msg+' '+k)
}
// 1. Clean install: family Home shows generic Adult controls; dashboard and delete are PIN-gated from every entry point.
{
 const ctx=makeBoot();
 assert.equal(ctx.run('guard.classroom()'),false);
 ctx.run('optionsMenu()');
 assert.equal(ctx.run('typeof guard.setClassroom'),'undefined','classroom switch is not exposed outside the PIN-gated owner panel');
 const labels=ctx.buttons().map(b=>String(b.textContent));
 assert(labels.some(x=>x.startsWith('Adult controls')),'generic adult entry');
 assert(labels.some(x=>x.startsWith('Parent dashboard'))&&labels.some(x=>x.startsWith('Delete player or saved data')),'family options have PIN-gated actions');
 assert(!labels.some(x=>/Classroom/i.test(x)),'no classroom labels on Home before owner unlock');
 ctx.close();
 ctx.run('showTitle();$("titleMenu").children.find(b=>b.textContent.includes("About")).onclick()');
 assert(!/classroom/i.test(ctx.nodes.heading.textContent+' '+ctx.nodes.copy.textContent));ctx.close();
 ctx.run('showTitle();$("titleMenu").children.find(b=>b.textContent.includes("Players")).onclick()');
 assert(!/classroom/i.test(ctx.txtOf(ctx.nodes.opts)));ctx.close();
 // Cancel leaves no PIN and no dashboard.
 ctx.run('optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Parent dashboard")).onclick()');
 assert.equal(ctx.heading(),'Create a parent PIN');
 assert(ctx.nodes.opts.children[0].children[0].type==='password');
 fillSetup(ctx,'12','12');assert.equal(ctx.nodes.copy.textContent,'Use 4 to 8 digits.');
 fillSetup(ctx,'abcd','abcd');assert.equal(ctx.nodes.copy.textContent,'Use 4 to 8 digits.');
 fillSetup(ctx,'123456789','123456789');assert.equal(ctx.nodes.copy.textContent,'Use 4 to 8 digits.');
 fillSetup(ctx,'2468','1357');assert.equal(ctx.nodes.copy.textContent,'The PINs do not match. Try again.');
 assert(!ctx.data.has('lostkeys.parent.pin.1'));
 const cancel=ctx.nodes.opts.children[0].children[3];cancel.onclick();
 assert.equal(ctx.nodes.panel.open,false);assert(!ctx.data.has('lostkeys.parent.pin.1'));
 // Setup succeeds, opens the dashboard, and stores only a salted hash.
 ctx.run('optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Parent dashboard")).onclick()');
 fillSetup(ctx,'2468');
 assert.equal(ctx.heading(),'Parent dashboard');
 const rec=JSON.parse(ctx.data.get('lostkeys.parent.pin.1'));
 assert.equal(rec.v,1);assert.equal(rec.salt.length,32);assert.equal(rec.iters,1200);assert.equal(rec.hash,expectedHash('2468',rec));
 assert(!ctx.data.get('lostkeys.parent.pin.1').includes('2468'),'PIN not in plain text');
 assert(ctx.txtOf(ctx.nodes.opts.children[0]).includes('Player 1 · 0/21 stars'),'dashboard content shown');
 ctx.close();
 // Lessons map -> Parent dashboard asks for the PIN.
 ctx.run('map();[...$("opts").children].find(b=>b.textContent.startsWith("Parent dashboard")).onclick()');
 assert.equal(ctx.heading(),'Parent PIN');assert.equal(ctx.nodes.copy.textContent,'Enter the parent PIN to open the Parent dashboard.');
 fillUnlock(ctx,'0000');assert.equal(ctx.nodes.copy.textContent,'That PIN is not right. Try again.');assert.equal(ctx.heading(),'Parent PIN');
 assert.equal(ctx.nodes.opts.children[0].children[0].value,'','wrong PIN clears the box');
 fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Parent dashboard');ctx.close();
 // Practice menu -> Parent dashboard asks again (no persistent unlock).
 ctx.run('tutor.menu();[...$("opts").children].find(b=>b.textContent.startsWith("Parent dashboard")).onclick()');
 assert.equal(ctx.heading(),'Parent PIN');fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Parent dashboard');ctx.close();
 // Direct call with a made-up token is rejected; direct call without token asks for PIN.
 ctx.run('tutor.dashboard("owner-fake")');assert.equal(ctx.heading(),'Parent PIN');
 ctx.nodes.opts.children[0].children[2].onclick();assert.equal(ctx.nodes.panel.open,false);
 // Parent PIN is not in exports, and an import cannot plant one.
 ctx.run('players.menu();[...$("opts").children].find(b=>b.textContent.startsWith("Export Player 1")).onclick()');
 const exported=ctx.run('players.exportData()');
 assert(!exported.includes('lostkeys.parent.pin.1')&&!exported.includes('lostkeys.classroom.1')&&!exported.includes('2468'));
 const forged=JSON.parse(exported);forged.saved['lostkeys.parent.pin.1']={v:1};
 assert.equal(ctx.run('players.importData('+JSON.stringify(JSON.stringify(forged))+')'),false);
 assert(ctx.nodes.copy.textContent.includes('unexpected save field'));
}
// 2. Wrong PINs and lockout persist across reload; tokens expire after five minutes.
{
 let now=Date.parse('2026-12-22T10:00:00Z');
 class Clock extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
 const st=storageMock();
 const ctx=makeBoot({}, {Date:Clock, localStorage:st});
 setupPin(ctx);
 for(let i=0;i<2;i++){ctx.run('tutor.dashboard()');assert.equal(ctx.heading(),'Parent PIN');fillUnlock(ctx,'1111')}
 assert.equal(JSON.parse(st.data.get('lostkeys.parent.lock.1')).fails,2,'wrong tries stored');
 const ctxB=makeBoot({}, {Date:Clock, localStorage:st});
 for(let i=0;i<3;i++){ctxB.run('tutor.dashboard()');assert.equal(ctxB.heading(),'Parent PIN');fillUnlock(ctxB,'1111')}
 assert(ctxB.nodes.copy.textContent.includes('Wait 20 seconds'),ctxB.nodes.copy.textContent);
 // Reload during the wait: the lock survives and the correct PIN stays blocked.
 const ctxC=makeBoot({}, {Date:Clock, localStorage:st});
 ctxC.run('tutor.dashboard()');assert.equal(ctxC.heading(),'Parent PIN');
 fillUnlock(ctxC,'2468');assert.equal(ctxC.heading(),'Parent PIN','correct PIN is blocked during the wait after reload');
 assert(ctxC.nodes.copy.textContent.includes('Wait'),ctxC.nodes.copy.textContent);
 now+=21000;
 fillUnlock(ctxC,'2468');assert.equal(ctxC.heading(),'Parent dashboard','correct PIN works after the wait');
 assert(!st.data.has('lostkeys.parent.lock.1'),'successful unlock clears the lock record');
 // Owner token is valid just before five minutes and rejected after.
 ctxC.close();
 ctxC.run('globalThis.__tok="";guard.authorize("Parent dashboard",t=>{globalThis.__tok=t})');
 assert.equal(ctxC.heading(),'Parent PIN');
 fillUnlock(ctxC,'2468');assert.equal(ctxC.nodes.panel.open,false,'owner token minted and dialog closes');
 assert.equal(ctxC.run('guard.validToken(globalThis.__tok)'),true);
 ctxC.run('tutor.dashboard(globalThis.__tok)');assert.equal(ctxC.heading(),'Parent dashboard');
 ctxC.close();
 now+=5*60*1000-1000;assert.equal(ctxC.run('guard.validToken(globalThis.__tok)'),true,'token valid before five minutes');
 now+=2000;assert.equal(ctxC.run('guard.validToken(globalThis.__tok)'),false,'owner token expires after five minutes');
 ctxC.run('tutor.dashboard(globalThis.__tok)');assert.equal(ctxC.heading(),'Parent PIN','expired token asks for the PIN');
 ctxC.close();
 // A damaged lock record fails closed for one 20 second wait, then repair allows the PIN.
 const stD=storageMock();const ctxD=makeBoot({}, {Date:Clock, localStorage:stD});setupPin(ctxD);
 stD.data.set('lostkeys.parent.lock.1','not json');
 ctxD.run('tutor.dashboard()');fillUnlock(ctxD,'2468');assert.equal(ctxD.heading(),'Parent PIN');assert(ctxD.nodes.copy.textContent.includes('Wait'));
 now+=21000;fillUnlock(ctxD,'2468');assert.equal(ctxD.heading(),'Parent dashboard');
}
// 3. Damaged PIN data fails closed; storage failure refuses to authorize or overwrite.
{
 for(const bad of ['not json',JSON.stringify({v:1,salt:'x',iters:1200,hash:'y'}),JSON.stringify({v:2,salt:'a'.repeat(32),iters:1,hash:'b'.repeat(64)})]){
  const ctx=makeBoot({'lostkeys.parent.pin.1':bad,'lostkeys1':'{"0":90}'});
  ctx.run('tutor.dashboard()');assert.equal(ctx.heading(),'Parent PIN');assert(ctx.nodes.copy.textContent.includes('damaged'));assert(!ctx.buttons().some(b=>b.onsubmit),'no setup bypass');
  ctx.nodes.opts.children[0].onclick();assert.equal(ctx.nodes.panel.open,false);
  ctx.run('players.deleteList()');assert.equal(ctx.heading(),'Parent PIN');assert(ctx.nodes.copy.textContent.includes('damaged'));
  assert.equal(ctx.data.get('lostkeys1'),'{"0":90}','data preserved');
 }
 const ctx=makeBoot({'lostkeys1':'{"0":90}'});
 ctx.run('tutor.dashboard()');assert.equal(ctx.heading(),'Create a parent PIN');
 ctx.st.setBlocked(true);fillSetup(ctx,'2468');
 assert.equal(ctx.nodes.copy.textContent,'Could not save the PIN. Check browser storage.');
 assert(!ctx.data.has('lostkeys.parent.pin.1'));assert.equal(ctx.heading(),'Create a parent PIN');
 assert.equal(ctx.data.get('lostkeys1'),'{"0":90}');
}
// 4. Deleting analytics and other player records: blocked without the right PIN, allowed with an owner token.
{
 const dir=JSON.stringify({active:'original',list:[{id:'original',name:'Alex'},{id:'pkid',name:'Sam'}]});
 const seed={'lostkeys.players.1':dir,'lostkeys1':'{"0":91,"hero":2}','tutor.1':JSON.stringify({keys:{j:{hits:4,total:5,recent:[1],delay:2,samples:1}},pairs:{},history:[],next:1,best:{0:91},seconds:40}),
  'lostkeys.pkid.lostkeys1':'{"1":88}','lostkeys.pkid.tutor.1':JSON.stringify({keys:{k:{hits:3,total:4,recent:[1],delay:2,samples:1}},pairs:{},history:[],next:2,best:{1:88},seconds:25}),'unrelated':'keep'};
 const before={...seed};
 const ctx=makeBoot(seed);
 setupPin(ctx);
 // Wrong PIN then Cancel keeps both students' analytics and saves.
 ctx.run('players.deleteList()');assert.equal(ctx.heading(),'Parent PIN');
 fillUnlock(ctx,'9999');assert.equal(ctx.heading(),'Parent PIN');
 ctx.nodes.opts.children[0].children[2].onclick();assert.equal(ctx.nodes.panel.open,false);
 assertAnalytics(ctx,before,'wrong PIN leaves data');
 // Direct call with made-up token is still gated.
 ctx.run('players.deleteList("owner-fake")');assert.equal(ctx.heading(),'Parent PIN');
 ctx.nodes.opts.children[0].children[2].onclick();
 assertAnalytics(ctx,before,'fake token leaves data');
 // Correct PIN opens the delete list; Cancel in confirmation keeps everything.
 ctx.run('players.deleteList()');fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Delete a player or saved data');
 ctx.findButton('Delete Sam').onclick();assert.equal(ctx.heading(),'Delete Sam?');
 ctx.buttons().find(b=>b.textContent==='Cancel').onclick();assert.equal(ctx.heading(),'Delete a player or saved data');
 assertAnalytics(ctx,before,'cancel leaves data');
 // Delete Sam's analytics and saves only after confirming.
 ctx.findButton('Delete Sam').onclick();ctx.buttons().find(b=>b.textContent==='Delete Sam').onclick();
 assert.equal(ctx.data.get('lostkeys.pkid.lostkeys1'),null);assert.equal(ctx.data.get('lostkeys.pkid.tutor.1'),null);
 assert.equal(ctx.data.get('lostkeys1'),before.lostkeys1);assert.equal(ctx.data.get('tutor.1'),before['tutor.1']);assert.equal(ctx.data.get('unrelated'),'keep');
 assert(ctx.data.has('lostkeys.parent.pin.1'),'PIN survives player deletion');
 // Confirm capture not exposed; only the gated deleteList entry exists.
 const api=ctx.run('Object.keys(players)');
 assert(api.includes('deleteList'));assert(!api.some(k=>/removeData|confirmDelete|confirmEraseAll|allSaveKeys/.test(k)));
}
// 5. Cross-player report needs PIN; active-player report stays free; dashboard token opens a read-only report.
{
 const dir=JSON.stringify({active:'original',list:[{id:'original',name:'Alex'},{id:'pkid',name:'Sam'}]});
 const seed={'lostkeys.players.1':dir,'lostkeys1':'{"0":91}','tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:1,best:{0:91},seconds:10}),
  'lostkeys.pkid.lostkeys1':'{"1":88}','lostkeys.pkid.tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:2,best:{1:88},seconds:20})};
 const ctx=makeBoot(seed);
 ctx.run('tutor.report()');assert.equal(ctx.heading(),'Alex · Progress');ctx.close();
 ctx.run('tutor.report("pkid")');assert.equal(ctx.heading(),'Create a parent PIN');
 fillSetup(ctx,'2468');assert.equal(ctx.heading(),'Sam · Progress');assert(ctx.nodes.copy.textContent.includes('Read only'));
 // Filter and print-close inside the read-only report stay authorized with the token.
 const filter=ctx.run(`(() => { const walk=el=>{ if(el.textContent==='Short drills'&&el.type==='button')return el; for(const c of el.children||[]){const r=walk(c);if(r)return r} }; return walk($('opts').children[0]) })()`);
 filter.onclick();assert.equal(ctx.heading(),'Sam · Progress');assert(ctx.nodes.copy.textContent.includes('Read only'));
 ctx.close();
 // Dashboard from Adult controls opens reports without a second PIN.
 ctx.run('optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Adult controls")).onclick()');
 assert.equal(ctx.heading(),'Parent PIN');fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Adult controls');
 ctx.findButton('Parent dashboard').onclick();assert.equal(ctx.heading(),'Parent dashboard');
 ctx.findButton('Sam').onclick();assert.equal(ctx.heading(),'Sam · Progress');assert(ctx.nodes.copy.textContent.includes('Read only'));
}
// 6. Classroom edition: owner-controlled, student delete/dashboard hidden and blocked, owner delete still works.
{
 const dir=JSON.stringify({active:'pkid',list:[{id:'original',name:'Alex'},{id:'pkid',name:'Sam'}]});
 const seed={'lostkeys.players.1':dir,'lostkeys1':'{"0":91}','tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:1,best:{0:91},seconds:10}),
  'lostkeys.pkid.lostkeys1':'{"1":88}','lostkeys.pkid.tutor.1':JSON.stringify({keys:{},pairs:{},history:[],next:2,best:{1:88},seconds:20}),'unrelated':'keep'};
 const before={...seed};
 const ctx=makeBoot(seed);
 // Adult controls needs PIN setup; classroom starts Off and only the owner sees the switch.
 ctx.run('optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Adult controls")).onclick()');
 assert.equal(ctx.heading(),'Create a parent PIN');fillSetup(ctx,'2468');
 assert.equal(ctx.heading(),'Adult controls');
 assert(ctx.txtOf(ctx.nodes.opts).includes('Classroom edition · Off'));
 ctx.findButton('Classroom edition').onclick();
 assert.equal(ctx.heading(),'Adult controls');assert(ctx.txtOf(ctx.nodes.opts).includes('Classroom edition · On'));
 assert.equal(ctx.run('guard.classroom()'),true);
 assert.equal(JSON.parse(ctx.data.get('lostkeys.classroom.1')).enabled,true);
 ctx.close();
 // Student-facing Home has no delete or parent dashboard controls.
 ctx.run('showTitle();optionsMenu()');
 let labels=ctx.buttons().map(b=>String(b.textContent));
 assert(!labels.some(x=>x.startsWith('Parent dashboard')),'no Parent dashboard in student Options');
 assert(!labels.some(x=>x.startsWith('Delete player')),'no delete in student Options');
 assert(labels.some(x=>x.startsWith('Adult controls'))&&labels.some(x=>x.startsWith('Lessons & routes')),'normal options remain');
 ctx.close();
 ctx.run('players.menu()');labels=ctx.buttons().map(b=>String(b.textContent));
 assert(!labels.some(x=>x.startsWith('Delete player')),'no delete in student Players');
 assert(labels.some(x=>x.startsWith('Sam'))&&labels.some(x=>x.startsWith('＋ Add player')),'students can still play and add no-delete profiles');
 ctx.close();
 ctx.run('map()');assert(!ctx.buttons().some(b=>String(b.textContent).startsWith('Parent dashboard')),'no dashboard in student Lessons');
 assert(ctx.buttons().some(b=>String(b.textContent).startsWith('Progress report')),'own progress report stays');
 ctx.close();
 ctx.run('tutor.menu()');assert(!ctx.buttons().some(b=>String(b.textContent).startsWith('Parent dashboard')),'no dashboard in student Practice menu');
 ctx.close();
 // Student cannot delete own data (Sam is current) or Alex's data, even by calling the API directly.
 ctx.run('players.deleteList()');
 assert.equal(ctx.heading(),'Parent PIN');assert.equal(ctx.nodes.copy.textContent,'Enter the parent PIN to delete player data and learning analytics. This cannot be undone.');
 fillUnlock(ctx,'0000');assert.equal(ctx.heading(),'Parent PIN');
 ctx.nodes.opts.children[0].children[2].onclick();ctx.close();
 assertAnalytics(ctx,before,'student wrong PIN leaves all data');
 ctx.run('players.deleteList("owner-fake")');assert.equal(ctx.heading(),'Parent PIN');
 ctx.nodes.opts.children[0].children[2].onclick();ctx.close();
 assertAnalytics(ctx,before,'student fake token leaves all data');
 ctx.run('guard.authorize("Delete saved data",()=>{throw Error("must not run")})');
 assert.equal(ctx.heading(),'Parent PIN');ctx.close();
 // Students cannot open the parent dashboard or another player's report.
 ctx.run('tutor.dashboard()');assert.equal(ctx.heading(),'Parent PIN');
 fillUnlock(ctx,'0000');ctx.nodes.opts.children[0].children[2].onclick();ctx.close();
 assert.equal(ctx.nodes.heading.textContent!=='Parent dashboard',true);
 ctx.run('tutor.report("original")');assert.equal(ctx.heading(),'Parent PIN');ctx.close();
 assertAnalytics(ctx,before,'student analytics and saves untouched');
 // Owner unlock -> Adult controls -> delete Sam (current) works in one PIN entry; data isolation holds.
 ctx.run('showTitle();optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Adult controls")).onclick()');
 assert.equal(ctx.heading(),'Parent PIN');fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Adult controls');
 ctx.findButton('Delete player or saved data').onclick();assert.equal(ctx.heading(),'Delete a player or saved data');
 ctx.findButton('Delete Sam').onclick();assert.equal(ctx.heading(),'Delete Sam?');
 ctx.buttons().find(b=>b.textContent==='Delete Sam').onclick();
 assert.equal(ctx.loads,1,'deleting the current student reloads to Player 1');
 assert.equal(ctx.data.get('lostkeys.pkid.lostkeys1'),null);assert.equal(ctx.data.get('lostkeys.pkid.tutor.1'),null);
 assert.equal(ctx.data.get('lostkeys1'),before.lostkeys1);assert.equal(ctx.data.get('tutor.1'),before['tutor.1']);
 assert.equal(ctx.data.get('unrelated'),'keep');assert(ctx.data.has('lostkeys.parent.pin.1'));
 assert.equal(ctx.run('guard.classroom()'),true,'classroom edition stays on after deleting a student');
 // Owner can open the dashboard and read reports from Adult controls with one PIN.
 ctx.run('showTitle();optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Adult controls")).onclick()');
 fillUnlock(ctx,'2468');assert.equal(ctx.heading(),'Adult controls');
 ctx.findButton('Parent dashboard').onclick();assert.equal(ctx.heading(),'Parent dashboard');
 assert(ctx.txtOf(ctx.nodes.opts.children[0]).includes('Alex'));
 ctx.close();
 // Owner can turn classroom edition off; student-facing entries return, still PIN-gated.
 ctx.run('showTitle();optionsMenu();[...$("opts").children].find(b=>b.textContent.startsWith("Adult controls")).onclick()');
 fillUnlock(ctx,'2468');ctx.findButton('Classroom edition').onclick();
 assert.equal(ctx.run('guard.classroom()'),false);assert(ctx.txtOf(ctx.nodes.opts).includes('Classroom edition · Off'));
 ctx.run('optionsMenu()');labels=ctx.buttons().map(b=>String(b.textContent));
 assert(labels.some(x=>x.startsWith('Parent dashboard'))&&labels.some(x=>x.startsWith('Delete player or saved data')));
 // Both remain PIN-gated in family mode.
 ctx.findButton('Delete player').onclick();assert.equal(ctx.heading(),'Parent PIN');
 ctx.nodes.opts.children[0].children[2].onclick();ctx.close();
 assert.equal(ctx.data.get('tutor.1'),before['tutor.1']);
 // Save-load: classroom flag and PIN persist across a fresh boot.
 const C=makeBoot(Object.fromEntries(ctx.data));
 assert.equal(C.run('guard.classroom()'),false);assert(C.data.has('lostkeys.parent.pin.1'));
 C.run('tutor.dashboard()');assert.equal(C.heading(),'Parent PIN');fillUnlock(C,'2468');assert.equal(C.heading(),'Parent dashboard');
}
// 7. Erase everything keeps parent PIN and classroom settings, clears only player data.
{
 const dir=JSON.stringify({active:'original',list:[{id:'original',name:'Alex'}]});
 const ctx=makeBoot({'lostkeys.players.1':dir,'lostkeys1':'{"0":91}','tutor.1':'{"keys":{}}','lostkeys.parent.pin.1':pinRecord('2468'),'lostkeys.classroom.1':JSON.stringify({v:1,enabled:true}),'lostkeys.parent.lock.1':JSON.stringify({v:1,fails:2,until:0}),'lostkeys.other.1':'1','unrelated':'keep'});
 ctx.run('players.deleteList()');assert.equal(ctx.heading(),'Parent PIN');fillUnlock(ctx,'2468');
 // Put a pending lock record back before erase-all to prove guard keys are reserved.
 ctx.data.set('lostkeys.parent.lock.1',JSON.stringify({v:1,fails:2,until:0}));
 ctx.findButton('Erase all players').onclick();assert.equal(ctx.heading(),'Erase all players and saved data?');
 ctx.nodes.opts.children.find(b=>b.textContent==='Erase everything').onclick();
 assert.equal(ctx.loads,1);
 assert.equal(ctx.data.get('lostkeys1'),null);assert.equal(ctx.data.get('lostkeys.other.1'),null);assert.equal(ctx.data.get('tutor.1'),null);assert.equal(ctx.data.get('lostkeys.players.1'),null);
 assert.equal(ctx.data.get('unrelated'),'keep');
 assert(ctx.data.has('lostkeys.parent.pin.1'),'parent PIN survives erase all');
 assert.equal(ctx.data.get('lostkeys.classroom.1'),JSON.stringify({v:1,enabled:true}),'classroom setting survives erase all');
 assert.equal(ctx.data.get('lostkeys.parent.lock.1'),JSON.stringify({v:1,fails:2,until:0}),'lock record survives erase all');
 // The same PIN still unlocks after erase.
 const next=makeBoot(Object.fromEntries(ctx.data));
 next.run('tutor.dashboard()');fillUnlock(next,'2468');assert.equal(next.heading(),'Parent dashboard');
}
console.log('Pass: parent PIN setup, salted hash, persistent lockout, token expiry, damaged-storage fail-closed, dashboard gate, analytics deletion gate, classroom owner switch, student delete/dashboard blocks, owner delete/dashboard, and erase-all preserves PIN, lock and classroom settings');
