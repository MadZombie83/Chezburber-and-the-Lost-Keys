// Layout check for the daily reward message (#toast).
// Needs Node 22+ (global WebSocket/fetch) and Chrome/Chromium (set CHROME to pick a binary).
// Usage: node layout-check.cjs
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),net=require('net');
const {pathToFileURL}=require('url');
const {setTimeout:sleep}=require('timers/promises');
const messages=[
 'Daily challenge complete! Daily typing reward earned.',
 'Daily challenge complete! Winter warm-up reward earned.',
 'Daily challenge complete! Spring sprint reward earned.',
 'Daily challenge complete! Summer streak reward earned.',
 'Daily challenge complete! Autumn amble reward earned.'
];
const widths=[641,660,667,680,700,720,740,755,760,768,800,820,840,860,900,940,980,981,1024,1100,1280,1366,1600,1920];
const heights=[561,600,700,800,1080];
const narrows=[[360,600],[360,640],[375,667],[390,600],[390,800],[400,700],[430,800],[480,800],[568,600],[600,640],[640,561],[640,640],[640,700],[640,800]];
const shorts=[[568,360],[568,390],[600,360],[640,360],[640,390],[667,375],[700,400],[740,420],[755,390],[756,390],[760,390],[760,520],[844,390],[900,500],[980,520],[1024,600],[1280,600],[1366,560]];
// The HUD must stay visible at these sizes (the message fits clear of it).
const hudMustStay=[[360,640],[568,390],[641,561],[660,600],[667,375],[760,520],[1280,850],[1920,1080]];
function findChrome(){
 for(const p of [process.env.CHROME,'google-chrome','google-chrome-stable','chromium','chromium-browser'].filter(Boolean)){
  if(p.includes(path.sep)&&fs.existsSync(p))return p;
  for(const dir of (process.env.PATH||'').split(path.delimiter)){
   const f=path.join(dir,p);
   if(fs.existsSync(f))return f
  }
 }
 return null
}
function freePort(){
 return new Promise((res,rej)=>{const s=net.createServer();s.once('error',rej);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>res(p))})})
}
async function main(){
 const chrome=findChrome();
 if(!chrome){console.log('Skip layout check: Chrome/Chromium not found (set CHROME).');return 0}
 const port=await freePort(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'lk-layout-'));
 const child=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','--remote-allow-origins=*','about:blank'],{stdio:'ignore'});
 let ws;
 try{
  let page;
  for(let i=0;i<60&&!page;i++){
   await sleep(150);
   try{page=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')}catch{}
  }
  if(!page)throw new Error('Chrome did not start');
  ws=new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
  let id=0;const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.rej(new Error(JSON.stringify(m.error))):p.res(m.result)}};
  const send=(method,params={})=>new Promise((res,rej)=>{const i=++id;pending.set(i,{res,rej});ws.send(JSON.stringify({id:i,method,params}))});
  const run=async expr=>{const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result.value};
  await send('Page.enable');await send('Runtime.enable');
  const url=pathToFileURL(path.join(__dirname,'LostKeys.html')).href;
  await send('Page.navigate',{url});await sleep(500);
  await run(`localStorage.clear();'ok'`);await send('Page.reload');await sleep(600);
  const measure=mustStay=>`(msgs=>{
   const R=el=>{const b=el.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]};
   const vis=el=>{if(!el||el.hidden)return false;const s=getComputedStyle(el),b=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0};
   const t=$('toast'),sec=document.querySelector('main > section'),sb=R(sec);
   const base=JSON.stringify([R(document.querySelector('header .identity')),R(document.querySelector('header nav')),R($('sky')),R(document.querySelector('article')),R($('hint'))]);
   const els=[...document.querySelectorAll('button, select, h1, #players, #prompt, #passage, #tag, h2, #hint, #finger, #team, #score, #watch, #practice, #banner, #hud, #tip, header .identity, header nav')].filter(el=>el!==t&&!el.closest('dialog:not([open])'));
   const ov=(a,c)=>!(a[2]<=c[0]||a[0]>=c[2]||a[3]<=c[1]||a[1]>=c[3]);
   const bad=[];
   for(const msg of msgs){
    t.textContent=msg;t.hidden=false;
    const tr=R(t);
    const hits=els.filter(vis).map(el=>({k:el.id?'#'+el.id:el.tagName.toLowerCase()+'.'+el.className,r:R(el)})).filter(it=>ov(tr,it.r)).map(it=>it.k+' '+JSON.stringify(it.r.map(Math.round)));
    const inside=tr[0]>=0&&tr[2]<=innerWidth&&tr[1]>=sb[1]-0.5&&tr[3]<=sb[3]+0.5;
    if(!inside)hits.push('outside scene '+tr.map(Math.round).join(','));
    const now=JSON.stringify([R(document.querySelector('header .identity')),R(document.querySelector('header nav')),R($('sky')),R(document.querySelector('article')),R($('hint'))]);
    if(now!==base)hits.push('layout moved');
    if(${mustStay}&&getComputedStyle($('hud')).visibility==='hidden')hits.push('hud hidden');
    if(hits.length)bad.push(msg+': '+hits.join(' ; '));
   }
   t.hidden=true;t.textContent='';
   return JSON.stringify(bad);
  })(${JSON.stringify(messages)})`;
  let cases=0,failed=0;
  async function check(label,W,H,mustStay){
   await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
   await sleep(22);
   const bad=JSON.parse(await run(measure(mustStay)));
   cases++;
   if(bad.length){failed++;console.log('FAIL',label,`${W}x${H}`,bad.join(' || '))}
  }
  for(const mode of ['today','school']){
   if(mode==='school')await run(`reset(true,0);'school'`);
   else await run(`showTitle();$('titleMenu').children[0].onclick();'today'`);
   for(const H of heights)for(const W of widths)await check(mode,W,H,false);
   for(const [W,H] of narrows)await check(mode,W,H,false);
   for(const [W,H] of shorts)await check(mode,W,H,false);
   for(const [W,H] of hudMustStay)await check('hud-visible '+mode,W,H,true);
  }
  if(failed){console.log(`Fail: ${failed} of ${cases} layout cases failed`);return 1}
  console.log(`Pass: daily reward message clears buttons, labels, HUD, banner and tip for all five seasonal titles across ${cases} layout cases, with no layout movement; the HUD stays visible at ${hudMustStay.length} normal sizes`);
  return 0
 }catch(err){console.error('Layout check error:',err.message);return 1}
 finally{try{ws&&ws.close()}catch{};try{child.kill('SIGKILL')}catch{};await sleep(100);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}}
}
main().then(code=>process.exit(code));
