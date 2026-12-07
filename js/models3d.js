'use strict';
/* Nuff Arena – 3D-gubbar (prototyp) / 3D champions (prototype).
   Like Heroes of Might and Magic III, champions are real 3D models that are rendered once
   into sprites (8 facing directions × idle, walk and cast frames) and then drawn as images.
   A tiny built-in 3D renderer is used: flat-shaded low-poly triangles, a warm key light,
   a lava bounce light from below and a sky fill. No libraries, no image files. */

const SPR=2.6,SW=170,SH=250,SAX=85,SAY=226;        // sprite pixels per unit, size and foot anchor
const ELEV=.52,CE=Math.cos(ELEV),SE=Math.sin(ELEV); // models are seen a bit more from the front than the floor
const FRAMES={idle:[0],walk:[1,2,3,4],cast:[5,6]};

/* ---------- geometry: triangles with per-vertex normals (for smooth shading) ---------- */
const nrm=v=>{const l=Math.hypot(...v)||1;return[v[0]/l,v[1]/l,v[2]/l]};
function tri(a,b,c,col,na,nb,nc){if(!na){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];na=nb=nc=nrm([u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]])}return{v:[a,b,c],n:[na,nb,nc],col}}
function cyl(r0,r1,h,seg,col,y0=0,capTop=true,capBot=false,sx=1,sz=1){const out=[],sl=(r0-r1)/h;
  for(let i=0;i<seg;i++){const a0=i/seg*TAU,a1=(i+1)/seg*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
    const b0=[c0*r0*sx,y0,s0*r0*sz],b1=[c1*r0*sx,y0,s1*r0*sz],t0=[c0*r1*sx,y0+h,s0*r1*sz],t1=[c1*r1*sx,y0+h,s1*r1*sz],n0=nrm([c0/sx,sl,s0/sz]),n1=nrm([c1/sx,sl,s1/sz]);
    out.push(tri(b0,t0,t1,col,n0,n0,n1));if(r1>0)out.push(tri(b0,t1,b1,col,n0,n1,n1));
    if(capTop&&r1>0)out.push(tri([0,y0+h,0],t1,t0,col,[0,1,0],[0,1,0],[0,1,0]));if(capBot)out.push(tri([0,y0,0],b0,b1,col,[0,-1,0],[0,-1,0],[0,-1,0]))}return out}
function sphere(r,col,lat=7,lon=12,sx=1,sy=1,sz=1){const out=[],P3=(i,j)=>{const th=i/lat*Math.PI,ph=j/lon*TAU,u=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];return[[u[0]*r*sx,u[1]*r*sy,u[2]*r*sz],nrm([u[0]/sx,u[1]/sy,u[2]/sz])]};
  for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){const[a,na]=P3(i,j),[b,nb]=P3(i+1,j),[c,nc]=P3(i+1,j+1),[d,nd]=P3(i,j+1);if(i>0)out.push(tri(a,c,b,col,na,nc,nb));if(i<lat-1)out.push(tri(a,d,c,col,na,nd,nc))}return out}
function box(w,h,d,col,y0=0){const x=w/2,z=d/2,v=[[-x,y0,-z],[x,y0,-z],[x,y0,z],[-x,y0,z],[-x,y0+h,-z],[x,y0+h,-z],[x,y0+h,z],[-x,y0+h,z]];
  const f=[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]],out=[];for(const[a,b,c,d]of f){out.push(tri(v[a],v[b],v[c],col),tri(v[a],v[c],v[d],col))}return out}
const mapTris=(tris,fv,fn)=>tris.map(t=>({col:t.col,v:t.v.map(fv),n:t.n.map(fn||(n=>n))}));
const move=(tris,dx,dy,dz)=>mapTris(tris,([x,y,z])=>[x+dx,y+dy,z+dz]);
function rotX(v,a){const c=Math.cos(a),s=Math.sin(a);return[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]}
function rotY(v,a){const c=Math.cos(a),s=Math.sin(a);return[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]}
function rotZ(v,a){const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]}
const turn=(tris,ax,ay,az)=>{const f=v=>rotY(rotX(rotZ(v,az||0),ax||0),ay||0);return mapTris(tris,f,f)};
const recol=(tris,col)=>tris.map(t=>({...t,col}));
function part(tris,pivot=[0,0,0],pose=null){return{tris,pivot,pose}}
/* A limb is modelled around its own joint (0,0,0) and attached at `pivot`. */
const limb=(tris,pivot,pose)=>part(move(tris,...pivot),pivot,pose);

/* ---------- the champions ---------- */
// (skin colour SKIN comes from chars.js)
const MODELS={
  wizard(){
    const robe=[...cyl(13,8.5,22,14,'T'),...cyl(8.5,7.5,9,14,'T',22)];
    const hem=cyl(13.3,13.1,2.4,14,'#d7b25a',0,false);
    const belt=[...cyl(9,9,2.6,14,'#3b2814',17.5),...move(box(2.4,3.4,3.4,'#d7b25a'),8.6,17,0)];
    const pad=z=>[...move(sphere(5.4,'#2f2724',5,10,1.1,.8,1),0,31,z),...move(turn(cyl(1.8,0,6,6,'#5a4c40',0,false),z>0?.6:-.6,0,0),0,33,z*1.3)];
    const hood=[...move(sphere(8,'Td',6,12,1,1.05,1),-1.6,38.5,0),...move(turn(cyl(5,0,11,9,'Td',0,false),0,0,.95),-3,42,0)];
    const face=[...move(sphere(5.4,'#0b0806',5,10,.7,1,.95),5.2,37.5,0),...move(sphere(1.05,'@#d6ff7a',3,6),8.9,38.4,-2),...move(sphere(1.05,'@#d6ff7a',3,6),8.9,38.4,2),
      ...move(turn(cyl(3,0,12,8,'#d8d8d8',0,false),0,0,Math.PI),7.6,35.5,0)];
    const arm=[...move(cyl(3,2.5,13,8,'T',0,true,true),0,-13,0),...move(sphere(2.7,SKIN,4,8),0,-14,0)];
    const staff=[...cyl(1.25,1.25,52,7,'#5a3a1c',-22),...move(cyl(2.4,1.6,4,8,'#d7b25a',0),0,28,0),...move(sphere(4.6,'@T',5,10),0,35,0)];
    return[
      part([...robe,...hem,...belt,...pad(-8),...pad(8)],[0,0,0],f=>({rz:f.sway*.04})),
      part([...hood,...face],[0,31,0],f=>({rz:-.04+f.sway*.03-(f.cast?.12:0)})),
      limb([...arm,...move(staff,.5,-14,0)],[2,31,9.5],f=>({rz:.15+(f.cast?(f.cast<=.5?1.0:1.6):0)+f.walk*.12,rx:-.12})),
      limb(arm,[1,31,-9.5],f=>({rz:-.05-f.walk*.15+(f.cast?.6:0),rx:.15}))
    ];
  },
  dwarf(){
    const leg=[...cyl(3.4,3,9,8,'#3a2a1c',0,true,true),...move(sphere(3.6,'#24170c',4,8,1.5,.7,1.1),2,.8,0)];
    const body=[...move(sphere(12.5,'T',7,14,1,.95,1),0,19,0),...cyl(12.8,12.8,3,14,'#3b2814',11),...move(box(3.6,4.4,4.4,'#d7b25a'),12,10.6,0)];
    const beard=[...move(turn(cyl(8.5,0,22,12,'#c8641e',0,false,false,1,1.15),0,0,Math.PI),6,29,0),...move(sphere(7.5,'#d9782a',5,10,.8,.7,1.1),5,27,0)];
    const head=[...move(sphere(6.6,SKIN,6,12),3,31,0),...move(sphere(3,'#e3927a',4,8),9.3,30.5,0),...move(sphere(.9,'#1a1008',3,6),8,33,-2.3),...move(sphere(.9,'#1a1008',3,6),8,33,2.3)];
    const helm=[...move(sphere(7.9,'#9aa0a6',6,12,1,.78,1),2.5,34,0),...move(cyl(8.1,8.1,2.2,14,'#d7b25a',0,true),2.5,32.6,0)];
    const horn=s=>[...move(turn(cyl(2.4,1.4,7,8,'#efe6d0',0,false),s*1.25,0,0),2,36,s*7),...move(turn(cyl(1.4,0,7,8,'#efe6d0',0,false),s*.35,0,0),2,40,s*12.5)];
    const arm=[...move(cyl(3.3,2.9,11,8,'T',0,true,true),0,-11,0),...move(sphere(3,SKIN,4,8),0,-12,0)];
    const axe=[...cyl(1.25,1.25,30,7,'#6b4423',-8),...move(box(1.8,12,9,'#c9d0d6'),0,14,4.8),...move(box(1.9,12,1.2,'#e8eef2'),0,14,9.3)];
    return[
      part(move(leg,0,0,-5),[0,9,-5],f=>({rz:f.walk*.7})),part(move(leg,0,0,5),[0,9,5],f=>({rz:-f.walk*.7})),
      part([...body,...beard,...head,...helm,...horn(1),...horn(-1)],[0,9,0],f=>({rz:f.sway*.06})),
      limb([...arm,...move(axe,1,-12,0)],[3,24,12],f=>({rz:f.cast?(f.cast<=.5?-2.2:1.1):.35+f.walk*.2})),
      limb(arm,[2,24,-12],f=>({rz:-.15-f.walk*.2}))
    ];
  },
  giant(){
    const sk='#a9b47e',skd='#8a985c';
    const leg=[...cyl(5.8,5,28,10,skd,0,true,true),...move(sphere(6,'#4a3a24',4,8,1.5,.7,1.1),3,1,0)];
    const belly=[...move(sphere(19,sk,8,16,1,1.12,1),0,50,0),...cyl(18.2,17.4,10,16,'#6a4a2a',27),...move(sphere(2,'#7c8a58',3,6),17,46,0)];
    const sash=move(turn(cyl(20.2,20.2,5,18,'T',-2.5,false),.62,0,0),0,52,0);
    const head=[...move(sphere(7.5,sk,6,12),4,77,0),...move(box(2,1.6,9,'#2a2a1a'),10.5,80,0),...move(sphere(1,'#111111',3,6),10.6,78,-2.2),...move(sphere(1,'#111111',3,6),10.6,78,2.2),
      ...move(box(2.4,2.2,1.4,'#f4f0e0'),10.8,72.5,-2),...move(box(2.4,2.2,1.4,'#f4f0e0'),10.8,72.5,2),...move(sphere(2.4,skd,3,6,.6,1,1),3,77,-7.5),...move(sphere(2.4,skd,3,6,.6,1,1),3,77,7.5)];
    const arm=[...move(cyl(5.2,4.4,24,10,sk,0,true,true),0,-24,0),...move(sphere(5,sk,5,10),0,-25,0)];
    const club=[...cyl(3,7,40,10,'#7a4e28',0,true,true),...move(sphere(1.6,'#3a2414',3,6),5.5,30,2),...move(sphere(1.6,'#3a2414',3,6),-5,34,-3)];
    return[
      part(move(leg,0,0,-7),[0,28,-7],f=>({rz:f.walk*.5})),part(move(leg,0,0,7),[0,28,7],f=>({rz:-f.walk*.5})),
      part([...belly,...sash,...head],[0,28,0],f=>({rz:f.sway*.04})),
      limb([...arm,...move(turn(club,0,0,-.5),0,-25,0)],[0,63,19],f=>({rz:f.cast?(f.cast<=.5?-2.9:-.1):-2.4})),
      limb(arm,[0,63,-19],f=>({rz:.12-f.walk*.2}))
    ];
  }
};

/* ---------- the tiny renderer: z-buffer, smooth shading, 2x supersampling, outline ---------- */
function hexRgb(h){return hex2(h)}
const LIGHT=nrm([-.5,.8,.62]),SS=2,BW=SW*SS,BH=SH*SS;
const _cbuf=new Float32Array(BW*BH*4),_zbuf=new Float32Array(BW*BH);
function shadeV(n,base,em){if(em)return base;const key=Math.max(0,n[0]*LIGHT[0]+n[1]*LIGHT[1]+n[2]*LIGHT[2]),fill=Math.max(0,n[1])*.22,
  bounce=Math.max(0,-n[1]*.6+n[2]*.4)*.32,rim=Math.pow(Math.max(0,1-Math.abs(n[1]*SE+n[2]*CE)),3)*.35;
  return[0,1,2].map(i=>Math.min(255,base[i]*(.34+key*.82+fill+rim*.4)+[255,130,50][i]*bounce*.4+255*rim*.12))}
function rasterTri(P,C){
  const[x0,y0,z0]=P[0],[x1,y1,z1]=P[1],[x2,y2,z2]=P[2];
  const area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(area)<1e-6)return;
  const minx=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxx=Math.min(BW-1,Math.ceil(Math.max(x0,x1,x2))),miny=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxy=Math.min(BH-1,Math.ceil(Math.max(y0,y1,y2)));
  for(let y=miny;y<=maxy;y++){const py=y+.5;for(let x=minx;x<=maxx;x++){const px=x+.5;
    let w0=((x1-px)*(y2-py)-(x2-px)*(y1-py))/area,w1=((x2-px)*(y0-py)-(x0-px)*(y2-py))/area,w2=1-w0-w1;
    if(w0<-1e-4||w1<-1e-4||w2<-1e-4)continue;
    const z=w0*z0+w1*z1+w2*z2,i=y*BW+x;if(z<=_zbuf[i])continue;_zbuf[i]=z;const k=i*4;
    _cbuf[k]=w0*C[0][0]+w1*C[1][0]+w2*C[2][0];_cbuf[k+1]=w0*C[0][1]+w1*C[1][1]+w2*C[2][1];_cbuf[k+2]=w0*C[0][2]+w1*C[1][2]+w2*C[2][2];_cbuf[k+3]=1}}
}
function renderModel(parts,teamCol,yaw,f,g){
  _cbuf.fill(0);_zbuf.fill(-1e9);
  const T=hexRgb(teamCol),Td=T.map(c=>c*.55),bob=f.bob||0;
  for(const pt of parts){
    const ps=pt.pose?pt.pose(f):{},[px,py,pz]=pt.pivot,R=q=>rotY(rotX(rotZ(q,ps.rz||0),ps.rx||0),ps.ry||0);
    for(const t of pt.tris){
      let base,em=false,col=t.col;if(col[0]==='@'){em=true;col=col.slice(1)}
      if(col==='T')base=T;else if(col==='Td')base=Td;else base=hexRgb(col);
      if(em)base=base.map(c=>Math.min(255,c*.55+150));
      const Pp=[],Cc=[];
      for(let i=0;i<3;i++){let q=t.v[i];q=R([q[0]-px,q[1]-py,q[2]-pz]);q=rotY([q[0]+px,q[1]+py+bob,q[2]+pz],-yaw);
        const n=rotY(R(t.n[i]),-yaw);Pp.push([(SAX+q[0]*SPR)*SS,(SAY-(q[1]*CE-q[2]*SE)*SPR)*SS,q[1]*SE+q[2]*CE]);Cc.push(shadeV(n,base,em))}
      rasterTri(Pp,Cc);
    }
  }
  // downsample 2x2 and add a dark outline around the silhouette
  const img=g.createImageData(SW,SH),d=img.data,alpha=new Float32Array(SW*SH);
  for(let y=0;y<SH;y++)for(let x=0;x<SW;x++){let r=0,gg=0,b=0,a=0;for(let j=0;j<SS;j++)for(let i=0;i<SS;i++){const k=((y*SS+j)*BW+x*SS+i)*4;if(_cbuf[k+3]){r+=_cbuf[k];gg+=_cbuf[k+1];b+=_cbuf[k+2];a++}}
    const o=(y*SW+x)*4;if(a){d[o]=r/a;d[o+1]=gg/a;d[o+2]=b/a;d[o+3]=255*a/(SS*SS)}alpha[y*SW+x]=a}
  for(let y=1;y<SH-1;y++)for(let x=1;x<SW-1;x++){const i=y*SW+x;if(alpha[i]===SS*SS)continue;
    const nb=Math.max(alpha[i-1],alpha[i+1],alpha[i-SW],alpha[i+SW]);if(nb>0&&alpha[i]<SS*SS){const o=i*4,ea=d[o+3]/255;
      d[o]=d[o]*ea+18*(1-ea);d[o+1]=d[o+1]*ea+10*(1-ea);d[o+2]=d[o+2]*ea+6*(1-ea);d[o+3]=Math.max(d[o+3],225)}}
  g.putImageData(img,0,0);
}
/* Sprite sheets are built lazily for each (champion, team colour) that appears. */
/* Sprite frames are rendered a few at a time in the background (about 10 ms each), so the
   game never freezes. Until a frame is ready the champion is drawn in the 2D style. */
const _sheets=new Map(),_queue=[];
const POSES=[{},{walk:1,bob:1,sway:1},{walk:0,bob:0,sway:0},{walk:-1,bob:1,sway:-1},{walk:0,bob:0,sway:0},{cast:.5},{cast:1}];
function spriteSheet(ch,col){
  const key=ch+col;let sh=_sheets.get(key);if(sh)return sh;
  sh={ch,col,parts:MODELS[ch](),frames:Array.from({length:8},()=>new Array(POSES.length).fill(null))};_sheets.set(key,sh);
  for(const fi of[0,1,2,3,4,5,6])for(let d=0;d<8;d++)_queue.push([sh,d,fi]);  // idle frames first
  return sh;
}
function buildFrame(sh,d,fi){if(sh.frames[d][fi])return;const c=document.createElement('canvas');c.width=SW;c.height=SH;
  renderModel(sh.parts,sh.col,d*Math.PI/4,Object.assign({walk:0,bob:0,sway:0,cast:0,swing:0},POSES[fi]),c.getContext('2d'));sh.frames[d][fi]=c}
function pump3D(budgetMs=7){const t0=performance.now();while(_queue.length&&performance.now()-t0<budgetMs){const[sh,d,fi]=_queue.shift();buildFrame(sh,d,fi)}}
const has3D=ch=>!!MODELS[ch]&&G.use3d;
function drawChar3D(c,sx,sy,k,col,o){
  const sh=spriteSheet(o.char,col);let a=o.ang==null?(o.face<0?Math.PI:0):o.ang;a=((a%TAU)+TAU)%TAU;const d=Math.round(a/(Math.PI/4))%8;
  let fi=0;if(o.cast>0)fi=o.cast>.14?5:6;else if(o.moving)fi=1+(Math.floor(o.t*7)%4);
  let img=sh.frames[d][fi];if(!img&&fi)img=sh.frames[d][0];if(!img)return false;const sc=k/SPR;
  if(!o.noShadow){c.fillStyle='rgba(0,0,0,.42)';c.beginPath();c.ellipse(sx,sy,17*k*CHARS[o.char].size,17*k*CHARS[o.char].size*P*.7,0,0,TAU);c.fill()}
  c.drawImage(img,sx-SAX*sc,sy-SAY*sc,SW*sc,SH*sc);
  if(o.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,o.flash*5)*.5;c.drawImage(img,sx-SAX*sc,sy-SAY*sc,SW*sc,SH*sc);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  return true;
}
G.use3d=/[?&]3d\b/.test(location.search)||(()=>{try{return localStorage.getItem('nuff_3d')==='1'}catch(e){return false}})();
