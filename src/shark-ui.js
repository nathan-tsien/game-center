/* ======================= 鲨鱼牙齿 UI · 3D shark ======================= */
var SHK=(function(){
'use strict';
var E=window.SHKE,Store=GC.Store,Sound=GC.Sound,UI=GC.UI,Select=GC.Select;
var TKN=E.TKN,TKC=E.TKC;
var root,S,busy=false,selv=null,timers=[],ro=null,homeFn=null,fxLayer=null;
var reactPid=null,reactLine='',reactKind='';
var SAFE_SAY=['呼～安全！','好险！','没咬到！'];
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
 var h='',cur=reactPid!=null?reactPid:(S.phase==='play'?S.turn:-1),bitten=(S.phase!=='play'&&S.loser!=null)||reactKind==='bite';
 S.players.forEach(function(p){
  var on=p.id===cur,bit=bitten&&(S.loser===p.id||reactPid===p.id),react=reactPid===p.id;
  var mood=bit?'worried':(react?'happy':null),big=on||bit;
  var tag=bit?'被咬到啦':(react&&reactLine?esc(reactLine):'轮到 '+esc(p.name));
  h+='<div class="sk-av'+(on?' cur':'')+(bit?' bit':'')+(react?' react':'')+'" data-pid="'+p.id+'">'+
   '<div class="sk-ring" style="--pc:'+(TKC[p.tok]||p.color)+'">'+tkAv(p.tok,big?104:62,'av',mood)+'</div>'+
   '<div class="sk-tag">'+starSVG()+'<b>'+tag+'</b></div>'+
   (react&&reactLine?'<div class="sk-react'+(reactKind==='bite'?' bite':'')+'">'+esc(reactLine)+'</div>':'')+
   '</div>';
 });
 el.innerHTML=h;
}
function renderTeeth(){
 if(!root||!S||!S.teeth)return;
 if(window.SHKVIEW){
  SHKVIEW.sync(S.teeth);
  SHKVIEW.bite(S.phase==='over');
 }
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

function unlockAudio(){
 try{if(GC.Voice&&GC.Voice.unlock)GC.Voice.unlock()}catch(e){}
 /* A silent tick resumes the shared AudioContext inside this tap. Mute stays respected. */
 Sound.beep(40,.01,0,'sine',.0001);
}
function chompSound(){
 Sound.beep(160,.07,0,'square',.2);
 Sound.beep(78,.26,.03,'sawtooth',.18);
 Sound.beep(240,.08,.02,'triangle',.12);
 Sound.beep(980,.1,.07,'sine',.11);
 Sound.beep(640,.14,.14,'sine',.09);
 Sound.beep(380,.18,.22,'triangle',.07);
 Sound.vib([50,30,200,40,280]);
}
function safeSound(){
 Sound.beep(980,.04,0,'square',.09);
 Sound.beep(520,.07,.03,'sine',.12);
 Sound.beep(760,.08,.08,'sine',.11);
 Sound.beep(1080,.1,.14,'triangle',.1);
 Sound.beep(188,.14,.04,'triangle',.06);
 Sound.beep(156,.16,.14,'sine',.05);
 Sound.vib(18);
}
function cheerSound(){
 Sound.beep(784,.07,0,'sine',.1);
 Sound.beep(988,.08,.07,'triangle',.1);
 Sound.beep(1318,.12,.14,'sine',.09);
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
 var presser=E.cur(S);
 var r=E.press(S,i);
 if(!r.ok){Sound.boop();return}
 save();
 unlockAudio();
 if(!r.bite){
  busy=true;
  reactPid=presser?presser.id:null;
  reactKind='safe';
  reactLine=SAFE_SAY[(Math.random()*SAFE_SAY.length)|0];
  safeSound();
  sparkAt(50,58,'g',6);
  if(window.SHKVIEW)SHKVIEW.react('safe');
  renderTeeth();
  renderAvatars();
  try{if(presser)GC.Mood.play(presser.tok,'happy',$q('.sk-av.react .sk-ring'),{plate:reactLine,key:'shark-safe-'+presser.id+'-'+Date.now(),force:true,tiny:true})}catch(e){}
  later(function(){
   busy=false;
   reactPid=null;reactLine='';reactKind='';
   cheerSound();
   render();
   if(r.next)UI.toast('轮到 '+r.next.name,800,'info');
  },eco()?480:820);
  return;
 }
 busy=true;
 reactPid=r.loser?r.loser.id:null;
 reactKind='bite';
 reactLine='啊！被咬到啦！';
 if(window.SHKVIEW){SHKVIEW.bite(true);SHKVIEW.react('bite')}
 var wrap=$q('.sk-wrap'),lay=$q('.sklay');
 if(wrap)wrap.classList.add('biting');
 if(lay)lay.classList.add('biting');
 chompSound();
 sparkAt(50,52,'w',16);sparkAt(46,48,'g',8);sparkAt(54,56,'r',8);
 renderAvatars();renderTeeth();
 try{GC.Mood.play(r.loser.tok,'worried', $q('.sk-av.react .sk-ring')||$q('.sk-av.bit .sk-ring'), {plate:'啊！被咬到啦！',key:'shark-bite',force:true,tiny:true})}catch(e){}
 UI.toast('啊！被咬到啦！',900,'warn');
 later(function(){
  busy=false;
  reactPid=null;reactLine='';reactKind='';
  if(wrap)wrap.classList.remove('biting');
  if(lay)lay.classList.remove('biting');
  render();showFail();
 },1500);
}

function rematch(){
 if(!S||!S.players||!S.players.length)return;
 hideFail();
 reactPid=null;reactLine='';reactKind='';busy=false;
 E.resetRound(S);save();
 var wrap=$q('.sk-wrap');if(wrap)wrap.classList.remove('biting');
 if(window.SHKVIEW)SHKVIEW.reset();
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
function buildScene(){
 var r=root;
 r.innerHTML=
  '<div class="sklay">'+bgHTML()+
   '<div class="sk-avs" id="skAvs"></div>'+
   '<div class="sk-hero">'+
    '<div class="sk-wrap" id="skWrap">'+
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
 var wrap=$q('#skWrap');
 if(wrap)wrap.addEventListener('pointerdown', unlockAudio, {passive:true});
 if(window.SHKVIEW)SHKVIEW.mount($q('#skWrap'), function(i){
  if(!window.SHKVIEW||!SHKVIEW.ready())return;
  doPress(i);
 });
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
  if(window.SHKVIEW)SHKVIEW.dispose();
  document.documentElement.classList.remove('sk-land');
  hideFail();fxLayer=null;root=null;busy=false;
 },
 api:api
};
})();
