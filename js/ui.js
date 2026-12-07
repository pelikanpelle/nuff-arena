'use strict';
/* Nuff Arena – Gränssnitt: konsol, butik och ställning */

/* ---------------- Gränssnitt ---------------- */
const cardBtns={};
function buildCard(){
  const card=$('card');card.innerHTML='';
  ['Q','W','E','R','A','S','D','F','Z','X','C','V'].forEach((k,i)=>{
    const id=ORDER[i],b=document.createElement('div');b.className='cbtn'+(id?'':' empty');
    if(id){b.dataset.id=id;const c=document.createElement('canvas');c.width=c.height=92;drawIcon(c.getContext('2d'),id,92);b.appendChild(c);
      b.insertAdjacentHTML('beforeend',`<span class="hk">${k}</span><div class="cd"></div><div class="pips"></div>`);
      b.addEventListener('mouseenter',()=>showTip(id));b.addEventListener('mouseleave',()=>$('tip').classList.add('hidden'));
      b.addEventListener('mousedown',e=>{e.stopPropagation();if(e.button===0)trySpell(id,true)});
      cardBtns[id]={el:b,cd:b.querySelector('.cd'),pips:b.querySelector('.pips'),lv:-1}}
    card.appendChild(b)});
}
function statLine(id,l){const S=SPELLS[id],o=[];
  o.push(`Nedkylning ${svl(id,'cd',l)} s`);if(S.dmg)o.push(`Skada ${svl(id,'dmg',l)}`);if(S.knock)o.push(`Knuff ${svl(id,'knock',l)}`);
  if(S.range&&id!=='fireball')o.push(`Räckvidd ${svl(id,'range',l)}`);if(S.radius&&id==='meteor')o.push(`Radie ${svl(id,'radius',l)}`);if(S.dur)o.push(`Varar ${svl(id,'dur',l)} s`);
  if(S.pull)o.push(`Dragkraft ${svl(id,'pull',l)}`);return o.join(' · ')}
function showTip(id){if(!G.me)return;const S=SPELLS[id],l=G.me.spells[id];const t=$('tip');
  t.innerHTML=`<div class="t">${S.name} <span>(${S.key})</span> ${l?`– nivå ${l}`:''}</div><div>${S.desc}</div><div class="s">${statLine(id,Math.max(1,l))}</div>${l?'':'<div style="color:#ff8a5a;margin-top:4px">Inte inlärd. Köp den i butiken mellan rundorna.</div>'}`;
  t.classList.remove('hidden')}
const pipsH=l=>Array.from({length:l},()=>'<i></i>').join('');
function renderShop(){
  const me=G.me;$('shopGold').textContent=me.gold;
  $('shopList').innerHTML=ORDER.map(id=>{const S=SPELLS[id],l=me.spells[id],pr=l<3?price(id,l):null,can=pr!==null&&me.gold>=pr;
    return`<div class="srow ${l?'':'unl'}"><canvas data-icon="${id}" width="96" height="96"></canvas><div class="sinfo">
      <div class="sname">${S.name} <span class="hk">[${S.key}]</span><span class="lv">${[1,2,3].map(i=>`<i class="${i<=l?'on':''}"></i>`).join('')}</span></div>
      <div class="sdesc">${S.desc}</div><div class="sstat">${l&&l<3?'Nästa nivå: ':''}${statLine(id,Math.min(3,Math.max(1,l<3?l+1:l)))}</div></div>
      <button class="wc-btn" data-buy="${id}" ${can?'':'disabled'}>${l===0?`Lär dig (${pr} guld)`:l<3?`Uppgradera (${pr} guld)`:'Max nivå'}</button></div>`}).join('');
  $('shopList').querySelectorAll('canvas[data-icon]').forEach(c=>drawIcon(c.getContext('2d'),c.dataset.icon,96));
  $('shopList').querySelectorAll('button[data-buy]').forEach(b=>b.onclick=()=>{const id=b.dataset.buy,l=me.spells[id];if(l>=3)return;const pr=price(id,l);if(me.gold<pr)return;
    me.gold-=pr;me.spells[id]++;sfx('coin');renderShop()});
}
let hudT=0;
function hud(dt){
  const me=G.me;
  $('roundInfo').textContent=G.demo?'Nuff Arena':`Runda ${G.round} av ${G.maxRounds}`;
  if(!me)return;
  $('goldTxt').textContent=me.gold;
  const rt=G.roundTime|0;$('timeTxt').textContent=`${rt/60|0}:${String(rt%60).padStart(2,'0')}`;
  for(const id of ORDER){const b=cardBtns[id];if(!b)continue;const l=me.spells[id],cd=me.cds[id]||0;
    b.el.classList.toggle('locked',!l);b.el.classList.toggle('active',G.targeting===id);
    if(b.lv!==l){b.pips.innerHTML=pipsH(l);b.lv=l}
    if(cd>0&&l){const f=cd/sv(me,id,'cd');b.cd.style.background=`conic-gradient(rgba(0,0,0,.72) 0 ${f*360}deg,transparent ${f*360}deg)`;b.cd.textContent=cd>=1?Math.ceil(cd):cd.toFixed(1)}
    else if(b.cd.textContent){b.cd.style.background='';b.cd.textContent=''}}
  const f=clamp(me.hp/me.maxhp,0,1);$('hpFill').style.width=f*100+'%';$('hpFill').style.background=`linear-gradient(180deg,hsl(${f*115},85%,55%),hsl(${f*115},85%,30%))`;$('hpTxt').textContent=`${Math.max(0,Math.ceil(me.hp))} / ${me.maxhp}`;
  hudT-=dt;if(hudT>0)return;hudT=.12;
  const mult=Math.round((1+(1-Math.max(0,me.hp)/me.maxhp)*.9)*100);
  $('info').innerHTML=`<div class="nm" style="color:${me.color}">${esc(me.name)}</div><div class="cls">Krigsmagiker · nivå ${1+ORDER.reduce((a,id)=>a+me.spells[id],0)-2}</div>
    <div class="row"><span>Knuffkänslighet</span><b>${mult}%</b></div><div class="row"><span>Dödat / Dött</span><b>${me.kills} / ${me.deaths}</b></div>
    <div class="row"><span>Rundvinster</span><b>${me.wins}</b></div><div class="row"><span>Poäng</span><b>${me.points}</b></div>
    ${!me.alive&&(G.state==='play')?'<div class="warn">Du är död. Titta på resten av rundan.</div>':me.inLava&&me.alive&&G.state==='play'?'<div class="warn">Du brinner! Ta dig ur lavan!</div>':''}`;
  const list=[...G.players].sort((a,b)=>b.points-a.points||b.wins-a.wins);
  $('boardT').innerHTML='<tr><th>Spelare</th><th>P</th><th>V</th><th>D</th><th>Liv</th></tr>'+list.map(p=>`<tr class="${p.alive?'':'dead'}"><td style="color:${p.color}">${esc(p.name)}</td><td>${p.points}</td><td>${p.wins}</td><td>${p.kills}</td><td>${p.alive?Math.ceil(p.hp):'–'}</td></tr>`).join('');
  drawMini();drawPortrait();
}
function drawMini(){
  const c=$('mini').getContext('2d'),S=146,m=(S/2-6)/(R0+40);
  c.fillStyle='#3a0600';c.fillRect(0,0,S,S);const g=c.createRadialGradient(S/2,S/2,0,S/2,S/2,S*.7);g.addColorStop(0,'#a83000');g.addColorStop(1,'#300400');c.fillStyle=g;c.fillRect(0,0,S,S);
  c.fillStyle='#3d342a';c.beginPath();c.arc(S/2,S/2,G.R*m,0,TAU);c.fill();c.strokeStyle='#ffb347';c.lineWidth=1;c.stroke();
  for(const pr of G.projs){c.fillStyle=pr.type==='grav'?'#a070ff':'#ffd060';c.fillRect(S/2+pr.x*m-1,S/2+pr.y*m-1,2,2)}
  for(const mt of G.meteors){c.strokeStyle='#ff5a1a';c.beginPath();c.arc(S/2+mt.x*m,S/2+mt.y*m,mt.r*m,0,TAU);c.stroke()}
  for(const p of G.players){if(!p.alive)continue;c.fillStyle=p.color;c.fillRect(S/2+p.x*m-3,S/2+p.y*m-3,6,6);if(p===G.me){c.strokeStyle='#fff';c.strokeRect(S/2+p.x*m-4,S/2+p.y*m-4,8,8)}}
}
function drawPortrait(){
  const me=G.me,c=$('port').getContext('2d');const g=c.createRadialGradient(52,40,5,52,55,80);g.addColorStop(0,'#3a2a1a');g.addColorStop(1,'#050302');c.fillStyle=g;c.fillRect(0,0,104,110);
  if(me.alive||G.state!=='play')drawWarlock(c,48,178,2.65,me.color,{t:G.time,moving:false,face:1,cast:me.cast,flash:me.hitFlash});
  else{c.fillStyle='#a33';c.font='14px Georgia';c.textAlign='center';c.fillText('Död',52,60)}
}
