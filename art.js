const $=id=>document.getElementById(id),c=$('sky').getContext('2d'),g=$('board').getContext('2d');
let w,h,u,base,kw,kh,boxes=[];
function fit(){
 for(const a of [c,g]){
 const r=a.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);
 a.canvas.width=r.width*d;a.canvas.height=r.height*d;a.setTransform(d,0,0,d,0,0);
 if(a===c){w=r.width;h=r.height;u=Math.min(w/95,h/48,10);base=h*.78}else{kw=r.width;kh=r.height}
 }
}
const rand=i=>Math.abs(Math.sin(i*139.782)*43758.23)%1;
function poly(p,k){c.fillStyle=k;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function cube(x,y,a,b,d,k){
 let r=.38*d,s=.29*d;
 c.fillStyle=k;c.fillRect(x,y-b,a+.3,b+.3);
 const top=[x,y-b,x+r,y-b-s,x+a+r,y-b-s,x+a,y-b],side=[x+a,y,x+a+r,y-s,x+a+r,y-b-s,x+a,y-b];
 poly(top,k);poly(top,'#fff4c738');poly(side,k);poly(side,'#1c15334d')
}
const skins=[
['...rr..r......','..rrrrrrrrr...','.RrrrrrrRrrr..','RrrRRrrRRRrrr.','rrRyyRyyyRyyy.','Ryyyyyyyyyyyyy','yyyy##yyy##yyy','yyywB#yywB#yyy','yyywBBwywBBwyy','yyppyyyyyyyppy','yyyyy####yyyyy','yyyyyyppyyyyyy','.oooooooooooo.','bbbybbbbbbbybb','bbbbbbbbbbbbbb','.gggggggggggg.','..oooooooooo..'],
['..bbbbb.b..','.bbbbbbbbb.','bbboobbbbbb','ggggggggggg','gGggGGggGgg','booooooooob','bo##ooo##ob','bowb#owb#ob','bowbbowbbob','booo###ooob','boooopoooob','booyyyyooob','.ooooyyooo.','.oooyyoooo.','.ooyyyyyoo.','.ooooooyoo.','..ooooooo..','.....t.....','.....t.....'],
['...y..y....','.yyyyyyy.y.','yyyyyyyyyy.','oyyoyyyyoyo','ooyoooyoooo','ooooooooooo','oo##ooo##oo','oowb#owb#oo','oowbbowbboo','opooooooopo','ooo#####ooo','oooo#pp#ooo','ooooooooooo','.ooooooooo.','..ooooooo..']
];
const pal={r:'#ff3037',R:'#b71e39',y:'#ffda48',o:'#ed9726',b:'#773924',w:'#fffbea',B:'#2099e7',p:'#ff5953',g:'#85b545',G:'#41573e','#':'#241d32',t:'#d69b55'};
Object.assign(pal,{C:'#c76534',A:'#ffc08b',S:'#536784',a:'#61f9ee',d:'#304359',L:'#d4fffd',T:'#327486',V:'#664699',v:'#ba8de9',P:'#ef64a7',f:'#ffc6d9',m:'#548136',M:'#b57b42',H:'#c2aaa1',D:'#86555c',F:'#f6db99'});
skins.push(
// copper robot, shellback, wisp, stump, axolotl, owl
['.....y......','.....S......','..AAAAAAAA..','.ACCCCCCCCA.','.C########C.','SC#aa##aa#CS','SC#aa##aa#CS','.C########C.','.ACCCCCCCCA.','....SSSS....','..CCCCCCCC..','..CAAddAAC..','..CCCaaaCC..','..CCCCCCCC..','...SSSSSS...'],
['....HHHH....','..HHDHDDHH..','.HDDHHDDDHH.','HDHHDDHHDDH.','HDHDFFFFFFF.','HDHF##FF##F.','HDHFw#FFw#F.','HDHFFFFFFF##','HDHFFppFFFF.','.HDDFbbbbFF.','..HDDFFFFD..','...HHDDHH...'],
['.....L.....','....aaa....','...aLLLa...','..aTTTTTa..','.aTTaaaTTa.','.aT#TTT#Ta.','.aTL#T#LTa.','.aTTTaTTTa.','..aTLLLTa..','...aLLLa...','....aaa....','....La.....','...a.......'],
['.......rrr....','......rwrwr...','.....rrrrrrr..','........F.....','..gggggggggg..','.gmggggmmgggm.','..bMtMbbMMtb..','..tMtMMMMtMb..','..bM##MM##Mt..','..tMw#MMw#Mb..','..bMMMtMMMMb..','..tMtM##MMtb..','..bgMMMMMMgb..','.mbMtbMMtMMbm.','ggbbMMbbMMbbgg'],
['..P.......P..','..p.......p..','...vvvvvvv...','..vvfffffvv..','.vvfffffffvv.','.vf##fff##fv.','.vfVwfffVwfv.','.vPfffffffPv.','..vf#fff#fv..','...vf###fv...','....vfffv....','...vvfffvv...','....vvvvv....'],
['b...........b','bb.........bb','bMbbMMMMMbbMb','bMFFbMMMbFFMb','bFyyyFFFyyyFb','byw##yFy##wyb','byw##yFy##wyb','bFyyyFoFyyyFb','.bFFFoooffFb.','.bMFFFoFFFMb.','.bMFMFFFMFMb.','..bMFMFMFMb..','..bbMFMFMbb..','...bbbbbbb...']);
function actor(id,x,y,s,run,ctx=c,phase=t,accessory){
 const c=ctx,t=phase;
 const acc=accessory??(typeof rewards!=='undefined'?rewards.accessory():'none');
 function cube(X,Y,A,B,D,color){
 const r=D*.38,q=D*.29;
 c.fillStyle=color;c.fillRect(X,Y-B,A+.025,B+.025);
 for(let [p,shade] of [[[X,Y-B,X+r,Y-B-q,X+A+r,Y-B-q,X+A,Y-B],'#fff5d536'],[[X+A,Y,X+A+r,Y-q,X+A+r,Y-B-q,X+A,Y-B],'#17162b45']]){
 c.beginPath();for(let j=0;j<8;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=color;c.fill();c.fillStyle=shade;c.fill()
 }}
 const m=skins[id],l=m[0].length,H=m.length,beat=Math.sin(t*(run?15:4)+id),walk=run?Math.sin(t*(16+id)):0;
 const fly=id===5||id===8;
 c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle='#181b3d55';c.fillRect(-5,0,11,.8);
 if(id===4&&run)c.rotate(Math.sin(t*19)*.14);
 if(!fly)for(let j of [-1,1]){
 const z=j*3+walk*j*(id===1?1.8:1);
 cube(z-1,0,3,3,2,'#222138');cube(z-1,.1,id===3?4.4:3.6,1.6,2,cast[id][4]);cube(z-1,.1,3.6,.5,2,'#ffedcd')
 }
 c.translate(-l/2,-2.6-(fly?2+beat*1.5:.22*beat)-Math.abs(walk)*(id===2?1.6:.5));
 if(acc==='backpack')cube(l/2-2.6,5.5-H,6,H*.42,1.6,'#3f7fd0');
 if(id===1){cube(-3,-H+5+beat,4,1,1,pal.G);cube(-4,-H+6+beat,2,1,1,pal.g)}
 if(id===7)for(let j=0;j<5;j++)cube(-j,-2+Math.sin(t*7-j*.8),2,2,1,pal.V);
 for(let j=0;j<H;j++){
 let row=m[j];
 for(let i=0;i<row.length;i++){
 let k=row[i];if(k==='.')continue;
 let a=i;while(row[i+1]===k)i++;
 cube(a+(id===6&&j<4?beat*.7:0),j-H+1,i-a+1,1,row[i+1]==='.'||i===row.length-1?3:.15,pal[k])
 }}
 for(let j of [-1,1]){
 const X=j<0?-1.5:l-1;
 if(id<3){
 cube(X,10-H,2.6,6,2,'#201d31');cube(X+.25,9.3-H,2.1,4.4,.7,id===1?'#4ddffa':'#b259ed');cube(X+.6,8.6-H,1.4,3,.3,'#142239');cube(X+.9,8-H,.8,1.7,.2,id===0&&beat>0?'#59fff9':'#a4f527');
 cube(X+.15,-3+walk*.6,2.4,2.7,1.2,'#f2e5ca')
 }else if(id===3){
 cube(X,-2+beat*j,2,4,1,pal.S);cube(X-.5,-2+beat*j,3,2,2,pal.C)
 }else if(id===5||id===8){
 for(let i=0;i<3;i++)cube(X+i*j*1.1,-4-i*beat*1.25,2,5-i,1,id===5?[pal.a,pal.L,pal.T][i]:[pal.b,pal.M,pal.F][i])
 }else if(id===6){
 cube(X,-2+j*beat,2,5,2,pal.b);cube(X-.5,-6+j*beat,3,2,2,pal.g)
 }else if(id===7){
 for(let i=-1;i<=1;i++)cube(X+j*(1-Math.abs(i)),i*2-6+beat*.65,2.2,1.4,1,pal.P)
 }}
 if(acc==='hat'){cube(l/2-3.6,-H-.2,7.2,1.9,3,'#e5484d');cube(l/2-4.4,-H+1.3,8.8,.75,3,'#a12f3f')}
 if(acc==='scarf'){cube(-1.2,-H+4.1,l+2.4,1.3,2,'#ffd65b');cube(l-2.5,-H+4.7,2.2,2.4,1,'#f0a93b')}
 if(id<3){cube(l-2,11-H,3,.7,.4,'#302741');cube(l-3,11.3-H,1.8,1.4,.7,'#212238')}
 c.restore()
}
const themes=[['#4388bd','#ffbb86','#438d82','#94c46b'],['#36709e','#f5d59c','#b67851','#ffb462'],['#7d82c6','#d6f4ff','#6696b0','#deffff'],['#433874','#e598be','#805caa','#bea1fc'],['#106d99','#ffb25d','#26988b','#efd06a'],['#222450','#be5d94','#50537b','#d99765']];
function world(){
 if(!u)return;
 const [sky,sun,hill,grass]=themes[level],off=scroll*w/12;
 let bg=c.createLinearGradient(0,0,0,base);bg.addColorStop(0,sky);bg.addColorStop(.74,sun);bg.addColorStop(1,'#fff1ba');c.fillStyle=bg;c.fillRect(0,0,w,h);
 const r=Math.min(w,h)*.095,X=w*.71,Y=h*.36;
 let glow=c.createRadialGradient(X,Y,0,X,Y,r*3);glow.addColorStop(0,'#fff8b8');glow.addColorStop(1,'#fff1ba00');c.fillStyle=glow;c.fillRect(0,0,w,h);
 for(let i=-8;i<=8;i++){let a=Math.round(Math.sqrt(70-i*i))*r/9;c.fillStyle='#fff2ba';c.fillRect(X-a,Y+i*r/9,2*a,r/9+.5)}
 for(let j=0;j<13;j++){
 let x=((w*rand(j)+t*4-off*.05)%(w+24*u)+w+24*u)%(w+24*u)-20*u,y=h*(.15+.34*rand(j+14)),a=(rand(j+4)+.45)*u;
 c.fillStyle='#fff7df83';c.fillRect(x,y,16*a,1.6*a);c.fillRect(x+3*a,y-2*a,9*a,2*a);c.fillRect(x+6*a,y-3.5*a,4*a,1.5*a)
 }
 for(let j=0;j<2;j++){
 let a=u*3,D=off*(.1+j*.15);
 c.fillStyle=hill+(j?'a9':'68');
 for(let i=Math.floor(D/a);i<(w+D)/a;i++){let y=h*(.51+.1*j+.085*Math.sin(i*.27+j*5)+.04*Math.sin(i*.63));c.fillRect(i*a-D,Math.round(y/u)*u,a+1,h)}
 }
 if(level===2||level===5){
 for(let i=0;i<55;i++){
 c.fillStyle='#fffcdfbc';c.fillRect(rand(i+81)*w,level===2?(rand(i)*h+t*24)%h:rand(i)*h*.5,2,2)
 }}
 let step=22*u,D=off*.52;
 for(let i=Math.floor(D/step)-1;i<(D+w)/step+1;i++){
 let x=i*step-D,y=base-4*u,a=u*(.5+rand(i+2)*.65);
 if(level>0&&!training){landmark(i,x,y,a*.86);continue}
 if((i%5+5)%5===3){
 cube(x,y,8*u,16*u,7*u,'#f4cf99');cube(x-u,y-14*u,10*u,4*u,8*u,'#ac4850');cube(x+u,y-18*u,6*u,2*u,6*u,'#d96547');
 cube(x+3*u,y,2*u,6*u,2*u,'#603948');c.save();c.translate(x+4*u,y-14*u);c.rotate(t*.6);
 for(let j=0;j<4;j++){c.rotate(Math.PI/2);cube(0,0,10*u,.65*u,.3*u,'#583a3f');cube(3*u,0,7*u,2*u,.7*u,'#fff0c5')}
 c.restore();cube(x+3*u,y-13*u,2*u,2*u,1*u,'#7c4842')
 }else{
 cube(x,y,2*a,10*a,2*a,'#694256');
 for(let k=0;k<3;k++)cube(x-(5-k)*a,y-(7+k*4)*a,(12-k*3)*a,6*a,6*a,k===2?grass:hill)
 }}
 if(mode==='story'){film();return}
 if(!training){trail(grass);return}
 c.fillStyle='#2e667e';c.fillRect(0,base,w,h);
 let cell=w/24;
 for(let i=Math.floor(off/cell);i<=(off+w)/cell;i++){
 let x=i*cell-off,fall=Math.max(0,1-x/cell)*u*8;
 cube(x,base+fall+h*.25,cell,h*.25,5*u,i%3?'#865247':'#764540');
 cube(x,base+fall+2*u,cell,2*u,6*u,grass);
 for(let j=0;j<3;j++)cube(x+cell*rand(i+j)*.7,base+fall+u*(4+rand(i+6*j)*4),cell*.23,u,.3*u,'#b37350')
 }
 const x=(training?.265:((shown-scroll)/12))*w,J=Math.max(0,1-Math.abs(t-hop-.16)/.16)*6*u;
 if(training){actor(hero===8?0:8,w*.53,base,u*.86,false);actor((hero+1)%3,w*.79,base,u*.82,false)}
 actor(hero,x,base-J,u,mode==='run'&&t-lastKey<.4);

}
const fingers=['qaz','wsx','edc','rfvtgb','yhnujm','ik,','ol.','p;/',' '],names=['little','ring','middle','index','index','middle','ring','little','thumb'];
const finger=k=>!k?-1:/^[0-9]$/.test(k)?[7,0,1,2,3,3,4,4,5,6][Number(k)]:fingers.findIndex(v=>v.includes(k));
function board(){
 g.clearRect(0,0,kw,kh);
 const digits=training&&step===6&&/[0-9]/.test(text()),kbW=984,keyW=88,keyPitch=95,pad=8,stagger=12,spaceW=440,scale=Math.min(kw/kbW,kh/(digits?224:180)),ox=(kw-kbW*scale)/2;
 g.save();g.translate(ox,0);g.scale(scale,scale);
 function rect(x,y,w,h,r,k){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=k;g.fill()}
 const keys={},active=key(),idx=finger(active),home='asdfjkl;';
 boxes=[];
 for(let [j,row] of [...(digits?['1234567890']:[]),'qwertyuiop','asdfghjkl;','zxcvbnm,./',' '].entries()){
 [...row].forEach((k,i)=>{
 let x=k===' '?(kbW-spaceW)/2:pad+Math.max(0,j-Number(digits))*stagger+i*keyPitch,y=j*44+3,b=k===' '?spaceW:keyW,on=k===active;
 boxes.push({k,x:ox+x*scale,y:y*scale,w:b*scale,h:44*scale});keys[k]=[x+b/2,y+18];
 rect(x,y+4,b,36,6,'#091724');rect(x,y+(on?2:0),b,36,6,on?(t<bad?'#ff877d':'#ffcf62'):home.includes(k)?'#527085':'#334d63');
 if('fj'.includes(k))rect(x+b/2-8,y+29,16,3,1,on?'#94511e':'#c0dbe0')
 })}
 if(!job)guide();
 g.textAlign='center';g.textBaseline='middle';g.font='bold 21px monospace';
 for(let [k,[x,y]] of Object.entries(keys)){

 g.fillStyle=k===active?'#162b40':'#ffffff';
 if(k===' '){rect(x-47,y-12,94,24,7,k===active?'#ffdd73':'#273e59');g.font='bold 16px monospace'}
 g.fillText(k===' '?'SPACE':k.toUpperCase(),x,y+1)
 }
 g.restore()
}
