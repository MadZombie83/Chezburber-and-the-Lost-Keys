// Real-browser UI, PIN, Classroom edition, keyboard and layout checks with system Chrome/Chromium.
// Usage: node browser-check.cjs   (optional: SHOTS=screenshots node browser-check.cjs to save key screenshots)
// Needs Node 22+ (global WebSocket/fetch). Set CHROME to pick a browser binary.
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),net=require('net'),assert=require('assert');
const {pathToFileURL}=require('url');
const {setTimeout:sleep}=require('timers/promises');
const shots=process.env.SHOTS||'',VERSION=require('./desktop/package.json').version;
function findChrome(){
 for(const p of [process.env.CHROME,'google-chrome','google-chrome-stable','chromium','chromium-browser'].filter(Boolean)){
  if(p.includes(path.sep)&&fs.existsSync(p))return p;
  for(const dir of (process.env.PATH||'').split(path.delimiter)){const f=path.join(dir,p);if(fs.existsSync(f))return f}
 }
 return null
}
function freePort(){return new Promise((res,rej)=>{const s=net.createServer();s.once('error',rej);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>res(p))})})}
async function main(){
 const chrome=findChrome();if(!chrome){console.log('Skip browser check: Chrome/Chromium not found (set CHROME).');return 0}
 const port=await freePort(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'lk-browser-'));
 const child=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','--remote-allow-origins=*','--window-size=1280,800','about:blank'],{stdio:'ignore'});
 let ws;const errors=[],requests=[];
 try{
  let page;for(let i=0;i<80&&!page;i++){await sleep(150);try{page=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')}catch{}}
  if(!page)throw Error('Chrome did not start');
  ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
  let id=0;const pending=new Map();
  ws.onmessage=e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.rej(Error(JSON.stringify(m.error))):p.res(m.result);return}
   if(m.method==='Runtime.exceptionThrown')errors.push('EXCEPTION '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
   if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errors.push('LOG '+m.params.entry.text);
   if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);
  };
  const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}))});
  const run=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  const wait=ms=>sleep(ms);
  const viewport=async(w,h)=>{await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false});await wait(70)};
  const shot=async name=>{if(!shots)return;await send('Page.captureScreenshot',{format:'png'}).then(async r=>{fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,name+'.png'),Buffer.from(r.data,'base64'))})};
  const key=async(k,shift=false)=>{
   const map={' ':{key:' ',code:'Space'},';':{key:';',code:'Semicolon'},',':{key:',',code:'Comma'},'.':{key:'.',code:'Period'},'/':{key:'/',code:'Slash'}};
   const info=map[k]||{key:k,code:k.length===1&&/[a-z]/i.test(k)?'Key'+k.toUpperCase():'Digit'+k};
   const kk=shift?info.key.toUpperCase():info.key;
   const params={key:kk,code:info.code,text:kk,unmodifiedText:kk};
   if(shift)params.modifiers=8;
   await send('Input.dispatchKeyEvent',{type:'keyDown',...params});
   await send('Input.dispatchKeyEvent',{type:'keyUp',key:kk,code:info.code,modifiers:shift?8:0});
  };
  const enter=async()=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13})};
  const esc=async()=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27})};
  const clickText=async(text,where='#opts')=>run(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(where)}+' button')].find(x=>x.textContent.trim().startsWith(${JSON.stringify(text)}));if(!b)throw Error('button not found: '+${JSON.stringify(text)});b.click();return true})()`);
  const fill=async(sel,values)=>{await run(`(()=>{const f=document.querySelector(${JSON.stringify(sel)});${JSON.stringify(values)}.forEach((v,i)=>{f.querySelectorAll('input')[i].value=v});f.querySelector('input').focus();return true})()`)};
  const reload=async()=>{await send('Page.reload');await wait(550)};
  await send('Page.enable');await send('Runtime.enable');await send('Log.enable');await send('Network.enable');
  const url=pathToFileURL(path.join(__dirname,'LostKeys.html')).href;
  await send('Page.navigate',{url});await wait(600);
  await viewport(1280,720);
  assert.equal(await run('titleOpen && !$("titleScreen").hidden && $("titleMenu").children.length===5'),true,'title page ready');
  assert.equal(await run(`(()=>{const m=$('titleMenu');return m.children[0].className==='play'&&m.children[0].textContent.startsWith('▶ Play')&&m.children[1].disabled===true&&m.children[1].textContent.includes('Finish your first route to explore')&&!m.children[0].textContent.includes('WPM')})()`),true,'fresh title has one Play door, greyed Explore and no WPM');
  // Helper: check dialog fits and every button can be scrolled into view; catches new overflow and clipping.
  const auditDialog=async(label)=>{
   const bad=await run(`(()=>{
    const d=$('panel'),r=d.getBoundingClientRect(),out=[];
    if(r.left<-1||r.right>innerWidth+1)out.push('dialog wider than window '+JSON.stringify([r.left,r.right,innerWidth]));
    if(document.documentElement.scrollWidth>innerWidth+1)out.push('page horizontal overflow '+document.documentElement.scrollWidth);
    if(getComputedStyle(d).overflowY==='visible'&&d.scrollHeight>d.clientHeight+2)out.push('dialog content clipped without scroll '+d.scrollHeight+'/'+d.clientHeight);
    for(const b of d.querySelectorAll('button')){
     if(!b.offsetParent&&b.getClientRects().length===0)continue;
     b.scrollIntoView({block:'nearest'});
     const q=b.getBoundingClientRect();
     if(q.left<-1||q.right>innerWidth+1||q.top<-1||q.bottom>innerHeight+1)out.push('button outside window: '+b.textContent.trim().slice(0,30)+' '+JSON.stringify(q.round?q.round():[q.left,q.top,q.right,q.bottom]));
    }
    d.scrollTop=0;return out;
   })()`);
   if(bad.length)console.log('DEBUG',label,await run(`JSON.stringify((()=>{const d=$('panel'),o=$('opts'),R=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)};return {head:$('heading').textContent,cls:d.className,oCls:o.className,d:R(d),scroll:[d.scrollTop,d.clientHeight,d.scrollHeight],overflow:getComputedStyle(d).overflowY,o:R(o),buttons:[...d.querySelectorAll('button')].map(b=>[b.textContent.trim().slice(0,20),b.offsetParent!==null,R(b)])}})())`));
   assert.equal(bad.length,0,label+' at '+await run('innerWidth+"x"+innerHeight')+': '+bad.join(' | '));
  };
  // 1. Responsive layout and every main dialog in a real browser.
  const sizes=[[1920,1080],[1366,768],[1280,720],[1024,768],[760,520],[760,390],[390,800]];
  for(const [w,h] of sizes){
   await viewport(w,h);
   const over=await run(`(()=>{const s=$('titleScreen');return {sw:document.documentElement.scrollWidth,iw:innerWidth,tsw:s.scrollWidth,tcw:s.clientWidth,menu:document.querySelector('#titleMenu').getBoundingClientRect().toJSON(),first:$('titleMenu').children[0].getBoundingClientRect().toJSON()}})()`);
   assert(over.sw<=over.iw+1,`title page horizontal overflow at ${w}x${h}: ${over.sw}`);
   assert(over.first.top>=-1&&over.first.bottom<=h+1,`title Play visible at ${w}x${h}: ${JSON.stringify(over.first)}`);
   await run('optionsMenu()');await auditDialog('Options');await run('$("panel").close()');
   await run('map()');await auditDialog('Lessons map');await run('$("panel").close()');
   await run('tutor.menu()');await auditDialog('Practice menu');await run('$("panel").close()');
   await run('tutor.report()');await auditDialog('Progress report');await run('$("panel").close()');
   await run('rewards.open()');await auditDialog('Rewards');await run('$("panel").close()');
   await run('crew()');await auditDialog('Crew');await run('$("panel").close()');
   await run('workshop()');await auditDialog('Workshop');await run('$("panel").close()');
   await run('kingdom.open()');await auditDialog('Kingdom');await run('kingdom.close()');
   await run('watchCoach()');await auditDialog('Posture film');await run('$("panel").close()');
   await run('showTitle();optionsMenu()');await auditDialog('Title Options');await run('$("panel").close()');
  }
  console.log('Pass: title, options, lessons, practice menu, report, rewards, crew, workshop, kingdom and posture film fit all 7 window sizes');
  // 2. Clean profile: PIN setup, validation, cancel, keyboard Enter, dashboard gate and wrong PIN.
  await viewport(1280,720);
  await run('localStorage.clear()');await reload();
  await clickText('Options','#titleMenu');await clickText('Parent dashboard');
  assert.equal(await run('$("heading").textContent'),'Create a parent PIN');
  assert.equal(await run('document.activeElement===document.querySelector("#opts form input")'),true,'PIN box focused');
  assert.equal(await run('$("opts").querySelectorAll("input").length'),2);
  await auditDialog('PIN setup');
  await shot('lk-pin-setup');
  await fill('#opts form',['12','12']);await enter();
  assert.equal(await run('$("copy").textContent'),'Use 4 to 8 digits.');
  await fill('#opts form',['2468','1357']);await enter();
  assert.equal(await run('$("copy").textContent'),'The PINs do not match. Try again.');
  await run('localStorage.setItem("unrelated","keep")');
  await clickText('Cancel');assert.equal(await run('$("panel").open'),false);
  assert.equal(await run('localStorage.getItem("lostkeys.parent.pin.1")'),null,'cancel stores no PIN');
  await clickText('Options','#titleMenu');await clickText('Parent dashboard');
  await fill('#opts form',['2468','2468']);await enter();
  assert.equal(await run('$("heading").textContent'),'Parent dashboard');
  assert.equal(await run('localStorage.getItem("lostkeys.parent.pin.1").includes("2468")'),false,'PIN not plain text');
  assert.equal(await run('JSON.parse(localStorage.getItem("lostkeys.parent.pin.1")).hash.length'),64);
  await auditDialog('Parent dashboard');await shot('lk-parent-dashboard');
  await clickText('Player 1');assert.equal(await run('$("heading").textContent'),'Player 1 · Progress');await auditDialog('Report from dashboard');
  await esc();await wait(80);
  assert.equal(await run('$("panel").open'),false,'Escape closes report');
  // Wrong PIN with real keyboard, then right PIN.
  await run('showTitle();optionsMenu()');await clickText('Parent dashboard');
  assert.equal(await run('$("heading").textContent'),'Parent PIN');await auditDialog('PIN unlock');await shot('lk-pin-unlock');
  await fill('#opts form',['0000']);await enter();
  assert.equal(await run('$("copy").textContent'),'That PIN is not right. Try again.');
  assert.equal(await run('document.querySelector("#opts form input").value'),'','wrong PIN clears the box');
  await fill('#opts form',['2468']);await enter();
  assert.equal(await run('$("heading").textContent'),'Parent dashboard');await esc();await wait(80);
  // Delete list is PIN-gated and cancel keeps data.
  await run('showTitle();optionsMenu()');await clickText('Delete player or saved data');
  assert.equal(await run('$("heading").textContent'),'Parent PIN');
  await auditDialog('Delete PIN prompt');await clickText('Cancel');
  assert.equal(await run('localStorage.getItem("lostkeys1")===null && localStorage.getItem("unrelated")==="keep"'),true);
  // Direct functions are gated too.
  await run('players.deleteList()');assert.equal(await run('$("heading").textContent'),'Parent PIN');await clickText('Cancel');
  await run('tutor.dashboard()');assert.equal(await run('$("heading").textContent'),'Parent PIN');await clickText('Cancel');
  // Cross-player report gate with a second profile.
  await run(`(()=>{const dir={active:'original',list:[{id:'original',name:'Alex'},{id:'pkid',name:'Sam'}]};const save=(k,v)=>{try{return localStorage.getItem(k)}catch{return null}};localStorage.setItem('lostkeys.original.tutor.1',save('tutor.1')||JSON.stringify({keys:{},pairs:{},history:[],next:1,best:{0:90},seconds:20}));localStorage.setItem('lostkeys.original.lostkeys1',save('lostkeys1')||JSON.stringify({0:90}));localStorage.setItem('lostkeys.players.1',JSON.stringify(dir));localStorage.setItem('lostkeys.pkid.tutor.1',JSON.stringify({keys:{},pairs:{},history:[],next:1,best:{0:95},seconds:30}));localStorage.setItem('lostkeys.pkid.lostkeys1',JSON.stringify({0:95}));})()`);
  await reload();
  assert.equal(await run('document.querySelector("#titleScreen").hidden'),false);
  await clickText('Options','#titleMenu');await clickText('Parent dashboard');await fill('#opts form',['2468']);await enter();
  assert.equal(await run('$("heading").textContent'),'Parent dashboard');
  const dashText=await run(`$('opts').textContent`);
  assert(dashText.includes('Alex')&&dashText.includes('Sam'),'both players listed');
  await clickText('Sam');assert.equal(await run('$("heading").textContent'),'Sam · Progress');
  assert.equal(await run('$("copy").textContent.includes("Read only")'),true);await auditDialog('Read-only report');await esc();await wait(80);
  // Filter changes in a read-only report stay authorized and keep the report open.
  await run('tutor.dashboard()');await fill('#opts form',['2468']);await enter();await clickText('Sam');
  await clickText('Short drills');assert.equal(await run('$("heading").textContent'),'Sam · Progress');
  await esc();await wait(80);
  console.log('Pass: PIN setup, validation, cancel, salted hash, keyboard Enter, dashboard gate, wrong PIN, delete gate and read-only cross-player report');
  // 3. Classroom edition: owner switch, hidden student entries, blocked deletes for both players, owner delete.
  await run('showTitle();optionsMenu()');await clickText('Adult controls');
  assert.equal(await run('$("heading").textContent'),'Parent PIN');
  await fill('#opts form',['2468']);await enter();
  assert.equal(await run('$("heading").textContent'),'Adult controls');
  assert((await run('$("opts").textContent')).includes('Classroom edition · Off'));
  await auditDialog('Adult controls');await shot('lk-adult-controls');
  const saveKeys=['lostkeys.original.tutor.1','lostkeys.original.lostkeys1','lostkeys.pkid.tutor.1','lostkeys.pkid.lostkeys1','lostkeys.parent.pin.1','unrelated'];
  const before=await run(`JSON.stringify(${JSON.stringify(saveKeys)}.map(k=>localStorage.getItem(k)))`);
  await clickText('Classroom edition');assert((await run('$("opts").textContent')).includes('Classroom edition · On'));
  await shot('lk-adult-controls-on');
  await clickText('Close');
  assert.equal(await run('guard.classroom()'),true);
  await run('showTitle();optionsMenu()');
  const optText=await run('$("opts").textContent');
  assert(!optText.includes('Parent dashboard')&&!optText.includes('Delete player')&&optText.includes('Adult controls'),'student Options hides delete and dashboard');
  await esc();await wait(80);
  await clickText('Players','#titleMenu');await wait(80);
  if(await run('$("panel").open')){
   const plText=await run('$("opts").textContent');
   assert(!plText.includes('Delete player')&&!plText.includes('Delete Player'),'student Players hides delete');
   await shot('lk-classroom-players');
   await clickText('Back to game');
  }
  await run('map()');assert(!(await run('$("opts").textContent')).includes('Parent dashboard'));await esc();await wait(80);
  await run('tutor.menu()');assert(!(await run('$("opts").textContent')).includes('Parent dashboard'));await esc();await wait(80);
  // Both current student and the other student cannot delete through any student route.
  await run('players.deleteList()');assert.equal(await run('$("heading").textContent'),'Parent PIN');
  await fill('#opts form',['0000']);await enter();
  assert.equal(await run('$("copy").textContent'),'That PIN is not right. Try again.');
  await clickText('Cancel');
  await run('tutor.dashboard()');assert.equal(await run('$("heading").textContent'),'Parent PIN');await clickText('Cancel');
  await run('tutor.report("pkid")');assert.equal(await run('$("heading").textContent'),'Parent PIN');await clickText('Cancel');
  const after=await run(`JSON.stringify(${JSON.stringify(saveKeys)}.map(k=>localStorage.getItem(k)))`);
  assert.equal(after,before,'student delete attempts leave every save unchanged');
  // Owner enters PIN once and deletes Sam, then confirms classroom persists.
  await run('showTitle();optionsMenu()');await clickText('Adult controls');await fill('#opts form',['2468']);await enter();
  await clickText('Delete player or saved data');assert.equal(await run('$("heading").textContent'),'Delete a player or saved data');
  await clickText('Delete Sam');assert.equal(await run('$("heading").textContent'),'Delete Sam?');
  await clickText('Delete Sam');
  await wait(300);
  assert.equal(await run('localStorage.getItem("lostkeys.pkid.tutor.1")'),null,'owner delete removes Sam analytics');
  assert.equal(await run('localStorage.getItem("lostkeys.original.tutor.1")===null'),false,'Alex data stays');
  assert.equal(await run('guard.classroom()'),true,'classroom edition stays on');
  assert.equal(await run('JSON.parse(localStorage.getItem("lostkeys.players.1")).list.map(p=>p.name).join(",")'),'Alex');
  await run('showTitle();optionsMenu()');await clickText('Adult controls');await fill('#opts form',['2468']);await enter();
  await clickText('Classroom edition');assert((await run('$("opts").textContent')).includes('Classroom edition · Off'));await clickText('Close');
  await run('showTitle();optionsMenu()');
  assert((await run('$("opts").textContent')).includes('Parent dashboard')&&(await run('$("opts").textContent')).includes('Delete player'));
  await esc();await wait(80);
  console.log('Pass: Classroom edition owner switch, student menu hiding, student delete/dashboard blocks, owner single-PIN delete and persistence');
  // 4. Real keyboard play through Today's practice (warm-up, lesson, review) and pause/Escape.
  await viewport(1280,720);
  await run('showTitle();tutor.today()');
  await wait(150);
  for(let part=0;part<3;part++){
   const text=await run('text()');
   for(const ch of text){
    const upper=ch!==ch.toLowerCase();
    await key(ch.toLowerCase(),upper);
   }
   await wait(120);
   const heading=await run('$("heading").textContent');
   if(part<2){
    assert(heading==='Warm-up done!'||heading==='Lesson done!','part '+(part+1)+' dialog: '+heading);
    await enter();await wait(150);
   }else{
    assert.equal(heading,'Today’s practice done!');
    assert((await run('$("copy").textContent')).includes('Three parts finished'));
   }
  }
  await clickText('Back to school');
  assert.equal(await run('training && step===0 && $("panel").open===false'),true,'back to typing school after keyboard practice');
  // Tutorial with real keys and pause/resume.
  for(let i=0;i<3;i++){const ch=await run('key()');await key(ch);}
  assert.equal(await run('n'),3);
  await esc();await wait(100);assert.equal(await run('$("heading").textContent'),'Trail paused');
  await enter();await wait(100);assert.equal(await run('$("panel").open'),false);
  console.log('Pass: real keyboard Today’s practice (all three parts), Enter between parts, Escape pause and resume');
  // Manual pace choice keeps a real numeric pace in a native select and never shows NaN.
  await run('showTitle();optionsMenu()');await clickText('Typing pace');
  assert.equal(await run('$("heading").textContent'),'Typing pace');
  await clickText('24 WPM');await wait(80);
  assert.equal(await run('pace()'),24,'choosing 24 WPM in Options sets pace 24');
  assert.equal(await run('$("speed").value'),'24','speed select value matches the chosen pace');
  assert.equal(await run('JSON.parse(localStorage.getItem(players.key("preferences"))).speed'),24,'chosen pace is saved');
  await reload();
  assert.equal(await run('pace()'),24,'saved pace reloads');
  await run('optionsMenu()');
  const paceText=await run('$("opts").textContent');
  assert(paceText.includes('24 WPM · parents & teachers')&&!paceText.includes('NaN'),'Options shows 24 WPM: '+paceText.slice(0,120));
  await clickText('Typing pace');await clickText('6 WPM');await wait(80);
  assert.equal(await run('pace()'),6,'choosing 6 WPM restores pace 6');
  await run('$("panel").close()');
  console.log('Pass: Options Typing pace sets, saves, reloads and shows 24 WPM without NaN');
  // A bad saved pace from the old bug heals to 6 WPM with a one-time note; About shows the version.
  await run(`localStorage.setItem(players.key('preferences'),JSON.stringify({speed:null,hands:true}))`);
  await reload();
  assert.equal(await run('$("heading").textContent'),'Typing pace reset','pace reset note opens for a bad saved pace');
  const resetCopy=await run('$("copy").textContent');
  assert(resetCopy.includes('reset to 6 WPM')&&resetCopy.includes('Options → Typing pace'),'pace reset note copy: '+resetCopy);
  assert.equal(await run('pace()'),6,'bad saved pace loads at 6 WPM');
  const healedPrefs=await run(`JSON.parse(localStorage.getItem(players.key('preferences')))`);
  assert.equal(healedPrefs.speed,6,'bad saved pace is saved as 6 WPM');
  assert.equal(healedPrefs.hands,true,'other saved preferences stay');
  await shot('lk-pace-reset-note');
  await clickText('Got it');await wait(80);
  assert.equal(await run('$("panel").open'),false,'Got it closes the pace reset note');
  await reload();
  assert.equal(await run('$("panel").open'),false,'pace reset note shows only once');
  await run('showTitle();aboutGame()');
  const about=await run('$("copy").textContent');
  assert(about.startsWith('Version '+VERSION+'.'),'About shows the version: '+about.slice(0,80));
  await shot('lk-about-version');
  await run('$("panel").close()');
  console.log('Pass: bad saved pace resets to 6 WPM with a one-time note, and About shows the version');
  // 5. Certificate preview in the desktop-style bridge, including layout and Close return.
  await run(`(()=>{const id=players.current(),k=players.key('tutor.1');const t=JSON.parse(localStorage.getItem(k));t.best=Object.fromEntries([...Array(21)].map((_,i)=>[i,95]));localStorage.setItem(k,JSON.stringify(t));})()`);
  await reload();
  await run(`window.chezburberDesktop={printCertificate(){},onPrintResult(cb){this._p=cb},saveCertificatePdf(){},onPdfResult(cb){this._d=cb}}`);
  await run('tutor.report()');
  await clickText('Print certificate');
  assert.equal(await run('document.body.classList.contains("preview")'),true);
  const cert=await run(`(()=>{const o=$('awardOverlay').getBoundingClientRect(),b=$('awardBar').getBoundingClientRect();return {overlay:[o.left,o.top,o.right,o.bottom],bar:[b.left,b.top,b.right,b.bottom],sw:document.documentElement.scrollWidth,iw:innerWidth}})()`);
  assert(cert.overlay[2]<=1281&&cert.overlay[3]<=721,'certificate overlay covers window: '+JSON.stringify(cert));
  assert(cert.bar[1]>=0&&cert.bar[3]<=721,'certificate buttons fit vertically: '+JSON.stringify(cert));
  assert(cert.bar[0]>=0&&cert.bar[2]<=1281,'certificate buttons fit horizontally: '+JSON.stringify(cert));
  assert(cert.sw<=cert.iw+1,'certificate view has no horizontal scroll: '+JSON.stringify(cert));
  await shot('lk-certificate-preview');
  await clickText('Close','#awardBar');await wait(100);
  assert.equal(await run('document.body.classList.contains("preview")'),false);
  assert.equal(await run('$("heading").textContent.includes("Progress")'),true);
  await esc();await wait(80);
  console.log('Pass: certificate preview opens in the desktop bridge, fits, and Close returns to the report');
  // 6. Browser stress: rapid dialogs and synthetic key events stay error-free and responsive.
  const ms=Date.now();
  const stress=await run(`(()=>{
   let steps=0;
   for(let i=0;i<200;i++){
    optionsMenu();$('panel').close();map();$('panel').close();crew();$('panel').close();tutor.menu();$('panel').close();rewards.open();$('panel').close();tutor.report();$('panel').close();steps+=6;
    reset(true,0);for(let j=0;j<50;j++){press('f');press('x');tick(last+200);steps+=3}if($('panel').open)$('panel').close();
   }
   reset(true,0);
   return {steps,finite:Number.isFinite(n)&&Number.isFinite(attempts)&&Number.isFinite(t)};
  })()`);
  assert.equal(stress.finite,true);assert(stress.steps>=2000);
  console.log('  browser stress: '+stress.steps+' steps in '+(Date.now()-ms)+'ms');
  // 7. Offline and error checks.
  const remote=requests.filter(u=>!u.startsWith('file:')&&!u.startsWith('data:')&&!u.startsWith('blob:')&&!u.startsWith('devtools:'));
  assert.equal(remote.length,0,'no network requests: '+remote.slice(0,5).join(', '));
  assert.equal(errors.length,0,'no page errors: '+errors.slice(0,8).join(' | '));
  console.log('Pass: no external network requests, no page errors, browser stress stable; layout and visual checks passed at 7 window sizes');
  return 0
 }catch(e){console.error('Browser check failed:',e&&e.stack||e);if(errors.length)console.error('Page errors:',errors.slice(0,10));return 1}
 finally{try{ws&&ws.close()}catch{};try{child.kill('SIGKILL')}catch{};await sleep(120);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
}
main().then(c=>process.exit(c));
