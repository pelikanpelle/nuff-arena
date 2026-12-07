'use strict';
/* Nuff Arena – Partiklar, effekter och meddelanden */

/* ---------------- Partiklar & effekter ---------------- */
function part(o){if(G.parts.length<1600)G.parts.push(Object.assign({z:0,vx:0,vy:0,vz:0,g:0,size:3,col:'#fff',add:true,shrink:true,life:.5},o,{ml:o.life||.5}))}
function burst(x,y,z,n,cols,spd,size,life,g=200){for(let i=0;i<n;i++){const a=rand(0,TAU),v=rand(.2,1)*spd;part({x,y,z,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rand(-.3,1)*spd,g,size:rand(.5,1)*size,col:cols[i%cols.length],life:rand(.5,1)*life})}}
function ftext(x,y,txt,col){G.texts.push({x,y,z:52,txt,col,life:1.1})}
function flash(x,y,col,r,life=.35){if(G.flashes.length<40)G.flashes.push({x,y,col,r,life,ml:life})}
function explodeFx(x,y,col,big){flash(x,y,big?'#ff8a2a':col[0]==='#'?col:'#ff8a2a',big?220:110,big?.6:.35);burst(x,y,14,big?46:22,['#fff3a0','#ffb030',col,'#ff4a00'],big?260:170,big?7:5,.6);
  for(let i=0;i<(big?14:6);i++)part({x:x+rand(-10,10),y:y+rand(-10,10),z:10,vz:rand(20,60),size:rand(8,16),col:'rgba(60,50,45,.5)',add:false,life:rand(.6,1.1),shrink:false})}
function jagged(x0,y0,x1,y1){const pts=[[x0,y0]],n=Math.max(4,hyp(x1-x0,y1-y0)/26|0);const nx=-(y1-y0),ny=x1-x0,l=hyp(nx,ny)||1;
  for(let i=1;i<n;i++){const t=i/n,o=rand(-14,14);pts.push([x0+(x1-x0)*t+nx/l*o,y0+(y1-y0)*t+ny/l*o])}pts.push([x1,y1]);return pts}

/* ---------------- Logg / meddelanden ---------------- */
const tag=p=>`<span style="color:${p.color}">${esc(p.name)}</span>`;
function log(html){if(G.demo)return;const d=document.createElement('div');d.innerHTML=html;$('log').appendChild(d);while($('log').children.length>6)$('log').firstChild.remove();setTimeout(()=>d.remove(),7200)}
function announce(t,small){if(G.demo)return;const a=$('announce');a.className='';void a.offsetWidth;a.textContent=t;a.className='go'+(small?' small':'')}
let errT=0;function errMsg(t){const e=$('err');e.textContent=t;e.className='show';clearTimeout(errT);errT=setTimeout(()=>e.className='',900);sfx('err')}
