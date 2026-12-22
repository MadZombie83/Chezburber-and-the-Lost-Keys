// id 3 + route is that route's companion. Keep the original runner IDs stable.
const cast=[
 ['Chezburber','Game plan','Every 6 clean keys earn one extra tile.','I planned that. Even the part where I tripped.','#fb4056'],
 ['Kernel Stix','Charge','Leap one extra tile at every fifth key.','Let’s get fried!','#8cc55a'],
 ['Nuggy','Quick start','Begin each run two tiles farther ahead.','I call dibs on the shiny one!','#ffcb42'],
 ['Rivet','Repair','Rebuild two tiles the first time you fall behind.','Loose platform? Hand me that wrench.','#f99456'],
 ['Tumble','Roll','Gain a tile each time you switch hands.','I know a shortcut. It goes straight downhill!','#e99586'],
 ['Wisp','Glow','A mistake slows the path by half for one second.','Follow my light. We can take it slow.','#60f5ed'],
 ['Bramble','Root grip','Stop the path for a second after every eight keys.','Even a little seed can hold a mountain.','#a0dc70'],
 ['Zella','Surf','Ride two extra tiles on every space.','Last one in is a soggy sandwich!','#f89ec9'],
 ['Professor Clack','Study break','Freeze the path for two seconds halfway through.','A small pause makes room for a big idea.','#ffdc79']
];
const actors=cast.map(a=>a[0]);
function unlocked(i){return Number.isInteger(i)&&i>=0&&i<9&&(i<3||Object.hasOwn(saved,i-3))}
function choose(i){
 if(!unlocked(i))return false;
 hero=i;save();ui();return true
}
let streak=0,spent=false,hold=0,slow=0,signal='',until=0;
function flare(msg){
 signal=msg;until=t+.78;tone(840)
}
function abilityStart(){
 streak=hold=slow=until=0;spent=false;
 if(hero===2)shown=lead=6
}
function gain(amount){lead+=amount;flare(cast[hero][1]+' +'+amount)}
function abilityKey(k){
 streak++;
 const side=v=>Math.floor(finger(v)/4);
 switch(hero){
 case 0: if(streak%6===0)gain(1);break;
 case 1: if(n%5===0)gain(1);break;
 case 4: if(n>1&&k!==' '&&text()[n-2]!==' '&&side(k)!==side(text()[n-2]))gain(1);break;
 case 6: if(n%8===0){hold=1;flare('Root grip!')}break;
 case 7: if(k===' ')gain(2);break;
 case 8: if(n===Math.ceil(text().length/2)){hold=2;flare('Study break!')}break
 }
}
function advance(dt){
 const stopped=Math.min(dt,hold);hold-=stopped;
 const eased=Math.min(dt-stopped,slow);slow-=eased;
 scroll+=(dt-stopped-eased*.5)*pace()/12;
 if(hero===3&&!spent&&lead<=scroll){spent=true;gain(2);shown=lead}
}
function portrait(parent,i,acc){
 const a=document.createElement('canvas');a.width=184;a.height=160;a.setAttribute('aria-hidden','true');
 parent.append(a);actor(i,89,150,6.45,false,a.getContext('2d'),performance.now()/1000,acc??(typeof rewards!=='undefined'?rewards.accessory():'none'))
}
let gallery=[];
function crew(){
 dialog('Your crew  ·  '+actors.filter((_,i)=>unlocked(i)).length+'/9','Pick a runner to see their power. Powers trigger automatically on the trail.',[]);
 const grid=$('opts');grid.className='roster';gallery=[];
 const info=document.createElement('div'),pick=document.createElement('button'),close=document.createElement('button');
 info.className='details';pick.className='gold';close.textContent='Back'; let selected=hero;
 function highlight(i){
 selected=i;const [name,power,effect,line]=cast[i];
 gallery.forEach(([a],j)=>a.setAttribute('aria-pressed',String(i===j)));
 voices.intro(i);
 info.textContent='“'+line+'”';let b=document.createElement('strong');b.textContent=power+' • '+effect;info.append(b);
 pick.disabled=!unlocked(i);
 pick.textContent=unlocked(i)?'Play as '+name:'Clear '+lessons[i-3][1];
 }
 for(let i=0;i<9;i++){
 const tile=document.createElement('button');tile.className='tile';tile.style.setProperty('--accent',cast[i][4]);
 portrait(tile,i);let label=document.createElement('span');label.textContent=actors[i];tile.append(label);
 let status=document.createElement('small');status.textContent=unlocked(i)?(i===hero?'Playing':cast[i][1]):'Locked · '+(i-2);tile.append(status);
 tile.onclick=()=>highlight(i);grid.append(tile);gallery.push([tile,tile.firstChild.getContext('2d')])
 }
 let wearRow=null;
 if(typeof rewards!=='undefined'){
  const wear=document.createElement('div');wear.className='wear';wear.style.gridColumn='1/-1';
  let label=document.createElement('span');label.textContent='Wardrobe';wear.append(label);
  const buttons=[];
  for(const id of rewards.wardrobe){
   const b=document.createElement('button');b.type='button';b.textContent=rewards.wardrobeNames[id];
   b.setAttribute('aria-pressed',String(rewards.accessory()===id));
   b.onclick=()=>{
    rewards.setAccessory(id);
    buttons.forEach(([btn,key])=>btn.setAttribute('aria-pressed',String(key===id)));
    gallery.forEach(([tile],j)=>{const ctx=tile.firstChild.getContext('2d');ctx.clearRect(0,0,184,160);actor(j,89,149,6.45,tile.getAttribute('aria-pressed')==='true',ctx,performance.now()/1000,id)})
   };
   buttons.push([b,id]);wear.append(b)
  }
  wearRow=wear
 }
 grid.append(info,pick,close);
 const art=document.createElement('details'),summary=document.createElement('summary'),img=document.createElement('img');
 art.style.gridColumn='1/-1';summary.textContent='Original mascot artwork';img.alt='Chezburber and Nuggy';img.src='duo.jpg';
 art.append(summary,img);grid.append(art);
 if(wearRow)grid.append(wearRow);
 const exit=()=>{$('panel').close();last=performance.now();gallery=[]};
 pick.onclick=()=>{if(!unlocked(selected))return;exit();choose(selected);if(mode==='end')reset(false,level)};
 close.onclick=()=>{exit();back()};highlight(hero);gallery[selected]?.[0]?.focus?.()
}
function animateGallery(now){
 if(!$('panel').open||!gallery.length)return;
 gallery.forEach(([tile,ctx],i)=>{
 ctx.clearRect(0,0,184,160);
 actor(i,89,149,6.45,tile.getAttribute('aria-pressed')==='true',ctx,now/1000,typeof rewards!=='undefined'?rewards.accessory():'none')
 })
}
