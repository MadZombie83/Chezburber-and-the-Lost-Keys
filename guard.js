// Parent PIN protection for learning analytics: Parent dashboard, saved-data deletion and Classroom edition.
const guard=(()=>{
 const PIN_KEY='lostkeys.parent.pin.1',CLASS_KEY='lostkeys.classroom.1',LOCK_KEY='lostkeys.parent.lock.1';
 const ITERS=1200,MAX_FAILS=5,LOCK_MS=20000;
 // Small pure-JS SHA-256 so the same salted PIN hash works offline in every browser and in tests.
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 function sha256(text){
  const b=[];for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);if(c<128)b.push(c);else if(c<2048)b.push(192|(c>>6),128|(c&63));else b.push(224|(c>>12),128|((c>>6)&63),128|(c&63))}
  const len=b.length;b.push(128);while(b.length%64!==56)b.push(0);
  const bits=len*8;b.push(0,0,0,0,(bits>>>24)&255,(bits>>>16)&255,(bits>>>8)&255,bits&255);
  const h=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const rotr=(x,n)=>((x>>>n)|(x<<(32-n)))>>>0;
  for(let j=0;j<b.length;j+=64){
   const w=new Array(64);
   for(let i=0;i<16;i++)w[i]=((b[j+i*4]<<24)|(b[j+i*4+1]<<16)|(b[j+i*4+2]<<8)|b[j+i*4+3])>>>0;
   for(let i=16;i<64;i++){const s0=(rotr(w[i-15],7)^rotr(w[i-15],18)^(w[i-15]>>>3))>>>0,s1=(rotr(w[i-2],17)^rotr(w[i-2],19)^(w[i-2]>>>10))>>>0;w[i]=(w[i-16]+s0+w[i-7]+s1)>>>0}
   let [a,bb,c,d,e,f,g,hh]=h;
   for(let i=0;i<64;i++){
    const S1=(rotr(e,6)^rotr(e,11)^rotr(e,25))>>>0,ch=((e&f)^((~e)&g))>>>0,t1=(hh+S1+ch+K[i]+w[i])>>>0;
    const S0=(rotr(a,2)^rotr(a,13)^rotr(a,22))>>>0,maj=((a&bb)^(a&c)^(bb&c))>>>0,t2=(S0+maj)>>>0;
    hh=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=bb;bb=a;a=(t1+t2)>>>0
   }
   h[0]=(h[0]+a)>>>0;h[1]=(h[1]+bb)>>>0;h[2]=(h[2]+c)>>>0;h[3]=(h[3]+d)>>>0;h[4]=(h[4]+e)>>>0;h[5]=(h[5]+f)>>>0;h[6]=(h[6]+g)>>>0;h[7]=(h[7]+hh)>>>0
  }
  return h.map(x=>x.toString(16).padStart(8,'0')).join('')
 }
 function salt(){
  let out='';try{if(globalThis.crypto&&crypto.getRandomValues){const a=new Uint8Array(16);crypto.getRandomValues(a);for(const x of a)out+=x.toString(16).padStart(2,'0')}}catch{}
  if(out.length!==32){out='';for(let i=0;i<32;i++)out+='0123456789abcdef'[Math.floor(Math.random()*16)]}
  return out
 }
 function derive(pin,s,iters=ITERS){let h=sha256(s+'|'+pin);for(let i=1;i<iters;i++)h=sha256(h+s+'|'+pin);return h}
 function read(key){try{return localStorage.getItem(key)}catch{return null}}
 function state(){
  const raw=read(PIN_KEY);if(raw===null)return 'none';
  try{const v=JSON.parse(raw);if(!v||v.v!==1||typeof v.salt!=='string'||!/^[0-9a-f]{32}$/.test(v.salt)||!Number.isInteger(v.iters)||v.iters<1||v.iters>5000||typeof v.hash!=='string'||!/^[0-9a-f]{64}$/.test(v.hash))return 'bad';return 'ok'}catch{return 'bad'}
 }
 function checkPin(pin){
  try{const v=JSON.parse(localStorage.getItem(PIN_KEY));if(!v||v.v!==1)return false;const h=derive(pin,v.salt,v.iters);let diff=h.length^v.hash.length;for(let i=0;i<h.length;i++)diff|=h.charCodeAt(i)^v.hash.charCodeAt(i);return diff===0}catch{return false}
 }
 function setPin(pin){
  const s=salt(),v={v:1,salt:s,iters:ITERS,hash:derive(pin,s,ITERS)};
  try{localStorage.setItem(PIN_KEY,JSON.stringify(v));return checkPin(pin)}catch{return false}
 }
 let fails=0,lockedUntil=0;
 function saveLock(f,u){fails=f;lockedUntil=u;try{localStorage.setItem(LOCK_KEY,JSON.stringify({v:1,fails:f,until:u}))}catch{}}
 function clearLock(){fails=0;lockedUntil=0;try{localStorage.removeItem(LOCK_KEY)}catch{}}
 function lockState(){
  const now=Date.now();let raw,ok=true;try{raw=localStorage.getItem(LOCK_KEY)}catch{ok=false}
  if(!ok||raw===null)return {fails,until:lockedUntil};
  let v=null,valid=false;
  try{v=JSON.parse(raw);valid=!!(v&&v.v===1&&Number.isInteger(v.fails)&&v.fails>=0&&v.fails<MAX_FAILS&&typeof v.until==='number'&&Number.isFinite(v.until)&&v.until>=0)}catch{}
  if(!valid){const u=Math.max(lockedUntil,now+LOCK_MS);saveLock(0,u);return {fails:0,until:u}}
  return {fails:Math.max(fails,v.fails),until:Math.min(Math.max(lockedUntil,v.until),now+LOCK_MS)}
 }
 const tokens=new Map(),TOKEN_MS=5*60*1000;
 function mint(){const t='owner-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2);tokens.set(t,Date.now()+TOKEN_MS);if(tokens.size>50){const first=tokens.keys().next().value;tokens.delete(first)}return t}
 function validToken(t){if(typeof t!=='string'||!tokens.has(t))return false;if(Date.now()>tokens.get(t)){tokens.delete(t);return false}return true}
 function classroom(){const raw=read(CLASS_KEY);if(raw===null)return false;try{const v=JSON.parse(raw);return !!(v&&v.v===1&&v.enabled===true)}catch{return false}}
 function setClassroom(on){try{localStorage.setItem(CLASS_KEY,JSON.stringify({v:1,enabled:!!on}));return classroom()===!!on}catch{return false}}
 const COPY={
  'Parent dashboard':'Enter the parent PIN to open the Parent dashboard.',
  'Delete saved data':'Enter the parent PIN to delete player data and learning analytics. This cannot be undone.',
  'Player report':'Enter the parent PIN to open another player’s progress report.',
  'Adult controls':'Enter the parent PIN to open adult controls.'
 };
 function close(){const p=$('panel');if(p&&p.open)try{p.close()}catch{}}
 function buildForm(heading,copy,mode,purpose,onOk,onCancel){
  dialog(heading,copy,[]);
  const form=document.createElement('form'),pin=document.createElement('input');
  pin.type='password';pin.inputMode='numeric';pin.autocomplete='off';pin.maxLength=8;pin.placeholder='4 to 8 digits';
  pin.setAttribute('aria-label',mode==='setup'?'New parent PIN':'Parent PIN');
  const confirm=mode==='setup'?document.createElement('input'):null;
  if(confirm){confirm.type='password';confirm.inputMode='numeric';confirm.autocomplete='off';confirm.maxLength=8;confirm.placeholder='Type it again';confirm.setAttribute('aria-label','Confirm parent PIN')}
  const submit=document.createElement('button'),cancel=document.createElement('button');
  submit.type='submit';submit.className='gold';submit.textContent=mode==='setup'?'Save PIN':'Unlock';
  cancel.type='button';cancel.textContent='Cancel';
  cancel.onclick=()=>{close();if(onCancel)onCancel()};
  form.onsubmit=e=>{
   e.preventDefault();
   const value=String(pin.value||'').trim();
   if(mode==='setup'){
    if(!/^\d{4,8}$/.test(value)){$('copy').textContent='Use 4 to 8 digits.';pin.focus?.();pin.select?.();return}
    if(String(confirm.value||'').trim()!==value){$('copy').textContent='The PINs do not match. Try again.';confirm.value='';confirm.focus?.();return}
    if(!setPin(value)){$('copy').textContent='Could not save the PIN. Check browser storage.';return}
    close();onOk(mint());return
   }
   const now=Date.now(),lock=lockState();
   if(now<lock.until){$('copy').textContent='Too many wrong tries. Wait '+Math.ceil((lock.until-now)/1000)+' seconds.';pin.value='';pin.focus?.();return}
   if(/^\d{4,8}$/.test(value)&&checkPin(value)){clearLock();close();onOk(mint());return}
   const nextFails=lock.fails+1;
   if(nextFails>=MAX_FAILS){saveLock(0,now+LOCK_MS);$('copy').textContent='Too many wrong tries. Wait 20 seconds.'}
   else{saveLock(nextFails,0);$('copy').textContent='That PIN is not right. Try again.'}
   pin.value='';pin.focus?.();pin.select?.()
  };
  form.append(pin);if(confirm)form.append(confirm);form.append(submit,cancel);$('opts').append(form);
  pin.focus?.()
 }
 function authorize(purpose,onOk,onCancel){
  const s=state();
  if(s==='bad'){dialog('Parent PIN','The parent PIN data is damaged. Saved data is safe. Clear this site’s data in the browser to set a new PIN.',[['Close',()=>{if(onCancel)onCancel()}]]);return}
  const copy=COPY[purpose]||'Enter the parent PIN to continue.';
  if(s==='none')buildForm('Create a parent PIN','Choose a 4 to 8 digit PIN for a parent or teacher. Keep it private from students. You need it to open the Parent dashboard, delete saved data and change Classroom edition.','setup',purpose,onOk,onCancel);
  else buildForm('Parent PIN',copy,'unlock',purpose,onOk,onCancel);
 }
 function openAdultControls(token){
  if(!validToken(token))return adultControls();
  const on=classroom();
  dialog('Adult controls','Only a parent or teacher should use these controls. The parent PIN protects this panel, the Parent dashboard and deleting saved data.',[
   ['Parent dashboard',()=>{if(typeof tutor!=='undefined'&&tutor.dashboard)tutor.dashboard(token)},'Compare players'],
   ['Delete player or saved data',()=>{if(typeof players!=='undefined'&&players.deleteList)players.deleteList('',token)},'Remove players or learning analytics'],
   ['Classroom edition · '+(on?'On':'Off'),()=>{
     if(!validToken(token))return adultControls();
     if(!setClassroom(!on)){dialog('Classroom edition','Could not save the Classroom edition setting. Check browser storage.',[['Back',()=>openAdultControls(token)]]);return}
     openAdultControls(token)
   },on?'Student delete actions are blocked':'Keep student delete actions behind the PIN'],
   ['Close',()=>{}]
  ]);
 }
 function adultControls(){authorize('Adult controls',token=>openAdultControls(token))}
 return {authorize,validToken,classroom,adultControls,reserved:k=>k===PIN_KEY||k===CLASS_KEY||k===LOCK_KEY,PIN_KEY,CLASS_KEY,LOCK_KEY};
})();
