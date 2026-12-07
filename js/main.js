'use strict';
/* Nuff Arena – Huvudloop och start
   The simulation runs at a fixed 120 steps per second, so movement and knockback feel
   the same on every computer. Rendering runs at the screen's own refresh rate and
   interpolates between steps, which keeps everything smooth on 60, 120 or 144 Hz screens. */

const STEP=1/120;
let last=performance.now(),acc=0;
function frame(now){
  const dt=Math.min(.1,(now-last)/1000);last=now;
  try{
    if(!G.paused){acc+=dt;let n=0;while(acc>=STEP&&n<14){update(STEP);acc-=STEP;n++}if(n>=14)acc=0}
    G.alpha=G.paused?1:acc/STEP;
    render(dt);hud(dt);
  }catch(err){console.error(err)}
  requestAnimationFrame(frame);
}
applyLang();
toMenu();
requestAnimationFrame(frame);
