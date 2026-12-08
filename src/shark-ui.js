/* ======================= 鲨鱼牙齿 UI · original candy-toy shark ======================= */
var SHK=(function(){
'use strict';
var E=window.SHKE,Store=GC.Store,Sound=GC.Sound,UI=GC.UI,Select=GC.Select;
var TKN=E.TKN,TKC=E.TKC;
/* tooth centers inside .sk-mouth (%). 7 upper + 6 lower */
var TEETH=[
 {x:15,y:20,r:-16,row:'u'},{x:28,y:13,r:-10,row:'u'},{x:40,y:9,r:-4,row:'u'},
 {x:50,y:7,r:0,row:'u'},
 {x:60,y:9,r:4,row:'u'},{x:72,y:13,r:10,row:'u'},{x:85,y:20,r:16,row:'u'},
 {x:18,y:86,r:10,row:'l'},{x:32,y:92,r:5,row:'l'},{x:44,y:95,r:1,row:'l'},
 {x:56,y:95,r:-1,row:'l'},{x:68,y:92,r:-5,row:'l'},{x:82,y:86,r:-10,row:'l'}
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

function sharkSVG(){
 /* Original candy-toy front-facing baby shark. Not a licensed character. */
 return '<svg class="sk-body" viewBox="0 0 600 520" aria-hidden="true">'+
  '<defs>'+
  '<linearGradient id="skgBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#b8ecff"/><stop offset="38%" stop-color="#5ed0f5"/><stop offset="100%" stop-color="#2f9ed8"/></linearGradient>'+
  '<linearGradient id="skgBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffef8"/><stop offset="100%" stop-color="#ffe9c8"/></linearGradient>'+
  '<linearGradient id="skgFin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7fe0ff"/><stop offset="100%" stop-color="#2b8ec8"/></linearGradient>'+
  '<radialGradient id="skgSpot" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#3aa8d8"/><stop offset="100%" stop-color="#1f7aaa"/></radialGradient>'+
  '<radialGradient id="skgEyeW" cx="38%" cy="32%" r="70%"><stop offset="0%" stop-color="#fff"/><stop offset="100%" stop-color="#e8f4ff"/></radialGradient>'+
  '<radialGradient id="skgIris" cx="40%" cy="35%" r="70%"><stop offset="0%" stop-color="#f4c56a"/><stop offset="55%" stop-color="#c47a28"/><stop offset="100%" stop-color="#6a3a10"/></radialGradient>'+
  '<radialGradient id="skgCav" cx="50%" cy="30%" r="80%"><stop offset="0%" stop-color="#ffb0c4"/><stop offset="55%" stop-color="#f07090"/><stop offset="100%" stop-color="#c04060"/></radialGradient>'+
  '<radialGradient id="skgThroat" cx="50%" cy="45%" r="60%"><stop offset="0%" stop-color="#ffd0a8"/><stop offset="70%" stop-color="#e87890"/><stop offset="100%" stop-color="#a03050"/></radialGradient>'+
  '<linearGradient id="skgGum" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ff9ab4"/><stop offset="100%" stop-color="#e86080"/></linearGradient>'+
  '</defs>'+
  '<ellipse cx="300" cy="470" rx="150" ry="22" fill="#1a5a80" opacity=".18"/>'+
  /* tail */
  '<path d="M92 268 C40 230 18 200 28 168 C48 210 70 228 108 248 C70 250 36 280 48 328 C70 300 92 292 128 292 Z" fill="url(#skgFin)" stroke="#1f6a9a" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M86 250 C58 228 48 210 56 196 C70 220 92 236 118 248" fill="#9ee8ff" opacity=".5"/>'+
  /* left pec */
  '<path d="M150 330 C90 350 70 390 96 418 C130 400 168 372 200 352 Z" fill="url(#skgFin)" stroke="#1f6a9a" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M156 338 C118 354 108 378 118 396" fill="none" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>'+
  /* right pec */
  '<path d="M450 330 C510 350 530 390 504 418 C470 400 432 372 400 352 Z" fill="url(#skgFin)" stroke="#1f6a9a" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M444 338 C482 354 492 378 482 396" fill="none" stroke="#fff" stroke-width="5" opacity=".35" stroke-linecap="round"/>'+
  /* dorsal */
  '<path d="M268 96 C255 40 300 8 338 42 C352 70 340 118 318 150 C300 128 284 118 268 96Z" fill="url(#skgFin)" stroke="#1f6a9a" stroke-width="5" stroke-linejoin="round"/>'+
  '<path d="M286 70 C292 48 314 40 326 58" fill="none" stroke="#fff" stroke-width="6" opacity=".4" stroke-linecap="round"/>'+
  /* body */
  '<ellipse cx="300" cy="278" rx="198" ry="176" fill="url(#skgBody)" stroke="#1f6a9a" stroke-width="6"/>'+
  '<ellipse cx="300" cy="248" rx="168" ry="132" fill="#9ee8ff" opacity=".28"/>'+
  '<path d="M210 250 Q300 430 390 250 Q360 390 300 408 Q240 390 210 250Z" fill="url(#skgBelly)"/>'+
  /* spots */
  '<ellipse cx="214" cy="168" rx="22" ry="16" fill="url(#skgSpot)" opacity=".55"/>'+
  '<ellipse cx="168" cy="230" rx="16" ry="12" fill="url(#skgSpot)" opacity=".45"/>'+
  '<ellipse cx="390" cy="156" rx="26" ry="18" fill="url(#skgSpot)" opacity=".5"/>'+
  '<ellipse cx="438" cy="220" rx="18" ry="13" fill="url(#skgSpot)" opacity=".42"/>'+
  '<ellipse cx="248" cy="128" rx="12" ry="9" fill="url(#skgSpot)" opacity=".4"/>'+
  '<ellipse cx="352" cy="122" rx="10" ry="8" fill="url(#skgSpot)" opacity=".38"/>'+
  /* gills */
  '<path d="M168 250 Q158 268 168 286" fill="none" stroke="#1f6a9a" stroke-width="3.5" opacity=".45" stroke-linecap="round"/>'+
  '<path d="M180 246 Q168 268 180 290" fill="none" stroke="#1f6a9a" stroke-width="3.5" opacity=".35" stroke-linecap="round"/>'+
  '<path d="M432 250 Q442 268 432 286" fill="none" stroke="#1f6a9a" stroke-width="3.5" opacity=".45" stroke-linecap="round"/>'+
  '<path d="M420 246 Q432 268 420 290" fill="none" stroke="#1f6a9a" stroke-width="3.5" opacity=".35" stroke-linecap="round"/>'+
  /* snout highlight */
  '<ellipse cx="300" cy="214" rx="70" ry="28" fill="#fff" opacity=".22"/>'+
  /* ===== mouth cavity (aligned with .sk-mouth overlay) ===== */
  '<path d="M196 256 C230 246 260 248 300 250 C340 248 370 246 404 256 C428 274 434 318 418 352 C392 400 338 418 300 420 C262 418 208 400 182 352 C166 318 172 274 196 256Z" fill="url(#skgCav)" stroke="#c44868" stroke-width="5"/>'+
  '<ellipse cx="300" cy="338" rx="78" ry="52" fill="url(#skgThroat)"/>'+
  '<path d="M230 390 Q300 418 370 390 Q330 404 300 406 Q270 404 230 390Z" fill="#ff8aa8"/>'+
  '<path d="M248 372 Q300 402 352 372 Q300 392 248 372Z" fill="#ffb090"/>'+
  /* gum ridges */
  '<path d="M204 262 C240 250 268 252 300 254 C332 252 360 250 396 262 C392 276 360 270 300 272 C240 270 208 276 204 262Z" fill="url(#skgGum)"/>'+
  '<path d="M198 348 C220 392 260 408 300 410 C340 408 380 392 402 348 C390 368 348 386 300 388 C252 386 210 368 198 348Z" fill="url(#skgGum)" opacity=".85"/>'+
  /* nostrils */
  '<ellipse cx="268" cy="236" rx="7" ry="5" fill="#2a6a90" opacity=".35"/>'+
  '<ellipse cx="332" cy="236" rx="7" ry="5" fill="#2a6a90" opacity=".35"/>'+
  /* ===== HAPPY FACE ===== */
  '<g class="sk-happy">'+
  '<ellipse cx="232" cy="188" rx="52" ry="50" fill="url(#skgEyeW)" stroke="#1f4a6a" stroke-width="4"/>'+
  '<ellipse cx="368" cy="188" rx="52" ry="50" fill="url(#skgEyeW)" stroke="#1f4a6a" stroke-width="4"/>'+
  '<ellipse cx="238" cy="194" rx="28" ry="28" fill="url(#skgIris)"/>'+
  '<ellipse cx="374" cy="194" rx="28" ry="28" fill="url(#skgIris)"/>'+
  '<circle cx="238" cy="194" r="13" fill="#1a1410"/>'+
  '<circle cx="374" cy="194" r="13" fill="#1a1410"/>'+
  '<circle cx="228" cy="184" r="8" fill="#fff"/>'+
  '<circle cx="364" cy="184" r="8" fill="#fff"/>'+
  '<circle cx="246" cy="202" r="3.2" fill="#fff" opacity=".7"/>'+
  '<circle cx="382" cy="202" r="3.2" fill="#fff" opacity=".7"/>'+
  '<ellipse class="sk-lid" cx="232" cy="188" rx="54" ry="52" fill="#5ed0f5"/>'+
  '<ellipse class="sk-lid" cx="368" cy="188" rx="54" ry="52" fill="#5ed0f5"/>'+
  '<path d="M186 158 Q214 142 248 150" fill="none" stroke="#1f4a6a" stroke-width="5" stroke-linecap="round"/>'+
  '<path d="M352 150 Q386 142 414 158" fill="none" stroke="#1f4a6a" stroke-width="5" stroke-linecap="round"/>'+
  '<ellipse cx="178" cy="230" rx="16" ry="10" fill="#ff9ec4" opacity=".55"/>'+
  '<ellipse cx="422" cy="230" rx="16" ry="10" fill="#ff9ec4" opacity=".55"/>'+
  '</g>'+
  /* ===== MAD FACE (bite) ===== */
  '<g class="sk-mad">'+
  '<ellipse cx="232" cy="192" rx="50" ry="40" fill="url(#skgEyeW)" stroke="#1f4a6a" stroke-width="4"/>'+
  '<ellipse cx="368" cy="192" rx="50" ry="40" fill="url(#skgEyeW)" stroke="#1f4a6a" stroke-width="4"/>'+
  '<ellipse cx="240" cy="198" rx="22" ry="20" fill="url(#skgIris)"/>'+
  '<ellipse cx="376" cy="198" rx="22" ry="20" fill="url(#skgIris)"/>'+
  '<circle cx="244" cy="200" r="9" fill="#1a1410"/>'+
  '<circle cx="380" cy="200" r="9" fill="#1a1410"/>'+
  '<circle cx="234" cy="190" r="5" fill="#fff"/>'+
  '<circle cx="370" cy="190" r="5" fill="#fff"/>'+
  '<path d="M178 150 L250 176" stroke="#1f4a6a" stroke-width="8" stroke-linecap="round"/>'+
  '<path d="M422 150 L350 176" stroke="#1f4a6a" stroke-width="8" stroke-linecap="round"/>'+
  '<path d="M186 154 L248 178" stroke="#c44840" stroke-width="3" stroke-linecap="round" opacity=".5"/>'+
  '<ellipse cx="176" cy="236" rx="18" ry="11" fill="#e0485e" opacity=".55"/>'+
  '<ellipse cx="424" cy="236" rx="18" ry="11" fill="#e0485e" opacity=".55"/>'+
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
 var i,bubs=[[12,70,18,0],[22,82,12,1.4],[78,76,16,.6],[88,64,22,2.1],[8,50,10,3],[70,88,14,4.2],[50,92,8,1.8],[94,40,11,2.8]];
 for(i=0;i<bubs.length;i++)h+='<i class="sk-bub" style="left:'+bubs[i][0]+'%;bottom:'+bubs[i][1]+'%;width:'+bubs[i][2]+'px;height:'+bubs[i][2]+'px;animation-duration:'+(6+bubs[i][3])+'s;animation-delay:-'+(bubs[i][3]*2)+'s"></i>';
 var sp=[[18,18],[72,12],[86,28],[40,8],[62,22]];
 for(i=0;i<sp.length;i++)h+='<i class="sk-spark" style="left:'+sp[i][0]+'%;top:'+sp[i][1]+'%;animation-delay:'+(i*.4)+'s"><svg viewBox="-12 -12 24 24"><path d="M0-11 3-3 11-3 5 2 7 11 0 6-7 11-5 2-11-3-3-3Z" fill="#fff" stroke="#c6f3ff" stroke-width="1"/></svg></i>';
 return h+'</div>';
}

function teethHTML(){
 var h='',i,t;
 for(i=0;i<TEETH.length;i++){
  t=TEETH[i];
  h+='<button type="button" class="sk-tooth '+t.row+'" data-i="'+i+'" style="left:'+t.x+'%;top:'+t.y+'%;--r:'+t.r+'deg" aria-label="牙齿 '+(i+1)+'"></button>';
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

function renderAvatars(){
 var el=$q('#skAvs');if(!el||!S||!S.players)return;
 var h='',cur=S.phase==='play'?S.turn:-1,biteMood=S.phase==='over'||S.phase==='bite';
 S.players.forEach(function(p){
  var on=p.id===cur,mood=null;
  if(biteMood&&S.loser===p.id)mood='worried';
  h+='<div class="sk-av'+(on?' cur':'')+'" data-pid="'+p.id+'">'+
   '<div class="sk-ring" style="--pc:'+(TKC[p.tok]||p.color)+'">'+tkAv(p.tok,on?84:66,'av',mood)+'</div>'+
   '<div class="sk-tag">'+starSVG()+'<b>轮到 '+esc(p.name)+'</b></div>'+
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
 if(av)av.innerHTML=tkAv(p.tok,148,'av','sad');
 if(msg)msg.textContent='被鲨鱼咬到啦';
 if(rnd)rnd.textContent='第 '+(S.round||1)+' 局';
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
  b.addEventListener('pointerdown',function(){if(!b.disabled)b.classList.add('press')});
  b.addEventListener('pointerup',function(){b.classList.remove('press')});
  b.addEventListener('pointercancel',function(){b.classList.remove('press')});
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();doPress(+b.getAttribute('data-i'))});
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
     '<div class="sk-fx" aria-hidden="true"></div>'+
     '<div class="sk-say">啊！<br>被咬到啦！</div>'+
    '</div>'+
   '</div>'+
   '<div class="sk-tip" id="skTip">'+candySVG()+'<span id="skTipText">选一颗牙按下去…别碰到痛牙！</span>'+candySVG()+'</div>'+
   '<div class="sk-fail" id="skFail">'+
    '<div class="sk-card">'+
     '<i class="sk-star2">★</i><i class="sk-ball a"></i><i class="sk-ball b"></i>'+
     '<div class="sk-ban">这一局失败</div>'+
     '<div class="sk-rnd" id="skFailRnd">第 1 局</div>'+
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
