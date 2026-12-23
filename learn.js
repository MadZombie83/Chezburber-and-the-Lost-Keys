// Only expected keys, expected letter pairs and aggregate results are stored.
// Never record raw input or a replayable typing stream.
const tutor=(()=>{
 // Six stages. The first 12 lessons keep their original order and names so old stars stay valid.
 const stages=[
  {id:'beginner',name:'Beginner',note:'Posture, home row and finger placement'},
  {id:'apprentice',name:'Apprentice',note:'Upper and lower rows'},
  {id:'explorer',name:'Explorer',note:'Complete words and sentences'},
  {id:'adventurer',name:'Adventurer',note:'Capitals, punctuation and numbers'},
  {id:'architect',name:'Architect',note:'Timed paragraph construction'},
  {id:'master',name:'Master',note:'Advanced passages and endurance'}
 ];
 const courses=[
 ['Home row rhythm','Start with F and J. Return after each reach.','asdf jkl; fdsa ;lkj ask dad a flask','beginner'],
 ['Reach inward','Left index to G. Right index to H.','fgf jhj gh hg glad half flash glass','beginner'],
 ['Top row left','Reach up, then come home.','aqa sws ded frf ftf we read fast','apprentice'],
 ['Top row right','Let your right index cover Y and U.','jyj juj kik lol ;p; you pour oil','apprentice'],
 ['Bottom row left','Curve your fingers down toward the keys.','aza sxs dcd fvf fbf brave cubs zig zag','apprentice'],
 ['Bottom row right','Use your right index for N and M.','jnj jmj k,k l.l moon, noon, mint.','apprentice'],
 ['Trail words','Read one word ahead as you type.','quick fox jumps over six blue wagons','explorer'],
 ['Sentence stops','Use the middle finger for comma and ring for period.','we ran, we hid, we found the key.','explorer'],
 ['Capital letters','Hold Shift with the opposite pinky.','Finn and Joy found a golden key.','adventurer'],
 ['Number row','Reach up from home. Try one hand at a time.','12345 67890 12 34 56 78 90','adventurer'],
 ['Supply run','Watch for numbers, commas and capitals.','Pack 4 maps, 2 ropes and 10 snacks.','adventurer'],
 ['The last lantern','Try a steady rhythm. Take your time.','At dusk, 6 lamps lit the path. We made it home.','architect'],
 ['Home row review','Keep your fingers on the home row. Reach, tap, and return.','ask a lad; add a flask; all fall;','beginner'],
 ['Word bridges','Read the whole word before you tap its first key.','the small brown fox found a blue key in the grass.','explorer'],
 ['Story sentences','Pause at each comma. Rest at each period.','we walk by the river, then we climb the hill, and we rest by the old oak.','explorer'],
 ['Punctuation pals','Use the little finger for the semicolon and the ring finger for the period.','Wait; check the map/plan. 3 keys, 2 ropes. Ready; set; go.','adventurer'],
 ['Cabin blueprint','Type a full sentence before you look up.','Measure the wood, then mark each beam. A strong frame starts with a straight line.','architect'],
 ['Beacon plans','Keep a steady pace through the whole paragraph.','Mix the sand and lime by hand. Set each stone with care; the tower must stand for years.','architect'],
 ['Night watch','Breathe and keep a steady rhythm.','At 9 in the evening the lanterns hum. Twelve runners climb the stair, count every key, and call the all clear before dawn.','master'],
 ['Long trail','Stay relaxed through the long passage.','The trail bends past the mill, then climbs above the mist. Keep your eyes on the words, not your hands, and let your fingers find each key.','master'],
 ['Final expedition','Hold your best pace to the very end.','Six keys are lost in the hills, and six runners stand ready. Pack a map, a rope and a lamp; then set out at first light. The kingdom is counting on you.','master']
 ];
 const CORE=12;
 const stageOf=i=>stages.find(s=>s.id===courses[i][3])||stages[0];
 // Stage order walks through the stages in sequence, then the original lesson order inside each stage.
 const stageOrder=courses.map((_,i)=>i).sort((a,b)=>stages.indexOf(stageOf(a))-stages.indexOf(stageOf(b))||a-b);
 const starsOf=(d=data)=>courses.filter((_,i)=>(d.best[i]||0)>=90).length;
 const coreStars=(d=data)=>courses.slice(0,CORE).filter((_,i)=>(d.best[i]||0)>=90).length;
 const nextLesson=(d=data)=>stageOrder.find(i=>(d.best[i]||0)<90);
 const speeds=[6,12,18,24,36,48];
 // Original short phrases for troublesome pairs. Every phrase is new for this game.
 const pairPhrases={
  th:'the thin path',he:'the hen hid',in:'in the tin',er:'her fern',an:'an ant ran',re:'red rope',
  on:'on the log',at:'at the cat',en:'ten hens',to:'to the top',it:'it is it',st:'step up the stair',
  nd:'and end at hand',or:'or for four',ou:'out of the house',ea:'read each leaf',ng:'sing a long song',
  ch:'each child can',sh:'she shut the shop',ck:'pick a quick lock',ll:'all fall still',ee:'see the green tree',
  oo:'look at the moon',ar:'far farm cart',ur:'turn the curl',ir:'girl bird first',ow:'how now brown cow',
  ai:'wait for rain',ay:'play all day',oa:'road to the coast',qu:'quick quiet queen',wh:'when what where',
  ph:'phone photo',tr:'try the train',sp:'spell a small word',gr:'grab the green grape',cl:'clap and climb'
 };
 const keyWords={
  a:['ask','add'],b:['bag','cab'],c:['cat','cup'],d:['dad','did'],e:['ate','red'],f:['fan','fit'],
  g:['gas','bag'],h:['hat','him'],i:['aid','pin'],j:['jam','job'],k:['ask','kid'],l:['lad','lip'],
  m:['man','map'],n:['nap','ran'],o:['oak','top'],p:['pan','hop'],q:['quack','quit'],r:['rat','red'],
  s:['sat','sun'],t:['tap','ten'],u:['aunt','cup'],v:['van','save'],w:['wag','win'],x:['wax','box'],
  y:['yam','yes'],z:['zap','zip'],';':['ask;','lad;'],',':['ask,','yes,'],'.':['ask.','yes.'],
  '/':['ask/','yes/'],' ':['a f j a']
 };
 const slot=players.key('tutor.1');
 const isMap=v=>v&&typeof v==='object'&&!Array.isArray(v);
 // Repair saved rows on load so damaged browser storage cannot break menus or reports.
 function cleanRow(row){
  if(!isMap(row))return null;
  const total=Number.isInteger(row.total)&&row.total>=0?Math.min(row.total,1e7):0;
  const hits=Number.isInteger(row.hits)&&row.hits>=0?Math.min(row.hits,total):0;
  const recent=Array.isArray(row.recent)?row.recent.filter(x=>x===0||x===1).slice(-32):[];
  const delay=typeof row.delay==='number'&&Number.isFinite(row.delay)&&row.delay>=0?Math.min(row.delay,1e9):0;
  const samples=Number.isInteger(row.samples)&&row.samples>=0?Math.min(row.samples,1e7):0;
  return {hits,total,recent,delay,samples}
 }
 function cleanTracks(v,len){const out={};if(isMap(v))for(const [k,x] of Object.entries(v)){if(k.length!==len)continue;const row=cleanRow(x);if(row)out[k]=row}return out}
 function cleanHistory(v){
  if(!Array.isArray(v))return [];
  return v.filter(h=>isMap(h)&&typeof h.title==='string'&&h.title.length<=100&&typeof h.accuracy==='number'&&Number.isFinite(h.accuracy)&&h.accuracy>=0&&h.accuracy<=100&&(h.speed==null||(typeof h.speed==='number'&&Number.isFinite(h.speed)&&h.speed>=0&&h.speed<=999))&&typeof h.win==='boolean'&&typeof h.date==='number'&&Number.isFinite(h.date)&&h.date>=0&&h.date<=1e16&&(h.kind==null||['drill','run','paragraph','race'].includes(h.kind))).map(h=>({title:h.title,accuracy:h.accuracy,speed:h.speed==null?null:h.speed,win:h.win,date:h.date,...(h.kind?{kind:h.kind}:{})})).slice(-60)
 }
 function cleanBest(v){const out={};if(isMap(v))for(const [k,x] of Object.entries(v)){const i=Number(k);if(/^(0|[1-9]|1[0-9]|20)$/.test(k)&&i<courses.length&&typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100)out[k]=x}return out}
 function cleanPace(v){const out={};if(isMap(v))for(const [k,x] of Object.entries(v)){if(!speeds.includes(Number(k))||!isMap(x))continue;out[k]={clean:Number.isInteger(x.clean)?Math.max(0,Math.min(10,x.clean)):0,loss:Number.isInteger(x.loss)?Math.max(0,Math.min(10,x.loss)):0}}return out}
 function cleanTips(v){const out={};if(isMap(v))for(const [k,x] of Object.entries(v)){if(k.length<=4&&typeof x==='boolean')out[k]=x;if(Object.keys(out).length>=100)break}return out}
 function cleanMastery(v){
  const out={};if(!isMap(v))return out;
  for(const [k,m] of Object.entries(v)){
   if(k.length!==1||!isMap(m)||!isMap(m.days))continue;
   const days={},list=Object.entries(m.days).filter(([day,s])=>/^\d{4}-\d{2}-\d{2}$/.test(day)&&isMap(s)&&Number.isInteger(s.hits)&&Number.isInteger(s.total)&&s.hits>=0&&s.total>=0&&s.hits<=s.total&&s.total<=1e6).sort((a,b)=>a[0].localeCompare(b[0])).slice(-10);
   for(const [day,s] of list)days[day]={hits:s.hits,total:s.total};
   if(Object.keys(days).length)out[k]={days}
  }
  return out
 }
 function cleanTutor(v){
  const safe=isMap(v)?v:{};
  return {keys:cleanTracks(safe.keys,1),pairs:cleanTracks(safe.pairs,2),history:cleanHistory(safe.history),next:Number.isInteger(safe.next)&&safe.next>=0&&safe.next<=courses.length?safe.next:0,best:cleanBest(safe.best),seconds:typeof safe.seconds==='number'&&Number.isFinite(safe.seconds)&&safe.seconds>=0?Math.min(safe.seconds,1e9):0,pace:cleanPace(safe.pace),tips:cleanTips(safe.tips),mastery:cleanMastery(safe.mastery)}
 }
 let data=cleanTutor(null),previous=null,pairPrev=null,seconds=0,temporary=false,active=-1,tipKey=null,missRun={},session=null;
 try{data=cleanTutor(JSON.parse(localStorage.getItem(slot)))}catch{}
 function persist(){try{localStorage.setItem(slot,JSON.stringify(data));temporary=false}catch{temporary=true}}
 function clear(keep){previous=null;pairPrev=null;seconds=0;tipKey=null;missRun={};if(!keep)session=null}
 function track(row,correct,gap){
  if(gap>0&&gap<=15&&correct){row.samples++;row.delay+=gap}
  row.total++;if(correct)row.hits++;
  row.recent.push(+correct);if(row.recent.length>16)row.recent.shift()
 }
 function note(expected,correct){
  const value=expected.toLowerCase();
  const gap=previous===null?0:t-previous,pairGap=pairPrev===null?0:t-previous;
  previous=t;
  // Active practice time: sum of typing gaps, with breaks over 15 seconds left out.
  if(gap>0&&gap<=15){seconds+=gap;data.seconds=(Number(data.seconds)||0)+gap}
  const row=data.keys[value]??={hits:0,total:0,recent:[],delay:0,samples:0};
  track(row,correct,gap);
  // Pairs start fresh after a pause, a lesson change or a profile switch.
  if(pairPrev!==null&&pairGap>0&&pairGap<=2.5){
   const pair=pairPrev+value,prow=data.pairs[pair]??={hits:0,total:0,recent:[],delay:0,samples:0};
   track(prow,correct,pairGap)
  }
  pairPrev=value;
  recordMastery(value,correct);
  if(correct){missRun[value]=0;if(tipKey===value)tipKey=null;if(typeof rewards!=='undefined')rewards.progress(true)}
  else{
   missRun[value]=(missRun[value]||0)+1;
   if(missRun[value]>=3&&!data.tips[value])tipKey=value
  }
  persist()
 }
 function summary(title,win,kind){
  if(!attempts)return;
  const duration=training?seconds:elapsed;
  const speed=duration>=1?Math.round((training?Math.max(0,n-1):n)*12/duration):null;
  data.history.push({title,accuracy:accuracy(),speed,win,date:Date.now(),kind:kind||(training?'drill':'run')});
  data.history=data.history.slice(-60);persist();clear(true)
 }
 // Lasting mastery: a key is mastered after 3 separate days at 90%+ over at least 6 attempts each.
 const MASTER_DAYS=3,MASTER_MIN=6,MASTER_ACC=.9,MASTER_KEEP=10;
 const dateKey=(d=new Date())=>d.toLocaleDateString('en-CA');
 function recordMastery(k,correct){
  if(k.length!==1)return;
  const m=data.mastery[k]??={days:{}},day=dateKey(),s=m.days[day]??={hits:0,total:0};
  s.total++;if(correct)s.hits++;
  const dates=Object.keys(m.days).sort();
  while(dates.length>MASTER_KEEP)delete m.days[dates.shift()]
 }
 function masteredDays(m){
  return Object.values(m?.days||{}).filter(s=>s.total>=MASTER_MIN&&s.hits/s.total>=MASTER_ACC).length
 }
 const label=k=>k===' '?'Space':k.toUpperCase();
 // Pairs with Space read clearly (Space + A) while letter pairs stay as before (TH).
 const pairName=p=>p.includes(' ')?[...p].map(label).join(' + '):p.toUpperCase();
 const misses=v=>v.recent.filter(x=>!x).length;
 const retired=v=>v.recent.length>=8&&misses(v)/v.recent.length<=.1;
 function weak(d=data){
  const scores=Object.entries(d.keys||{}).map(([k,v])=>{
   return [k,misses(v)/(v.recent.length+2)+(v.samples>=4?Math.min(.18,v.delay/v.samples*.04):0),v]
  }).filter(([k,score,v])=>score>0&&!retired(v));
  return scores.sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0])
 }
 function focusPairs(d=data){
  const scores=Object.entries(d.pairs||{}).map(([k,v])=>{
   return [k,misses(v)/(v.recent.length+2)+(v.samples>=4?Math.min(.18,v.delay/v.samples*.04):0),v]
  }).filter(([k,score,v])=>score>0&&!retired(v)&&v.recent.length>=2);
  return scores.sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0])
 }
 function easyKeys(d=data){
  return Object.entries(d.keys||{}).filter(([k,v])=>v.recent.length>=6&&misses(v)/v.recent.length<=.1).map(([k])=>k).slice(0,2)
 }
 // Mastered keys are distinct characters with 3 good days and no current weakness.
 // Keys under review are the weak keys and the letters of weak pairs that the warm-up targets.
 function masteryInfo(d=data){
  const weakKeys=new Set(weak(d)),review=new Set(weakKeys);
  for(const p of focusPairs(d))for(const ch of p)if(ch&&ch!==' ')review.add(ch);
  const mastered=Object.entries(d.mastery||{}).filter(([k,m])=>k.length===1&&!weakKeys.has(k)&&masteredDays(m)>=MASTER_DAYS).map(([k])=>k).sort();
  const keep=new Set(mastered);
  return {mastered,review:[...review].filter(k=>!keep.has(k)).sort()}
 }
 function masteryText(d=data,m=masteryInfo(d)){
  return 'Mastered keys · '+m.mastered.length+(m.mastered.length?' ('+m.mastered.map(label).join(' ')+')':'')+' · Under review · '+(m.review.length?m.review.map(label).join(' · '):'none')
 }
 function masteryBrief(d=data,m=masteryInfo(d)){
  return 'Mastered '+m.mastered.length+(m.mastered.length?' ['+m.mastered.map(label).join(' ')+']':'')+' · Under review '+(m.review.length?m.review.map(label).join(' '):'none')
 }
 const wordFor=k=>(keyWords[k]?.[0]||keyWords[k===' '?k:k.toLowerCase()]?.[0])||(k+'a'+k);
 function phraseFor(pair){return pairPhrases[pair]||pair+' '+wordFor(pair[0])+' '+wordFor(pair[1])}
 function describe(k){return label(k)+' ('+reach(k)+')'}
 function cueText(k){
  const up=label(k);
  if(k===' ')return 'Tap Space with either thumb. Keep your fingers on the home row.';
  const i=finger(k),base='asdfjkl;'[i]||'f',side=i<4?'left':'right';
  if('fj'.includes(k))return 'Find the bump on '+up+'. Rest your '+names[i]+' finger there.';
  if('asdfjkl;'.includes(k))return 'Find the bump on '+base.toUpperCase()+'. Rest your '+side+' '+names[i]+' finger on '+up+'.';
  if('qwertyuiop'.includes(k))return 'Find the bump on '+base.toUpperCase()+'. Reach up to '+up+' with your '+side+' '+names[i]+' finger and come back.';
  if('zxcvbnm,./'.includes(k))return 'Find the bump on '+base.toUpperCase()+'. Curve down to '+up+' with your '+side+' '+names[i]+' finger and come back.';
  return 'Find the bump on '+base.toUpperCase()+'. Reach to '+up+' with your '+side+' '+names[i]+' finger and come back.'
 }
 function tipText(){
  if(!tipKey||data.tips[tipKey])return '';
  const message=cueText(tipKey);
  return training&&step===6&&/[A-Z0-9]/.test(text()[n]||'')?'Hold Shift with the opposite pinky. '+message:message
 }
 let tipShown=null;
 function showTip(){
  const el=$('tip');if(!el)return;
  const text=tipText();
  if(!text){
   if(!el.hidden||tipShown!==null){el.hidden=true;el.replaceChildren?.();tipShown=null}
   return
  }
  // Rebuild only when the message changes, so the status region and a focused Got it button stay put.
  if(!el.hidden&&tipShown===text)return;
  tipShown=text;
  el.hidden=false;el.replaceChildren?.();
  const span=document.createElement('span');span.textContent=text;
  const b=document.createElement('button');b.type='button';b.textContent='Got it';b.setAttribute('aria-label','Dismiss tip');
  b.onclick=()=>{if(tipKey){data.tips[tipKey]=true;tipKey=null;persist()}showTip()};
  el.append(span,b)
 }
 function dismiss(){if(tipKey){data.tips[tipKey]=true;tipKey=null;persist();showTip()}}
 function focus(){
  const targets=weak(),pairs=focusPairs();
  if(!targets.length&&!pairs.length){targets.push('f','j')}
  const phrases=pairs.map(phraseFor),keyPart=targets.map(wordFor);
  const easy=easyKeys().filter(k=>!targets.includes(k)).map(wordFor);
  const parts=[...phrases,...keyPart,...easy];
  const source=parts.concat([...parts].reverse()).join(' ');
  let hint='Chezburber says “Slow, light taps.”';
  if(targets.length)hint+=' Keys: '+targets.map(describe).join(' · ')+'.';
  if(pairs.length)hint+=' Pairs: '+pairs.map(p=>pairName(p)+' ('+reach(p[0])+' → '+reach(p[1])+')').join(' · ')+'.';
  hint+=' Easy keys: '+((easy.length?easy:['f','j']).map(label).join(' · '))+'.';
  return ['Personal practice',hint,source]
 }
 function recentFocus(){
  const targets=weak(),pairs=focusPairs();
  return {keys:targets,pairs}
 }
 function start(i){
  const lesson=i===-1?focus():courses[i];
  reset(true,0);step=6;drills[6]=lesson;active=i;shiftKey=false;ui()
 }
 // Today's practice: short warm-up on weak keys and pairs, the next stage lesson, then a short review passage.
 function warmupPart(){
  const f=focus();
  return {kind:'warmup',title:'Warm-up',historyTitle:'Today · Warm-up',hint:f[1],text:f[2],active:-1}
 }
 function reviewPart(lessonIndex){
  const weakKeys=new Set(weak()),targets=new Set([...weakKeys,...focusPairs().flatMap(p=>p.split(''))]);
  const pos=stageOrder.indexOf(lessonIndex),stage=stages.indexOf(stageOf(lessonIndex));
  let pool=stageOrder.slice(0,pos);
  if(!pool.length){
   const reviewLesson=stageOrder.find(i=>i!==lessonIndex&&stageOf(i)===stageOf(lessonIndex)&&/review/i.test(courses[i][0]));
   pool=reviewLesson!==undefined?[reviewLesson]:stageOrder.filter(i=>i!==lessonIndex&&stages.indexOf(stageOf(i))<=stage);
  }
  let best=null,score=-1;
  for(const i of pool){
   const text=courses[i][2],lower=text.toLowerCase();
   let hits=0,weakHits=0,weakCovered=0;
   for(const ch of targets){const count=lower.split(ch).length-1;hits+=count;if(weakKeys.has(ch)){weakHits+=count;if(count)weakCovered++}}
   const value=weakCovered*100000+weakHits*1000+hits*10+(text.length>=35?1:0);
   if(value>score||(value===score&&best&&text.length<best.text.length)){score=value;best={name:courses[i][0],text}}
  }
  const shown=[...targets].filter(ch=>best.text.toLowerCase().includes(ch));
  return {kind:'review',title:'Review · '+best.name,historyTitle:'Today · Review · '+best.name,hint:'Review: use your slow keys in a short passage.'+(shown.length?' Watch: '+shown.map(label).join(' · ')+'.':''),text:best.text,active:-1}
 }
 function today(){
  const n=nextLesson(),lessonIndex=n===undefined?stageOrder[stageOrder.length-1]:n,lesson=courses[lessonIndex];
  const parts=[warmupPart(),{kind:'lesson',title:lesson[0],historyTitle:lesson[0],hint:lesson[1],text:lesson[2],active:lessonIndex},{kind:'review',title:'Review passage',historyTitle:'Review',hint:'',text:'',active:-1}];
  const s={parts,index:0,results:[]};
  reset(true,0);session=s;step=6;drills[6]=[parts[0].title,parts[0].hint,parts[0].text];active=-1;shiftKey=false;ui();
  return sessionInfo()
 }
 function sessionInfo(){
  return session?{index:session.index,total:session.parts.length,kind:session.parts[session.index].kind,parts:session.parts.map(p=>p.kind)}:null
 }
 function startPart(){
  const s=session,part=s.parts[s.index];
  reset(true,0);session=s;step=6;drills[6]=[part.title,part.hint,part.text];active=part.active;shiftKey=false;ui()
 }
 function recordLesson(i,result){
  const before=coreStars();
  if(i<0)return;
  data.best[i]=Math.max(data.best[i]||0,result);
  const next=nextLesson();
  data.next=next===undefined?courses.length:next;
  if(result>=90&&i===7&&typeof rewards!=='undefined')rewards.earn('punctuation');
  if(result>=90&&coreStars()===CORE&&before<CORE){voices.milestone('stars');if(typeof rewards!=='undefined')rewards.earn('star-collector')}
 }
 const streakNow=()=>typeof bestStreak==='number'?bestStreak:0;
 function finish(){
  const result=accuracy(),title=drills[6][0],streak=streakNow(),clean=result===100;
  const duration=training?seconds:elapsed;
  const wpmNow=duration>=1?Math.round((training?Math.max(0,n-1):n)*12/duration):null;
  const card=o=>{if(typeof showStatCard==='function'&&typeof accuracyCard==='function')showStatCard(accuracyCard(result,streak,Object.assign({clean,keys:n,speed:wpmNow},o||{}))) };
  if(session){
   const s=session,part=s.parts[s.index];
   let star=false;
   if(part.kind==='lesson'){
    star=(data.best[part.active]||0)<90&&result>=90;
    recordLesson(part.active,result);
    // Build the review now so it uses the weak keys from today's warm-up and lesson.
    s.parts[s.index+1]=reviewPart(part.active)
   }
   const next=s.parts[s.index+1];
   if(!next)session=null;
   summary(part.historyTitle||title,true,'drill');mode='end';ui();
   s.results.push({kind:part.kind,title:part.title,accuracy:result,keys:n,bestStreak:streak,clean,wpm:wpmNow});
   if(next){
    dialog(part.kind==='warmup'?'Warm-up done!':'Lesson done!',result+'% accuracy · '+n+' correct keys.'+(star?' ★ Star earned!':'')+' Next: '+next.title+'.',[
     ['Next · '+next.title,()=>{s.index++;startPart()},'Part '+(s.index+2)+' of '+s.parts.length],
     ['Stop for now',()=>{session=null;if(typeof showTitle==='function')showTitle();else reset(true,0)}]
    ]);
    card();
    return
   }
   const m=masteryInfo(),lines=s.results.map(r=>r.title+' '+r.accuracy+'%').join(' · ');
   const totalKeys=s.results.reduce((a,r)=>a+r.keys,0),totalHits=s.results.reduce((a,r)=>a+Math.round(r.accuracy*r.keys/100),0);
   const overall=totalKeys?Math.round(totalHits*100/totalKeys):100;
   const bestPart=Math.max(...s.results.map(r=>r.bestStreak||0),0),cleanParts=s.results.filter(r=>r.clean).length;
   const wpmVals=s.results.map(r=>r.wpm).filter(v=>v!=null);
   const avgWpm=wpmVals.length?Math.round(wpmVals.reduce((a,b)=>a+b,0)/wpmVals.length):null;
   voices.encourage(0,true);
   dialog('Today’s practice done!','Three parts finished: '+lines+'. Best streak '+bestPart+'. '+cleanParts+' of 3 parts clean. '+masteryText(data,m)+'.',[
    ['Back to school',()=>reset(true,0)],['Progress report',report],['Personal practice',()=>start(-1)],['Practice menu',menu],['Back to title',()=>{if(typeof showTitle==='function')showTitle();else reset(true,0)}]]);
   if(typeof showStatCard==='function'&&typeof accuracyCard==='function')showStatCard(accuracyCard(overall,bestPart,{clean:cleanParts===s.results.length,title:'practice accuracy',note:cleanParts+' of 3 parts clean',keys:totalKeys,speed:avgWpm}));
   return
  }
  recordLesson(active,result);
  summary(title,true,'drill');mode='end';ui();
  voices.encourage(0,result>=90);
  const focusKeys=weak(),focusPairList=focusPairs();
  const focusNote=focusKeys.length||focusPairList.length?' Next focus: '+[...focusKeys.map(describe),...focusPairList.map(p=>pairName(p)+' ('+reach(p[0])+' → '+reach(p[1])+')')].join(' · ')+'.':'';
  dialog(result>=90?'Steady hands!':'Practice complete',result+'% accuracy · best streak '+streak+(clean?' · clean run':'')+' · '+n+' correct keys. '+(result>=90?'Chezburber says “Nice work! Keep that rhythm.”':'Chezburber says “Take it slowly. Aim for 90%.”')+focusNote+(temporary?' Save unavailable.':''),[
   ...(result>=90&&data.next<courses.length?[[courses[data.next][0],()=>start(data.next),'Next lesson']]:[]),
   ['Try again',()=>start(active)],['Personal practice',()=>start(-1)],['Practice menu',menu],['Progress report',report],['Back to school',()=>reset(true,0)]]);
  card();
 }
 function recommendFor(d){
  const n=nextLesson(d);
  if(n!==undefined)return {label:courses[n][0],note:'Recommended · '+stageOf(n).name+' · school lesson '+(n+1),run:()=>start(n)};
  const lv=lessons.findIndex((_,i)=>saved[i]===undefined);
  if(lv>=0)return {label:lessons[lv][1],note:'Recommended · next adventure',run:()=>chapter(lv)};
  const t=weak(d),p=focusPairs(d);
  if(t.length||p.length)return {label:'Personal practice',note:'Recommended · '+[...t.map(describe),...p.map(pairName)].join(' · '),run:()=>start(-1)};
  return {label:'Builder’s Workshop',note:'Recommended · timed paragraphs',run:workshop}
 }
 function recommend(){return recommendFor(data)}
 function hasProgress(){return data.history.length>0||Object.keys(data.best).length>0||(Number(data.seconds)||0)>0}
 // Stage of a player's next lesson (or last stage when every lesson has a star).
 function stageFor(id=players.current()){
  const d=readTutor(id),n=nextLesson(d);
  const st=n===undefined?stages[stages.length-1]:stageOf(n);
  return {id:st.id,name:st.name}
 }
 // Race results are written only when two named players opt in. Guests never call this.
 function recordRace(id,result){
  if(!id||!result)return false;
  let target;
  if(id===players.current())target=data;
  else {try{target=cleanTutor(JSON.parse(localStorage.getItem(players.key('tutor.1',id))))}catch{target=cleanTutor(null)}}
  const title=String(result.title||'Sibling Race').slice(0,100);
  const acc=Math.max(0,Math.min(100,Math.round(Number(result.accuracy)||0)));
  const speed=result.speed==null?null:Math.max(0,Math.min(999,Math.round(Number(result.speed)||0)));
  target.history.push({title,accuracy:acc,speed,win:!!result.win,date:Date.now(),kind:'race'});
  target.history=target.history.slice(-60);
  if(result.byKey&&typeof result.byKey==='object'){
   const day=dateKey();
   for(const [k,s] of Object.entries(result.byKey)){
    if(k.length!==1||!s)continue;
    const hits=Math.max(0,Math.min(1e6,Math.floor(Number(s.hits)||0)));
    const total=Math.max(hits,Math.min(1e6,Math.floor(Number(s.total)||0)));
    if(!total)continue;
    const row=target.keys[k]??={hits:0,total:0,recent:[],delay:0,samples:0};
    row.total=Math.min(1e7,row.total+total);row.hits=Math.min(row.total,row.hits+hits);
    for(let i=0;i<total;i++){row.recent.push(i<hits?1:0);if(row.recent.length>16)row.recent.shift()}
    const m=target.mastery[k]??={days:{}},ds=m.days[day]??={hits:0,total:0};
    ds.hits=Math.min(1e6,ds.hits+hits);ds.total=Math.min(1e6,ds.total+total);
    const dates=Object.keys(m.days).sort();while(dates.length>10)delete m.days[dates.shift()]
   }
  }
  if(id===players.current())persist();
  else {try{localStorage.setItem(players.key('tutor.1',id),JSON.stringify(target))}catch{return false}}
  return true
 }
 function paceResult(win,clean,wins,acc,speed){
  const p=data.pace[speed]??={clean:0,loss:0};
  const i=speeds.indexOf(speed);
  if(win){if(clean===wins&&wins>0&&acc>=95){p.clean++;p.loss=0}else{p.clean=0;p.loss=0}}
  else{p.clean=0;p.loss++}
  let tip=null;
  if(p.clean>=3&&i>=0&&i<speeds.length-1){tip={speed:speeds[i+1],faster:true};p.clean=0}
  else if(p.loss>=2&&i>0){tip={speed:speeds[i-1],faster:false};p.loss=0}
  persist();return tip
 }
 function menu(){
  const n=nextLesson();
  const items=[
   [(data.history.length||starsOf()>0?'Continue · Today’s practice':'Today’s practice'),()=>today(),n!==undefined?'Warm-up · '+courses[n][0]+' · Review':'Warm-up · Master review'],
   ...(n===undefined?[['Builder’s Workshop',workshop,'All '+courses.length+' stars']]:[]),
   ['Personal practice',()=>start(-1),weak().map(label).join(' · ')||'F · J'],['Progress report',report,'For parents'],...(guard.classroom()?[]:[['Parent dashboard',dashboard,'Compare players']])
  ];
  const positions={},at=items.length;
  for(const i of stageOrder){positions[i]=items.length;items.push([courses[i][0],()=>start(i),data.best[i]?(data.best[i]>=90?'★ ':'')+data.best[i]+'%':'Practice']) }
  items.push(['Back',back]);
  dialog('Practice with Chezburber','Start Today’s practice for a short warm-up, your next lesson and a review. Reach 90% accuracy to earn a star. Six stages, '+courses.length+' lessons. Your next lesson is saved for this player.'+(temporary?' Storage unavailable.':''),items);
  // Reorder the buttons into stage groups with a heading above each stage.
  const opts=$('opts'),kids=[...opts.children],built=kids.slice(0,at);
  for(const stage of stages){
   const idxs=stageOrder.filter(i=>courses[i][3]===stage.id);
   if(!idxs.length)continue;
   const head=document.createElement('div');head.className='stage';head.textContent=stage.name+' · '+stage.note;
   built.push(head);
   for(const i of idxs)built.push(kids[positions[i]])
  }
  built.push(kids[kids.length-1]);
  opts.replaceChildren(...built);
  // Grouping moves the buttons, which drops focus; put it back on the first item.
  kids[0]?.focus?.()
 }
 let reportFilter='all';
 function kindOf(h){
  return h.kind||(courses.some(c=>c[0]===h.title)?'drill':projects.some(p=>p[0]===h.title)?'paragraph':'run')
 }
 const kindNames={all:'All',drill:'Short drills',run:'Scrolling runs',paragraph:'Paragraph attempts',race:'Sibling races'};
 // Read one player's practice data without switching the active player.
 function readTutor(id){
  if(id===players.current())return data;
  try{return cleanTutor(JSON.parse(localStorage.getItem(players.key('tutor.1',id))))}catch{}
  return cleanTutor(null)
 }
 const clockText=s=>Math.floor(s/60)+'m '+Math.floor(s%60)+'s';
 function printAward(name,title,body){
  $('graduate').textContent=name;$('certTitle').textContent=title;$('certBody').textContent=body;
  $('issued').textContent=new Date().toLocaleDateString();
  // Desktop app: show an in-app print preview (Electron has no browser print preview).
  const bridge=globalThis.chezburberDesktop;
  if(bridge&&(bridge.printCertificate||bridge.saveCertificatePdf)){
   $('awardMsg').textContent='';document.body.classList.add('preview');
   // One action at a time: the native dialogs are modal, so lock the buttons until a result arrives.
   let busy=false;
   const lock=on=>{busy=on;for(const el of [$('awardPrint'),$('awardPdf'),$('awardClose')])if(el)el.disabled=on};
   lock(false);
   $('awardPrint').onclick=()=>{
    if(busy)return;
    if(!bridge.printCertificate){$('awardMsg').textContent='This build cannot print. Use Save as PDF… instead.';return}
    lock(true);document.body.classList.add('award');bridge.printCertificate()
   };
   const slug=s=>String(s).replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')||'certificate';
   $('awardPdf').onclick=()=>{
    if(busy)return;
    if(!bridge.saveCertificatePdf){$('awardMsg').textContent='This build cannot save a PDF. Use Print… instead.';return}
    lock(true);document.body.classList.add('award');
    bridge.saveCertificatePdf('Chezburber-'+slug(title)+'-'+slug(name)+'.pdf')
   };
   $('awardClose').onclick=()=>{if(busy)return;document.body.classList.remove('preview','award');report(reportPlayer,reportToken)};
   if(bridge.onPrintResult)bridge.onPrintResult(reason=>{
    lock(false);document.body.classList.remove('award');
    $('awardMsg').textContent=!reason?'Sent to the printer.':/cancel/i.test(reason)?'Print canceled.':'Could not print: '+reason
   });
   if(bridge.onPdfResult)bridge.onPdfResult(res=>{
    lock(false);document.body.classList.remove('award');
    $('awardMsg').textContent=!res?'Could not save: no result from the desktop app':res.canceled?'Save canceled.':res.ok?'Saved PDF to '+res.path:'Could not save: '+(res.reason||'PDF save failed')
   });
   return
  }
  document.body.classList.add('award');try{window.print()}finally{document.body.classList.remove('award')}
  report(reportPlayer,reportToken)
 }
 function stageStars(d,stage){return stageOrder.filter(i=>courses[i][3]===stage.id&&(d.best[i]||0)>=90).length}
 function report(id=players.current(),token){
  if(id!==players.current()&&!guard.validToken(token))return guard.authorize('Player report',t=>openReport(id,t));
  return openReport(id,token)
 }
 let reportPlayer=players.current(),reportToken=null;
 function openReport(id,token){
  const live=id===players.current(),d=readTutor(id);
  const player=(players.list().find(p=>p.id===id)||{name:'Player'}).name;
  const stats=Object.values(d.keys),total=stats.reduce((s,v)=>s+v.total,0),hits=stats.reduce((s,v)=>s+v.hits,0);
  const stars=starsOf(d),core=coreStars(d);
  const rec=recommendFor(d),focusKeys=weak(d),focusPairList=focusPairs(d);
  const awards=[];
  if(core===CORE)awards.push(['Print certificate',()=>printAward(player,'Typing School Certificate','Earned all twelve core practice stars with at least 90% accuracy in every lesson.'),'12 core stars']);
  for(const stage of stages){
   const idxs=stageOrder.filter(i=>courses[i][3]===stage.id);
   if(idxs.length&&idxs.every(i=>(d.best[i]||0)>=90))awards.push(['Print '+stage.name+' certificate',()=>printAward(player,stage.name+' Stage Certificate','Completed all '+idxs.length+' '+stage.name+' lessons with at least 90% accuracy.'),'Stage complete'])
  }
  dialog(player+' · Progress',stars+'/'+courses.length+' stars · '+hits+' correct · '+(total?Math.round(hits*100/total)+'% accuracy':'No attempts yet')+' · '+clockText(d.seconds||0)+' active'+(live?'':(id!==players.current()?' · Read only':'')),[
   ...(live?[['Personal practice',()=>start(-1),weak().map(label).join(' · ')||'F · J']]:[]),
   ...awards,
   ...(live?[['Practice menu',menu]]:[]),['Back to game',back]
  ]);
  const box=document.createElement('div');box.className='learning';
  function line(s){const p=document.createElement('div');p.textContent=s;box.append(p);return p}
  line('Next · '+(rec.note.includes('Recommended')?rec.note+' · '+rec.label:'Recommended · '+rec.label));
  line('Stages · '+stages.map(s=>{const idxs=stageOrder.filter(i=>courses[i][3]===s.id);return s.name+' '+stageStars(d,s)+'/'+idxs.length}).join(' · '));
  line(masteryText(d));
  line('Practice time · '+clockText(d.seconds||0)+' active. Breaks over 15 seconds are excluded.');
  line('Suggested next drill · '+((focusKeys.length?focusKeys.map(describe).join(' · '):'')+(focusKeys.length&&focusPairList.length?' · ':'')+(focusPairList.length?'pairs '+focusPairList.map(p=>pairName(p)+' ('+reach(p[0])+' → '+reach(p[1])+')').join(' · '):'')||'F and J home row, steady rhythm'));
  line('Key accuracy · Green 90%+ · Gold 75–89% · Coral below 75%');
  let rowIndex=0;
  for(const group of ['1234567890','qwertyuiop','asdfghjkl;','zxcvbnm,./',' ']){
   const row=line('');row.className='heat r'+(rowIndex++);
   for(const k of group){
    const v=d.keys[k],cell=document.createElement('span'),a=v?Math.round(v.hits*100/v.total):null;
    cell.textContent=label(k);cell.className=!v?'':a>=90?'strong':a>=75?'good':'review';
    cell.title=!v?'No attempts':a+'% · '+v.total+' attempts';row.append(cell)
   }
  }
  for(const k of focusKeys){
   const v=d.keys[k];
   line(describe(k)+' · '+v.hits+'/'+v.total+' correct'+(v.samples?' · '+(v.delay/v.samples).toFixed(2)+'s average':''))
  }
  for(const p of focusPairList){
   const v=d.pairs[p];
   line('Pair '+pairName(p)+' · '+v.hits+'/'+v.total+' correct · '+reach(p[0])+' → '+reach(p[1]))
  }
  // Activity filter for the dated charts and lists.
  const filters=document.createElement('div');filters.className='filters';
  for(const [fid,name] of Object.entries(kindNames)){
   const b=document.createElement('button');b.type='button';b.textContent=name;b.setAttribute('aria-pressed',String(reportFilter===fid));
   b.onclick=()=>{reportFilter=fid;$('panel').close();report(reportPlayer,reportToken)};filters.append(b)
  }
  box.append(filters);
  const match=h=>reportFilter==='all'||kindOf(h)===reportFilter;
  const completed=d.history.filter(h=>h.win&&match(h)),partial=d.history.filter(h=>!h.win&&match(h));
  function chart(title,items,key,unit,maxFixed,secondary){
   // Results without this value (for example an old short drill with no speed) stay out of the chart.
   const had=items.length>0;
   items=items.filter(h=>h[key]!=null);
   const wrap=document.createElement('div');wrap.className='chartBox'+(secondary?' secondary':'');
   const heading=document.createElement('div');heading.textContent=title;wrap.append(heading);
   if(!items.length){
    const none=document.createElement('div');none.textContent=had?'No speeds to chart for this filter yet.':'No completed results for this filter yet.';wrap.append(none);box.append(wrap);return
   }
   const max=maxFixed||Math.max(1,...items.map(h=>h[key]||0));
   const bars=document.createElement('div');bars.className='bars';bars.setAttribute('role','img');
   const shown=items.slice(-12);
   bars.setAttribute('aria-label',title+' '+shown.map(h=>new Date(h.date).toLocaleDateString()+' '+h[key]+unit).join(', '));
   for(const h of shown){
    const col=document.createElement('div');col.className='col';
    const bar=document.createElement('div');bar.className='bar'+(key==='accuracy'?' acc':'');
    bar.style.height=Math.max(3,Math.round((h[key]||0)/max*100))+'%';
    bar.title=new Date(h.date).toLocaleDateString()+' · '+h[key]+unit;
    const lab=document.createElement('small');lab.textContent=new Date(h.date).toLocaleDateString(undefined,{month:'numeric',day:'numeric'});
    col.append(bar,lab);bars.append(col)
   }
   wrap.append(bars);
   const alt=document.createElement('div');alt.className='chartText';
   alt.textContent=title+' by date'+(secondary?' (secondary to accuracy)':'')+' · '+shown.map(h=>new Date(h.date).toLocaleDateString()+' '+h[key]+unit).join('; ');
   wrap.append(alt);box.append(wrap)
  }
  const speedsDone=completed.filter(h=>h.speed!=null).map(h=>h.speed);
  const avgWpm=speedsDone.length?Math.round(speedsDone.reduce((a,b)=>a+b,0)/speedsDone.length):null;
  const bestWpm=speedsDone.length?Math.max(...speedsDone):null;
  line('Typing speed · '+(avgWpm!=null?'average '+avgWpm+' WPM · best '+bestWpm+' WPM · secondary to accuracy':'No WPM recorded for this filter yet'));
  chart('Accuracy chart',completed,'accuracy','%',100);
  chart('WPM chart',completed,'speed',' WPM',0,true);
  line('Completed results · newest first · accuracy first, WPM second');
  if(!completed.length)line('Finish an activity to see completed results here.');
  for(const h of completed.slice(-8).reverse()){
   const row=line(new Date(h.date).toLocaleDateString()+' · '+h.title+' · '+kindNames[kindOf(h)]+' · '+h.accuracy+'% correct'+(h.speed===null?' · Short drill':''));
   row.className='resultBar';row.style.setProperty('--value',h.accuracy+'%');
   if(h.speed!==null)line('WPM · '+h.speed+' · secondary stat')
  }
  line('Partial attempts · not finished · kept separate from completed results and charts');
  if(!partial.length)line('No partial attempts for this filter.');
  for(const h of partial.slice(-8).reverse()){
   line(new Date(h.date).toLocaleDateString()+' · '+h.title+' · '+kindNames[kindOf(h)]+' · '+h.accuracy+'% correct · '+(h.speed===null?'stopped early':h.speed+' WPM')+' · not finished')
  }
  $('opts').prepend(box);
  reportPlayer=id;reportToken=guard.validToken(token)?token:null;
  return box
 }
 // One view for all children: compare players and open a read-only report for each.
 // The Parent dashboard sits behind the parent PIN; the dashboard passes its owner token to read-only reports.
 function dashboard(token){
  if(!guard.validToken(token))return guard.authorize('Parent dashboard',t=>openDashboard(t));
  return openDashboard(token)
 }
 function openDashboard(token){
  const list=players.list(),me=players.current();
  const rows=list.map(p=>{
   const d=readTutor(p.id);
   let routes=0;try{routes=Object.keys(JSON.parse(localStorage.getItem(players.key('lostkeys1',p.id)))||{}).filter(k=>/^[0-5]$/.test(k)).length}catch{}
   const stats=Object.values(d.keys||{}),total=stats.reduce((s,v)=>s+v.total,0),hits=stats.reduce((s,v)=>s+v.hits,0);
   const last=(d.history||[]).slice(-1)[0];
   const wpmList=(d.history||[]).filter(h=>h.speed!=null).map(h=>h.speed);
   const wpmAvg=wpmList.length?Math.round(wpmList.reduce((a,b)=>a+b,0)/wpmList.length):null;
   const wpmBest=wpmList.length?Math.max(...wpmList):null;
   return {p,routes,stats,hits,total,last,stars:starsOf(d),time:d.seconds||0,rec:recommendFor(d),m:masteryBrief(d),wpmAvg,wpmBest}
  });
  dialog('Parent dashboard','Compare players, practice time, accuracy, streaks and WPM, and what to practice next. Open a report for charts, the key heatmap and certificates.',[
   ...rows.map(r=>[r.p.name+(r.p.id===me?' ✓':''),()=>report(r.p.id,token),'Open report']),
   ['Close',()=>{}]
  ]);
  const box=document.createElement('div');box.className='learning players';
  for(const r of rows){
   const l=document.createElement('div');
   l.textContent=r.p.name+' · '+r.stars+'/'+courses.length+' stars · '+r.routes+'/6 routes · '+clockText(r.time)+' active · '+(r.total?Math.round(r.hits*100/r.total)+'% accuracy':'No attempts yet')+' · WPM '+(r.wpmAvg!=null?'average '+r.wpmAvg+' · best '+r.wpmBest:'not recorded yet')+' · '+(r.last?'last practice '+new Date(r.last.date).toLocaleDateString():'no practice yet')+' · '+r.m+' · Next · '+r.rec.note.replace('Recommended · ','')+' · '+r.rec.label;
   box.append(l)
  }
  $('opts').prepend(box)
 }
 function resume(){
  const button=$('practice'),progress=data.history.length>0||starsOf()>0;
  button.textContent=progress?'Continue · Today’s practice':'Today’s practice';
  button.onclick=today
 }
 return {menu,report,dashboard,note,summary,start,finish,clear,resume,recommend,hasProgress,stageFor,recordRace,paceResult,showTip,dismiss,recentFocus,kindOf,today,session:sessionInfo,mastery:()=>masteryInfo(),sanitize:cleanTutor,outline:()=>stages.map(s=>({id:s.id,name:s.name,note:s.note,lessons:courses.map((c,i)=>({index:i,name:c[0],text:c[2],starred:(data.best[i]||0)>=90})).filter(x=>courses[x.index][3]===s.id)})),count:courses.length}
})();
