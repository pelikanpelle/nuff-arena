'use strict';
/* Nuff Arena – Datorstyrda motståndare */

/* ---------------- Datorspelare (AI) ---------------- */
function threat(p){
  let best=null;
  for(const pr of G.projs){if(pr.owner===p||pr.type==='grav')continue;const rx=p.x-pr.x,ry=p.y-pr.y,d=hyp(rx,ry);if(d>280)continue;
    const vl=hyp(pr.vx,pr.vy)||1,along=(rx*pr.vx+ry*pr.vy)/vl;if(along<0)continue;const perp=Math.abs(rx*pr.vy-ry*pr.vx)/vl;
    if(perp<p.r+pr.r+10&&(!best||d<best.d))best={pr,d}}
  for(const m of G.meteors){if(m.owner===p)continue;const d=hyp(p.x-m.x,p.y-m.y);if(d<m.r+p.r+10&&(!best||m.t<.7))best={met:m,d}}
  return best;
}
function botAI(p,dt){
  const D=DIFF[G.demo?1:G.diff],ai=p.ai;ai.wt-=dt;ai.t-=dt;if(ai.t>0)return;ai.t=D.think*rand(.7,1.3);
  const foes=G.players.filter(q=>q.alive&&q!==p);if(!foes.length)return;
  let tgt=ai.tgt&&ai.tgt.alive&&Math.random()<.75?ai.tgt:null;
  if(!tgt){let bd=1e9;for(const q of foes){const d=hyp(q.x-p.x,q.y-p.y)*rand(.75,1.25);if(d<bd){bd=d;tgt=q}}ai.tgt=tgt}
  const d=hyp(tgt.x-p.x,tgt.y-p.y),R=G.R,sd=sdArena(p.x,p.y),tsd=sdArena(tgt.x,tgt.y);
  // "edge-ness": 0 deep inside, 1 at the edge (works for every map shape)
  const r=R*(1-clamp(sd/(R*.6),0,1)),tR=R*(1-clamp(tsd/(R*.6),0,1));
  // --- rörelse ---
  if(sd<30){
    const[sx,sy]=safePoint(p.x,p.y,80);
    if(sd<-10&&ready(p,'teleport')&&Math.random()<.8){const dx=sx-p.x,dy=sy-p.y,l=hyp(dx,dy)||1,dist=Math.min(sv(p,'teleport','range'),l);cast(p,'teleport',p.x+dx/l*dist,p.y+dy/l*dist)}
    p.tx=sx+rand(-20,20);p.ty=sy+rand(-20,20);ai.wt=.8;
  }else{
    const th=threat(p);
    if(th&&Math.random()<D.dodge){
      if(th.pr&&th.d<120&&ready(p,'shield')&&Math.random()<.55)cast(p,'shield');
      else if(th.pr){const vl=hyp(th.pr.vx,th.pr.vy)||1;let nx=-th.pr.vy/vl,ny=th.pr.vx/vl;if(sdArena(p.x+nx*90,p.y+ny*90)<sdArena(p.x-nx*90,p.y-ny*90)){nx=-nx;ny=-ny}p.tx=p.x+nx*110;p.ty=p.y+ny*110;ai.wt=.6}
      else{const m=th.met,l=hyp(p.x-m.x,p.y-m.y)||1;let nx=(p.x-m.x)/l,ny=(p.y-m.y)/l;if(sdArena(p.x+nx*150,p.y+ny*150)<40){const tmp=nx;nx=-ny;ny=tmp}p.tx=p.x+nx*150;p.ty=p.y+ny*150;ai.wt=.7}
    }else if(ai.wt<=0||p.tx==null){
      const[wx,wy]=safePoint(p.x+rand(-200,200),p.y+rand(-200,200),90);p.tx=wx;p.ty=wy;ai.wt=rand(1,2.6);
    }
  }
  // the Shove when a foe is close (with a little hesitation)
  if(!(p.meleeCd>0)&&Math.random()<D.aggr&&G.players.some(q=>q!==p&&q.alive&&hyp(q.x-p.x,q.y-p.y)<p.r+q.r+MELEE.reach))startShove(p);
  // --- anfall ---
  if(Math.random()>D.aggr)return;
  const en=edgeNormal(tgt.x,tgt.y),outward=((tgt.x-p.x)*en[0]+(tgt.y-p.y)*en[1])>0,opts=[];
  if(ready(p,'thrust')&&d<sv(p,'thrust','range')*.85&&tR>R*.45&&outward)opts.push('thrust');
  if(ready(p,'meteor')&&d<sv(p,'meteor','range')*.97&&(tR>R*.5||Math.random()<.35))opts.push('meteor');
  if(ready(p,'gravity')&&d<480&&Math.random()<.5)opts.push('gravity');
  if(ready(p,'lightning')&&d<sv(p,'lightning','range')*.92)opts.push('lightning');
  if(ready(p,'homing')&&d<900)opts.push('homing');
  if(ready(p,'fireball')&&d<sv(p,'fireball','range')*.93)opts.push('fireball');
  // the once-per-game unique spell: only when the moment is right
  if(!p.uniqUsed&&p.sheep<=0&&Math.random()<.3){
    const u=uniqOf(p);let ok=false,ux=tgt.x,uy=tgt.y;
    switch(u){
      case'sheep':ok=d<520;ux+=tgt.vx*d/540;uy+=tgt.vy*d/540;break;
      case'whirl':ok=G.players.filter(q=>q!==p&&q.alive&&hyp(q.x-p.x,q.y-p.y)<100&&sdArena(q.x,q.y)<R*.35).length>0;break;
      case'barrel':ok=d<520&&tR>R*.35;break;
      case'flop':ok=d<330&&tR>R*.5;break;
      case'gust':ok=d<260&&outward;break;
      case'swap':ok=(r>R*.72&&tR<r*.6)||(tR>R*.85&&r<R*.4);break;
      case'cushion':ok=d<320;ux=(p.x+tgt.x)/2+tgt.vx*.5;uy=(p.y+tgt.y)/2+tgt.vy*.5;break;
      case'chicken':ok=d<650;break;
      case'hex':ok=d<520&&tR>R*.3;ux+=tgt.vx*d/470;uy+=tgt.vy*d/470;break;
      case'bell':ok=d<370;ux+=tgt.vx*.75;uy+=tgt.vy*.75;break;
    }
    if(ok&&cast(p,u,ux,uy))return;
  }
  if(!opts.length)return;
  const id=Math.random()<.7?opts[0]:opts[Math.random()*opts.length|0];
  let ax=tgt.x,ay=tgt.y;
  const spd=id==='fireball'?SPELLS.fireball.speed:id==='gravity'?SPELLS.gravity.speed:0;
  if(spd){const t=d/spd;ax+=tgt.vx*t*.9;ay+=tgt.vy*t*.9}
  if(id==='meteor'){ax+=tgt.vx*.8;ay+=tgt.vy*.8;ax+=rand(-1,1)*D.err*160;ay+=rand(-1,1)*D.err*160}
  if(id==='thrust'){ax=tgt.x;ay=tgt.y}
  if(id!=='meteor'){const e=rand(-D.err,D.err),cx=ax-p.x,cy=ay-p.y,c=Math.cos(e),s=Math.sin(e);ax=p.x+cx*c-cy*s;ay=p.y+cx*s+cy*c}
  cast(p,id,ax,ay);
}
