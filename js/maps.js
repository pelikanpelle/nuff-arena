'use strict';
/* Nuff Arena – Banor / Maps.
   Every round picks a THEME (what surrounds the arena and how it looks and feels) and a SHAPE
   (the outline of the floor). Shapes are described by a signed distance function sdArena(x,y):
   positive on the floor, negative in the hazard, and its size follows G.R as the arena shrinks.
   All textures are generated in code the first time a theme is used. */

/* ---------------- Teman / Themes ----------------
   plate/seam/halo: colours of the hazard pattern (plates with seams between them).
   dps: hazard damage per second, slow: walking speed while in the hazard,
   friction: knockback friction factor (lower = slide further), shrink: arena shrink speed. */
const THEMES={
  lava:  {plate:[24,13,9],plateVar:16,seam:[255,180,40],seamW:2.2,halo:[110,28,0],haloW:9,glow:'#ff7a1a',rim:'#ffb347',cliff:['#0e0805','#2a1a10','#5a2a10'],
          floor:{h:[24,38],s:[8,18],l:[20,30],rune:'255,140,40',crack:'0,0,0',patch:'10,8,6'},rock:{top:'#4a4038',mid:'#241c16',bot:'#5a2208',glow:'255,120,20',vein:'255,140,40'},
          bubble:'255,200,80',amb:'ember',dps:15,slow:1,friction:1,shrink:5.5},
  ice:   {plate:[62,102,132],plateVar:26,seam:[4,16,30],seamW:3.4,halo:[-30,-30,-20],haloW:7,glow:'#8fd4ff',rim:'#e8f6ff',cliff:['#0a1a26','#1a3a50','#5a8aa8'],
          floor:{h:[196,212],s:[22,38],l:[58,72],rune:'120,200,255',crack:'255,255,255',patch:'255,255,255'},rock:{top:'#f2fbff',mid:'#a8d4ec',bot:'#4a7a9a',glow:'140,210,255',vein:'255,255,255'},
          bubble:'200,235,255',amb:'snow',dps:15,slow:1,friction:.72,shrink:5.5},
  swamp: {plate:[30,42,18],plateVar:14,seam:[140,220,50],seamW:2,halo:[30,70,5],haloW:8,glow:'#8aff4a',rim:'#b8e070',cliff:['#0a0e05','#1e2a10','#3a5a18'],
          floor:{h:[60,92],s:[16,30],l:[17,26],rune:'150,255,80',crack:'0,0,0',patch:'40,70,20'},rock:{top:'#5a4630',mid:'#3a2a1a',bot:'#1e2a10',glow:'140,255,60',vein:'90,160,40'},
          bubble:'150,255,90',amb:'firefly',dps:13,slow:.6,friction:1,shrink:5.5},
  void:  {plate:[10,6,22],plateVar:8,seam:[175,95,255],seamW:1.8,halo:[45,10,80],haloW:10,glow:'#a070ff',rim:'#d0b0ff',cliff:['#05030a','#140a24','#3a1a6a'],
          floor:{h:[252,272],s:[10,22],l:[13,21],rune:'190,130,255',crack:'0,0,0',patch:'60,20,110'},rock:{top:'#d8b8ff',mid:'#7a4ad0',bot:'#2a1050',glow:'170,100,255',vein:'255,255,255'},
          bubble:'200,160,255',amb:'sparkle',dps:19,slow:1,friction:1,shrink:4.6},
  desert:{plate:[146,98,50],plateVar:20,seam:[72,44,20],seamW:3,halo:[-20,-18,-10],haloW:8,glow:'#ffd890',rim:'#fff0c8',cliff:['#2a1a0a','#6a4a24','#a07840'],
          floor:{h:[34,44],s:[30,44],l:[54,66],rune:'120,60,20',crack:'80,50,20',patch:'230,200,140'},rock:{top:'#e8c48a',mid:'#b08850',bot:'#6a4a24',glow:'255,220,150',vein:'120,80,40'},
          bubble:'230,200,140',amb:'dust',dps:12,slow:.62,friction:1,shrink:5.5}
};
const THEME_ORDER=Object.keys(THEMES);
const SHAPES=['circle','square','cross','clover','donut'];
const theme=()=>THEMES[G.map.theme]||THEMES.lava;

/* ---------------- Former / Shapes ---------------- */
function sdBox(x,y,hw,hh,c){const qx=Math.abs(x)-(hw-c),qy=Math.abs(y)-(hh-c);return -(hyp(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-c)}
function sdArena(x,y,R=G.R,shape=G.map.shape){
  switch(shape){
    case'square':return sdBox(x,y,R*.82,R*.82,R*.22);
    case'cross':return Math.max(sdBox(x,y,R*.98,R*.4,R*.14),sdBox(x,y,R*.4,R*.98,R*.14));
    case'clover':{let m=R*.44-hyp(x,y);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,cx=Math.cos(a)*R*.52,cy=Math.sin(a)*R*.52;m=Math.max(m,R*.42-hyp(x-cx,y-cy))}return m}
    case'donut':{const r=hyp(x,y);return Math.min(R-r,r-R*.3)}
    default:return R-hyp(x,y);
  }
}
/* Outward direction at a point (toward the nearest edge). */
function edgeNormal(x,y){const e=2,gx=sdArena(x+e,y)-sdArena(x-e,y),gy=sdArena(x,y+e)-sdArena(x,y-e),l=hyp(gx,gy)||1;return[-gx/l,-gy/l]}
/* A random point on the floor at least `margin` from the edge, preferring ones near (nx,ny). */
function safePoint(nx,ny,margin=70){let best=null,bd=1e9;
  for(let i=0;i<24;i++){const a=rand(0,TAU),r=Math.sqrt(Math.random())*G.R,x=Math.cos(a)*r,y=Math.sin(a)*r;if(sdArena(x,y)<margin)continue;const d=hyp(x-nx,y-ny)+rand(0,60);if(d<bd){bd=d;best=[x,y]}}
  return best||[0,G.map.shape==='donut'?G.R*.65:0]}
/* Starting spots spread around the arena, all safely on the floor. */
function spawnPoint(a){for(const k of[.62,.55,.7,.48,.4,.78,.32]){const R=G.R||R0,x=Math.cos(a)*R*k,y=Math.sin(a)*R*k;if(sdArena(x,y,R)>55)return[x,y]}return safePoint(0,0,60)}

/* The floor outline as a canvas path (cached per arena size). Every shape here is
   star-shaped around the centre, except the donut's hole, which is added separately. */
const RIM=Array.from({length:120},()=>Math.random());
let _edge={R:-1,shape:'',pts:null};
function edgePoints(){
  if(_edge.R===G.R&&_edge.shape===G.map.shape)return _edge.pts;
  const pts=[],N=120;
  for(let i=0;i<N;i++){const a=i/N*TAU,ca=Math.cos(a),sa=Math.sin(a);let lo=G.map.shape==='donut'?G.R*.31:0,hi=G.R*1.5;
    for(let k=0;k<18;k++){const m=(lo+hi)/2;if(sdArena(ca*m,sa*m)>0)lo=m;else hi=m}
    const n=(RIM[i]*.6+RIM[(i+1)%N]*.4-.5)*8;pts.push([ca*(lo+n),sa*(lo+n)])}
  _edge={R:G.R,shape:G.map.shape,pts};return pts;
}
function arenaPath(c,dy=0,grow=0){
  const pts=edgePoints();c.beginPath();
  pts.forEach(([x,y],i)=>{const l=hyp(x,y)||1,X=x+x/l*grow,Y=y+y/l*grow+dy;i?c.lineTo(X,Y):c.moveTo(X,Y)});c.closePath();
  if(G.map.shape==='donut'){const h=G.R*.3-grow;c.moveTo(h,dy);c.arc(0,dy,Math.max(1,h),0,TAU,true);c.closePath()}
}
function edgeSample(){const pts=edgePoints();return pts[Math.random()*pts.length|0]}

/* ---------------- Texturer per tema / Textures per theme ---------------- */
const _assets={};
function themeAssets(name){
  if(_assets[name])return _assets[name];
  const T=THEMES[name];
  return _assets[name]={hazard:makeHazard(T),glowPat:makeGlow(T),floor:makeFloor(T),rocks:makeRocks(T,name)};
}
function makeHazard(T){
  const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  const img=g.createImageData(S,S),d=img.data,N=26,pts=[];
  for(let i=0;i<N;i++)pts.push([Math.random()*S,Math.random()*S,Math.random()]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    let f1=1e9,f2=1e9,id=0;
    for(let i=0;i<N;i++){const p=pts[i];let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);if(dx>S/2)dx=S-dx;if(dy>S/2)dy=S-dy;const dd=dx*dx+dy*dy;if(dd<f1){f2=f1;f1=dd;id=i}else if(dd<f2)f2=dd}
    const e=Math.sqrt(f2)-Math.sqrt(f1),seam=Math.exp(-e/T.seamW),warm=Math.exp(-e/T.haloW);
    const n=(Math.sin(x*.31+pts[id][2]*9)*Math.cos(y*.27-pts[id][2]*7))*.5+.5,v=pts[id][2]*T.plateVar+n*T.plateVar*.6;
    const k=(y*S+x)*4;
    for(let ch=0;ch<3;ch++){const base=T.plate[ch]+v*(ch===2?.6:1);d[k+ch]=clamp(base+(T.seam[ch]-base)*seam+T.halo[ch]*warm,0,255)}d[k+3]=255;
  }
  g.putImageData(img,0,0);
  if(T===THEMES.void)for(let i=0;i<90;i++){g.fillStyle=`rgba(255,255,255,${rand(.3,.9)})`;g.fillRect(rand(0,S),rand(0,S),rand(.6,1.6),rand(.6,1.6))}
  if(T===THEMES.lava)for(let i=0;i<9;i++){const x=Math.random()*S,y=Math.random()*S,r=4+Math.random()*9;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,'rgba(255,200,80,.95)');gr.addColorStop(.6,'rgba(255,110,20,.6)');gr.addColorStop(1,'rgba(120,20,0,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}
  return g.createPattern(c,'repeat');
}
function makeGlow(T){
  const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  for(let i=0;i<22;i++){const x=Math.random()*S,y=Math.random()*S,r=20+Math.random()*50;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,rgba(T.glow,.5));gr.addColorStop(1,rgba(T.glow,0));g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}
  return g.createPattern(c,'repeat');
}
const FLOOR_R=R0*1.22,FLOOR_SCALE=.72,GT=Math.ceil(2*FLOOR_R+40);
function makeFloor(T){
  const F=T.floor,W=Math.ceil(GT*FLOOR_SCALE),c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d');
  g.scale(FLOOR_SCALE,FLOOR_SCALE);g.translate(GT/2,GT/2);
  g.fillStyle=`hsl(${F.h[0]},${F.s[0]}%,${F.l[0]-8}%)`;g.fillRect(-GT/2,-GT/2,GT,GT);
  let ring=0;
  for(let r0=40;r0<FLOOR_R+20;r0+=46,ring++){
    const r1=r0+46,n=Math.max(8,Math.round(TAU*(r0+23)/72)),off=ring%2?.5:0;
    for(let i=0;i<n;i++){
      const a0=(i+off)/n*TAU+.014,a1=(i+1+off)/n*TAU-.014,l=rand(F.l[0],F.l[1]),h=rand(F.h[0],F.h[1]),sat=rand(F.s[0],F.s[1]);
      const gr=g.createRadialGradient(0,0,r0,0,0,r1);gr.addColorStop(0,`hsl(${h},${sat}%,${l+4}%)`);gr.addColorStop(1,`hsl(${h},${sat}%,${l-4}%)`);
      g.fillStyle=gr;g.beginPath();g.arc(0,0,r1-2.5,a0,a1);g.arc(0,0,r0+2.5,a1,a0,true);g.closePath();g.fill();
      g.strokeStyle='rgba(255,240,210,.07)';g.lineWidth=1.5;g.beginPath();g.arc(0,0,r1-3.5,a0,a1);g.stroke();
    }
  }
  const cg=g.createRadialGradient(0,0,0,0,0,40);cg.addColorStop(0,`hsl(${F.h[1]},${F.s[0]}%,${F.l[1]}%)`);cg.addColorStop(1,`hsl(${F.h[0]},${F.s[0]}%,${F.l[0]-4}%)`);g.fillStyle=cg;g.beginPath();g.arc(0,0,37,0,TAU);g.fill();
  g.strokeStyle=`rgba(${F.rune},.4)`;g.lineWidth=2;
  for(let i=0;i<5;i++){const a=i/5*TAU*2-Math.PI/2,b=(i+1)/5*TAU*2-Math.PI/2;g.beginPath();g.moveTo(Math.cos(a)*28,Math.sin(a)*28);g.lineTo(Math.cos(b)*28,Math.sin(b)*28);g.stroke()}
  g.beginPath();g.arc(0,0,31,0,TAU);g.stroke();
  g.strokeStyle=`rgba(${F.rune},.16)`;g.lineWidth=3;g.beginPath();g.arc(0,0,176,0,TAU);g.stroke();g.beginPath();g.arc(0,0,198,0,TAU);g.stroke();
  g.fillStyle=`rgba(${F.rune},.22)`;g.font='bold 16px serif';g.textAlign='center';g.textBaseline='middle';
  const runes='ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  for(let i=0;i<36;i++){const a=i/36*TAU;g.save();g.translate(Math.cos(a)*187,Math.sin(a)*187);g.rotate(a+Math.PI/2);g.fillText(runes[i%runes.length],0,0);g.restore()}
  g.strokeStyle=`rgba(${F.crack},.4)`;g.lineWidth=1.2;
  for(let i=0;i<80;i++){let a=rand(0,TAU),r=rand(60,FLOOR_R);let x=Math.cos(a)*r,y=Math.sin(a)*r;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=rand(-18,18);y+=rand(-18,18);g.lineTo(x,y)}g.stroke()}
  for(let i=0;i<12000;i++){const a=rand(0,TAU),r=Math.sqrt(Math.random())*(FLOOR_R+20);g.fillStyle=Math.random()<.5?`rgba(0,0,0,${rand(.05,.2)})`:`rgba(255,240,220,${rand(.02,.08)})`;g.fillRect(Math.cos(a)*r,Math.sin(a)*r,rand(1,2.5),rand(1,2.5))}
  for(let i=0;i<50;i++){const a=rand(0,TAU),r=rand(50,FLOOR_R),x=Math.cos(a)*r,y=Math.sin(a)*r,rr=rand(10,42);const gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,`rgba(${F.patch},.3)`);gr.addColorStop(1,`rgba(${F.patch},0)`);g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}
  return c;
}
function makeRock(T,size,kind){
  const R=T.rock,W=Math.ceil(size*2.8),c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d'),cx=W/2,cy=W*.64;
  const gl=g.createRadialGradient(cx,cy+size*.25,0,cx,cy+size*.25,size*1.3);gl.addColorStop(0,`rgba(${R.glow},.6)`);gl.addColorStop(1,`rgba(${R.glow},0)`);g.fillStyle=gl;g.fillRect(0,0,W,W);
  const gr=g.createLinearGradient(0,cy-size*1.6,0,cy+size*.3);gr.addColorStop(0,R.top);gr.addColorStop(.6,R.mid);gr.addColorStop(1,R.bot);g.fillStyle=gr;
  if(kind==='void'){ // floating crystal shards
    for(let k=0;k<3;k++){const ox=(k-1)*size*.5,h=size*(1.2+Math.random()*.8),w=size*.32;g.beginPath();g.moveTo(cx+ox,cy-h);g.lineTo(cx+ox+w,cy-h*.35);g.lineTo(cx+ox,cy);g.lineTo(cx+ox-w,cy-h*.35);g.closePath();g.fill();
      g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.moveTo(cx+ox,cy-h);g.lineTo(cx+ox,cy);g.stroke()}
  }else if(kind==='swamp'){ // dead stump with a crooked branch
    g.beginPath();g.moveTo(cx-size*.45,cy);g.lineTo(cx-size*.3,cy-size*1.3);g.lineTo(cx-size*.05,cy-size*1.1);g.lineTo(cx+size*.15,cy-size*1.45);g.lineTo(cx+size*.4,cy-size*1.2);g.lineTo(cx+size*.5,cy);g.closePath();g.fill();
    g.strokeStyle=R.mid;g.lineWidth=size*.16;g.lineCap='round';g.beginPath();g.moveTo(cx+size*.2,cy-size*1.1);g.lineTo(cx+size*.85,cy-size*1.7);g.stroke();
  }else{
    const n=9,pts=[];for(let i=0;i<n;i++){const a=Math.PI+i/(n-1)*Math.PI,r=size*(.65+Math.random()*.45);pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r*(kind==='desert'?1.6+Math.random()*.6:1.1+Math.random()*.5)])}
    g.beginPath();g.moveTo(cx-size,cy);pts.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(cx+size,cy);g.quadraticCurveTo(cx,cy+size*.35,cx-size,cy);g.fill();
    g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1.5;g.beginPath();pts.slice(1,5).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  }
  g.strokeStyle=`rgba(${R.vein},.5)`;g.lineWidth=1.2;g.beginPath();g.moveTo(cx-size*.3,cy-size*.2);g.lineTo(cx-size*.1,cy+size*.1);g.lineTo(cx+size*.15,cy);g.stroke();
  return{c,W,ax:cx,ay:cy};
}
function makeRocks(T,kind){const out=[];for(let i=0;i<30;i++){const a=Math.random()*TAU,r=R0+70+Math.random()*280;out.push({x:Math.cos(a)*r,y:Math.sin(a)*r,img:makeRock(T,10+Math.random()*16,kind),bob:Math.random()*TAU})}return out}

/* ---------------- Välj bana / Pick a map ---------------- */
function pickMap(round){
  if(round<=1)return{theme:'lava',shape:'circle'};
  const prev=G.map||{};let th;do{th=THEME_ORDER[Math.random()*THEME_ORDER.length|0]}while(th===prev.theme&&THEME_ORDER.length>1);
  let sh;do{sh=SHAPES[Math.random()*SHAPES.length|0]}while(sh===prev.shape&&Math.random()<.7);
  return{theme:th,shape:sh};
}
G.map={theme:'lava',shape:'circle'};
themeAssets('lava');
