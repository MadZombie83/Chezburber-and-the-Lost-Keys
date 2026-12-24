// Player 1 keeps the original storage keys. Capture the namespace once per page
// so a profile change in another tab cannot redirect a running game's writes.
const players=(()=>{
 const index='lostkeys.players.1',original={id:'original',name:'Player 1'};
 function read(){
  const raw=localStorage.getItem(index);
  if(!raw)return {active:original.id,list:[original]};
  const v=JSON.parse(raw);
  if(!Array.isArray(v.list)||!v.list.every(p=>typeof p.name==='string'&&/^(original|p[a-z0-9]+)$/.test(p.id))||
    !v.list.some(p=>p.id===original.id)||!v.list.some(p=>p.id===v.active))throw Error('Invalid player list');
  return v
 }
 let state,paceResetNotice=false;
 try{state=read()}catch{state={active:original.id,list:[original]}}
 const current=state.active;
 const key=(name,id=current)=>id===original.id?name:'lostkeys.'+id+'.'+name;
 function get(name,id=current){
  try{return JSON.parse(localStorage.getItem(key(name,id)))||{}}catch{return {}}
 }
 function badge(){
  const button=$('players'),name=state.list.find(p=>p.id===current).name;
  button.textContent='Players · '+name;button.title='Switch players · '+name;
  button.setAttribute('aria-label',button.title)
 }
 function update(change){
  const v=read();change(v);localStorage.setItem(index,JSON.stringify(v));state=v
 }
 function switchTo(id){
  if(id===current)return;
  try{
   update(v=>{if(!v.list.some(p=>p.id===id))throw Error();v.active=id});
  }catch{return menu('Unable to switch. Check browser storage.')}
  try{sessionStorage.setItem('lostkeys.enter',id)}catch{}
  location.reload()
 }
 function edit(rename){
  dialog(rename?'Rename player':'New player',rename?'Your scores and kingdom will stay with you.':'Use a nickname. This player gets a fresh kingdom.',[]);
  const form=document.createElement('form'),input=document.createElement('input'),submit=document.createElement('button'),cancel=document.createElement('button');
  input.value=rename?state.list.find(p=>p.id===current).name:'';
  input.placeholder='Nickname';input.setAttribute('aria-label','Player nickname');input.maxLength=20;input.autocomplete='off';
  submit.type='submit';submit.className='gold';submit.textContent=rename?'Save name':'Create player';
  cancel.type='button';cancel.textContent='Back';cancel.onclick=()=>{$('panel').close();menu()};
  form.onsubmit=e=>{
   e.preventDefault();
   const name=input.value.trim().replace(/\s+/g,' ');
   if(!name||name.length>20){$('copy').textContent='Enter a nickname up to 20 characters.';return}
   try{
    update(v=>{
     if(v.list.some(p=>(!rename||p.id!==current)&&p.name.toLowerCase()===name.toLowerCase()))throw Error('duplicate');
     if(rename)v.list.find(p=>p.id===current).name=name;
     else{
      let id;do{id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}while(v.list.some(p=>p.id===id));
      v.list.push({id,name})
     }
    })
   }catch(err){$('copy').textContent=err.message==='duplicate'?'That name is taken. Try another.':'Could not save. Check browser storage.';return}
   badge();$('panel').close();menu(rename?'Name saved.':'Player added. Choose a player to start.')
  };
  form.append(input,submit,cancel);$('opts').append(form);input.focus?.();input.select?.()
 }
 // Export and import move one player as versioned JSON with fixed logical fields.
 // Player 1 keeps the unprefixed keys. Names are display text only.
 const fields=['lostkeys1','lostkeysMusic','preferences','voice.1','lostkeys.rewards.1','lostkeys.kingdom.1','lostkeys.workshop.1','tutor.1'];
 const format='lostkeys-player',version=1,maxImport=131072,speeds=[6,12,18,24,36,48];
 // Must match the lesson count in learn.js (six stages, 21 lessons).
 const lessonTotal=21;
 const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const only=(v,list)=>Object.keys(v).every(k=>list.includes(k));
 const num=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b;
 function checkField(field,v){
  if(v===null)return;
  if(field==='lostkeys1'){
   if(!isObject(v)||!only(v,['0','1','2','3','4','5','hero']))throw Error('Invalid route scores or runner.');
   for(let i=0;i<6;i++)if(Object.hasOwn(v,String(i))&&!(Number.isInteger(v[i])&&num(v[i],0,100)))throw Error('Invalid route score.');
   if(Object.hasOwn(v,'hero')&&!(Number.isInteger(v.hero)&&num(v.hero,0,8)))throw Error('Invalid runner ID.');
   return
  }
  if(field==='lostkeysMusic'){if(!num(v,0,100))throw Error('Invalid music volume.');return}
  if(field==='voice.1'){
   if(!isObject(v)||!only(v,['volume','mute'])||!Number.isInteger(v.volume)||!num(v.volume,0,100)||typeof v.mute!=='boolean')throw Error('Invalid voice settings.');return
  }
  if(field==='lostkeys.rewards.1'){
   if(!isObject(v)||!only(v,['wardrobe','season','reduced','treasures','daily','claimed']))throw Error('Invalid reward data.');
   if(!['none','scarf','hat','backpack'].includes(v.wardrobe))throw Error('Invalid wardrobe item.');
   if(!['default','winter','spring','summer','autumn'].includes(v.season))throw Error('Invalid season.');
   if(typeof v.reduced!=='boolean')throw Error('Invalid motion setting.');
   if(!isObject(v.treasures)||Object.keys(v.treasures).length>50||!Object.entries(v.treasures).every(([k,x])=>k.length<=40&&typeof x==='boolean'))throw Error('Invalid treasures.');
   const d=v.daily;
   if(d!==null&&(!isObject(d)||!only(d,['date','target','keys','claimed'])||typeof d.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isInteger(d.target)||d.target<1||d.target>10000||!Number.isInteger(d.keys)||d.keys<0||d.keys>d.target||typeof d.claimed!=='boolean'))throw Error('Invalid daily challenge.');
   if(!Array.isArray(v.claimed)||v.claimed.length>500||!v.claimed.every(x=>typeof x==='string'&&x.length<=40))throw Error('Invalid reward history.');return
  }
  if(field==='preferences'){
   if(!isObject(v)||!only(v,['speed','hands','easyFont','guideLeft']))throw Error('Invalid preferences.');
   if(Object.hasOwn(v,'speed')&&!speeds.includes(v.speed))throw Error('Invalid speed.');
   if(Object.hasOwn(v,'hands')&&typeof v.hands!=='boolean')throw Error('Invalid hand setting.');
   if(Object.hasOwn(v,'easyFont')&&typeof v.easyFont!=='boolean')throw Error('Invalid font setting.');
   if(Object.hasOwn(v,'guideLeft')&&typeof v.guideLeft!=='boolean')throw Error('Invalid guide setting.');return
  }
  if(field==='lostkeys.kingdom.1'){
   if(!isObject(v)||!only(v,['letters','school','columns']))throw Error('Invalid kingdom data.');
   if(!Number.isSafeInteger(v.letters)||v.letters<0||v.letters>1e9)throw Error('Invalid letter count.');
   if(typeof v.school!=='boolean')throw Error('Invalid school award.');
   if(!Array.isArray(v.columns)||v.columns.length!==81)throw Error('The plot must have 81 columns.');
   if(!v.columns.every(col=>Array.isArray(col)&&col.length<=10&&col.every(k=>Number.isInteger(k)&&k>=0&&k<=9)))throw Error('Invalid plot blocks.');return
  }
  if(field==='lostkeys.workshop.1'){
   if(!isObject(v)||!only(v,['0','1','2']))throw Error('Invalid workshop data.');
   for(const id of Object.keys(v)){
    const r=v[id];
    if(!isObject(r)||!only(r,['finished','60','120','180']))throw Error('Invalid workshop record.');
    if(Object.hasOwn(r,'finished')&&typeof r.finished!=='boolean')throw Error('Invalid workshop finish.');
    for(const t of ['60','120','180']){
     if(!Object.hasOwn(r,t))continue;
     const s=r[t];
     if(!isObject(s)||!only(s,['keys','accuracy','wpm'])||!Number.isInteger(s.keys)||!num(s.keys,0,5000)||!num(s.accuracy,0,100)||!num(s.wpm,0,999))throw Error('Invalid workshop score.');
    }
   }
   return
  }
  if(field==='tutor.1'){
   if(!isObject(v)||!only(v,['keys','history','next','best','seconds','pairs','pace','tips','mastery']))throw Error('Invalid practice data.');
   if(!isObject(v.keys))throw Error('Invalid key statistics.');
   const track=(row,len)=>{
    if(!isObject(row)||!only(row,['hits','total','recent','delay','samples']))throw Error('Invalid key statistics.');
    if(!Number.isInteger(row.hits)||row.hits<0||!Number.isInteger(row.total)||row.total<row.hits||row.total>1e7)throw Error('Invalid key counts.');
    if(!Array.isArray(row.recent)||row.recent.length>32||!row.recent.every(x=>x===0||x===1))throw Error('Invalid key history.');
    if(!num(row.delay,0,1e9)||!Number.isInteger(row.samples)||row.samples<0||row.samples>1e7)throw Error('Invalid response intervals.');
   };
   for(const [k,row] of Object.entries(v.keys)){
    if(k.length!==1)throw Error('Invalid key statistics.');track(row)
   }
   if(Object.hasOwn(v,'pairs')){
    if(!isObject(v.pairs))throw Error('Invalid pair statistics.');
    for(const [k,row] of Object.entries(v.pairs)){if(k.length!==2)throw Error('Invalid pair statistics.');track(row)}
   }
   if(Object.hasOwn(v,'pace')){
    if(!isObject(v.pace)||!Object.entries(v.pace).every(([k,x])=>speeds.includes(Number(k))&&isObject(x)&&only(x,['clean','loss'])&&Number.isInteger(x.clean)&&x.clean>=0&&x.clean<=10&&Number.isInteger(x.loss)&&x.loss>=0&&x.loss<=10))throw Error('Invalid pace history.');
   }
   if(Object.hasOwn(v,'mastery')){
    if(!isObject(v.mastery))throw Error('Invalid mastery data.');
    for(const [k,m] of Object.entries(v.mastery)){
     if(k.length!==1||!isObject(m)||!only(m,['days'])||!isObject(m.days))throw Error('Invalid mastery data.');
     const days=Object.entries(m.days);
     if(days.length>10)throw Error('Invalid mastery data.');
     for(const [day,s] of days){
      if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!isObject(s)||!only(s,['hits','total'])||!Number.isInteger(s.hits)||!Number.isInteger(s.total)||s.hits<0||s.total<0||s.hits>s.total||s.total>1e6)throw Error('Invalid mastery counts.');
     }
    }
   }
   if(Object.hasOwn(v,'tips')){
    if(!isObject(v.tips)||Object.keys(v.tips).length>100||!Object.entries(v.tips).every(([k,x])=>k.length<=4&&typeof x==='boolean'))throw Error('Invalid dismissed tips.');
   }
   if(!Array.isArray(v.history)||v.history.length>60)throw Error('Invalid result history.');
   for(const h of v.history){
    if(!isObject(h)||!only(h,['title','accuracy','speed','win','date','kind'])||typeof h.title!=='string'||h.title.length>100||!num(h.accuracy,0,100)||!(h.speed===null||num(h.speed,0,999))||typeof h.win!=='boolean'||!num(h.date,0,1e16))throw Error('Invalid result history.');
    if(Object.hasOwn(h,'kind')&&!['drill','run','paragraph','race'].includes(h.kind))throw Error('Invalid result type.');
   }
   if(!Number.isInteger(v.next)||v.next<0||v.next>lessonTotal)throw Error('Invalid course index.');
   if(!isObject(v.best)||!Object.entries(v.best).every(([k,x])=>new RegExp('^(0|[1-9]|1[0-9]|20)$').test(k)&&Number(k)<lessonTotal&&num(x,0,100)))throw Error('Invalid lesson stars.');
   if(!num(v.seconds,0,1e9))throw Error('Invalid active time.');return
  }
  throw Error('Unknown save field.')
 }
 function validate(text){
  if(typeof text!=='string'||text.length>maxImport)throw Error('This file is too large or cannot be read.');
  let v;try{v=JSON.parse(text)}catch{throw Error('This file is not a valid player save.')}
  if(!isObject(v)||!only(v,['format','version','name','saved']))throw Error('This file has an unknown field.');
  if(v.format!==format||v.version!==version)throw Error('This save version is not supported.');
  if(typeof v.name!=='string')throw Error('The nickname is missing.');
  const name=v.name.trim().replace(/\s+/g,' ');
  if(!name||name.length>20)throw Error('The nickname must be 1 to 20 characters.');
  if(!isObject(v.saved)||!only(v.saved,fields))throw Error('This file has an unexpected save field.');
  for(const f of fields)checkField(f,v.saved[f]??null);
  return {name,saved:v.saved}
 }
 function summary(payload){
  const s=payload.saved,score=s.lostkeys1||{},rec=s['lostkeys.workshop.1']||{},tutor=s['tutor.1']||{};
  const routes=Object.keys(score).filter(k=>/^[0-5]$/.test(k)).length;
  const stars=Object.entries(tutor.best||{}).filter(([,v])=>v>=90).length;
  const builds=Object.entries(rec).filter(([,r])=>r?.finished).length;
  return payload.name+' · '+routes+'/6 routes · '+stars+'/'+lessonTotal+' stars · '+builds+'/3 builds'
 }
 // Export always uses valid canonical values, so damaged saves can still be backed up and restored.
 function exportValue(field,val){
  try{checkField(field,val);return val}catch{}
  if(field==='lostkeysMusic')return num(val,0,100)?val:null;
  if(!isObject(val))return null;
  if(field==='lostkeys1'){
   const out={};for(let i=0;i<6;i++)if(Number.isInteger(val[i])&&num(val[i],0,100))out[String(i)]=val[i];
   if(Number.isInteger(val.hero)&&num(val.hero,0,8))out.hero=val.hero;return out
  }
  if(field==='voice.1'){
   const volume=Number.isInteger(val.volume)&&num(val.volume,0,100);
   if(!volume&&typeof val.mute!=='boolean')return null;
   return {volume:volume?val.volume:70,mute:typeof val.mute==='boolean'?val.mute:false}
  }
  if(field==='lostkeys.rewards.1'){
   const tr={};
   if(isObject(val.treasures)){for(const [k,x] of Object.entries(val.treasures)){if(k.length<=40&&typeof x==='boolean'){tr[k]=x;if(Object.keys(tr).length>=50)break}}}
   const d=val.daily;let daily=null;
   if(isObject(d)&&typeof d.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&Number.isInteger(d.target)&&d.target>=1&&d.target<=10000&&Number.isInteger(d.keys)&&d.keys>=0&&d.keys<=d.target&&typeof d.claimed==='boolean')daily={date:d.date,target:d.target,keys:d.keys,claimed:d.claimed};
   const claimed=Array.isArray(val.claimed)?val.claimed.filter(x=>typeof x==='string'&&x.length<=40).slice(-500):[];
   return {wardrobe:['none','scarf','hat','backpack'].includes(val.wardrobe)?val.wardrobe:'none',season:['default','winter','spring','summer','autumn'].includes(val.season)?val.season:'default',reduced:typeof val.reduced==='boolean'?val.reduced:false,treasures:tr,daily,claimed}
  }
  if(field==='preferences'){
   const out={};if(speeds.includes(val.speed))out.speed=val.speed;if(typeof val.hands==='boolean')out.hands=val.hands;if(typeof val.easyFont==='boolean')out.easyFont=val.easyFont;if(typeof val.guideLeft==='boolean')out.guideLeft=val.guideLeft;return out
  }
  if(field==='lostkeys.kingdom.1'){
   const cols=Array.isArray(val.columns)?val.columns.slice(0,81).map(col=>Array.isArray(col)?col.filter(k=>Number.isInteger(k)&&k>=0&&k<=9).slice(0,10):[]):[];
   while(cols.length<81)cols.push([]);
   return {letters:Number.isSafeInteger(val.letters)&&val.letters>=0&&val.letters<=1e9?val.letters:0,school:typeof val.school==='boolean'?val.school:false,columns:cols}
  }
  if(field==='lostkeys.workshop.1'){
   const out={};
   for(const id of ['0','1','2']){
    const r=val[id];if(!isObject(r))continue;const rec={};
    if(typeof r.finished==='boolean')rec.finished=r.finished;
    for(const t of ['60','120','180']){
     const s=r[t];if(isObject(s)&&Number.isInteger(s.keys)&&num(s.keys,0,5000)&&num(s.accuracy,0,100)&&num(s.wpm,0,999))rec[t]={keys:s.keys,accuracy:s.accuracy,wpm:s.wpm}
    }
    if(Object.keys(rec).length)out[id]=rec
   }
   return out
  }
  if(field==='tutor.1'){try{return typeof tutor!=='undefined'&&tutor.sanitize?tutor.sanitize(val):null}catch{return null}}
  return null
 }
 function exportData(id=current){
  const info=read().list.find(p=>p.id===id)||original,out={};
  for(const f of fields){
   let raw=null;try{raw=localStorage.getItem(key(f,id))}catch{}
   let val=null;if(raw!==null)try{val=JSON.parse(raw)}catch{val=null}
   out[f]=exportValue(f,val)
  }
  return JSON.stringify({format,version,name:info.name,saved:out})
 }
 function download(payload){
  if(typeof Blob==='undefined'||typeof URL==='undefined'||!URL.createObjectURL)return false;
  try{
   const blob=new Blob([payload],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download='lostkeys-'+state.list.find(p=>p.id===current).name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.json';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);return true
  }catch{return false}
 }
 function doExport(){
  const name=state.list.find(p=>p.id===current).name;
  if(!download(exportData()))dialog('Export player','Your browser blocked the download. Open the game in a standard browser tab and try again.',[['Back',()=>menu()]]);
  else menu('Exported '+name+' as a save file.')
 }
 function storePlayer(name,payload){
  const v=read();let id;do{id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}while(v.list.some(p=>p.id===id));
  const written=[];
  try{
   for(const f of fields){
    const val=payload.saved[f];if(val===null||val===undefined)continue;
    const k=key(f,id),raw=JSON.stringify(val);written.push(k);
    localStorage.setItem(k,raw);
    if(localStorage.getItem(k)!==raw)throw Error('verify')
   }
   const next={...v,list:[...v.list,{id,name}]};
   localStorage.setItem(index,JSON.stringify(next));
   state=next;return id
  }catch(err){
   for(const k of written)try{localStorage.removeItem(k)}catch{}
   throw err
  }
 }
 function importName(payload){
  dialog('Choose a nickname','“'+payload.name+'” is already used in this browser. Enter a different nickname for the imported player.',[]);
  const form=document.createElement('form'),input=document.createElement('input'),submit=document.createElement('button'),cancel=document.createElement('button');
  input.placeholder='Nickname';input.setAttribute('aria-label','Nickname for imported player');input.maxLength=20;input.autocomplete='off';
  submit.type='submit';submit.className='gold';submit.textContent='Import player';cancel.type='button';cancel.textContent='Players';cancel.onclick=()=>{menu()};
  form.onsubmit=e=>{
   e.preventDefault();const name=input.value.trim().replace(/\s+/g,' ');
   if(!name||name.length>20){$('copy').textContent='Enter a nickname up to 20 characters.';return}
   let taken=false;try{taken=read().list.some(p=>p.name.toLowerCase()===name.toLowerCase())}catch{}
   if(taken){$('copy').textContent='That name is taken. Try another.';return}
   finishImport(payload,name)
  };
  form.append(input,submit,cancel);$('opts').append(form);input.focus?.();input.select?.()
 }
 function finishImport(payload,name){
  try{storePlayer(name,payload)}catch{
   dialog('Import failed','Could not save the imported player. Check browser storage. Existing players and saves are unchanged.',[['Players',()=>menu()],['Back to game',()=>{}]]);return
  }
  menu('Imported '+name+'. Choose this player to start.')
 }
 function importPreview(payload){
  const taken=read().list.some(p=>p.name.toLowerCase()===payload.name.toLowerCase());
  dialog('Import player',summary(payload)+'. Import creates a fresh player. Existing players and your current game stay unchanged.',[
   taken?['Choose a different nickname',()=>importName(payload)]:['Import '+payload.name,()=>finishImport(payload,payload.name)],
   ['Choose another file',pickImport],['Players',()=>menu()]
  ]);
  if(taken){const b=$('opts').children[0];b.className='gold'}
 }
 function importData(text){
  let payload;try{payload=validate(text)}catch(err){
   dialog('Import player',err.message+' Choose a saved player file created by Export player.',[['Choose another file',pickImport],['Players',()=>menu()]]);return false
  }
  importPreview(payload);return true
 }
 function pickImport(){
  let input;
  try{input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.style.display='none'}catch{}
  if(!input)return;
  input.onchange=()=>{
   const file=input.files?.[0];if(!file)return;
   const read=file.text?file.text():Promise.reject();
   read.then(importData).catch(()=>dialog('Import player','Could not read that file. Try again.',[['Choose another file',pickImport],['Players',()=>menu()]]));
   input.remove()
  };
  document.body.append(input);input.click()
 }
 function removeData(id){
  let list;
  if(id===original.id)list=fields.slice();
  else{
   list=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('lostkeys.'+id+'.'))list.push(k)}}catch{}
   if(!list.length)list=fields.map(f=>key(f,id))
  }
  for(const k of list)try{localStorage.removeItem(k)}catch{}
 }
 function allSaveKeys(){
  const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&!guard.reserved(k)&&(k==='lostkeys1'||k==='lostkeysMusic'||k==='preferences'||k==='voice.1'||k==='tutor.1'||k.startsWith('lostkeys.')))out.push(k)}}catch{}
  return out
 }
 function confirmEraseAll(token){
  dialog('Erase all players and saved data?','This deletes every player, route score, lesson star, reward, kingdom, workshop and learning analytics save on this device. Parent PIN and Classroom edition settings stay. This cannot be undone.',[
   ['Cancel',()=>openDeleteList('',token)],
   ['Erase everything',()=>{for(const k of allSaveKeys())try{localStorage.removeItem(k)}catch{};try{sessionStorage.removeItem('lostkeys.enter')}catch{};location.reload()}]
  ])
 }
 function confirmDelete(p,token){
  const isOriginal=p.id===original.id;
  dialog(isOriginal?'Delete Player 1’s saved data?':'Delete '+p.name+'?',
   (isOriginal?'This erases Player 1’s route scores, lesson stars, rewards, kingdom, workshop and learning analytics saves on this device. Player 1 stays as a fresh player.':'This removes '+p.name+' and erases their route scores, lesson stars, rewards, kingdom, workshop and learning analytics saves on this device.')+' This cannot be undone.',[
   ['Cancel',()=>openDeleteList('',token)],
   [isOriginal?'Delete Player 1’s data':'Delete '+p.name,()=>{
    if(isOriginal){removeData(original.id);try{sessionStorage.removeItem('lostkeys.enter')}catch{};location.reload();return}
    try{update(v=>{v.list=v.list.filter(x=>x.id!==p.id);if(v.active===p.id)v.active=original.id})}catch{dialog('Delete '+p.name,'Could not update the player list. Check browser storage.',[['Players',()=>menu()]]);return}
    removeData(p.id);
    if(p.id===current){try{sessionStorage.setItem('lostkeys.enter',original.id)}catch{};location.reload();return}
    menu('Deleted '+p.name+' and their saved data.')
   }]
  ])
 }
 function openDeleteList(message,token){
  let list;try{list=read().list}catch{return menu()}
  dialog('Delete a player or saved data',message||'Choose a player to delete, or erase all saved data on this device. This cannot be undone.',[
   ...list.map(p=>[p.id===original.id?'Delete Player 1’s saved data':'Delete '+p.name,()=>confirmDelete(p,token),p.id===current?'Current player':'']),
   ['Erase all players and saved data',()=>confirmEraseAll(token),'Fresh start on this device'],
   ['Back',()=>menu()]
  ])
 }
 function deleteList(message='',token){
  if(!guard.validToken(token))return guard.authorize('Delete saved data',t=>openDeleteList(message,t));
  openDeleteList(message,token)
 }
 function menu(message=''){
  try{state=read();badge()}catch{
   dialog('Players','Profiles need local browser storage. Your current game is still open.',[['Return to game',()=>{}]]);return
  }
  const busy=mode==='story'||mode==='count'||mode==='run'||(job?.started&&!job.done&&!job.failed)||training&&(step||n);
  const me=state.list.find(p=>p.id===current).name;
  dialog('Who’s playing?',message||'Each player keeps their own crew, scores and kingdom in this browser.',[
   ...state.list.map(p=>[p.name,()=>{
    if(p.id===current)return;
    if(busy)dialog('Switch to '+p.name+'?','This ends the current attempt. Saved progress stays with each player.',[
     ['Keep playing',()=>{}],['Switch player',()=>switchTo(p.id)]]);
    else switchTo(p.id)
   }]),
   ['＋ Add player',()=>edit(false)],['Rename current player',()=>edit(true)],['Export '+me,doExport],['Import player',pickImport],...(guard.classroom()?[]:[['Delete player or saved data',()=>deleteList(),'Remove players or progress']]),['Back to game',()=>{}]
  ]);
  state.list.forEach((p,i)=>{
   const b=$('opts').children[i],s=get('lostkeys1',p.id),r=get('lostkeys.workshop.1',p.id);
   b.className='playerCard'+(p.id===current?' selected':'');
   b.replaceChildren();portrait(b,Number.isInteger(s.hero)&&actors[s.hero]?s.hero:0);
   const label=document.createElement('span'),stats=document.createElement('small');
   label.textContent=p.name+(p.id===current?'  ✓':'');
   stats.textContent=lessons.filter((_,j)=>Object.hasOwn(s,j)).length+'/6 routes · '+projects.filter((_,j)=>r[j]?.finished).length+'/3 builds';
   label.append(stats);b.append(label)
  })
 }
 function start(){
  $('players').onclick=()=>menu();badge();paceResetNotice=false;
  const prefs=get('preferences'),speeds=[6,12,18,24,36,48];
  const badPace=Object.prototype.hasOwnProperty.call(prefs,'speed')&&!speeds.includes(prefs.speed);
  if(speeds.includes(prefs.speed))$('speed').selectedIndex=speeds.indexOf(prefs.speed);
  if(prefs.hands===false){hands=false;$('hands').textContent='Show hands'}
  if(typeof setEasyFont==='function')setEasyFont(prefs.easyFont===true);
  if(typeof setGuideLeft==='function')setGuideLeft(prefs.guideLeft===true);
  if(badPace){paceResetNotice=true;preferences()}
  let skip=false;
  try{skip=sessionStorage.getItem('lostkeys.enter')===current;sessionStorage.removeItem('lostkeys.enter')}catch{}
  if(!skip&&state.list.length>1)menu()
 }
 function preferences(){
  try{localStorage.setItem(key('preferences'),JSON.stringify({speed:pace(),hands,easyFont:typeof easyFont==='boolean'?easyFont:false,guideLeft:typeof guideLeft==='boolean'?guideLeft:false}))}catch{}
 }
 function takePaceReset(){const v=paceResetNotice;paceResetNotice=false;return v}
 return {key,start,preferences,menu,deleteList,exportData,importData,takePaceReset,list:()=>{try{return read().list}catch{return [original]}},current:()=>current}
})();
