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
  const clickSelector=async sel=>{
   const pt=await run(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.left+r.width/2),y:Math.round(r.top+r.height/2),w:r.width,h:r.height,sw:document.documentElement.scrollWidth,iw:innerWidth,ih:innerHeight}})()`);
   assert(pt&&pt.w>=44&&pt.h>=44,sel+' is visible with a 44px target: '+JSON.stringify(pt));
   assert(pt.x>=0&&pt.y>=0&&pt.x<=pt.iw&&pt.y<=pt.ih+1,sel+' center is inside the window: '+JSON.stringify(pt));
   await send('Input.dispatchMouseEvent',{type:'mousePressed',x:pt.x,y:pt.y,button:'left',clickCount:1});
   await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:pt.x,y:pt.y,button:'left',clickCount:1});
   await wait(80);
  };
  const fill=async(sel,values)=>{await run(`(()=>{const f=document.querySelector(${JSON.stringify(sel)});${JSON.stringify(values)}.forEach((v,i)=>{f.querySelectorAll('input')[i].value=v});f.querySelector('input').focus();return true})()`)};
  const reload=async()=>{await send('Page.reload');await wait(550)};
  await send('Page.enable');await send('Runtime.enable');await send('Log.enable');await send('Network.enable');
  const url=pathToFileURL(path.join(__dirname,'LostKeys.html')).href;
  await send('Page.navigate',{url});await wait(600);
  await viewport(1280,720);
  assert.equal(await run('titleOpen && !$("titleScreen").hidden && $("titleMenu").children.length===4'),true,'title page ready');
  assert.equal(await run(`(()=>{const m=$('titleMenu');return m.children[0].className==='play'&&m.children[0].textContent.startsWith('▶ Play')&&m.children[1].disabled===true&&m.children[1].textContent.includes('Finish your first route to explore')&&!m.children[0].textContent.includes('WPM')&&![...m.children].some(b=>b.textContent.trim()==='Options')})()`),true,'fresh title has one Play door, greyed Explore, no WPM and no mini Options');
  assert.equal(await run(`(()=>{const b=$('titleOptions'),s=b.querySelector('svg'),r=b.getBoundingClientRect(),lab=b.querySelector('.gearLabel');return b.getAttribute('aria-label')==='Options'&&b.title==='Options'&&!!s&&s.tagName.toLowerCase()==='svg'&&s.getAttribute('aria-hidden')==='true'&&r.width>=44&&r.height>=44&&getComputedStyle(lab).display!=='none'&&!b.textContent.includes('\u2699')})()`),true,'title corner Options gear has inline SVG, label, aria-label, tooltip and 44px target');
  assert.equal(await run('document.querySelector("#titleScreen button:not([disabled])")===$("titleMenu").children[0] && [...document.querySelectorAll("#titleScreen button:not([disabled])")].at(-1)===$("titleOptions")'),true,'title Tab order puts Play first and the corner gear last');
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
   const gear=await run(`(()=>{const b=$('titleOptions'),r=b.getBoundingClientRect(),lab=b.querySelector('.gearLabel');return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height,label:getComputedStyle(lab).display}})()`);
   assert(gear.w>=44&&gear.h>=44&&gear.l>=0&&gear.t>=0&&gear.r<=w+1&&gear.b<=h+1,`title Options gear fits ${w}x${h}: ${JSON.stringify(gear)}`);
   assert.equal(gear.label==='none',w<=640,`title Options gear label visibility at ${w}x${h}: ${gear.label}`);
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
  // 1b. Options gear: title corner, header order and crowding, mid-lesson, mid-run clock freeze and pause entry.
  const headerSizes=[[641,700],[640,700],[640,561],[640,400],[568,360],[390,800],[760,390],[760,520],[900,500],[1024,600],[1280,600],[1366,560],[1920,1080]];
  await run('reset(true,0)');
  for(const [w,h] of headerSizes){
   await viewport(w,h);
   const hl=await run(`(()=>{
    const nav=document.querySelector('header nav'),b=$('options'),id=document.querySelector('header .identity');
    const R=e=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};
    const btns=[...nav.children].map(x=>({id:x.id,...R(x)}));
    const overlap=(a,c)=>!(a.r<=c.l+0.5||a.l>=c.r-0.5||a.b<=c.t+0.5||a.t>=c.b-0.5);
    const navR=R(nav),idR=R(id),br=R(b),sr=R(b.querySelector('svg'));
    return {ids:btns.map(x=>x.id),btnOverlap:btns.some((a,i)=>btns.some((c,j)=>j>i&&overlap(a,c))),idNavOverlap:overlap(idR,navR),navL:navR.l,navR:navR.r,idL:idR.l,idR:idR.r,b:br,svg:{w:sr.w,h:sr.h},label:getComputedStyle(b.querySelector('.gearLabel')).display,aria:b.getAttribute('aria-label'),title:b.title,hasSvg:!!b.querySelector('svg'),sw:document.documentElement.scrollWidth,iw:innerWidth,hdr:R(document.querySelector('header'))};
   })()`);
   assert.deepEqual(hl.ids,['crew','map','music','options','pause'],`header order at ${w}x${h}`);
   assert.equal(hl.hasSvg&&hl.aria==='Options'&&hl.title==='Options',true,`header Options gear SVG/aria/tooltip at ${w}x${h}`);
   assert(hl.b.w>=44&&hl.b.h>=44&&hl.svg.w>0&&hl.svg.h>0,`header Options gear target at ${w}x${h}: ${JSON.stringify(hl)}`);
   assert.equal(hl.label==='none',w<=640,`header Options label visibility at ${w}x${h}: ${hl.label}`);
   if(w<=640)assert.equal(Math.round(hl.b.w),44,`header Options gear is icon-only 44px wide at ${w}x${h}: ${hl.b.w}`);
   assert.equal(hl.btnOverlap,false,`header nav buttons do not overlap at ${w}x${h}`);
   assert.equal(hl.idNavOverlap,false,`header logo does not overlap nav at ${w}x${h}: ${JSON.stringify({id:[hl.idL,hl.idR],nav:[hl.navL,hl.navR]})}`);
   assert(hl.navL>=-1&&hl.navR<=w+1&&hl.sw<=hl.iw+1,`header fits horizontally at ${w}x${h}: ${JSON.stringify({navL:hl.navL,navR:hl.navR,sw:hl.sw,iw:hl.iw})}`);
   assert(hl.hdr.b<=h+1,`header is inside the window at ${w}x${h}`);
  }
  // Real mouse click reaches the title corner gear.
  await viewport(1280,720);
  await run('showTitle()');await wait(80);
  assert.equal(await run('titleOpen && !$("titleScreen").hidden'),true,'title shown for gear check');
  await clickSelector('#titleOptions');
  assert.equal(await run('$("panel").open && $("heading").textContent==="Options"'),true,'title gear opens Options');
  await esc();await wait(100);
  assert.equal(await run('$("panel").open===false && titleOpen'),true,'Escape closes Options and stays on title');
  // Mid-lesson header gear.
  await run('reset(true,0)');await wait(80);
  assert.equal(await run('!titleOpen && training && step===0'),true,'typing school shown for header gear');
  await clickSelector('#options');
  assert.equal(await run('$("panel").open && $("heading").textContent==="Options"'),true,'header gear opens Options mid-lesson');
  await esc();await wait(100);
  assert.equal(await run('$("panel").open===false && !titleOpen && training && step===0'),true,'Escape closes Options back to the lesson');
  // Pause dialog has an Options entry and it opens Options.
  await run('pause()');await wait(80);
  assert.equal(await run('$("heading").textContent'),'Trail paused');
  assert.equal(await run('[...$("opts").children].some(b=>b.textContent.trim()==="Options")'),true,'pause dialog has Options');
  await clickText('Options');await wait(60);
  assert.equal(await run('$("panel").open && $("heading").textContent==="Options"'),true,'pause dialog Options opens Options');
  await esc();await wait(100);
  assert.equal(await run('$("panel").open===false'),true,'Escape closes pause Options');
  // Mid-run: the header gear opens Options and freezes the trail clock like pause.
  await run('$("speed").value="6";chapter(0);advanceScene(true);tick(last+3100);last=performance.now()');
  await wait(220);
  const runBefore=await run('({mode,elapsed,t,titleOpen,open:$("panel").open})');
  assert.equal(runBefore.mode,'run','trail run active for freeze check');
  assert(runBefore.elapsed>0&&!runBefore.open&&!runBefore.titleOpen,'trail run moving before Options: '+JSON.stringify(runBefore));
  await clickSelector('#options');
  assert.equal(await run('$("panel").open && $("heading").textContent==="Options"'),true,'header gear opens Options mid-run');
  const frozenStart=await run('({elapsed,t,scroll})');
  await wait(320);
  const frozenEnd=await run('({elapsed,t,scroll})');
  assert.deepEqual(frozenEnd,frozenStart,'Options from the header freezes the trail clock like pause: '+JSON.stringify({frozenStart,frozenEnd}));
  await esc();await wait(220);
  const resumed=await run('({open:$("panel").open,mode,elapsed,t})');
  assert.equal(resumed.open,false,'Escape closes Options mid-run');
  assert(resumed.elapsed>frozenEnd.elapsed&&resumed.t>frozenEnd.t,'closing Options resumes the trail clock: '+JSON.stringify({frozenEnd,resumed}));
  await run('showTitle()');await wait(80);
  console.log('Pass: Options gear on title corner, in-game header and pause opens grouped Options; mid-run Options freezes the trail clock; header fits 640px and short-height sizes');
  // 2. Clean profile: PIN setup, validation, cancel, keyboard Enter, dashboard gate and wrong PIN.
  await viewport(1280,720);
  await run('localStorage.clear()');await reload();
  await clickSelector('#titleOptions');await clickText('Parent dashboard');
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
  await clickSelector('#titleOptions');await clickText('Parent dashboard');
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
  assert.equal(await run('$("panel").open && $("heading").textContent==="Who’s playing?"'),true,'two profiles open the player chooser at boot');
  await clickText('Back to game');await wait(80);
  assert.equal(await run('$("panel").open===false && titleOpen'),true,'Back to game returns to the title');
  await clickSelector('#titleOptions');await clickText('Parent dashboard');await fill('#opts form',['2468']);await enter();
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
  console.log('Pass: no external network requests, no page errors, browser stress stable; layout, gear and visual checks passed at all window sizes');
  return 0
 }catch(e){console.error('Browser check failed:',e&&e.stack||e);if(errors.length)console.error('Page errors:',errors.slice(0,10));return 1}
 finally{try{ws&&ws.close()}catch{};try{child.kill('SIGKILL')}catch{};await sleep(120);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
}
main().then(c=>process.exit(c));
