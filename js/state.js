'use strict';
/* Nuff Arena – Speltillstånd och spelare */

/* ---------------- Speltillstånd ---------------- */
const G={state:'demo',demo:true,round:0,maxRounds:7,diff:1,quick:true,players:[],projs:[],meteors:[],bolts:[],flashes:[],parts:[],texts:[],scorch:[],
  R:R0,roundTime:0,timer:0,time:0,shake:0,me:null,targeting:null,paused:false,moveMark:null,mx:0,my:0,rmb:false};

function makePlayer(i,name,isBot){
  const spells={};ORDER.forEach(id=>spells[id]=SPELLS[id].base?1:0);
  return{id:i,name,color:COLORS[i%COLORS.length][1],isBot,x:0,y:0,vx:0,vy:0,kx:0,ky:0,tx:null,ty:null,hp:100,maxhp:100,alive:true,face:1,
    spells,cds:{},gold:12,kills:0,wins:0,deaths:0,points:0,shield:0,hitFlash:0,cast:0,dash:null,lastHitBy:null,lastHitTime:-99,
    inLava:false,lavaAcc:0,moving:false,wvx:0,wvy:0,fs:1,px:0,py:0,ai:{t:rand(0,.5),wt:0,tgt:null}};
}
