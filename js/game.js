'use strict';
/* Nuff Arena – Spelregler: rundor, skada, besvärjelser och simulering.
   In an online game only the host runs this code; the other players receive snapshots (see net.js). */

const R1=Math.round;
const randChar=()=>CHAR_ORDER[Math.random()*CHAR_ORDER.length|0];
const NO_CD_SPELL=id=>SPELLS[id]&&SPELLS[id].uniq;

/* ---------------- Rundor ---------------- */
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function readSettings(){
  const name=($('inName').value.trim()||t('defName')).slice(0,18);
  G.diff=+$('inDiff').value;G.maxRounds=+$('inRounds').value;G.quick=$('inQuick').checked;
  G.allRandom=$('inAllRandom').checked;G.goldMode=$('inGold').value==='classic'?'classic':'catchup';
  try{localStorage.setItem('nuff_opts',JSON.stringify({name,n:+$('inBots').value,d:G.diff,r:G.maxRounds,q2:G.quick,ar:G.allRandom,gm:G.goldMode}))}catch(e){}
  return name;
}
/* Atmosphere per theme: embers, snow, fireflies, star sparkles or blowing sand. */
function ambient(dt,TH,vx0,vx1,vy0,vy1){
  const x=rand(vx0,vx1),y=rand(vy0,vy1+120);
  switch(TH.amb){
    case'ember':if(Math.random()<dt*26&&sdArena(x,y)<-10)part({x,y,z:0,vx:rand(-12,12),vy:rand(-6,6),vz:rand(35,80),size:rand(1.4,2.6),col:Math.random()<.6?'#ffb040':'#ff6a1a',life:rand(1.4,2.8)});break;
    case'snow':if(Math.random()<dt*40)part({x,y:y-60,z:rand(120,220),vx:rand(10,30),vy:rand(-5,5),vz:-rand(25,45),size:rand(1.2,2.4),col:'rgba(255,255,255,.85)',add:false,shrink:false,life:rand(3,5)});break;
    case'firefly':if(Math.random()<dt*10)part({x,y,z:rand(10,60),vx:rand(-20,20),vy:rand(-15,15),vz:rand(-6,6),size:rand(1.6,2.6),col:'#d6ff5a',life:rand(2,4),shrink:false});break;
    case'sparkle':if(Math.random()<dt*22&&sdArena(x,y)<-10)part({x,y,z:rand(0,40),vz:rand(4,14),size:rand(1,2.2),col:Math.random()<.5?'#d0b0ff':'#ffffff',life:rand(.8,1.8)});break;
    case'dust':if(Math.random()<dt*28)part({x:x-120,y,z:rand(2,40),vx:rand(70,130),vy:rand(-8,8),vz:rand(-3,3),size:rand(2,4),col:'rgba(230,200,140,.45)',add:false,shrink:false,life:rand(1.5,3)});break;
  }
}
const newRS=()=>({dmg:0,taken:0,haz:0,maxHit:0,kills:0,dmgPts:0,pts:0,win:0,place:0,gold:0,gBounty:0,gBehind:0});
const giveGold=(p,n)=>{p.gold+=n;if(p.rs)p.rs.gold+=n};
function clearArena(){G.projs=[];G.meteors=[];G.traps=[];G.corpses=[];G.bolts=[];G.flashes=[];G.scorch=[];G.texts=[];G.R=R0;G.roundTime=0;G.targeting=null;G.moveMark=null}
/* humans: [{name, conn?}] – the first one is you. */
/* Every champion appears at most once (until there are more players than champions).
   Players who picked one keep it if it is still free; everyone else gets a random free one.
   With allRandom, everybody is rolled. */
function newGame(humans,bots,opts={}){
  G.demo=false;G.players=[];
  const taken=new Set(),pool=shuffled(CHAR_ORDER);
  const free=()=>{const c=pool.find(x=>!taken.has(x))||randChar();taken.add(c);return c};
  const chars=humans.map(h=>(!opts.allRandom&&CHARS[h.char]&&!taken.has(h.char))?(taken.add(h.char),h.char):null);
  humans.forEach((h,i)=>{const c=chars[i]||free();const p=makePlayer(i,h.name,false,c);p.rolled=c!==h.char;p.conn=h.conn||null;p.remote=!!h.conn;G.players.push(p)});
  G.me=G.players[0];
  const names=shuffled(t('botNames'));
  for(let i=0;i<bots&&G.players.length<COLORS.length;i++)G.players.push(makePlayer(G.players.length,names[i%names.length],true,free()));
  G.round=0;G.parts=[];clearArena();
  $('log').innerHTML='';showGameUI();buildCard();openShop();
  if(G.me.rolled)logLine(t('fateGave',`<span style="color:#ff9ad8">${esc(charName(G.me.char))}</span>`));
}
function startDemo(){
  G.demo=true;G.me=null;G.players=[];G.diff=1;
  const names=shuffled(t('botNames'));
  const chars=shuffled(CHAR_ORDER);
  for(let i=0;i<6;i++){const p=makePlayer(i,names[i],true,chars[i]);ORDER.forEach(id=>p.spells[id]=Math.random()<.6?1+(Math.random()*3|0):p.spells[id]);G.players.push(p)}
  startRound();G.state='play';
}
function openShop(){
  G.round++;G.state='shop';G.timer=G.round===1?30:20;G.targeting=null;G.ready=new Set();
  for(const p of G.players)if(p.isBot)botBuy(p);
  showShop();
}
function buy(p,id){
  if(G.state!=='shop'||!ORDER.includes(id))return false;
  const l=p.spells[id];if(l>=MAX_LVL)return false;const pr=price(id,l);if(p.gold<pr)return false;
  p.gold-=pr;p.spells[id]++;return true;
}
function buyItem(p,id){
  if(G.state!=='shop'||!ITEM_ORDER.includes(id)||p.items.length>=ITEM_SLOTS||p.gold<ITEMS[id].cost)return false;
  p.gold-=ITEMS[id].cost;p.items.push(id);p.maxhp=maxHpOf(p);p.hp=p.maxhp;return true;
}
function sellItem(p,slot){
  if(G.state!=='shop'||!(slot>=0&&slot<p.items.length))return false;
  const id=p.items.splice(slot,1)[0];p.gold+=Math.floor(ITEMS[id].cost/2);p.maxhp=maxHpOf(p);p.hp=p.maxhp;return true;
}
function readyUp(p){if(G.state!=='shop')return;G.ready.add(p.id);checkReady()}
function checkReady(){if(G.state==='shop'&&G.players.every(q=>q.isBot||G.ready.has(q.id)))startRound()}
/* After you fall in a game against computer players you can fast forward the rest of the round. */
function canFF(){return !NET.role&&!G.demo&&!!G.me&&!G.me.alive&&G.state==='play'&&G.players.filter(p=>p.alive).length>1}
function startRound(){
  hideShop();clearArena();
  if(!G.demo)G.map=pickMap(G.round);else G.map={theme:'lava',shape:SHAPES[Math.random()*SHAPES.length|0]};
  G.R=G.R0=arenaStart(G.players.length);G.sudden=false;G.ff=false;themeAssets(G.map.theme);
  // catch-up mode: the points leader wears a crown and carries a bounty
  {const by=[...G.players].sort((a,b)=>b.points-a.points);for(const p of G.players)p.crown=false;
    if(G.goldMode==='catchup'&&!G.demo&&by[0]&&by[0].points>0&&(!by[1]||by[0].points>by[1].points))by[0].crown=true}
  const n=G.players.length,off=rand(0,TAU);
  G.players.forEach((p,i)=>{const a=off+i/n*TAU,[sx,sy]=spawnPoint(a);p.maxhp=maxHpOf(p);p.rs=newRS();Object.assign(p,{x:sx,y:sy,kx:0,ky:0,vx:0,vy:0,tx:null,ty:null,hp:p.maxhp,alive:true,
    wvx:0,wvy:0,px:undefined,py:undefined,cds:{},shield:0,dash:null,lastHitBy:null,lastHitTime:-99,cast:0,hitFlash:0,lavaAcc:0,sheep:0,leap:null,air:0,swing:null,swingT:0,meleeCd:0,frozen:0,hex:0,stun:0,face:Math.cos(a)>0?-1:1});if(UNIQ_PER==='round')p.uniqUsed=false;p.fs=p.face;p.ai.tgt=null;p.ai.wt=0});
  if(G.demo){G.state='play';return}
  G.state='countdown';G.timer=3.99;E('ann','round',G.round,THEME_ORDER.indexOf(G.map.theme));E('sfx','tick');
}
function endRound(){
  for(const p of G.players)p.rs=p.rs||newRS();
  const alive=G.players.filter(p=>p.alive).sort((a,b)=>b.hp-a.hp),timeUp=alive.length>1;
  // time ran out: the survivor with the most health wins, an even split is a draw
  const w=!timeUp?alive[0]||null:(Math.round(alive[0].hp)>Math.round(alive[1].hp)?alive[0]:null);
  G.state='roundEnd';G.timer=G.demo?2:ROUND_END_TIME;G.targeting=null;G.ff=false;
  if(G.demo)return;
  if(w){w.wins++;w.points+=2;giveGold(w,GOLDR.win);w.rs.win=1;w.rs.pts+=2;w.rs.place=1;E('ann','win',w.id,timeUp?1:0);E('log','win',w.id,G.round)}
  else E('ann','draw',timeUp?1:0);
  // damage turns into points
  for(const p of G.players){const dp=Math.floor(p.rs.dmg/DMG_PER_POINT);p.rs.dmgPts=dp;p.rs.pts+=dp;p.points+=dp}
  for(const p of G.players)giveGold(p,GOLDR.round);
  // catch-up: the further behind the leader on points, the more extra gold (up to GOLDR.behindMax)
  if(G.goldMode==='catchup'){const lead=Math.max(...G.players.map(p=>p.points));
    if(lead>0)for(const p of G.players){const b=Math.round(GOLDR.behindMax*(lead-p.points)/lead);if(b>0){giveGold(p,b);p.rs.gBehind=b}}}
}
function gameOver(){
  if(!G.demo)track('game-finished');
  G.state='over';hideShop();
  const list=[...G.players].sort((a,b)=>b.points-a.points||b.wins-a.wins||b.kills-a.kills);
  $('overTitle').textContent=list[0]===G.me?t('overWin'):t('overOther',list[0].name);
  $('overT').innerHTML=`<tr><th>${t('thPlayer')}</th><th>${t('thPoints')}</th><th>${t('thWins')}</th><th>${t('thKills')}</th><th>${t('thDmg')}</th><th>${t('thDeaths')}</th></tr>`+
    list.map(p=>`<tr><td>${tag(p)}${p===G.me?' '+t('you'):''}</td><td>${p.points}</td><td>${p.wins}</td><td>${p.kills}</td><td>${Math.round(p.dmgTotal||0)}</td><td>${p.deaths}</td></tr>`).join('');
  $('over').classList.remove('hidden');if(list[0]===G.me)sfx('win');
}
function botBuy(p){
  if(p.items.length<ITEM_SLOTS&&Math.random()<.5){const id=ITEM_ORDER[Math.random()*ITEM_ORDER.length|0];if(ITEMS[id].cost<=p.gold-2)buyItem(p,id)}
  for(let k=0;k<10;k++){
    const opts=ORDER.filter(id=>p.spells[id]<MAX_LVL&&price(id,p.spells[id])<=p.gold);if(!opts.length)break;
    const w=opts.map(id=>p.spells[id]===0?3:(id==='fireball'?2.2:1));let r=Math.random()*w.reduce((a,b)=>a+b),i=0;while(r>w[i]){r-=w[i];i++}
    const id=opts[i];p.gold-=price(id,p.spells[id]);p.spells[id]++;if(Math.random()<.2)break;
  }
}

/* ---------------- Skada & död ---------------- */
function damage(q,src,dmg,dx,dy,knock){
  if(!q.alive||q.leap)return;
  dmg*=charOf(q).armor||1; // the monk's thick robe
  q.hp-=dmg;q.hitFlash=.16;
  if(q.rs)q.rs.taken+=dmg;
  if(src&&src!==q&&src.rs){src.rs.dmg+=dmg;src.dmgTotal+=dmg;src.rs.maxHit=Math.max(src.rs.maxHit,dmg)}
  const mult=1+(1-Math.max(0,q.hp)/q.maxhp)*.9;
  const w=charOf(q).knock*(q.sheep>0?1.5:1)*(q.hex>0?SPELLS.hex.mul:1)*KNOCK_SCALE*(1-itemBonus(q,'apron','heavy'))*(src&&src!==q?1+itemBonus(src,'gloves','power'):1);q.kx+=dx*knock*mult*w;q.ky+=dy*knock*mult*w;
  if(knock*mult*w>300&&!G.demo)G.hitstop=Math.max(G.hitstop||0,.055); // a tiny freeze sells heavy hits
  const km=hyp(q.kx,q.ky);if(km>1300){q.kx*=1300/km;q.ky*=1300/km}
  if(src&&src!==q){q.lastHitBy=src;q.lastHitTime=G.time}
  E('dmg',q.id,R1(q.x),R1(q.y),R1(dmg));
  if(src&&src!==q&&src.alive&&nItem(src,'vamp')){const heal=Math.min(src.maxhp-src.hp,dmg*itemBonus(src,'vamp','steal'));
    if(heal>0){src.hp+=heal;src.healAcc=(src.healAcc||0)+heal;if(src.healAcc>=1){E('heal',R1(src.x),R1(src.y),Math.round(src.healAcc));src.healAcc=0}}}
  if(q.hp<=0)kill(q);
}
function kill(p){
  if(!p.alive)return;p.alive=false;p.hp=0;p.deaths++;p.dash=null;
  const k=(p.lastHitBy&&p.lastHitBy!==p&&G.time-p.lastHitTime<8)?p.lastHitBy:null;
  if(k){k.kills++;k.points+=1;giveGold(k,GOLDR.kill);if(p.crown&&G.goldMode==='catchup'){giveGold(k,GOLDR.bounty);if(k.rs)k.rs.gBounty+=GOLDR.bounty}if(k.rs){k.rs.kills++;k.rs.pts++}E('log','kill',k.id,p.id)}else E('log','lava',p.id);
  if(p.rs)p.rs.place=G.players.filter(q=>q.alive).length+1;
  E('killfx',R1(p.x),R1(p.y),p.color,p.char,p.face);E('scorch',R1(p.x),R1(p.y),30,.7);E('shake',8);E('sfx','death');E('ann','fallen',p.id);
}

/* ---------------- Kasta besvärjelser ---------------- */
function cast(p,id,tx,ty){
  if(id==='melee')return startShove(p);
  if(!p.alive||!p.spells[id]||p.cds[id]>0||p.dash||p.leap||p.sheep>0||p.swing||p.frozen>0||p.stun>0||G.state!=='play')return false;
  const S=SPELLS[id];
  if(S.uniq){if(p.uniqUsed||uniqOf(p)!==id)return false;p.uniqUsed=true}
  else p.cds[id]=sv(p,id,'cd')*cdMul(p,id);
  p.cast=.28;
  if(tx==null){tx=p.x+p.face;ty=p.y}
  let dx=tx-p.x,dy=ty-p.y;const dl=hyp(dx,dy)||1;dx/=dl;dy/=dl;
  if(Math.abs(dx)>.08)p.face=dx>0?1:-1;
  p.ang=Math.atan2(dy,dx);
  switch(id){
    case'fireball':{const sp=SPELLS.fireball.speed;
      G.projs.push({type:'fire',x:p.x+dx*20,y:p.y+dy*20,vx:dx*sp,vy:dy*sp,life:SPELLS.fireball.range/sp,r:9,owner:p,dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock'),col:'#ff8a1a'});E('sfx','fire');break}
    case'lightning':{const L=sv(p,id,'range');let best=null,bt=L;
      for(const q of G.players){if(q===p||!q.alive)continue;const rx=q.x-p.x,ry=q.y-p.y,along=rx*dx+ry*dy;if(along<0||along>L+q.r)continue;if(Math.abs(rx*dy-ry*dx)<q.r+7&&along<bt){bt=along;best=q}}
      const ex=p.x+dx*bt,ey=p.y+dy*bt;E('flash',R1((p.x+ex)/2),R1((p.y+ey)/2),'#7ec8ff',R1(bt*.6+60),.25);E('bolt',jagged(p.x+dx*12,p.y+dy*12,ex,ey));
      if(best){if(best.shield>0){E('bolt',jagged(ex,ey,p.x,p.y));damage(p,best,sv(p,id,'dmg'),-dx,-dy,sv(p,id,'knock'));E('sfx','reflect')}
        else damage(best,p,sv(p,id,'dmg'),dx,dy,sv(p,id,'knock'));E('burst',R1(ex),R1(ey),20,14,['#e8f6ff','#7ec8ff'],200,4,.35)}
      E('sfx','zap');break}
    case'homing':{let tg=null,bd=1e9;for(const q of G.players){if(q===p||!q.alive)continue;const d=hyp(q.x-tx,q.y-ty);if(d<bd){bd=d;tg=q}}
      const sp=sv(p,id,'speed');G.projs.push({type:'homing',x:p.x+dx*20,y:p.y+dy*20,vx:dx*sp,vy:dy*sp,speed:sp,target:tg,turn:2.6,life:5,r:10,owner:p,dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock'),col:'#c070ff'});E('sfx','fire');break}
    case'meteor':{const R=SPELLS.meteor.range;let mx=tx,my=ty;if(dl>R){mx=p.x+dx*R;my=p.y+dy*R}
      G.meteors.push({x:mx,y:my,t:SPELLS.meteor.delay,d:SPELLS.meteor.delay,owner:p,dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock'),r:sv(p,id,'radius'),ang:rand(-.6,.6)});E('sfx','meteor');break}
    case'teleport':{const R=sv(p,id,'range');let nx=tx,ny=ty;if(dl>R){nx=p.x+dx*R;ny=p.y+dy*R}
      const tp=(x,y)=>{E('burst',R1(x),R1(y),20,24,['#9fd0ff','#5fa8ff','#ffffff'],160,4,.5);E('ring',R1(x),R1(y),'#7ec8ff',30,.4)};
      tp(p.x,p.y);p.x=p.px=nx;p.y=p.py=ny;p.tx=null;p.kx*=.35;p.ky*=.35;tp(p.x,p.y);E('flash',R1(p.x),R1(p.y),'#5fa8ff',90,.4);E('sfx','tele');break}
    case'shield':p.shield=sv(p,id,'dur');E('sfx','shield');break;
    case'thrust':{p.dash={dx,dy,t:sv(p,id,'range')/DASH_SPEED,hit:[],dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock')*(charOf(p).thrustKnock||1)};p.tx=null;p.kx*=.3;p.ky*=.3;E('sfx','dash');break}
    /* ---- unique spells, one per character ---- */
    case'sheep':G.projs.push({type:'sheep',x:p.x+dx*20,y:p.y+dy*20,vx:dx*S.speed,vy:dy*S.speed,life:S.range/S.speed,r:10,owner:p,dmg:S.dmg,dur:S.dur,col:'#ffffff'});E('sfx','baa');break;
    case'whirl':{for(const q of G.players){if(q===p||!q.alive||q.leap)continue;const ex=q.x-p.x,ey=q.y-p.y,d=hyp(ex,ey)||1;
        if(d<S.radius+q.r){const f=1-d/(S.radius+q.r)*.35;damage(q,p,S.dmg*f,ex/d,ey/d,S.knock*f)}}
      E('whirl',R1(p.x),R1(p.y),S.radius);E('shake',7);E('sfx','swish');break}
    case'barrel':G.projs.push({type:'barrel',x:p.x+dx*26,y:p.y+dy*26,vx:dx*S.speed,vy:dy*S.speed,life:S.life,r:18,owner:p,dmg:S.dmg,knock:S.knock,hit:[],col:'#c08040'});E('sfx','thud');break;
    case'flop':{let fx=tx,fy=ty;if(dl>S.range){fx=p.x+dx*S.range;fy=p.y+dy*S.range}
      p.leap={t:0,d:.72,sx:p.x,sy:p.y,tx:fx,ty:fy};p.tx=null;p.kx=p.ky=0;E('sfx','jump');break}
    case'gust':{const ang=Math.atan2(dy,dx),half=.62,inCone=(x,y,reach)=>{const ex=x-p.x,ey=y-p.y,d=hyp(ex,ey);if(d>reach||d<1)return 0;let da=Math.atan2(ey,ex)-ang;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;return Math.abs(da)<half?d:0};
      for(const q of G.players){if(q===p||!q.alive||q.leap)continue;const d=inCone(q.x,q.y,S.range+q.r);if(!d)continue;
        let nx=dx+(q.x-p.x)/d,ny=dy+(q.y-p.y)/d;const nl=hyp(nx,ny)||1;const f=1-d/(S.range+q.r)*.4;damage(q,p,S.dmg,nx/nl,ny/nl,S.knock*f)}
      G.projs=G.projs.filter(pr=>{if(pr.owner===p||pr.type==='grav'||!inCone(pr.x,pr.y,S.range))return true;E('burst',R1(pr.x),R1(pr.y),16,8,['#cfe8ff','#ffffff'],120,3,.3);return false});
      E('gust',R1(p.x),R1(p.y),+ang.toFixed(2),S.range);E('sfx','whoosh');break}
    case'swap':G.projs.push({type:'swap',x:p.x+dx*20,y:p.y+dy*20,vx:dx*S.speed,vy:dy*S.speed,life:S.range/S.speed,r:10,owner:p,dmg:S.dmg,col:'#ffe27a'});E('sfx','tele');break;
    case'cushion':{let cx=tx,cy=ty;if(dl>S.range){cx=p.x+dx*S.range;cy=p.y+dy*S.range}
      G.traps.push({x:cx,y:cy,owner:p,arm:.6,dmg:S.dmg,knock:S.knock});E('sfx','squeak');break}
    case'hex':G.projs.push({type:'hex',x:p.x+dx*20,y:p.y+dy*20,vx:dx*S.speed,vy:dy*S.speed,life:S.range/S.speed,r:10,owner:p,dmg:S.dmg,dur:S.dur,col:'#7dff6a'});E('sfx','cackle');break;
    case'bell':{let bx=tx,by=ty;if(dl>S.range){bx=p.x+dx*S.range;by=p.y+dy*S.range}
      G.meteors.push({x:bx,y:by,t:S.delay,d:S.delay,owner:p,dmg:S.dmg,knock:S.knock,r:S.radius,ang:0,bell:1});E('sfx','squeak');break}
    case'chicken':G.projs.push({type:'chicken',x:p.x+dx*22,y:p.y+dy*22,vx:dx*S.speed,vy:dy*S.speed,speed:S.speed,life:7,r:9,owner:p,pecks:S.pecks,dmg:S.dmg,knock:S.knock,peckT:0,col:'#ffcf5a',target:null});E('sfx','cluck');break;
    case'gravity':{const sp=SPELLS.gravity.speed;G.projs.push({type:'grav',x:p.x+dx*24,y:p.y+dy*24,vx:dx*sp,vy:dy*sp,life:sv(p,id,'life'),r:13,pull:sv(p,id,'pull'),rad:SPELLS.gravity.radius,owner:p});E('sfx','grav');break}
  }
  return true;
}

/* ---------------- Uppdatering ---------------- */
function update(dt){
  G.time+=dt;G.shake=Math.max(0,G.shake-dt*30);
  // effects that every player animates on their own screen
  for(let i=G.parts.length-1;i>=0;i--){const q=G.parts[i];q.life-=dt;if(q.life<=0){G.parts.splice(i,1);continue}
    q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vz-=q.g*dt;if(q.z<0){q.z=0;q.vz*=-.3;q.vx*=.7;q.vy*=.7}}
  for(let i=G.texts.length-1;i>=0;i--){const tx=G.texts[i];tx.life-=dt;tx.z+=40*dt;if(tx.life<=0)G.texts.splice(i,1)}
  for(let i=G.bolts.length-1;i>=0;i--){G.bolts[i].life-=dt;if(G.bolts[i].life<=0)G.bolts.splice(i,1)}
  for(const s of G.scorch)s.a=Math.max(.25,s.a-dt*.02);
  for(let i=G.flashes.length-1;i>=0;i--){G.flashes[i].life-=dt;if(G.flashes[i].life<=0)G.flashes.splice(i,1)}
  // lava life around the camera: bubbles popping and embers drifting up
  const vx0=-CAM.cx/CAM.s,vx1=(VW-CAM.cx)/CAM.s,vy0=-CAM.cy/(CAM.s*P),vy1=(VH-CAM.cy)/(CAM.s*P),TH=theme();
  if(Math.random()<dt*30){const x=rand(vx0,vx1),y=rand(vy0,vy1);if(sdArena(x,y)<-18)part({x,y,size:rand(3,7),col:'#ffcf5a',life:rand(.5,1),bubble:1,add:true})}
  ambient(dt,TH,vx0,vx1,vy0,vy1);
  for(let i=G.corpses.length-1;i>=0;i--){const cp=G.corpses[i];cp.t+=dt;if(Math.random()<dt*30)part({x:cp.x+rand(-12,12),y:cp.y+rand(-5,5),z:rand(0,10),vz:rand(40,90),size:rand(3,7),col:Math.random()<.5?'#ff8a1a':'#ffd24a',life:.6});if(cp.t>1.4)G.corpses.splice(i,1)}
  if(G.moveMark){G.moveMark.t-=dt;if(G.moveMark.t<=0)G.moveMark=null}
  // remember last positions so the renderer can interpolate between steps
  const fe=1-Math.exp(-dt*16);
  for(const p of G.players){p.px=p.x;p.py=p.y;p.fs+=(p.face-p.fs)*fe}
  for(const q of G.projs){q.px=q.x;q.py=q.y}

  if(isClient()){clientStep(dt);cosmetics(dt);return}

  switch(G.state){
    case'shop':G.timer-=dt;if(G.timer<=0)startRound();break;
    case'countdown':{const before=Math.ceil(G.timer);G.timer-=dt;const after=Math.ceil(G.timer);
      if(after!==before&&after>0){E('ann','count',after);E('sfx','tick')}
      if(G.timer<=0){G.state='play';E('ann','go');E('sfx','go')}
      for(const p of G.players)p.cast=Math.max(0,p.cast-dt);break}
    case'play':case'roundEnd':
      world(dt);
      if(G.state==='play'){
        G.roundTime+=dt;
        const sd=G.roundTime>=SUDDEN_AT;
        if(sd&&!G.sudden){G.sudden=true;E('ann','sudden');E('sfx','boom');E('shake',6)}
        if(G.roundTime>12){const min=sd?SUDDEN_RMIN:RMIN,rate=sd?SUDDEN_RATE:theme().shrink*(G.R0-RMIN)/(480-RMIN);if(G.R>min)G.R=Math.max(min,G.R-rate*dt)}
        if(G.players.filter(p=>p.alive).length<=1||G.roundTime>=ROUND_LIMIT)endRound();
      }else{G.timer-=dt;if(!G.demo&&G.timer<ROUND_END_TIME-1.4&&!G.statsShown){G.statsShown=true;showRoundStats()}
        if(G.timer<=0){G.statsShown=false;hideRoundStats();if(G.demo)startRound();else if(G.round>=G.maxRounds)gameOver();else openShop()}}
      break;
  }
  if(G.state==='play'||G.state==='roundEnd')cosmetics(dt);
  if(NET.role==='host'&&NET.inGame)netTick(dt);
}

/* Purely visual trails and sparks. Runs on every player's screen from the state it already knows,
   so none of it has to be sent over the network. */
function cosmetics(dt){
  for(const pr of G.projs){
    if(pr.type==='fire')part({x:pr.x+rand(-3,3),y:pr.y+rand(-3,3),z:16+rand(-3,3),vz:rand(0,20),size:rand(4,7),col:Math.random()<.5?'#ff9a2a':'#ffdd66',life:rand(.15,.35)});
    else if(pr.type==='homing')part({x:pr.x+rand(-4,4),y:pr.y+rand(-4,4),z:18,vz:rand(5,25),size:rand(3,6),col:Math.random()<.5?'#c070ff':'#ffffff',life:rand(.2,.5)});
    else if(pr.type==='grav'&&Math.random()<dt*100){const a=rand(0,TAU),rr=rand(40,pr.rad);part({x:pr.x+Math.cos(a)*rr,y:pr.y+Math.sin(a)*rr,z:rand(0,20),vx:-Math.cos(a)*rr*2,vy:-Math.sin(a)*rr*2,size:rand(2,4),col:'#a070ff',life:.45})}
  }
  for(const p of G.players){
    if(!p.alive)continue;
    if(p.dash&&Math.random()<dt*120)part({x:p.x,y:p.y,z:20,size:9,col:'#dcefff',life:.25});
    if(p.inLava&&G.state==='play'&&Math.random()<dt*30)part({x:p.x+rand(-12,12),y:p.y+rand(-6,6),z:rand(0,20),vz:rand(40,90),size:rand(3,6),col:Math.random()<.5?'#ff8a1a':'#ffd24a',life:.5});
    if(hyp(p.kx,p.ky)>230&&Math.random()<dt*45)part({x:p.x+rand(-8,8),y:p.y+rand(-5,5),z:2,vz:rand(10,30),size:rand(4,8),col:'rgba(70,60,50,.45)',add:false,shrink:false,life:rand(.4,.7)});
  }
  if(G.state==='play'&&G.roundTime>12&&G.R>RMIN&&Math.random()<dt*14){const[ex,ey]=edgeSample(),[nx,ny]=edgeNormal(ex,ey);
    part({x:ex,y:ey,z:2,vx:nx*30,vy:ny*30,vz:40,g:160,size:rand(3,6),col:'#3a2e24',add:false,life:.8,shrink:false});
    part({x:ex+nx*6,y:ey+ny*6,size:5,col:'#ffcf5a',life:.6,bubble:1})}
}

function melee(p,dt){
  p.meleeCd=(p.meleeCd||0)-dt;
  if(p.swing){ // charging up: a glowing ring shows it, then every foe close by gets shoved away
    const sw=p.swing;sw.t-=dt;p.swingT=Math.max(0,sw.t);
    if(sw.t<=0){p.swing=null;p.swingT=0;p.meleeCd=MELEE.cd;p.frozen=MELEE.recover;
      if(!p.leap&&p.sheep<=0){const rad=p.r+MELEE.reach+14;let hit=0;
        for(const q of G.players){if(q===p||!q.alive||q.leap)continue;const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy)||1;
          if(d<rad+q.r){damage(q,p,MELEE.dmg,dx/d,dy/d,MELEE.knock);hit++}}
        // a whiff costs a little health (never the last of it)
        if(!hit&&MELEE.miss>0){const loss=Math.min(MELEE.miss,Math.max(0,p.hp-1));if(loss>0){p.hp-=loss;p.hitFlash=.12;E('dmg',p.id,R1(p.x),R1(p.y),loss)}}
        E('shove',R1(p.x),R1(p.y),R1(rad),p.color,hit);E('sfx','smack')}}
    return;
  }
}
function startShove(p){
  if(!p.alive||p.meleeCd>0||p.swing||p.dash||p.leap||p.sheep>0||p.stun>0||G.state!=='play')return false;
  p.swing={t:MELEE.windup};p.swingT=MELEE.windup;p.cast=MELEE.windup;p.tx=null;p.wvx=p.wvy=0;E('sfx','squeak');return true;
}
function world(dt){
  const playing=G.state==='play';
  for(const p of G.players){
    if(!p.alive)continue;
    for(const k in p.cds)p.cds[k]-=dt;
    p.cast-=dt;p.hitFlash-=dt;p.shield-=dt;if(p.sheep>0)p.sheep-=dt;if(p.hex>0)p.hex-=dt;if(p.stun>0)p.stun-=dt;
    if(p.isBot&&playing)botAI(p,dt);
    if(playing)melee(p,dt);
    const ox=p.x,oy=p.y;
    if(p.leap){ // Giant's belly flop: fly in an arc, then land with a splash
      const L=p.leap;L.t+=dt;const f=Math.min(1,L.t/L.d);p.x=L.sx+(L.tx-L.sx)*f;p.y=L.sy+(L.ty-L.sy)*f;p.air=Math.sin(f*Math.PI)*95;p.wvx=p.wvy=0;
      if(f>=1){p.leap=null;p.air=0;const S=SPELLS.flop;
        for(const q of G.players){if(q===p||!q.alive||q.leap)continue;const ex=q.x-p.x,ey=q.y-p.y,d=hyp(ex,ey);
          if(d<S.radius+q.r){const k=1-d/(S.radius+q.r)*.4;let nx=ex/d,ny=ey/d;if(!(d>1)){const a=rand(0,TAU);nx=Math.cos(a);ny=Math.sin(a)}damage(q,p,S.dmg*k,nx,ny,S.knock*k)}}
        const lx=R1(p.x),ly=R1(p.y);E('explode',lx,ly,'#a9b47e',true);E('burst',lx,ly,4,30,['#4a3a30','#6a5a40'],280,6,1,400);E('scorch',lx,ly,60,.7);E('ring',lx,ly,'#e0d0a0',S.radius,.5);E('shake',16);E('sfx','boom')}
    }else if(p.dash){
      const D=p.dash;D.t-=dt;p.wvx=p.wvy=0;p.x+=D.dx*DASH_SPEED*dt;p.y+=D.dy*DASH_SPEED*dt;
      for(const q of G.players){if(q===p||!q.alive||D.hit.includes(q))continue;if(hyp(q.x-p.x,q.y-p.y)<p.r+q.r+6){D.hit.push(q);
        if(q.shield>0){damage(p,q,D.dmg,-D.dx,-D.dy,D.knock);p.dash=null;E('sfx','reflect');break}
        damage(q,p,D.dmg,D.dx,D.dy,D.knock);E('burst',R1(q.x),R1(q.y),20,14,['#ffffff','#cfe8ff'],180,4,.4);E('shake',5);E('sfx','hit')}}
      if(p.dash&&D.t<=0)p.dash=null;
    }else{
      // Walking: ease toward the wanted velocity so starts and stops feel smooth, and slow down near the target.
      let wx=0,wy=0;
      if(p.frozen>0)p.frozen-=dt;
      if(p.swing||p.frozen>0||p.stun>0){p.wvx=p.wvy=0} // frozen by the Shove (a new move order waits until it ends)
      else if(p.tx!=null){const dx=p.tx-p.x,dy=p.ty-p.y,d=hyp(dx,dy);if(d<2.5){p.tx=null}else{const k=Math.min(1,d/16);wx=dx/d*k;wy=dy/d*k}}
      const ease=1-Math.exp(-dt*20);const spd=SPEED*charOf(p).speed*(1+itemBonus(p,'boots','speed'))*(p.sheep>0?.75:1)*(p.inLava?theme().slow:1);p.wvx+=(wx*spd-p.wvx)*ease;p.wvy+=(wy*spd-p.wvy)*ease;
      const km=hyp(p.kx,p.ky),ctrl=clamp(1-km/340,.2,1);
      p.x+=(p.wvx*ctrl+p.kx)*dt;p.y+=(p.wvy*ctrl+p.ky)*dt;
      p.moving=hyp(p.wvx,p.wvy)>30;if(Math.abs(p.wvx)>25&&p.cast<=0)p.face=p.wvx>0?1:-1;
      if(p.moving&&p.cast<=0)p.ang=Math.atan2(p.wvy,p.wvx);
    }
    const dec=Math.exp(-KNOCK_FRICTION*theme().friction*dt);p.kx*=dec;p.ky*=dec;
    const r=hyp(p.x,p.y);if(r>R0+240){p.x*=(R0+240)/r;p.y*=(R0+240)/r;p.kx*=.5;p.ky*=.5}
    p.inLava=sdArena(p.x,p.y)<-4&&!p.leap;
    const ch=charOf(p);
    const rg=(ch.regen||0)+ITEMS.heart.regen*nItem(p,'heart');if(!p.inLava&&playing&&rg&&p.hp<p.maxhp)p.hp=Math.min(p.maxhp,p.hp+rg*dt);
    if(p.inLava&&playing){const ld=theme().dps*(ch.lavaMul||1)*(1-itemBonus(p,'scale','hazard'))*dt;p.hp-=ld;p.lavaAcc+=ld;if(p.rs)p.rs.haz+=ld;
      if(p.lavaAcc>=4){E('lava',R1(p.x),R1(p.y),R1(p.lavaAcc));p.lavaAcc=0;if(p===G.me)sfx('lava')}
      if(p.hp<=0)kill(p)}
    p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt;
  }
  // push overlapping warlocks apart
  const al=G.players.filter(p=>p.alive);
  for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){const a=al[i],b=al[j],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);const rr=a.r+b.r;if(d<rr&&d>.01){const o=(rr-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o}}
  // missiles
  for(let i=G.projs.length-1;i>=0;i--){
    const pr=G.projs[i];
    if(pr.type==='homing'&&pr.target&&pr.target.alive){const want=Math.atan2(pr.target.y-pr.y,pr.target.x-pr.x);let a=Math.atan2(pr.vy,pr.vx);let da=want-a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;a+=clamp(da,-pr.turn*dt,pr.turn*dt);pr.vx=Math.cos(a)*pr.speed;pr.vy=Math.sin(a)*pr.speed}
    if(pr.type==='chicken'){ // hunts the nearest foe and pecks them along
      let tg=null,bd=1e9;for(const q of G.players){if(!q.alive||q===pr.owner||q.leap)continue;const d=hyp(q.x-pr.x,q.y-pr.y);if(d<bd){bd=d;tg=q}}
      if(tg){const want=Math.atan2(tg.y-pr.y,tg.x-pr.x);let a=Math.atan2(pr.vy,pr.vx),da=want-a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;a+=clamp(da,-7*dt,7*dt);pr.vx=Math.cos(a)*pr.speed;pr.vy=Math.sin(a)*pr.speed}
      pr.peckT-=dt;
      if(tg&&bd<tg.r+10&&pr.peckT<=0){const l=bd||1;damage(tg,pr.owner,pr.dmg,(tg.x-pr.x)/l,(tg.y-pr.y)/l,pr.knock);pr.peckT=.4;pr.pecks--;
        E('burst',R1(pr.x),R1(pr.y),18,8,['#ffffff','#ffcf5a'],110,3,.4);E('sfx','cluck')}
    }
    pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;
    if(pr.type==='chicken'){if(pr.life<=0||pr.pecks<=0){E('burst',R1(pr.x),R1(pr.y),12,16,['#ffffff','#ffe9a0','#ff4a3a'],150,4,.6);E('sfx','cluck');G.projs.splice(i,1)}continue}
    if(pr.type==='barrel'){ // rolls through everyone, hitting each wizard once
      for(const q of G.players){if(!q.alive||q===pr.owner||q.leap||pr.hit.includes(q.id))continue;
        if(hyp(q.x-pr.x,q.y-pr.y)<q.r+pr.r){
          if(q.shield>0){pr.owner=q;pr.vx=-pr.vx;pr.vy=-pr.vy;pr.hit=[];E('sfx','reflect');break}
          const vl=hyp(pr.vx,pr.vy)||1;pr.hit.push(q.id);damage(q,pr.owner,pr.dmg,pr.vx/vl,pr.vy/vl,pr.knock);
          E('burst',R1(pr.x),R1(pr.y),10,14,['#8a5a30','#c08040'],170,4,.5);E('shake',5);E('sfx','thud')}}
      if(pr.life<=0){E('burst',R1(pr.x),R1(pr.y),10,26,['#8a5a30','#c08040','#e8d0a0'],200,5,.8,300);E('sfx','thud');G.projs.splice(i,1)}
      continue;
    }
    if(pr.type==='grav'){
      if(playing)for(const q of G.players){if(!q.alive||q===pr.owner)continue;const dx=pr.x-q.x,dy=pr.y-q.y,d=hyp(dx,dy);
        if(d<pr.rad&&d>4){const f=pr.pull*(1-d/pr.rad*.4)*dt*2.2;q.kx+=dx/d*f;q.ky+=dy/d*f;q.lastHitBy=pr.owner;q.lastHitTime=G.time}}
      if(pr.life<=0){E('burst',R1(pr.x),R1(pr.y),18,30,['#a070ff','#3a1070','#ffffff'],220,5,.5);G.projs.splice(i,1)}
      continue;
    }
    if(pr.life<=0){E('burst',R1(pr.x),R1(pr.y),16,8,[pr.col,'#555555'],80,3,.35);G.projs.splice(i,1);continue}
    let gone=false;
    for(const q of G.players){
      if(!q.alive||q===pr.owner||q.leap)continue;
      if(hyp(q.x-pr.x,q.y-pr.y)<q.r+pr.r){
        if(q.shield>0){const o=pr.owner;pr.owner=q;const sp=hyp(pr.vx,pr.vy);
          if(o&&o.alive){const l=hyp(o.x-pr.x,o.y-pr.y)||1;pr.vx=(o.x-pr.x)/l*sp;pr.vy=(o.y-pr.y)/l*sp;if(pr.type==='homing')pr.target=o}else{pr.vx=-pr.vx;pr.vy=-pr.vy}
          pr.life=Math.max(pr.life,1.5);E('burst',R1(pr.x),R1(pr.y),18,12,['#6ff6ff','#ffffff'],160,3,.3);E('sfx','reflect');break}
        const vl=hyp(pr.vx,pr.vy)||1;
        if(pr.type==='sheep'){damage(q,pr.owner,pr.dmg,pr.vx/vl,pr.vy/vl,60);if(q.alive){q.sheep=pr.dur;q.dash=null;E('poof',R1(q.x),R1(q.y));E('sfx','baa')}}
        else if(pr.type==='hex'){damage(q,pr.owner,pr.dmg,pr.vx/vl,pr.vy/vl,80);if(q.alive){q.hex=pr.dur;E('hexfx',R1(q.x),R1(q.y));E('sfx','cackle')}}
        else if(pr.type==='swap'){const o=pr.owner;damage(q,o,pr.dmg,0,0,0);
          if(o&&o.alive&&q.alive){E('swapfx',R1(o.x),R1(o.y),R1(q.x),R1(q.y));const ox=o.x,oy=o.y;o.x=o.px=q.x;o.y=o.py=q.y;q.x=q.px=ox;q.y=q.py=oy;o.kx=o.ky=0;o.tx=q.tx=null;E('sfx','tele')}}
        else{damage(q,pr.owner,pr.dmg,pr.vx/vl,pr.vy/vl,pr.knock);E('explode',R1(pr.x),R1(pr.y),pr.col,false);E('shake',4);E('sfx','hit')}
        gone=true;break;
      }
    }
    if(gone)G.projs.splice(i,1);
  }
  // missile against missile
  for(let i=0;i<G.projs.length;i++)for(let j=i+1;j<G.projs.length;j++){const a=G.projs[i],b=G.projs[j];
    if(a.dead||b.dead||a.type==='grav'||b.type==='grav'||a.type==='barrel'||b.type==='barrel'||a.owner===b.owner)continue;
    if(hyp(a.x-b.x,a.y-b.y)<a.r+b.r){a.dead=b.dead=true;E('explode',R1((a.x+b.x)/2),R1((a.y+b.y)/2),a.col,false);E('sfx','hit')}}
  if(G.projs.some(p=>p.dead))G.projs=G.projs.filter(p=>!p.dead);
  // whoopee cushions: armed after a moment, launch whoever steps on them
  for(let i=G.traps.length-1;i>=0;i--){const tr=G.traps[i];if(tr.arm>0){tr.arm-=dt;continue}
    for(const q of G.players){if(!q.alive||q===tr.owner||q.leap)continue;if(hyp(q.x-tr.x,q.y-tr.y)>q.r+13)continue;
      const[ox,oy]=edgeNormal(q.x,q.y);let nx=(q.x-tr.x)*.04+ox,ny=(q.y-tr.y)*.04+oy;const nl=hyp(nx,ny)||1;
      damage(q,tr.owner,tr.dmg,nx/nl,ny/nl,tr.knock);E('fart',R1(tr.x),R1(tr.y));E('shake',8);G.traps.splice(i,1);break}}
  // meteors
  for(let i=G.meteors.length-1;i>=0;i--){const m=G.meteors[i];m.t-=dt;if(m.t>0)continue;
    for(const q of G.players){if(!q.alive||q===m.owner||q.leap)continue;const dx=q.x-m.x,dy=q.y-m.y,d=hyp(dx,dy);
      if(d<m.r+q.r){const f=1-d/(m.r+q.r)*.45;let nx=dx/d,ny=dy/d;if(!(d>1)){const a=rand(0,TAU);nx=Math.cos(a);ny=Math.sin(a)}damage(q,m.owner,m.dmg*f,nx,ny,m.knock*f);
        if(m.bell&&q.alive){q.stun=SPELLS.bell.stun;q.swing=null;q.swingT=0;q.dash=null}}}
    const mx=R1(m.x),my=R1(m.y);
    if(m.bell){E('bellfx',mx,my,m.r);E('shake',10);E('sfx','bell');G.meteors.splice(i,1);continue}
    E('explode',mx,my,'#ff4a1a',true);E('burst',mx,my,4,30,['#4a3a30','#2a201a'],260,5,1,400);
    E('scorch',mx,my,R1(m.r*.8),.8);E('ring',mx,my,'#ffb040',m.r,.45);E('shake',14);E('sfx','boom');G.meteors.splice(i,1)}
}
