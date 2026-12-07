'use strict';
/* Nuff Arena – Mus, tangentbord och menyer */

/* ---------------- Inmatning ---------------- */
function trySpell(id,fromButton){
  const me=G.me;if(!me||G.state!=='play'||G.paused)return;
  if(!me.alive)return;
  if(!me.spells[id]){errMsg('Du har inte lärt dig den besvärjelsen ännu.');return}
  if(me.cds[id]>0){errMsg('Besvärjelsen är inte redo ännu.');return}
  if(SPELLS[id].self){cast(me,id);return}
  if(G.quick&&!fromButton){const[wx,wy]=toWorld(G.mx,G.my);cast(me,id,wx,wy);G.targeting=null}
  else G.targeting=id;
}
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('contextmenu',e=>{if(e.target===cv)e.preventDefault()});
cv.addEventListener('mousemove',e=>{G.mx=e.clientX;G.my=e.clientY;if(G.rmb&&G.me&&G.me.alive&&G.state==='play'){const[wx,wy]=toWorld(G.mx,G.my);G.me.tx=wx;G.me.ty=wy}});
cv.addEventListener('mousedown',e=>{
  audio();G.mx=e.clientX;G.my=e.clientY;const me=G.me;if(!me||G.paused)return;const[wx,wy]=toWorld(G.mx,G.my);
  if(e.button===2){if(G.targeting){G.targeting=null;return}if(me.alive&&(G.state==='play'||G.state==='roundEnd')){me.tx=wx;me.ty=wy;G.rmb=true;G.moveMark={x:wx,y:wy,t:.6}}}
  else if(e.button===0&&G.targeting){const id=G.targeting;if(cast(me,id,wx,wy)){if(!e.shiftKey)G.targeting=null}else if(me.cds[id]>0)errMsg('Besvärjelsen är inte redo ännu.')}
});
addEventListener('mouseup',e=>{if(e.button===2)G.rmb=false});
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;
  audio();
  if(e.code==='F10'||(e.code==='Escape'&&!G.targeting)||e.code==='KeyP'){e.preventDefault();if(!G.demo&&G.state!=='over')togglePause();return}
  if(e.code==='Escape'){G.targeting=null;return}
  const id=KEYMAP[e.code];if(id&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();trySpell(id,false)}
});
function togglePause(){G.paused=!G.paused;$('pause').classList.toggle('hidden',!G.paused)}
$('btnMenu').onclick=()=>{if(!G.demo&&G.state!=='over')togglePause()};
$('btnResume').onclick=togglePause;
$('btnQuit').onclick=()=>{G.paused=false;$('pause').classList.add('hidden');$('shop').classList.add('hidden');toMenu()};
$('btnSound').onclick=()=>{muted=!muted;$('btnSound').textContent='Ljud: '+(muted?'Av':'På')};
$('btnStart').onclick=()=>{audio();$('menu').classList.add('hidden');$('console').classList.remove('hidden');$('board').classList.remove('hidden');newGame()};
$('btnReady').onclick=()=>{if(G.state==='shop')startRound()};
$('btnAgain').onclick=()=>{$('over').classList.add('hidden');toMenu()};
function toMenu(){$('menu').classList.remove('hidden');$('console').classList.add('hidden');$('board').classList.add('hidden');$('tip').classList.add('hidden');$('log').innerHTML='';startDemo()}
try{const o=JSON.parse(localStorage.getItem('wa_opts')||'null');if(o){$('inName').value=o.name;$('inBots').value=o.n;$('inDiff').value=o.d;$('inRounds').value=o.r;$('inQuick').checked=o.q}}catch(e){}
