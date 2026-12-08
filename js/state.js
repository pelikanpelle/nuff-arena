'use strict';
/* Phones and tablets get touch controls and a layout with the spell buttons over the arena. */
const TOUCH=(()=>{try{return matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&navigator.maxTouchPoints>0)}catch(e){return false}})();
if(TOUCH)document.documentElement.classList.add('touch');
/* Nuff Arena – Speltillstånd och spelare */

const G={state:'demo',demo:true,round:0,maxRounds:7,diff:1,quick:true,players:[],projs:[],meteors:[],traps:[],corpses:[],bolts:[],flashes:[],parts:[],texts:[],scorch:[],
  R:R0,roundTime:0,timer:0,time:0,shake:0,me:null,targeting:null,paused:false,moveMark:null,mx:0,my:0,rmb:false,ready:new Set()};

/* Online play. role: null (local game), 'host' (runs the game for everyone) or 'client' (shows what the host sends). */
const NET={role:null,inGame:false,ev:[],peer:null,conn:null,lobby:[],acc:0,shopKey:'',readySent:false};
const isClient=()=>NET.role==='client'&&NET.inGame;

function makePlayer(i,name,isBot,char){
  char=CHARS[char]?char:'wizard';const C=CHARS[char];
  const spells={};ORDER.forEach(id=>spells[id]=SPELLS[id].base?1:0);spells[UNIQ[char]]=1;
  return{id:i,name,color:COLORS[i%COLORS.length][1],isBot,remote:false,conn:null,x:0,y:0,vx:0,vy:0,kx:0,ky:0,tx:null,ty:null,char,r:Math.round(PR*C.size),hp:C.hp,maxhp:C.hp,alive:true,face:1,
    spells,cds:{},gold:GOLDR.start,kills:0,wins:0,deaths:0,points:0,shield:0,hitFlash:0,cast:0,dash:null,lastHitBy:null,lastHitTime:-99,
    inLava:false,lavaAcc:0,moving:false,wvx:0,wvy:0,fs:1,px:0,py:0,nx:0,ny:0,ready:false,sheep:0,leap:null,air:0,uniqUsed:false,items:[],dmgTotal:0,rs:null,ai:{t:rand(0,.5),wt:0,tgt:null}};
}

/* Count a game event in GoatCounter (shows up under "events" on the stats page).
   Does nothing if the counter is blocked or not loaded. */
function track(name){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:name,title:name,event:true})}catch(e){}}
