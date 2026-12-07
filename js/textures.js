'use strict';
/* Nuff Arena – Procedurella texturer (lava och stengolv), ritade en gång vid start */

/* ---------------- Texturer ---------------- */
/* WC3-style lava: dark cooling crust plates with glowing seams between them (a tileable
   Voronoi pattern), plus a separate soft glow layer that pulses underneath. */
function makeLava(){
  const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  const img=g.createImageData(S,S),d=img.data,N=26,pts=[];
  for(let i=0;i<N;i++)pts.push([Math.random()*S,Math.random()*S,Math.random()]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    let f1=1e9,f2=1e9,id=0;
    for(let i=0;i<N;i++){const p=pts[i];let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);if(dx>S/2)dx=S-dx;if(dy>S/2)dy=S-dy;const dd=dx*dx+dy*dy;
      if(dd<f1){f2=f1;f1=dd;id=i}else if(dd<f2)f2=dd}
    const e=Math.sqrt(f2)-Math.sqrt(f1);               // distance to the nearest seam
    const seam=Math.exp(-e/2.2),warm=Math.exp(-e/9);    // bright crack + warm halo
    const n=(Math.sin(x*.31+pts[id][2]*9)*Math.cos(y*.27-pts[id][2]*7))*.5+.5; // crust grain
    const base=18+pts[id][2]*16+n*10;
    let r=base+warm*90+seam*230,gg=base*.55+warm*28+seam*150,b=base*.4+seam*40;
    const k=(y*S+x)*4;d[k]=Math.min(255,r);d[k+1]=Math.min(255,gg);d[k+2]=Math.min(255,b);d[k+3]=255;
  }
  g.putImageData(img,0,0);
  // a few molten pools inside plates
  for(let i=0;i<9;i++){const x=Math.random()*S,y=Math.random()*S,r=4+Math.random()*9;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,'rgba(255,200,80,.95)');gr.addColorStop(.6,'rgba(255,110,20,.6)');gr.addColorStop(1,'rgba(120,20,0,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}
  return g.createPattern(c,'repeat');
}
function makeLava2(){ // soft heat glow that drifts and pulses on top (additive)
  const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');
  for(let i=0;i<22;i++){const x=Math.random()*S,y=Math.random()*S,r=20+Math.random()*50;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){const gr=g.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r);gr.addColorStop(0,'rgba(255,120,20,.55)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.fillRect(x+ox-r,y+oy-r,r*2,r*2)}}
  return g.createPattern(c,'repeat');
}
/* Rocks sticking out of the lava around the arena, each pre-drawn once. */
function makeRock(size){
  const W=Math.ceil(size*2.6),c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d'),cx=W/2,cy=W*.62;
  const gl=g.createRadialGradient(cx,cy+size*.25,0,cx,cy+size*.25,size*1.25);gl.addColorStop(0,'rgba(255,120,20,.7)');gl.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gl;g.fillRect(0,0,W,W);
  const n=9,pts=[];for(let i=0;i<n;i++){const a=Math.PI+i/(n-1)*Math.PI,r=size*(.65+Math.random()*.45);pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r*(1.1+Math.random()*.5)])}
  const gr=g.createLinearGradient(0,cy-size*1.4,0,cy+size*.3);gr.addColorStop(0,'#4a4038');gr.addColorStop(.6,'#241c16');gr.addColorStop(1,'#5a2208');
  g.fillStyle=gr;g.beginPath();g.moveTo(cx-size,cy);pts.forEach(([x,y])=>g.lineTo(x,y));g.lineTo(cx+size,cy);g.quadraticCurveTo(cx,cy+size*.35,cx-size,cy);g.fill();
  g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=1.5;g.beginPath();pts.slice(1,5).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
  g.strokeStyle='rgba(255,140,40,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(cx-size*.3,cy-size*.2);g.lineTo(cx-size*.1,cy+size*.1);g.lineTo(cx+size*.15,cy);g.stroke();
  return{c,W,ax:cx,ay:cy};
}
const ROCKS=[];
(()=>{for(let i=0;i<26;i++){const a=Math.random()*TAU,r=R0+60+Math.random()*260;ROCKS.push({x:Math.cos(a)*r,y:Math.sin(a)*r,img:makeRock(10+Math.random()*16)})}})();
/* The arena edge is not a perfect circle: a little noise per angle gives a crumbly rocky rim. */
const RIM=Array.from({length:96},()=>Math.random());
function rimPath(c,R,dy=0){c.beginPath();for(let i=0;i<=96;i++){const k=i%96,a=k/96*TAU,n=(RIM[k]*.6+RIM[(k+1)%96]*.4-.5)*9;const r=R+n;i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r+dy):c.moveTo(Math.cos(a)*r,Math.sin(a)*r+dy)}c.closePath()}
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
