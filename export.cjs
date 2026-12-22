const fs=require('fs'),assert=require('assert'),j=require('./midi.js');
fs.mkdirSync('Soundtrack',{recursive:true});
for(let [i,[name,bpm,,,changes,bars]] of j.songs.entries()){
 const a=j.midi(i),song=j.decode(a),pcm=j.render(i);
 assert(bars.split(' ').every(bar=>bar.length===8));
 assert.equal(bars.split(' ').length,changes.replaceAll(' ','').length);
 assert.equal(a.length,22+a[20]*256+a[21]);
 assert(Math.abs(song.seconds-240/bpm*bars.split(' ').length)<.001);
 assert(song.notes.every(n=>n.end>n.start&&n.end<=song.seconds&&n.k>=0&&n.k<128));
 let peak=pcm.reduce((a,b)=>Math.max(a,Math.abs(b)),0);
 assert(peak>.03&&peak<1);
 console.log(name,song.seconds.toFixed(1),song.notes.length,peak.toFixed(3));
 fs.writeFileSync('Soundtrack/'+String(i+1).padStart(2,'0')+'-'+name.replaceAll(' ','-')+'.mid',a)
}
