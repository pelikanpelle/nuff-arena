'use strict';
/* Nuff Arena – Konstanter, hjälpfunktioner och besvärjelser */

/* =====================================================================
   NUFF ARENA – ett webbläsarspel utan beroenden (vanilla JS + canvas)
   ===================================================================== */
const $=id=>document.getElementById(id);
const TAU=Math.PI*2, P=0.72;              // P = kamerans "lutning" (perspektiv på marken)
/* R0: the largest arena (textures are built for it). A round starts at arenaStart(players): bigger with more players,
   so a full lobby has room to dodge. VIEW_R sets the camera scale, so champions stay the same size on screen. */
const R0=600, VIEW_R=480, RMIN=150, SPEED=134, PR=17, LAVA_DPS=15;
// round time limit: sudden death from SUDDEN_AT (the arena shrinks to a tiny island of SUDDEN_RMIN, SUDDEN_RATE per second),
// and at ROUND_LIMIT the healthiest survivor wins
const arenaStart=n=>Math.min(R0,460+16*n);
const SUDDEN_AT=80, ROUND_LIMIT=90, SUDDEN_RMIN=34, SUDDEN_RATE=45;
// fast forward speed when you have fallen in a game vs computer players
const FF_SPEED=8;
/* Knockback feel: hits push a bit softer but slide longer (WC3 Warlocks style slide). */
const KNOCK_SCALE=.8, KNOCK_FRICTION=1.35, DASH_SPEED=760;
/* The Shove (key X): every champion has it from the start. Press it, a short charge-up
   follows (a ring shows), then every foe close by is shoved away. */
/* Points: 1 per foe shoved into the hazard, 2 for winning the round, and 1 per DMG_PER_POINT damage dealt. */
const DMG_PER_POINT=40,ROUND_END_TIME=8;
/* Gold. 'classic': the winner is rewarded. 'catchup': the same, plus extra gold for whoever is behind
   on points, and a bounty on the crowned leader so everyone has a reason to gang up on them. */
const GOLDR={start:12,round:8,win:6,kill:4,bounty:5,behindMax:5};
const MELEE={reach:22,windup:.4,cd:5,dmg:4,knock:240,recover:.3,miss:6}; // miss: health you lose if the shove hits nobody // you are frozen while charging and for `recover` s after
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const hyp=Math.hypot;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function hex2(h){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function shade(h,a){let[r,g,b]=hex2(h);if(a<0){r*=1+a;g*=1+a;b*=1+a}else{r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}return`rgb(${r|0},${g|0},${b|0})`}
function rgba(h,al){const[r,g,b]=hex2(h);return`rgba(${r},${g},${b},${al})`}

const COLORS=[['Röd','#ff2b2b'],['Blå','#2a6bff'],['Turkos','#1ce6b9'],['Lila','#9a4cf5'],['Gul','#ffe14a'],
              ['Orange','#ff8a1f'],['Grön','#2fd13a'],['Rosa','#ff7ad1'],['Grå','#a3a8ad'],['Ljusblå','#7ec8ff']];

/* ---------------- Besvärjelser ---------------- */
const SPELLS={
  fireball:{key:'Q',cd:[2.0,1.7,1.4],dmg:[8,10,12],knock:[250,280,310],speed:430,range:[600,650,700],cost:0,base:1},
  lightning:{key:'W',cd:[8.5,7.5,6.5],dmg:[6,8,10],knock:[210,240,270],range:[400,450,500],cost:8},
  homing:{key:'E',cd:[12,11,10],dmg:[9,11,13],knock:[240,270,300],speed:[230,255,280],cost:10},
  meteor:{key:'R',cd:[17,15,13],dmg:[15,19,23],knock:[340,380,420],radius:[95,105,115],range:[560,610,660],delay:1.2,cost:12},
  teleport:{key:'A',cd:[11,9.5,8],range:[330,390,450],cost:0,base:1},
  shield:{key:'S',cd:[14,12.5,11],dur:[1.0,1.25,1.5],cost:8,self:1},
  thrust:{key:'D',cd:[11,10,9],dmg:[8,10,12],knock:[320,360,400],range:[280,320,360],cost:9},
  gravity:{key:'F',cd:[17,15,13],speed:160,life:[2.6,3.0,3.4],pull:[230,280,330],radius:170,cost:11}
};
const ORDER=['fireball','lightning','homing','meteor','teleport','shield','thrust','gravity'];
const KEYMAP={KeyQ:'fireball',KeyW:'lightning',KeyE:'homing',KeyR:'meteor',KeyA:'teleport',KeyS:'shield',KeyD:'thrust',KeyF:'gravity'};
/* Spells go up to level 7. Levels 1-3 are listed per spell; beyond that each level keeps
   growing by the same ratio as levels 1-3 (slightly damped), so a fully trained spell is
   genuinely powerful: faster, harder and further, with cooldowns that keep shrinking. */
const MAX_LVL=7;
function lvlVal(v,l){if(!Array.isArray(v))return v;if(l<=v.length)return v[l-1];const a=v[0],b=v[v.length-1],ratio=Math.pow(b/a,1/(v.length-1)),out=b*Math.pow(ratio,(l-v.length)*.75);return Math.round(out*100)/100}
const sv=(p,id,f)=>lvlVal(SPELLS[id][f],Math.max(1,p.spells[id]));
const svl=(id,f,l)=>lvlVal(SPELLS[id][f],l);
const price=(id,l)=>l===0?SPELLS[id].cost:4+6*l;
const ready=(p,id)=>p.spells[id]>0&&!(p.cds[id]>0);

const DIFF=[{think:.7,err:.32,dodge:.15,aggr:.35},{think:.45,err:.16,dodge:.45,aggr:.55},{think:.28,err:.07,dodge:.75,aggr:.75}];

/* Height (world units) at which each spell flies. Aiming uses the same height,
   so a missile visually passes straight through the mouse cursor. */
const AIMZ={fireball:16,homing:18,gravity:20,lightning:22};
const SPELLCOL={fireball:'#ffb040',lightning:'#9fd8ff',homing:'#d090ff',meteor:'#ff6a2a',teleport:'#7ec8ff',shield:'#6ff6ff',thrust:'#e8f4ff',gravity:'#a070ff'};

/* ---------------- Kämpar / Characters ----------------
   size: body size (hitbox and drawing), speed: walking speed, knock: how far they fly when hit
   (lower = heavier), hp: health, h: drawn height (for the health bar). Special abilities:
   cdMul all cooldowns, thrustKnock/thrustCd for Gale Shove, teleCd for Void Hop,
   lavaMul lava damage, regen health per second while on stone. */
const CHARS={
  wizard:   {size:1,   speed:1,    knock:1,    hp:100, h:62, cdMul:.9},
  swordsman:{size:1.05,speed:1.04, knock:.95,  hp:100, h:60, thrustKnock:1.35, thrustCd:.75},
  dwarf:    {size:.82, speed:.9,   knock:.78,  hp:112, h:46},
  giant:    {size:1.38,speed:.84,  knock:.68,  hp:125, h:84},
  gryphon:  {size:1.12,speed:1.2,  knock:1.15, hp:90,  h:58, lavaMul:.5},
  angel:    {size:1,   speed:1.05, knock:1.05, hp:95,  h:70, regen:2.2},
  jester:   {size:.95, speed:1.12, knock:1.1,  hp:95,  h:62, teleCd:.6},
  peasant:  {size:.98, speed:1.06, knock:.92,  hp:105, h:60},
  witch:    {size:.95, speed:1.04, knock:1.05, hp:95,  h:70, homingCd:.7},
  monk:     {size:1.02,speed:.95,  knock:.86,  hp:105, h:58, armor:.88}
};
const CHAR_ORDER=Object.keys(CHARS);
const charOf=p=>CHARS[p.char]||CHARS.wizard;
function cdMul(p,id){const c=charOf(p);let m=(c.cdMul||1)*(1-itemBonus(p,'hat','cdr'));if(id==='thrust'&&c.thrustCd)m*=c.thrustCd;if(id==='teleport'&&c.teleCd)m*=c.teleCd;if(id==='homing'&&c.homingCd)m*=c.homingCd;return m}

/* ---------------- Unika trollformler / Unique spells (key G) ----------------
   One per character, usable ONCE per round (set UNIQ_PER to 'game' for once per game).
   Because there is only one shot they hit harder than normal spells. They are balanced
   against each other: similar total damage and push, delivered in different wonky ways. */
const UNIQ_PER='round';
Object.assign(SPELLS,{
  sheep:  {key:'G',uniq:1,cd:0,dmg:6,dur:2.6,speed:430,range:580},
  whirl:  {key:'G',uniq:1,self:1,cd:0,dmg:16,knock:480,radius:95},
  barrel: {key:'G',uniq:1,cd:0,dmg:14,knock:430,speed:280,life:3.0},
  flop:   {key:'G',uniq:1,cd:0,dmg:18,knock:520,radius:115,range:340},
  gust:   {key:'G',uniq:1,cd:0,dmg:8,knock:560,range:320},
  swap:   {key:'G',uniq:1,cd:0,dmg:8,speed:520,range:580},
  cushion:{key:'G',uniq:1,cd:0,dmg:18,knock:600,range:240},
  chicken:{key:'G',uniq:1,cd:0,pecks:8,dmg:2.5,knock:190,speed:200},
  hex:    {key:'G',uniq:1,cd:0,dmg:7,dur:4.5,mul:1.6,speed:470,range:580},   // cursed foes are shoved 60% further
  bell:   {key:'G',uniq:1,cd:0,dmg:12,knock:200,stun:1.2,radius:88,range:380,delay:.75} // stunned: cannot move or cast
});
const UNIQ={wizard:'sheep',swordsman:'whirl',dwarf:'barrel',giant:'flop',gryphon:'gust',angel:'swap',jester:'cushion',peasant:'chicken',witch:'hex',monk:'bell'};
const uniqOf=p=>UNIQ[p.char]||'sheep';
const spellsOf=p=>[...ORDER,uniqOf(p)];
KEYMAP.KeyG='__uniq';KEYMAP.KeyX='melee';
Object.assign(AIMZ,{sheep:16,swap:18,hex:18});
Object.assign(SPELLCOL,{sheep:'#ffffff',whirl:'#e6edf3',barrel:'#c08040',flop:'#a9b47e',gust:'#cfe8ff',swap:'#ffe27a',cushion:'#ff7ad1',chicken:'#ffcf5a',hex:'#7dff6a',bell:'#e0b050'});

/* ---------------- Föremål / Items ----------------
   Bought in the shop between rounds, 6 slots like WC3. Owning several of the same item
   stacks, up to the cap. Sell an item back for half its price. */
const ITEMS={
  vamp:  {cost:14,steal:.2,cap:.5},       // heal 20% of the damage you deal (stacks up to 50%)
  boots: {cost:10,speed:.15,cap:.45},     // +15% walking speed
  apron: {cost:14,heavy:.15,cap:.5},      // knocked 15% shorter
  scale: {cost:10,hazard:.35,cap:.7},     // 35% less hazard damage
  hat:   {cost:14,cdr:.12,cap:.4},        // 12% shorter cooldowns
  gloves:{cost:16,power:.15,cap:.6},      // your spells push 15% harder
  heart: {cost:12,hp:20,regen:1}          // +20 health and slow healing on stone
};
const ITEM_ORDER=Object.keys(ITEMS),ITEM_SLOTS=6;
const nItem=(p,id)=>p.items?p.items.filter(x=>x===id).length:0;
const itemBonus=(p,id,f)=>{const I=ITEMS[id];return Math.min(I.cap||9,(I[f]||0)*nItem(p,id))};
const maxHpOf=p=>charOf(p).hp+ITEMS.heart.hp*nItem(p,'heart');
