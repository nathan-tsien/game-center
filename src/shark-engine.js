/* ===== 鲨鱼牙齿 engine (pure). window.SHKE — classic biting-shark toy ===== */
(function(root){
'use strict';
var TKN=['小狗','小狮子','不不奥特曼','哎呀公主','温柔喷火龙','猪肉战神'];
var TKC=['#2f80ed','#f2b705','#e53935','#ff4fa3','#1fae5b','#8e44ec'];
/* 13 teeth like the classic toy: 7 upper + 6 lower, laid out by the UI */
var N=13;
function rnd(n){
 try{if(root.GC&&root.GC.Dice&&root.GC.Dice.int)return root.GC.Dice.int(n)}catch(e){}
 return Math.floor(Math.random()*n);
}
function newState(){
 return{phase:'setup',players:[],turn:0,teeth:[],trick:-1,round:1,loser:null,hist:[],sv:0};
}
function raiseAll(){
 var t=[],i;for(i=0;i<N;i++)t.push({i:i,down:false});return t;
}
function pickTrick(){return rnd(N)}
function startGame(S,list){
 S.players=(list||[]).map(function(p,i){
  return{id:i,tok:p.tok,name:p.name||TKN[p.tok],color:TKC[p.tok]||TKC[i%TKC.length]};
 });
 S.teeth=raiseAll();S.trick=pickTrick();S.phase='play';S.turn=0;
 S.round=1;S.loser=null;S.hist=[];S.sv=Date.now();
 return{ok:true};
}
function cur(S){return S.players[S.turn]}
function remaining(S){return S.teeth.filter(function(t){return !t.down}).length}
function press(S,idx){
 if(!S||S.phase!=='play')return{ok:false,err:'现在不能按'};
 idx=+idx;if(!(idx>=0&&idx<N))return{ok:false,err:'没有这颗牙'};
 var tooth=S.teeth[idx];if(!tooth||tooth.down)return{ok:false,err:'已经按过了'};
 var p=cur(S);if(!p)return{ok:false,err:'没有玩家'};
 tooth.down=true;
 var bite=idx===S.trick;
 S.hist.push({round:S.round,pid:p.id,tok:p.tok,i:idx,bite:bite});
 if(S.hist.length>80)S.hist=S.hist.slice(-80);
 if(bite){
  S.phase='over';S.loser=p.id;S.sv=Date.now();
  return{ok:true,bite:true,i:idx,loser:p,remain:remaining(S)};
 }
 S.turn=(S.turn+1)%S.players.length;S.sv=Date.now();
 return{ok:true,bite:false,i:idx,next:cur(S),remain:remaining(S)};
}
function resetRound(S){
 if(!S||!S.players||!S.players.length)return{ok:false};
 var start=S.loser!=null?(S.loser+1)%S.players.length:S.turn;
 S.teeth=raiseAll();S.trick=pickTrick();S.phase='play';
 S.round=(S.round||1)+1;S.loser=null;S.turn=start;S.sv=Date.now();
 return{ok:true,turn:S.turn,round:S.round};
}
var API={N:N,TKN:TKN,TKC:TKC,newState:newState,startGame:startGame,cur:cur,remaining:remaining,press:press,resetRound:resetRound};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
root.SHKE=API;
})(typeof window!=='undefined'?window:globalThis);
