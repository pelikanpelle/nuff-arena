'use strict';
/* Nuff Arena – Ljud (syntetiseras i webbläsaren, inga ljudfiler) */

/* ---------------- Ljud (syntetiserat, inga filer) ---------------- */
let AC=null,master=null,noiseBuf=null,muted=false;const lastS={};
let out=null,ambGain=null;
function audio(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();
    // master -> compressor -> speakers, plus a send into a cave-like reverb for a big-arena sound
    out=AC.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;out.connect(AC.destination);
    master=AC.createGain();master.gain.value=.5;master.connect(out);
    const rev=AC.createConvolver(),rl=AC.sampleRate*2.4,ir=AC.createBuffer(2,rl,AC.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<rl;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/rl,3.2)}
    rev.buffer=ir;const wet=AC.createGain();wet.gain.value=.22;master.connect(rev);rev.connect(wet);wet.connect(out);
    const len=AC.sampleRate*2;noiseBuf=AC.createBuffer(1,len,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    startAmbience();
  }catch(e){AC=null}}
  if(AC&&AC.state==='suspended')AC.resume();
}
/* A low, rolling lava rumble that plays under everything (quiet, follows the mute button). */
function startAmbience(){
  const src=AC.createBufferSource();src.buffer=noiseBuf;src.loop=true;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=140;lp.Q.value=.7;
  ambGain=AC.createGain();ambGain.gain.value=muted?0:.16;
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.13;lg.gain.value=.06;lfo.connect(lg);lg.connect(ambGain.gain);
  src.connect(lp).connect(ambGain).connect(out);src.start();lfo.start();
  // now and then a lava bubble goes "blub"
  setInterval(()=>{if(!AC||muted||document.hidden||Math.random()<.45)return;const f=rand(70,140);try{tn(.22,f,f*.55,'sine',.07);nz(.18,500,120,'lowpass',2,.04)}catch(e){}},900);
}
function setMuted(m){muted=m;if(ambGain&&AC)ambGain.gain.setTargetAtTime(m?0:.16,AC.currentTime,.2)}
function nz(dur,f0,f1,type,q,vol,delay=0){const t=AC.currentTime+delay,s=AC.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;
  f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+dur+.05)}
function tn(dur,f0,f1,type,vol,delay=0){const t=AC.currentTime+delay,o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.05)}
function sfx(n){
  if(muted||!AC||G.demo)return;const now=performance.now();if(lastS[n]&&now-lastS[n]<45)return;lastS[n]=now;
  try{switch(n){
    case'fire':nz(.42,900,260,'bandpass',.9,.45);nz(.12,3000,1200,'highpass',.7,.18);tn(.18,160,70,'sine',.22);break;
    case'hit':nz(.5,1100,90,'lowpass',.8,.7);tn(.38,130,38,'sine',.55);nz(.25,4000,1500,'highpass',.7,.12,.03);break;
    case'boom':tn(.9,70,24,'sine',.7);nz(.9,700,40,'lowpass',.6,.8);tn(.6,90,30,'sine',.6);break;
    case'zap':nz(.25,5000,1500,'highpass',.7,.35);tn(.18,900,120,'square',.08);break;
    case'tele':tn(.3,300,1400,'sine',.2);tn(.3,450,2100,'triangle',.08,.03);break;
    case'shield':tn(.45,600,620,'triangle',.15);tn(.45,900,930,'sine',.1);break;
    case'reflect':tn(.18,1500,700,'square',.1);break;
    case'dash':nz(.3,600,2400,'bandpass',2,.35);break;
    case'grav':tn(.8,160,60,'sawtooth',.12);nz(.8,300,120,'bandpass',3,.2);break;
    case'meteor':nz(1.0,300,1800,'bandpass',2,.2);break;
    case'death':tn(.7,300,60,'sawtooth',.18);nz(.6,500,80,'lowpass',.7,.4);break;
    case'coin':tn(.08,1300,1300,'square',.08);tn(.25,1950,1950,'square',.08,.07);break;
    case'err':tn(.15,180,160,'square',.1);break;
    case'tick':tn(.1,880,880,'square',.08);break;
    case'go':tn(.5,440,880,'sawtooth',.12);tn(.5,660,1320,'square',.06);break;
    case'win':[523,659,784,1046].forEach((f,i)=>tn(.35,f,f,'triangle',.15,i*.12));break;
    case'baa':[0,.06,.12].forEach(d=>tn(.09,420,380,'sawtooth',.08,d));tn(.32,400,330,'sawtooth',.06,.18);break;
    case'bell':[220,550,858,1180].forEach((f,i)=>tn(2.2-i*.4,f,f*.995,'sine',.16/(i+1)));tn(.12,110,60,'square',.12);break;
    case'cackle':[0,.1,.2,.3].forEach((d,i)=>tn(.08,1300-i*90,900-i*60,'sawtooth',.05,d));break;
    case'cluck':tn(.07,900,600,'square',.07);tn(.09,1100,700,'square',.06,.09);break;
    case'fart':tn(.55,95,55,'sawtooth',.22);nz(.5,300,80,'lowpass',.8,.35);break;
    case'whoosh':nz(.5,300,2400,'bandpass',1.5,.45);break;
    case'swish':nz(.3,1500,5000,'highpass',.7,.35);tn(.25,500,1200,'triangle',.06);break;
    case'thud':tn(.3,140,50,'sine',.4);nz(.2,400,100,'lowpass',.7,.3);break;
    case'squeak':tn(.18,1100,1900,'sine',.12);break;
    case'jump':tn(.35,180,520,'triangle',.18);break;
    case'smack':nz(.16,2200,600,'bandpass',1.4,.45);tn(.14,220,90,'square',.12);break;
    case'lava':nz(.25,400,200,'lowpass',.5,.15);break;
  }}catch(e){}
}
