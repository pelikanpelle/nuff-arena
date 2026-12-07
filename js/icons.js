'use strict';
/* Nuff Arena – Ikoner för besvärjelser */

/* ---------------- Ikoner ---------------- */
function drawIcon(c,id,S){
  const bg={fireball:['#6a2200','#1a0600'],lightning:['#16306a','#050a1a'],homing:['#43126a','#10031c'],meteor:['#5a2a10','#150804'],
            teleport:['#103e6a','#031020'],shield:['#0f5560','#021418'],thrust:['#3d4a5a','#0c1015'],gravity:['#25104a','#05020c'],
            sheep:['#4a6a2a','#10200a'],whirl:['#4a5560','#0c1015'],barrel:['#5a3a18','#140a04'],flop:['#4a5a2a','#101806'],
            gust:['#2a5a7a','#06121c'],melee:['#5a4a30','#140e06'],swap:['#6a5214','#1a1204'],cushion:['#6a1a4a','#1a0412'],chicken:['#6a5a1a','#1a1404'],hex:['#2a5a1a','#081404'],bell:['#5a4214','#140e04']}[id]||['#333','#000'];
  const g=c.createRadialGradient(S*.5,S*.45,2,S*.5,S*.5,S*.75);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.fillRect(0,0,S,S);
  c.save();c.scale(S/64,S/64);c.lineCap='round';c.lineJoin='round';
  const glow=(x,y,r,cols)=>{const gg=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((col,i)=>gg.addColorStop(i/(cols.length-1),col));c.fillStyle=gg;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  switch(id){
    case'melee':for(let i=0;i<3;i++){c.strokeStyle=`rgba(255,240,200,${.8-i*.22})`;c.lineWidth=3-i*.6;c.beginPath();c.arc(32,34,12+i*8,0,TAU);c.stroke()}
      c.fillStyle='#e8c4a0';c.beginPath();c.ellipse(32,34,9,8,0,0,TAU);c.fill();c.fillStyle='#c99c78';for(let k=0;k<4;k++)c.fillRect(25+k*4,27,3.2,4);c.strokeStyle='#5a3a1a';c.lineWidth=1.2;c.beginPath();c.ellipse(32,34,9,8,0,0,TAU);c.stroke();break;
    case'sheep':drawSheep(c,30,50,1.55,{t:0,face:1,col:'#ff7ad1'});c.fillStyle='#ffe14a';c.font='bold 14px Georgia';c.fillText('?',44,18);break;
    case'hex':glow(32,32,26,['rgba(125,255,106,.55)','rgba(125,255,106,0)']);c.fillStyle='#eaffd8';c.beginPath();c.ellipse(32,30,14,13,0,0,TAU);c.fill();c.fillRect(24,36,16,9);
      c.fillStyle='#1a2a10';c.beginPath();c.ellipse(26.5,29,3.6,4,0,0,TAU);c.ellipse(37.5,29,3.6,4,0,0,TAU);c.fill();for(const x of[27,31,35])c.fillRect(x,40,2,5);
      c.fillStyle='#b066ff';for(const[x,y]of[[10,14],[54,18],[12,50],[52,48]]){c.beginPath();c.arc(x,y,2.6,0,TAU);c.fill()}break;
    case'bell':drawBell(c,32,46,.95,0);c.strokeStyle='rgba(255,230,150,.8)';c.lineWidth=2;for(const sd of[-1,1]){c.beginPath();c.arc(32,30,26,sd>0?-.5:Math.PI-.4,sd>0?.4:Math.PI+.5);c.stroke()}break;
    case'chicken':drawChicken(c,30,54,2.2,{t:.3,face:1});c.strokeStyle='#ff4a3a';c.lineWidth=2;for(const[x,y]of[[46,14],[52,22]]){c.beginPath();c.moveTo(x,y);c.lineTo(x+5,y-4);c.stroke()}break;
    case'barrel':drawBarrel(c,30,54,1.4,.6);c.strokeStyle='rgba(255,240,200,.6)';c.lineWidth=2;for(const y of[22,32,42]){c.beginPath();c.moveTo(4,y);c.lineTo(10,y);c.stroke()}break;
    case'flop':drawCharacter(c,32,60,.62,'#a9b47e',{char:'giant',t:0,face:1,cast:.2});c.strokeStyle='rgba(255,230,160,.8)';c.lineWidth=2.5;for(const sd of[-1,1]){c.beginPath();c.moveTo(32+sd*14,60);c.lineTo(32+sd*28,52);c.stroke()}break;
    case'whirl':for(let i=0;i<3;i++){c.strokeStyle=`rgba(230,240,250,${.9-i*.25})`;c.lineWidth=5-i;c.beginPath();c.arc(32,32,10+i*8,i*2,i*2+3.6);c.stroke()}
      c.save();c.translate(32,32);c.rotate(-.7);c.fillStyle='#e6edf3';c.fillRect(-2,-26,4,22);c.fillStyle='#d7b25a';c.fillRect(-7,-5,14,3);c.restore();break;
    case'gust':for(let i=0;i<4;i++){c.strokeStyle=`rgba(220,240,255,${.95-i*.18})`;c.lineWidth=4-i*.6;c.beginPath();c.moveTo(6,18+i*9);c.quadraticCurveTo(34,10+i*9,46,20+i*9);c.arc(46,26+i*9,6,-Math.PI/2,Math.PI*.6);c.stroke()}break;
    case'swap':glow(32,32,26,['rgba(255,220,100,.6)','rgba(255,200,60,0)']);c.strokeStyle='#ffe27a';c.lineWidth=4;
      c.beginPath();c.arc(32,32,15,Math.PI*1.1,Math.PI*1.9);c.stroke();c.beginPath();c.arc(32,32,15,Math.PI*.1,Math.PI*.9);c.stroke();
      c.fillStyle='#ffe27a';c.beginPath();c.moveTo(47,26);c.lineTo(50,35);c.lineTo(41,33);c.fill();c.beginPath();c.moveTo(17,38);c.lineTo(14,29);c.lineTo(23,31);c.fill();break;
    case'cushion':c.fillStyle='#d94fa8';c.beginPath();c.ellipse(30,38,20,15,0,0,TAU);c.fill();c.fillStyle='#ff8ad6';c.beginPath();c.ellipse(27,35,13,9,0,0,TAU);c.fill();c.fillStyle='#b83a8a';c.fillRect(48,34,8,7);
      c.fillStyle='rgba(150,200,90,.7)';for(const[x,y,r]of[[54,22,5],[58,14,4],[50,12,3]]){c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}break;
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

/* Item icons */
function drawItemIcon(c,id,S){
  const bg={vamp:['#4a0a14','#120206'],boots:['#4a3218','#120a04'],apron:['#3a3f46','#0c0e10'],scale:['#1e4a28','#061208'],hat:['#3a1a5a','#0e0416'],gloves:['#5a1a10','#160604'],heart:['#2a4a1a','#0a1206']}[id]||['#333','#000'];
  const g=c.createRadialGradient(S*.5,S*.45,2,S*.5,S*.5,S*.75);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.fillRect(0,0,S,S);
  c.save();c.scale(S/64,S/64);c.lineCap='round';c.lineJoin='round';
  const P=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  switch(id){
    case'vamp':P([[20,10],[44,10],[40,34],[33,56],[28,34]],'#f4efe4');P([[24,12],[34,12],[31,30],[29,30]],'#ffffff');c.fillStyle='#c01020';c.beginPath();c.ellipse(36,52,4,6,0,0,TAU);c.fill();c.beginPath();c.arc(44,42,2.5,0,TAU);c.fill();break;
    case'boots':P([[18,12],[32,12],[32,40],[46,44],[48,54],[16,54]],'#7a4a22');P([[16,48],[48,48],[48,54],[16,54]],'#3a2410');P([[32,14],[50,6],[56,12],[44,18],[54,20],[40,24]],'#f4f4f4');break;
    case'apron':P([[18,14],[46,14],[50,54],[14,54]],'#8a9098');P([[22,18],[42,18],[45,50],[19,50]],'#a7adb3');c.strokeStyle='#5c636a';c.lineWidth=2;c.beginPath();c.moveTo(18,14);c.lineTo(26,6);c.moveTo(46,14);c.lineTo(38,6);c.stroke();c.fillStyle='#3a3f46';c.font='bold 16px Georgia';c.fillText('Pb',23,40);break;
    case'scale':for(let r=0;r<4;r++)for(let k=0;k<4;k++){c.fillStyle=(r+k)&1?'#3aa04a':'#2a7a36';c.beginPath();c.arc(16+k*11+(r&1)*5,16+r*11,7,0,Math.PI);c.fill();c.strokeStyle='#7aff8a';c.lineWidth=.8;c.stroke()}break;
    case'hat':P([[12,48],[52,48],[46,42],[18,42]],'#5a2a8a');P([[20,43],[44,43],[36,10],[28,14]],'#7a3aba');c.strokeStyle='#ffe27a';c.lineWidth=2;c.beginPath();c.arc(32,30,7,0,TAU);c.stroke();c.beginPath();c.moveTo(32,30);c.lineTo(32,25);c.moveTo(32,30);c.lineTo(36,31);c.stroke();break;
    case'gloves':P([[16,52],[16,26],[20,20],[24,26],[24,16],[29,14],[31,24],[32,14],[37,14],[38,25],[40,18],[45,20],[44,34],[50,30],[52,36],[44,46],[44,52]],'#c0402a');P([[14,46],[46,46],[46,56],[14,56]],'#6a2214');break;
    case'heart':c.fillStyle='#4a9a2a';c.beginPath();c.moveTo(32,54);c.bezierCurveTo(6,36,12,12,32,22);c.bezierCurveTo(52,12,58,36,32,54);c.fill();c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.ellipse(24,28,5,7,-.5,0,TAU);c.fill();c.strokeStyle='#1a3a0a';c.lineWidth=2;c.beginPath();c.moveTo(30,22);c.lineTo(28,34);c.lineTo(34,38);c.stroke();break;
  }
  c.restore();c.strokeStyle='rgba(255,240,200,.35)';c.lineWidth=1;c.strokeRect(1.5,1.5,S-3,S-3);c.strokeStyle='rgba(0,0,0,.8)';c.strokeRect(.5,.5,S-1,S-1);
}
