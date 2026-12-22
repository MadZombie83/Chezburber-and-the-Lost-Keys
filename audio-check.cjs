const fs=require('fs'),assert=require('assert'),vm=require('vm');
const handlers={},els={},starts=[],stops=[],noop=()=>{};
function $(id){return els[id]??={setAttribute:noop}}
const document={addEventListener:(k,f)=>handlers[k]=f};
class AudioContext{
 currentTime=0;
 createGain(){return {connect:noop,gain:{setTargetAtTime:noop}}}
 createBuffer(n,len,hz){return {duration:len/hz,getChannelData:()=>new Float32Array(len)}}
 createBufferSource(){return {connect:noop,stop(){stops.push(1)},start(_,at){starts.push([this.loop,at])}}}
}
vm.runInNewContext(fs.readFileSync('midi.js','utf8')+fs.readFileSync('audio.js','utf8')+`
let mode='teach',level=0,ac,training=true,aud=true,opts,titleOpen=false;
function dialog(a,b,c){opts=c}
handlers.keydown();assert.deepEqual(starts,[[true,0]]);
ac.currentTime=3.5;$('panel').open=true;music.refresh();assert.equal(stops.length,1);
$('panel').open=false;music.refresh();assert.equal(starts[1][1],3.5);
training=false;mode='run';music.refresh();assert.deepEqual(starts[2],[true,0]);
$('music').onclick();opts[0][1]();music.refresh();assert.equal(starts.length,3);
opts[2][1]();assert.equal(starts.length,4);
mode='end';music.end(true);assert.equal(starts.at(-1)[0],false);
music.end(false);assert.equal(starts.length,6);
document.hidden=true;music.refresh();assert.equal(stops.length,6);
document.hidden=false;$('panel').open=false;mode='teach';training=false;titleOpen=true;music.refresh();assert.deepEqual(starts.at(-1),[true,0]);
titleOpen=false;music.refresh();assert.deepEqual(starts.at(-1),[true,0]);
`,{players:{key:k=>k},AudioContext,document,$,handlers,starts,stops,assert});
console.log('Audio state checks passed')
