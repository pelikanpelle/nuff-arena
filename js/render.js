'use strict';
/* Nuff Arena – Kamera och ritning av arenan */

/* ---------------- Kamera ---------------- */
const cv=$('game'),ctx=cv.getContext('2d');
let DPR=1,VW=0,VH=0;
// s: zoom, ox/oy: arena centre on screen, fx/fy: gentle follow offset (world units), cx/cy: final world origin on screen
const CAM={s:1,base:1,zoom:1,tzoom:1.35,ox:0,oy:0,fx:0,fy:0,cx:0,cy:0};
let vignette=null;
/* Graphics quality. 2 = sharp (full screen resolution), 1 = normal, 0 = light (fewer effects).
   'auto' starts high and steps down by itself if the game runs slowly. */
const QUALITY={mode:(()=>{try{return localStorage.getItem('nuff_q')||'auto'}catch(e){return 'auto'}})(),level:2};
if(QUALITY.mode!=='auto')QUALITY.level=+QUALITY.mode;
function setQualityLevel(l){QUALITY.level=l;resize()}
function resize(){
  const dpr=window.devicePixelRatio||1;DPR=QUALITY.level>=2?Math.min(dpr,2):QUALITY.level===1?Math.min(dpr,1.25):Math.min(dpr,1)*.8;VW=innerWidth;VH=innerHeight;
  cv.width=VW*DPR;cv.height=VH*DPR;cv.style.width=VW+'px';cv.style.height=VH+'px';
  const top=34,bot=172,h=Math.max(200,VH-top-bot),span=2*VIEW_R+110;
  CAM.base=Math.min(VW/span,h/(span*P));CAM.s=CAM.base*CAM.zoom;CAM.ox=VW/2;CAM.oy=top+h/2+8;
  CAM.cx=CAM.ox-CAM.fx*CAM.s;CAM.cy=CAM.oy-CAM.fy*CAM.s*P;
  // the vignette never changes between frames, so draw it once per resize
  vignette=document.createElement('canvas');vignette.width=Math.max(1,VW);vignette.height=Math.max(1,VH);
  const v=vignette.getContext('2d'),vg=v.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.75);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');v.fillStyle=vg;v.fillRect(0,0,VW,VH);
}
addEventListener('resize',resize);resize();
const toWorld=(sx,sy)=>[(sx-CAM.cx)/CAM.s,(sy-CAM.cy)/(CAM.s*P)];

/* Soft glow sprites, cached per colour. Much smoother (and faster) than drawing hard circles. */
const _glow=new Map();
function glow(col){
  let c=_glow.get(col);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.18,rgba(col,1));gr.addColorStop(.5,rgba(col,.38));gr.addColorStop(1,rgba(col,0));
  g.fillStyle=gr;g.fillRect(0,0,64,64);_glow.set(col,c);return c;
}
const _soft=new Map();
function softLight(col){ // light pool without white core, for lighting the ground
  let c=_soft.get(col);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,rgba(col,.9));gr.addColorStop(.45,rgba(col,.35));gr.addColorStop(1,rgba(col,0));
  g.fillStyle=gr;g.fillRect(0,0,64,64);_soft.set(col,c);return c;
}

/* Interpolated position between the last two simulation steps. */
function ip(o){const a=G.alpha===undefined?1:G.alpha;if(o.px===undefined||Math.abs(o.x-o.px)+Math.abs(o.y-o.py)>80)return[o.x,o.y];return[o.px+(o.x-o.px)*a,o.py+(o.y-o.py)*a]}

/* ---------------- Rita ---------------- */
let CX=0,CY=0;
const scr=(x,y,z=0)=>[CX+x*CAM.s,CY+y*CAM.s*P-z*CAM.s];
function drawWarlock(c,sx,sy,k,col,o){
  c.save();c.translate(sx,sy);c.scale(k,k);
  c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,0,17,17*P*.7,0,0,TAU);c.fill();
  const bob=o.moving?Math.abs(Math.sin(o.t*11))*2.2:Math.sin(o.t*2.2)*.7;
  c.translate(0,-bob);const fs=o.fs===undefined?o.face:o.fs;c.scale((fs<0?-1:1)*Math.max(.14,Math.abs(fs)),1);
  const dk=shade(col,-.62),md=shade(col,-.3),sway=o.moving?Math.sin(o.t*11)*2:Math.sin(o.t*1.7)*1.2;
  // cape
  c.fillStyle=shade(col,-.75);c.beginPath();c.moveTo(-6,-32);c.quadraticCurveTo(-20,-16,-19-sway,1);c.lineTo(-4,1);c.closePath();c.fill();
  // robe
  const gr=c.createLinearGradient(-15,0,15,0);gr.addColorStop(0,dk);gr.addColorStop(.45,col);gr.addColorStop(1,dk);
  c.fillStyle=gr;c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(-11,-18,-8,-31);c.lineTo(8,-31);c.quadraticCurveTo(11,-18,15,0);c.quadraticCurveTo(0,4.5,-15,0);c.fill();
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(0,4.5,15,0);c.lineTo(14,-4);c.quadraticCurveTo(0,0,-14,-4);c.fill();
  c.strokeStyle='#d7b25a';c.lineWidth=1.4;c.beginPath();c.moveTo(1,-30);c.lineTo(1,2);c.stroke();
  c.beginPath();c.moveTo(-14.5,-1.5);c.quadraticCurveTo(0,3.5,14.5,-1.5);c.stroke();
  c.fillStyle='#2a1d10';c.fillRect(-9,-18,18,3);c.fillStyle='#d7b25a';c.fillRect(-1.5,-18.5,4,4);
  // staff
  const raise=o.cast>0?clamp(o.cast/.28,0,1):0;
  const topx=14+raise*3,topy=-50-raise*8;
  c.strokeStyle='#3a2410';c.lineWidth=2.8;c.beginPath();c.moveTo(11,3);c.lineTo(topx,topy);c.stroke();
  c.strokeStyle='#6b4a22';c.lineWidth=1;c.beginPath();c.moveTo(11.5,2);c.lineTo(topx+.5,topy);c.stroke();
  c.strokeStyle='#bfa060';c.lineWidth=1.5;c.beginPath();c.arc(topx,topy-3,4.5,Math.PI*.15,Math.PI*.85,true);c.stroke();
  const orbR=3.6+raise*3+Math.sin(o.t*6)*.4;
  const og=c.createRadialGradient(topx,topy-3,0,topx,topy-3,orbR*3.2);og.addColorStop(0,'#fff');og.addColorStop(.25,shade(col,.4));og.addColorStop(1,rgba(col,0));
  c.fillStyle=og;c.beginPath();c.arc(topx,topy-3,orbR*3.2,0,TAU);c.fill();
  // arm
  c.fillStyle=md;c.beginPath();c.ellipse(9,-20+(-raise*6),4,7,-.5,0,TAU);c.fill();
  c.fillStyle='#c9b8a0';c.beginPath();c.arc(11.5,-14-raise*10,2.4,0,TAU);c.fill();
  // shoulders
  c.fillStyle='#2b2420';c.beginPath();c.ellipse(-8,-30,6.5,4,-.2,0,TAU);c.ellipse(8,-30,6.5,4,.2,0,TAU);c.fill();
  c.fillStyle='#4a3f36';c.beginPath();c.moveTo(-12,-31);c.lineTo(-15,-38);c.lineTo(-8,-33);c.fill();c.beginPath();c.moveTo(12,-31);c.lineTo(15,-38);c.lineTo(8,-33);c.fill();
  // hood
  c.fillStyle=md;c.beginPath();c.moveTo(-8.5,-29);c.quadraticCurveTo(-11,-44,1,-51);c.quadraticCurveTo(-2,-47,4,-45);c.quadraticCurveTo(10,-40,8.5,-29);c.closePath();c.fill();
  c.fillStyle='#070504';c.beginPath();c.ellipse(2.5,-37,4.4,5.2,0,0,TAU);c.fill();
  c.fillStyle='#d6ff7a';c.fillRect(1,-38.6,1.7,1.4);c.fillRect(4.2,-38.6,1.7,1.4);
  c.fillStyle='rgba(214,255,122,.25)';c.beginPath();c.arc(3.4,-38,3.4,0,TAU);c.fill();
  if(o.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,o.flash*5)*.6;c.fillStyle='#fff';c.beginPath();c.ellipse(0,-24,13,26,0,0,TAU);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  c.restore();
}
function drawEntity(e){
  const s=CAM.s;
  if(e.kind==='p'){const p=e.o,[px,py]=e.pos,[x,y0]=scr(px,py),air=(p.air||0)*s,y=y0-air,top=(p.sheep>0?30:charTop(p))*s;
    if(air>0){const k=Math.max(.35,1-air/(120*s));ctx.fillStyle=`rgba(0,0,0,${.45*k})`;ctx.beginPath();ctx.ellipse(x,y0,p.r*1.1*s*k,p.r*1.1*s*P*.7*k,0,0,TAU);ctx.fill()}
    const o={char:p.char,ang:p.ang,t:G.time+p.id*1.7,moving:p.moving||!!p.dash,face:p.face,fs:p.fs,cast:p.cast,flash:p.hitFlash,noShadow:air>0,col:p.color};
    if(QUALITY.level>0){ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=Math.max(2,2.6*s)} // dark outline, like WC3 units
    if(p.sheep>0)drawSheep(ctx,x,y,s,o);else drawCharacter(ctx,x,y,s,p.color,o);
    ctx.shadowBlur=0;ctx.shadowColor='transparent';
    if(p.hex>0){ctx.globalCompositeOperation='lighter';const a=.4+.2*Math.sin(G.time*9);ctx.globalAlpha=a;ctx.drawImage(glow('#7dff6a'),x-26*s,y-top*.55-26*s,52*s,52*s);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      for(let i=0;i<4;i++){const an=G.time*2.4+i*1.57;ell(ctx,x+Math.cos(an)*16*s,y-top*.35+Math.sin(an)*5*s,2.2*s,2.2*s,i&1?'#7dff6a':'#b066ff')}}
    if(p.stun>0){for(let i=0;i<4;i++){const an=G.time*5+i*1.57,sx=x+Math.cos(an)*11*s,sy=y-top-3*s+Math.sin(an)*3.5*s;ctx.fillStyle='#ffe27a';ctx.beginPath();
      for(let k=0;k<10;k++){const aa=k*Math.PI/5,rr=(k&1?1.4:3.4)*s;ctx.lineTo(sx+Math.cos(aa)*rr,sy+Math.sin(aa)*rr)}ctx.closePath();ctx.fill()}}
    if(p.shield>0){const a=.35+.15*Math.sin(G.time*20);ctx.strokeStyle=`rgba(120,250,255,${a+.3})`;ctx.fillStyle=`rgba(120,250,255,${a*.35})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y-top*.42,(p.r+8)*s,top*.56,0,0,TAU);ctx.fill();ctx.stroke()}
    // hp bar
    const w=34*s,h=Math.max(3,3.6*s),bx=x-w/2,by=y-top-6*s,f=clamp(p.hp/p.maxhp,0,1);
    ctx.fillStyle='#000';ctx.fillRect(bx-1,by-1,w+2,h+2);ctx.fillStyle='#3a0a0a';ctx.fillRect(bx,by,w,h);
    ctx.fillStyle=`hsl(${f*115},90%,45%)`;ctx.fillRect(bx,by,w*f,h);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by,w*f,h/2.5);
    if(p.crown){const cx=x,cy=by-8*s,cw=9.5*s;ctx.fillStyle='#ffd54a';ctx.strokeStyle='#5a3a10';ctx.lineWidth=Math.max(1,s);ctx.beginPath();
      ctx.moveTo(cx-cw,cy);ctx.lineTo(cx-cw,cy-cw*.9);ctx.lineTo(cx-cw*.5,cy-cw*.45);ctx.lineTo(cx,cy-cw*1.2);ctx.lineTo(cx+cw*.5,cy-cw*.45);ctx.lineTo(cx+cw,cy-cw*.9);ctx.lineTo(cx+cw,cy);ctx.closePath();ctx.fill();ctx.stroke();
      ell(ctx,cx,cy-cw*1.2,1.4*s,1.4*s,'#ff4a4a')}
    if(G.showNames){ctx.font=`${Math.max(10,11*s)|0}px Georgia,serif`;ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText(p.name,x+1,by-4+1);ctx.fillStyle=p.color;ctx.fillText(p.name,x,by-4)}
  }else if(e.kind==='pr'){const pr=e.o,[qx,qy]=e.pos;
    if(pr.type==='barrel'){const[x,y]=scr(qx,qy);drawBarrel(ctx,x,y,s,(qx+qy)*.06*(pr.vx>=0?1:-1));return}
    if(pr.type==='chicken'){const[x,y]=scr(qx,qy);drawChicken(ctx,x,y,s*1.15,{t:G.time+qx*.01,face:pr.vx>=0?1:-1});return}
    if(pr.type==='sheep'||pr.type==='swap'){const[x,y]=scr(qx,qy,AIMZ[pr.type]),r=pr.r*s,sp=G.time*8;
      ctx.globalCompositeOperation='lighter';ctx.drawImage(glow(pr.type==='swap'?'#ffd84a':'#dfe8ff'),x-r*3.2,y-r*3.2,r*6.4,r*6.4);ctx.globalCompositeOperation='source-over';
      if(pr.type==='sheep'){for(let i=0;i<5;i++){const a=sp+i*1.26;ell(ctx,x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.45,r*.5,r*.45,'#ffffff')}ell(ctx,x,y,r*.45,r*.45,'#2a2420')}
      else{ctx.fillStyle='#fff6c8';ctx.beginPath();for(let i=0;i<10;i++){const a=sp*.5+i*Math.PI/5,rr=i&1?r*.35:r*.9;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fill()}
      return}
    if(pr.type==='hex'){const[x,y]=scr(qx,qy,AIMZ.hex),r=pr.r*s,sp=G.time*6;
      ctx.globalCompositeOperation='lighter';ctx.drawImage(glow('#7dff6a'),x-r*3.2,y-r*3.2,r*6.4,r*6.4);ctx.globalCompositeOperation='source-over';
      for(let i=0;i<3;i++){const a=sp+i*2.1;ell(ctx,x+Math.cos(a)*r*.9,y+Math.sin(a)*r*.6,r*.22,r*.22,'#b066ff')}
      ell(ctx,x,y-r*.1,r*.62,r*.58,'#eaffd8');ctx.fillStyle='#1a2a10';ctx.fillRect(x-r*.4,y-r*.25,r*.28,r*.3);ctx.fillRect(x+r*.12,y-r*.25,r*.28,r*.3);ctx.fillRect(x-r*.25,y+r*.25,r*.5,r*.14);return}
    if(pr.type==='grav'){const[x,y]=scr(qx,qy,20),r=14*s,sp=G.time*5;
      ctx.globalCompositeOperation='lighter';const gl=glow('#7a3cff');ctx.drawImage(gl,x-r*3,y-r*3,r*6,r*6);ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#05010c';ctx.beginPath();ctx.arc(x,y,r*.85,0,TAU);ctx.fill();
      ctx.strokeStyle='rgba(190,140,255,.85)';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x,y,r*(1.1+i*.35),sp+i*2,sp+i*2+2.2);ctx.stroke()}return}
    const z=pr.type==='homing'?18:16,[x,y]=scr(qx,qy,z),r=pr.r*s;const[sx2,sy2]=scr(qx,qy);
    ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(sx2,sy2,r*.9,r*P*.55,0,0,TAU);ctx.fill();
    const fl=1+Math.sin(G.time*40+qx)*.12;
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(glow(pr.col),x-r*3.4*fl,y-r*3.4*fl,r*6.8*fl,r*6.8*fl);
    ctx.drawImage(glow(pr.type==='homing'?'#f0d0ff':'#ffe08a'),x-r*1.3,y-r*1.3,r*2.6,r*2.6);
    ctx.globalCompositeOperation='source-over';
    if(pr.type==='homing'){ctx.fillStyle='#2a0040';ctx.fillRect(x-r*.45,y-r*.25,r*.28,r*.3);ctx.fillRect(x+r*.17,y-r*.25,r*.28,r*.3)}
  }else if(e.kind==='m'&&e.o.bell){const m=e.o,f=Math.max(0,m.t/m.d),h=f*420,[x,y]=scr(m.x,m.y,h),k=s*1.25;
    drawBell(ctx,x,y,k,f);
  }else if(e.kind==='m'){const m=e.o,f=Math.max(0,m.t/m.d);const h=f*520;const[x,y]=scr(m.x+m.ang*h*.6,m.y-h*.15,h),r=16*s;
    ctx.globalCompositeOperation='lighter';
    for(let i=1;i<7;i++){const[tx,ty]=scr(m.x+m.ang*(h+i*26)*.6,m.y-(h+i*26)*.15,h+i*26),rr=r*(1.6-i*.17);ctx.globalAlpha=.55-i*.07;ctx.drawImage(glow('#ff7a20'),tx-rr*1.6,ty-rr*1.6,rr*3.2,rr*3.2)}
    ctx.globalAlpha=1;ctx.drawImage(glow('#ffb040'),x-r*2.6,y-r*2.6,r*5.2,r*5.2);
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='#3a2a20';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.strokeStyle='#ff9a3a';ctx.lineWidth=1.5;ctx.stroke();
  }
}
function drawAim(me,mx,my){
  // A dashed guide from your warlock toward where the spell will go.
  const id=G.targeting||'fireball';if(SPELLS[id].self)return;
  const[ax,ay]=aimPoint(id);let dx=ax-mx,dy=ay-my;const d=hyp(dx,dy);if(d<12)return;dx/=d;dy/=d;
  const range=id==='fireball'?SPELLS.fireball.range:SPELLS[id].range?sv(me,id,'range'):620;
  const len=Math.min(range,G.targeting&&(id==='meteor'||id==='bell'||id==='teleport'||id==='thrust')?Math.min(d,range):range*.9);
  const col=SPELLCOL[id]||'#ffffff',strong=!!G.targeting;
  const x0=mx+dx*26,y0=my+dy*26,x1=mx+dx*len,y1=my+dy*len;
  const gr=ctx.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,rgba(col,strong?.8:.32));gr.addColorStop(1,rgba(col,0));
  ctx.strokeStyle=gr;ctx.lineWidth=strong?3:2;ctx.setLineDash([14,10]);ctx.lineDashOffset=-G.time*60;
  ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke();ctx.setLineDash([]);
  const hx=mx+dx*Math.min(d,len*.6+40),hy=my+dy*Math.min(d,len*.6+40);
  ctx.fillStyle=rgba(col,strong?.7:.3);ctx.beginPath();ctx.moveTo(hx+dx*14,hy+dy*14);ctx.lineTo(hx-dy*8,hy+dx*8);ctx.lineTo(hx+dy*8,hy-dx*8);ctx.closePath();ctx.fill();
}
let shakeT=0;
function render(fdt=1/60){
  const t=G.time,me=G.me;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  // WC3-style camera: closer in, following your warlock; the mouse wheel zooms
  const inGame=!G.demo&&(G.state==='play'||G.state==='countdown'||G.state==='roundEnd');
  const ze=1-Math.exp(-fdt*6);CAM.zoom+=((inGame?CAM.tzoom:1)-CAM.zoom)*ze;CAM.s=CAM.base*CAM.zoom;const s=CAM.s;
  let tfx=0,tfy=0;if(me&&me.alive&&inGame){tfx=me.x*.6;tfy=me.y*.6}
  const ce=1-Math.exp(-fdt*3);CAM.fx+=(tfx-CAM.fx)*ce;CAM.fy+=(tfy-CAM.fy)*ce;
  CAM.cx=CAM.ox-CAM.fx*s;CAM.cy=CAM.oy-CAM.fy*s*P;
  // smooth (not jittery) screen shake
  shakeT+=fdt;const sh=G.demo?0:G.shake; // calm start page: no shake behind the menu
  const shx=(Math.sin(shakeT*61)*.6+Math.sin(shakeT*97+1.3)*.4)*sh,shy=(Math.sin(shakeT*73+2.1)*.6+Math.sin(shakeT*89+.4)*.4)*sh;
  CX=CAM.cx+shx;CY=CAM.cy+shy;
  // ---- lava, fixed to the world so it moves with the camera ----
  ctx.setTransform(DPR*s,0,0,DPR*s*P,DPR*CX,DPR*CY);
  const wx0=-CX/s-40,wx1=(VW-CX)/s+40,wy0=-CY/(s*P)-40,wy1=(VH-CY)/(s*P)+40;
  const TH=theme(),AS=themeAssets(G.map.theme);
  ctx.save();ctx.scale(1.7,1.7);ctx.translate(t*2.2,t*1.1);ctx.fillStyle=AS.hazard;ctx.fillRect(wx0/1.7-t*2.2,wy0/1.7-t*1.1,(wx1-wx0)/1.7,(wy1-wy0)/1.7);ctx.restore();
  if(QUALITY.level>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.32+.14*Math.sin(t*1.1);ctx.scale(2.2,2.2);ctx.translate(-t*4,t*2.5);ctx.fillStyle=AS.glowPat;ctx.fillRect(wx0/2.2+t*4,wy0/2.2-t*2.5,(wx1-wx0)/2.2,(wy1-wy0)/2.2);ctx.restore()}
  // ---- arena: rocky rim, cliff face down to the lava, stone floor ----
  const R=G.R;
  // glow where the hazard meets the cliff
  if(QUALITY.level>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=rgba(TH.glow,.16);ctx.lineJoin='round';for(const w of[60,34,16]){ctx.lineWidth=w;arenaPath(ctx,16);ctx.stroke()}ctx.restore()}
  const cg=ctx.createLinearGradient(0,-R,0,R+30);cg.addColorStop(0,TH.cliff[0]);cg.addColorStop(.8,TH.cliff[1]);cg.addColorStop(1,TH.cliff[2]);
  ctx.fillStyle=cg;arenaPath(ctx,30);ctx.fill('evenodd');
  ctx.strokeStyle=rgba(TH.glow,.65);ctx.lineWidth=5;arenaPath(ctx,30);ctx.stroke();
  ctx.save();arenaPath(ctx);ctx.clip('evenodd');ctx.drawImage(AS.floor,-GT/2,-GT/2,GT,GT);
  for(const sc of G.scorch){const g=ctx.createRadialGradient(sc.x,sc.y,0,sc.x,sc.y,sc.r);g.addColorStop(0,`rgba(0,0,0,${sc.a})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(sc.x-sc.r,sc.y-sc.r,sc.r*2,sc.r*2)}
  ctx.strokeStyle=rgba(TH.glow,.22);ctx.lineWidth=26;arenaPath(ctx);ctx.stroke();ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=10;arenaPath(ctx);ctx.stroke();
  // dynamic light pools: spells and warlocks light up the stone around them
  ctx.globalCompositeOperation='lighter';
  for(const pr of G.projs){const[x,y]=ip(pr),rr=pr.type==='grav'?120:95;ctx.globalAlpha=pr.type==='grav'?.35:.5;ctx.drawImage(softLight(pr.type==='grav'?'#6a30ff':pr.col),x-rr,y-rr,rr*2,rr*2)}
  for(const p of G.players)if(p.alive){const[x,y]=ip(p);ctx.globalAlpha=.16+(p.cast>0?p.cast:0);ctx.drawImage(softLight(p.color),x-55,y-55,110,110)}
  for(const m of G.meteors){const f=1-Math.max(0,m.t)/m.d,rr=m.r*(1+f);ctx.globalAlpha=.15+f*.5;ctx.drawImage(softLight(m.bell?'#ffd27a':'#ff6a1a'),m.x-rr,m.y-rr,rr*2,rr*2)}
  for(const fl of G.flashes){const f=fl.life/fl.ml;ctx.globalAlpha=f*.9;const rr=fl.r*(1.4-f*.4);ctx.drawImage(softLight(fl.col),fl.x-rr,fl.y-rr,rr*2,rr*2)}
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.restore();
  ctx.strokeStyle='rgba(15,10,6,.85)';ctx.lineWidth=5;arenaPath(ctx);ctx.stroke();
  ctx.strokeStyle=rgba(TH.rim,.55);ctx.lineWidth=1.6;arenaPath(ctx,0,2);ctx.stroke();
  // meteor indicators
  for(const m of G.meteors){const f=1-Math.max(0,m.t)/m.d;ctx.fillStyle=m.bell?`rgba(255,210,90,${.1+f*.18})`:`rgba(255,60,0,${.12+f*.2})`;ctx.strokeStyle=m.bell?`rgba(255,225,130,${.5+f*.5})`:`rgba(255,140,40,${.5+f*.5})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,TAU);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(m.x,m.y,m.r*f,0,TAU);ctx.stroke()}
  for(const pr of G.projs)if(pr.type==='grav'){const[gx,gy]=ip(pr);ctx.strokeStyle='rgba(140,80,255,.45)';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(gx,gy,pr.rad,0,TAU);ctx.stroke();ctx.setLineDash([]);
    const g=ctx.createRadialGradient(gx,gy,0,gx,gy,pr.rad);g.addColorStop(0,'rgba(40,0,80,.45)');g.addColorStop(1,'rgba(40,0,80,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(gx,gy,pr.rad,0,TAU);ctx.fill()}
  // whoopee cushions (a little transparent until armed)
  for(const tr of G.traps){ctx.globalAlpha=tr.arm>0?.45:1;const wob=1+Math.sin(t*6+tr.x)*.04;
    ctx.fillStyle='#d94fa8';ctx.beginPath();ctx.ellipse(tr.x,tr.y,17*wob,15/wob,0,0,TAU);ctx.fill();ctx.fillStyle='#ff8ad6';ctx.beginPath();ctx.ellipse(tr.x-3,tr.y-3,11*wob,9/wob,0,0,TAU);ctx.fill();
    ctx.fillStyle='#b83a8a';ctx.fillRect(tr.x+14,tr.y-3,7,6);ctx.globalAlpha=1}
  for(const b of G.bolts)if(b.ring){const f=1-b.life/b.ml;ctx.strokeStyle=rgba(b.col,1-f);ctx.lineWidth=4*(1-f)+1;ctx.beginPath();ctx.arc(b.x,b.y,(b.r||30)*(.3+f),0,TAU);ctx.stroke()}
  for(const p of G.players)if(p.alive&&p.swingT>0){const[x,y]=ip(p),f=1-p.swingT/MELEE.windup,rad=p.r+MELEE.reach+14;
    ctx.fillStyle=rgba(p.color,.08+f*.14);ctx.beginPath();ctx.arc(x,y,rad,0,TAU);ctx.fill();
    ctx.strokeStyle=rgba(p.color,.35+f*.5);ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,rad*(1.35-f*.35),0,TAU);ctx.stroke();
    ctx.strokeStyle=`rgba(255,255,255,${.25+f*.6})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,rad,-Math.PI/2,-Math.PI/2+f*TAU);ctx.stroke()}
  if(me&&me.alive){const[mx,my]=ip(me);ctx.strokeStyle='#38ff38';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(mx,my,me.r+6,0,TAU);ctx.stroke();
    if(G.state==='play'&&G.mouseIn&&!G.demo)drawAim(me,mx,my)}
  if(G.moveMark){const m=G.moveMark,f=m.t/.6;ctx.strokeStyle=`rgba(60,255,60,${f})`;ctx.lineWidth=2;for(let i=0;i<4;i++){const a=i*Math.PI/2+t*3,rr=6+f*10;ctx.beginPath();ctx.arc(m.x,m.y,rr,a,a+.9);ctx.stroke()}}
  if(G.targeting&&me&&me.alive){const id=G.targeting;const range=SPELLS[id].range?sv(me,id,'range'):0;const[wx,wy]=aimPoint(id),[mx,my]=ip(me);
    if(range){ctx.strokeStyle='rgba(255,255,255,.22)';ctx.setLineDash([10,8]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(mx,my,range,0,TAU);ctx.stroke();ctx.setLineDash([])}
    if(id==='bell'){const r=SPELLS.bell.radius,dd=hyp(wx-mx,wy-my),kk=dd>range?range/dd:1,bx=mx+(wx-mx)*kk,by=my+(wy-my)*kk;ctx.fillStyle='rgba(255,210,90,.16)';ctx.strokeStyle='rgba(255,225,130,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(bx,by,r,0,TAU);ctx.fill();ctx.stroke()}
    if(id==='meteor'){const r=sv(me,id,'radius');ctx.fillStyle='rgba(255,80,0,.18)';ctx.strokeStyle='rgba(255,160,60,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(wx,wy,r,0,TAU);ctx.fill();ctx.stroke()}
    else if(id==='gravity'){ctx.strokeStyle='rgba(150,90,255,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(wx,wy,SPELLS.gravity.radius,0,TAU);ctx.stroke()}}
  // lava bubbles
  for(const q of G.parts)if(q.bubble){const f=1-q.life/q.ml;ctx.strokeStyle=`rgba(${TH.bubble},${1-f})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q.x,q.y,q.size*(.4+f),0,TAU);ctx.stroke()}
  ctx.setTransform(DPR,0,0,DPR,0,0);
  // rocks in the lava
  for(const rk of AS.rocks){if(sdArena(rk.x,rk.y,R0)>-50)continue;const fl=G.map.theme==='void'?Math.sin(t*1.5+rk.bob)*4:0;const[x,y]=scr(rk.x,rk.y,fl);if(x<-80||x>VW+80||y<-80||y>VH+80)continue;const im=rk.img;ctx.drawImage(im.c,x-im.ax*s,y-im.ay*s,im.W*s,im.W*s)}
  // wizards sinking into the lava
  for(const cp of G.corpses){const[x,y]=scr(cp.x,cp.y),f=Math.min(1,cp.t/1.3),h=charTop({char:cp.char})*s;
    ctx.save();ctx.beginPath();ctx.rect(x-60*s,y-h*2,120*s,h*2);ctx.clip();ctx.globalAlpha=1-f*.6;
    drawCharacter(ctx,x,y+h*f,s,shade(cp.col,-.35*f),{char:cp.char,t:G.time*3,moving:true,face:cp.face||1,noShadow:true});ctx.restore();
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-f)*.9;ctx.drawImage(glow(TH.glow),x-30*s,y-16*s,60*s,32*s);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  // ---- upright things, sorted back to front ----
  const ents=[];
  for(const p of G.players)if(p.alive){const pos=ip(p);ents.push({y:pos[1],kind:'p',o:p,pos})}
  for(const pr of G.projs){const pos=ip(pr);ents.push({y:pos[1],kind:'pr',o:pr,pos})}
  ents.sort((a,b)=>a.y-b.y);for(const e of ents)drawEntity(e);
  for(const m of G.meteors)drawEntity({kind:'m',o:m});
  // particles: smoke normally, fire as soft additive glows
  for(const q of G.parts){if(q.bubble||q.add)continue;const[x,y]=scr(q.x,q.y,q.z);const f=q.life/q.ml,r=Math.max(.5,q.size*s*(q.shrink?f:1));
    ctx.globalAlpha=Math.min(1,f*1.6);ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  ctx.globalCompositeOperation='lighter';
  for(const q of G.parts){if(q.bubble||!q.add)continue;const[x,y]=scr(q.x,q.y,q.z);const f=q.life/q.ml,r=Math.max(.6,q.size*s*(q.shrink?f:1))*2.2;
    ctx.globalAlpha=Math.min(1,f*1.6);if(q.col[0]==='#')ctx.drawImage(glow(q.col),x-r,y-r,r*2,r*2);else{ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(x,y,r*.45,0,TAU);ctx.fill()}}
  ctx.globalAlpha=1;
  // lightning
  for(const b of G.bolts){if(b.ring)continue;const f=b.life/b.ml;ctx.beginPath();b.pts.forEach(([x,y],i)=>{const[sx,sy]=scr(x,y,22);i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)});
    ctx.strokeStyle=`rgba(90,160,255,${.35*f})`;ctx.lineWidth=14*s;ctx.stroke();ctx.strokeStyle=`rgba(150,210,255,${.8*f})`;ctx.lineWidth=4*s;ctx.stroke();ctx.strokeStyle=`rgba(255,255,255,${f})`;ctx.lineWidth=1.6*s;ctx.stroke()}
  ctx.globalCompositeOperation='source-over';
  // floating text
  ctx.textAlign='center';ctx.font=`bold ${Math.max(12,15*s)|0}px Georgia,serif`;
  for(const tx of G.texts){const[x,y]=scr(tx.x,tx.y,tx.z);ctx.globalAlpha=Math.min(1,tx.life*2);ctx.fillStyle='#000';ctx.fillText(tx.txt,x+1,y+1);ctx.fillStyle=tx.col;ctx.fillText(tx.txt,x,y)}
  ctx.globalAlpha=1;
  if(vignette)ctx.drawImage(vignette,0,0,VW,VH);
  updateCursor();
}

/* Our own medieval cursors (drawn as SVG): a golden claw-pointer, and a rune reticle when aiming. */
const CURSOR_NORMAL=`url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#fff2b0'/><stop offset='.5' stop-color='#d7a23a'/><stop offset='1' stop-color='#6a4a14'/></linearGradient></defs><path d='M2 2 L11 27 L15 18 L24 28 L28 24 L18 14 L27 10 Z' fill='url(#g)' stroke='#1a1008' stroke-width='1.8' stroke-linejoin='round'/><path d='M6 7 L12 21' stroke='#fff6d0' stroke-width='1.1' opacity='.75'/></svg>")}") 2 2, auto`;
const CURSOR_AIM=`url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32'><circle cx='16' cy='16' r='10' fill='none' stroke='#1a0804' stroke-width='4'/><circle cx='16' cy='16' r='10' fill='none' stroke='#ffcf5a' stroke-width='2'/><path d='M16 1v8M16 23v8M1 16h8M23 16h8' stroke='#1a0804' stroke-width='4'/><path d='M16 2v6M16 24v6M2 16h6M24 16h6' stroke='#ff7a2a' stroke-width='2'/><circle cx='16' cy='16' r='1.8' fill='#fff2b0'/></svg>")}") 16 16, crosshair`;
document.body.style.cursor=CURSOR_NORMAL;
let _curAim=null;function updateCursor(){const aim=!!G.targeting;if(aim!==_curAim){_curAim=aim;cv.style.cursor=aim?CURSOR_AIM:CURSOR_NORMAL}}
cv.addEventListener('wheel',e=>{if(G.demo)return;e.preventDefault();CAM.tzoom=clamp(CAM.tzoom*(e.deltaY>0?.9:1.11),.85,1.9)},{passive:false});
