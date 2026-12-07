'use strict';
/* Nuff Arena – Ikoner för besvärjelser */

/* ---------------- Ikoner ---------------- */
function drawIcon(c,id,S){
  const bg={fireball:['#6a2200','#1a0600'],lightning:['#16306a','#050a1a'],homing:['#43126a','#10031c'],meteor:['#5a2a10','#150804'],
            teleport:['#103e6a','#031020'],shield:['#0f5560','#021418'],thrust:['#3d4a5a','#0c1015'],gravity:['#25104a','#05020c']}[id];
  const g=c.createRadialGradient(S*.5,S*.45,2,S*.5,S*.5,S*.75);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.fillRect(0,0,S,S);
  c.save();c.scale(S/64,S/64);c.lineCap='round';c.lineJoin='round';
  const glow=(x,y,r,cols)=>{const gg=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((col,i)=>gg.addColorStop(i/(cols.length-1),col));c.fillStyle=gg;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  switch(id){
    case'fireball':c.fillStyle='rgba(255,120,20,.6)';c.beginPath();c.moveTo(8,56);c.quadraticCurveTo(22,34,32,24);c.lineTo(44,38);c.quadraticCurveTo(28,44,8,56);c.fill();
      c.fillStyle='rgba(255,200,60,.7)';c.beginPath();c.moveTo(16,50);c.quadraticCurveTo(26,36,34,28);c.lineTo(40,36);c.quadraticCurveTo(28,42,16,50);c.fill();
      glow(39,27,20,['#fff','#ffe070','#ff7a10','rgba(255,40,0,0)']);break;
    case'lightning':glow(32,32,30,['rgba(120,180,255,.5)','rgba(0,0,0,0)']);c.strokeStyle='#9fd8ff';c.lineWidth=7;c.beginPath();c.moveTo(38,4);c.lineTo(22,30);c.lineTo(36,32);c.lineTo(20,60);c.stroke();
      c.strokeStyle='#fff';c.lineWidth=3;c.stroke();break;
    case'homing':c.strokeStyle='rgba(200,130,255,.6)';c.lineWidth=4;c.setLineDash([4,5]);c.beginPath();c.moveTo(6,58);c.quadraticCurveTo(10,26,38,26);c.stroke();c.setLineDash([]);
      glow(40,26,19,['#fff','#e2b0ff','#9a40ff','rgba(80,0,160,0)']);c.fillStyle='#1a0030';c.fillRect(35,23,3,4);c.fillRect(42,23,3,4);break;
    case'meteor':for(let i=0;i<4;i++){c.strokeStyle=`rgba(255,${130+i*25},40,${.7-i*.12})`;c.lineWidth=8-i*1.5;c.beginPath();c.moveTo(60-i*4,2+i*2);c.lineTo(30,32);c.stroke()}
      glow(26,38,22,['rgba(255,170,60,.9)','rgba(255,60,0,0)']);c.fillStyle='#3a2a20';c.beginPath();c.moveTo(14,36);c.lineTo(22,26);c.lineTo(34,28);c.lineTo(38,40);c.lineTo(28,50);c.lineTo(16,46);c.closePath();c.fill();
      c.strokeStyle='#ff8a2a';c.lineWidth=2;c.beginPath();c.moveTo(20,34);c.lineTo(28,38);c.lineTo(26,46);c.stroke();break;
    case'teleport':for(let i=0;i<4;i++){c.strokeStyle=`rgba(${120+i*30},${190+i*15},255,${.9-i*.18})`;c.lineWidth=3;c.beginPath();c.ellipse(32,36,8+i*7,(8+i*7)*.45,0,0,TAU);c.stroke()}
      glow(32,22,14,['#fff','rgba(120,200,255,.7)','rgba(60,120,255,0)']);c.fillStyle='#fff';[[14,14],[50,18],[46,8],[18,52],[52,48]].forEach(([x,y])=>c.fillRect(x,y,2,2));break;
    case'shield':c.fillStyle='rgba(90,240,255,.25)';c.beginPath();c.arc(32,32,26,0,TAU);c.fill();
      {const sg=c.createLinearGradient(16,10,48,54);sg.addColorStop(0,'#cfffff');sg.addColorStop(.5,'#3fd6e8');sg.addColorStop(1,'#0a5a66');c.fillStyle=sg;}
      c.beginPath();c.moveTo(32,8);c.lineTo(52,16);c.quadraticCurveTo(52,44,32,58);c.quadraticCurveTo(12,44,12,16);c.closePath();c.fill();c.strokeStyle='#e8ffff';c.lineWidth=2;c.stroke();
      c.strokeStyle='rgba(255,255,255,.8)';c.beginPath();c.moveTo(32,16);c.lineTo(32,48);c.moveTo(20,26);c.lineTo(44,26);c.stroke();break;
    case'thrust':c.strokeStyle='rgba(200,230,255,.5)';c.lineWidth=3;[[6,20,26],[4,32,30],[6,44,26]].forEach(([x,y,l])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.stroke()});
      c.fillStyle='#eaf6ff';for(let i=0;i<3;i++){const x=28+i*10;c.beginPath();c.moveTo(x,16);c.lineTo(x+14,32);c.lineTo(x,48);c.lineTo(x+5,32);c.closePath();c.fill()}break;
    case'gravity':c.strokeStyle='#b080ff';c.lineWidth=3;c.beginPath();for(let a=0;a<TAU*2.6;a+=.15){const r=3+a*3.3,x=32+Math.cos(a)*r,y=32+Math.sin(a)*r;a?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
      glow(32,32,10,['#000','#000','rgba(0,0,0,0)']);break;
  }
  c.restore();
  c.strokeStyle='rgba(255,240,200,.35)';c.lineWidth=1;c.strokeRect(1.5,1.5,S-3,S-3);c.strokeStyle='rgba(0,0,0,.8)';c.strokeRect(.5,.5,S-1,S-1);
}
