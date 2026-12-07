'use strict';
/* Nuff Arena – Huvudloop och start
   The simulation runs at a fixed 120 steps per second, so movement and knockback feel
   the same on every computer. Rendering runs at the screen's own refresh rate and
   interpolates between steps, which keeps everything smooth on 60, 120 or 144 Hz screens. */

const STEP=1/120;
let lastSim=performance.now(),acc=0;
function simulate(now){
  const dt=Math.min(.1,Math.max(0,(now-lastSim)/1000));lastSim=now;
  if(G.paused){G.alpha=1;return}
  if(G.hitstop>0&&!isClient()){G.hitstop-=dt;G.alpha=1;return}
  acc+=dt;let n=0;while(acc>=STEP&&n<14){update(STEP);acc-=STEP;n++}if(n>=14)acc=0;
  G.alpha=acc/STEP;
}
let lastFrame=performance.now();
function frame(now){
  const fdt=Math.min(.1,(now-lastFrame)/1000);lastFrame=now;
  try{simulate(now);render(fdt);hud(fdt)}catch(err){console.error(err)}
  requestAnimationFrame(frame);
}

/* Browsers stop or slow down animation frames in background tabs and covered windows.
   When you host an online game the others depend on you, so a tiny background worker
   keeps the game ticking whenever the screen is not being redrawn. */
try{
  const src='setInterval(()=>postMessage(0),1000/60)';
  const ticker=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
  ticker.onmessage=()=>{if(NET.role==='host'&&NET.inGame&&(document.hidden||performance.now()-lastFrame>80)){try{simulate(performance.now())}catch(err){console.error(err)}}};
}catch(e){/* no workers available: hosting still works while the tab is visible */}

applyLang();
toMenu();
requestAnimationFrame(frame);
