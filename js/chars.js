'use strict';
/* Nuff Arena – Kämparnas utseende / Character drawings.
   Every character is drawn with canvas shapes in its team colour, facing right with its
   feet at (0,0). One unit is roughly one world unit at normal size. */

const SKIN='#e8c4a0',SKIN_D='#c99c78',STEEL='#a7adb3',STEEL_D='#6c737a',GOLD='#d7b25a',WOOD='#6b4423',WOOD_D='#3e2712';
function ell(c,x,y,rx,ry,col,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,TAU);c.fill()}
function seg(c,x1,y1,x2,y2,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function vgrad(c,y0,y1,a,b){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function hgrad(c,x0,x1,a,b,m){const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,a);g.addColorStop(.45,m||b);g.addColorStop(1,a);return g}

/* ---------- Svärdsman / Swordsman ---------- */
function drawSwordsman(c,col,o,walk,raise){
  const dk=shade(col,-.55);
  // shield on the far arm
  ell(c,-10,-25,9.5,10.5,shade(col,-.3));c.strokeStyle=GOLD;c.lineWidth=1.6;c.beginPath();c.ellipse(-10,-25,9.5,10.5,0,0,TAU);c.stroke();
  seg(c,-10,-34,-10,-16,1.2,GOLD);seg(c,-18,-25,-2,-25,1.2,GOLD);ell(c,-10,-25,2.4,2.4,STEEL);
  // legs and boots
  seg(c,-3,-16,-3-walk*4,-2,5,'#2e241b');seg(c,3,-16,3+walk*4,-2,5,'#3a2e22');
  ell(c,-2-walk*4,-1,4.5,2.4,'#1e140c');ell(c,4+walk*4,-1,4.5,2.4,'#24180e');
  // tunic
  c.fillStyle=hgrad(c,-12,12,dk,col);c.beginPath();c.moveTo(-9,-35);c.lineTo(9,-35);c.lineTo(12,-13);c.quadraticCurveTo(0,-10,-12,-13);c.closePath();c.fill();
  seg(c,0,-34,0,-13,1,'rgba(0,0,0,.25)');
  c.fillStyle='#3b2814';c.fillRect(-11.5,-20,23,3.2);c.fillStyle=GOLD;c.fillRect(-1.8,-20.6,3.6,4.4);
  // chainmail shoulders
  ell(c,-7,-33,5,3.2,STEEL_D);ell(c,7,-33,5,3.2,STEEL);
  // sword arm
  const hx=12+raise*3,hy=-21-raise*14;
  seg(c,7,-32,hx,hy,5,STEEL);ell(c,hx,hy,2.6,2.6,SKIN);
  const ang=-1.25+raise*1.15,bl=27,ex=hx+Math.cos(ang)*bl,ey=hy+Math.sin(ang)*bl;
  seg(c,hx,hy,ex,ey,3.4,'#e6edf3');seg(c,hx+Math.cos(ang)*4,hy+Math.sin(ang)*4,ex,ey,1,'#ffffff');
  const px=-Math.sin(ang),py=Math.cos(ang);seg(c,hx+Math.cos(ang)*3-px*5,hy+Math.sin(ang)*3-py*5,hx+Math.cos(ang)*3+px*5,hy+Math.sin(ang)*3+py*5,2.4,GOLD);
  ell(c,hx-Math.cos(ang)*3,hy-Math.sin(ang)*3,1.8,1.8,GOLD);
  // head, moustache, kettle helmet with plume
  ell(c,1,-41,6.4,6.6,SKIN);ell(c,4.5,-41.5,1,1.1,'#1a1008');
  c.fillStyle='#5a3a1a';c.beginPath();c.moveTo(1,-37.5);c.quadraticCurveTo(5,-39,8.5,-36);c.quadraticCurveTo(5,-37,1.5,-36.5);c.fill();
  ell(c,1,-45.5,11,2.8,STEEL_D);c.fillStyle=vgrad(c,-53,-45,'#c9cfd5',STEEL);c.beginPath();c.arc(1,-45.5,7.2,Math.PI,0);c.fill();
  c.strokeStyle=col;c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,-52);c.quadraticCurveTo(-6,-60,-12,-55+Math.sin(o.t*4)*1.5);c.stroke();
}

/* ---------- Dvärg / Dwarf ---------- */
function drawDwarf(c,col,o,walk,raise){
  const dk=shade(col,-.55);
  seg(c,-4,-10,-4-walk*3,-2,6,'#3a2a1c');seg(c,4,-10,4+walk*3,-2,6,'#46331f');
  ell(c,-3-walk*3,-1.5,5.5,3,'#24170c');ell(c,5+walk*3,-1.5,5.5,3,'#2c1c0e');
  // barrel body
  c.fillStyle=hgrad(c,-14,14,dk,col);c.beginPath();c.ellipse(0,-19,13.5,12,0,0,TAU);c.fill();
  c.fillStyle='#3b2814';c.fillRect(-13,-13,26,3.4);c.fillStyle=GOLD;c.fillRect(-2.5,-13.6,5,4.6);
  // axe arm
  const hx=11+raise*2,hy=-17-raise*12,ang=-1.9+raise*1.5;
  seg(c,6,-25,hx,hy,5.5,col);ell(c,hx,hy,2.8,2.8,SKIN);
  const ex=hx+Math.cos(ang)*24,ey=hy+Math.sin(ang)*24;seg(c,hx-Math.cos(ang)*5,hy-Math.sin(ang)*5,ex,ey,2.6,WOOD);
  c.save();c.translate(ex,ey);c.rotate(ang);c.fillStyle=vgrad(c,-9,9,'#e8eef3',STEEL_D);c.beginPath();c.moveTo(-6,-1.5);c.quadraticCurveTo(0,-11,4,-9);c.quadraticCurveTo(1,0,4,9);c.quadraticCurveTo(0,11,-6,1.5);c.closePath();c.fill();c.restore();
  // magnificent beard
  c.fillStyle=vgrad(c,-28,-4,'#d9782a','#a8501a');c.beginPath();c.moveTo(-7,-28);c.quadraticCurveTo(-11,-12,-4,-4);c.quadraticCurveTo(-1,-8,1,-3);c.quadraticCurveTo(3,-8,6,-4);c.quadraticCurveTo(12,-12,8,-28);c.closePath();c.fill();
  c.strokeStyle='rgba(90,35,5,.6)';c.lineWidth=.9;for(let i=-4;i<=5;i+=3){c.beginPath();c.moveTo(i,-24);c.quadraticCurveTo(i+1.5,-15,i,-8);c.stroke()}
  // head, nose, horned helmet
  ell(c,1,-31,6.2,5.6,SKIN);ell(c,5.5,-30,3.2,2.5,'#e3927a');ell(c,3.5,-33,1,1,'#1a1008');
  c.fillStyle=vgrad(c,-41,-33,'#b8bec4',STEEL_D);c.beginPath();c.arc(1,-33.5,7.6,Math.PI,0);c.fill();c.fillStyle=GOLD;c.fillRect(-6.6,-34.5,15.2,2.2);
  for(const sd of[-1,1]){c.fillStyle='#efe6d0';c.beginPath();c.moveTo(1+sd*6,-36);c.quadraticCurveTo(1+sd*14,-38,1+sd*13,-47);c.quadraticCurveTo(1+sd*10,-41,1+sd*4,-39);c.closePath();c.fill()}
}

/* ---------- Jätte / Giant ---------- */
function drawGiant(c,col,o,walk,raise){
  const sk='#a9b47e',skd='#7c8a58';
  seg(c,-7,-28,-7-walk*4,-3,10,skd);seg(c,7,-28,7+walk*4,-3,10,sk);
  ell(c,-6-walk*4,-2,7,3.2,'#4a3a24');ell(c,9+walk*4,-2,7,3.2,'#56442a');
  // back arm
  seg(c,-14,-58,-19,-34,8,skd);ell(c,-19,-32,4,4,skd);
  // belly
  c.fillStyle=hgrad(c,-20,20,skd,sk,'#c3cc96');c.beginPath();c.ellipse(0,-50,19,22,0,0,TAU);c.fill();
  ell(c,3,-44,9,9,'rgba(255,255,255,.08)');ell(c,4,-41,1.3,1,'#5a6a3a');
  // fur loincloth and team sash
  c.fillStyle='#6a4a2a';c.beginPath();c.moveTo(-17,-35);c.lineTo(17,-35);c.lineTo(15,-24);c.lineTo(9,-27);c.lineTo(4,-22);c.lineTo(-2,-27);c.lineTo(-8,-22);c.lineTo(-13,-27);c.lineTo(-16,-24);c.closePath();c.fill();
  seg(c,-12,-66,13,-36,6,col);seg(c,-12,-66,13,-36,1.2,shade(col,.35));
  // tiny head with unibrow and underbite
  ell(c,3,-75,7.5,7,sk);ell(c,-3.5,-75,2,3,skd);
  seg(c,0,-79,9,-78.5,1.8,'#2a2a1a');ell(c,3,-76.5,1,1,'#111');ell(c,7.5,-76.5,1,1,'#111');
  c.fillStyle='#f4f0e0';c.beginPath();c.moveTo(3,-71);c.lineTo(4.5,-73.5);c.lineTo(6,-71);c.fill();c.beginPath();c.moveTo(7,-71);c.lineTo(8.3,-73.2);c.lineTo(9.5,-71);c.fill();
  // club arm
  const hx=17,hy=-50-raise*16;seg(c,13,-62,hx,hy,9,sk);ell(c,hx,hy,4.6,4.6,sk);
  c.save();c.translate(hx,hy);c.rotate(-1.95+raise*1.7);
  c.fillStyle=vgrad(c,-8,8,'#8a5a30',WOOD_D);c.beginPath();c.moveTo(-4,-2.6);c.lineTo(34,-7.5);c.quadraticCurveTo(40,0,34,7.5);c.lineTo(-4,2.6);c.closePath();c.fill();
  ell(c,24,-4,1.6,1.2,'#3a2414');ell(c,30,3,1.4,1.1,'#3a2414');c.restore();
}

/* ---------- Grip / Gryphon ---------- */
function drawGryphon(c,col,o,walk,raise){
  const tan='#cfa564',tanD='#9c7840',flap=Math.sin(o.t*(o.moving?13:7))*.55;
  const wing=(back)=>{c.save();c.translate(2,-29);c.rotate(-.5-flap*(back?.7:1));
    const base=back?shade(col,-.45):col;c.fillStyle=base;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-8,-24,-30,-30);c.lineTo(-27,-24);c.lineTo(-33,-21);c.lineTo(-27,-16);c.lineTo(-31,-11);c.lineTo(-22,-8);c.quadraticCurveTo(-12,-2,0,4);c.closePath();c.fill();
    c.strokeStyle=back?'rgba(255,255,255,.15)':'rgba(255,255,255,.55)';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-4-i*2,-1-i);c.lineTo(-24-i*1.5,-26+i*5);c.stroke()}c.restore()};
  wing(true);
  // tail with tuft
  c.strokeStyle=tanD;c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(-19,-24);c.quadraticCurveTo(-30,-22+Math.sin(o.t*3)*3,-31,-34);c.stroke();ell(c,-31,-35,3.4,4,shade(col,-.2));
  // legs: lion hind legs, eagle front legs
  seg(c,-14,-18,-15-walk*4,-3,5,tanD);seg(c,-9,-18,-8+walk*4,-3,5,tan);
  seg(c,9,-20,9+walk*4,-3,3.4,'#e0b040');seg(c,13,-20,14-walk*4,-3,3.4,'#e8c050');
  for(const fx of[9+walk*4,14-walk*4]){seg(c,fx,-3,fx+3,-1,1.4,'#3a2a10');seg(c,fx,-3,fx-2,-1,1.4,'#3a2a10')}
  // body
  c.fillStyle=vgrad(c,-32,-14,'#e2bd80',tanD);c.beginPath();c.ellipse(-3,-23,18.5,9.5,-.05,0,TAU);c.fill();
  // feathered chest and head
  c.fillStyle='#f4f1e8';c.beginPath();c.moveTo(6,-30);c.quadraticCurveTo(18,-40,20,-28);c.quadraticCurveTo(16,-18,6,-18);c.closePath();c.fill();
  ell(c,17,-36,7.4,6.8,'#f7f4ec');
  c.fillStyle='#f7f4ec';c.beginPath();c.moveTo(12,-41);c.lineTo(10,-47);c.lineTo(15,-42);c.fill();
  const open=raise*3;
  poly(c,[[22,-38],[30,-35],[27,-31.5],[22,-33]],'#f0b82a');poly(c,[[22,-33],[27,-31.5+open*.4],[22,-30+open]],'#d89a18');
  ell(c,19,-38,1.9,1.9,'#f0c030');ell(c,19.3,-38,1,1,'#111');
}

/* ---------- Ängel / Angel ---------- */
function drawAngel(c,col,o,walk,raise){
  const flap=Math.sin(o.t*3.2)*.18;
  for(const back of[true,false]){c.save();c.translate(back?-3:-1,-34);c.rotate(-.2-flap*(back?1.2:1)+(back?.15:0));
    for(let i=0;i<6;i++){const a=-1.6+i*.26,L=24-i*1.6;ell(c,Math.cos(a)*L*.55-2,Math.sin(a)*L*.55,L*.55,3.4,back?'#cfd8e4':'#ffffff',a)}c.restore()}
  // robe
  c.fillStyle=vgrad(c,-36,0,'#ffffff','#c9d3df');c.beginPath();c.moveTo(-7,-35);c.lineTo(7,-35);c.quadraticCurveTo(10,-16,13,0);c.quadraticCurveTo(0,3.5,-13,0);c.quadraticCurveTo(-10,-16,-7,-35);c.fill();
  c.strokeStyle='rgba(120,140,170,.35)';c.lineWidth=1;for(const x of[-5,0,5]){c.beginPath();c.moveTo(x*.6,-30);c.quadraticCurveTo(x,-15,x*1.6,0);c.stroke()}
  seg(c,-6,-34,8,-16,3.2,col);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(-12.5,-1);c.quadraticCurveTo(0,2.8,12.5,-1);c.stroke();
  // trumpet arm
  const hx=10+raise*3,hy=-24-raise*10;seg(c,5,-32,hx,hy,4,'#f3f3f3');ell(c,hx,hy,2.2,2.2,SKIN);
  const ta=-.5-raise*.4,tx=hx+Math.cos(ta)*14,ty=hy+Math.sin(ta)*14;seg(c,hx,hy,tx,ty,1.8,GOLD);
  c.save();c.translate(tx,ty);c.rotate(ta);poly(c,[[0,-1],[6,-4.5],[6,4.5],[0,1]],'#f0cc5a');c.restore();
  // head, curls, halo
  ell(c,1,-41,6.2,6.4,SKIN);
  for(const[x,y]of[[-4,-45],[0,-47.5],[4,-46.5],[-5.5,-41],[6,-43]])ell(c,x,y,3.2,3,'#f2c84b');
  c.strokeStyle='#3a2a1a';c.lineWidth=.9;c.beginPath();c.arc(3,-40.5,1.3,.2,Math.PI-.2);c.stroke();ell(c,5,-38.5,1.4,.9,'rgba(255,120,120,.45)');
  const hy2=-54+Math.sin(o.t*2.5)*1;c.strokeStyle='rgba(255,230,120,.35)';c.lineWidth=4;c.beginPath();c.ellipse(1,hy2,7.5,2.4,0,0,TAU);c.stroke();
  c.strokeStyle='#ffe27a';c.lineWidth=1.6;c.stroke();
}

/* ---------- Gycklare / Jester ---------- */
function drawJester(c,col,o,walk,raise){
  const Y='#f2c230',dk=shade(col,-.5);
  // legs: one in team colour, one yellow, curly shoes with bells
  seg(c,-3,-16,-3-walk*4,-2,4.5,Y);seg(c,3,-16,3+walk*4,-2,4.5,col);
  for(const[fx,sc]of[[-3-walk*4,Y],[3+walk*4,col]]){c.strokeStyle=sc;c.lineWidth=3;c.beginPath();c.moveTo(fx-3,-1);c.quadraticCurveTo(fx+6,0,fx+7,-5);c.stroke();ell(c,fx+7,-6,1.5,1.5,GOLD)}
  // harlequin doublet
  c.save();c.beginPath();c.moveTo(-9,-34);c.lineTo(9,-34);c.lineTo(11,-15);c.quadraticCurveTo(0,-12,-11,-15);c.closePath();c.clip();
  c.fillStyle=col;c.fillRect(-12,-36,24,24);
  c.fillStyle=Y;for(let r=0;r<4;r++)for(let k=-2;k<=2;k++){if((r+k)&1)continue;const cx=k*6,cy=-31+r*5.5;poly(c,[[cx,cy-3],[cx+3,cy],[cx,cy+3],[cx-3,cy]],Y)}
  c.restore();
  // ruff collar
  for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI;poly(c,[[Math.cos(a)*4,-34+Math.sin(a)*1.5],[Math.cos(a)*9.5,-34+Math.sin(a)*3.5],[Math.cos(a+.25)*6,-34+Math.sin(a+.25)*2]],i&1?Y:'#ffffff')}
  // marotte (a stick with a tiny jester head)
  const hx=11+raise*2,hy=-22-raise*12,shake=raise*Math.sin(o.t*40)*.4;seg(c,6,-31,hx,hy,4,dk);ell(c,hx,hy,2.2,2.2,SKIN);
  const ma=-1.35+shake,mx=hx+Math.cos(ma)*20,my=hy+Math.sin(ma)*20;seg(c,hx,hy,mx,my,1.8,WOOD);ell(c,mx,my-2,3.4,3.4,SKIN);
  poly(c,[[mx-3.5,my-4],[mx-6,my-10],[mx,my-6],[mx+6,my-10],[mx+3.5,my-4]],col);ell(c,mx-6,my-10,1.2,1.2,GOLD);ell(c,mx+6,my-10,1.2,1.2,GOLD);
  // head with big grin and red nose
  ell(c,1,-41,6.4,6.4,SKIN);ell(c,6.6,-41,1.7,1.7,'#e2453a');ell(c,3.5,-43,1,1,'#1a1008');
  c.strokeStyle='#5a1a10';c.lineWidth=1;c.beginPath();c.arc(2.5,-40,3.6,.25,Math.PI-.6);c.stroke();
  // floppy three-point hat with bells
  const sw=Math.sin(o.t*5)*2;
  const tip=(ex,ey,fc)=>{c.fillStyle=fc;c.beginPath();c.moveTo(-5,-45);c.quadraticCurveTo(ex*.5,ey-6,ex,ey);c.quadraticCurveTo(ex*.4,ey+3,5,-45);c.closePath();c.fill();ell(c,ex,ey,1.8,1.8,GOLD)};
  tip(-14+sw,-44,Y);tip(16+sw,-46,Y);tip(2+sw*.6,-60,col);
  c.fillStyle=dk;c.fillRect(-6,-46.5,13,3);
}


/* ---------- Bonde / Peasant ---------- */
function drawPeasant(c,col,o,walk,raise){
  const mud='#5a4530';
  seg(c,-3,-15,-3-walk*4,-2,4.6,'#6a5a40');seg(c,3,-15,3+walk*4,-2,4.6,'#7a6a4a');
  ell(c,-2-walk*4,-1.2,4.8,2.5,mud);ell(c,4+walk*4,-1.2,4.8,2.5,'#4a3624');
  // patched smock: brown with team-colour patches
  c.fillStyle=vgrad(c,-34,-12,'#9a7a50','#6e5534');c.beginPath();c.moveTo(-8,-34);c.lineTo(8,-34);c.lineTo(12,-12);c.quadraticCurveTo(0,-9,-12,-12);c.closePath();c.fill();
  c.fillStyle=col;c.fillRect(-7,-27,6,6);c.fillRect(3,-19,6,5);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.7;c.strokeRect(-7,-27,6,6);c.strokeRect(3,-19,6,5);
  seg(c,-11,-17,11,-17,2.2,'#4a3218');
  // pitchfork arm
  const hx=11+raise*3,hy=-22-raise*12,ang=-1.45+raise*1.25;seg(c,6,-31,hx,hy,4.4,'#8a6a44');ell(c,hx,hy,2.4,2.4,SKIN);
  const bx=hx-Math.cos(ang)*10,by=hy-Math.sin(ang)*10,ex=hx+Math.cos(ang)*26,ey=hy+Math.sin(ang)*26;seg(c,bx,by,ex,ey,2.2,WOOD);
  c.save();c.translate(ex,ey);c.rotate(ang);seg(c,0,-4.5,0,4.5,1.8,STEEL_D);for(const k of[-4.5,0,4.5])seg(c,0,k,9,k,1.5,STEEL);c.restore();
  // head: stubble, buck teeth, straw hat
  ell(c,1,-40,6.2,6.4,SKIN);ell(c,1,-37,5,2.6,'rgba(90,60,30,.25)');ell(c,4,-41.5,1,1,'#1a1008');
  c.fillStyle='#ffffff';c.fillRect(3.4,-37.6,1.6,2);c.fillRect(5.2,-37.6,1.6,2);ell(c,6.5,-40,1.6,1.3,'#e8a088');
  ell(c,1,-45,12,2.6,'#e3c46a');c.fillStyle='#d9b552';c.beginPath();c.moveTo(-5,-45);c.quadraticCurveTo(1,-55,7,-45);c.fill();
  seg(c,-5,-46,7,-46,1.6,col);seg(c,-12,-44.5,-15,-42,1,'#c9a845');seg(c,12,-44.5,15,-43,1,'#c9a845');
}

/* ---------- Häxa / Witch ---------- */
function drawWitch(c,col,o,walk,raise){
  const GSK='#a9c98a',GSK_D='#7f9e66',dk=shade(col,-.55);
  // pointy shoes poking out under the skirt
  for(const[fx,cc]of[[-4-walk*3,'#1a1418'],[4+walk*3,'#241c22']]){c.fillStyle=cc;c.beginPath();c.moveTo(fx-3,-1);c.quadraticCurveTo(fx+5,-1.5,fx+8,-5);c.quadraticCurveTo(fx+3,-3.5,fx-3,-4);c.closePath();c.fill()}
  // long ragged skirt with a team-colour hem
  c.fillStyle=vgrad(c,-34,0,'#3a2440','#1c1020');c.beginPath();c.moveTo(-7,-33);c.lineTo(7,-33);c.quadraticCurveTo(11,-16,14,-2);
  for(let i=0;i<7;i++){const x=14-i*4.6;c.lineTo(x-2.3,i&1?-1:-4)}c.lineTo(-14,-2);c.quadraticCurveTo(-11,-16,-7,-33);c.fill();
  seg(c,-13,-4,13,-4,2.2,col);
  // bodice and shawl
  c.fillStyle=dk;c.beginPath();c.moveTo(-7,-36);c.lineTo(7,-36);c.lineTo(8,-24);c.lineTo(-8,-24);c.closePath();c.fill();
  poly(c,[[-8,-35],[8,-35],[2,-27],[-2,-27]],col);
  // broom arm
  const hx=10+raise*3,hy=-23-raise*11,ang=-1.2+raise*1.0;seg(c,5,-33,hx,hy,3.6,dk);ell(c,hx,hy,2.1,2.1,GSK);
  const bx=hx-Math.cos(ang)*14,by=hy-Math.sin(ang)*14,ex=hx+Math.cos(ang)*18,ey=hy+Math.sin(ang)*18;seg(c,bx,by,ex,ey,2,WOOD);
  c.save();c.translate(bx,by);c.rotate(ang+Math.PI);c.fillStyle='#c9a24a';c.beginPath();c.moveTo(0,-2);c.lineTo(12,-6);c.lineTo(13,6);c.lineTo(0,2);c.closePath();c.fill();
  c.strokeStyle='#8a6a2a';c.lineWidth=.7;for(const k of[-3,0,3]){c.beginPath();c.moveTo(1,k*.4);c.lineTo(12.5,k*1.6);c.stroke()}seg(c,0,-2.4,0,2.4,1.6,'#6a3a20');c.restore();
  // wild grey hair, green face, hooked nose with a wart
  for(const[x,y,r]of[[-6,-38,3.6],[-7,-34,3],[-5,-31,2.6],[5,-36,2.4]])ell(c,x,y,r,r*1.1,'#b8b4a8');
  ell(c,1,-40,5.8,6.2,GSK);ell(c,-2,-38,3,2.6,GSK_D);
  c.fillStyle=GSK;c.beginPath();c.moveTo(5,-42);c.quadraticCurveTo(12,-40,10.5,-35.5);c.quadraticCurveTo(8,-37.5,5,-37.5);c.closePath();c.fill();ell(c,9,-38.6,1,1,'#6a8a4a');
  ell(c,3.6,-42.5,1.1,1.1,'#1a1008');c.strokeStyle='#3a2a1a';c.lineWidth=.9;c.beginPath();c.moveTo(1,-35.6);c.quadraticCurveTo(4,-34.6,6,-36);c.stroke();
  // tall crooked hat
  const sw=Math.sin(o.t*2.6)*1.5;
  ell(c,1,-45,12.5,2.8,'#1c1020');
  c.fillStyle='#2a1a30';c.beginPath();c.moveTo(-6,-45.5);c.quadraticCurveTo(-2,-58,1+sw*.3,-64);c.quadraticCurveTo(6+sw,-70,11+sw,-67);c.quadraticCurveTo(5,-62,7,-45.5);c.closePath();c.fill();
  c.fillStyle=col;c.fillRect(-6.2,-49,13.2,3.2);ell(c,1,-47.4,1.8,1.8,GOLD);
}

/* ---------- Munk / Monk ---------- */
function drawMonk(c,col,o,walk,raise){
  const robe='#7a5634',robeD='#4e3620';
  // sandals and bare toes
  for(const fx of[-3-walk*4,3+walk*4]){ell(c,fx+1,-1.2,4.6,1.8,'#5a3a1e');ell(c,fx+3,-2.2,2.4,1.3,SKIN)}
  // wide robe
  c.fillStyle=vgrad(c,-36,0,robe,robeD);c.beginPath();c.moveTo(-8,-35);c.lineTo(8,-35);c.quadraticCurveTo(13,-16,13.5,-2);c.quadraticCurveTo(0,1,-13.5,-2);c.quadraticCurveTo(-13,-16,-8,-35);c.fill();
  c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=1;for(const x of[-5,4]){c.beginPath();c.moveTo(x*.6,-28);c.quadraticCurveTo(x,-14,x*1.4,-2);c.stroke()}
  // team-colour stole and rope belt with a knot
  seg(c,-3.5,-35,-4.5,-14,3,col);seg(c,3.5,-35,4.5,-14,3,col);
  seg(c,-11,-20,11,-20,2,'#d9c79a');seg(c,-4,-20,-6,-11,1.4,'#d9c79a');ell(c,-6,-10.5,1.4,1.4,'#d9c79a');
  // hood resting on the shoulders
  ell(c,0,-34.5,10,3.6,robeD);
  // handbell arm: shakes when casting
  const shake=raise*Math.sin(o.t*36)*.5,hx=11+raise*2,hy=-24-raise*11;seg(c,6,-32,hx,hy,4.6,robe);ell(c,hx,hy,2.4,2.4,SKIN);
  c.save();c.translate(hx,hy);c.rotate(.2+shake);seg(c,0,0,0,-5,1.6,WOOD);
  c.fillStyle='#d4a23a';c.beginPath();c.moveTo(-3,-4);c.quadraticCurveTo(-3.5,4,-6,6);c.lineTo(6,6);c.quadraticCurveTo(3.5,4,3,-4);c.quadraticCurveTo(0,-6.5,-3,-4);c.fill();
  ell(c,0,7,1.4,1.4,'#8a6a2a');c.restore();
  // round jolly head with a tonsure
  ell(c,1,-41,6.6,6.6,SKIN);ell(c,1,-46.5,5.4,2,'#e8c4a0');
  c.strokeStyle='#6a4a2a';c.lineWidth=2.4;c.beginPath();c.ellipse(1,-44,6.8,3,0,.05,Math.PI-.05);c.stroke();
  ell(c,4,-41.5,1,1,'#1a1008');ell(c,5.5,-38.6,1.8,1.1,'rgba(230,110,110,.5)');
  c.strokeStyle='#5a2a10';c.lineWidth=1;c.beginPath();c.arc(3.2,-38.6,2.4,.3,Math.PI-.5);c.stroke();
}

/* A big bronze church bell, for the monk's unique spell. f: 1 high up -> 0 landed */
function drawBell(c,sx,sy,k,f){
  c.save();c.translate(sx,sy);c.scale(k,k);c.rotate(Math.sin(f*14)*.12*f);
  ell(c,0,4,26,7,'rgba(0,0,0,.25)');
  c.fillStyle=hgrad(c,-24,24,'#7a4e1a','#e8b85a','#f6d98a');c.beginPath();c.moveTo(-9,-34);c.quadraticCurveTo(-11,-14,-19,-4);c.quadraticCurveTo(-25,0,-24,4);c.lineTo(24,4);c.quadraticCurveTo(25,0,19,-4);c.quadraticCurveTo(11,-14,9,-34);c.quadraticCurveTo(0,-40,-9,-34);c.fill();
  c.strokeStyle='#5a3a12';c.lineWidth=1.4;c.stroke();seg(c,-20,-3,20,-3,1.4,'#8a5a1a');seg(c,-11,-24,11,-24,1.2,'#8a5a1a');
  c.strokeStyle='#5a3a12';c.lineWidth=3;c.beginPath();c.arc(0,-38,4,Math.PI,0);c.stroke();
  ell(c,0,6,3.6,3.6,'#5a3a12');c.restore();
}

/* ---------- Critters & props for the unique spells ---------- */
function drawSheep(c,sx,sy,k,o){ // a cursed wizard, now fluffy
  c.save();c.translate(sx,sy);c.scale(k,k);ell(c,0,0,15,15*P*.7,'rgba(0,0,0,.4)');
  const bob=Math.abs(Math.sin(o.t*9))*2;c.translate(0,-bob);const fs=o.fs===undefined?o.face:o.fs;c.scale((fs<0?-1:1)*Math.max(.14,Math.abs(fs)),1);
  for(const lx of[-7,-2,4,8])seg(c,lx,-10,lx,-1,2.4,'#2a2420');
  for(const[x,y,r]of[[-8,-17,7],[-2,-20,8],[5,-18,7],[-4,-13,7],[4,-12,6.5],[9,-14,5.5]])ell(c,x,y,r,r*.9,'#f4f1ea');
  ell(c,13,-20,4.6,5.4,'#2a2420');ell(c,14.6,-21.5,.9,.9,'#ffffff');ell(c,10.5,-24,3,1.5,'#2a2420',-.6);
  ell(c,-1,-28,3.4,1.8,o.col||'#ffffff');c.restore();
}
function drawChicken(c,sx,sy,k,o){
  c.save();c.translate(sx,sy);c.scale(k,k);ell(c,0,0,8,8*P*.7,'rgba(0,0,0,.4)');
  const hop=Math.abs(Math.sin(o.t*18))*3;c.translate(0,-hop);c.scale(o.face<0?-1:1,1);
  seg(c,-1,-5,-2,0,1.3,'#e0a020');seg(c,2,-5,3,0,1.3,'#e0a020');
  ell(c,0,-9,7,5.5,'#f8f4ea');ell(c,-6,-11,3,4,'#ece6d8',-.5);ell(c,1,-9,3.6,2.4,'#e6dfcf',.2);
  ell(c,5,-15,3.4,3.4,'#f8f4ea');poly(c,[[8,-15.5],[11,-14.5],[8,-13.5]],'#f0b020');
  ell(c,4.5,-19,1.4,1.6,'#e2302a');ell(c,6,-18.6,1.2,1.4,'#e2302a');ell(c,8,-12.5,.9,1.3,'#e2302a');ell(c,5.8,-15.6,.7,.7,'#111');
  seg(c,3.5,-17.2,7,-16.4,.8,'#111');c.restore();
}
function drawBarrel(c,sx,sy,k,roll){
  c.save();c.translate(sx,sy);c.scale(k,k);ell(c,0,0,17,17*P*.6,'rgba(0,0,0,.38)');c.translate(0,-15);
  c.fillStyle=vgrad(c,-14,14,'#b07840','#6a4220');c.beginPath();c.ellipse(0,0,14,14.5,0,0,TAU);c.fill();
  c.save();c.beginPath();c.ellipse(0,0,14,14.5,0,0,TAU);c.clip();
  for(let i=0;i<6;i++){const a=roll+i/6*TAU,x=Math.cos(a)*14;if(Math.sin(a)<0)continue;seg(c,x,-15,x,15,1,'rgba(40,20,5,.5)')}
  for(const yy of[-9,9]){c.fillStyle='#5a5f66';c.fillRect(-15,yy-1.6,30,3.2)}c.restore();
  c.strokeStyle='#3a2410';c.lineWidth=1.2;c.beginPath();c.ellipse(0,0,14,14.5,0,0,TAU);c.stroke();c.restore();
}

const DRAW={peasant:drawPeasant,swordsman:drawSwordsman,dwarf:drawDwarf,giant:drawGiant,gryphon:drawGryphon,angel:drawAngel,jester:drawJester,witch:drawWitch,monk:drawMonk};

/* Draws any character at screen position (sx,sy). o: {char,t,moving,face,fs,cast,flash} */
function drawCharacter(c,sx,sy,k,col,o){
  const ch=CHARS[o.char]?o.char:'wizard',C=CHARS[ch];
  if(typeof has3D==='function'&&has3D(ch)&&drawChar3D(c,sx,sy,k,col,Object.assign({},o,{char:ch})))return;
  if(ch==='wizard')return drawWarlock(c,sx,sy,k*C.size,col,o);
  c.save();c.translate(sx,sy);c.scale(k*C.size,k*C.size);
  const fly=ch==='gryphon'||ch==='angel';
  const sh=fly?15:17;if(!o.noShadow)ell(c,0,0,sh,sh*P*.7,fly?'rgba(0,0,0,.32)':'rgba(0,0,0,.45)');
  const bob=fly?7+Math.sin(o.t*3)*2.2:(o.moving?Math.abs(Math.sin(o.t*11))*2:Math.sin(o.t*2.2)*.6);
  c.translate(0,-bob);
  const fs=o.fs===undefined?o.face:o.fs;c.scale((fs<0?-1:1)*Math.max(.14,Math.abs(fs)),1);
  const walk=o.moving?Math.sin(o.t*11):0,raise=o.cast>0?clamp(o.cast/.28,0,1):0;
  DRAW[ch](c,col,o,walk,raise);
  if(o.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,o.flash*5)*.6;ell(c,0,-C.h*.42,15,C.h*.5,'#ffffff');c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  c.restore();
}
/* Height of a character's head above its feet, in world units (for health bars and shields). */
const charTop=p=>{const C=charOf(p);return C.h*C.size+((p.char==='gryphon'||p.char==='angel')?9:0)};
