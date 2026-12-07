'use strict';
/* Nuff Arena – Kamera, texturer och ritning av arenan */

/* ---------------- Kamera ---------------- */
const cv=$('game'),ctx=cv.getContext('2d');
let DPR=1,VW=0,VH=0;const CAM={s:1,ox:0,oy:0};
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2);VW=innerWidth;VH=innerHeight;
  cv.width=VW*DPR;cv.height=VH*DPR;cv.style.width=VW+'px';cv.style.height=VH+'px';
  const top=34,bot=172,h=Math.max(200,VH-top-bot),span=2*R0+110;
  CAM.s=Math.min(VW/span,h/(span*P));CAM.ox=VW/2;CAM.oy=top+h/2+8;
}
addEventListener('resize',resize);resize();
const toWorld=(sx,sy)=>[(sx-CAM.ox)/CAM.s,(sy-CAM.oy)/(CAM.s*P)];

/* ---------------- Texturer ---------------- */
function makeLava(){
  const S=320,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  g.fillStyle='#4a0700';g.fillRect(0,0,S,S);
  const blob=(x,y,r,col)=>{for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}};
  for(let i=0;i<70;i++)blob(rand(0,S),rand(0,S),rand(20,70),`rgba(${200+rand(0,55)|0},${rand(30,90)|0},0,${rand(.25,.6)})`);
  for(let i=0;i<45;i++)blob(rand(0,S),rand(0,S),rand(6,22),`rgba(255,${rand(160,230)|0},60,${rand(.35,.8)})`);
  for(let i=0;i<30;i++)blob(rand(0,S),rand(0,S),rand(15,45),'rgba(30,0,0,.55)');
  return g.createPattern(c,'repeat');
}
function makeLava2(){
  const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  g.strokeStyle='rgba(255,200,80,.5)';g.lineWidth=2;
  for(let i=0;i<26;i++){g.beginPath();let x=rand(0,S),y=rand(0,S);g.moveTo(x,y);for(let k=0;k<5;k++){x+=rand(-30,30);y+=rand(-30,30);g.lineTo(x,y)}g.stroke()}
  return g.createPattern(c,'repeat');
}
const GT=2*R0+40;
function makeGround(){
  const c=document.createElement('canvas');c.width=c.height=GT;const g=c.getContext('2d');g.translate(GT/2,GT/2);
  g.fillStyle='#1d1813';g.beginPath();g.arc(0,0,GT/2,0,TAU);g.fill();
  let ring=0;
  for(let r0=40;r0<R0+20;r0+=46,ring++){
    const r1=r0+46,n=Math.max(8,Math.round(TAU*(r0+23)/72)),off=ring%2?.5:0;
    for(let i=0;i<n;i++){
      const a0=(i+off)/n*TAU+.014,a1=(i+1+off)/n*TAU-.014;
      const l=rand(20,30),h=rand(24,38),sat=rand(8,18);
      const gr=g.createRadialGradient(0,0,r0,0,0,r1);gr.addColorStop(0,`hsl(${h},${sat}%,${l+4}%)`);gr.addColorStop(1,`hsl(${h},${sat}%,${l-4}%)`);
      g.fillStyle=gr;g.beginPath();g.arc(0,0,r1-2.5,a0,a1);g.arc(0,0,r0+2.5,a1,a0,true);g.closePath();g.fill();
      g.strokeStyle='rgba(255,240,210,.06)';g.lineWidth=1.5;g.beginPath();g.arc(0,0,r1-3.5,a0,a1);g.stroke();
    }
  }
  // center rune stone
  const cg=g.createRadialGradient(0,0,0,0,0,40);cg.addColorStop(0,'#3a3128');cg.addColorStop(1,'#231d17');g.fillStyle=cg;g.beginPath();g.arc(0,0,37,0,TAU);g.fill();
  g.strokeStyle='rgba(255,140,40,.35)';g.lineWidth=2;
  for(let i=0;i<5;i++){const a=i/5*TAU*2-Math.PI/2,b=(i+1)/5*TAU*2-Math.PI/2;g.beginPath();g.moveTo(Math.cos(a)*28,Math.sin(a)*28);g.lineTo(Math.cos(b)*28,Math.sin(b)*28);g.stroke()}
  g.beginPath();g.arc(0,0,31,0,TAU);g.stroke();
  // rune ring
  g.strokeStyle='rgba(255,130,40,.16)';g.lineWidth=3;g.beginPath();g.arc(0,0,176,0,TAU);g.stroke();g.beginPath();g.arc(0,0,198,0,TAU);g.stroke();
  g.fillStyle='rgba(255,140,50,.2)';g.font='bold 16px serif';g.textAlign='center';g.textBaseline='middle';
  const runes='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  for(let i=0;i<36;i++){const a=i/36*TAU;g.save();g.translate(Math.cos(a)*187,Math.sin(a)*187);g.rotate(a+Math.PI/2);g.fillText(runes[i%runes.length],0,0);g.restore()}
  // cracks
  g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1.2;
  for(let i=0;i<60;i++){let a=rand(0,TAU),r=rand(60,R0);let x=Math.cos(a)*r,y=Math.sin(a)*r;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=rand(-18,18);y+=rand(-18,18);g.lineTo(x,y)}g.stroke()}
  // speckle
  for(let i=0;i<14000;i++){const a=rand(0,TAU),r=Math.sqrt(Math.random())*(R0+20);g.fillStyle=Math.random()<.5?`rgba(0,0,0,${rand(.05,.2)})`:`rgba(255,235,200,${rand(.02,.07)})`;g.fillRect(Math.cos(a)*r,Math.sin(a)*r,rand(1,2.5),rand(1,2.5))}
  // moss/ash patches
  for(let i=0;i<40;i++){const a=rand(0,TAU),r=rand(50,R0),x=Math.cos(a)*r,y=Math.sin(a)*r,rr=rand(10,40);const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(10,8,6,.35)');gr.addColorStop(1,'rgba(10,8,6,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}
  return c;
}
const lavaPat=makeLava(),lavaPat2=makeLava2(),groundTex=makeGround();

/* ---------------- Rita ---------------- */
let CX=0,CY=0;
const scr=(x,y,z=0)=>[CX+x*CAM.s,CY+y*CAM.s*P-z*CAM.s];
function drawWarlock(c,sx,sy,k,col,o){
  c.save();c.translate(sx,sy);c.scale(k,k);
  c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.ellipse(0,0,17,17*P*.7,0,0,TAU);c.fill();
  const bob=o.moving?Math.abs(Math.sin(o.t*11))*2.2:Math.sin(o.t*2.2)*.7;
  c.translate(0,-bob);c.scale(o.face,1);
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
  if(e.kind==='p'){const p=e.o;const[x,y]=scr(p.x,p.y);
    drawWarlock(ctx,x,y,s,p.color,{t:G.time+p.id,moving:p.moving||!!p.dash,face:p.face,cast:p.cast,flash:p.hitFlash});
    if(p.shield>0){const a=.35+.15*Math.sin(G.time*20);ctx.strokeStyle=`rgba(120,250,255,${a+.3})`;ctx.fillStyle=`rgba(120,250,255,${a*.35})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y-24*s,24*s,32*s,0,0,TAU);ctx.fill();ctx.stroke()}
    // hp bar
    const w=38*s,h=Math.max(4,4.5*s),bx=x-w/2,by=y-66*s,f=clamp(p.hp/p.maxhp,0,1);
    ctx.fillStyle='#000';ctx.fillRect(bx-1,by-1,w+2,h+2);ctx.fillStyle='#3a0a0a';ctx.fillRect(bx,by,w,h);
    ctx.fillStyle=`hsl(${f*115},90%,45%)`;ctx.fillRect(bx,by,w*f,h);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by,w*f,h/2.5);
    ctx.font=`${Math.max(10,11*s)|0}px Georgia,serif`;ctx.textAlign='center';ctx.fillStyle='#000';ctx.fillText(p.name,x+1,by-4+1);ctx.fillStyle=p.color;ctx.fillText(p.name,x,by-4);
  }else if(e.kind==='pr'){const pr=e.o;
    if(pr.type==='grav'){const[x,y]=scr(pr.x,pr.y,20),r=14*s;const g=ctx.createRadialGradient(x,y,0,x,y,r*2.2);g.addColorStop(0,'#000');g.addColorStop(.45,'#1a0636');g.addColorStop(.6,'#8a4cff');g.addColorStop(1,'rgba(120,60,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.2,0,TAU);ctx.fill();return}
    const[x,y]=scr(pr.x,pr.y,16),r=pr.r*s;const[sx2,sy2]=scr(pr.x,pr.y);
    ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(sx2,sy2,r,r*P*.6,0,0,TAU);ctx.fill();
    ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(x,y,0,x,y,r*2.6);g.addColorStop(0,'#fff');g.addColorStop(.3,pr.type==='homing'?'#e2b0ff':'#ffd060');g.addColorStop(.6,rgba(pr.col,.6));g.addColorStop(1,rgba(pr.col,0));
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.6,0,TAU);ctx.fill();ctx.globalCompositeOperation='source-over';
  }else if(e.kind==='m'){const m=e.o,f=m.t/m.d;const h=f*520;const[x,y]=scr(m.x+m.ang*h*.6,m.y-h*.15,h),r=16*s;
    ctx.globalCompositeOperation='lighter';
    for(let i=1;i<6;i++){const[tx,ty]=scr(m.x+m.ang*(h+i*28)*.6,m.y-(h+i*28)*.15,h+i*28);ctx.fillStyle=`rgba(255,${120+i*15},30,${.35-i*.05})`;ctx.beginPath();ctx.arc(tx,ty,r*(1.3-i*.12),0,TAU);ctx.fill()}
    const g=ctx.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,'rgba(255,220,120,.9)');g.addColorStop(1,'rgba(255,80,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r*2.4,0,TAU);ctx.fill();
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='#3a2a20';ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.strokeStyle='#ff9a3a';ctx.lineWidth=1.5;ctx.stroke();
  }
}
function render(){
  const s=CAM.s,t=G.time;
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  // lava
  ctx.save();ctx.translate(-((t*7)%320),-((t*4)%320));ctx.fillStyle=lavaPat;ctx.fillRect(0,0,VW+320,VH+320);ctx.restore();
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.22+.1*Math.sin(t*1.3);ctx.translate(-((t*-11)%256)-256,-((t*6)%256));ctx.fillStyle=lavaPat2;ctx.fillRect(0,0,VW+512,VH+512);ctx.restore();
  const shx=(Math.random()-.5)*G.shake,shy=(Math.random()-.5)*G.shake;CX=CAM.ox+shx;CY=CAM.oy+shy;
  // ground plane
  ctx.setTransform(DPR*s,0,0,DPR*s*P,DPR*CX,DPR*CY);
  const R=G.R;
  ctx.fillStyle='rgba(255,90,0,.25)';ctx.beginPath();ctx.arc(0,0,R+22,0,TAU);ctx.fill();
  const cg=ctx.createLinearGradient(0,-R,0,R+26);cg.addColorStop(0,'#120a06');cg.addColorStop(.85,'#2a140a');cg.addColorStop(1,'#6a2408');
  ctx.fillStyle=cg;ctx.beginPath();ctx.arc(0,24,R,0,TAU);ctx.fill();
  ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.clip();ctx.drawImage(groundTex,-GT/2,-GT/2);
  for(const sc of G.scorch){const g=ctx.createRadialGradient(sc.x,sc.y,0,sc.x,sc.y,sc.r);g.addColorStop(0,`rgba(0,0,0,${sc.a})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(sc.x-sc.r,sc.y-sc.r,sc.r*2,sc.r*2)}
  const eg=ctx.createRadialGradient(0,0,Math.max(0,R-45),0,0,R);eg.addColorStop(0,'rgba(0,0,0,0)');eg.addColorStop(1,'rgba(90,20,0,.6)');ctx.fillStyle=eg;ctx.fillRect(-R,-R,R*2,R*2);
  ctx.restore();
  ctx.strokeStyle='rgba(255,120,20,.35)';ctx.lineWidth=12;ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.stroke();
  ctx.strokeStyle='#ffb347';ctx.lineWidth=2.2;ctx.stroke();
  // meteor indicators
  for(const m of G.meteors){const f=1-m.t/m.d;ctx.fillStyle=`rgba(255,60,0,${.12+f*.2})`;ctx.strokeStyle=`rgba(255,140,40,${.5+f*.5})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,TAU);ctx.fill();ctx.stroke();ctx.beginPath();ctx.arc(m.x,m.y,m.r*f,0,TAU);ctx.stroke()}
  for(const pr of G.projs)if(pr.type==='grav'){ctx.strokeStyle='rgba(140,80,255,.45)';ctx.lineWidth=2;ctx.setLineDash([8,8]);ctx.lineDashOffset=-t*40;ctx.beginPath();ctx.arc(pr.x,pr.y,pr.rad,0,TAU);ctx.stroke();ctx.setLineDash([]);
    const g=ctx.createRadialGradient(pr.x,pr.y,0,pr.x,pr.y,pr.rad);g.addColorStop(0,'rgba(40,0,80,.45)');g.addColorStop(1,'rgba(40,0,80,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(pr.x,pr.y,pr.rad,0,TAU);ctx.fill()}
  for(const b of G.bolts)if(b.ring){const f=1-b.life/b.ml;ctx.strokeStyle=rgba(b.col,1-f);ctx.lineWidth=4*(1-f)+1;ctx.beginPath();ctx.arc(b.x,b.y,(b.r||30)*(.3+f),0,TAU);ctx.stroke()}
  const me=G.me;
  if(me&&me.alive){ctx.strokeStyle='#38ff38';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(me.x,me.y,23,0,TAU);ctx.stroke()}
  if(G.moveMark){const m=G.moveMark,f=m.t/.6;ctx.strokeStyle=`rgba(60,255,60,${f})`;ctx.lineWidth=2;for(let i=0;i<4;i++){const a=i*Math.PI/2+t*3,rr=6+f*10;ctx.beginPath();ctx.arc(m.x,m.y,rr,a,a+.9);ctx.stroke()}}
  if(G.targeting&&me&&me.alive){const id=G.targeting;const range=SPELLS[id].range?sv(me,id,'range'):0;const[wx,wy]=toWorld(G.mx,G.my);
    if(range){ctx.strokeStyle='rgba(255,255,255,.25)';ctx.setLineDash([10,8]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(me.x,me.y,range,0,TAU);ctx.stroke();ctx.setLineDash([])}
    if(id==='meteor'){const r=sv(me,id,'radius');ctx.fillStyle='rgba(255,80,0,.18)';ctx.strokeStyle='rgba(255,160,60,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(wx,wy,r,0,TAU);ctx.fill();ctx.stroke()}
    else if(id==='gravity'){ctx.strokeStyle='rgba(150,90,255,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(wx,wy,SPELLS.gravity.radius,0,TAU);ctx.stroke()}
    else{ctx.strokeStyle='rgba(255,230,120,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(wx,wy,12,0,TAU);ctx.stroke()}}
  // bubbles (ground particles)
  for(const q of G.parts)if(q.bubble){const f=1-q.life/q.ml;ctx.strokeStyle=`rgba(255,${200-f*80|0},80,${1-f})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q.x,q.y,q.size*(.4+f),0,TAU);ctx.stroke()}
  ctx.setTransform(DPR,0,0,DPR,0,0);
  // entities sorted by y
  const ents=[];
  for(const p of G.players)if(p.alive)ents.push({y:p.y,kind:'p',o:p});
  for(const pr of G.projs)ents.push({y:pr.y,kind:'pr',o:pr});
  ents.sort((a,b)=>a.y-b.y);for(const e of ents)drawEntity(e);
  for(const m of G.meteors)drawEntity({kind:'m',o:m});
  // particles
  for(const pass of[false,true]){ctx.globalCompositeOperation=pass?'lighter':'source-over';
    for(const q of G.parts){if(q.bubble||q.add!==pass)continue;const[x,y]=scr(q.x,q.y,q.z);const f=q.life/q.ml,r=Math.max(.5,q.size*s*(q.shrink?f:1));
      ctx.globalAlpha=Math.min(1,f*1.6);ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}}
  ctx.globalAlpha=1;
  // lightning
  ctx.globalCompositeOperation='lighter';
  for(const b of G.bolts){if(b.ring)continue;const f=b.life/b.ml;ctx.beginPath();b.pts.forEach(([x,y],i)=>{const[sx,sy]=scr(x,y,22);i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)});
    ctx.strokeStyle=`rgba(90,160,255,${.35*f})`;ctx.lineWidth=12*s;ctx.stroke();ctx.strokeStyle=`rgba(150,210,255,${.8*f})`;ctx.lineWidth=4*s;ctx.stroke();ctx.strokeStyle=`rgba(255,255,255,${f})`;ctx.lineWidth=1.6*s;ctx.stroke()}
  ctx.globalCompositeOperation='source-over';
  // floating text
  ctx.textAlign='center';ctx.font=`bold ${Math.max(12,15*s)|0}px Georgia,serif`;
  for(const tx of G.texts){const[x,y]=scr(tx.x,tx.y,tx.z);ctx.globalAlpha=Math.min(1,tx.life*2);ctx.fillStyle='#000';ctx.fillText(tx.txt,x+1,y+1);ctx.fillStyle=tx.col;ctx.fillText(tx.txt,x,y)}
  ctx.globalAlpha=1;
  // vignette
  const vg=ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.35,VW/2,VH/2,Math.max(VW,VH)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');ctx.fillStyle=vg;ctx.fillRect(0,0,VW,VH);
}
