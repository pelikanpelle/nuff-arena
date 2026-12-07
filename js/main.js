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
  if(G.hitstop>0&&!isClient()&&!G.ff){G.hitstop-=dt;G.alpha=1;return}
  const sp=G.ff&&canFF()?FF_SPEED:1,cap=14*sp;
  acc+=dt*sp;let n=0;while(acc>=STEP&&n<cap){update(STEP);acc-=STEP;n++}if(n>=cap)acc=0;
  G.alpha=acc/STEP;
}
let lastFrame=performance.now(),fpsAcc=0,fpsN=0,slowFor=0;
function frame(now){
  const fdt=Math.min(.1,(now-lastFrame)/1000);lastFrame=now;
  try{simulate(now);render(fdt);hud(fdt);if(typeof pump3D==='function')pump3D()}catch(err){console.error(err)}
  // FPS meter + automatic quality: if the game runs slowly for a while, draw fewer pixels
  fpsAcc+=fdt;fpsN++;
  if(fpsAcc>=.5){const fps=fpsN/fpsAcc;$('fpsTxt').textContent=Math.round(fps)+' fps';
    if(QUALITY.mode==='auto'&&!G.demo&&!document.hidden){slowFor=fps<48?slowFor+fpsAcc:0;if(slowFor>=2&&QUALITY.level>0){setQualityLevel(QUALITY.level-1);slowFor=0}}
    fpsAcc=0;fpsN=0}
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
// prepare the other map themes in the background, one at a time, so rounds start without a hitch
(()=>{const todo=THEME_ORDER.filter(th=>!_assets[th]);const next=()=>{const th=todo.shift();if(!th)return;themeAssets(th);(window.requestIdleCallback||setTimeout)(next,{timeout:1500})};setTimeout(next,1500)})();
requestAnimationFrame(frame);
