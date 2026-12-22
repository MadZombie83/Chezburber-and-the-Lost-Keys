// Original four-part GM scores. Each digit is a scale degree, . a rest and - a tie.
// The game reads the very same type-0 MIDI bytes exported by export.cjs.
const Jukebox=(()=>{
const songs=[
 ['Chalk and Honey',94,60,11, '1354 6415','3-5-6-5- 2-3-5--- 6-5-3-2- 1-----.. 6-8-7-6- 5-3-2--- 3-5-6-8- 7-5---..'],
 ['Copper Clock',126,62,81,'1415 6415','3.5.6-3. 4-6.8-6. 5.3.2.1. 2-5---.. 6.8.9-8. 6-4.3-2. 3.5.8.3. 2-7.5---'],
 ['Dust on My Boots',112,55,25,'1645 1425','5-3.1-3. 6--.3-1. 4.6.5.4. 2-----.. 3.5.8--7 6-4.1-4. 2.4.6-4. 5-2-7---'],
 ['Glowglass',104,63,10,'6341 4265','8---7-5- 3.5.7--- 6---4-6- 5-----.. 4.6.8-9- 6-4-2--- 3-6-8-6- 7---5-..'],
 ['Root and Rafter',116,58,71,'4156 2415','4.6-5.4. 3-1.3--- 2.5-7.5. 6-3-1-.. 2.4-6.2. 4-6.8--- 5.3-2.1. 2---5-..'],
 ['Skip the Tide',128,60,114,'1465 2145','5-.3.5-8 6-.4.6-4 3-.6.8-9 7-5-2-.. 4-.2.4-6 5-.3.5-3 4.6.8-6. 5---7-..'],
 ['Six Keys Rising',138,57,61,'1645 3415','1-3.5-8. 9-8.6--- 4-6.8-6. 7---5-.. 3-5.7-5. 6-8.9-8. 8.5.3.1. 2-5-7---'],
 ['Key Recovered',152,60,56,'41','4.6.8-9. 8-----..'],
 ['Try Again',98,60,11,'1','5.3.2-1.'],
 ['Home of the Lost Keys',88,60,10,'1635 4251','8-6-5-3- 4-6.5--- 8-9-8-6- 5-----.. 3-5-6-8- 9-8.6--- 5-6-8-6- 5---3-..']
];
function vl(n){let out=[n&127];while(n>>=7)out.unshift(128+(n&127));return out}
function midi(id){
 const [name,bpm,root,voice,changes,phrase]=songs[id];
 const bars=phrase.split(' '),chords=changes.replaceAll(' ','');
 const events=[],note=(at,ch,k,len,v)=>{
 events.push([at,0x90+ch,k,v],[at+len,0x80+ch,k,0])
 };
 const pitch=d=>root+[0,2,4,5,7,9,11][(d-1)%7]+12*Math.floor((d-1)/7);
 const tempo=Math.round(6e7/bpm);
 events.push([0,255,81,3,tempo>>16,tempo>>8&255,tempo&255],[0,255,3,name.length,...Array.from(name,ch=>ch.charCodeAt())]);
 [voice,33,4].forEach((p,i)=>events.push([0,192+i,p]));
 bars.forEach((bar,j)=>{
 const at=j*384,d=+chords[j],gentle=id===0||id===3||id===8;
 for(let i=0;i<8;i++){
 if(+bar[i]){
 let m=1;while(bar[i+m]==='-')m++;
 note(at+48*i,0,pitch(+bar[i]),48*m-7,i%2?78:92)
 }
 }
 for(const i of [0,4])note(at+i*48,1,pitch(i===4&&id!==8?d+4:d)-24, gentle?166:108,88);
 for(const i of (gentle?[0,4]:[2,6]))for(let k of [d,d+2,d+4]){
 let p=pitch(k)-12;note(at+i*48,2,p>root+3?p-12:p,gentle?143:55,53)
 }
 if(!gentle)for(let i=0;i<8;i++){
 note(at+i*48,9,42,18,i%2?30:46);
 if(i%2===0)note(at+i*48,9,i%4===0?36:38,36,76)
 }
 });
 events.push([bars.length*384,255,47,0]);
 let tr=[],prev=0;
 for(const [at,...data] of events.sort((a,b)=>a[0]-b[0])){tr.push(...vl(at-prev),...data);prev=at}
 return Uint8Array.from([77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,0,0,tr.length>>8,tr.length&255,...tr])
}
// Decoder for the constant-tempo, explicit-status files above.
function decode(a){
 let i=22,tick=0,sec,live={},inst={},notes=[];
 function variable(){let n=0,b;do{b=a[i++];n=128*n+(b&127)}while(b&128);return n}
 while(i<a.length){
 tick+=variable();const s=a[i++],ch=s&15,k=a[i++];
 if(s===255){let len=variable();if(k===81)sec=(a[i]*65536+a[i+1]*256+a[i+2])/96e6;i+=len;continue}
 if(s>>4===12){inst[ch]=k;continue}
 let v=a[i++],id=ch*128+k;
 if(s>>4===9)live[id]={start:tick*sec,k,ch,v,voice:inst[ch]};
 else{let e=live[id];e.end=tick*sec;notes.push(e);delete live[id]}
 }
 return {seconds:tick*sec,notes}
}
// Small FM sound bank with plucked bass, bells, reeds, brass and percussion.
const rate=22050;
function render(id){
 const {seconds,notes}=decode(midi(id)),pcm=new Float32Array(Math.round(seconds*rate));
 let seed=55;
 for(const {start,end,k,ch,v,voice} of notes){
 const len=end-start,step=2*Math.PI*440*2**((k-69)/12)/rate;
 const pos=Math.round(start*rate),bell=[10,11,114].includes(voice);
 for(let j=0;j<len*rate&&pos+j<pcm.length;j++){
 const x=j/rate,q=j*step;
 let wave,env=Math.min(1,x*180,(len-x)*35);
 if(ch===9){
 seed=(1664525*seed+1013904223)>>>0;
 wave=k===36?Math.sin(320*x+8*(1-Math.exp(-45*x))):(seed/2147483648-1)*(k===42?.4:.68);
 env=Math.exp(-x*(k===42?56:20))*Math.min(1,(len-x)*80)
 }else if(ch===1){wave=.84*Math.sin(q)+.19*Math.sin(2*q);env*=Math.exp(-x*3)}
 else if(ch===2){wave=Math.sin(q+.8*Math.exp(-10*x)*Math.sin(2*q));env*=.48*Math.exp(-x*4)}
 else if(bell){wave=Math.sin(q+1.4*Math.exp(-9*x)*Math.sin(3.01*q));env*=Math.exp(-x*4)}
 else if(voice===25){wave=Math.sin(q+1.7*Math.exp(-13*x)*Math.sin(q));env*=Math.exp(-x*4)}
 else{wave=.67*Math.sin(q)+.18*Math.sin(q*(voice===71?3:2))+.12*Math.sin(3*q);env*=.7+.3*Math.exp(-8*x)}
 pcm[pos+j]+=.19*wave*env*v/100
 }
 }
 return pcm
}
return {songs,midi,decode,render,rate}
})();
if(typeof module!=='undefined')module.exports=Jukebox;
