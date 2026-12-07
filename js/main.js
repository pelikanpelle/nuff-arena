'use strict';
/* Nuff Arena – Huvudloop och start */

/* ---------------- Huvudloop ---------------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  try{if(!G.paused)update(dt);render();hud(dt)}catch(err){console.error(err)}
  requestAnimationFrame(frame);
}
toMenu();
requestAnimationFrame(frame);
