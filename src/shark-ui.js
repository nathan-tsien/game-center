/* ======================= 鲨鱼牙齿 UI · original candy-toy shark ======================= */
var SHK=(function(){
'use strict';
var E=window.SHKE,Store=GC.Store,Sound=GC.Sound,UI=GC.UI,Select=GC.Select;
var TKN=E.TKN,TKC=E.TKC;
/* tooth centers inside .sk-mouth (%). 7 upper + 6 lower. Trick tooth is never marked.
   Box is the gum line of the snout (see .sk-mouth). Roots tuck into the lips. */
var TEETH=[
 {x:13,y:20,r:-7,row:'u'},{x:26,y:14,r:-4,row:'u'},{x:39,y:10,r:-2,row:'u'},
 {x:50,y:8,r:0,row:'u'},
 {x:61,y:10,r:2,row:'u'},{x:74,y:14,r:4,row:'u'},{x:87,y:20,r:7,row:'u'},
 {x:16,y:82,r:6,row:'l'},{x:31,y:88,r:3,row:'l'},{x:45,y:92,r:1,row:'l'},
 {x:58,y:92,r:-1,row:'l'},{x:72,y:88,r:-3,row:'l'},{x:85,y:82,r:-6,row:'l'}
];
var root,S,busy=false,selv=null,timers=[],ro=null,homeFn=null,fxLayer=null;
function $q(s){return root.querySelector(s)}
function later(f,ms){var t=setTimeout(f,ms);timers.push(t);return t}
function esc(s){return UI.esc(s)}
function eco(){try{return GC.Gfx&&GC.Gfx.mode()==='eco'}catch(e){return false}}
function avSrc(tok,mood){
 var M=window.CT_AV_MOOD,A=window.CT_AV,k=mood==='proud'?'happy':mood;
 if(k&&M&&M[k]&&M[k][tok])return M[k][tok];
 if(A&&A[tok])return A[tok];return null;
}
function tkAv(tok,sz,cls,mood){
 var src=avSrc(tok,mood);
 var inn=src?'<img class="tkimg" src="'+src+'" alt="" draggable="false" decoding="async">':'<svg viewBox="-24 -24 48 48"><use href="#tk'+tok+'"/></svg>';
 return '<span class="tkm '+(cls||'')+'"'+(mood?' data-mood="'+mood+'"':'')+' style="width:'+sz+'px;height:'+sz+'px">'+inn+'</span>';
}
function save(){if(S)S.sv=Date.now();Store.set('shark',S)}
function load(){
 var s=Store.get('shark',null);
 if(s&&s.players&&s.players.length)S=s;else S=E.newState();
}

function coralSVG(){
 return '<svg viewBox="0 0 160 220" aria-hidden="true">'+
  '<path d="M28 220 C24 150 8 120 22 70 C30 40 18 24 32 18 C48 12 52 40 48 70 C70 50 78 20 96 28 C112 36 100 70 88 96 C118 80 142 90 138 120 C134 150 110 140 96 150 C120 160 128 190 118 220Z" fill="#ff8ab8"/>'+
  '<path d="M40 220 C38 170 28 140 40 100 C48 78 40 62 52 58 C66 52 68 78 62 102 C78 88 92 70 104 82 C114 92 100 114 90 128 C112 132 118 160 108 220Z" fill="#ff6fa0"/>'+
  '<path d="M70 220 C74 160 90 130 86 90 C84 68 98 58 108 66 C120 76 110 104 102 128 C122 120 140 128 136 156 C132 184 116 176 108 220Z" fill="#c48cff"/>'+
  '<ellipse cx="52" cy="48" rx="7" ry="9" fill="#ffd0e8"/><ellipse cx="96" cy="44" rx="6" ry="8" fill="#e8c8ff"/>'+
  '</svg>';
}
function weedSVG(){
 return '<svg viewBox="0 0 40 120" aria-hidden="true"><path d="M20 120 C8 90 28 70 14 40 C6 22 22 12 20 0" fill="none" stroke="#3ecf7a" stroke-width="7" stroke-linecap="round"/>'+
  '<path d="M20 120 C30 88 10 64 26 36 C34 20 18 10 22 0" fill="none" stroke="#2bb673" stroke-width="5" stroke-linecap="round"/></svg>';
}
function candySVG(){
 return '<svg class="sk-candy" viewBox="0 0 32 32" aria-hidden="true">'+
  '<path d="M6 16c0-6 4-10 10-10s10 4 10 10-4 10-10 10S6 22 6 16z" fill="#ff7ab8"/>'+
  '<path d="M10 10c6-2 12 2 12 8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>'+
  '<rect x="2" y="13" width="7" height="6" rx="2" fill="#ffe08a"/><rect x="23" y="13" width="7" height="6" rx="2" fill="#7ec8ff"/>'+
  '</svg>';
}
function starSVG(){
 return '<svg class="sk-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4l2.5 6.4 6.8.6-5.2 4.4 1.6 6.6L12 16.8 6.3 20.4l1.6-6.6L2.7 9.4l6.8-.6z" fill="currentColor" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
}

function toothSVG(){
 return '<svg class="sk-tsvg" viewBox="0 0 64 88" aria-hidden="true">'+
  '<path d="M8 20C6 2 58 0 56 18c4 18 2 34-4 50-8 18-28 20-36 2C10 52 6 34 8 20z" fill="url(#skvTooth)"/>'+
  '<path d="M16 16c8-10 26-10 34 2" fill="none" stroke="#fff" stroke-width="4.2" stroke-linecap="round"/>'+
  '<ellipse cx="22" cy="28" rx="8" ry="12" fill="#fff" opacity=".72"/>'+
  '<ellipse class="sk-hot" cx="32" cy="42" rx="18" ry="24" fill="#ffe56a"/>'+
  '<path d="M18 58c8 12 20 12 30 0" fill="none" stroke="#e7d2ae" stroke-width="2.4" opacity=".75" stroke-linecap="round"/>'+
  '</svg>';
}
function spotsSVG(){
 /* cookie spots on forehead, cheeks and back — kept off the eyes and the open snout */
 var pts=[
  [360,148,10],[324,162,6],[412,158,7],[468,176,6],[250,186,5],
  [186,270,8],[548,258,7],[164,348,7],[578,338,7],[148,410,5],
  [598,400,6],[206,214,5],[520,198,5],[196,470,5],[534,472,5],
  [340,126,5],[430,130,5],[600,286,5]
 ];
 return pts.map(function(p){
  return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" fill="#f7fdff" opacity=".94"/>';
 }).join('');
}
function eyeSVG(cx,cy,shift,lid){
 var ix=cx+shift,iy=cy+3;
 return '<g class="sk-eye">'+
  '<ellipse cx="'+(cx+3)+'" cy="'+(cy+8)+'" rx="50" ry="54" fill="#0b3e62" opacity=".16"/>'+
  '<ellipse cx="'+cx+'" cy="'+cy+'" rx="44" ry="48" fill="url(#skvEye)" stroke="#1a3048" stroke-width="4.5"/>'+
  '<ellipse cx="'+ix+'" cy="'+iy+'" rx="24" ry="26" fill="url(#skvIris)"/>'+
  '<circle cx="'+ix+'" cy="'+(iy+2)+'" r="11" fill="#140e0a"/>'+
  '<ellipse cx="'+(ix-10)+'" cy="'+(iy-12)+'" rx="7.5" ry="9" fill="#fff"/>'+
  '<circle cx="'+(ix+8)+'" cy="'+(iy+11)+'" r="3" fill="#fff" opacity=".9"/>'+
  '<path d="M'+(cx-28)+' '+(cy-14)+' Q'+cx+' '+(cy-30)+' '+(cx+30)+' '+(cy-12)+'" fill="none" stroke="#fff" stroke-width="3.5" opacity=".7" stroke-linecap="round"/>'+
  (lid?'<ellipse class="sk-lid" cx="'+cx+'" cy="'+cy+'" rx="46" ry="50" fill="#4eb6e4"/>':'')+
  '</g>';
}
function sharkSVG(){
  /* Snout is one piece: blue lips share the body fill (userSpaceOnUse), pink is only the recess.
    Teeth overlay (.sk-mouth) is 33.3% / 53.1% / 33.3% / 24.4% of viewBox 720×640. */
 return '<svg class="sk-body" viewBox="0 0 720 640" aria-hidden="true">'+
  '<defs>'+
  '<radialGradient id="skvBody" gradientUnits="userSpaceOnUse" cx="280" cy="200" r="340"><stop offset="0%" stop-color="#f4fdff"/><stop offset="14%" stop-color="#b9f0ff"/><stop offset="38%" stop-color="#5ec8f2"/><stop offset="68%" stop-color="#2f96d4"/><stop offset="100%" stop-color="#14598f"/></radialGradient>'+
  '<radialGradient id="skvFin" cx="32%" cy="28%" r="78%"><stop offset="0%" stop-color="#d8f6ff"/><stop offset="42%" stop-color="#4eb4e6"/><stop offset="100%" stop-color="#17608f"/></radialGradient>'+
  '<linearGradient id="skvBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#ffe4c2"/></linearGradient>'+
  '<radialGradient id="skvEye" cx="36%" cy="30%" r="72%"><stop offset="0%" stop-color="#fff"/><stop offset="62%" stop-color="#f3f9ff"/><stop offset="100%" stop-color="#c5dced"/></radialGradient>'+
  '<radialGradient id="skvIris" cx="38%" cy="32%" r="72%"><stop offset="0%" stop-color="#fff1c2"/><stop offset="38%" stop-color="#e39a3c"/><stop offset="100%" stop-color="#5c3010"/></radialGradient>'+
  '<radialGradient id="skvCav" cx="50%" cy="42%" r="70%"><stop offset="0%" stop-color="#ffe4ec"/><stop offset="42%" stop-color="#ff9ab4"/><stop offset="100%" stop-color="#d24a72"/></radialGradient>'+
  '<radialGradient id="skvThroat" cx="50%" cy="40%" r="68%"><stop offset="0%" stop-color="#ffe6cc"/><stop offset="55%" stop-color="#ee88a4"/><stop offset="100%" stop-color="#9a284c"/></radialGradient>'+
  '<linearGradient id="skvTooth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff"/><stop offset="40%" stop-color="#fffaf2"/><stop offset="100%" stop-color="#e4cba6"/></linearGradient>'+
  '<linearGradient id="skvGum" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffd0dc"/><stop offset="100%" stop-color="#f27898"/></linearGradient>'+
  '<linearGradient id="skvLip" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8fdfff"/><stop offset="45%" stop-color="#3eaae4"/><stop offset="100%" stop-color="#1f78b8"/></linearGradient>'+
  '</defs>'+
  '<ellipse cx="360" cy="598" rx="200" ry="20" fill="#0c4e78" opacity=".16"/>'+
  '<path d="M200 292C110 246 36 210 46 156c30 50 82 96 150 126-64 6-112 46-100 102 46-26 88-46 132-34-6-18-18-36-28-54z" fill="url(#skvFin)" stroke="#17608f" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M360 150C470 140 560 196 588 280c28 86 10 180-48 240-52 54-168 70-250 28-78-40-112-140-92-230C216 196 268 146 360 150z" fill="url(#skvBody)" stroke="#156a9a" stroke-width="6"/>'+
  '<ellipse cx="300" cy="210" rx="90" ry="46" fill="#fff" opacity=".14"/>'+
  '<ellipse cx="248" cy="178" rx="46" ry="22" fill="#fff" opacity=".38"/>'+
  '<ellipse cx="230" cy="166" rx="20" ry="10" fill="#fff" opacity=".88"/>'+
  '<path d="M230 500c36 62 224 68 270 6-46 48-220 50-270-6z" fill="url(#skvBelly)"/>'+
  spotsSVG()+
  '<path d="M214 400C120 428 72 508 112 548c58-6 112-64 146-118-20-10-40-20-44-30z" fill="url(#skvFin)" stroke="#17608f" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M186 470c-30 18-34 50-6 68" fill="none" stroke="#fff" stroke-width="6" opacity=".4" stroke-linecap="round"/>'+
  '<path d="M508 396C600 422 648 500 610 542c-58-6-112-64-142-116 22-10 42-20 40-30z" fill="url(#skvFin)" stroke="#17608f" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M560 468c32 16 36 48 8 66" fill="none" stroke="#fff" stroke-width="6" opacity=".4" stroke-linecap="round"/>'+
  '<path d="M492 148C510 62 568 28 612 72c4 52-28 108-78 138-12-22-28-42-42-58z" fill="url(#skvFin)" stroke="#17608f" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M530 70c16-14 42-6 50 14" fill="none" stroke="#fff" stroke-width="6" opacity=".5" stroke-linecap="round"/>'+
  '<path d="M176 330c-6 22 2 40 16 48M198 322c-8 24 0 44 14 52M546 326c6 22-2 40-16 48M524 318c8 24 0 44-14 52" fill="none" stroke="#145a86" stroke-width="3" opacity=".22" stroke-linecap="round"/>'+
  /* one snout opening: pink recess, then a body-colored lip ring with a hole */
  '<ellipse cx="360" cy="418" rx="142" ry="80" fill="url(#skvCav)"/>'+
  '<ellipse cx="360" cy="428" rx="72" ry="38" fill="url(#skvThroat)"/>'+
  '<path d="M304 448c18 26 94 26 114 0-26 14-88 14-114 0z" fill="#ffb090"/>'+
  '<g class="sk-lip sk-lip-u"><path fill="url(#skvBody)" d="M192 418 A168 98 0 0 0 528 418 L470 418 A110 54 0 0 1 250 418 Z"/></g>'+
  '<g class="sk-lip sk-lip-l"><path fill="url(#skvBody)" d="M192 418 A168 98 0 0 1 528 418 L470 418 A110 54 0 0 0 250 418 Z"/></g>'+
  '<path d="M258 372c32-16 172-16 204 2-22 12-182 12-204-2z" fill="url(#skvGum)"/>'+
  '<path d="M256 466c34 14 174 14 208-2-24 12-184 14-208 2z" fill="url(#skvGum)"/>'+
  '<ellipse cx="322" cy="300" rx="7" ry="4.5" fill="#145a86" opacity=".45"/>'+
  '<ellipse cx="398" cy="300" rx="7" ry="4.5" fill="#145a86" opacity=".45"/>'+
  '<g class="sk-happy">'+
   eyeSVG(292,228,-1,true)+eyeSVG(428,228,1,true)+
   '<path d="M252 196 Q292 162 336 178" fill="none" stroke="#16324a" stroke-width="7" stroke-linecap="round"/>'+
   '<path d="M468 196 Q428 162 384 178" fill="none" stroke="#16324a" stroke-width="7" stroke-linecap="round"/>'+
   '<ellipse cx="214" cy="268" rx="16" ry="10" fill="#ff9ec4" opacity=".45"/>'+
   '<ellipse cx="506" cy="268" rx="16" ry="10" fill="#ff9ec4" opacity=".45"/>'+
  '</g>'+
  '<g class="sk-mad" opacity="0" visibility="hidden">'+
   eyeSVG(292,232,5,false)+eyeSVG(428,232,-5,false)+
   '<path d="M248 168 Q300 188 340 208" fill="none" stroke="#16324a" stroke-width="11" stroke-linecap="round"/>'+
   '<path d="M472 168 Q420 188 380 208" fill="none" stroke="#16324a" stroke-width="11" stroke-linecap="round"/>'+
   '<ellipse cx="208" cy="274" rx="18" ry="11" fill="#ff6b8a" opacity=".65"/>'+
   '<ellipse cx="512" cy="274" rx="18" ry="11" fill="#ff6b8a" opacity=".65"/>'+
  '</g>'+
  '</svg>';
}

function bgHTML(){
 var h='<div class="sk-bg" aria-hidden="true">'+
  '<div class="sk-sand"></div>'+
  '<div class="sk-coral l">'+coralSVG()+'</div>'+
  '<div class="sk-coral r">'+coralSVG()+'</div>'+
  '<div class="sk-weed a">'+weedSVG()+'</div>'+
  '<div class="sk-weed b">'+weedSVG()+'</div>';
 h=h.replace('<div class="sk-bg" aria-hidden="true">','<div class="sk-bg" aria-hidden="true"><div class="sk-rays"></div>');
 var i,bubs=[[8,78,28,0],[16,62,16,1.2],[24,84,12,2.4],[70,80,20,.8],[82,58,32,1.6],[90,74,14,3],[46,88,10,2],[62,42,12,4],[34,48,9,1.1],[94,36,18,2.6]];
 for(i=0;i<bubs.length;i++)h+='<i class="sk-bub" style="left:'+bubs[i][0]+'%;bottom:'+bubs[i][1]+'%;width:'+bubs[i][2]+'px;height:'+bubs[i][2]+'px;animation-duration:'+(6+bubs[i][3])+'s;animation-delay:-'+(bubs[i][3]*2)+'s"></i>';
 var sp=[[18,18],[72,12],[86,28],[40,8],[62,22]];
 for(i=0;i<sp.length;i++)h+='<i class="sk-spark" style="left:'+sp[i][0]+'%;top:'+sp[i][1]+'%;animation-delay:'+(i*.4)+'s"><svg viewBox="-12 -12 24 24"><path d="M0-11 3-3 11-3 5 2 7 11 0 6-7 11-5 2-11-3-3-3Z" fill="#fff" stroke="#c6f3ff" stroke-width="1"/></svg></i>';
 return h+'</div>';
}

function teethHTML(){
 var h='',i,t;
 for(i=0;i<TEETH.length;i++){
  t=TEETH[i];
  h+='<button type="button" class="sk-tooth '+t.row+'" data-i="'+i+'" style="left:'+t.x+'%;top:'+t.y+'%;--r:'+t.r+'deg" aria-label="牙齿 '+(i+1)+'">'+toothSVG()+'</button>';
 }
 return h;
}

function ensureFx(){
 if(!fxLayer){fxLayer=$q('.sk-fx')}
 return fxLayer;
}
function sparkAt(xPct,yPct,cls,n){
 if(eco())return;
 var layer=ensureFx();if(!layer)return;
 n=n||10;
 for(var i=0;i<n;i++){
  var s=document.createElement('i');
  s.className='sksp '+(cls||'');
  var ang=Math.random()*Math.PI*2,dist=18+Math.random()*70;
  s.style.left=xPct+'%';s.style.top=yPct+'%';
  s.style.setProperty('--dx',(Math.cos(ang)*dist)+'px');
  s.style.setProperty('--dy',(Math.sin(ang)*dist)+'px');
  layer.appendChild(s);
  (function(el){later(function(){try{el.remove()}catch(e){}},900)})(s);
 }
}

function splashSVG(){
 var h='',i,a,len,x2,y2;
 for(i=0;i<16;i++){
  a=-2.6+(i/15)*5.2;
  len=78+(i%4)*22;
  x2=(200+Math.cos(a)*len).toFixed(1);
  y2=(168+Math.sin(a)*len*0.62).toFixed(1);
  h+='<line x1="200" y1="168" x2="'+x2+'" y2="'+y2+'" stroke="#fff" stroke-width="'+(i%3?5:8)+'" stroke-linecap="round" opacity=".9"/>';
 }
 [[36,78],[350,70],[18,150],[368,158],[70,36],[318,28],[200,16],[96,196],[300,200],[150,40],[250,34]].forEach(function(d){
  h+='<ellipse cx="'+d[0]+'" cy="'+d[1]+'" rx="10" ry="14" fill="#e7f8ff" stroke="#fff" stroke-width="2"/>';
 });
 [[88,22],[312,18],[24,110],[364,108],[200,6],[140,188],[260,192]].forEach(function(s){
  h+='<path transform="translate('+s[0]+' '+s[1]+')" d="M0-12 2.6-2.6 12 0 2.6 2.6 0 12-2.6 2.6-12 0-2.6-2.6Z" fill="#fff"/>';
 });
 return '<div class="sk-splash" aria-hidden="true"><i class="sk-mglow"></i><svg viewBox="0 0 400 280">'+h+'</svg></div>';
}
function renderAvatars(){
 var el=$q('#skAvs');if(!el||!S||!S.players)return;
 var h='',cur=S.phase==='play'?S.turn:-1,bitten=S.phase!=='play'&&S.loser!=null;
 S.players.forEach(function(p){
  var on=p.id===cur,bit=bitten&&S.loser===p.id,mood=bit?'worried':null,big=on||bit;
  var tag=bit?'被咬到啦':'轮到 '+esc(p.name);
  h+='<div class="sk-av'+(on?' cur':'')+(bit?' bit':'')+'" data-pid="'+p.id+'">'+
   '<div class="sk-ring" style="--pc:'+(TKC[p.tok]||p.color)+'">'+tkAv(p.tok,big?104:62,'av',mood)+'</div>'+
   '<div class="sk-tag">'+starSVG()+'<b>'+tag+'</b></div>'+
   '</div>';
 });
 el.innerHTML=h;
}
function renderTeeth(){
 if(!root||!S||!S.teeth)return;
 Array.prototype.forEach.call(root.querySelectorAll('.sk-tooth'),function(b){
  var i=+b.getAttribute('data-i'),t=S.teeth[i];
  b.classList.toggle('down',!!(t&&t.down));
  b.disabled=S.phase!=='play'||busy||(t&&t.down);
 });
}
function renderTip(){
 var el=$q('#skTipText');if(!el)return;
 if(S.phase==='over')el.textContent='被鲨鱼咬到啦';
 else if(S.phase==='play'&&E.cur(S))el.textContent='选一颗牙按下去…别碰到痛牙！';
 else el.textContent='选角色开始';
}
function render(){
 if(!root||!S)return;
 var lay=$q('.sklay');
 if(lay){lay.classList.toggle('over',S.phase==='over');lay.classList.toggle('play',S.phase==='play')}
 renderAvatars();renderTeeth();renderTip();
}

function chompSound(){
 Sound.beep(180,.12,0,'sawtooth',.22);
 Sound.beep(90,.28,.08,'square',.18);
 Sound.seq([[220,.1],[140,.16],[80,.32]]);
 Sound.vib([80,40,220,60,320]);
}
function safeSound(){
 Sound.beep(640,.07,0,'sine',.14);
 Sound.beep(820,.08,.06,'triangle',.1);
 Sound.vib(22);
}

function showFail(){
 var box=$q('#skFail');if(!box||!S)return;
 var p=S.players[S.loser];if(!p)p=E.cur(S);
 var av=$q('#skFailAv'),msg=$q('#skFailMsg'),rnd=$q('#skFailRnd');
 if(av)av.innerHTML=tkAv(p.tok,180,'av','sad')+'<i class="sk-tear a"></i><i class="sk-tear b"></i><i class="sk-tear c"></i>';
 if(msg)msg.textContent='被鲨鱼咬到啦';
 if(rnd)rnd.textContent='第'+(S.round||1)+'局';
 box.classList.add('show');
}

function hideFail(){var box=$q('#skFail');if(box)box.classList.remove('show')}

function doPress(i){
 if(busy||!S||S.phase!=='play')return;
 var r=E.press(S,i);
 if(!r.ok){Sound.boop();return}
 save();
 var btn=root.querySelector('.sk-tooth[data-i="'+i+'"]');
 if(!r.bite){
  if(btn){btn.classList.add('press');later(function(){btn.classList.remove('press')},180)}
  safeSound();
  sparkAt(50,58,'g',6);
  render();
  if(r.next)UI.toast('轮到 '+r.next.name,900,'info');
  return;
 }
 busy=true;
 if(btn)btn.classList.add('boom');
 var wrap=$q('.sk-wrap'),lay=$q('.sklay');
 if(wrap)wrap.classList.add('biting');
 if(lay)lay.classList.add('biting');
 chompSound();
 sparkAt(50,52,'w',16);sparkAt(46,48,'g',8);sparkAt(54,56,'r',8);
 try{GC.Mood.play(r.loser.tok,'worried', $q('.sk-av.cur .sk-ring'), {plate:'啊!',key:'shark-bite',force:true,tiny:true})}catch(e){}
 UI.toast('啊！被咬到啦！',1600,'warn');
 renderAvatars();renderTeeth();
 later(function(){
  busy=false;
  if(wrap)wrap.classList.remove('biting');
  if(lay)lay.classList.remove('biting');
  render();showFail();
 },1100);
}

function rematch(){
 if(!S||!S.players||!S.players.length)return;
 hideFail();
 E.resetRound(S);save();
 var wrap=$q('.sk-wrap');if(wrap)wrap.classList.remove('biting');
 Array.prototype.forEach.call(root.querySelectorAll('.sk-tooth'),function(b){b.classList.remove('boom','press')});
 Sound.hi();
 render();
 var p=E.cur(S);
 UI.toast((p?p.name+' 先按!':'再来一局')+' · 第 '+(S.round||1)+' 局',1600,'star');
 try{if(p)GC.Intro.banner(p.tok,p.name,'小心痛牙!')}catch(e){}
}
function goHome(){Sound.tap();if(homeFn)homeFn();else location.hash='#/'}

function rulesModal(){
 UI.modal('<h2>鲨鱼牙齿</h2><p style="text-align:left;line-height:1.5">'+
  '• 鲨鱼张开大嘴巴,里面有很多牙齿<br>'+
  '• 每局悄悄藏着 <b>一颗痛牙</b>(谁也看不见)<br>'+
  '• 玩家轮流选 <b>一颗还立着的牙</b> 按下去<br>'+
  '• 安全牙:陷下去,换下一位<br>'+
  '• 痛牙:鲨鱼 <b>咔嚓</b> 咬下来,按到的人 <b>这一局失败</b><br>'+
  '• 点「再来一局」会重新张开嘴巴,再藏一颗新的痛牙</p>'+
  '<div class="row"><button class="btn pri" id="skRk">知道了</button></div>');
 document.getElementById('skRk').onclick=UI.close;
}
function startSelect(){
 if(selv){try{selv.remove()}catch(e){}selv=null}
 hideFail();
 selv=Select.screen(root,{kind:'tk',min:2,max:6,title:'鲨鱼牙齿 · 选角色',sub:'2–6 人 · 同一台 iPad 轮流按牙 · 先点的人先按',ok:'开始按牙',
  onDone:function(list){
   selv=null;S=E.newState();
   E.startGame(S,list.map(function(x){return{tok:x.tok,name:x.name||TKN[x.tok]}}));
   save();render();
   var go=function(){try{GC.Intro.banner(S.players[0].tok,S.players[0].name,'小心痛牙!')}catch(e){}UI.toast(S.players[0].name+' 先按!',1600,'star')};
   var did=false;try{did=GC.Intro.vs(S.players.map(function(p){return{tok:p.tok,name:p.name}}),go)}catch(e){}if(!did)go();
  }});
}
function startNew(){
 UI.confirm({title:'开始新的一局?',text:'会重新选角色,当前这一轮作废。',yes:'新局',danger:true,icon:'refresh'}).then(function(ok){
  if(!ok)return;S=E.newState();save();startSelect();
 });
}
function bindTeeth(){
 Array.prototype.forEach.call(root.querySelectorAll('.sk-tooth'),function(b){
  function clearPress(){b.classList.remove('press')}
  b.addEventListener('pointerdown',function(){if(!b.disabled)b.classList.add('press')});
  b.addEventListener('pointerup',clearPress);
  b.addEventListener('pointercancel',clearPress);
  b.addEventListener('pointerleave',clearPress);
  b.addEventListener('click',function(e){
   e.preventDefault();e.stopPropagation();
   clearPress();
   doPress(+b.getAttribute('data-i'));
  });
 });
}
function buildScene(){
 var r=root;
 r.innerHTML=
  '<div class="sklay">'+bgHTML()+
   '<div class="sk-avs" id="skAvs"></div>'+
   '<div class="sk-hero">'+
    '<div class="sk-wrap" id="skWrap">'+sharkSVG()+
     '<div class="sk-mouth">'+teethHTML()+'</div>'+
     splashSVG()+
     '<div class="sk-fx" aria-hidden="true"></div>'+
     '<div class="sk-say"><b>啊！</b><b>被咬到啦！</b></div>'+
    '</div>'+
   '</div>'+
   '<div class="sk-tip" id="skTip">'+candySVG()+'<span id="skTipText">选一颗牙按下去…别碰到痛牙！</span>'+candySVG()+'</div>'+
   '<div class="sk-fail" id="skFail">'+
    '<div class="sk-card">'+
     '<i class="sk-star2">★</i><i class="sk-ball a"></i><i class="sk-ball b"></i>'+
     '<div class="sk-ban">这一局失败</div>'+
     '<div class="sk-rnd" id="skFailRnd">第1局</div>'+
     '<div class="sk-fail-av" id="skFailAv"></div>'+
     '<div class="sk-fail-msg" id="skFailMsg">被鲨鱼咬到啦</div>'+
     '<button type="button" class="sk-btn green" id="skAgain">再来一局</button>'+
     '<button type="button" class="sk-btn blue" id="skHome">回大厅</button>'+
    '</div>'+
   '</div>'+
  '</div>';
 fxLayer=$q('.sk-fx');
 bindTeeth();
 var ag=$q('#skAgain'),hm=$q('#skHome');
 if(ag)ag.onclick=function(){Sound.pop();rematch()};
 if(hm)hm.onclick=goHome;
}

function fit(){
 if(!root)return;
 var land=root.clientWidth>root.clientHeight;
 root.classList.toggle('land',land);
 document.documentElement.classList.toggle('sk-land',land);
}

var api={state:function(){return S},engine:E,render:function(){render()},press:function(i){return doPress(i)}};
return{
 mount:function(r,ctx){
  root=r;busy=false;selv=null;timers=[];fxLayer=null;homeFn=ctx.home;load();
  r.classList.add('gm-shark');
  buildScene();
  var nr=ctx.nav('list','规则',{id:'skRules'}),nn=ctx.nav('refresh','新局',{id:'skNew'});
  ctx.slot.appendChild(nr);ctx.slot.appendChild(nn);
  nr.onclick=function(){Sound.tap();rulesModal()};
  nn.onclick=function(){Sound.tap();startNew()};
  if(S.phase==='setup'||!S.players||!S.players.length)startSelect();
  else{
   render();
   if(S.phase==='over')showFail();
  }
  if(window.ResizeObserver){ro=new ResizeObserver(function(){fit()});ro.observe(root)}else window.addEventListener('resize',fit);
  fit();
 },
 unmount:function(){
  timers.forEach(clearTimeout);timers=[];
  if(ro)ro.disconnect();ro=null;
  if(S)save();
  if(selv){try{selv.remove()}catch(e){}}selv=null;
  document.documentElement.classList.remove('sk-land');
  hideFail();fxLayer=null;root=null;busy=false;
 },
 api:api
};
})();
