// Persistent island chain. Site 0 is the free plot; 1..6 are routes,
// 7..9 are paragraph projects and 10 is typing school.
const kingdom=(()=>{
const palette=['#b57648','#e6c990','#9eabc2','#e64f48','#52ac68','#478be5','#9251bc','#ffd650','#f5f5eb','#374054'];
const names=['Oak','Sand','Stone','Brick','Leaf','Ocean','Orchid','Gold','Snow','Slate'];
const sites=[
 ['My plot',1,2],['Rivet’s mill',0,2],['Dune shrine',0,1],['Lantern arch',1,0],
 ['Tree house',2,0],['Harbor ship',2,1],['Clock tower',2,2],
 ['Pine cabin',0,3],['Beacon Bay',1,3],['Cloudkeep',2,3],['Typing school',1,1]
];
const storage=players.key('lostkeys.kingdom.1');
let data={letters:0,school:false,columns:Array.from({length:81},()=>[])},local=true;
try{
 const v=JSON.parse(localStorage.getItem(storage));
 if(v&&Number.isSafeInteger(v.letters)&&v.letters>=0&&Array.isArray(v.columns)&&v.columns.length===81&&v.columns.every(s=>Array.isArray(s)&&s.length<=10&&s.every(k=>Number.isInteger(k)&&palette[k])))data=v
}catch{local=false}
const complete=i=>i===0|| (i===10?!!data.school:i<=6?unlocked(i+2):!!records[i-7]?.finished);
const count=()=>sites.slice(1).filter((_,i)=>complete(i+1)).length;
const supply=()=>40+Math.floor(data.letters/5)+10*count()-data.columns.reduce((a,b)=>a+b.length,0);
function store(){try{localStorage.setItem(storage,JSON.stringify(data));local=true}catch{local=false}}
function earn(school=false){data.letters++;if(school)data.school=true;store()}
let view='map',site=0,color=0,turn=0,cursor=40,erase=false,history=[],hits=[],spots=[],walker=[0,0],lastTime=0,cache=null,dirty=true,insideHits=[],insideIndex=0,task=null,insideMessage='';
const interiors={7:'fix the hinge',8:'trim the wick',9:'ring the bell'};
const insideNames=['fire','bench','treasure','exit'];
const treasureIds=['cabin-treasure','bay-treasure','cloudkeep-treasure'];
function interiorName(i){return i===7?'cabin':i===8?'bay':'castle'}
function insideOpen(i){return i===9?rewards.earned('cloudkeep-treasure'):i===8?rewards.earned('bay-treasure'):rewards.earned('cabin-treasure')}
function enter(){
 if(site<7||!complete(site))return;
 view='inside';insideIndex=0;task=null;insideMessage='';update();$('atlas').focus?.();tone(420)
}
function exitInside(){
 task=null;view='detail';insideIndex=0;insideMessage='';turn=0;update();$('atlas').focus?.()
}
function typeTask(k){
 const want=task.text[task.pos];
 if(k===want){
  task.pos++;tone(520+task.pos*12);
  if(task.pos>=task.text.length){
   const first=rewards.claim('bench-'+site);task=null;
   insideMessage=first?'Workbench fixed! A small keepsake is saved in Rewards.':'Workbench fixed again. No extra reward.'
  }
 }else{tone(150);insideMessage='Keep trying. Type “'+task.text+'”.'}
 update()
}
function actInside(){
 if(view!=='inside'||task)return;
 const id=insideNames[insideIndex];
 if(id==='exit'){exitInside();return}
 if(id==='bench'){task={text:interiors[site],pos:0};insideMessage='';update();return}
 if(id==='treasure'){
  const tid=treasureIds[site-7],first=rewards.earn(tid);
  insideMessage=first?'You found the hidden treasure! Check Rewards.':'You already found this treasure.';tone(first?920:600);update();return
 }
 insideMessage=site===7?'The fire crackles. Pine wood smells warm.':site===8?'The lantern glows. Waves hum outside.':'The castle hall is quiet. Banners sway.';
 update()
}
function drawInterior(ctx,W,H,i){
 insideHits=[];
 const palettes={7:{wall:'#7a5238',trim:'#5a3a28',floor:'#a8744a',sky:'#2b4b6b',accent:'#e0713d',fire:'#ffb347'},8:{wall:'#3d6788',trim:'#28485f',floor:'#8aa2b8',sky:'#173d70',accent:'#39c8c2',fire:'#ffd768'},9:{wall:'#5b437c',trim:'#3f2d5d',floor:'#8d79b0',sky:'#2a2258',accent:'#ffcf62',fire:'#ff9ad1'}}[i];
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,palettes.wall);bg.addColorStop(1,palettes.trim);
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 // Floor and wall beams.
 const floorY=H*.64;
 ctx.fillStyle=palettes.floor;ctx.fillRect(0,floorY,W,H-floorY);
 ctx.fillStyle='#00000022';for(let x=0;x<W;x+=Math.max(40,W/14))ctx.fillRect(x,floorY,2,H-floorY);
 for(let x=0;x<=W;x+=Math.max(80,W/7)){ctx.fillStyle=palettes.trim;ctx.fillRect(x,0,6,floorY)}
 ctx.fillStyle=palettes.trim;ctx.fillRect(0,floorY-8,W,10);
 // A window or arch with the site's sky.
 const winW=Math.min(W*.18,H*.26),winX=W*.28,winY=H*.14;
 ctx.fillStyle=palettes.sky;ctx.fillRect(winX,winY,winW,winW*.9);
 ctx.fillStyle=palettes.trim;ctx.fillRect(winX-6,winY-6,winW+12,6);ctx.fillRect(winX-6,winY+winW*.9,winW+12,6);
 if(i===8){ctx.fillStyle='#ffdd77';ctx.beginPath();ctx.arc(winX+winW/2,winY+winW*.45,winW*.22,0,Math.PI*2);ctx.fill()}
 if(i===9){for(let k=0;k<5;k++){ctx.fillStyle='#fff3a8';ctx.fillRect(winX+winW*(.12+.17*k),winY+winW*(.2+.13*(k%3)),3,3)}}
 // Fireplace on the left.
 const fx=W*.06,fw=W*.15,fh=H*.4,fy=floorY-fh;
 ctx.fillStyle=palettes.accent;ctx.fillRect(fx,fy,fw,fh);
 ctx.fillStyle='#00000033';for(let y=fy;y<fy+fh;y+=Math.max(16,fh/8))ctx.fillRect(fx,y,fw,2);
 ctx.fillStyle=palettes.trim;ctx.fillRect(fx-8,fy-10,fw+16,12);
 ctx.fillStyle='#241a2c';ctx.beginPath();ctx.moveTo(fx+fw*.18,floorY);ctx.lineTo(fx+fw*.18,fy+fh*.42);ctx.quadraticCurveTo(fx+fw*.5,fy+fh*.22,fx+fw*.82,fy+fh*.42);ctx.lineTo(fx+fw*.82,floorY);ctx.closePath();ctx.fill();
 ctx.fillStyle=palettes.fire;ctx.beginPath();ctx.moveTo(fx+fw*.32,floorY-4);ctx.quadraticCurveTo(fx+fw*.38,fy+fh*.62,fx+fw*.5,fy+fh*.5);ctx.quadraticCurveTo(fx+fw*.62,fy+fh*.66,fx+fw*.68,floorY-4);ctx.closePath();ctx.fill();
 ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.moveTo(fx+fw*.44,floorY-8);ctx.quadraticCurveTo(fx+fw*.5,fy+fh*.7,fx+fw*.56,floorY-8);ctx.closePath();ctx.fill();
 // Workbench in the middle-right.
 const bw=W*.24,bx=W*.47,by=floorY-H*.06;
 ctx.fillStyle='#6d4a30';ctx.fillRect(bx,by,bw,12);
 ctx.fillStyle='#593a24';ctx.fillRect(bx+8,by+12,10,H*.18);ctx.fillRect(bx+bw-18,by+12,10,H*.18);
 ctx.fillStyle=palettes.trim;ctx.fillRect(bx+bw*.2,by-16,bw*.22,16);ctx.fillRect(bx+bw*.58,by-10,bw*.12,10);
 ctx.fillStyle=palettes.accent;ctx.fillRect(bx+bw*.62,by-22,6,12);
 // Treasure chest on the right, with a sparkle clue when still hidden.
 const cw=Math.min(W*.12,H*.18),cx=W*.8,cy=floorY-cw*.7,ch=cw*.62;
 const open=insideOpen(i);
 ctx.fillStyle='#7b4a2c';ctx.fillRect(cx,cy,cw,ch);
 ctx.fillStyle='#ffd65b';ctx.fillRect(cx,cy+cw*.18,cw,4);ctx.fillRect(cx+cw*.44,cy+cw*.14,6,ch*.5);
 ctx.fillStyle='#d8a23c';ctx.fillRect(cx,cy,4,ch);ctx.fillRect(cx+cw-4,cy,4,ch);
 if(open){ctx.fillStyle='#ffe89a';ctx.fillRect(cx-cw*.05,cy-cw*.22,cw*1.1,cw*.22);ctx.fillStyle='#fff8c9';for(let k=0;k<5;k++)ctx.fillRect(cx+cw*(.1+.19*k),cy-cw*(.3+.15*(k%2)),4,4)}
 else{ctx.fillStyle='#fff6c9aa';for(let k=0;k<3;k++)ctx.fillRect(cx-cw*.12-k*5,cy-cw*.1-k*4,3,3)}
 // Exit door on the far left.
 const ex=W*.005,ew=W*.05,eh=H*.3,ey=floorY-eh;
 ctx.fillStyle='#1d2a3a';ctx.fillRect(ex,ey,ew,eh);
 ctx.fillStyle='#ffdf81';ctx.fillRect(ex+ew*.42,ey+eh*.5,ew*.18,eh*.1);
 ctx.fillStyle='#ffffff';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText('EXIT',ex+ew/2,ey-6);
 // Hotspot hitboxes in a fixed order: fire, bench, treasure, exit.
 insideHits.push({id:'fire',x:fx-8,y:fy-10,w:fw+16,h:fh+10,label:'Fireplace'});
 insideHits.push({id:'bench',x:bx,y:by-H*.1,w:bw,h:H*.24,label:'Workbench'});
 insideHits.push({id:'treasure',x:cx-cw*.2,y:cy-cw*.35,w:cw*1.4,h:ch+cw*.5,label:open?'Open treasure':'Hidden treasure'});
 insideHits.push({id:'exit',x:ex,y:ey,w:ew+16,h:eh,label:'Exit'});
 // Highlight the keyboard selection.
 const sel=insideHits[insideIndex];
 if(sel){ctx.strokeStyle='#ffe48a';ctx.lineWidth=3;ctx.strokeRect(sel.x+2,sel.y+2,sel.w-4,sel.h-4)}
 // The selected runner stands in the room.
 const s=Math.min(W/120,H/62);
 actor(hero,W*.30,floorY+14,s,false,ctx,0,rewards.accessory());
}
function layout(i){
 if(i===0)return data.columns.flatMap((col,j)=>col.map((v,y)=>({x:j%9-4,z:Math.floor(j/9)-4,y,color:palette[v]})));
 if(!complete(i))return [];
 if(i>=7&&i<=9)return blueprint(i-7);
 const blocks=new Map(),wood='#935233',light='#ffdb68',stone='#8da1bb',dark='#323558',ice='#b8f1ff';
 function put(x,z,y,color){blocks.set([x,z,y].join(),{x,z,y,color})}
 function box(X,Z,Y,A,B,C,k){for(let x=X;x<X+A;x++)for(let z=Z;z<Z+B;z++)for(let y=Y;y<Y+C;y++)put(x,z,y,k)}
 if(i===2){
 for(let y=0;y<6;y++)box(y-6,y-6,y,13-2*y,13-2*y,1,y%2?'#d28b41':'#ffd780');
 box(-1,-1,6,3,3,3,'#217886');box(-2,-2,9,5,5,1,light);put(0,0,10,light)
 }else if(i===3){
 for(let side of [-4,4]){
 box(side,-1,0,2,3,9,'#335375');box(side-1,-2,2,4,5,1,ice);box(side,-1,6,2,3,2,light)
 }
 box(-6,-1,9,14,3,1,'#535193');box(-7,-2,10,16,5,1,ice);
 box(0,0,6,1,1,4,wood);box(-1,-1,4,3,3,3,light);box(-1,-1,3,3,3,1,dark)
 }else if(i===4){
 box(-1,-1,0,3,3,11,wood);
 for(let y=0;y<3;y++)box(-5+y,-5+y,8+2*y,11-2*y,11-2*y,2,['#258155','#45ab52','#84d449'][y]);
 box(-5,-4,4,11,9,1,'#d49652');box(-3,-3,5,7,7,3,'#aa623d');box(-2,4,6,5,1,1,light);
 for(let y=0;y<5;y++)box(2,5,y,2,1,1,y%2?wood:light)
 }else if(i===5){
 for(let y=0;y<3;y++)box(-5-y,-1-y,y,11+2*y,3+2*y,1,[dark,wood,'#f09547'][y]);
 for(let a of [-6,6])box(a,-3,3,1,7,1,wood);
 for(let a of [-5,-3,-1,1,3,5])box(a,3,2,1,1,1,'#ffda73');
 box(0,0,3,1,1,12,wood);
 for(let y=0;y<8;y++){
 box(-6+Math.floor(y*.75),0,5+y,6-Math.floor(y*.75),1,1,'#fff3d5');
 box(1,0,5+y,Math.max(1,5-y),1,1,'#39c8c2')
 }
 box(1,0,13,4,1,2,'#fd5054')
 }else if(i===6){
 box(-3,-3,0,7,7,12,'#755592');box(-4,-4,11,9,9,1,dark);
 for(let a of [-3,-1,1,3])box(a,3,1,1,1,5,light);
 for(let s=0;s<2;s++)for(let y=0;y<5;y++)for(let x=-2;x<=2;x++)put(s?3:x,s?x:3,y+6,x===0&&y>=2||y===2&&x>=0?dark:light);
 for(let y=0;y<4;y++)box(-3+y,-3+y,12+y,7-2*y,7-2*y,1,'#3975a2');put(0,0,16,light)
 }else{
 box(-4,-3,0,9,7,6,i===1?stone:'#de9557');
 box(-1,3,0,3,1,4,wood);for(let x of [-3,3])box(x,3,2,1,1,2,light);
 for(let y=0;y<5;y++)box(-5,-4+y,6+y,11,9-2*y,1,i===1?'#b64739':'#277c89');
 if(i===1){for(let j=-5;j<=5;j++){put(j,5,6+j,'#fff4ce');put(j,5,6-j,'#fff4ce')}put(0,6,6,wood)}
 else{box(0,0,11,1,1,4,wood);box(1,0,13,3,1,2,'#ffb72a')}
 }
 return [...blocks.values()]
}
function mutate(j,remove=erase){
 if(!Number.isInteger(j)||j<0||j>=81)return;
 cursor=j;const col=data.columns[j];let msg='';
 if(remove&&!col.length)msg='This square is empty.';
 else if(!remove&&col.length>=10)msg='Height limit reached.';
 else if(!remove&&supply()<=0)msg='Type five more correct keys for a block.';
 else{
  const v=remove?col.pop():color;
  if(!remove)col.push(v);
  history.push([j,v,remove]);store();tone(remove?220:520)
 }
 update(msg)
}
function undo(){
 const move=history.pop();if(!move)return;
 const [j,v,removed]=move;cursor=j;if(removed)data.columns[j].push(v);else data.columns[j].pop();store();update()
}
function turnPoint(x,z){for(let k=0;k<turn;k++)[x,z]=[z,-x];return [x,z]}
function draw(ctx,W,H){
 if(view==='inside'){drawInterior(ctx,W,H,site);return}
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#10385e');bg.addColorStop(.68,'#217e99');bg.addColorStop(1,'#153853');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);hits=[];spots=[];
 for(let i=0;i<165;i++){ctx.fillStyle='#a8ffff22';ctx.fillRect(rand(i)*W,rand(i+427)*H,4+rand(i+7)*16,1.8)}
 const shades={};
 function path(points,k){ctx.fillStyle=k;ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath();ctx.fill()}
 function dot(x,y,s,k,hit){
 const a=s*.84,b=s*.41,dy=s+.4;
 const [l,r]=shades[k]??=[.84,.62].map(f=>'rgb('+[1,3,5].map(j=>Math.round(parseInt(k.slice(j,j+2),16)*f)).join(',')+')');
 path([[x-a,y],[x,y+b],[x,y+b+dy],[x-a,y+dy]],l);
 path([[x,y+b],[x+a,y],[x+a,y+dy],[x,y+b+dy]],r);
 path([[x-a,y],[x,y-b],[x+a,y],[x,y+b]],k);
 if(hit!==undefined)hits.push({x,y,a,b,hit})
 }
 const edit=view==='edit',map=view==='map';
 const spanX=W/3,spanY=H/4;
 const all=sites.map(([name,col,row],i)=>({i,name,x:(col+.5)*spanX,y:(row+.66)*spanY}));
 if(map){
 const cx=spanX*.5,cy=spanY*.46,d=Math.min(spanX,spanY)*.32;
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,rx=Math.sin(a),ry=-Math.cos(a),r=d*(i%2?.65:1);
  const tip=[cx+rx*r,cy+ry*r],side1=[cx+ry*d*.17,cy-rx*d*.17],side2=[cx-ry*d*.17,cy+rx*d*.17];
  path([[cx,cy],side1,tip],i===0?'#ff724c':'#ffc65d');
  path([[cx,cy],side2,tip],i===0?'#ffb694':'#fff5bf');
 }
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffeab5';ctx.font='bold '+Math.min(14,spanX/10,spanY*.15)+'px system-ui';
 ctx.fillText('KEYCAP ISLES',cx,spanY*.89,spanX*.92);
 for(const p of all)for(const q of all)if(Math.abs(sites[p.i][1]-sites[q.i][1])+Math.abs(sites[p.i][2]-sites[q.i][2])===1&&q.i>p.i){
 ctx.lineWidth=6;ctx.strokeStyle='#d1a16e';ctx.setLineDash([5,2]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()
 }
 ctx.setLineDash([])
 }
 for(const p of (map?all:[{i:site,name:sites[site][0],x:W/2,y:H*(edit?.61:.68)}])){
 const {i,x:X,y:Y}=p,open=complete(i);
 const s=map?Math.min(spanX/25,spanY/30):Math.min(W/(edit?17:26),H/(edit?22:32));
 const radius=edit?4:7,tiles=[];
 for(let x=-radius;x<=radius;x++)for(let z=-radius;z<=radius;z++){
 if(!edit&&Math.abs(x)+Math.abs(z)>11)continue;
 const color=edit?(x+z)%2?'#6c9b89':'#8eba96':!open?'#718c9b':i===5||i===8?'#56bbdf':i===2?'#eabc68':i===3?'#d0f3f4':rand(x+17*z)>.54?'#8bc569':'#6ab465';
 if(!edit&&(x===7||z===7||x+z===11))tiles.push({x,z,y:-2,color:'#98684a'});
 tiles.push({x,z,y:-1,color})
 }
 for(const v of layout(i)){let [x,z]=map?[v.x,v.z]:turnPoint(v.x,v.z);tiles.push({...v,x,z})}
 tiles.sort((a,b)=>a.x+a.z+a.y-b.x-b.z-b.y);
 for(const v of tiles){
 const {x,z,y}=v,px=X+(x-z)*.84*s,py=Y+(x+z)*.41*s-(y+1)*s;
 let [gx,gz]=[x,z];for(let k=0;k<turn;k++)[gx,gz]=[-gz,gx];
 const j=(gz+4)*9+gx+4,top=edit&&data.columns[j].length===y+1;
 dot(px,py,s,v.color,top?j:undefined);
 if(top&&j===cursor){ctx.strokeStyle=erase?'#ff7882':'#ffef80';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px-s*.79,py);ctx.lineTo(px,py-.38*s);ctx.lineTo(px+s*.79,py);ctx.lineTo(px,py+.38*s);ctx.closePath();ctx.stroke()}
 }
 if(!open||i===0&&!data.columns.some(col=>col.length)&&!edit){
 ctx.fillStyle='#143048';ctx.font='bold '+Math.max(15,s*3)+'px monospace';ctx.textAlign='center';ctx.fillText(open?'+':'?',X,Y)
 }
 if(map){
 let tx=X,ty=(sites[i][2]+.91)*spanY;
 const fs=Math.min(14,Math.max(9,spanX/11),spanY*.15);
 ctx.font='bold '+fs+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const size=Math.min(spanX-4,ctx.measureText(p.name).width+15);
 ctx.fillStyle=i===site?'#ffe18a':'#10273de8';ctx.beginPath();ctx.roundRect(tx-size/2,ty-fs*.78,size,fs*1.6,6);ctx.fill();
 ctx.fillStyle=i===site?'#18354f':open?'#ffffff':'#b9cbde';ctx.fillText(p.name,tx,ty,size-6);
 spots.push({...p,dx:spanX/2,dy:spanY/2,mid:(sites[i][2]+.5)*spanY})
 }
 }
 // Optional seasonal scenery. Decorative only: never changes blocks or items.
 try{
  if(typeof rewards!=='undefined'){
   const season=rewards.season();
   if(season!=='default'&&!rewards.reduced()){
    const colors={winter:['#ffffff'],spring:['#ffc4dd','#ffe6f1'],summer:['#fff3a8'],autumn:['#f3a44a','#d9673c']}[season]||[];
    for(let i=0;i<26;i++){
     ctx.fillStyle=colors[i%colors.length];
     const x=rand(i+301)*W,y=rand(i+517)*H;
     ctx.fillRect(x,y,season==='winter'?3:4,season==='winter'?3:2)
    }
   }
  }
 }catch{}
}
function update(msg=''){
 dirty=true;
 const edit=view==='edit',map=view==='map',inside=view==='inside',open=complete(site);
 $('realm').className=view;
 $('treasury').textContent=supply()+' blocks • '+count()+'/10';
 $('placeName').textContent=inside?sites[site][0]+' · inside':edit?'My plot • '+names[color]:sites[site][0];
 $('visit').textContent=!open?'Start lesson':site===0?'Build here':map?'Visit':'Replay lesson';
 $('returnMap').hidden=map;
 $('returnMap').textContent=inside?'Exit to island':map?'Map':'Map';
 $('instructions').textContent=(local?'':'Session only • ')+(msg||(
 inside?(task?'Workbench task: type “'+task.text+'” · '+task.pos+'/'+task.text.length+' · Esc stops':'Tap the fireplace, workbench, treasure or exit. Arrow keys choose, Enter acts.'):
 edit?(erase?'Tap the top block to reclaim it.':'Tap a square or stack to build. Five correct keys earn a block.'):
 !open?'Complete '+(site===10?'typing school':site<=6?lessons[site-1][1]:projects[site-7][0])+' to restore this island.':
 map?'Tap twice to visit. Earn 1 block per 5 correct keys and 10 per new landmark.':'Rotate the model to explore it from every side.'));
 if(inside&&insideMessage&&!msg)$('instructions').textContent=(local?'':'Session only • ')+insideMessage+(task?'':' Tap the fireplace, workbench, treasure or exit. Arrow keys choose, Enter acts.');
 $('removeBlock').textContent=erase?'Tool: Remove':'Tool: Place';
 $('undoBlock').disabled=!history.length;
 $('visit').hidden=edit||inside;
 $('rotatePlot').hidden=map||inside;
 $('enterSite').hidden=!(site>=7&&site<=9&&complete(site)&&view==='detail');
 $('enterSite').textContent=site===7?'Enter cabin':site===8?'Enter bay':'Enter castle';
 for(let i=0;i<palette.length;i++)$('paint'+i).setAttribute('aria-pressed',String(i===color&&!erase))
}
function focus(i){
 if(i==null||i<0||i>=sites.length)return;
 site=i;turn=0;update();tone(360+i*25)
}
function close(){
 $('realm').close();last=performance.now();cache=null;task=null;insideMessage='';insideIndex=0;
 if(mode==='end')reset(true,0)
}
function visit(){
 if(site===0){view='edit';turn=0;update();return}
 if(view==='map'&&complete(site)){view='detail';turn=0;update();return}
 const id=site;close();
 if(id===10)reset(true,0);else if(id<=6)chapter(id-1);else timers(id-7)
}
function open(){
 site=0;view='map';turn=0;walker=[];lastTime=0;
 $('realm').showModal();update();$('atlas').focus?.()
}
function paint(now){
 const el=$('atlas'),ctx=el.getContext('2d'),r=el.getBoundingClientRect(),W=r.width,H=r.height;
 if(!W||!H)return;
 const d=Math.min(devicePixelRatio,2);
 if(dirty||!cache||cache.w!==W||cache.h!==H){
 const buf=document.createElement('canvas');el.width=buf.width=Math.round(W*d);el.height=buf.height=Math.round(H*d);
 const bg=buf.getContext('2d');bg.setTransform(d,0,0,d,0,0);draw(bg,W,H);cache={buf,w:W,h:H};dirty=false
 }
 ctx.drawImage(cache.buf,0,0);ctx.save();ctx.scale(d,d);
 if(view==='map'){
 const p=spots[site],size=Math.min(p.dx/31,p.dy/38),target=[p.x-p.dx*.59,p.y+size*3];
 if(!walker.length)walker=target.slice();
 const diff=target.map((x,i)=>x-walker[i]),length=Math.hypot(...diff);
 const k=Math.min(1,Math.max(0,now-lastTime)*Math.max(W,H)/550/(length||1));
 walker=walker.map((x,i)=>x+diff[i]*k);lastTime=now;
 actor(hero,...walker,size,length>1,ctx,now/1000)
 }
 ctx.restore()
}
function pointer(e){
 const rect=$('atlas').getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 if(view==='inside'){
  if(task)return;
  const hit=insideHits.find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);
  if(hit){insideIndex=insideNames.indexOf(hit.id);actInside()}
 }else if(view==='map'){
 const spot=spots.find(q=>Math.abs(q.x-x)<=q.dx&&Math.abs(q.mid-y)<=q.dy);
 if(spot){if(spot.i===site)visit();else focus(spot.i)}
 }else if(view==='edit'){
 const hit=hits.slice().reverse().find(q=>Math.abs(x-q.x)/q.a+Math.abs(y-q.y)/q.b<=1.02);
 if(hit)mutate(hit.hit)
 }
}
function keys(e){
 if(view==='inside'&&task){
  if(e.key==='Escape'){e.preventDefault();task=null;insideMessage='';update();return}
  if(e.key.length===1){e.preventDefault();if(!e.repeat)typeTask(e.key)}
  return
 }
 if(e.key==='Escape'){e.preventDefault();if(view==='map')close();else $('returnMap').onclick();return}
 if(view==='inside'){
  if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();insideIndex=(insideIndex+insideNames.length-1)%insideNames.length;update();return}
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();insideIndex=(insideIndex+1)%insideNames.length;update();return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)actInside();return}
  return
 }
 const dir={ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0]}[e.key];
 if(dir){
 e.preventDefault();$('atlas').focus?.();
 if(view==='map'){
 let [dx,dy]=dir,[,a,b]=sites[site];
 for(let i=1;i<=3;i++){let next=sites.findIndex(s=>s[1]===a+dx*i&&s[2]===b+dy*i);if(next>=0){focus(next);break}}
 }else if(view==='edit'){
 let [dx,dy]=dir;for(let i=0;i<turn;i++)[dx,dy]=[-dy,dx];
 const x=cursor%9+dx,z=Math.floor(cursor/9)+dy;
 if(x>=0&&x<9&&z>=0&&z<9){cursor=z*9+x;update()}
 }
 }else if(e.target===$('atlas')&&['Enter',' ','Backspace','Delete'].includes(e.key)){
 e.preventDefault();if(e.repeat)return;
 if(view==='edit')mutate(cursor,erase||['Backspace','Delete'].includes(e.key));else if(e.key==='Enter'||e.key===' ')visit()
 }
}
$('realm').oncancel=e=>{e.preventDefault();close()};
$('realm').onkeydown=keys;
$('atlas').onpointerdown=pointer;
$('kingdom').onclick=open;$('leaveRealm').onclick=close;$('visit').onclick=visit;
$('undoBlock').onclick=undo;
$('returnMap').onclick=()=>{if(view==='inside'){exitInside();return}view='map';turn=0;update();$('atlas').focus?.()};
$('enterSite').onclick=enter;
$('rotatePlot').onclick=()=>{turn=(turn+1)%4;update();$('atlas').focus?.()};
$('removeBlock').onclick=()=>{erase=!erase;update();$('atlas').focus?.()};
palette.forEach((colorHex,i)=>{
 const b=document.createElement('button');b.id='paint'+i;b.title=names[i];b.setAttribute('aria-label',names[i]);b.style.background=colorHex;
 b.onclick=()=>{color=i;erase=false;update();$('atlas').focus?.()};$('paints').append(b)
});
return {open,paint,earn,complete,supply,mutate,undo,layout,draw,focus,visit,close,turnPoint,keys,pointer,enter,exitInside,actInside,typeTask,task:()=>task,view:()=>view,insideHits:()=>insideHits,insideIndex:()=>insideIndex}
})();
