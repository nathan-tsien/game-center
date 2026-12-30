/* ===== 鲨鱼牙齿 · 3D view. window.SHKVIEW =====
   Loads shark.glb (vertex colors + bite morph). Teeth are separate meshes:
   tooth_u0..u5 and tooth_l0..l6, 13 in all, matching SHKE. */
var SHKVIEW=(function(){
'use strict';
var THREE=window.THREE, GLTFLoader=window.SHARK_GLTFLoader;
var wrap=null, canvas=null, renderer=null, scene=null, camera=null;
var model=null, teeth=[], sockets=[], morphs=[], ray=null, pointer=null;
var ready=false, dead=false, raf=0, bite=0, biteTo=0, hover=-1;
var onTooth=null, resizeObs=null, downTooth=-1, downX=0, downY=0, downCavity=false;
var toothState=null;
var biteFrom=0, biteStart=0, biteDur=0.36;
var SINK=0.016;
var reactKind=null, reactStart=0, reactDur=0, flinch=0;
var basePos=null, baseRot=null;

function eco(){try{return GC.Gfx&&GC.Gfx.mode()==='eco'}catch(e){return false}}

function toothIndex(name){
 if(!name)return -1;
 var m=/^tooth_u(\d+)$/.exec(name); if(m)return +m[1];
 m=/^tooth_l(\d+)$/.exec(name); if(m)return 6+(+m[1]);
 return -1;
}

function socketIndex(name){
 if(!name)return -1;
 var m=/^socket_u(\d+)$/.exec(name); if(m)return +m[1];
 m=/^socket_l(\d+)$/.exec(name); if(m)return 6+(+m[1]);
 return -1;
}

function fit(){
 if(!wrap||!renderer||!camera)return;
 var w=Math.max(2, wrap.clientWidth), h=Math.max(2, wrap.clientHeight);
 var pr=Math.min(window.devicePixelRatio||1, eco()?1.25:1.75);
 renderer.setPixelRatio(pr);
 renderer.setSize(w, h, false);
 camera.aspect=w/h;
 camera.updateProjectionMatrix();
}

function setMorph(w){
 for(var i=0;i<morphs.length;i++){
  var inf=morphs[i].morphTargetInfluences;
  if(inf&&inf.length)inf[0]=w;
 }
}

function setBite(w){
 bite=w;
 setMorph(Math.max(bite, flinch*(1-bite)));
}

/* The GLB stores display colors in COLOR_0. Three treats those bytes as linear,
   which washes the ocean blue out. Convert them back to the working space. */
function restoreVertexColors(geo){
 if(!geo||geo.userData.srgbFixed)return;
 var col=geo.getAttribute('color');
 if(!col)return;
 var c=new THREE.Color();
 for(var i=0;i<col.count;i++){
  c.setRGB(col.getX(i), col.getY(i), col.getZ(i), THREE.SRGBColorSpace);
  col.setXYZ(i, c.r, c.g, c.b);
 }
 col.needsUpdate=true;
 geo.userData.srgbFixed=1;
}

function applyReact(now){
 if(!model||!basePos||!baseRot)return;
 var x=0, y=0, z=0, yaw=0, roll=0;
 flinch=0;
 if(reactKind&&reactDur>0){
  var t=Math.max(0, Math.min(1, (now-reactStart)/reactDur));
  var w=Math.sin(t*Math.PI);
  if(reactKind==='safe'){
   /* A short swim wiggle: the head sways and the jaw gives a small flinch. */
   y=Math.sin(t*Math.PI*2)*0.016*w;
   z=Math.sin(t*Math.PI*2)*0.03;
   yaw=Math.sin(t*Math.PI*2)*0.13;
   roll=Math.sin(t*Math.PI*3)*0.08*w;
   flinch=w*0.2;
  }else{
   x=0.05*w;
   y=Math.sin(t*Math.PI*5)*0.016*(1-t);
   z=Math.sin(t*Math.PI*6)*0.022*(1-t);
   roll=Math.sin(t*Math.PI*5)*0.08*(1-t);
  }
  if(t>=1)reactKind=null;
 }
 model.position.set(basePos.x+x, basePos.y+y, basePos.z+z);
 model.rotation.set(baseRot.x, baseRot.y+yaw, baseRot.z+roll);
 if(biteTo<1)setMorph(Math.max(bite, flinch*(1-bite)));
}

function paintHover(){
 for(var i=0;i<teeth.length;i++){
  var t=teeth[i]; if(!t)continue;
  var mat=t.mesh.material;
  if(i===hover&&!t.down){
   mat.emissive.set('#ffd24a');
   mat.emissiveIntensity=0.42;
  }else{
   mat.emissive.set('#000000');
   mat.emissiveIntensity=0;
  }
 }
}

function applySink(t, k){
 /* Upper teeth hang down, so a press lifts them into the gum.
    Lower teeth stand up, so a press drops them into the gum.
    A gum plug behind the tooth covers the socket once the crown moves. */
 var dir=t.upper?1:-1;
 t.mesh.position.y=t.baseY+dir*SINK*k;
 t.mesh.position.x=t.baseX-0.012*k;
 t.sink=k;
}

function shown(obj){
 while(obj){
  if(!obj.visible)return false;
  obj=obj.parent;
 }
 return true;
}
function rayTooth(clientX, clientY){
 var r=canvas.getBoundingClientRect();
 var x=((clientX-r.left)/r.width)*2-1;
 var y=-((clientY-r.top)/r.height)*2+1;
 pointer.set(x,y);
 ray.setFromCamera(pointer, camera);
 /* Hidden gum plugs still sit in front of a raised corner tooth.
    The raycaster reports them anyway, so skip anything that is not drawn. */
 var hits=ray.intersectObject(model, true).filter(function(h){return shown(h.object)});
 if(!hits.length)return {idx:-1, cavity:false, blocked:false};
 var first=hits[0];
 var idx=toothIndex(first.object.name);
 if(idx>=0){
  var up=teeth[idx]&&!teeth[idx].down;
  return {idx:up?idx:-1, cavity:false, blocked:!up};
 }
 /* An empty socket is not a tooth. */
 if(first.object.name&&first.object.name.indexOf('socket_')===0)return {idx:-1, cavity:false, blocked:true};
 /* The dark cavity is the throat. A click there must not press a tooth behind it. */
 if(first.object.name==='tripo_part_21')return {idx:-1, cavity:true, blocked:false};
 /* Lips and gums sit slightly in front of the tooth crowns. If a raised tooth
    is just behind that first hit, the tap still counts as pressing that tooth. */
 for(var i=1;i<hits.length;i++){
  idx=toothIndex(hits[i].object.name);
  if(idx<0||!teeth[idx]||teeth[idx].down)continue;
  if(hits[i].distance-first.distance<=0.05)return {idx:idx, cavity:false, blocked:false};
  break;
 }
 return {idx:-1, cavity:false, blocked:false};
}

function pickAt(clientX, clientY, forgiving){
 if(!ready||!canvas||!model)return -1;
 if(biteTo>0||bite>0.05)return -1;
 var hit=rayTooth(clientX, clientY);
 if(hit.idx>=0||hit.cavity||hit.blocked||!forgiving)return hit.idx;
 /* A finger is wider than a tooth. If the tap landed on lip or gum just
    beside a raised tooth, take the nearest tooth in a small ring. */
 var best=-1, bestD=1e9, R=18;
 var steps=[
  [0,-R],[0,R],[-R,0],[R,0],
  [-13,-13],[13,-13],[-13,13],[13,13],
  [0,-9],[0,9],[-9,0],[9,0]
 ];
 for(var i=0;i<steps.length;i++){
  var near=rayTooth(clientX+steps[i][0], clientY+steps[i][1]);
  if(near.idx<0)continue;
  var d=steps[i][0]*steps[i][0]+steps[i][1]*steps[i][1];
  if(d<bestD){bestD=d; best=near.idx}
 }
 return best;
}

function pick(ev){
 return pickAt(ev.clientX, ev.clientY, true);
}

function frame(now){
 if(dead)return;
 raf=requestAnimationFrame(frame);
 if(bite!==biteTo){
  var u=biteDur<=0?1:Math.min(1, (now-biteStart)/(biteDur*1000));
  /* Smooth snap, finished on the clock even if a frame hitch lands late. */
  var e=u*u*(3-2*u);
  setBite(biteFrom+(biteTo-biteFrom)*e);
  if(u>=1)bite=biteTo;
 }
 applyReact(now);
 for(var i=0;i<teeth.length;i++){
  var t=teeth[i]; if(!t)continue;
  /* The chomp shows every tooth. Pressed teeth rise back as the jaw closes. */
  var want=(t.down && biteTo<1 && bite<0.08)?1:0;
  if(t.sink!==want){
   if(!t.sinkStart){t.sinkStart=now; t.sinkFrom=t.sink}
   var su=Math.min(1, (now-t.sinkStart)/160);
   t.sink=t.sinkFrom+(want-t.sinkFrom)*su;
   applySink(t, t.sink);
   if(su>=1){t.sink=want; t.sinkStart=0}
  }
 }
 for(var s=0;s<sockets.length;s++){
  if(!sockets[s]||!teeth[s])continue;
  /* Show the gum plug only while the mouth is open. During the bite the
     plug would otherwise stick out through the closed teeth. */
  sockets[s].visible=teeth[s].sink>0.35 && bite<0.08;
 }
 if(renderer&&scene&&camera)renderer.render(scene, camera);
}

function loadModel(){
 var url=new URL('shark.glb', location.href).href;
 var loader=new GLTFLoader();
 loader.load(url, function(gltf){
  if(dead)return;
  model=gltf.scene;
  teeth=new Array(13);
  sockets=new Array(13);
  morphs=[];
  model.traverse(function(o){
   if(!o.isMesh)return;
   restoreVertexColors(o.geometry);
   var mat=o.material;
   if(Array.isArray(mat))mat=mat[0];
   mat=mat.clone();
   mat.vertexColors=true;
   mat.roughness=0.62;
   mat.metalness=0.0;
   mat.side=THREE.FrontSide;
   mat.emissive=new THREE.Color('#000000');
   mat.emissiveIntensity=0;
   o.material=mat;
   if(o.morphTargetInfluences&&o.morphTargetInfluences.length)morphs.push(o);
   var idx=toothIndex(o.name);
   if(idx>=0){
    o.geometry.computeBoundingBox();
    var bb=o.geometry.boundingBox;
    teeth[idx]={mesh:o, upper:idx<6, down:false, sink:0, baseX:o.position.x, baseY:o.position.y, rootY:idx<6?bb.max.y:bb.min.y};
   }
   var sock=socketIndex(o.name);
   if(sock>=0){
    o.visible=false;
    sockets[sock]=o;
    /* Mouth lighting is dim. A little emissive keeps the empty socket
       readable as gum instead of a dark hole. */
    mat.emissive=new THREE.Color(sock<6?'#f0a0b6':'#f3e0d6');
    mat.emissiveIntensity=0.62;
   }
  });
  var missing=0;
  for(var i=0;i<13;i++)if(!teeth[i])missing++;
  if(missing)console.warn('shark teeth missing', missing);
  scene.add(model);
  basePos=model.position.clone();
  baseRot=model.rotation.clone();
  setBite(biteTo);
  if(toothState){
   for(var j=0;j<teeth.length;j++){
    if(!teeth[j])continue;
    teeth[j].down=!!(toothState[j]&&toothState[j].down);
    teeth[j].sink=teeth[j].down?1:0;
    applySink(teeth[j], teeth[j].sink);
   }
  }
  ready=true;
  if(wrap)wrap.classList.add('sk-ready');
 }, undefined, function(err){
  console.warn('shark model failed', err&&err.message?err.message:err);
  if(wrap)wrap.classList.add('sk-fail3d');
 });
}

function onMove(ev){
 if(!ready)return;
 var idx=pick(ev);
 if(idx!==hover){hover=idx; paintHover(); canvas.style.cursor=idx>=0?'pointer':'default'}
}
function onLeave(){
 if(hover!==-1){hover=-1; paintHover()}
 if(canvas)canvas.style.cursor='default';
}
function onDown(ev){
 if(!ready)return;
 var hit=rayTooth(ev.clientX, ev.clientY);
 downCavity=!!hit.cavity;
 downTooth=pick(ev);
 downX=ev.clientX; downY=ev.clientY;
 if(downTooth>=0){hover=downTooth; paintHover()}
}
function onUp(ev){
 if(!ready){downTooth=-1; downCavity=false; return}
 var idx=pick(ev);
 var moved=Math.hypot(ev.clientX-downX, ev.clientY-downY);
 var chosen=downTooth;
 var cavity=downCavity;
 downTooth=-1; downCavity=false;
 if(moved>22||cavity)return;
 if(chosen<0)chosen=idx;
 else if(idx>=0&&idx!==chosen)return;
 if(chosen<0||!teeth[chosen]||teeth[chosen].down)return;
 if(onTooth)onTooth(chosen);
}
function onCancel(){downTooth=-1; downCavity=false}

return {
 mount:function(host, cb){
  dead=false; ready=false; onTooth=cb; wrap=host; hover=-1; bite=0; biteTo=0;
  if(!THREE||!GLTFLoader){
   console.warn('shark 3d runtime missing');
   host.classList.add('sk-fail3d');
   return;
  }
  canvas=document.createElement('canvas');
  canvas.className='sk-canvas';
  canvas.setAttribute('aria-label','鲨鱼牙齿');
  host.insertBefore(canvas, host.firstChild);
  try{
   renderer=new THREE.WebGLRenderer({canvas:canvas, antialias:!eco(), alpha:true, powerPreference:'low-power'});
  }catch(e){
   console.warn('shark webgl failed', e&&e.message?e.message:e);
   host.classList.add('sk-fail3d');
   return;
  }
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(28, 1, 0.01, 20);
  /* Closer than the asset preview so the face fills the play stage. */
  camera.position.set(0.92, 0.015, 0.333);
  camera.lookAt(0.04, -0.012, 0.333);
  /* Same cartoon lights as the approved preview. Stronger lights wash the vertex colors. */
  scene.add(new THREE.HemisphereLight(0xfff6ea, 0x6aa0c8, 1.15));
  var key=new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(1.4, 0.8, 0.7);
  scene.add(key);
  var fill=new THREE.DirectionalLight(0xd8f0ff, 0.55);
  fill.position.set(0.6, -0.2, -0.8);
  scene.add(fill);
  ray=new THREE.Raycaster();
  pointer=new THREE.Vector2();
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onCancel);
  fit();
  if(window.ResizeObserver){resizeObs=new ResizeObserver(fit); resizeObs.observe(wrap)}
  else window.addEventListener('resize', fit);
  loadModel();
  frame.prev=0;
  raf=requestAnimationFrame(frame);
 },
 sync:function(list){
  if(!list)return;
  toothState=list;
  for(var i=0;i<teeth.length;i++){
   if(!teeth[i])continue;
   teeth[i].down=!!(list[i]&&list[i].down);
  }
  if(hover>=0&&teeth[hover]&&teeth[hover].down){hover=-1; paintHover()}
 },
 bite:function(on){
  var next=on?1:0;
  if(next===biteTo)return;
  biteFrom=bite; biteTo=next; biteStart=performance.now();
  biteDur=on?0.36:0.28;
  if(on&&!eco()){reactKind='bite'; reactStart=performance.now(); reactDur=520}
 },
 react:function(kind){
  if(eco()||!ready)return;
  reactKind=kind==='bite'?'bite':'safe';
  reactStart=performance.now();
  reactDur=reactKind==='bite'?560:620;
 },
 reset:function(){
  biteFrom=bite; biteTo=0; biteStart=performance.now(); biteDur=0.28;
  reactKind=null;
  for(var i=0;i<teeth.length;i++)if(teeth[i])teeth[i].down=false;
  hover=-1; paintHover();
 },
 ready:function(){return ready},
 dispose:function(){
  dead=true; ready=false;
  if(raf)cancelAnimationFrame(raf); raf=0;
  if(resizeObs)resizeObs.disconnect(); resizeObs=null;
  if(canvas){
   canvas.removeEventListener('pointermove', onMove);
   canvas.removeEventListener('pointerleave', onLeave);
   canvas.removeEventListener('pointerdown', onDown);
   canvas.removeEventListener('pointerup', onUp);
   canvas.removeEventListener('pointercancel', onCancel);
  }
  if(renderer){renderer.dispose(); renderer=null}
  if(canvas&&canvas.parentNode)canvas.parentNode.removeChild(canvas);
  canvas=null; scene=null; camera=null; model=null; teeth=[]; sockets=[]; morphs=[]; wrap=null; onTooth=null;
  reactKind=null; basePos=null; baseRot=null;
  toothState=null;
 }
};
})();
/* games.js is an IIFE, so the view has to hang on window for the UI to find it. */
window.SHKVIEW=SHKVIEW;
