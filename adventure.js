// The road is indexed by lesson characters. Bonus distance shifts the whole
// trail together, so character powers never skip prompts or encounters.
const chapters=[
 ['The missing morning','Cog Mite',
 [[2,'My alarm went off, but the sun didn’t come up. Can I go back to bed?'],
 [3,'The Backspacer stole the six keys that wind the town clock. Even the minute hand is stuck.'],
 [1,'I’ll wind it myself! Which way is clockwise?'],
 [0,'Let’s get Rivet his key. Type the gold letters to knock out the Cog Mites.']],
 'There! The second hand just ticked. Now where did the minute hand roll off to?'],
 ['The runaway minute','Sand Snapper',
 [[4,'I found your minute hand. I was using it as a sled.'],
 [1,'Was?'],[4,'The sled kept going. I hit a cactus. Hit the gold keys to leap the broken dunes!']],
 'One slightly bent minute hand, delivered. Those purple sparks are heading up the mountain.'],
 ['A light in the snow','Frost Bat',
 [[5,'Every time I light a lantern, something with wings blows it out.'],
 [2,'I’ll hold my breath. Just in case it’s me.'],
 [5,'Watch my light. Type through the Frost Bats before they swoop.']],
 'From up here I can see a trail of missing letters. It spells… ROOT.'],
 ['A root with a roof','Bark Biter',
 [[6,'Our library grew from a seed. Now the Bark Biters are eating its roots.'],
 [0,'How many books can one tree hold?'],
 [6,'All of them, if we’re quick. Ride the lifts and type through the swarm.']],
 'The roots are carrying water again! Zella sent a message in a bottle.'],
 ['A message in a bottle','Ink Squid',
 [[7,'If you’re reading this, I need a hand. Or eight. The Ink Squids have my boat.'],
 [1,'Do we have a boat?'],[7,'You’re standing on it. Keep tapping through the waves!']],
 'The lighthouse is back! Look at that shadow on the clock face…'],
 ['The hour that vanished','Backspacer',
 [[9,'Every mistake made a blot. I was just trying to rub them all out.'],
 [8,'You erased the whole morning! A mistake only needs another try.'],
 [0,'We’ll put the letters back, one at a time. Keep typing through all three shields!']],
 'There goes the hour bell. Just in time for breakfast.']
];
const enemyColors=['#ed7852','#d45262','#7976ed','#ab539b','#4c62cd','#633393'];
let page=0,sceneTime=0,script=[],ending=false,wonAll=false;
let battles=[],shots=[],wins=0,cleanWins=0,previousStep=-1,leapAt=-1,leapHeight=0,landFrom=0;
function chapter(l){
 reset(false,l);mode='story';ending=false;page=0;script=chapters[l][2];sceneTime=t;
 sceneText()
}
function sceneText(){
 const [speaker,line]=script[page];
 $('game').className='cinema';$('banner').textContent='';
 $('chapter').textContent=(ending?'Epilogue':'Chapter 0'+(level+1))+'  /  '+(ending?'The first chime':chapters[level][0]);
 $('speaker').textContent=speaker===9?'The Backspacer':actors[speaker];
 $('quote').textContent=line;
 voices.scene(speaker,line);
 $('next').textContent=page<script.length-1?'Next  ›':ending?'Finish  ›':'Start run  ›';
 $('counter').textContent=(page+1)+' / '+script.length;
 $('skip').textContent=ending?'Results':'Skip scene';
 $('next').focus?.({preventScroll:true})
}
function advanceScene(skip=false){
 if(mode!=='story'||$('panel').open)return;
 if(skip)voices.cancel();
 if(!skip&&page+1<script.length){page++;sceneTime=t;tone(492);sceneText();return}
 voices.cancel();
 $('game').className='';last=performance.now();
 if(ending){result(true,true);return}
 mode='count';remaining=3;$('banner').textContent='3';ui()
}
function epilogue(){
 ending=true;page=0;sceneTime=t;mode='story';
 script=[[level+3,chapters[level][3]]];
 if(wonAll)script.push([9,'I left one thing out of the picture. Me.'],[8,'Then you’d better come over here. We need somebody to ring the bell.'],[2,'Six keys, nine friends, one very late breakfast. I’m counting the syrup as a vegetable.']);
 sceneText()
}
function buildTrail(){
 battles=[];shots=[];wins=cleanWins=0;previousStep=-1;leapAt=-1;
 if(training)return;
 const len=text().length;
 const starts=level===5?[6,17,len-15]:[5+level,Math.floor(len*.48),len-7];
 starts.forEach((start,i)=>{
 const boss=level===5&&i===2;
 battles.push({start,end:boss?len:start+3+Math.min(2,level)+i,boss,hit:false,deadline:Infinity})
 })
}
const currentFoe=()=>battles.find(b=>b.start<=n&&n<b.end);
function encounter(){
 const b=currentFoe();
 if(!b)return;
 if(!Number.isFinite(b.deadline))b.deadline=elapsed+(b.end-b.start+2)*12/pace();
 if(!b.hit&&elapsed>=b.deadline)counterattack(b)
}
function counterattack(b){
 if(b.hit)return;
 b.hit=true;scroll+=.6;bad=t+.24;flare('Hit!  Keep typing');tone(115);
 if(lead<=scroll){advance(0);if(lead<=scroll)result(false)}
}
function foeHit(){
 const b=currentFoe();if(!b)return;
 const final=n+1===b.end;
 shots.push({at:t,final,boss:b.boss,type:b.boss?5:level%5});
 if(final){
  wins++;if(!b.hit){cleanWins++;hold+=.55}
  flare(b.boss?'Shields down!':b.hit?'Cleared!':'Clean hit!  +0.55s');
  tone(990)
 }else if(b.boss&&(n+1-b.start)%5===0){flare('Shield broken!');tone(820)}
}
function kindAt(i){
 if(i<=1||i>=text().length-2)return 0;
 const row=[
 [0,0,1,1,2,2,3,0,0,4,4,0],
 [0,2,2,3,0,0,1,2,3,0,1,0],
 [1,3,2,2,1,0,4,4,3,1,1,0],
 [0,4,4,2,2,3,1,0,4,2,1,0],
 [0,1,2,1,0,3,4,4,0,3,1,0],
 [0,1,2,3,2,1,0,4,3,2,1,0]
 ][level];
 return row[i%row.length]
}
function groundAt(i){
 const k=kindAt(i);
 return k===4?3+1.8*Math.sin(2.6*t+i*.6):[0,2,4,1][k]
}
function stepJump(){
 landFrom=groundAt(n);previousStep=n;leapAt=t;
 leapHeight=kindAt(n+1)===3?9:kindAt(n)===4?7:groundAt(n+1)!==landFrom?4.5:1.6;
 if(leapHeight>6)tone(745)
}
function battleLabel(){
 const b=currentFoe();
 if(b)return (b.boss?'Backspacer • Shield '+(3-Math.floor((n-b.start)/5)):level===5?'Clock guard':chapters[level][1])+'  ·  '+(b.end-n)+' hits left';
 return ({3:'Leap the gap!',4:'Ride the lift!'})[kindAt(n+1)]||'Stay ahead of the Backspacer!'
}
function foe(type,x,y,s,hurt=false){
 c.save();c.translate(x,y);c.scale(s,s);
 const col=hurt?'#fff2b3':enemyColors[type],ink='#251b40',beat=Math.sin(t*8);
 const b=(xx,yy,a,d,k)=>cube(xx,yy,a,d,1.4,k);
 for(const j of [-1,1]){
  c.save();c.scale(j,1);
  if(type===0){for(let q=-1;q<=1;q++)b(5,q*3,2,1.8,ink);b(2,-5,2,2,col)}
  if(type===1){b(4,3+beat,4,3,col);b(6,0+beat,2,3,col);b(4,-1+beat,1,2,col)}
  if(type===2){for(let a=0;a<4;a++)b(4+a,-a*beat,1.4,5-a,ink)}
  if(type===3){b(3,-3,2,4,'#faec94');b(5,4+beat,2,3,col)}
  if(type===4)for(let a=1;a<4;a++)b(a*1.5,6+Math.sin(t*6+a),1,4,col);
  if(type===5){b(3,-3,2,5,ink);b(4,-7,2,2,'#ff507c');b(6,4+beat,3,5,ink);b(6,3+beat,3,2,col)}
  c.restore()
 }
 b(-5,3,10,7,ink);b(-4,4,8,2,col);b(-4,-2,8,3,col);
 b(-3,1,2,2,'#ffec78');b(1,1,2,2,'#ffec78');b(-1,3,2,1,'#fff');
 c.restore()
}
function lostKey(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 cube(-4,-1,5,5,1,'#ffbd39');cube(-2.8,-2.2,2.6,2.6,.5,'#804326');cube(0,-2,6,1.7,1,'#ffde65');cube(4,0,2,3,1,'#ffd65b');cube(1,-.7,1.2,2,1,'#ffda60');c.restore()
}
function film(){
 const who=script[page][0],v=Math.min(w/69,h/43),Y=h*.81,dt=t-sceneTime;
 const left=who===9?hero:who,right=who===9?9:ending?(who===hero?(hero+1)%3:hero):level===5?9:who===level+3?hero:level+3;
 for(let i=-1;i<24;i++)cube(i*w/22,Y+h*.22,w/22,h*.22,v*5,i%2?'#563955':'#674562');
 for(let i=-1;i<24;i++)cube(i*w/22,Y+v*2,w/22,v*2,v*5,themes[level][3]);
 const zoom=Math.min(1,dt*3),speak=2*Math.abs(Math.sin(dt*9))*Math.max(0,1-dt/2);
 const draw=(id,at,dir)=>{
 const x=w*at+dir*v*8*(1-zoom),y=Y-(id===who?speak*v:0);
 if(id===9)foe(5,x,y-v*(12+Math.sin(t*3)),v*1.53);
 else actor(id,x,y,(id===who?1.14:.92)*v,dt<.35)
 };
 draw(left,.24,-1);draw(right===left?(left+1)%3:right,.76,1);
 lostKey(w*.50,Y-v*(12+2*Math.sin(t*3)),v*.82);
 for(let j=0;j<6;j++){
 const a=t*.9+j*Math.PI/3;
 cube(.5*w+Math.cos(a)*v*8,Y-v*14+Math.sin(a)*v*8,v,v,v,unlocked(j+3)?'#ffe575':'#93ccff')
 }
 if(ending)for(let i=0;i<48;i++){
 let d=(rand(i)+t*.32)%1;
 cube(rand(i+68)*w,d*Y,v*.55,v*.86,v*.2,['#fff2ae','#ff7992','#7fe6db'][i%3])
 }
}
function trail(grass){
 const pitch=w/12,at=i=>(lead-scroll+i-n)*pitch;
 const x=shown-scroll;
 c.fillStyle=themes[level][2];c.fillRect(0,base+u*5,w,h);
 for(let i=0;i<20;i++)cube((rand(i)*w+t*12)%w,base+u*(6+5*rand(i+1)),u*3,u*.28,.2*u,'#a7ddea');
 const start=n-Math.ceil(lead-scroll)-1;
 for(let i=start;i<start+16;i++){
 const X=at(i),k=kindAt(i),y=base-groundAt(i)*u+Math.max(0,1-X/pitch)*9*u;
 const left=X-pitch*(k===3?.26:.50),width=pitch*(k===3?.50:.99);
 if(k===4||k===3){
 cube(left,y+u*1.8,width,1.9*u,u*2,'#343456');
 cube(left,y+u*.4,width,.86*u,u*2,k===3?'#ffd768':'#77f9ef');
 for(let j=1;j<=3;j++)cube(left+width*j/4,y+u*(3+.7*Math.sin(8*t+j)),.6*u,1.4*u,u*.4,'#6bffed')
 }else{
 cube(left,y+h*.35,width,h*.35,2*u,['#82533d','#ab6240','#546b91','#603f62','#775452','#47344f'][level]);
 cube(left,y+1.5*u,width,1.6*u,2*u,grass);
 for(let j=0;j<3;j++)cube(left+width*.66*rand(i*5+j),y+u*(3.4+rand(i+j)*4),width*.23,.85*u,.25*u,'#ffffff26')
 }
 }
 if(!training){
 for(let i=n;i<Math.min(text().length,n+10);i++){
 const X=at(i+1)+pitch*.75,size=Math.min(w/15,Math.max(22,4.7*u)),y=base-u*(8+groundAt(i+1)+Math.sin(i+t*3)*.42);
 const r=i===n?size*.19:size*.13;
 cube(X-r,y+r,2*r,2*r,r*.7,i===n?'#ffcd41':'#79e1e6');
 cube(X-r*.7,y-r*.3,r*.65,r*.6,r*.2,'#fff9ce')
 }
 if(n>=text().length-5&&!currentFoe()){
 const end=at(text().length);
 lostKey(end,base-17*u+Math.sin(t*4)*u,u*.8);
 if(hero!==level+3)actor(level+3,end+6*u,base,u*.62,false)
 }
 }
 const dt=Math.min(1,Math.max(0,(t-leapAt)/.27));
 const rise=previousStep<0?groundAt(n):landFrom+(groundAt(n)-landFrom)*dt+4*dt*(1-dt)*leapHeight;
 const X=x*pitch,Y=base-rise*u;
 actor(hero,X,Y,u,mode==='run'&&t-lastKey<.4);
 if(mode!=='run')return;
 const b=currentFoe(),targetX=Math.min(.88*w,X+pitch*4.1),targetY=base-23*u+Math.sin(t*4)*u*.56;
 if(b){
 const type=b.boss?5:level%5;
 const lunge=b.hit?0:Math.max(0,1-(b.deadline-elapsed)*pace()/24);
 const impact=t-lastKey<.14&&n>b.start;
 foe(type,targetX-lunge*1.15*pitch,targetY,(b.boss?1.03:.79)*u,impact);
 if(b.boss)for(let j=0;j<3-Math.floor((n-b.start)/5);j++){
 const a=t*2.2+j*2.094;
 cube(targetX-lunge*1.15*pitch+Math.cos(a)*u*10,targetY+Math.sin(a)*u*7,1.7*u,2.4*u,u,'#ffe57d')
 }
 const width=Math.min(13*u,w*.20);
 c.fillStyle='#291b3c';c.fillRect(targetX-width/2,targetY+5.4*u,width,5);
 c.fillStyle='#ff688b';c.fillRect(targetX-width/2,targetY+5.4*u,width*(b.end-n)/(b.end-b.start),5)
 }
 shots=shots.filter(a=>t-a.at<.49);
 for(const shot of shots){
 const age=(t-shot.at)/.49;
 if(age<.3)cube(X+(targetX-X)*age/.3,Y-8*u+(targetY-Y+8*u)*age/.3,2*u,u,u,'#ffea81');
 else for(let i=0;i<(shot.final?16:5);i++){
 const r=(age-.3)*u*(shot.final?18:7);
 cube(targetX+Math.cos(i*2.4)*r,targetY+Math.sin(i*2.4)*r+age*age*u*3,u*(1-age),u*(1-age),u*.5,i%2?'#ffdc59':'#fff5ca')
 }
 }
 if(lead-scroll<2.6){c.fillStyle='#ff44604f';c.fillRect(0,0,w*.06,h)}
}
function landmark(i,x,y,a){
 const b=(p,q,r,s,col)=>cube(x+p*a,y-q*a,r*a,s*a,2*a,col);
 if(level===1){
  if(i%3){b(0,0,3,14,'#418b72');b(-4,5,5,2,'#276e65');b(-4,6,2,4,'#438b72');b(3,8,4,2,'#378467');b(5,10,2,3,'#378467');b(0,14,3,1.5,'#ee5d62')}
  else for(let k=0;k<6;k++)b(k*1.7,k*2.3,20-k*3.4,2.4,k%2?'#d48855':'#c77543')
 }
 if(level===2){
  b(0,0,2,12,'#394976');
  for(let j=0;j<3;j++){b(-5+j*1.5,6+j*4,12-3*j,5,'#367692');b(-5+j*1.5,10+j*4,12-3*j,1.6,'#eefeff')}
  if(i%2){b(6,6,1,7,'#383b6d');b(5,4,3,4,'#f09950');b(5.5,4.5,2,3,'#fff5ae')}
 }
 if(level===3){
  b(0,0,5,17,'#573b65');b(-2,12,9,6,'#725489');b(-6,17,17,4,'#976da4');b(-3,21,11,3,'#c287ae');
  for(let j=0;j<3;j++)b(j*3-1,14,2,3,['#ffd399','#8fd2c3','#fa9c83'][j]);
  b(1,0,2.5,6,'#3d305c');b(-3,16,1,8,'#64466f');b(7,16,1,8,'#64466f')
 }
 if(level===4){
  if(i%3){b(1,0,1,17,'#71455c');for(let k=0;k<6;k++)b(-7+k,4+k*2,8-k,2,'#fff3cd');b(-7,1,17,3,'#743951');b(2,5,6,7,'#ed7559')}
  else{for(let j=0;j<5;j++)b(j*.5,j*4,9-j,4,j%2?'#d55758':'#ffefdc');b(1,20,7,4,'#3e526f');b(2,21,5,2,'#fff68c');b(.5,24,8,2,'#d14d47')}
 }
 if(level===5){
  b(0,0,11,22,'#443158');b(-1,19,13,3,'#715078');b(2,22,7,4,'#50365a');b(4,26,3,3,'#ed9972');
  b(1,10,9,9,'#201b3c');b(2,11,7,7,'#f7cd86');
  c.save();c.translate(x+5.5*a,y-14.5*a);c.rotate(t*(ending?3:.5)+i);cube(0,0,3*a,.7*a,a*.5,'#553946');cube(0,0,.6*a,2*a,.5*a,'#553946');c.restore();
  for(let j=0;j<3;j++)b(1+j*3,3,1.5,4,'#d79b70')
 }
}
