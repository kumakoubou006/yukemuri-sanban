/* 音はすべて Web Audio で合成する */
const Snd=(()=>{
let ac=null,mg,sg,want=null,playing=null,timer=0,step=0,next=0,noise=null,verb=null;const vol={bgm:.6,se:.8,mute:false};
const M=n=>440*Math.pow(2,(n-69)/12);
function init(){if(ac)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const c=ac.createDynamicsCompressor();c.connect(ac.destination);mg=ac.createGain();sg=ac.createGain();mg.connect(c);sg.connect(c);
  const n=ac.sampleRate;noise=ac.createBuffer(1,n,n);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const ir=ac.createBuffer(2,n*1.6,n);for(let k=0;k<2;k++){const q=ir.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2);}verb=ac.createConvolver();verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.3;verb.connect(vg);vg.connect(mg);apply();}
function apply(){if(!ac)return;mg.gain.value=vol.mute?0:vol.bgm*.55;sg.gain.value=vol.mute?0:vol.se*.75;}
function unlock(){init();if(ac&&ac.state!=='running')ac.resume().catch(()=>{});if(want&&playing!==want)start(want);}
/* 琴のような音 */
function pluck(f,t,v,d,o){const a=ac.createOscillator(),b=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();a.type='triangle';b.type='sawtooth';a.frequency.setValueAtTime(f*1.012,t);a.frequency.exponentialRampToValueAtTime(f,t+.05);b.frequency.value=f*2.001;const bg=ac.createGain();bg.gain.value=.16;l.type='lowpass';l.frequency.setValueAtTime(f*9,t);l.frequency.exponentialRampToValueAtTime(f*2,t+d*.6);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);a.connect(l);b.connect(bg);bg.connect(l);l.connect(g);g.connect(o||mg);if(!o)g.connect(verb);a.start(t);b.start(t);a.stop(t+d);b.stop(t+d);}
/* 笛のような音 */
function flute(f,t,d,v,o){const a=ac.createOscillator(),g=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();a.type='sine';a.frequency.setValueAtTime(f*.97,t);a.frequency.linearRampToValueAtTime(f,t+.09);lf.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.008,t+d*.6);lf.connect(lg);lg.connect(a.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.setValueAtTime(v*.85,t+d*.75);g.gain.linearRampToValueAtTime(0,t+d);
  const n=ac.createBufferSource(),nf=ac.createBiquadFilter(),ng=ac.createGain();n.buffer=noise;n.loop=true;nf.type='bandpass';nf.frequency.value=f*2;nf.Q.value=3;ng.gain.value=v*.12;n.connect(nf);nf.connect(ng);ng.connect(g);a.connect(g);g.connect(o||mg);if(!o)g.connect(verb);for(const x of[a,lf,n]){x.start(t);x.stop(t+d+.05);}}
function drum(t,f,v,o){const a=ac.createOscillator(),g=ac.createGain();a.frequency.setValueAtTime(f*2,t);a.frequency.exponentialRampToValueAtTime(f,t+.07);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.32);a.connect(g);g.connect(o||mg);a.start(t);a.stop(t+.35);}
function hiss(t,d,v,f0,f1,q,o){const n=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();n.buffer=noise;n.loop=true;l.type='bandpass';l.Q.value=q||1;l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.12);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(l);l.connect(g);g.connect(o||sg);n.start(t,Math.random()*.5);n.stop(t+d+.02);}
const clack=(t,v)=>{hiss(t,.05,v,2400,1500,6);pluck(1150,t,v*.35,.09,sg);};
/* 曲。1拍=4つ。数字は音の高さ、0は休み */
const S1=[69,0,72,0,76,0,74,72,69,0,0,67,69,0,0,0,64,0,67,0,69,0,72,0,74,0,72,69,67,0,0,0,69,0,72,0,76,0,79,76,81,0,0,79,76,0,0,0,74,0,76,74,72,0,69,0,67,0,69,0,69,0,0,0],
 S2=[76,0,0,74,72,0,69,0,72,0,74,0,76,0,0,0,79,0,0,76,74,0,72,0,69,0,72,0,74,0,0,0,76,0,79,0,81,0,79,76,74,0,0,72,69,0,0,0,67,0,69,0,72,0,74,0,72,69,67,0,69,0,0,0],
 G1=[62,0,63,0,67,0,69,0,70,0,69,67,63,0,62,0,57,0,58,0,62,0,63,0,62,0,0,0,0,0,0,0,69,0,70,0,74,0,70,69,67,0,63,0,62,0,0,0,63,0,67,0,69,67,63,0,62,0,0,0,57,0,0,0],
 G2=[74,0,0,0,70,0,69,0,67,0,0,69,70,0,0,0,69,0,67,0,63,0,62,0,63,0,0,0,67,0,0,0,74,0,75,74,70,0,69,0,70,0,69,67,63,0,0,0,62,0,63,0,67,0,63,0,62,0,0,0,0,0,0,0];
const SONG={title:{bpm:96,parts:[S1,S2,S1,S2],bass:[45,45,40,43,45,41,43,45],fl:[1,3],dr:1},
 game:{bpm:84,parts:[G1,G1,G2,G1,G2],bass:[38,38,43,38,38,43,39,38],fl:[2,4],dr:0},
 last:{bpm:116,parts:[G1,G2],bass:[38,38,39,38,43,43,39,38],fl:[1],dr:2}};
function sched(){if(!ac||!playing)return;const G=SONG[playing],sp=60/G.bpm/4;if(next<ac.currentTime-.5)next=ac.currentTime+.05;while(next<ac.currentTime+.6){const len=64,p=Math.floor(step/len)%G.parts.length,i=step%len,n=G.parts[p][i],fl=G.fl.includes(p);
  if(n){if(fl){let d=1;while(i+d<len&&!G.parts[p][i+d]&&d<8)d++;flute(M(n),next,sp*d*.98,.13);if(i%4===0)pluck(M(n-12),next,.07,.9);}else{pluck(M(n),next,.2,1.3);if(i%8===0)pluck(M(n-12),next+.012,.09,1.3);}}
  const b=G.bass[Math.floor(i/8)];if(i%8===0)pluck(M(b),next,.24,1.7);if(i%8===4||i%8===6)pluck(M(b+12+(i%8===6?7:0)),next,.07,.7);
  if(G.dr&&i%16===0)drum(next,62,.36);if(G.dr&&(i%16===10||(G.dr>1&&i%8===6)))drum(next,86,.2);if(G.dr>1&&i%4===2)hiss(next,.05,.05,5000,4200,1,mg);if(i===0&&!G.dr)drum(next,55,.22);
  step++;next+=sp;}}
function start(k){want=k;if(!ac||ac.state!=='running'&&ac.state!=='suspended')return;playing=k;step=0;next=ac.currentTime+.08;clearInterval(timer);timer=setInterval(sched,150);sched();}
const bgm=k=>{if(want===k&&playing===k)return;want=k;if(ac)start(k);};
const se={tap:t=>clack(t,.22),pick:t=>pluck(880,t,.14,.18,sg),ng:t=>{pluck(196,t,.2,.2,sg);pluck(185,t+.09,.2,.26,sg);},
 scoop:t=>{hiss(t,.28,.5,700,2100,1.6);pluck(520,t+.05,.16,.12,sg);pluck(780,t+.13,.14,.16,sg);},pour:t=>{hiss(t,.7,.42,1600,500,1.1);},coin:t=>{pluck(1568,t,.17,.35,sg);pluck(2093,t+.07,.17,.5,sg);},
 rep:t=>{[880,1109,1319].forEach((f,i)=>pluck(f,t+i*.07,.16,.5,sg));},build:t=>{for(let i=0;i<3;i++){clack(t+i*.15,.5);drum(t+i*.15,110,.3,sg);}hiss(t+.45,.9,.35,500,1800,1);},hire:t=>{drum(t,95,.4,sg);[587,784,880].forEach((f,i)=>pluck(f,t+.08+i*.08,.18,.5,sg));},
 card:t=>{hiss(t,.16,.3,3200,1300,1);pluck(740,t+.08,.18,.5,sg);pluck(988,t+.16,.16,.6,sg);},hit:t=>{drum(t,70,.6,sg);hiss(t,.2,.4,900,300,1);},bell:t=>{[2349,3136,3951].forEach((f,i)=>pluck(f,t+i*.03,.13,1.1,sg));pluck(2349,t+.24,.12,1.2,sg);},
 turn:t=>{clack(t,.6);clack(t+.17,.7);},flow:t=>{hiss(t,.8,.34,2200,600,.9);},round:t=>{drum(t,70,.6,sg);drum(t+.22,70,.5,sg);drum(t+.4,92,.6,sg);flute(M(81),t+.3,.8,.12,sg);},
 geyser:t=>{for(let i=0;i<8;i++)drum(t+i*.09,48+i*3,.3+i*.04,sg);hiss(t+.55,2,.9,300,3600,.6);hiss(t+.7,1.8,.5,2600,800,.7);},cool:t=>{flute(M(74),t,.5,.08,sg);flute(M(69),t+.4,.7,.07,sg);},
 win:t=>{[62,67,69,74,76,79,81,86].forEach((n,i)=>pluck(M(n),t+i*.11,.26,1.4,sg));for(let i=0;i<5;i++)drum(t+i*.22,66,.5,sg);flute(M(86),t+.95,1.6,.17,sg);},lose:t=>{[74,70,67,62].forEach((n,i)=>pluck(M(n),t+i*.22,.22,1.3,sg));},chat:t=>{pluck(1319,t,.14,.2,sg);pluck(1760,t+.09,.12,.3,sg);}};
const play=k=>{if(ac&&ac.state==='running'&&!vol.mute&&se[k])try{se[k](ac.currentTime+.005);}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();});
return{unlock,bgm,play,vol,apply,get on(){return!!ac&&ac.state==='running';}};
})();
