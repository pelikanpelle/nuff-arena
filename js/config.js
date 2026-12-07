'use strict';
/* Nuff Arena – Konstanter, hjälpfunktioner och besvärjelser */

/* =====================================================================
   NUFF ARENA – ett webbläsarspel utan beroenden (vanilla JS + canvas)
   ===================================================================== */
const $=id=>document.getElementById(id);
const TAU=Math.PI*2, P=0.72;              // P = kamerans "lutning" (perspektiv på marken)
const R0=480, RMIN=150, SPEED=150, PR=17, LAVA_DPS=16;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hyp=Math.hypot;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hex2(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function shade(h,a){let[r,g,b]=hex2(h);if(a<0){r*=1+a;g*=1+a;b*=1+a}else{r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}return`rgb(${r|0},${g|0},${b|0})`}
function rgba(h,al){const[r,g,b]=hex2(h);return`rgba(${r},${g},${b},${al})`}

const COLORS=[['Röd','#ff2b2b'],['Blå','#2a6bff'],['Turkos','#1ce6b9'],['Lila','#9a4cf5'],['Gul','#ffe14a'],
              ['Orange','#ff8a1f'],['Grön','#2fd13a'],['Rosa','#ff7ad1'],['Grå','#a3a8ad'],['Ljusblå','#7ec8ff']];

/* ---------------- Besvärjelser ---------------- */
const SPELLS={
  fireball:{key:'Q',name:'Eldklot',cd:[1.6,1.35,1.1],dmg:[8,10,12],knock:[250,280,310],speed:560,range:820,cost:0,base:1,
    desc:'Kastar ett eldklot som exploderar vid träff och slungar fienden bakåt.'},
  lightning:{key:'W',name:'Blixt',cd:[7,6,5],dmg:[6,8,10],knock:[210,240,270],range:[460,520,580],cost:8,
    desc:'Ett omedelbart blixtnedslag i rak linje. Träffar den första fienden i vägen.'},
  homing:{key:'E',name:'Själsjägare',cd:[10,9,8],dmg:[9,11,13],knock:[240,270,300],speed:[290,320,350],cost:10,
    desc:'En långsam ande som jagar den fiende som står närmast muspekaren.'},
  meteor:{key:'R',name:'Meteor',cd:[15,13,11],dmg:[15,19,23],knock:[340,380,420],radius:[95,105,115],range:600,delay:1.0,cost:12,
    desc:'Kallar ner en meteor efter en sekund. Kraftig knuff ut från nedslaget.'},
  teleport:{key:'A',name:'Teleport',cd:[9,7.5,6],range:[330,390,450],cost:0,base:1,
    desc:'Förflyttar dig omedelbart. Din bästa räddning ur lavan.'},
  shield:{key:'S',name:'Spegelsköld',cd:[13,11,9],dur:[1.0,1.25,1.5],cost:8,self:1,
    desc:'En kort sköld som skickar tillbaka projektiler mot den som kastade dem.'},
  thrust:{key:'D',name:'Stormstöt',cd:[9,8,7],dmg:[8,10,12],knock:[320,360,400],range:[280,320,360],cost:9,
    desc:'Du rusar framåt och slår undan alla du krockar med.'},
  gravity:{key:'F',name:'Virvel',cd:[15,13,11],speed:190,life:[2.6,3.0,3.4],pull:[230,280,330],radius:170,cost:11,
    desc:'En svart virvel som drar in fiender. Följ upp med ett eldklot.'}
};
const ORDER=['fireball','lightning','homing','meteor','teleport','shield','thrust','gravity'];
const KEYMAP={KeyQ:'fireball',KeyW:'lightning',KeyE:'homing',KeyR:'meteor',KeyA:'teleport',KeyS:'shield',KeyD:'thrust',KeyF:'gravity'};
const sv=(p,id,f)=>{const v=SPELLS[id][f];return Array.isArray(v)?v[Math.max(1,p.spells[id])-1]:v};
const svl=(id,f,l)=>{const v=SPELLS[id][f];return Array.isArray(v)?v[l-1]:v};
const price=(id,l)=>l===0?SPELLS[id].cost:4+6*l;
const ready=(p,id)=>p.spells[id]>0&&!(p.cds[id]>0);

const DIFF=[{think:.5,err:.32,dodge:.15,aggr:.45},{think:.3,err:.16,dodge:.45,aggr:.7},{think:.16,err:.06,dodge:.8,aggr:.92}];
