// The full contour stays intact. Only fingertip markers change with the lesson.
// reach(k) describes the suggested hand and finger for a key. The game cannot
// observe which finger a child actually uses.
function reach(k){
 const i=finger(k);if(i<0)return '';
 if(i===8)return 'either thumb';
 const hand=i<4?'Left':'Right',base='asdfjkl;'[i];
 if('fj'.includes(k))return hand+' '+names[i]+' finger (bump key)';
 if('asdfjkl;'.includes(k))return hand+' '+names[i]+' finger';
 if('qwertyuiop'.includes(k))return hand+' '+names[i]+' finger, reach up from '+base.toUpperCase();
 if('zxcvbnm,./'.includes(k))return hand+' '+names[i]+' finger, curve down from '+base.toUpperCase();
 return hand+' '+names[i]+' finger, reach from '+base.toUpperCase();
}
var lastGuide='';
function guide(){
 const active=key(),which=finger(active),mirrored=typeof guideLeft!=='undefined'&&guideLeft,state=active+hands+(mirrored?'-left':'');
 if(lastGuide===state)return;
 lastGuide=state;
 $('guide').hidden=!hands;
 if(!hands)return;
 const outline='M 48 199 C 46 176 25 172 21 131 L 12 80 C 9 61 31 58 35 77 L 42 101 Q 44 107 46 100 L 41 47 C 39 26 65 25 67 45 L 72 91 Q 74 97 76 90 L 76 30 C 76 8 104 8 104 30 L 105 90 Q 107 97 109 90 L 115 45 C 118 24 145 28 142 49 L 136 106 C 134 130 139 136 150 125 L 165 109 C 180 93 200 110 188 128 L 164 163 C 153 179 138 185 136 199 Z';
 const points=[[24,80],[54,47],[90,31],[128,47],[176,121]];
 function palm(right){
  // Left-handed mirror swaps the two hands left-to-right while labels stay readable.
  const flip=mirrored?!right:right;
  const reflect=flip?'translate(458 0) scale(-1 1)':'translate(2 0)';
  let labels='',target='';
  points.forEach(([x,y],i)=>{
   const j=i===4?8:right?7-i:i,on=j===which,sx=flip?458-x:x+2;
   const text=j===8?'':(on?active:'asdfjkl;'[j]).toUpperCase();
   if(on){
    target='<circle cx="'+x+'" cy="'+y+'" r="52" fill="url(#warm)"/><circle cx="'+x+'" cy="'+y+'" r="11" fill="#ffdd62" stroke="#fff6bb" stroke-width="2"/>';
    labels+='<path class="cue" d="M '+(sx-7)+' '+(y-26)+' h14 l-7 7 Z" fill="#ffe176"/>';
   }
   if(text)labels+='<text x="'+sx+'" y="'+(y+5)+'" font-size="16" font-family="sans-serif" font-weight="bold" text-anchor="middle" fill="#44273a">'+text+'</text>';
  });
  return '<g transform="'+reflect+'"><path d="'+outline+'" fill="url(#peach)" stroke="#653943" stroke-width="3" stroke-linejoin="round"/><g clip-path="url(#inside)">'+target+'</g><rect x="38" y="188" width="106" height="31" rx="10" fill="#0b1a2a"/><rect x="42" y="192" width="98" height="8" rx="4" fill="'+(right?'#bfa7ff':'#6ae2c9')+'"/></g>'+labels;
 }
 $('guide').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 211" width="100%" height="100%" aria-hidden="true"'+(mirrored?' data-mirrored="left"':'')+'><defs><clipPath id="inside"><path d="'+outline+'"/></clipPath><linearGradient id="peach" x1="0" y1="0" x2=".24" y2="1"><stop stop-color="#ffdab4"/><stop offset=".54" stop-color="#f8b88d"/><stop offset="1" stop-color="#dc8667"/></linearGradient><radialGradient id="warm"><stop stop-color="#ffde5e"/><stop offset="1" stop-color="#ffde5e" stop-opacity="0"/></radialGradient></defs>'+palm(false)+palm(true)+'</svg>';
}
