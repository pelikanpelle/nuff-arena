'use strict';
/* Nuff Arena – Partiklar, effekter och meddelanden
   Effects are triggered through E(name, ...args). In an online game the host also records
   each effect and sends it to the other players, who replay it on their screens. */

function part(o){if(QUALITY.level===0&&Math.random()<.45)return;if(G.parts.length<(QUALITY.level===0?700:1600))G.parts.push(Object.assign({z:0,vx:0,vy:0,vz:0,g:0,size:3,col:'#ffffff',add:true,shrink:true,life:.5},o,{ml:o.life||.5}))}
function burst(x,y,z,n,cols,spd,size,life,g=200){for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(.2,1)*spd;part({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rand(-.3,1)*spd,g,size:rand(.5,1)*size,col:cols[i%cols.length],life:rand(.5,1)*life})}}
function flash(x,y,col,r,life=.35){if(G.flashes.length<40)G.flashes.push({x,y,col,r,life,ml:life})}
function explodeFx(x,y,col,big){flash(x,y,big?'#ff8a2a':col[0]==='#'?col:'#ff8a2a',big?220:110,big?.6:.35);burst(x,y,14,big?46:22,['#fff3a0','#ffb030',col,'#ff4a00'],big?260:170,big?7:5,.6);
  for(let i=0;i<(big?14:6);i++)part({x:x+rand(-10,10),y:y+rand(-10,10),z:10,vz:rand(20,60),size:rand(8,16),col:'rgba(60,50,45,.5)',add:false,life:rand(.6,1.1),shrink:false})}
function jagged(x0,y0,x1,y1){const pts=[[x0,y0]],n=Math.max(4,hyp(x1-x0,y1-y0)/26|0);const nx=-(y1-y0),ny=x1-x0,l=hyp(nx,ny)||1;
  for(let i=1;i<n;i++){const k=i/n,o=rand(-14,14);pts.push([Math.round(x0+(x1-x0)*k+nx/l*o),Math.round(y0+(y1-y0)*k+ny/l*o)])}pts.push([Math.round(x1),Math.round(y1)]);return pts}

/* ---------------- Logg / meddelanden ---------------- */
const tag=p=>`<span style="color:${p.color}">${esc(p.name)}</span>`;
const byId=id=>G.players.find(p=>p.id===id);
function logLine(html){if(G.demo)return;const d=document.createElement('div');d.innerHTML=html;$('log').appendChild(d);while($('log').children.length>6)$('log').firstChild.remove();setTimeout(()=>d.remove(),7200)}
function announce(txt,small){if(G.demo)return;const a=$('announce');a.className='';void a.offsetWidth;a.textContent=txt;a.className='go'+(small?' small':'')}
let errT=0;function errMsg(txt){const e=$('err');e.textContent=txt;e.className='show';clearTimeout(errT);errT=setTimeout(()=>e.className='',900);sfx('err')}

/* Every effect that can be shared over the network. Arguments must be plain data (numbers, strings, arrays). */
const FX={
  burst, flash,
  explode:explodeFx,
  dmg(id,x,y,amt){const p=byId(id);G.texts.push({x,y,z:52,txt:'-'+amt,col:p&&p===G.me?'#ff5a5a':'#ffd27a',life:1.1})},
  heal(x,y,amt){G.texts.push({x,y,z:60,txt:'+'+amt,col:'#5aff6a',life:1.1});for(let i=0;i<8;i++)part({x:x+rand(-10,10),y:y+rand(-6,6),z:rand(10,40),vz:rand(30,60),size:rand(2,4),col:i&1?'#ff3a4a':'#5aff6a',life:rand(.4,.8)})},
  lava(x,y,amt){G.texts.push({x,y,z:52,txt:'-'+amt,col:'#ff8a3a',life:1.1})},
  bolt(pts){G.bolts.push({pts,life:.25,ml:.25})},
  ring(x,y,col,r,life){G.bolts.push({ring:1,x,y,col,r,life,ml:life})},
  scorch(x,y,r,a){G.scorch.push({x,y,r,a})},
  killfx(x,y,col,char,face){G.corpses.push({x,y,col,char:char||'wizard',face:face||1,t:0});burst(x,y,20,26,['#ffb030','#ff4a00','#fff1a0'],200,6,.8);flash(x,y,'#ff7a20',160,.7);
    for(let i=0;i<3;i++)G.bolts.push({ring:1,x,y,col:'#ffb040',r:24+i*16,life:.5+i*.15,ml:.5+i*.15});
    for(let i=0;i<18;i++)part({x:x+rand(-14,14),y:y+rand(-8,8),z:rand(5,30),vz:rand(30,90),size:rand(10,20),col:'rgba(40,35,30,.5)',add:false,shrink:false,life:rand(.8,1.6)})},
  shake(v){G.shake=Math.max(G.shake,v)},
  shove(x,y,r,col,hit){G.bolts.push({ring:1,x,y,col:'#ffffff',r:r*1.15,life:.3,ml:.3},{ring:1,x,y,col,r:r*.9,life:.42,ml:.42});
    for(let i=0;i<18;i++){const a=i/18*TAU;part({x:x+Math.cos(a)*r*.5,y:y+Math.sin(a)*r*.5,z:4,vx:Math.cos(a)*220,vy:Math.sin(a)*220,vz:20,size:rand(3,5),col:'rgba(220,210,190,.6)',add:false,shrink:true,life:.35})}
    if(hit){flash(x,y,'#ffe9a0',r*1.6,.25);G.shake=Math.max(G.shake,3)}},
  whirl(x,y,r){for(let i=0;i<3;i++)G.bolts.push({ring:1,x,y,col:'#e6edf3',r:r*(.6+i*.25),life:.3+i*.08,ml:.3+i*.08});burst(x,y,20,26,['#ffffff','#cfe8ff','#9aa0a6'],260,3,.35,0);flash(x,y,'#cfe8ff',r*1.4,.3)},
  gust(x,y,ang,range){for(let i=0;i<46;i++){const a=ang+rand(-.6,.6),v=rand(260,520);part({x:x+Math.cos(a)*20,y:y+Math.sin(a)*20,z:rand(4,30),vx:Math.cos(a)*v,vy:Math.sin(a)*v,size:rand(2,4),col:Math.random()<.5?'#e8f6ff':'#ffffff',life:range/v})}
    flash(x+Math.cos(ang)*range*.5,y+Math.sin(ang)*range*.5,'#cfe8ff',range*.6,.35)},
  swapfx(x1,y1,x2,y2){for(const[x,y]of[[x1,y1],[x2,y2]]){burst(x,y,24,26,['#ffe27a','#ffffff','#fff3b0'],180,4,.6,0);G.bolts.push({ring:1,x,y,col:'#ffe27a',r:40,life:.5,ml:.5});flash(x,y,'#ffd84a',110,.5)}},
  poof(x,y){for(let i=0;i<16;i++)part({x:x+rand(-12,12),y:y+rand(-8,8),z:rand(10,40),vz:rand(10,40),size:rand(7,13),col:'rgba(255,255,255,.8)',add:false,shrink:false,life:rand(.5,.9)})},
  fart(x,y){for(let i=0;i<22;i++)part({x:x+rand(-10,10),y:y+rand(-6,6),z:rand(2,20),vx:rand(-60,60),vy:rand(-40,40),vz:rand(20,70),size:rand(9,16),col:'rgba(150,190,90,.55)',add:false,shrink:false,life:rand(.8,1.4)});
    burst(x,y,6,20,['#ff7ad1','#ffb0e0'],220,4,.5);flash(x,y,'#ff7ad1',120,.4);sfx('fart')},
  hexfx(x,y){for(let i=0;i<20;i++){const a=rand(0,TAU);part({x:x+Math.cos(a)*10,y:y+Math.sin(a)*8,z:rand(10,40),vx:Math.cos(a)*60,vy:Math.sin(a)*40,vz:rand(30,80),size:rand(3,6),col:i&1?'#7dff6a':'#b066ff',life:rand(.5,.9)})}flash(x,y,'#7dff6a',100,.4)},
  bellfx(x,y,r){G.bolts.push({ring:1,x,y,col:'#ffe08a',r:r*1.1,life:.45,ml:.45},{ring:1,x,y,col:'#c08a30',r:r*.7,life:.6,ml:.6});
    burst(x,y,6,26,['#ffe08a','#c08a30','#8a5a20'],240,5,.6,300);flash(x,y,'#ffd27a',r*1.8,.4);E('scorch',x,y,r*.5|0,.4)},
  sfx(n){sfx(n)},
  ann(k,a,b){
    if(G.demo)return;
    switch(k){
      case'round':announce(t('roundAnn',a)+(b!=null&&THEME_ORDER[b]?' – '+themeName(THEME_ORDER[b]):''));break;
      case'count':announce(String(a));break;
      case'go':announce(t('go'));break;
      case'win':{const w=byId(a);announce((b?t('timeUp')+' ':'')+(w===G.me?t('youWin'):t('otherWin',w?w.name:'?')));sfx(w===G.me?'win':'go');break}
      case'draw':announce(a?t('timeUp')+' '+t('drawTime'):t('draw'));sfx('go');break;
      case'sudden':announce(t('sudden'));break;
      case'fallen':if(G.me&&G.me.id===a){G.targeting=null;announce(t('fallen'),true)}break;
    }
  },
  log(k,a,b){
    const A=byId(a),B=byId(b);if(!A)return;
    if(k==='kill'&&B)logLine(t('logKill',tag(A),tag(B),hazName()));
    else if(k==='lava')logLine(t('logLava',tag(A),hazName()));
    else if(k==='win')logLine(`${t('logWin',tag(A),b)} <span style="color:#ffd54a">${t('pts')}</span>`);
    else if(k==='left')logLine(t('logLeft',tag(A)));
  }
};
function E(n,...a){FX[n](...a);if(NET.role==='host'&&NET.inGame)NET.ev.push([n,...a])}
