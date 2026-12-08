'use strict';
/* Nuff Arena – Onlinespel (peer-to-peer, gratis)

   How it works:
   - One player hosts. Their browser runs the whole game (rules, bots, physics).
   - Friends join with a 5-letter room code. Their browsers send only what they do
     (move here, cast that spell, buy, ready) and show what the host sends back.
   - The host sends a snapshot 20 times per second, plus a list of effects (bangs,
     sounds, texts) that happened since the last one. Clients smooth between snapshots.
   - Browsers connect directly to each other with WebRTC through the free PeerJS service,
     which is only used to find each other. No game server of our own is needed.
   - If a player leaves mid-game, a computer player takes over their wizard.

   For testing on one computer, open the page with ?local in the address: tabs in the
   same browser then talk to each other without the internet. */

const PEER_PREFIX='nuffarena-v1-';
const PEERJS_URL='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const SNAP_RATE=1/20;
const CODE_CHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PT=['fire','homing','grav','sheep','barrel','swap','chicken','hex'];
const PCOL={fire:'#ff8a1a',homing:'#c070ff',grav:'#7a3cff',sheep:'#ffffff',barrel:'#c08040',swap:'#ffe27a',chicken:'#ffcf5a'};
const cleanChar=c=>CHARS[c]||c==='random'?c:'random';
const MAX_PLAYERS=COLORS.length;

/* ---------- Local test transport (BroadcastChannel), same shape as the PeerJS API we use ---------- */
class Emitter{constructor(){this.h={}}on(e,f){(this.h[e]=this.h[e]||[]).push(f);return this}emit(e,...a){(this.h[e]||[]).forEach(f=>{try{f(...a)}catch(err){console.error(err)}})}}
class LocalConn extends Emitter{
  constructor(peer,remote,cid){super();this.peer=peer;this.remote=remote;this.cid=cid;this.open=false}
  send(d){if(this.open)this.peer.bc.postMessage({k:'data',to:this.remote,from:this.peer.id,cid:this.cid,d})}
  close(){if(!this.open)return;this.open=false;this.peer.bc.postMessage({k:'close',to:this.remote,from:this.peer.id,cid:this.cid});this.emit('close')}
}
class LocalPeer extends Emitter{
  constructor(id){super();this.id=id||'p'+Math.random().toString(36).slice(2,10);this.conns={};this.bc=new BroadcastChannel('nuff-local-net');
    this.bc.onmessage=e=>this._msg(e.data);setTimeout(()=>this.emit('open',this.id),20)}
  _msg(m){
    if(m.k==='probe'&&m.to===this.id){this.bc.postMessage({k:'here',to:m.from,from:this.id,cid:m.cid});return}
    if(m.to!==this.id)return;
    const c=this.conns[m.cid];
    if(m.k==='connect'){const nc=new LocalConn(this,m.from,m.cid);nc.open=true;this.conns[m.cid]=nc;this.bc.postMessage({k:'accept',to:m.from,from:this.id,cid:m.cid});this.emit('connection',nc);setTimeout(()=>nc.emit('open'),0)}
    else if(m.k==='accept'&&c){clearTimeout(c._timer);c.open=true;c.emit('open')}
    else if(m.k==='data'&&c)c.emit('data',m.d);
    else if(m.k==='close'&&c){c.open=false;delete this.conns[m.cid];c.emit('close')}
  }
  connect(id){const cid=Math.random().toString(36).slice(2);const c=new LocalConn(this,id,cid);this.conns[cid]=c;
    this.bc.postMessage({k:'connect',to:id,from:this.id,cid});
    c._timer=setTimeout(()=>{if(!c.open)this.emit('error',{type:'peer-unavailable'})},1500);return c}
  destroy(){for(const k in this.conns)this.conns[k].close();this.bc.close()}
}

function loadPeerLib(){
  return new Promise((res,rej)=>{
    if(new URLSearchParams(location.search).has('local')){window.NuffPeer=LocalPeer;return res()}
    if(window.Peer){window.NuffPeer=window.Peer;return res()}
    const s=document.createElement('script');s.src=PEERJS_URL;
    s.onload=()=>{window.NuffPeer=window.Peer;res()};s.onerror=()=>rej(new Error('lib'));document.head.appendChild(s);
  });
}
const makeCode=()=>Array.from({length:5},()=>CODE_CHARS[Math.random()*CODE_CHARS.length|0]).join('');
const cleanName=n=>String(n||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,18)||t('defName');
function safeSend(conn,msg){try{if(conn&&conn.open)conn.send(msg)}catch(e){console.warn(e)}}
function netSend(msg){safeSend(NET.conn,msg)}

/* ---------- Menu tabs & lobby UI ---------- */
let menuTab='solo';
function setTab(tab){
  if(NET.role)return; // locked while in a room
  menuTab=tab;
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  $('paneSolo').classList.toggle('hidden',tab!=='solo');$('paneHost').classList.toggle('hidden',tab!=='host');$('paneJoin').classList.toggle('hidden',tab!=='join');
  document.querySelectorAll('.opt').forEach(el=>el.classList.toggle('hidden',tab==='join'));
}
function lockTabs(on){$('tabs').classList.toggle('locked',on)}
function status(which,txt){$(which).textContent=txt||''}
function renderList(el,list){
  $(el).innerHTML=list.map((p,i)=>`<div><span class="sw" style="background:${COLORS[i%COLORS.length][1]}"></span>${esc(p.name)} <i>– ${esc(cleanChar(p.char)==='random'?t('randomName'):charName(cleanChar(p.char)))}</i>${p.host?` <i>(${t('host')})</i>`:''}</div>`).join('');
}

/* ---------- Host ---------- */
async function hostCreate(tries=0){
  status('hostStatus',t('connecting'));$('btnHost').disabled=true;
  try{await loadPeerLib()}catch(e){status('hostStatus',t('libErr'));$('btnHost').disabled=false;return}
  const code=makeCode();
  NET.role='host';NET.inGame=false;NET.lobby=[];NET.code=code;lockTabs(true);
  const peer=new NuffPeer(PEER_PREFIX+code,{debug:0});NET.peer=peer;
  peer.on('open',()=>{track('online-room-created');status('hostStatus','');$('roomCode').textContent=code;$('hostIdle').classList.add('hidden');$('hostRoom').classList.remove('hidden');hostBroadcastLobby()});
  peer.on('error',e=>{
    if(e.type==='unavailable-id'&&tries<3){netCleanup();hostCreate(tries+1);return}
    if(NET.role==='host'&&!NET.inGame)status('hostStatus',t('netErr',e.type||e));
  });
  peer.on('connection',conn=>{
    conn.on('data',d=>hostOnData(conn,d));
    conn.on('close',()=>hostOnClose(conn));
    conn.on('error',()=>hostOnClose(conn));
  });
}
function hostLobbyList(){return[{name:cleanName($('inName').value),char:G.myChar,host:true},...NET.lobby.map(l=>({name:l.name,char:l.char}))]}
function hostBroadcastLobby(){
  const list=hostLobbyList();renderList('hostList',list);
  for(const l of NET.lobby)safeSend(l.conn,{t:'lobby',list});
}
function hostOnData(conn,d){
  if(!d||typeof d!=='object')return;
  if(d.t==='hello'){
    if(NET.inGame){safeSend(conn,{t:'deny',why:'started'});setTimeout(()=>conn.close(),300);return}
    if(NET.lobby.length+1>=MAX_PLAYERS){safeSend(conn,{t:'deny',why:'full'});setTimeout(()=>conn.close(),300);return}
    const ex=NET.lobby.find(l=>l.conn===conn);if(ex){ex.name=cleanName(d.name);ex.char=cleanChar(d.char)}else NET.lobby.push({conn,name:cleanName(d.name),char:cleanChar(d.char)});
    hostBroadcastLobby();return;
  }
  if(!NET.inGame)return;
  const p=G.players.find(q=>q.conn===conn);if(!p)return;
  if(d.t==='in'){
    if(!p.alive)return;
    const x=+d.x,y=+d.y,ok=Number.isFinite(x)&&Number.isFinite(y);
    if(d.k==='move'&&ok){p.tx=clamp(x,-R0-300,R0+300);p.ty=clamp(y,-R0-300,R0+300)}
    else if(d.k==='cast'&&(ORDER.includes(d.id)||d.id===uniqOf(p)||d.id==='melee')){if(d.id==='melee'||SPELLS[d.id].self)cast(p,d.id);else if(ok)cast(p,d.id,x,y)}
  }else if(d.t==='buy')buy(p,d.id);
  else if(d.t==='buyItem')buyItem(p,d.id);
  else if(d.t==='sellItem')sellItem(p,+d.slot);
  else if(d.t==='ready')readyUp(p);
}
function hostOnClose(conn){
  if(NET.role!=='host')return;
  const li=NET.lobby.findIndex(l=>l.conn===conn);
  if(!NET.inGame){if(li>=0){NET.lobby.splice(li,1);hostBroadcastLobby()}return}
  const p=G.players.find(q=>q.conn===conn);
  if(p&&!p.isBot){p.isBot=true;p.remote=false;p.conn=null;E('log','left',p.id);checkReady()}
}
function hostStart(){
  const name=readSettings();
  const humans=[{name,char:G.myChar},...NET.lobby.filter(l=>l.conn.open).map(l=>({name:l.name,conn:l.conn,char:l.char}))];
  const bots=Math.min(+$('inBots').value,MAX_PLAYERS-humans.length);
  if(humans.length+bots<2){status('hostStatus',t('needTwo'));return}
  NET.inGame=true;NET.ev=[];NET.acc=0;
  hideMenu();newGame(humans,bots,{allRandom:G.allRandom});track('online-game-started');track('online-players-'+humans.length);track('champion-'+G.me.char);
  const roster=G.players.map(q=>[q.id,q.name,q.color,q.isBot?1:0,q.char]);
  for(const p of G.players)if(p.conn)safeSend(p.conn,{t:'start',you:p.id,mr:G.maxRounds,roster});
  sendSnap();
}
function snapshot(){
  return{t:'s',st:G.state,tm:+G.timer.toFixed(2),rd:G.round,mr:G.maxRounds,rt:+G.roundTime.toFixed(2),R:+G.R.toFixed(1),mp:[THEME_ORDER.indexOf(G.map.theme),SHAPES.indexOf(G.map.shape)],
    p:G.players.map(p=>[p.id,R1(p.x),R1(p.y),Math.round(p.hp*10)/10,p.alive?1:0,p.face,p.cast>0?+p.cast.toFixed(2):0,p.shield>0?+p.shield.toFixed(2):0,
      p.dash?1:0,p.moving?1:0,p.inLava?1:0,p.hitFlash>0?1:0,p.kills,p.wins,p.deaths,p.points,p.gold,
      spellsOf(p).map(id=>p.spells[id]),ORDER.map(id=>p.cds[id]>0?+p.cds[id].toFixed(2):0),G.ready.has(p.id)?1:0,p.isBot?1:0,R1(p.kx),R1(p.ky),
      p.sheep>0?+p.sheep.toFixed(2):0,R1(p.air),p.uniqUsed?1:0,+(p.ang||0).toFixed(2),p.swing?+p.swingT.toFixed(2):0,p.meleeCd>0?+p.meleeCd.toFixed(2):0,p.items.map(id=>ITEM_ORDER.indexOf(id)),p.maxhp,R1(p.dmgTotal),p.rs?[R1(p.rs.dmg),R1(p.rs.taken),R1(p.rs.haz),R1(p.rs.maxHit),p.rs.kills,p.rs.dmgPts,p.rs.pts,p.rs.win,p.rs.place,p.rs.gold,p.rs.gBounty,p.rs.gBehind]:0,p.hex>0?+p.hex.toFixed(2):0,p.stun>0?+p.stun.toFixed(2):0,p.crown?1:0]),
    pr:G.projs.map(q=>[PT.indexOf(q.type),R1(q.x),R1(q.y),R1(q.vx),R1(q.vy),q.r,q.rad||0]),
    tr:G.traps.map(q=>[R1(q.x),R1(q.y),q.arm>0?0:1]),
    m:G.meteors.map(m=>[R1(m.x),R1(m.y),+m.t.toFixed(2),m.d,m.r,+m.ang.toFixed(2),m.bell?1:0]),
    ev:NET.ev};
}
function sendSnap(){const s=snapshot();NET.ev=[];for(const p of G.players)if(p.conn)safeSend(p.conn,s)}
function netTick(dt){NET.acc+=dt;if(NET.acc<SNAP_RATE)return;NET.acc=0;sendSnap()}

/* ---------- Client ---------- */
async function joinRoom(){
  const code=$('inCode').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(code.length!==5){status('joinStatus',t('badCode'));return}
  status('joinStatus',t('connecting'));$('btnJoin').disabled=true;
  try{await loadPeerLib()}catch(e){status('joinStatus',t('libErr'));$('btnJoin').disabled=false;return}
  NET.role='client';NET.inGame=false;lockTabs(true);
  const peer=new NuffPeer(undefined,{debug:0});NET.peer=peer;
  peer.on('open',()=>{
    const c=peer.connect(PEER_PREFIX+code,{reliable:true,serialization:'json'});NET.conn=c;
    c.on('open',()=>{track('online-joined');status('joinStatus','');c.send({t:'hello',name:cleanName($('inName').value),char:G.myChar,v:1});
      $('joinBtns').classList.add('hidden');$('joinIdle').classList.add('hidden');$('joinRoom').classList.remove('hidden')});
    c.on('data',clientOnData);
    c.on('close',hostLost);
  });
  peer.on('error',e=>{
    if(NET.inGame){hostLost();return}
    const msg=e.type==='peer-unavailable'?t('noRoom'):t('netErr',e.type||e);
    netCleanup();status('joinStatus',msg);
  });
}
function clientOnData(d){
  if(!d||typeof d!=='object')return;
  if(d.t==='lobby')renderList('joinList',d.list||[]);
  else if(d.t==='deny'){const why=d.why==='full'?t('full'):t('started');netCleanup();status('joinStatus',why)}
  else if(d.t==='start')clientStart(d);
  else if(d.t==='s'&&NET.inGame)applySnap(d);
}
function clientStart(d){
  readSettings();
  G.demo=false;G.maxRounds=d.mr;G.round=0;G.parts=[];clearArena();
  G.players=d.roster.map(([id,name,color,bot,ch])=>{const p=makePlayer(id,cleanName(name),!!bot,cleanChar(ch));p.color=/^#[0-9a-f]{6}$/i.test(color)?color:'#888888';return p});
  G.me=byId(d.you);G.state='wait';NET.inGame=true;NET.shopKey='';
  hideMenu();$('log').innerHTML='';showGameUI();buildCard();
  if(G.me&&G.me.char!==G.myChar)logLine(t('fateGave',`<span style="color:#ff9ad8">${esc(charName(G.me.char))}</span>`));
}
function applySnap(s){
  const prev=G.state,me=G.me,prevGold=me?me.gold:0;
  G.state=s.st;G.timer=s.tm;G.round=s.rd;G.maxRounds=s.mr;G.roundTime=s.rt;G.R=s.R;
  if(s.mp){const th=THEME_ORDER[s.mp[0]]||'lava',sh=SHAPES[s.mp[1]]||'circle';if(th!==G.map.theme||sh!==G.map.shape){G.map={theme:th,shape:sh};themeAssets(th)}}
  for(const a of s.p){
    const p=byId(a[0]);if(!p)continue;
    const wasAlive=p.alive;
    p.nx=a[1];p.ny=a[2];
    if(!wasAlive&&a[4]||hyp(p.x-a[1],p.y-a[2])>120){p.x=p.px=a[1];p.y=p.py=a[2]}
    p.hp=a[3];p.alive=!!a[4];p.face=a[5];if(a[6]>p.cast)p.cast=a[6];p.shield=a[7];p.dash=a[8]?{}:null;p.moving=!!a[9];p.inLava=!!a[10];
    if(a[11])p.hitFlash=Math.max(p.hitFlash,.12);
    p.kills=a[12];p.wins=a[13];p.deaths=a[14];p.points=a[15];p.gold=a[16];
    ORDER.forEach((id,i)=>{p.spells[id]=a[17][i];p.cds[id]=a[18][i]});p.spells[uniqOf(p)]=a[17][8];p.ready=!!a[19];p.isBot=!!a[20];p.kx=a[21];p.ky=a[22];
    p.sheep=a[23];p.air=a[24];p.uniqUsed=!!a[25];p.ang=a[26];p.swingT=a[27]||0;p.meleeCd=a[28]||0;p.items=(a[29]||[]).map(i=>ITEM_ORDER[i]).filter(Boolean);p.maxhp=a[30]||p.maxhp;p.dmgTotal=a[31]||0;if(a[32]){const r=a[32];p.rs={dmg:r[0],taken:r[1],haz:r[2],maxHit:r[3],kills:r[4],dmgPts:r[5],pts:r[6],win:r[7],place:r[8],gold:r[9]||0,gBounty:r[10]||0,gBehind:r[11]||0}}p.hex=a[33]||0;p.stun=a[34]||0;p.crown=!!a[35];
  }
  // missiles: replace and keep moving them locally between snapshots
  G.projs=s.pr.map(q=>({type:PT[q[0]],x:q[1],y:q[2],px:q[1],py:q[2],vx:q[3],vy:q[4],r:q[5],rad:q[6],col:PCOL[PT[q[0]]]||'#ff8a1a'}));
  G.traps=(s.tr||[]).map(q=>({x:q[0],y:q[1],arm:q[2]?0:1}));
  G.meteors=s.m.map(m=>({x:m[0],y:m[1],t:m[2],d:m[3],r:m[4],ang:m[5],bell:m[6]}));
  for(const e of s.ev){const f=FX[e[0]];if(f&&Object.prototype.hasOwnProperty.call(FX,e[0]))try{f(...e.slice(1))}catch(err){}}
  // screens that follow the game state
  if(G.state==='shop'){
    if(prev!=='shop'){NET.readySent=false;NET.shopKey='';showShop()}
    if(me&&me.gold<prevGold&&prev==='shop')sfx('coin');
    const key=me?me.gold+'|'+ORDER.map(id=>me.spells[id]).join('')+'|'+me.items.join(','):'';
    if(key!==NET.shopKey){NET.shopKey=key;renderShop()}
  }else if(prev==='shop')hideShop();
  if(G.state==='roundEnd'&&G.timer<ROUND_END_TIME-1.4&&!G.statsShown){G.statsShown=true;showRoundStats()}
  if(G.state!=='roundEnd'&&G.statsShown){G.statsShown=false;hideRoundStats()}
  if(G.state==='over'&&prev!=='over')gameOver();
}
/* Between snapshots: glide everyone toward their latest known position. */
function clientStep(dt){
  const k=1-Math.exp(-dt*18);
  for(const p of G.players){
    if(!p.alive)continue;
    p.x+=(p.nx-p.x)*k;p.y+=(p.ny-p.y)*k;
    p.cast-=dt;p.hitFlash-=dt;p.shield-=dt;if(p.sheep>0)p.sheep-=dt;if(p.swingT>0)p.swingT-=dt;if(p.meleeCd>0)p.meleeCd-=dt;
    for(const id in p.cds)if(p.cds[id]>0)p.cds[id]-=dt;
  }
  for(const q of G.projs){q.x+=q.vx*dt;q.y+=q.vy*dt}
  for(const m of G.meteors)m.t-=dt;
  if(G.state==='shop'||G.state==='countdown'||G.state==='roundEnd')G.timer-=dt;
  if(G.state==='play')G.roundTime+=dt;
  if(G.me&&!G.me.alive)G.targeting=null;
}
function hostLost(){
  if(NET.role!=='client')return;
  const was=NET.inGame;netCleanup();
  if(was&&G.state!=='over'){announce(t('hostLeft'));setTimeout(()=>{if(!NET.role&&!G.demo)toMenu()},2500)}
  else if(!was)status('joinStatus',t('hostLeft'));
}

/* ---------- Leaving ---------- */
function netCleanup(){
  try{if(NET.peer)NET.peer.destroy()}catch(e){}
  Object.assign(NET,{role:null,inGame:false,ev:[],peer:null,conn:null,lobby:[],acc:0,shopKey:'',readySent:false});
  lockTabs(false);
  $('hostIdle').classList.remove('hidden');$('hostRoom').classList.add('hidden');$('btnHost').disabled=false;
  $('joinIdle').classList.remove('hidden');$('joinBtns').classList.remove('hidden');$('joinRoom').classList.add('hidden');$('btnJoin').disabled=false;
  status('hostStatus','');status('joinStatus','');
}

/* ---------- Wiring ---------- */
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
$('btnHost').onclick=()=>{audio();hostCreate()};
$('btnHostStart').onclick=()=>{audio();goFullscreen();hostStart()};
$('btnJoin').onclick=()=>{audio();goFullscreen();joinRoom()};
$('inCode').addEventListener('keydown',e=>{if(e.key==='Enter')joinRoom()});
$('inCode').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase()});
$('btnLeaveHost').onclick=netCleanup;$('btnLeaveJoin').onclick=netCleanup;
$('inName').addEventListener('change',lobbyChanged);
function lobbyChanged(){if(NET.role==='host'&&!NET.inGame)hostBroadcastLobby();else if(NET.role==='client'&&!NET.inGame)netSend({t:'hello',name:cleanName($('inName').value),char:G.myChar,v:1})}
/* (spell levels are validated by buy() on the host) */
$('btnCopy').onclick=()=>{
  const url=location.origin+location.pathname+'?join='+NET.code+(new URLSearchParams(location.search).has('local')?'&local':'');
  (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>status('hostStatus',t('copied')),()=>status('hostStatus',url));
};
/* A shared link like ?join=ABCDE opens the join tab with the code filled in. */
(()=>{const c=new URLSearchParams(location.search).get('join');if(c){$('inCode').value=c.toUpperCase().slice(0,5);setTab('join')}})();
