// Packaged desktop app check through the Chromium debug port.
// Usage: node desktop/app-check.cjs [path-to-executable]
// Linux: uses xvfb-run when DISPLAY is not set and a throwaway XDG_CONFIG_HOME.
// Windows: runs the .exe directly with throwaway APPDATA and LOCALAPPDATA (never the real save folder).
// macOS: runs the .app executable directly with a throwaway profile.
// All platforms: CHEZBURBER_USER_DATA points the app at a throwaway profile.
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),net=require('net'),assert=require('assert');
const {setTimeout:sleep}=require('timers/promises');
const shots=process.env.SHOTS||'',VERSION=require('./package.json').version;
function freePort(){return new Promise((res,rej)=>{const s=net.createServer();s.once('error',rej);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>res(p))})})}
function launch(exe,port,config){
 const nativeWin=process.platform==='win32',nativeMac=process.platform==='darwin',wineWin=!nativeWin&&!nativeMac&&exe.toLowerCase().endsWith('.exe'),direct=nativeWin||nativeMac||!!process.env.DISPLAY;
 const env={...process.env};
 const userData=path.join(config,'userdata');
 env.CHEZBURBER_USER_DATA=userData;
 if(nativeWin){
  // Native Windows: isolate Electron's profile and caches inside the throwaway config folder.
  env.APPDATA=path.join(config,'appdata');env.LOCALAPPDATA=path.join(config,'localappdata');
  fs.mkdirSync(env.APPDATA,{recursive:true});fs.mkdirSync(env.LOCALAPPDATA,{recursive:true});
 }else if(nativeMac){
  // macOS: keep the saved game profile inside the throwaway config folder.
  fs.mkdirSync(userData,{recursive:true});
 }else{
  Object.assign(env,{XDG_CONFIG_HOME:config,XDG_SESSION_TYPE:'x11',WAYLAND_DISPLAY:'',APPIMAGE_EXTRACT_AND_RUN:'1'});
 }
 let cmd,argv,logPath=null,fd;
 if(wineWin){
  // Windows build under Wine: isolated Wine prefix inside the throwaway config folder.
  env.WINEPREFIX=path.join(config,'wineprefix');env.WINEDEBUG='-all';
  const wine=process.env.WINE||'wine64',args=['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--remote-debugging-port='+port];
  cmd=direct?wine:'xvfb-run';argv=direct?[exe,...args]:['-a','-s','-screen 0 1366x768x24',wine,exe,...args];
  logPath=path.join(config,'wine-log-'+port+'.txt');fd=fs.openSync(logPath,'a');
 }else if(nativeMac){
  cmd=exe;argv=['--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+userData];
 }else if(nativeWin){
  cmd=exe;argv=['--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+userData];
 }else{
  const args=['--ozone-platform=x11','--remote-debugging-port='+port];
  cmd=direct?exe:'xvfb-run';argv=direct?args:['-a','-s','-screen 0 1366x768x24',exe,...args];
 }
 const child=spawn(cmd,argv,{env,stdio:wineWin?['ignore',fd,fd]:['ignore','ignore','pipe']});
 if(fd!==undefined)fs.closeSync(fd);
 let err='';if(!wineWin)child.stderr.on('data',d=>{err+=d;if(err.length>4000)err=err.slice(-4000)});
 const getErr=()=>{if(wineWin){try{return fs.readFileSync(logPath,'utf8').slice(-4000)}catch{return ''}}return err};
 return {child,getErr,isWine:wineWin,isNativeWin:nativeWin,isNativeMac:nativeMac,prefix:env.WINEPREFIX};
}
async function connect(port,child,getErr){
 let page;
 for(let i=0;i<240&&!page;i++){
  await sleep(150);
  if(child.exitCode!==null)throw Error('App exited early with code '+child.exitCode+': '+getErr().slice(-1000));
  try{page=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page'&&t.url.startsWith('file:'))}catch{}
 }
 if(!page)throw Error('No game page from debug port. stderr: '+getErr().slice(-1000));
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
async function enter(send){
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',text:'\r',unmodifiedText:'\r',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
 await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
}
async function clickText(run,text,where='#opts'){
 await run(`(()=>{const b=[...document.querySelectorAll(${JSON.stringify(where)}+' button')].find(x=>x.textContent.trim().startsWith(${JSON.stringify(text)}));if(!b)throw Error('button not found: '+${JSON.stringify(text)});b.click();return true})()`);
}
async function fill(run,values){
 await run(`(()=>{const f=document.querySelector('#opts form');${JSON.stringify(values)}.forEach((v,i)=>{f.querySelectorAll('input')[i].value=v});f.querySelector('input').focus();return true})()`);
}
async function closeApp(entry){
 try{await entry.run('showTitle();document.querySelector("#titleScreen").hidden=false');}catch{}
 try{await entry.run('window.chezburberDesktop&&window.chezburberDesktop.quit()');}catch{}
 await sleep(200);
}
async function stopChild(l){
 if(!l||!l.child||l.child.exitCode!==null)return;
 try{l.child.kill()}catch{}
 if(l.isNativeWin)return;
 await sleep(200);
 if(l.child.exitCode===null){try{l.child.kill('SIGKILL')}catch{}}
}
async function main(){
 const defaultExe=process.platform==='win32'?path.join(__dirname,'dist','win-unpacked','Chezburber and the Lost Keys.exe'):process.platform==='darwin'?path.join(__dirname,'dist','mac-universal','Chezburber and the Lost Keys.app','Contents','MacOS','Chezburber and the Lost Keys'):path.join(__dirname,'dist','linux-unpacked','chezburber');
 const exe=process.argv[2]?path.resolve(process.argv[2]):defaultExe;
 const legacyPace=process.argv.includes('--legacy-pace');
 assert(fs.existsSync(exe),'packaged executable not found: '+exe);
 const config=fs.mkdtempSync(path.join(os.tmpdir(),'lk-desktop-check-'));
 const port=await freePort();let l=launch(exe,port,config),entry;
 try{
  entry=await connect(port,l.child,l.getErr);
  for(let i=0;i<100;i++){
   await sleep(100);
   try{if(await entry.run('document.readyState==="complete" && typeof titleOpen!=="undefined" && typeof optionsMenu==="function" && typeof showTitle==="function" && typeof guard!=="undefined" && typeof players!=="undefined" && typeof tutor!=="undefined"'))break;}catch{}
  }
  await entry.run('document.fonts&&document.fonts.ready');
  await sleep(300);
  assert.equal(await entry.run('location.protocol'),'file:');
  assert.equal(await entry.run('typeof window.chezburberDesktop==="object" && typeof window.chezburberDesktop.printCertificate==="function" && typeof window.chezburberDesktop.saveCertificatePdf==="function"'),true,'desktop bridge exposed');
  assert.equal(await entry.run('titleOpen && !$("titleScreen").hidden && $("titleMenu").children.length==='+(legacyPace?5:4)),true,'title page ready');
  if(!legacyPace){
   assert.equal(await entry.run(`(()=>{const m=$('titleMenu'),b=$('titleOptions'),s=b.querySelector('svg'),r=b.getBoundingClientRect();return ![...m.children].some(x=>x.textContent.trim()==='Options')&&b.getAttribute('aria-label')==='Options'&&b.title==='Options'&&!!s&&r.width>=44&&r.height>=44})()`),true,'title corner Options gear replaces the mini Options button');
  }
  if(shots)await entry.send('Page.captureScreenshot',{format:'png'}).then(r=>fs.writeFileSync(path.join(shots,'lk-desktop-title-check.png'),Buffer.from(r.data,'base64'))).catch(()=>{});
  // PIN setup and first gate.
  const openTitleOptions=async()=>{
   if(legacyPace)await clickText(entry.run,'Options','#titleMenu');
   else await entry.run('$("titleOptions").click()');
   await sleep(80);
  };
  await openTitleOptions();await clickText(entry.run,'Parent dashboard');
  assert.equal(await entry.run('$("heading").textContent'),'Create a parent PIN');
  await fill(entry.run,['2468','2468']);await enter(entry.send);
  assert.equal(await entry.run('$("heading").textContent'),'Parent dashboard');
  assert.equal(await entry.run('JSON.parse(localStorage.getItem("lostkeys.parent.pin.1")).hash.length'),64);
  await clickText(entry.run,'Close');
  // Manual pace choice keeps a numeric pace in the packaged app. The public 12.4.0 zip predates the fix.
  if(!legacyPace){
   await entry.run('showTitle();optionsMenu()');await clickText(entry.run,'Typing pace');
   await clickText(entry.run,'24 WPM');await sleep(80);
   assert.equal(await entry.run('pace()===24 && $("speed").value==="24"'),true,'Options pace choice sets 24 WPM');
   assert.equal(await entry.run('JSON.parse(localStorage.getItem("preferences")).speed'),24,'chosen pace is saved');
   await entry.run('setPace(6)');
   await entry.run('showTitle();aboutGame()');
   assert.equal(await entry.run('$("heading").textContent'),'About Chezburber and the Lost Keys');
   assert.equal(await entry.run('$("copy").textContent.startsWith('+JSON.stringify('Version '+VERSION+'.')+')'),true,'About shows the version');
   await entry.run('$("panel").close()');
   // A bad saved pace from the old bug resets to 6 WPM with a one-time note.
   await entry.run('localStorage.setItem("preferences",JSON.stringify({speed:null,hands:true}))');
   await entry.send('Page.reload');
   for(let i=0;i<100;i++){
    await sleep(100);
    try{if(await entry.run('document.readyState==="complete" && typeof players!=="undefined" && !!window.chezburberDesktop && $("panel").open'))break;}catch{}
   }
   assert.equal(await entry.run('$("heading").textContent'),'Typing pace reset','pace reset note opens after reload with a bad saved pace');
   assert.equal(await entry.run('$("copy").textContent.includes("reset to 6 WPM")'),true,'pace reset note copy');
   assert.equal(await entry.run('pace()'),6,'bad saved pace loads at 6 WPM');
   assert.equal(await entry.run('JSON.parse(localStorage.getItem("preferences")).speed'),6,'bad saved pace heals to 6 WPM');
   await clickText(entry.run,'Got it');
   assert.equal(await entry.run('$("panel").open'),false,'Got it closes the pace reset note');
   await entry.send('Page.reload');
   for(let i=0;i<100;i++){
    await sleep(100);
    try{if(await entry.run('document.readyState==="complete" && typeof players!=="undefined" && !!window.chezburberDesktop'))break;}catch{}
   }
   assert.equal(await entry.run('$("panel").open'),false,'pace reset note shows only once');
  }
  // Classroom edition on: student menus hide dashboard/delete; direct call needs PIN.
  await entry.run('showTitle();optionsMenu()');await clickText(entry.run,'Adult controls');
  assert.equal(await entry.run('$("heading").textContent'),'Parent PIN');
  await fill(entry.run,['2468']);await enter(entry.send);
  assert.equal(await entry.run('$("heading").textContent'),'Adult controls');
  if(shots)await entry.send('Page.captureScreenshot',{format:'png'}).then(r=>fs.writeFileSync(path.join(shots,'lk-desktop-adult-controls-check.png'),Buffer.from(r.data,'base64'))).catch(()=>{});
  await clickText(entry.run,'Classroom edition');assert((await entry.run('$("opts").textContent')).includes('Classroom edition · On'));
  await clickText(entry.run,'Close');
  assert.equal(await entry.run('guard.classroom()'),true);
  await entry.run('showTitle();optionsMenu()');
  const studentOpts=await entry.run('$("opts").textContent');
  assert(!studentOpts.includes('Parent dashboard')&&!studentOpts.includes('Delete player')&&studentOpts.includes('Adult controls'),'student Options hides gated items');
  await entry.run('$("panel").close()');
  await entry.run('players.deleteList()');
  assert.equal(await entry.run('$("heading").textContent'),'Parent PIN');
  await fill(entry.run,['0000']);await enter(entry.send);
  assert.equal(await entry.run('$("copy").textContent'),'That PIN is not right. Try again.');
  await clickText(entry.run,'Cancel');
  // Play a few keys in Typing school with the debug keyboard path.
  await entry.run('reset(true,0)');
  await entry.send('Page.bringToFront');
  // New builds put an Options gear in the in-game header; the public 12.4.0 zip predates it.
  if(!legacyPace){
   assert.equal(await entry.run(`(()=>{const nav=document.querySelector('header nav'),b=$('options'),s=b.querySelector('svg'),r=b.getBoundingClientRect();return [...nav.children].map(x=>x.id).join(',')==='crew,map,music,options,pause'&&b.getAttribute('aria-label')==='Options'&&b.title==='Options'&&!!s&&r.width>=44&&r.height>=44&&!titleOpen&&$('titleScreen').hidden})()`),true,'in-game header Options gear');
   await entry.run('$("options").click()');await sleep(80);
   assert.equal(await entry.run('$("panel").open && $("heading").textContent==="Options"'),true,'header gear opens Options mid-lesson');
   await entry.run('$("panel").close()');
  }
  const firstStep=await entry.run('text()');
  for(const ch of firstStep){
   const vk=ch.toUpperCase().charCodeAt(0);
   await entry.send('Input.dispatchKeyEvent',{type:'keyDown',key:ch,code:'Key'+ch.toUpperCase(),text:ch,unmodifiedText:ch,windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
   await entry.send('Input.dispatchKeyEvent',{type:'keyUp',key:ch,code:'Key'+ch.toUpperCase(),windowsVirtualKeyCode:vk,nativeVirtualKeyCode:vk});
  }
  assert.equal(await entry.run('step'),1,'real keyboard input completes tutorial step 0 and moves to step 1; state: '+await entry.run('JSON.stringify({n,step,mode,titleOpen,open:$("panel").open})'));
  assert.equal(await entry.run('n'),0);
  // Certificate preview with the real bridge, then Close.
  await entry.run(`(()=>{const k=players.key('tutor.1');const t=JSON.parse(localStorage.getItem(k)||'{"keys":{},"history":[],"next":0,"best":{},"seconds":0}');t.best=Object.fromEntries([...Array(21)].map((_,i)=>[i,95]));localStorage.setItem(k,JSON.stringify(t));})()`);
  await entry.send('Page.reload');
  for(let i=0;i<100;i++){
   await sleep(100);
   try{if(await entry.run('document.readyState==="complete" && typeof tutor!=="undefined" && !!window.chezburberDesktop'))break;}catch{}
  }
  await entry.run('tutor.report()');await clickText(entry.run,'Print certificate');
  assert.equal(await entry.run('document.body.classList.contains("preview")'),true,'real bridge opens certificate preview');
  assert.equal(await entry.run('!!window.chezburberDesktop && typeof $("awardPdf").onclick==="function"'),true);
  if(shots)await entry.send('Page.captureScreenshot',{format:'png'}).then(r=>fs.writeFileSync(path.join(shots,'lk-desktop-certificate-check.png'),Buffer.from(r.data,'base64'))).catch(()=>{});
  await clickText(entry.run,'Close','#awardBar');
  assert.equal(await entry.run('document.body.classList.contains("preview")'),false);
  assert((await entry.run('$("heading").textContent')).includes('Progress'));
  await entry.run('$("panel").close()');
  assert.equal(entry.errors.length,0,'page errors: '+entry.errors.join(' | '));
  // Quit through the title Escape/Exit game path and check exit code.
  await entry.run('showTitle();exitConfirm()');
  assert.equal(await entry.run('$("heading").textContent'),'Exit game?');
  await clickText(entry.run,'Exit game');
  let code=null;for(let i=0;i<40&&code===null;i++){await sleep(100);if(l.child.exitCode!==null)code=l.child.exitCode;}
  assert.equal(code,0,'Exit game quits the desktop app cleanly');
  entry.ws.close();entry=null;
  // Restart on the same profile: PIN, classroom mode and player stats persist.
  const port2=await freePort();l=launch(exe,port2,config);
  entry=await connect(port2,l.child,l.getErr);
  for(let i=0;i<100;i++){
   await sleep(100);
   try{if(await entry.run('document.readyState==="complete" && typeof guard!=="undefined" && typeof players!=="undefined" && typeof tutor!=="undefined" && typeof showTitle==="function" && typeof optionsMenu==="function"'))break;}catch{}
  }
  assert.equal(await entry.run('guard.classroom()'),true,'classroom setting persists across restart');
  assert.equal(await entry.run('JSON.parse(localStorage.getItem("lostkeys.parent.pin.1")).hash.length'),64,'PIN persists across restart');
  await entry.run('showTitle();optionsMenu()');await clickText(entry.run,'Adult controls');
  assert.equal(await entry.run('$("heading").textContent'),'Parent PIN');
  await fill(entry.run,['2468']);await enter(entry.send);
  assert.equal(await entry.run('$("heading").textContent'),'Adult controls');
  await clickText(entry.run,'Classroom edition');await clickText(entry.run,'Close');
  await entry.run('tutor.report()');
  assert((await entry.run('$("copy").textContent')).includes('21/21 stars')||(await entry.run('$("opts").textContent')).includes('21/21'),'saved report data persists');
  await entry.run('$("panel").close()');
  assert.equal(entry.errors.length,0,'page errors after restart: '+entry.errors.join(' | '));
  await closeApp(entry);
  await sleep(300);await stopChild(l);
  console.log('Pass: '+(l.isWine?'Windows build (Wine)':l.isNativeWin?'Windows build (native)':l.isNativeMac?'macOS app':exe.toLowerCase().endsWith('.appimage')?'AppImage':exe.toLowerCase().includes('flatpak')?'Flatpak':'packaged desktop app')+': title, bridge, PIN setup/lock, Classroom student blocks, real key input, certificate preview, Exit game and restart persistence');
  return 0;
 }catch(e){
  console.error('Desktop app check failed:',e&&e.stack||e);
  if(entry)console.error('Page errors:',entry.errors.slice(0,8));else if(l)console.error('stderr tail:',l.getErr().slice(-1200));
  await closeApp(entry||{}).catch(()=>{});
  await stopChild(l);
  return 1;
 }finally{
  try{entry&&entry.ws.close()}catch{}
  if(l&&l.isNativeWin){if(l.child.exitCode===null){try{spawnSync('taskkill',['/PID',String(l.child.pid),'/T','/F'],{stdio:'ignore',timeout:5000})}catch{}}}else{await stopChild(l)}
  if(l&&l.isWine){try{spawnSync('wineserver',['-k'],{env:{...process.env,WINEPREFIX:l.prefix},stdio:'ignore',timeout:5000})}catch{};await sleep(1800);try{spawnSync('pkill',['-x','winedbg'],{stdio:'ignore',timeout:3000})}catch{}}
  await sleep(100);try{fs.rmSync(config,{recursive:true,force:true,maxRetries:10,retryDelay:300})}catch{}
 }
}
main().then(c=>process.exit(c));
