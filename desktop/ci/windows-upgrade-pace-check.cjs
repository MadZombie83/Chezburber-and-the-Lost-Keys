// Upgrade check for the typing pace fix.
// seed: run the earlier public 12.4.0 build, choose 24 WPM in Options -> Typing pace
//   (the old bug saves speed: null), rename Player 1, set a parent PIN and turn
//   on the letter-friendly font.
// verify: run the upgraded 12.5.0 build on the same save folder. The first
//   start must keep the save, heal the pace to 6 WPM and show the typing pace
//   reset note once. The second start must not show the note again.
// Usage:
//   node desktop/ci/windows-upgrade-pace-check.cjs seed <path-to-12.4.0-exe>
//   node desktop/ci/windows-upgrade-pace-check.cjs verify <path-to-12.5.0-exe>
// On Windows without --profile-dir the app uses its real save folder
// (%APPDATA%\Chezburber), so the upgrade test covers the real save path.
// Other systems need --profile-dir and use it as a throwaway profile for a
// local dry run.
const {spawn,spawnSync}=require('child_process');
const fs=require('fs'),path=require('path'),net=require('net'),assert=require('assert');
const {setTimeout:sleep}=require('timers/promises');
const VERSION=require('../package.json').version;

const args=process.argv.slice(2),mode=args[0],exeArg=args[1];
const profileAt=args.indexOf('--profile-dir');
const profileDir=profileAt>=0?path.resolve(args[profileAt+1]||''):'';
assert(['seed','verify'].includes(mode),'Usage: node desktop/ci/windows-upgrade-pace-check.cjs <seed|verify> <exe> [--profile-dir <dir>]');
assert(exeArg,'Missing executable path.');
if(profileAt>=0)assert(args[profileAt+1],'--profile-dir needs a folder.');
const exe=path.resolve(exeArg);
assert(fs.existsSync(exe),'Packaged executable not found: '+exe);
if(process.platform!=='win32')assert(profileDir,'--profile-dir is required outside Windows.');

function freePort(){return new Promise((res,rej)=>{const s=net.createServer();s.once('error',rej);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>res(p))})})}

function launch(port){
 const win=process.platform==='win32',mac=process.platform==='darwin',linux=process.platform==='linux';
 const env={...process.env};
 delete env.CHEZBURBER_USER_DATA;
 delete env.ELECTRON_RUN_AS_NODE;
 if(profileDir){
  fs.mkdirSync(profileDir,{recursive:true});
  env.CHEZBURBER_USER_DATA=profileDir;
  if(linux)env.XDG_CONFIG_HOME=path.dirname(profileDir);
 }
 const chromeArgs=['--disable-gpu','--remote-debugging-port='+port];
 if(linux)chromeArgs.unshift('--ozone-platform=x11');
 if(profileDir)chromeArgs.push('--user-data-dir='+profileDir);
 // On Windows without --profile-dir there is no profile override, so Electron
 // uses the real %APPDATA%\Chezburber save folder.
 if(linux){
  Object.assign(env,{XDG_SESSION_TYPE:'x11',WAYLAND_DISPLAY:'',APPIMAGE_EXTRACT_AND_RUN:'1'});
 }
 let cmd=exe,argv=chromeArgs;
 if(linux&&!process.env.DISPLAY){cmd='xvfb-run';argv=['-a','-s','-screen 0 1366x768x24',exe,...chromeArgs]}
 const child=spawn(cmd,argv,{env,stdio:['ignore','ignore','pipe'],detached:!win});
 let err='';child.stderr.on('data',d=>{err+=d;if(err.length>4000)err=err.slice(-4000)});
 return {child,getErr:()=>err};
}

async function connect(port,child,getErr){
 let page;
 for(let i=0;i<240&&!page;i++){
  await sleep(150);
  if(child.exitCode!==null)throw Error('App exited early with code '+child.exitCode+': '+getErr().slice(-1000));
  try{page=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page'&&t.url.startsWith('file:'))}catch{}
 }
 if(!page)throw Error('No game page from the debug port. stderr: '+getErr().slice(-1000));
 const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
 let id=0,closed=false;const pending=new Map(),errors=[];
 ws.onclose=()=>{closed=true;for(const p of pending.values())p.rej(Error('game debug connection closed'));pending.clear()};
 ws.onmessage=e=>{
  const m=JSON.parse(e.data);
  if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.rej(Error(JSON.stringify(m.error))):p.res(m.result);return}
  if(m.method==='Runtime.exceptionThrown')errors.push('EXCEPTION '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
 };
 const send=(method,params={})=>new Promise((res,rej)=>{if(closed)return rej(Error('game debug connection closed'));const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}))});
 const run=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 await send('Runtime.enable');await send('Page.enable');
 return {ws,send,run,errors,url:page.url};
}

async function waitFor(run,expr,label,timeout=15000){
 const end=Date.now()+timeout;let last;
 for(;;){
  try{if(await run(expr))return}catch(e){last=e}
  if(Date.now()>end)throw Error('Timed out waiting for '+label+(last?': '+last.message:''));
  await sleep(100);
 }
}

async function clickText(run,text,where='#opts'){
 await run(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(where)}+' button')].find(x=>x.textContent.trim().startsWith(${JSON.stringify(text)}));if(!b)throw Error('button not found: '+${JSON.stringify(text)});b.click();return true})()`);
}

async function fillInputs(run,values){
 await run(`(()=>{const f=document.querySelector('#opts form');if(!f)throw Error('form not found');const vals=${JSON.stringify(values)},inputs=f.querySelectorAll('input');if(inputs.length!==vals.length)throw Error('input count '+inputs.length);vals.forEach((v,i)=>{inputs[i].value=v});inputs[0].focus();return true})()`);
}

async function pressEnter(send){
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
}

async function stop(l){
 if(!l||!l.child||l.child.exitCode!==null)return;
 if(process.platform==='win32'){
  try{spawnSync('taskkill',['/PID',String(l.child.pid),'/T','/F'],{stdio:'ignore',timeout:5000})}catch{}
 }else{
  try{process.kill(-l.child.pid,'SIGTERM')}catch{}
  await sleep(300);
  if(l.child.exitCode===null){try{process.kill(-l.child.pid,'SIGKILL')}catch{}}
 }
}

async function quitApp(entry,l){
 try{await entry.run('window.chezburberDesktop&&window.chezburberDesktop.quit()')}catch{}
 let code=null;
 for(let i=0;i<100&&code===null;i++){await sleep(100);if(l.child.exitCode!==null)code=l.child.exitCode;}
 try{entry.ws.close()}catch{}
 if(code===null)throw Error('The app did not exit after the quit request.');
 assert.equal(code,0,'The app exits with code 0');
}

async function state(entry){
 return entry.run(`(()=>{let prefs=null,list=null,pin=null;try{prefs=JSON.parse(localStorage.getItem("preferences"))}catch{}try{list=JSON.parse(localStorage.getItem("lostkeys.players.1"))}catch{}try{pin=JSON.parse(localStorage.getItem("lostkeys.parent.pin.1"))}catch{}return {heading:$("heading").textContent,copy:$("copy").textContent,panelOpen:$("panel").open,prefs,playerName:((list&&list.list)||[]).find(p=>p.id==="original")?.name||null,playersText:$("players").textContent,titlePlayers:(()=>{const b=[...document.querySelectorAll("#titleMenu button")].find(x=>x.textContent.trim().startsWith("Players"));return b?b.textContent:""})(),pinHash:pin&&typeof pin.hash==="string"?pin.hash.length:0,selectValue:$("speed").value,pace:typeof pace==="function"?pace():null,easyread:document.body.classList.contains("easyread"),pageVersion:typeof GAME_VERSION==="string"?GAME_VERSION:null,hasNote:typeof paceResetNote==="function"}})()`);
}

async function main(){
 const port=await freePort();
 let l=launch(port),entry=null;
 try{
  entry=await connect(port,l.child,l.getErr);
  if(mode==='seed'){
   await waitFor(entry.run,'document.readyState==="complete" && titleOpen && !$("titleScreen").hidden && $("titleMenu").children.length===5','the 12.4.0 title screen');
   assert.equal(await entry.run('$("speed").options[3].value'),'24 WPM','the earlier build has the old speed option bug');
   assert.equal(await entry.run('typeof paceResetNote'),'undefined','the earlier build has no pace reset note');
   // Create save data through the app UI before the upgrade.
   await entry.run('showTitle();optionsMenu()');
   await clickText(entry.run,'Parent dashboard');
   assert.equal(await entry.run('$("heading").textContent'),'Create a parent PIN');
   await fillInputs(entry.run,['2468','2468']);await pressEnter(entry.send);
   assert.equal(await entry.run('$("heading").textContent'),'Parent dashboard');
   await clickText(entry.run,'Close');
   await entry.run('showTitle();optionsMenu()');
   await clickText(entry.run,'Letter-friendly font');
   await waitFor(entry.run,'$("heading").textContent==="Options"','Options after the font choice');
   assert.equal(await entry.run('JSON.parse(localStorage.getItem("preferences")).easyFont'),true,'the earlier build saved the font preference');
   await clickText(entry.run,'Typing pace');
   assert.equal(await entry.run('$("heading").textContent'),'Typing pace');
   await clickText(entry.run,'24 WPM');await sleep(100);
   assert.equal(await entry.run('JSON.parse(localStorage.getItem("preferences")).speed'),null,'the earlier build saves speed: null for 24 WPM');
   assert.equal(await entry.run('Number.isNaN(pace())'),true,'the earlier build has the bad pace bug');
   await entry.run('showTitle()');
   await clickText(entry.run,'Players','#titleMenu');
   assert.equal(await entry.run('$("heading").textContent'),'Who’s playing?');
   await clickText(entry.run,'Rename current player');
   assert.equal(await entry.run('$("heading").textContent'),'Rename player');
   await fillInputs(entry.run,['Pace Tester']);await pressEnter(entry.send);
   await waitFor(entry.run,'$("heading").textContent==="Who’s playing?"','the Players menu after rename');
   await clickText(entry.run,'Back to game');
   await entry.run('showTitle()');
   const s=await state(entry);
   assert.equal(s.prefs.speed,null);
   assert.equal(s.prefs.easyFont,true);
   assert.equal(s.prefs.hands,true);
   assert.equal(s.prefs.guideLeft,false);
   assert.equal(s.playerName,'Pace Tester');
   assert(s.titlePlayers.includes('Pace Tester'),'title Players button shows the saved name');
   assert.equal(s.pinHash,64);
   assert.equal(entry.errors.length,0,'page errors while seeding: '+entry.errors.join(' | '));
   await sleep(300);
   await quitApp(entry,l);entry=null;
   console.log('Pass: public 12.4.0 build saved speed: null (24 WPM), player name, parent PIN and font preference');
   return 0;
  }
  // First start after the upgrade: the pace reset note opens at boot.
  await waitFor(entry.run,'document.readyState==="complete" && typeof players!=="undefined" && !!window.chezburberDesktop && $("panel").open','the typing pace reset note after the upgrade');
  const first=await state(entry);
  assert.equal(first.heading,'Typing pace reset','the pace reset note opens on the first start after the upgrade');
  assert(first.copy.includes('reset to 6 WPM'),'the reset note says the pace was reset to 6 WPM: '+first.copy);
  assert.equal(first.hasNote,true,'the upgraded build has the pace reset note');
  assert.equal(first.pageVersion,VERSION,'the upgraded build is version '+VERSION);
  assert.equal(first.prefs.speed,6,'the saved bad pace heals to 6 WPM');
  assert.equal(first.prefs.easyFont,true,'the saved font preference stays');
  assert.equal(first.prefs.hands,true,'the saved hands preference stays');
  assert.equal(first.prefs.guideLeft,false,'the saved guide preference stays');
  assert.equal(first.pace,6,'the game loads at 6 WPM');
  assert.equal(first.selectValue,'6','the speed select shows 6 WPM');
  assert.equal(first.easyread,true,'the saved letter-friendly font still loads');
  assert.equal(first.playerName,'Pace Tester','the saved player name stays');
  assert(first.playersText.includes('Pace Tester'),'the Players button shows the saved name');
  assert(first.titlePlayers.includes('Pace Tester'),'the title Players button shows the saved name');
  assert.equal(first.pinHash,64,'the saved parent PIN stays');
  await clickText(entry.run,'Got it');
  assert.equal(await entry.run('$("panel").open'),false,'Got it closes the pace reset note');
  await entry.run('showTitle();aboutGame()');
  assert.equal(await entry.run('$("heading").textContent'),'About Chezburber and the Lost Keys');
  assert.equal(await entry.run('$("copy").textContent.startsWith('+JSON.stringify('Version '+VERSION+'.')+')'),true,'About shows the upgraded version');
  await entry.run('$("panel").close()');
  assert.equal(entry.errors.length,0,'page errors after the upgrade: '+entry.errors.join(' | '));
  await sleep(300);
  await quitApp(entry,l);entry=null;
  // Second start: the note must not show again.
  const port2=await freePort();
  l=launch(port2);
  entry=await connect(port2,l.child,l.getErr);
  await waitFor(entry.run,'document.readyState==="complete" && typeof players!=="undefined" && !!window.chezburberDesktop','the upgraded title screen');
  await sleep(500);
  const second=await state(entry);
  assert.equal(second.panelOpen,false,'the pace reset note does not show on the next start');
  assert.notEqual(second.heading,'Typing pace reset','the pace reset note is gone on the next start');
  assert.equal(second.prefs.speed,6,'the healed pace stays saved');
  assert.equal(second.prefs.easyFont,true,'the saved font preference still stays');
  assert.equal(second.pace,6,'the game still starts at 6 WPM');
  assert.equal(second.playerName,'Pace Tester','the player name still stays');
  assert(second.titlePlayers.includes('Pace Tester'),'the title Players button still shows the saved name');
  assert.equal(second.pinHash,64,'the parent PIN still stays');
  assert.equal(entry.errors.length,0,'page errors on the second start: '+entry.errors.join(' | '));
  await sleep(200);
  await quitApp(entry,l);entry=null;
  console.log('Pass: upgraded app kept the save, healed the pace to 6 WPM and showed the reset note only once');
  return 0;
 }catch(e){
  console.error('Windows upgrade pace check failed:',e&&e.stack||e);
  if(entry){
   try{console.error('Page state:',JSON.stringify(await state(entry)))}catch{}
   console.error('Page errors:',entry.errors.slice(0,8));
  }else if(l)console.error('stderr tail:',l.getErr().slice(-1200));
  try{entry&&entry.ws.close()}catch{}
  await stop(l);
  return 1;
 }finally{
  try{entry&&entry.ws.close()}catch{}
  if(l&&l.child.exitCode===null)await stop(l);
 }
}

main().then(c=>process.exit(c));
