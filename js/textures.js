'use strict';
/* Nuff Arena – Procedurella texturer (lava och stengolv), ritade en gång vid start */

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
