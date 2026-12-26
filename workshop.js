// Workshop and adventure share the keyboard but have separate scoring and saves.
const projects=[
 ['Pine Hollow Cabin',0,'Nuggy found a flat spot by the creek. We cut pine logs for the walls and set a red roof on top. As the first snow fell, a little trail of smoke curled out of the chimney.'],
 ['Beacon Bay',4,'The fog rolled in before sunset, hiding every boat in the bay. Zella laid a ring of stone on the island, and Rivet raised a tower with bright red stripes. When the lantern finally turned, three tiny lights blinked back from the water. Our friends had found their way home.'],
 ['Cloudkeep Castle',5,'High above the valley, the last floating island drifted toward a thunderstorm. Chezburber drew a plan for a castle with four towers, a golden gate, and a courtyard wide enough for a dragon. Kernel Stix insisted on a secret tunnel to the kitchen. As we raised the final banner, a green snout appeared at the gate. The dragon had brought dessert.']
];
let job=null,shiftKey=false,records={};
try{
 const v=JSON.parse(localStorage.getItem(players.key('lostkeys.workshop.1')));
 if(v&&typeof v==='object'&&!Array.isArray(v))for(const id of ['0','1','2']){
  const r=v[id];if(!r||typeof r!=='object'||Array.isArray(r))continue;
  const clean={};if(r.finished===true)clean.finished=true;
  for(const t of ['60','120','180']){
   const s=r[t];if(s&&typeof s==='object'&&Number.isInteger(s.keys)&&s.keys>=0&&s.keys<=5000&&typeof s.accuracy==='number'&&Number.isFinite(s.accuracy)&&s.accuracy>=0&&s.accuracy<=100&&typeof s.wpm==='number'&&Number.isFinite(s.wpm)&&s.wpm>=0&&s.wpm<=999)clean[t]={keys:s.keys,accuracy:s.accuracy,wpm:s.wpm}
  }
  if(Object.keys(clean).length)records[id]=clean
 }
}catch{}
function workshop(){
 dialog('Builder’s Workshop','Type a paragraph to build an island, one layer at a time. Match capitals and punctuation. Finish before time runs out at or above the WPM target. Your first key starts the clock.',[
 ...projects.map(([name,,passage],i)=>[name,()=>timers(i),(records[i]?.finished?'★  ':'')+passage.length+' keys']),
 ['Back',back]])
}
function timing(length,limit){
 const goal=Math.ceil(length*12/limit),deadline=Math.floor(length*12/goal);
 return {goal,deadline}
}
function clockLabel(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function timers(i){
 const [name,,passage]=projects[i];
 dialog(name,passage,[
 ...[60,120,180].map(seconds=>{
 const score=records[i]?.[seconds];
 const {goal,deadline}=timing(passage.length,seconds);
 return [clockLabel(deadline)+'  ·  '+goal+' WPM target',()=>build(i,seconds),score?'Best '+score.keys+'/'+passage.length+' · '+score.wpm+' WPM':'Timed']
 }),
 ...(records[i]?.finished?[['View completed build',()=>build(i,0)]]:[]),
 ['Other builds',workshop]])
}
function build(i,limit){
 if(!limit&&!records[i]?.finished)return;
 reset(false,projects[i][1]);
 mode=limit?'build':'built';job={i,limit,blocks:blueprint(i),started:false,failed:false,...(limit?timing(projects[i][2].length,limit):{goal:0,deadline:0}),done:!limit,score:null,drop:-1,first:0};
 shiftKey=false;if(!limit)n=text().length;
 job.cells=makeCells($('passage'),text());
 $('game').className='building';$('banner').textContent='';buildUI();
}
function timedStats(){
 return {keys:n,accuracy:accuracy(),wpm:Math.floor(n*12/Math.max(elapsed,job.done||job.failed ? 0.1 : 3))}
}
function recordBuild(){
 tutor.summary(projects[job.i][0],job.done,'paragraph');
 if(job.done&&job.i===0&&typeof rewards!=='undefined')rewards.earn('cabin-builder');
 const r=records[job.i]??={};
 if(job.done)r.finished=true;
 if(job.limit){
  const score=job.score=timedStats(),best=r[job.limit];
  if(!best||score.keys>best.keys||score.keys===best.keys&&(score.wpm>best.wpm||score.wpm===best.wpm&&score.accuracy>best.accuracy))r[job.limit]=score
 }
 try{localStorage.setItem(players.key('lostkeys.workshop.1'),JSON.stringify(records))}catch{job.temporary=true}
}
function buildClock(){
 const left=Math.max(0,Math.ceil(job.deadline-elapsed));
 const time=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 $('team').textContent=job.done?'★ Complete':job.failed?'Try again':time+' left';
 const s=job.score||timedStats();
 $('score').textContent=job.done&&!job.limit?'Gallery':s.accuracy+'% accuracy  ·  '+s.wpm+' WPM';
 $('blocks').textContent=placed()+' / '+job.blocks.length+' blocks';
}
function buildUI(){
 const source=text(),k=source[n]||'',done=job.done;
 $('tag').textContent='Builder’s Workshop   /   '+(job.i+1)+' of 3';
 $('title').textContent=projects[job.i][0];
 $('hint').textContent=done?(job.temporary?'Complete • Storage unavailable':'Build complete!'):job.failed?'Goal missed. Restart to try again.':(job.started?n+' / '+source.length+' keys':'First key starts the clock')+'  ·  '+job.goal+' WPM target';
 $('go').textContent=done?'Build again':'Restart';
 const f=finger(k.toLowerCase()),capital=k!==k.toLowerCase();
 $('finger').textContent=job.failed?'Restart to try again':done?'★ '+projects[job.i][0]: (capital?'Shift + ':'')+(k===' '?'Space':k)+'  ·  '+(f===8?'Thumb':(f<4?'Left ':'Right ')+names[f]);
 $('shift').className=shiftKey?'gold':capital?'wanted':'';
 $('shift').setAttribute('aria-pressed',String(shiftKey));
 $('game').className=done?'building complete':'building';
 tutor.showTip();
 if(!done){
  if(n)job.cells[n-1].className='typed';
  if(job.cells[n])job.cells[n].className=job.failed?'':'current'+(t<bad?' miss':'');
  showPage()
 }
 buildClock()
}
function showPage(){
 if(!job||job.done||!job.cells[n])return;
 const box=$('passage'),cue=job.cells[n];
 if(!cue.offsetHeight)return;
 const row=cue.offsetHeight,top=cue.offsetTop-job.cells[0].offsetTop;
 const rows=Math.max(1,Math.floor((box.clientHeight-2*job.cells[0].offsetTop)/row));
 if(top<box.scrollTop-1||top+row>box.scrollTop+rows*row+1)
  box.scrollTop=Math.floor(top/(rows*row))*rows*row
}
const placed=()=>job?Math.min(job.blocks.length-(job.done?0:1),Math.floor(job.blocks.length*n/projects[job.i][2].length)):0;
function failedMenu(){
 dialog(elapsed>=job.deadline?'Time’s up':'Speed goal missed',job.score.accuracy+'% accuracy · '+n+' of '+text().length+' keys · '+job.score.wpm+' WPM. Finish before time runs out at '+job.goal+' WPM or faster to unlock this build.',[
 ['Try again',()=>build(job.i,job.limit)],['Choose a time',()=>timers(job.i)],['Other builds',workshop],['Typing school',()=>reset(true,0)]])
}
function failBuild(){
 job.failed=true;recordBuild();buildUI();tone(260);failedMenu()
}
function buildTick(dt){
 if(!job.started||job.done||job.failed)return;
 elapsed=Math.min(job.deadline,elapsed+dt);
 if(elapsed>=job.deadline)failBuild();else buildClock()
}
function typeBlock(k){
 if(job.done||job.failed)return;
 tick(performance.now());if(job.failed||$('panel').open)return;
 job.started=true;attempts++;tutor.note(text()[n],k===text()[n]);shiftKey=false;
 if(k!==text()[n]){
 bad=t+.27;tone(130);buildUI();
 $('hint').textContent='Try '+(key()===' '?'Space':text()[n]!==key()?'Shift + '+text()[n]:key())+' again. No blocks lost.';
 return
 }
 kingdom.earn();job.first=placed();n++;job.drop=t;bad=-1;
 tone([262,330,392,523,659][n%5]);
 if(n===text().length){
  if(n*12<job.goal*elapsed)return failBuild();
  mode="built";job.done=true;recordBuild();music.end(true)}
 buildUI()
}
function buildPause(){
 if(job.failed)return failedMenu();
 dialog('Construction paused','Your time and blocks are safe while this menu is open.',[
 ['Resume',back],['Options',optionsMenu],['Restart',()=>build(job.i,job.limit||120)],['Other builds',workshop],['Typing school',()=>reset(true,0)],['Exit game',exitGame]])
}
function blueprint(id){
 const list=[],points=new Map();
 function put(x,z,y,color){const key=x+','+z+','+y;points.set(key,{x,z,y,color})}
 const stone=['#8495ad','#a2b0c5','#8998af','#bdc6d1'],wood=['#c07339','#b66731','#dd9550'],pick=(a,x,z,y)=>a[Math.floor(rand(x+z*17+y*181)*a.length)];
 if(id===0){
 for(let y=0;y<6;y++)for(let x=-5;x<=5;x++)for(let z=-3;z<=3;z++){
 if(Math.abs(x)!==5&&Math.abs(z)!==3)continue;
 let k=pick(wood,x,z,y);
 if(!y)k=pick(stone,x,z,y);
 if(Math.abs(x)===5&&Math.abs(z)===3)k='#71402c';
 if(z===3&&Math.abs(x)<=1&&y<5)k=y===2&&x===1?'#ffe56d':'#6b3623';
 if((z===3&&Math.abs(x)===3||x===5&&Math.abs(z)===1)&&y>=2&&y<=3)k='#ffe684';
 put(x,z,y,k)
 }
 for(let j=0;j<5;j++){
 for(let x=-6;x<=6;x++)for(let side of [-1,1])put(x,(4-j)*side,j+6,x%3?'#c74434':'#e45737');
 for(let z=-3+j;z<=3-j;z++)for(let x of [-5,5])put(x,z,6+j,'#b96535')
 }
 for(let y=8;y<=13;y++)for(let x of [-4,-3])for(let z of [0,1])put(x,z,y,y===13?'#473e44':'#954538')
 }else if(id===1){
 for(let y=0;y<=18;y++){
 const r=y<2?4:y<7?3:y<13?2:y===13||y===17?3:y===18?1:2;
 for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
 if(Math.abs(x)+Math.abs(z)>r*2-1||Math.max(Math.abs(x),Math.abs(z))<r-1)continue;
 let k=y<2?pick(stone,x,z,y):[4,5,9,10,17,18].includes(y)?'#e1453d':y===13?'#243d56':y>13?(Math.abs(x)+Math.abs(z)===3?'#394455':'#ffdd69'):'#fff4d4';
 if(z===r&&x===0&&y<5)k='#5c392d';
 if(x===r&&z===0&&[3,7,11].includes(y))k='#214b72';
 put(x,z,y,k)
 }}
 put(0,0,19,'#ffcf54')
 }else{
 for(let y=0;y<6;y++)for(let a=-5;a<=5;a++)for(let side of [-1,1]){
 if(y===5&&a%2)continue;
 put(5*side,a,y,pick(stone,a,side,y));
 put(a,5*side,y,side===1&&Math.abs(a)<2&&y<4?(y===3?'#ffbe52':'#633933'):pick(stone,a,side,y))
 }
 for(let x of [-5,5])for(let z of [-5,5]){
 for(let y=0;y<10;y++)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
 if(y===9&&(!a||!b))continue;
 put(x+a,z+b,y,y===6&&(!a||!b)?'#ffe783':y===8?'#43527e':pick(stone,x+a,z+b,y))
 }
 for(let y=9;y<14;y++)put(x,z,y,'#7a4d44');
 for(let y of [12,13])for(let a of [1,2,3])put(x+a,z,y,y===13?'#ff6163':'#c63355')
 }
 for(let y=0;y<15;y++){
 let r=y<10?2:Math.floor((14-y)/2);
 for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)if(Math.max(Math.abs(x),Math.abs(z))===r)put(x,z,y,y>=10?'#5053bd':y===8&&x%2===0?'#ffe767':pick(stone,x,z,y))
 }
 }
 for(const v of points.values())list.push(v);
 // Build in horizontal courses, then use independent painter order for display.
 list.sort((a,b)=>a.y-b.y||a.z-b.z||a.x-b.x);
 list.forEach((v,i)=>v.order=i);
 return list.sort((a,b)=>a.x+a.z+a.y-b.x-b.z-b.y)
}
function island(){
 const id=job.i,top=id===1?20:id===2?16:14;
 const unit=Math.min(w/32,(h-(w<600?88:110))/(top+10)),s=Math.max(1,unit),ox=w*.5,oy=(h+30+(top-8)*s)*.5;
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,['#326599','#276896','#2f285b'][id]);sky.addColorStop(.72,['#ffc58c','#7dd7eb','#e08bb7'][id]);sky.addColorStop(1,'#ffd997');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 for(let i=0;i<18;i++){
 let X=((rand(i)*w+t*(4+rand(i)*6))%(w+135))-100,Y=h*(.17+rand(i+20)*.72);
 c.fillStyle='#fff7e43d';c.fillRect(X,Y,95,7);c.fillRect(X+14,Y-7,50,7)
 }
 const colors={};
 function block(x,z,y,k,dy=0){
 const a=s*.85,b=s*.42,X=ox+(x-z)*a,Y=oy+(x+z)*b-(y+1)*s+dy;
 const shade=colors[k]??=[.84,.63].map(mult=>'rgb('+[1,3,5].map(j=>Math.floor(parseInt(k.slice(j,j+2),16)*mult)).join(',')+')');
 poly([X-a,Y,X,Y+b,X,Y+b+s+.35,X-a,Y+s+.35],shade[0]);
 poly([X,Y+b,X+a,Y,X+a,Y+s+.35,X,Y+b+s+.35],shade[1]);
 poly([X,Y-b,X+a,Y,X,Y+b+.3,X-a,Y],k)
 }
 if(!job.terrain||job.terrain.w!==w||job.terrain.h!==h){
 const tiles=[];
 for(let x=-9;x<=9;x++)for(let z=-9;z<=9;z++){
 const dist=Math.hypot(x,z);if(dist>9.2+rand(x*5+z))continue;
 const edge=dist>7.8,random=rand(x*37+z*11);
 const k=id===1&&dist>5.5?(random>.75?'#79d9ea':'#399dc6'):id===2&&edge?'#54bde1':id===1?'#e0c282':Math.abs(x)<=1&&z>=4?'#e7be79':random>.5?'#8bc665':'#72b955';
 tiles.push([x,z,-1,k]);if(edge)tiles.push([x,z,-2,'#916454'],[x,z,-3,'#5a4960']);
 if(edge&&id===0&&random>.72&&x+z<4){
 tiles.push([x,z,0,'#874828'],[x,z,1,'#285e52'],[x,z,2,'#28705c'],[x,z,3,'#489054'])
 }}
 job.terrain={w,h,tiles:tiles.sort((a,b)=>a[0]+a[1]+a[2]-b[0]-b[1]-b[2])}
 }
 for(const v of job.terrain.tiles)block(...v);
 const count=placed(),age=t-job.drop;
 for(const v of job.blocks){
 if(v.order>=count)continue;
 const fresh=v.order>=job.first&&age<.24;
 block(v.x,v.z,v.y,fresh&&age<.11?'#fff09c':v.color,fresh?-s*3*(1-age/.24)**2:0)
 }
 if(job.done){
 if(!id)for(let i=0;i<4;i++){let a=(t*.7+i*.25)%1;block(-3+a*2,0,14+a*4,'#fff6ee')}
 if(id===1){
 c.save();c.translate(ox,oy-15.7*s);c.scale(Math.sin(t*2),1);
 poly([0,0,16*s,-2*s,16*s,2*s],'#fff5ac88');c.restore()
 }
 if(id===2)for(let i=0;i<42;i++){
 c.fillStyle=['#fff393','#efbbff','#ff7575'][i%3];c.fillRect(w*rand(i),((t*.23+rand(i+40))%1)*h,4,5)
 }
 }
 actor(hero,w*.14,h*.78,Math.min(w/102,h/72),age<.22)
}
