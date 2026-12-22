// Collectibles, daily challenge, wardrobe and seasonal scenery.
// Stored separately from the letter and landmark block economy.
const rewards=(()=>{
 const slot=players.key('lostkeys.rewards.1');
 const seasons=['default','winter','spring','summer','autumn'];
 const seasonNames={default:'Year-round',winter:'Winter',spring:'Spring',summer:'Summer',autumn:'Autumn'};
 const seasonTitles={default:'Daily typing',winter:'Winter warm-up',spring:'Spring sprint',summer:'Summer streak',autumn:'Autumn amble'};
 const wardrobe=['none','scarf','hat','backpack'];
 const wardrobeNames={none:'None',scarf:'Scarf',hat:'Hat',backpack:'Backpack'};
 const treasures=[
  {id:'first-key',name:'Brass Key Badge',clue:'Recover your first key on any adventure route.'},
  {id:'clean-boss',name:'Shield Polish',clue:'Beat the Backspacer without taking a hit during the boss fight.'},
  {id:'punctuation',name:'Comma Charm',clue:'Earn a star on the Sentence stops lesson.'},
  {id:'flawless',name:'Diamond Spacer',clue:'Finish a scrolling run with 100% accuracy.'},
  {id:'cabin-builder',name:'Cabin Crest',clue:'Finish Pine Hollow Cabin in the Builder’s Workshop.'},
  {id:'star-collector',name:'Twelve Star Crown',clue:'Earn all twelve core practice stars.'},
  {id:'cabin-treasure',name:'Cabin Keepsake',clue:'Find the hidden treasure inside Pine Hollow Cabin.'},
  {id:'bay-treasure',name:'Bay Compass',clue:'Find the hidden treasure inside Beacon Bay.'},
  {id:'cloudkeep-treasure',name:'Cloudkeep Bell',clue:'Find the hidden treasure inside Cloudkeep Castle.'}
 ];
 let data={wardrobe:'none',season:'default',reduced:false,treasures:{},daily:null,claimed:[]};
 try{
  const v=JSON.parse(localStorage.getItem(slot));
  if(v&&typeof v==='object'&&!Array.isArray(v))data={...data,...v}
 }catch{}
 if(!wardrobe.includes(data.wardrobe))data.wardrobe='none';
 if(!seasons.includes(data.season))data.season='default';
 if(typeof data.reduced!=='boolean')data.reduced=false;
 if(!data.treasures||typeof data.treasures!=='object'||Array.isArray(data.treasures))data.treasures={};
 else {const clean={};for(const [k,x] of Object.entries(data.treasures))if(k.length<=40&&typeof x==='boolean')clean[k]=x;data.treasures=clean}
 if(!Array.isArray(data.claimed))data.claimed=[];
 else data.claimed=data.claimed.filter(x=>typeof x==='string'&&x.length<=40).slice(-500);
 if(data.daily!==null){const d=data.daily;if(!d||typeof d!=='object'||Array.isArray(d)||typeof d.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||!Number.isInteger(d.target)||d.target<1||d.target>10000||!Number.isInteger(d.keys)||d.keys<0||d.keys>d.target||typeof d.claimed!=='boolean')data.daily=null}
 function store(){try{localStorage.setItem(slot,JSON.stringify(data))}catch{}}
 function day(){return new Date().toLocaleDateString('en-CA')}
 function progressLevel(){
  let stars=0,routes=0;
  try{
   const t=JSON.parse(localStorage.getItem(players.key('tutor.1')))||{};
   stars=Object.values(t.best||{}).filter(v=>v>=90).length
  }catch{}
  try{const s=JSON.parse(localStorage.getItem(players.key('lostkeys1')))||{};routes=[0,1,2,3,4,5].filter(i=>Object.hasOwn(s,String(i))).length}catch{}
  return stars+routes*2
 }
 function ensureDaily(){
  const today=day();
  if(!data.daily||data.daily.date!==today){
   const level=progressLevel();
   const target=level<3?30:level<9?70:120;
   data.daily={date:today,target,keys:0,claimed:false};store()
  }
  return data.daily
 }
 function progress(correct){
  if(!correct)return false;
  const d=ensureDaily();
  if(d.claimed)return false;
  d.keys=Math.min(d.target,d.keys+1);
  let done=false;
  if(d.keys>=d.target){
   d.claimed=true;
   const id='daily-'+d.date;
   if(!data.claimed.includes(id)){data.claimed.push(id);if(data.claimed.length>500)data.claimed=data.claimed.slice(-500);done=true}
  }
  store();
  if(done)toast('Daily challenge complete! '+(seasonTitles[data.season]||seasonTitles.default)+' reward earned.');
  return done
 }
 let toastTimer=null;
 function toast(msg){
  const el=typeof document!=='undefined'&&document.getElementById?document.getElementById('toast'):null;
  if(!el)return;
  el.textContent=msg;el.hidden=false;
  if(typeof setTimeout==='function'){
   if(toastTimer!==null&&typeof clearTimeout==='function')clearTimeout(toastTimer);
   toastTimer=setTimeout(()=>{el.hidden=true;toastTimer=null},4500)
  }
 }
 function earned(id){return !!data.treasures[id]}
 function earn(id){
  if(!treasures.some(t=>t.id===id)||data.treasures[id])return false;
  data.treasures[id]=true;store();return true
 }
 function claim(id){
  if(typeof id!=='string'||!id||id.length>40||data.claimed.includes(id))return false;
  data.claimed.push(id);if(data.claimed.length>500)data.claimed=data.claimed.slice(-500);store();return true
 }
 function accessory(){return data.wardrobe}
 function setAccessory(id){
  if(!wardrobe.includes(id))return;
  data.wardrobe=id;store()
 }
 function season(){return data.season}
 function setSeason(id){if(!seasons.includes(id))return;data.season=id;store();ensureDaily()}
 function reduced(){
  if(data.reduced)return true;
  try{return typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}
 }
 function setReduced(on){data.reduced=!!on;store()}
 function open(){
  const d=ensureDaily(),done=treasures.filter(t=>earned(t.id)).length;
  dialog('Rewards & wardrobe','Daily challenge · '+seasonTitles[data.season]+': type '+d.target+' correct keys today. '+(d.claimed?'Reward earned for '+d.date+'.':'Progress '+d.keys+'/'+d.target+'. Retries are free, and a missed day costs nothing.')+' Treasures found: '+done+'/'+treasures.length+'. Wardrobe: '+wardrobeNames[data.wardrobe]+'.',[
   ['Start Today’s practice',()=>{if(typeof startToday==='function')startToday();else if(typeof tutor!=='undefined')tutor.today()},d.claimed?'Extra practice · daily challenge done':'Work on the daily challenge'],
   ['Season · '+seasonNames[data.season],()=>{setSeason(seasons[(seasons.indexOf(data.season)+1)%seasons.length]);$('panel').close();open()},'Kingdom scenery'],
   ['Reduced motion · '+(reduced()?'on':'off'),()=>{setReduced(!reduced());$('panel').close();open()}],
   ['Crew & wardrobe',()=>crew()],
   ['Back',back]
  ]);
  const box=document.createElement('div');box.className='learning';
  function line(s){const p=document.createElement('div');p.textContent=s;box.append(p);return p}
  const head=line('Daily challenge · '+d.date+' · '+seasonTitles[data.season]);head.style.color='#ffdf81';
  line('Type '+d.target+' correct keys today. '+(d.claimed?'★ Earned today.':'Progress '+d.keys+'/'+d.target+'.')+' A missed day costs nothing.');
  const th=line('Hidden treasures · '+done+'/'+treasures.length+' found');th.style.color='#ffdf81';
  for(const t of treasures){
   const on=earned(t.id);
   const row=line((on?'★ ':'? ')+t.name+' · '+(on?'Earned':'Hidden')+' · '+t.clue);
   row.style.color=on?'#8ef0cd':'#c9dbeb'
  }
  line('Wardrobe is in Crew. Pick Scarf, Hat or Backpack to dress every runner. Seasonal scenery is optional and never changes your blocks or items.');
  $('opts').prepend(box)
 }
 $('rewards')&&($('rewards').onclick=open);
 for(const [id,title] of Object.entries(wardrobeNames)){
  const b=document.createElement('button');b.id='wear-'+id;b.textContent=title;b.hidden=true;
  if(typeof b.setAttribute==='function')b.setAttribute('aria-label','Wear '+title);
  b.onclick=()=>{setAccessory(id);ui&&typeof ui==='function'&&ui()};document.body&&document.body.append&&document.body.append(b)
 }
 return {open,progress,earn,claim,earned,accessory,setAccessory,season,setSeason,reduced,setReduced,toast,wardrobe,wardrobeNames,seasons,treasures,ensureDaily,daily:()=>ensureDaily(),claimed:()=>data.claimed.slice()}
})();
