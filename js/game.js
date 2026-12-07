'use strict';
/* Nuff Arena – Spelregler: rundor, skada, besvärjelser och simulering */

/* ---------------- Rundor ---------------- */
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function newGame(){
  const n=+$('inBots').value,name=($('inName').value.trim()||t('defName')).slice(0,18);
  G.diff=+$('inDiff').value;G.maxRounds=+$('inRounds').value;G.quick=$('inQuick').checked;G.demo=false;
  try{localStorage.setItem('nuff_opts',JSON.stringify({name,n,d:G.diff,r:G.maxRounds,q:G.quick}))}catch(e){}
  G.players=[];G.me=makePlayer(0,name,false);G.players.push(G.me);
  const names=shuffled(t('botNames'));
  for(let i=1;i<=n;i++)G.players.push(makePlayer(i,names[i-1],true));
  G.round=0;G.projs=[];G.meteors=[];G.bolts=[];G.flashes=[];G.scorch=[];G.texts=[];G.parts=[];G.R=R0;G.roundTime=0;
  $('log').innerHTML='';buildCard();openShop();
}
function startDemo(){
  G.demo=true;G.me=null;G.players=[];G.diff=1;
  const names=shuffled(t('botNames'));
  for(let i=0;i<6;i++){const p=makePlayer(i,names[i],true);ORDER.forEach(id=>p.spells[id]=Math.random()<.6?1+(Math.random()*3|0):p.spells[id]);G.players.push(p)}
  startRound();G.state='play';
}
function openShop(){
  G.round++;G.state='shop';G.timer=G.round===1?30:20;G.targeting=null;
  for(const p of G.players)if(p.isBot)botBuy(p);
  $('shopRound').textContent=t('roundOf',G.round,G.maxRounds);
  $('shop').classList.remove('hidden');renderShop();
}
function startRound(){
  $('shop').classList.add('hidden');
  G.R=R0;G.roundTime=0;G.projs=[];G.meteors=[];G.bolts=[];G.flashes=[];G.scorch=[];G.texts=[];G.targeting=null;G.moveMark=null;
  const n=G.players.length,off=rand(0,TAU);
  G.players.forEach((p,i)=>{const a=off+i/n*TAU;Object.assign(p,{x:Math.cos(a)*R0*.62,y:Math.sin(a)*R0*.62,kx:0,ky:0,vx:0,vy:0,tx:null,ty:null,hp:p.maxhp,alive:true,
    wvx:0,wvy:0,px:undefined,py:undefined,cds:{},shield:0,dash:null,lastHitBy:null,lastHitTime:-99,cast:0,hitFlash:0,lavaAcc:0,face:Math.cos(a)>0?-1:1});p.ai.tgt=null;p.ai.wt=0});
  if(G.demo){G.state='play';return}
  G.state='countdown';G.timer=3.99;announce(t('roundAnn',G.round));sfx('tick');
}
function endRound(){
  const alive=G.players.filter(p=>p.alive),w=alive[0]||null;G.state='roundEnd';G.timer=G.demo?2:3.6;G.targeting=null;
  if(G.demo)return;
  if(w){w.wins++;w.points+=2;w.gold+=6;announce(w===G.me?t('youWin'):t('otherWin',w.name));log(`${t('logWin',tag(w),G.round)} <span style="color:#ffd54a">${t('pts')}</span>`)}
  else announce(t('draw'));
  for(const p of G.players)p.gold+=8;
  sfx(w===G.me?'win':'go');
}
function gameOver(){
  G.state='over';
  const list=[...G.players].sort((a,b)=>b.points-a.points||b.wins-a.wins||b.kills-a.kills);
  $('overTitle').textContent=list[0]===G.me?t('overWin'):t('overOther',list[0].name);
  $('overT').innerHTML=`<tr><th>${t('thPlayer')}</th><th>${t('thPoints')}</th><th>${t('thWins')}</th><th>${t('thKills')}</th><th>${t('thDeaths')}</th></tr>`+
    list.map(p=>`<tr><td>${tag(p)}${p===G.me?' '+t('you'):''}</td><td>${p.points}</td><td>${p.wins}</td><td>${p.kills}</td><td>${p.deaths}</td></tr>`).join('');
  $('over').classList.remove('hidden');if(list[0]===G.me)sfx('win');
}
function botBuy(p){
  for(let k=0;k<10;k++){
    const opts=ORDER.filter(id=>p.spells[id]<3&&price(id,p.spells[id])<=p.gold);if(!opts.length)break;
    const w=opts.map(id=>p.spells[id]===0?3:(id==='fireball'?2.2:1));let r=Math.random()*w.reduce((a,b)=>a+b),i=0;while(r>w[i]){r-=w[i];i++}
    const id=opts[i];p.gold-=price(id,p.spells[id]);p.spells[id]++;if(Math.random()<.2)break;
  }
}

/* ---------------- Skada & död ---------------- */
function damage(q,src,dmg,dx,dy,knock){
  if(!q.alive)return;
  q.hp-=dmg;q.hitFlash=.16;
  const mult=1+(1-Math.max(0,q.hp)/q.maxhp)*.9;
  q.kx+=dx*knock*mult;q.ky+=dy*knock*mult;
  const km=hyp(q.kx,q.ky);if(km>1300){q.kx*=1300/km;q.ky*=1300/km}
  if(src&&src!==q){q.lastHitBy=src;q.lastHitTime=G.time}
  ftext(q.x,q.y,'-'+Math.round(dmg),q===G.me?'#ff5a5a':'#ffd27a');
  if(q.hp<=0)kill(q);
}
function kill(p){
  if(!p.alive)return;p.alive=false;p.hp=0;p.deaths++;p.dash=null;
  const k=(p.lastHitBy&&p.lastHitBy!==p&&G.time-p.lastHitTime<8)?p.lastHitBy:null;
  if(k){k.kills++;k.points+=1;k.gold+=4;log(t('logKill',tag(k),tag(p)))}else log(t('logLava',tag(p)));
  burst(p.x,p.y,20,40,[p.color,'#ffb030','#ff4a00','#fff1a0'],240,7,.9);
  for(let i=0;i<18;i++)part({x:p.x+rand(-14,14),y:p.y+rand(-8,8),z:rand(5,30),vz:rand(30,90),size:rand(10,20),col:'rgba(40,35,30,.5)',add:false,shrink:false,life:rand(.8,1.6)});
  G.scorch.push({x:p.x,y:p.y,r:30,a:.7});flash(p.x,p.y,'#ff7a20',160,.6);G.shake=Math.max(G.shake,8);sfx('death');
  if(p===G.me){G.targeting=null;announce(t('fallen'),true)}
}

/* ---------------- Kasta besvärjelser ---------------- */
function cast(p,id,tx,ty){
  if(!p.alive||!p.spells[id]||p.cds[id]>0||p.dash||G.state!=='play')return false;
  p.cds[id]=sv(p,id,'cd');p.cast=.28;
  if(tx==null){tx=p.x+p.face;ty=p.y}
  let dx=tx-p.x,dy=ty-p.y;const dl=hyp(dx,dy)||1;dx/=dl;dy/=dl;
  if(Math.abs(dx)>.08)p.face=dx>0?1:-1;
  switch(id){
    case'fireball':{const sp=SPELLS.fireball.speed;
      G.projs.push({type:'fire',x:p.x+dx*20,y:p.y+dy*20,vx:dx*sp,vy:dy*sp,life:SPELLS.fireball.range/sp,r:9,owner:p,dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock'),col:'#ff8a1a'});sfx('fire');break}
    case'lightning':{const L=sv(p,id,'range');let best=null,bt=L;
      for(const q of G.players){if(q===p||!q.alive)continue;const rx=q.x-p.x,ry=q.y-p.y,t=rx*dx+ry*dy;if(t<0||t>L+PR)continue;if(Math.abs(rx*dy-ry*dx)<PR+7&&t<bt){bt=t;best=q}}
      const ex=p.x+dx*bt,ey=p.y+dy*bt;flash((p.x+ex)/2,(p.y+ey)/2,'#7ec8ff',bt*.6+60,.25);G.bolts.push({pts:jagged(p.x+dx*12,p.y+dy*12,ex,ey),life:.25,ml:.25});
      if(best){if(best.shield>0){G.bolts.push({pts:jagged(ex,ey,p.x,p.y),life:.25,ml:.25});damage(p,best,sv(p,id,'dmg'),-dx,-dy,sv(p,id,'knock'));sfx('reflect')}
        else damage(best,p,sv(p,id,'dmg'),dx,dy,sv(p,id,'knock'));burst(ex,ey,20,14,['#e8f6ff','#7ec8ff'],200,4,.35)}
      sfx('zap');break}
    case'homing':{let tg=null,bd=1e9;for(const q of G.players){if(q===p||!q.alive)continue;const d=hyp(q.x-tx,q.y-ty);if(d<bd){bd=d;tg=q}}
      const sp=sv(p,id,'speed');G.projs.push({type:'homing',x:p.x+dx*20,y:p.y+dy*20,vx:dx*sp,vy:dy*sp,speed:sp,target:tg,turn:2.6,life:5,r:10,owner:p,dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock'),col:'#c070ff'});sfx('fire');break}
    case'meteor':{const R=SPELLS.meteor.range;let mx=tx,my=ty;if(dl>R){mx=p.x+dx*R;my=p.y+dy*R}
      G.meteors.push({x:mx,y:my,t:SPELLS.meteor.delay,d:SPELLS.meteor.delay,owner:p,dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock'),r:sv(p,id,'radius'),ang:rand(-.6,.6)});sfx('meteor');break}
    case'teleport':{const R=sv(p,id,'range');let nx=tx,ny=ty;if(dl>R){nx=p.x+dx*R;ny=p.y+dy*R}
      burst(p.x,p.y,20,24,['#9fd0ff','#5fa8ff','#fff'],160,4,.5);G.bolts.push({ring:1,x:p.x,y:p.y,life:.4,ml:.4,col:'#7ec8ff'});
      p.x=p.px=nx;p.y=p.py=ny;p.tx=null;p.kx*=.35;p.ky*=.35;burst(p.x,p.y,20,24,['#9fd0ff','#5fa8ff','#fff'],160,4,.5);G.bolts.push({ring:1,x:p.x,y:p.y,life:.4,ml:.4,col:'#7ec8ff'});flash(p.x,p.y,'#5fa8ff',90,.4);sfx('tele');break}
    case'shield':p.shield=sv(p,id,'dur');sfx('shield');break;
    case'thrust':{p.dash={dx,dy,t:sv(p,id,'range')/950,hit:[],dmg:sv(p,id,'dmg'),knock:sv(p,id,'knock')};p.tx=null;p.kx*=.3;p.ky*=.3;sfx('dash');break}
    case'gravity':{const sp=SPELLS.gravity.speed;G.projs.push({type:'grav',x:p.x+dx*24,y:p.y+dy*24,vx:dx*sp,vy:dy*sp,life:sv(p,id,'life'),r:13,pull:sv(p,id,'pull'),rad:SPELLS.gravity.radius,owner:p});sfx('grav');break}
  }
  return true;
}

/* ---------------- Uppdatering ---------------- */
function update(dt){
  G.time+=dt;G.shake=Math.max(0,G.shake-dt*30);
  // partiklar
  for(let i=G.parts.length-1;i>=0;i--){const q=G.parts[i];q.life-=dt;if(q.life<=0){G.parts.splice(i,1);continue}
    q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vz-=q.g*dt;if(q.z<0){q.z=0;q.vz*=-.3;q.vx*=.7;q.vy*=.7}}
  for(let i=G.texts.length-1;i>=0;i--){const t=G.texts[i];t.life-=dt;t.z+=40*dt;if(t.life<=0)G.texts.splice(i,1)}
  for(let i=G.bolts.length-1;i>=0;i--){G.bolts[i].life-=dt;if(G.bolts[i].life<=0)G.bolts.splice(i,1)}
  for(const s of G.scorch)s.a=Math.max(.25,s.a-dt*.02);
  for(let i=G.flashes.length-1;i>=0;i--){G.flashes[i].life-=dt;if(G.flashes[i].life<=0)G.flashes.splice(i,1)}
  // lavabubblor
  if(Math.random()<dt*40){const x=rand(-VW/2,VW/2)/CAM.s,y=rand(-VH/2,VH/2)/(CAM.s*P);if(hyp(x,y)>G.R+14)part({x,y,size:rand(3,7),col:'#ffcf5a',life:rand(.5,1),bubble:1,add:true})}
  if(G.moveMark){G.moveMark.t-=dt;if(G.moveMark.t<=0)G.moveMark=null}
  // Remember last positions so the renderer can interpolate between simulation steps (silky smooth on any refresh rate).
  const fe=1-Math.exp(-dt*16);
  for(const p of G.players){p.px=p.x;p.py=p.y;p.fs+=(p.face-p.fs)*fe}
  for(const q of G.projs){q.px=q.x;q.py=q.y}

  switch(G.state){
    case'shop':G.timer-=dt;if(G.timer<=0)startRound();break;
    case'countdown':{const before=Math.ceil(G.timer);G.timer-=dt;const after=Math.ceil(G.timer);
      if(after!==before&&after>0){announce(String(after));sfx('tick')}
      if(G.timer<=0){G.state='play';announce(t('go'));sfx('go')}
      for(const p of G.players)p.cast=Math.max(0,p.cast-dt);break}
    case'play':case'roundEnd':
      world(dt);
      if(G.state==='play'){
        G.roundTime+=dt;if(G.roundTime>10&&G.R>RMIN){G.R=Math.max(RMIN,G.R-6.5*dt);
          if(Math.random()<dt*14){const a=rand(0,TAU);part({x:Math.cos(a)*G.R,y:Math.sin(a)*G.R,z:2,vx:Math.cos(a)*30,vy:Math.sin(a)*30,vz:40,g:160,size:rand(3,6),col:'#3a2e24',add:false,life:.8,shrink:false});part({x:Math.cos(a)*(G.R+6),y:Math.sin(a)*(G.R+6),size:5,col:'#ffcf5a',life:.6,bubble:1})}}
        if(G.players.filter(p=>p.alive).length<=1)endRound();
      }else{G.timer-=dt;if(G.timer<=0){if(G.demo)startRound();else if(G.round>=G.maxRounds)gameOver();else openShop()}}
      break;
  }
}
function world(dt){
  const playing=G.state==='play';
  for(const p of G.players){
    if(!p.alive)continue;
    for(const k in p.cds)p.cds[k]-=dt;
    p.cast-=dt;p.hitFlash-=dt;p.shield-=dt;
    if(p.isBot&&playing)botAI(p,dt);
    const ox=p.x,oy=p.y;
    if(p.dash){
      const D=p.dash;D.t-=dt;p.wvx=p.wvy=0;p.x+=D.dx*950*dt;p.y+=D.dy*950*dt;
      part({x:p.x,y:p.y,z:20,size:9,col:'rgba(220,240,255,.5)',life:.25});
      for(const q of G.players){if(q===p||!q.alive||D.hit.includes(q))continue;if(hyp(q.x-p.x,q.y-p.y)<PR*2+6){D.hit.push(q);
        if(q.shield>0){damage(p,q,D.dmg,-D.dx,-D.dy,D.knock);p.dash=null;sfx('reflect');break}
        damage(q,p,D.dmg,D.dx,D.dy,D.knock);burst(q.x,q.y,20,14,['#fff','#cfe8ff'],180,4,.4);G.shake=Math.max(G.shake,5);sfx('hit')}}
      if(p.dash&&D.t<=0)p.dash=null;
    }else{
      // Walking: ease toward the wanted velocity so starts and stops feel smooth, and slow down near the target.
      let wx=0,wy=0;
      if(p.tx!=null){const dx=p.tx-p.x,dy=p.ty-p.y,d=hyp(dx,dy);if(d<2.5){p.tx=null}else{const k=Math.min(1,d/16);wx=dx/d*k;wy=dy/d*k}}
      const ease=1-Math.exp(-dt*20);p.wvx+=(wx*SPEED-p.wvx)*ease;p.wvy+=(wy*SPEED-p.wvy)*ease;
      const km=hyp(p.kx,p.ky),ctrl=clamp(1-km/420,.22,1);
      p.x+=(p.wvx*ctrl+p.kx)*dt;p.y+=(p.wvy*ctrl+p.ky)*dt;
      p.moving=hyp(p.wvx,p.wvy)>30;if(Math.abs(p.wvx)>25&&p.cast<=0)p.face=p.wvx>0?1:-1;
      if(km>230&&Math.random()<dt*45)part({x:p.x+rand(-8,8),y:p.y+rand(-5,5),z:2,vz:rand(10,30),size:rand(4,8),col:'rgba(70,60,50,.45)',add:false,shrink:false,life:rand(.4,.7)});
    }
    const dec=Math.exp(-1.7*dt);p.kx*=dec;p.ky*=dec;
    const r=hyp(p.x,p.y);if(r>R0+240){p.x*=(R0+240)/r;p.y*=(R0+240)/r;p.kx*=.5;p.ky*=.5}
    p.inLava=r>G.R-4;
    if(p.inLava&&playing){p.hp-=LAVA_DPS*dt;p.lavaAcc+=LAVA_DPS*dt;
      if(Math.random()<dt*30)part({x:p.x+rand(-12,12),y:p.y+rand(-6,6),z:rand(0,20),vz:rand(40,90),size:rand(3,6),col:Math.random()<.5?'#ff8a1a':'#ffd24a',life:.5});
      if(p.lavaAcc>=4){ftext(p.x,p.y,'-'+Math.round(p.lavaAcc),'#ff8a3a');p.lavaAcc=0;if(p===G.me)sfx('lava')}
      if(p.hp<=0)kill(p)}
    p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt;
  }
  // knuffa isär
  const al=G.players.filter(p=>p.alive);
  for(let i=0;i<al.length;i++)for(let j=i+1;j<al.length;j++){const a=al[i],b=al[j],dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy);if(d<PR*2&&d>.01){const o=(PR*2-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o}}
  // projektiler
  for(let i=G.projs.length-1;i>=0;i--){
    const pr=G.projs[i];
    if(pr.type==='homing'&&pr.target&&pr.target.alive){const want=Math.atan2(pr.target.y-pr.y,pr.target.x-pr.x);let a=Math.atan2(pr.vy,pr.vx);let da=want-a;while(da>Math.PI)da-=TAU;while(da<-Math.PI)da+=TAU;a+=clamp(da,-pr.turn*dt,pr.turn*dt);pr.vx=Math.cos(a)*pr.speed;pr.vy=Math.sin(a)*pr.speed}
    pr.x+=pr.vx*dt;pr.y+=pr.vy*dt;pr.life-=dt;
    if(pr.type==='fire'){part({x:pr.x+rand(-3,3),y:pr.y+rand(-3,3),z:16+rand(-3,3),vz:rand(0,20),size:rand(4,7),col:Math.random()<.5?'#ff9a2a':'#ffdd66',life:rand(.15,.35)})}
    else if(pr.type==='homing'){part({x:pr.x+rand(-4,4),y:pr.y+rand(-4,4),z:18,vz:rand(5,25),size:rand(3,6),col:Math.random()<.5?'#c070ff':'#ffffff',life:rand(.2,.5)})}
    else if(pr.type==='grav'){
      if(Math.random()<.8){const a=rand(0,TAU),rr=rand(40,pr.rad);part({x:pr.x+Math.cos(a)*rr,y:pr.y+Math.sin(a)*rr,z:rand(0,20),vx:-Math.cos(a)*rr*2,vy:-Math.sin(a)*rr*2,size:rand(2,4),col:'#a070ff',life:.45})}
      if(playing)for(const q of G.players){if(!q.alive||q===pr.owner)continue;const dx=pr.x-q.x,dy=pr.y-q.y,d=hyp(dx,dy);
        if(d<pr.rad&&d>4){const f=pr.pull*(1-d/pr.rad*.4)*dt*2.2;q.kx+=dx/d*f;q.ky+=dy/d*f;q.lastHitBy=pr.owner;q.lastHitTime=G.time}}
      if(pr.life<=0){burst(pr.x,pr.y,18,30,['#a070ff','#3a1070','#fff'],220,5,.5);G.projs.splice(i,1)}
      continue;
    }
    if(pr.life<=0){burst(pr.x,pr.y,16,8,[pr.col,'#555'],80,3,.35);G.projs.splice(i,1);continue}
    let gone=false;
    for(const q of G.players){
      if(!q.alive||q===pr.owner)continue;
      if(hyp(q.x-pr.x,q.y-pr.y)<PR+pr.r){
        if(q.shield>0){const o=pr.owner;pr.owner=q;const sp=hyp(pr.vx,pr.vy);
          if(o&&o.alive){const l=hyp(o.x-pr.x,o.y-pr.y)||1;pr.vx=(o.x-pr.x)/l*sp;pr.vy=(o.y-pr.y)/l*sp;if(pr.type==='homing')pr.target=o}else{pr.vx=-pr.vx;pr.vy=-pr.vy}
          pr.life=Math.max(pr.life,1.5);burst(pr.x,pr.y,18,12,['#6ff6ff','#fff'],160,3,.3);sfx('reflect');break}
        const vl=hyp(pr.vx,pr.vy)||1;damage(q,pr.owner,pr.dmg,pr.vx/vl,pr.vy/vl,pr.knock);explodeFx(pr.x,pr.y,pr.col,false);G.shake=Math.max(G.shake,4);sfx('hit');gone=true;break;
      }
    }
    if(gone)G.projs.splice(i,1);
  }
  // projektil mot projektil
  for(let i=0;i<G.projs.length;i++)for(let j=i+1;j<G.projs.length;j++){const a=G.projs[i],b=G.projs[j];
    if(a.dead||b.dead||a.type==='grav'||b.type==='grav'||a.owner===b.owner)continue;
    if(hyp(a.x-b.x,a.y-b.y)<a.r+b.r){a.dead=b.dead=true;explodeFx((a.x+b.x)/2,(a.y+b.y)/2,a.col,false);sfx('hit')}}
  if(G.projs.some(p=>p.dead))G.projs=G.projs.filter(p=>!p.dead);
  // meteorer
  for(let i=G.meteors.length-1;i>=0;i--){const m=G.meteors[i];m.t-=dt;if(m.t>0)continue;
    for(const q of G.players){if(!q.alive||q===m.owner)continue;const dx=q.x-m.x,dy=q.y-m.y,d=hyp(dx,dy);
      if(d<m.r+PR){const f=1-d/(m.r+PR)*.45;let nx=dx/d,ny=dy/d;if(!(d>1)){const a=rand(0,TAU);nx=Math.cos(a);ny=Math.sin(a)}damage(q,m.owner,m.dmg*f,nx,ny,m.knock*f)}}
    explodeFx(m.x,m.y,'#ff4a1a',true);burst(m.x,m.y,4,30,['#4a3a30','#2a201a'],260,5,1,400);
    G.scorch.push({x:m.x,y:m.y,r:m.r*.8,a:.8});G.bolts.push({ring:1,x:m.x,y:m.y,life:.45,ml:.45,col:'#ffb040',r:m.r});
    G.shake=Math.max(G.shake,14);sfx('boom');G.meteors.splice(i,1)}
}
