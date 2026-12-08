'use strict';
/* Nuff Arena – Gränssnitt: konsol, butik och ställning */

function showGameUI(){document.documentElement.classList.add('ingame');$('console').classList.remove('hidden');$('board').classList.remove('hidden')}
function hideMenu(){$('menu').classList.add('hidden')}
function showShop(){$('shop').classList.remove('hidden');renderShop()}
function hideShop(){$('shop').classList.add('hidden')}

/* Only touch the DOM when a value actually changes: keeps the frame rate smooth. */
const _ui=new Map();
function setText(el,v){if(_ui.get(el)!==v){_ui.set(el,v);el.textContent=v}}
function setHTML(el,v){if(_ui.get(el)!==v){_ui.set(el,v);el.innerHTML=v}}
function setStyle(el,prop,v){const k=el.id+prop;if(_ui.get(k)!==v){_ui.set(k,v);el.style[prop]=v}}

const cardBtns={};
function buildCard(){
  const card=$('card');card.innerHTML='';
  for(const k in cardBtns)delete cardBtns[k];
  const ids=G.me?spellsOf(G.me):ORDER;
  ['Q','W','E','R','A','S','D','F','G','X','C','V'].forEach((k,i)=>{
    const id=i===9?'melee':ids[i],b=document.createElement('div');b.className='cbtn'+(id?'':' empty');
    if(id){b.dataset.id=id;const c=document.createElement('canvas');c.width=c.height=92;drawIcon(c.getContext('2d'),id,92);b.appendChild(c);
      b.insertAdjacentHTML('beforeend',`<span class="hk">${k}</span><div class="cd"></div><div class="pips"></div>`);
      b.addEventListener('mouseenter',()=>showTip(id));b.addEventListener('mouseleave',()=>$('tip').classList.add('hidden'));
      b.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.pointerType==='touch')e.preventDefault();if(e.button!==0)return;
        if(TOUCH&&G.targeting===id){G.targeting=null;return} // tap again to cancel
        trySpell(id,true)});
      cardBtns[id]={el:b,cd:b.querySelector('.cd'),pips:b.querySelector('.pips'),lv:-1,cdKey:''}}
    card.appendChild(b)});
}
const fmt=v=>v>=10?Math.round(v):Math.round(v*10)/10;
function statLine(id,l){const S=SPELLS[id],L=t('st'),o=[];
  if(S.uniq){o.push(t('uniqOnce'));if(S.dmg)o.push(`${L.dmg} ${S.dmg}`);if(S.knock)o.push(`${L.knock} ${S.knock}`);if(S.radius)o.push(`${L.radius} ${S.radius}`);
    if(S.range)o.push(`${L.range} ${S.range}`);if(S.dur)o.push(`${L.dur} ${S.dur} ${L.s}`);if(S.pecks)o.push(`${L.pecks} ${S.pecks}`);return o.join(' · ')}
  o.push(`${L.cd} ${fmt(svl(id,'cd',l))} ${L.s}`);if(S.dmg)o.push(`${L.dmg} ${fmt(svl(id,'dmg',l))}`);if(S.knock)o.push(`${L.knock} ${fmt(svl(id,'knock',l))}`);
  if(S.range)o.push(`${L.range} ${fmt(svl(id,'range',l))}`);if(S.radius&&id==='meteor')o.push(`${L.radius} ${fmt(svl(id,'radius',l))}`);
  if(S.dur)o.push(`${L.dur} ${fmt(svl(id,'dur',l))} ${L.s}`);if(S.pull)o.push(`${L.pull} ${fmt(svl(id,'pull',l))}`);return o.join(' · ')}
function showTip(id){if(!G.me)return;
  if(id==='melee'){const tip=$('tip'),L=t('st');tip.innerHTML=`<div class="t">${t('meleeName')} <span>(X)</span></div><div>${t('meleeDesc')}</div><div class="s">${L.cd} ${MELEE.cd} ${L.s} · ${L.dmg} ${MELEE.dmg} · ${L.knock} ${MELEE.knock}</div>`;tip.classList.remove('hidden');return}
  const S=SPELLS[id],l=G.me.spells[id],tip=$('tip');
  tip.innerHTML=`<div class="t">${spellName(id)} <span>(${S.key})</span> ${S.uniq?`– ${t('uniqTag')}`:l?`– ${t('level')} ${l}`:''}</div><div>${spellDesc(id)}</div><div class="s">${statLine(id,Math.max(1,l))}</div>${l?'':`<div style="color:#ff8a5a;margin-top:4px">${t('notLearnedTip')}</div>`}`;
  tip.classList.remove('hidden')}
const pipsH=l=>Array.from({length:l},()=>'<i></i>').join('');
function renderShop(){
  const me=G.me;$('shopGold').textContent=me.gold;$('shopRound').textContent=t('roundOf',G.round,G.maxRounds);
  const u=uniqOf(me),tab=G.shopTab||'spells';
  document.querySelectorAll('[data-shoptab]').forEach(b=>b.classList.toggle('on',b.dataset.shoptab===tab));
  $('shopList').innerHTML=tab!=='spells'?'':`<div class="srow uniqrow"><canvas data-icon="${u}" width="96" height="96"></canvas><div class="sinfo">
      <div class="sname">${spellName(u)} <span class="hk">[G]</span> <span class="utag">${t('uniqTag')} · ${esc(charName(me.char))}</span></div>
      <div class="sdesc">${spellDesc(u)}</div><div class="sstat">${statLine(u,1)}</div></div>
      <div class="ustate">${me.uniqUsed?t('uniqSpent'):t('uniqReady')}</div></div>`+ORDER.map(id=>{const S=SPELLS[id],l=me.spells[id],pr=l<MAX_LVL?price(id,l):null,can=pr!==null&&me.gold>=pr;
    return`<div class="srow ${l?'':'unl'}"><canvas data-icon="${id}" width="96" height="96"></canvas><div class="sinfo">
      <div class="sname">${spellName(id)} <span class="hk">[${S.key}]</span><span class="lv">${Array.from({length:MAX_LVL},(_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span></div>
      <div class="sdesc">${spellDesc(id)}</div><div class="sstat">${l&&l<MAX_LVL?t('next'):''}${statLine(id,Math.min(MAX_LVL,Math.max(1,l<MAX_LVL?l+1:l)))}</div></div>
      <button class="wc-btn" data-buy="${id}" ${can?'':'disabled'}>${l===0?t('learn',pr):l<MAX_LVL?t('upgrade',pr):t('maxed')}</button></div>`}).join('');
  if(tab!=='spells')$('shopList').innerHTML='';
  if(tab==='items')$('shopList').insertAdjacentHTML('beforeend',`<div class="shopsec">${t('itemsTitle')} <span class="muted">(${me.items.length}/${ITEM_SLOTS})</span> <span class="hint">${t('sellHint')}</span></div>
    <div class="invrow">${Array.from({length:ITEM_SLOTS},(_,i)=>me.items[i]?`<canvas class="islot" data-sell="${i}" data-item="${me.items[i]}" width="80" height="80" title="${esc(itemName(me.items[i]))}"></canvas>`:'<div class="islot empty"></div>').join('')}</div>`+
    ITEM_ORDER.map(id=>{const I=ITEMS[id],can=me.items.length<ITEM_SLOTS&&me.gold>=I.cost,n=nItem(me,id);
      return`<div class="srow"><canvas data-itemicon="${id}" width="96" height="96"></canvas><div class="sinfo"><div class="sname">${esc(itemName(id))}${n?` <span class="hk">×${n}</span>`:''}</div><div class="sdesc">${esc(itemDesc(id))}</div></div>
      <button class="wc-btn" data-buyitem="${id}" ${can?'':'disabled'}>${t('buy',I.cost)}</button></div>`}).join(''));
  $('shopList').querySelectorAll('canvas[data-icon]').forEach(c=>drawIcon(c.getContext('2d'),c.dataset.icon,96));
  $('shopList').querySelectorAll('canvas[data-itemicon]').forEach(c=>drawItemIcon(c.getContext('2d'),c.dataset.itemicon,96));
  $('shopList').querySelectorAll('canvas[data-sell]').forEach(c=>{drawItemIcon(c.getContext('2d'),c.dataset.item,80);c.onclick=()=>{const slot=+c.dataset.sell;
    if(isClient()){netSend({t:'sellItem',slot});return}if(sellItem(me,slot)){sfx('coin');renderShop()}}});
  $('shopList').querySelectorAll('button[data-buyitem]').forEach(b=>b.onclick=()=>{const id=b.dataset.buyitem;
    if(isClient()){netSend({t:'buyItem',id});return}if(buyItem(me,id)){sfx('coin');renderShop()}});
  $('shopList').querySelectorAll('button[data-buy]').forEach(b=>b.onclick=()=>{const id=b.dataset.buy;
    if(isClient()){netSend({t:'buy',id});return}
    if(buy(me,id)){sfx('coin');renderShop()}});
}
let hudT=0;
function hud(dt){
  const me=G.me;
  setText($('roundInfo'),G.demo?'Nuff Arena':t('roundOf',G.round,G.maxRounds));
  if(!me)return;
  if(G.state==='shop'){
    setText($('shopTime'),String(Math.ceil(Math.max(0,G.timer))));
    const humans=G.players.filter(p=>!p.isBot),isReady=p=>isClient()?p.ready:G.ready.has(p.id);
    const mine=isClient()?(me.ready||NET.readySent):G.ready.has(me.id);
    setText($('btnReady'),mine?t('waitOthers'):t('ready'));$('btnReady').disabled=mine;
    setText($('shopReady'),humans.length>1?t('readyCount',humans.filter(isReady).length,humans.length):'');
  }
  setText($('goldTxt'),String(me.gold));
  // the clock counts down to the round's time limit, and turns red in sudden death
  const rl=Math.ceil(Math.max(0,ROUND_LIMIT-G.roundTime));setText($('timeTxt'),`${rl/60|0}:${String(rl%60).padStart(2,'0')}`);
  $('timeTxt').classList.toggle('sudden',G.state==='play'&&G.roundTime>=SUDDEN_AT);
  {const show=canFF(),b=$('btnFF');if(b.classList.contains('hidden')===show)b.classList.toggle('hidden',!show);
    if(show)setHTML(b,`${G.ff?t('ffOff'):t('ff')}<small>${t('ffTip')}</small>`);else G.ff=false}
  {const b=cardBtns.melee;if(b){const cd=me.meleeCd>0?me.meleeCd:0,charging=me.swingT>0;b.el.classList.toggle('active',charging);
    const key=charging?'360|!':cd>0?Math.round(cd/MELEE.cd*180)*2+'|':'';if(key!==b.cdKey){b.cdKey=key;if(key){const[f,txt]=key.split('|');b.cd.style.background=charging?'rgba(255,255,255,.25)':`conic-gradient(rgba(0,0,0,.72) 0 ${f}deg,transparent ${f}deg)`;b.cd.textContent=txt}else{b.cd.style.background='';b.cd.textContent=''}}}}
  for(const id of spellsOf(me)){const b=cardBtns[id];if(!b)continue;const l=me.spells[id],cd=me.cds[id]||0,uq=!!SPELLS[id].uniq;
    b.el.classList.toggle('locked',!l||(uq&&me.uniqUsed));b.el.classList.toggle('active',G.targeting===id);b.el.classList.toggle('uniq',uq);
    if(b.lv!==l){b.pips.innerHTML=uq?'':pipsH(l);b.lv=l}
    let key='';if(uq&&me.uniqUsed)key='360|✕';else if(cd>0&&l){const f=Math.round(cd/sv(me,id,'cd')*180)*2;key=f+'|'+(cd>=1?Math.ceil(cd):cd.toFixed(1))}
    if(key!==b.cdKey){b.cdKey=key;if(key){const[f,txt]=key.split('|');b.cd.style.background=`conic-gradient(rgba(0,0,0,.72) 0 ${f}deg,transparent ${f}deg)`;b.cd.textContent=txt}else{b.cd.style.background='';b.cd.textContent=''}}}
  const f=clamp(me.hp/me.maxhp,0,1),hue=Math.round(f*115);
  setStyle($('hpFill'),'width',Math.round(f*1000)/10+'%');setStyle($('hpFill'),'background',`linear-gradient(180deg,hsl(${hue},85%,55%),hsl(${hue},85%,30%))`);
  setText($('hpTxt'),`${Math.max(0,Math.ceil(me.hp))} / ${me.maxhp}`);
  hudT-=dt;if(hudT>0)return;hudT=.12;
  const mult=Math.round((1+(1-Math.max(0,me.hp)/me.maxhp)*.9)*100);
  const lvl=spellsOf(me).reduce((a,id)=>a+me.spells[id],0),rk=t('rank');
  setHTML($('info'),`<div class="nm" style="color:${me.color}">${esc(me.name)}</div><div class="cls">${t('cls',charName(me.char),rk[Math.min(rk.length-1,Math.max(0,lvl-3))])}</div>
    <div class="row"><span>${t('knock')}</span><b>${mult}%</b></div><div class="row"><span>${t('kd')}</span><b>${me.kills} / ${me.deaths}</b></div>
    <div class="row"><span>${t('wins')}</span><b>${me.wins}</b></div><div class="row"><span>${t('points')}</span><b>${me.points}</b></div>
    ${!me.alive&&G.state==='play'?`<div class="warn">${t('dead')}</div>`:me.inLava&&me.alive&&G.state==='play'?`<div class="warn">${t('burning',hazName())}</div>`:''}`);
  const list=[...G.players].sort((a,b)=>b.points-a.points||b.wins-a.wins);
  setHTML($('boardT'),`<tr><th>${t('thPlayer')}</th><th>${t('thP')}</th><th>${t('thW')}</th><th>${t('thK')}</th><th>${t('thDmg')}</th><th>${t('thHP')}</th></tr>`+
    list.map(p=>`<tr class="${p.alive?'':'dead'}"><td style="color:${p.color}">${esc(p.name)}</td><td>${p.points}</td><td>${p.wins}</td><td>${p.kills}</td><td>${Math.round(p.dmgTotal||0)}</td><td>${p.alive?Math.ceil(p.hp):'–'}</td></tr>`).join(''));
  drawMini();drawPortrait();drawInv();
}
let _invKey='';
function drawInv(){const me=G.me,key=me.items.join(',')+CUR;if(key===_invKey)return;_invKey=key;
  const box=$('invp');box.innerHTML='';
  for(let i=0;i<ITEM_SLOTS;i++){const id=me.items[i];if(!id){box.insertAdjacentHTML('beforeend','<div class="islot empty"></div>');continue}
    const c=document.createElement('canvas');c.width=c.height=72;c.className='islot';drawItemIcon(c.getContext('2d'),id,72);
    c.onmouseenter=()=>{const tip=$('tip');tip.innerHTML=`<div class="t">${esc(itemName(id))}</div><div>${esc(itemDesc(id))}</div>`;tip.classList.remove('hidden')};c.onmouseleave=()=>$('tip').classList.add('hidden');
    box.appendChild(c)}}
function drawMini(){
  const c=$('mini').getContext('2d'),S=146,m=(S/2-6)/(R0+40);
  const TH=theme(),g=c.createRadialGradient(S/2,S/2,0,S/2,S/2,S*.7);g.addColorStop(0,shade(TH.glow,-.3));g.addColorStop(1,shade(TH.glow,-.85));c.fillStyle=g;c.fillRect(0,0,S,S);
  const F=TH.floor;c.fillStyle=`hsl(${F.h[0]},${F.s[1]}%,${F.l[1]}%)`;c.save();c.translate(S/2,S/2);c.scale(m,m);arenaPath(c);c.fill('evenodd');c.strokeStyle=TH.rim;c.lineWidth=1/m;c.stroke();c.restore();
  for(const pr of G.projs){c.fillStyle=pr.type==='grav'?'#a070ff':'#ffd060';c.fillRect(S/2+pr.x*m-1,S/2+pr.y*m-1,2,2)}
  for(const mt of G.meteors){c.strokeStyle='#ff5a1a';c.beginPath();c.arc(S/2+mt.x*m,S/2+mt.y*m,mt.r*m,0,TAU);c.stroke()}
  for(const p of G.players){if(!p.alive)continue;c.fillStyle=p.color;c.fillRect(S/2+p.x*m-3,S/2+p.y*m-3,6,6);if(p===G.me){c.strokeStyle='#fff';c.strokeRect(S/2+p.x*m-4,S/2+p.y*m-4,8,8)}}
}
function drawPortrait(){
  const me=G.me,c=$('port').getContext('2d');const g=c.createRadialGradient(52,40,5,52,55,80);g.addColorStop(0,'#3a2a1a');g.addColorStop(1,'#050302');c.fillStyle=g;c.fillRect(0,0,104,110);
  if(me.alive||G.state!=='play'){const C=charOf(me),k=Math.min(2.65,96/(C.h*C.size+12));
    if(me.sheep>0)drawSheep(c,52,104,2.6,{t:G.time,face:1,col:me.color});
    else drawCharacter(c,me.char==='gryphon'?44:48,96+C.h*C.size*k*.55,k*1.35,me.color,{char:me.char,t:G.time,moving:false,face:1,cast:me.cast,flash:me.hitFlash})}
  else{c.fillStyle='#a33';c.font='14px Georgia';c.textAlign='center';c.fillText(t('portraitDead'),52,60)}
}

/* ---------- Character picker in the main menu ---------- */
function buildCharPicker(){
  const box=$('charPick');box.innerHTML='';
  for(const ch of['random',...CHAR_ORDER]){
    const b=document.createElement('button');b.className='chcard'+(ch===G.myChar?' on':'');b.dataset.char=ch;b.type='button';
    const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
    if(ch==='random')drawRandomCard(g);
    else{const C=CHARS[ch],k=Math.min(1.9,100/(C.h*C.size+14));drawCharacter(g,ch==='gryphon'?58:64,116,k,'#ff2b2b',{char:ch,t:1,moving:false,face:1})}
    b.appendChild(c);b.insertAdjacentHTML('beforeend',`<span>${esc(ch==='random'?t('randomName'):charName(ch))}</span>`);
    b.onclick=()=>pickChar(ch);b.onmouseenter=()=>showCharInfo(ch);b.onmouseleave=()=>showCharInfo(G.myChar);
    box.appendChild(b);
  }
  showCharInfo(G.myChar);
}
function drawRandomCard(g){
  const gr=g.createRadialGradient(64,64,4,64,64,60);gr.addColorStop(0,'rgba(255,150,220,.55)');gr.addColorStop(1,'rgba(255,150,220,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);
  g.font='bold 84px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText('?',67,71);
  const tg=g.createLinearGradient(0,20,0,110);tg.addColorStop(0,'#fff2b8');tg.addColorStop(.5,'#ff9ad8');tg.addColorStop(1,'#b84a9a');g.fillStyle=tg;g.fillText('?',64,68);
  for(const[x,y]of[[22,30],[104,36],[98,100],[28,96]]){g.fillStyle='#fff6c8';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i&1?2:6;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}g.closePath();g.fill()}
}
function showCharInfo(ch){
  if(ch==='random'){$('charInfo').innerHTML=`<div class="ci-name">${esc(t('randomName'))}</div><div class="ci-desc">${esc(t('randomDesc'))}</div>`;return}
  const C=CHARS[ch],u=UNIQ[ch],bar=(v,lo,hi)=>'<i class="bar"><b style="width:'+Math.round(clamp((v-lo)/(hi-lo),.08,1)*100)+'%"></b></i>';
  $('charInfo').innerHTML=`<div class="ci-name">${esc(charName(ch))}</div><div class="ci-desc">${esc(charDesc(ch))}</div>
    <div class="ci-stats"><span>${t('stHp')} ${bar(C.hp,80,130)}</span><span>${t('stSpeed')} ${bar(C.speed,.8,1.22)}</span><span>${t('stWeight')} ${bar(2-C.knock,.8,1.35)}</span><span>${t('stSize')} ${bar(C.size,.75,1.4)}</span></div>
    <div class="ci-uniq"><b>[G] ${esc(spellName(u))}</b> – ${esc(spellDesc(u))}</div>`;
}
function pickChar(ch){G.myChar=ch;try{localStorage.setItem('nuff_char',ch)}catch(e){}
  document.querySelectorAll('.chcard').forEach(b=>b.classList.toggle('on',b.dataset.char===ch));showCharInfo(ch);
  if(typeof lobbyChanged==='function')lobbyChanged()}

document.querySelectorAll('[data-shoptab]').forEach(b=>b.onclick=()=>{G.shopTab=b.dataset.shoptab;$('shopList').scrollTop=0;if(G.me)renderShop()});

/* ---------- Round results: big stats, awards and counting numbers for the hype ---------- */
function awardsFor(list){
  const best=(f,min=0)=>{let b=null;for(const p of list){if(!p.rs)continue;const v=f(p);if(v>min&&(!b||v>f(b)))b=p}return b};
  const A=[];const push=(key,p,val)=>{if(p)A.push({key,p,val})};
  const dmgU=v=>`${Math.round(v)} ${t('uDmg')}`;
  push('awDmg',best(p=>p.rs.dmg),p=>dmgU(p.rs.dmg));
  push('awKills',best(p=>p.rs.kills),p=>`${p.rs.kills} ${t('uKills')}`);
  push('awHit',best(p=>p.rs.maxHit),p=>dmgU(p.rs.maxHit));
  push('awHaz',best(p=>p.rs.haz,3),p=>dmgU(p.rs.haz));
  push('awTaken',best(p=>p.rs.taken),p=>dmgU(p.rs.taken));
  return A;
}
let _rsTimers=[];
function showRoundStats(){
  const list=[...G.players].filter(p=>p.rs).sort((a,b)=>b.rs.pts-a.rs.pts||b.rs.dmg-a.rs.dmg);if(!list.length)return;
  const win=G.players.find(p=>p.rs&&p.rs.win),aw=awardsFor(list);
  $('rsBody').innerHTML=`<div class="rs-title">${esc(t('roundOf',G.round,G.maxRounds))} – ${esc(t('results'))}</div>
    <div class="rs-top"><div class="rs-mvp"><canvas id="rsPort" width="180" height="200"></canvas>
      <div class="rs-mvpname" style="color:${win?win.color:'#ccc'}">${win?esc(win.name):esc(t('draw'))}</div><div class="rs-mvpsub">${win?esc(t('roundWinner')):''}</div></div>
      <div class="rs-right"><table class="rs-table"><tr><th></th><th>${t('thPlayer')}</th><th title="${esc(t('rsOutT'))}">${t('rsOut')}</th><th title="${esc(t('rsDmgT'))}">${t('stDmgDealt')}</th><th title="${esc(t('rsTakenT'))}">${t('stDmgTaken')}</th><th>${t('rsPts')}</th><th>${t('rsGold')}</th><th title="${esc(t('rsTotalT'))}">${t('rsTotal')}</th></tr>
      ${list.map((p,i)=>{const why=[p.rs.win?t('whyWin'):'',p.rs.kills?t('whyKills',p.rs.kills):'',p.rs.dmgPts?t('whyDmg',p.rs.dmgPts,Math.round(p.rs.dmg)):''].filter(Boolean).join(' · ')||t('whyNone');
        return`<tr class="rs-row${p===G.me?' rs-me':''}" style="animation-delay:${.15+i*.12}s"><td class="rs-rank">${i+1}.</td><td style="color:${p.color}">${esc(p.name)}${p===G.me?' <span class="rs-you">'+esc(t('you'))+'</span>':''} <i>${esc(charName(p.char))}</i></td>
        <td><b data-to="${p.rs.kills}">0</b></td><td><b data-to="${Math.round(p.rs.dmg)}">0</b></td><td><b data-to="${Math.round(p.rs.taken)}">0</b></td>
        <td class="rs-pts">+<b data-to="${p.rs.pts}">0</b><span class="rs-why">${esc(why)}</span></td><td class="rs-gold">+<b data-to="${p.rs.gold||0}">0</b><span class="rs-why">${esc([t('gWhyRound'),p.rs.win?t('gWhyWin'):'',p.rs.kills?t('gWhyKills',p.rs.kills):'',p.rs.gBounty?t('gWhyBounty',p.rs.gBounty):'',p.rs.gBehind?t('gWhyBehind',p.rs.gBehind):''].filter(Boolean).join(' · '))}</span></td><td class="rs-tot"><b data-to="${p.points}">0</b></td></tr>`}).join('')}</table>
      <div class="rs-how">${t('rsHow',DMG_PER_POINT)}</div></div></div>
    <div class="rs-awards">${aw.map((a,i)=>`<div class="rs-award" style="animation-delay:${1.1+i*.35}s"><div class="rs-aw-t">${esc(t(a.key,hazName()))}</div><canvas data-awp="${a.p.id}" width="90" height="90"></canvas>
      <div class="rs-aw-n" style="color:${a.p.color}">${esc(a.p.name)}</div><div class="rs-aw-v">${esc(a.val(a.p))}</div><div class="rs-aw-d">${esc(t(a.key+'D',hazName()))}</div></div>`).join('')}</div>`;
  $('rstats').classList.remove('hidden');
  if(win){const c=$('rsPort').getContext('2d'),C=charOf(win),k=Math.min(2.8,150/(C.h*C.size+12));const gr=c.createRadialGradient(90,110,10,90,110,100);gr.addColorStop(0,rgba(win.color,.45));gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,180,200);
    drawCharacter(c,win.char==='gryphon'?80:90,186,k,win.color,{char:win.char,t:G.time,moving:false,face:1,ang:Math.PI/2})}
  document.querySelectorAll('canvas[data-awp]').forEach(c=>{const p=byId(+c.dataset.awp);if(!p)return;const g=c.getContext('2d'),C=charOf(p),k=Math.min(1.5,70/(C.h*C.size+10));drawCharacter(g,p.char==='gryphon'?40:45,84,k,p.color,{char:p.char,t:1,moving:false,face:1,ang:Math.PI/2})});
  // count the numbers up, with a tick per row and a chime per award
  _rsTimers.forEach(clearTimeout);_rsTimers=[];
  const t0=performance.now();const step=()=>{const f=Math.min(1,(performance.now()-t0)/1100);document.querySelectorAll('#rsBody b[data-to]').forEach(b=>b.textContent=Math.round(+b.dataset.to*(1-Math.pow(1-f,3))));if(f<1&&!$('rstats').classList.contains('hidden'))requestAnimationFrame(step)};requestAnimationFrame(step);
  list.forEach((_,i)=>_rsTimers.push(setTimeout(()=>sfx('tick'),150+i*120)));aw.forEach((_,i)=>_rsTimers.push(setTimeout(()=>sfx('coin'),1100+i*350)));
  sfx('win');
}
function hideRoundStats(){$('rstats').classList.add('hidden');_rsTimers.forEach(clearTimeout);_rsTimers=[]}
