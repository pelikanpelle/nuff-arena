'use strict';
/* Nuff Arena – Mus, tangentbord och menyer.
   In an online game as a guest, your actions are sent to the host instead of being run here. */

/* Where the player is aiming for a given spell. Missiles fly above the ground,
   so we aim at their flight height: the missile then passes right through the cursor. */
function aimPoint(id){const z=AIMZ[id]||0;return toWorld(G.mx,G.my+z*CAM.s)}

function doCast(id,x,y){
  const me=G.me;
  if(isClient()){netSend(x==null?{t:'in',k:'cast',id}:{t:'in',k:'cast',id,x:R1(x),y:R1(y)});me.cast=.28;if(SPELLS[id]&&SPELLS[id].uniq)me.uniqUsed=true;return true}
  return cast(me,id,x,y);
}
function doMove(x,y){
  const me=G.me;
  if(isClient()){netSend({t:'in',k:'move',x:R1(x),y:R1(y)});return}
  me.tx=x;me.ty=y;
}
function trySpell(id,fromButton){
  const me=G.me;if(!me||G.state!=='play'||G.paused)return;
  if(!me.alive)return;
  if(id==='melee'){if(me.meleeCd>0||me.swingT>0){errMsg(t('notReady'));return}if(me.sheep>0){errMsg(t('isSheep'));return}doCast('melee');if(isClient())me.swingT=MELEE.windup;return}
  if(id==='__uniq')id=uniqOf(me);
  if(SPELLS[id].uniq&&me.uniqUsed){errMsg(t('uniqUsed'));return}
  if(me.sheep>0){errMsg(t('isSheep'));return}
  if(!me.spells[id]){errMsg(t('notLearned'));return}
  if(me.cds[id]>0){errMsg(t('notReady'));return}
  if(SPELLS[id].self){doCast(id);if(isClient()&&SPELLS[id].uniq)me.uniqUsed=true;return}
  if(G.quick&&!fromButton){const[wx,wy]=aimPoint(id);doCast(id,wx,wy);G.targeting=null}
  else G.targeting=id;
}
let lastDragSend=0;
/* ---------------- Touch (phones and tablets) ----------------
   One finger: tap or drag on the ground to walk. With a spell chosen, the finger aims and lifting it casts.
   Two fingers: pinch to zoom. */
const touches=new Map();let pinch=null,touchMode=null;
function touchPoint(e){G.mx=e.clientX;G.my=e.clientY}
cv.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;e.preventDefault();audio();
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===2){const[a,b]=[...touches.values()];pinch={d:hyp(a.x-b.x,a.y-b.y)||1,z:CAM.tzoom};touchMode=null;G.mouseIn=false;return}
  if(touches.size>2)return;
  const me=G.me;if(!me||G.paused||G.demo)return;touchPoint(e);
  if(G.targeting&&me.alive&&G.state==='play'){touchMode='aim';G.mouseIn=true;return}
  if(me.alive&&(G.state==='play'||G.state==='roundEnd')){touchMode='move';const[wx,wy]=toWorld(G.mx,G.my);doMove(wx,wy);G.moveMark={x:wx,y:wy,t:.6}}
},{passive:false});
cv.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch'||!touches.has(e.pointerId))return;e.preventDefault();
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&touches.size>=2){const[a,b]=[...touches.values()];CAM.tzoom=clamp(pinch.z*hyp(a.x-b.x,a.y-b.y)/pinch.d,.85,2.4);return}
  touchPoint(e);
  if(touchMode==='move'&&G.me&&G.me.alive&&G.state==='play'){const now=performance.now();if(now-lastDragSend>(isClient()?60:30)){lastDragSend=now;const[wx,wy]=toWorld(G.mx,G.my);doMove(wx,wy)}}
},{passive:false});
function touchEnd(e){
  if(e.pointerType!=='touch'||!touches.has(e.pointerId))return;touches.delete(e.pointerId);
  if(pinch){if(touches.size===0)pinch=null;return}
  if(touchMode==='aim'&&e.type==='pointerup'&&G.targeting&&G.me&&G.me.alive&&G.state==='play'){touchPoint(e);const id=G.targeting,[wx,wy]=aimPoint(id);
    if(G.me.cds[id]>0)errMsg(t('notReady'));else if(doCast(id,wx,wy))G.targeting=null}
  touchMode=null;G.mouseIn=false;
}
cv.addEventListener('pointerup',touchEnd);cv.addEventListener('pointercancel',touchEnd);

/* On a phone: go full screen and sideways when a game starts (where the browser allows it). */
function goFullscreen(){if(!TOUCH)return;const d=document.documentElement;try{const p=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):null;
  if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}}

cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('contextmenu',e=>{if(e.target===cv)e.preventDefault()});
cv.addEventListener('mousemove',e=>{G.mx=e.clientX;G.my=e.clientY;G.mouseIn=true;
  if(G.rmb&&G.me&&G.me.alive&&G.state==='play'){const now=performance.now();if(!isClient()||now-lastDragSend>60){lastDragSend=now;const[wx,wy]=toWorld(G.mx,G.my);doMove(wx,wy)}}});
cv.addEventListener('mouseleave',()=>G.mouseIn=false);
cv.addEventListener('mousedown',e=>{
  audio();G.mx=e.clientX;G.my=e.clientY;const me=G.me;if(!me||G.paused)return;
  if(e.button===2){if(G.targeting){G.targeting=null;return}
    if(me.alive&&(G.state==='play'||G.state==='roundEnd')){const[wx,wy]=toWorld(G.mx,G.my);doMove(wx,wy);G.rmb=true;G.moveMark={x:wx,y:wy,t:.6}}}
  else if(e.button===0&&G.targeting){const id=G.targeting,[wx,wy]=aimPoint(id);
    if(me.cds[id]>0){errMsg(t('notReady'));return}
    if(doCast(id,wx,wy)&&!e.shiftKey)G.targeting=null}
});
addEventListener('mouseup',e=>{if(e.button===2)G.rmb=false});
addEventListener('keydown',e=>{if(e.key==='Alt'){e.preventDefault();G.showNames=true}});
addEventListener('keyup',e=>{if(e.key==='Alt')G.showNames=false});
addEventListener('blur',()=>{G.showNames=false;G.rmb=false});
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
  audio();
  if(e.code==='F10'||(e.code==='Escape'&&!G.targeting)||e.code==='KeyP'){e.preventDefault();if(!G.demo&&G.state!=='over')togglePause();return}
  if(e.code==='Escape'){G.targeting=null;return}
  if(e.code==='Space'&&canFF()){e.preventDefault();if(!e.repeat)G.ff=!G.ff;return}
  const id=KEYMAP[e.code];if(id&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();trySpell(id,false)}
});

/* Online games cannot be paused (the others keep playing), so the menu just opens on top. */
function togglePause(){
  const open=$('pause').classList.contains('hidden');
  $('pause').classList.toggle('hidden',!open);
  $('pauseTxt').textContent=NET.inGame?t('pauseOnline'):t('pauseTxt');
  G.paused=open&&!NET.inGame;
}
function refreshLangUI(){
  $('btnSound').textContent=`${t('sound')}: ${muted?t('off'):t('on')}`;
  document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('on',b.dataset.lang===CUR));
  if(G.me&&!G.demo){buildCard();if(G.state==='shop')renderShop()}
  if($('charPick'))buildCharPicker();
}
$('btnMenu').onclick=()=>{if(!G.demo&&G.state!=='over')togglePause()};
$('btnResume').onclick=togglePause;
$('btnQuit').onclick=toMenu;
$('btnSound').onclick=()=>{setMuted(!muted);refreshLangUI()};
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
$('inQual').value=QUALITY.mode;$('inQual').onchange=()=>{QUALITY.mode=$('inQual').value;try{localStorage.setItem('nuff_q',QUALITY.mode)}catch(e){}setQualityLevel(QUALITY.mode==='auto'?2:+QUALITY.mode)};
$('in3d').checked=G.use3d;$('in3d').onchange=()=>{G.use3d=$('in3d').checked;try{localStorage.setItem('nuff_3d',G.use3d?'1':'0')}catch(e){}buildCharPicker()};
$('btnStart').onclick=()=>{audio();goFullscreen();const name=readSettings();hideMenu();newGame([{name,char:G.myChar}],Math.max(1,+$('inBots').value),{allRandom:G.allRandom});track('game-vs-computer');track('champion-'+G.me.char)};
$('btnReady').onclick=()=>{
  if(G.state!=='shop')return;
  if(isClient()){netSend({t:'ready'});NET.readySent=true}else readyUp(G.me);
};
$('btnAgain').onclick=toMenu;
$('btnFF').onclick=e=>{e.currentTarget.blur();if(canFF())G.ff=!G.ff};
function toMenu(){
  if(typeof netCleanup==='function')netCleanup();
  G.paused=false;
  hideRoundStats();G.statsShown=false;
  G.ff=false;document.documentElement.classList.remove('ingame');
  ['pause','shop','over','console','board','tip','btnFF'].forEach(id=>$(id).classList.add('hidden'));
  $('menu').classList.remove('hidden');$('log').innerHTML='';startDemo();
}

/* Remember the menu choices between visits. */
try{const o=JSON.parse(localStorage.getItem('nuff_opts')||'null');if(o){$('inName').value=o.name;if(o.gm)$('inGold').value=o.gm;$('inDiff').value=o.d;$('inRounds').value=o.r;$('inQuick').checked=!!o.q2;$('inAllRandom').checked=!!o.ar}}catch(e){}

/* Your chosen character, remembered between visits. */
G.myChar=(()=>{try{const c=localStorage.getItem('nuff_char');if(CHARS[c]||c==='random')return c}catch(e){}return 'random'})();
