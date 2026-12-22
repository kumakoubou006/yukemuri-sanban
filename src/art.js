/* 絵はすべて canvas で描く */
const Art=(()=>{
const INK='#231d26',PAPER='#f4e9d2',RED='#c4452d',GOLD='#eeb045',WOOD='#a9713f',WOODD='#6d4424',HEAT={3:'#cf3f27',2:'#d98a1f',1:'#3d7f8f',0:'#6b6470'};
const F1='"YDisp",serif',F2='"YBody",sans-serif';
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const cache={};
/* 100×100 の座標で描いて、画像にして使い回す */
function icon(key,draw,px=176){if(cache[key])return cache[key];const c=cv(px,px),x=c.getContext('2d');x.scale(px/100,px/100);x.lineJoin='round';x.lineCap='round';draw(x);return cache[key]=c.toDataURL('image/png');}
const P=(x,d,f,s,w)=>{const p=new Path2D(d);if(f){x.fillStyle=f;x.fill(p);}if(s!==null){x.strokeStyle=s||INK;x.lineWidth=w||3;x.stroke(p);}};
const O=(x,cx,cy,rx,ry,f,s,w,r)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,r||0,0,7);if(f){x.fillStyle=f;x.fill();}if(s!==null){x.strokeStyle=s||INK;x.lineWidth=w||3;x.stroke();}};
const T=(x,t,cx,cy,sz,f,font,sw,sc)=>{x.font=`700 ${sz}px ${font||F1}`;x.textAlign='center';x.textBaseline='middle';if(sw){x.strokeStyle=sc||INK;x.lineWidth=sw;x.lineJoin='round';x.strokeText(t,cx,cy);}x.fillStyle=f;x.fillText(t,cx,cy);};
const RR=(x,a,b,w,h,r,f,s,lw)=>{x.beginPath();x.roundRect(a,b,w,h,r);if(f){x.fillStyle=f;x.fill();}if(s!==null){x.strokeStyle=s||INK;x.lineWidth=lw||3;x.stroke();}};
function steam(x,cx,cy,n,h,col){x.strokeStyle=col||'rgba(255,255,255,.92)';x.lineWidth=3.6;for(let i=0;i<n;i++){const a=cx+(i-(n-1)/2)*13;x.beginPath();x.moveTo(a,cy);x.bezierCurveTo(a-7,cy-h*.35,a+7,cy-h*.6,a,cy-h);x.stroke();}}
/* 桶: 泉質は色と漢字、湯加減は湯気の本数と札 */
function tub(t,w){return icon('tub'+t+w,x=>{const c=E.TYPES[t];if(w)steam(x,50,31,w,23);
  P(x,'M14 44 L22 88 Q50 97 78 88 L86 44 Z','#c08a55');x.save();x.clip(new Path2D('M14 44 L22 88 Q50 97 78 88 L86 44 Z'));x.strokeStyle='rgba(80,45,20,.45)';x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(23+i*11,46);x.lineTo(28+i*9,96);x.stroke();}x.fillStyle=GOLD;x.fillRect(0,77,100,5);x.restore();P(x,'M14 44 L22 88 Q50 97 78 88 L86 44 Z',null);
  O(x,50,44,36,12,WOODD);O(x,50,45,31,9,c.c,null);x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(41,42,12,2.6,-.1,0,7);x.fill();
  O(x,46,68,15.5,15.5,c.c,INK,2.6);T(x,c.m,46,69,22,t==='n'||t==='k'?INK:'#fff');
  if(w){RR(x,66,60,30,30,7,HEAT[w],'#fff',2.6);T(x,E.TEMP[w].s,81,76,21,'#fff',F2);}});}
/* 客の注文: 泉質と湯加減 */
function want(t,w){return icon('want'+t+w,x=>{const c=E.TYPES[t];O(x,50,34,31,31,c.c,INK,4);T(x,c.m,50,36,38,t==='n'||t==='k'?INK:'#fff');RR(x,21,62,58,34,8,w?HEAT[w]:'#f8f2e2',INK,3.4);T(x,w?E.TEMP[w].s:'任意',50,80,w?28:24,w?'#fff':INK,F2);});}
function bath(t,on){return icon('bath'+t+on,x=>{const c=E.TYPES[t];if(!on)x.globalAlpha=.5;if(on)steam(x,50,34,3,24);
  const st=[[14,62,11,9],[22,46,11,8],[38,38,11,7],[57,37,11,7],[75,43,11,8],[86,58,10,9],[82,76,12,9],[64,86,13,8],[42,88,13,8],[22,80,12,9]];
  O(x,50,62,33,22,on?c.c:'#3a3f4c',null);if(on){x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=2.4;for(const[a,b,r]of[[44,58,11],[58,68,9]]){x.beginPath();x.ellipse(a,b,r,r*.34,0,0,7);x.stroke();}}
  for(const[a,b,r,q]of st)O(x,a,b,r,q,on?'#8b8791':'#5a5a64',INK,2.6);x.globalAlpha=1;T(x,c.m,50,64,25,on&&(t==='n'||t==='k')?INK:'#fff',F1,on&&(t==='n'||t==='k')?0:5);});}
const coin=()=>icon('coin',x=>{O(x,50,50,42,42,'#e9ab3c',INK,5);O(x,50,50,33,33,null,'#a36d16',4);RR(x,38,38,24,24,3,'#5a3a10',INK,4);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=5;x.beginPath();x.arc(50,50,37.5,3.5,4.6);x.stroke();});
/* 評判は花丸 */
const rep=()=>icon('rep',x=>{x.fillStyle=RED;x.strokeStyle=INK;x.lineWidth=5;x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4;x.moveTo(50+27*Math.cos(a)+16,50+27*Math.sin(a));x.arc(50+27*Math.cos(a),50+27*Math.sin(a),16,0,7);}x.stroke();x.fill();O(x,50,50,28,28,RED,null);x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();for(let a=0;a<14;a+=.2){const r=3+a*1.75;x.lineTo(50+r*Math.cos(a),50+r*Math.sin(a));}x.stroke();});
const hand=()=>icon('ap',x=>{P(x,'M22 26 L50 14 L78 26 L90 52 L74 60 L70 50 L70 88 L30 88 L30 50 L26 60 L10 52 Z','#2f5f8f');P(x,'M43 18 L50 40 L57 18 M50 40 L50 88',null,'#fff',5);O(x,50,64,0,0,null,null);});

/* 動物の客。頭に手ぬぐいをのせている */
const AN={
 くま:{f:'#7a5236',m:'#c79a6e',ear:'round'},さる:{f:'#a56f47',m:'#f0b896',ear:'side',face:1},たぬき:{f:'#9a7a56',m:'#e8d3ae',ear:'round',mask:'#43352c'},いのしし:{f:'#7b5b47',m:'#c99580',ear:'tri',tusk:1},
 きつね:{f:'#d9813a',m:'#fbeede',ear:'tri',slim:1},かわうそ:{f:'#80624f',m:'#e4cfb7',ear:'small',whisk:1},ねこ:{f:'#efe6d6',m:'#fff',ear:'tri',whisk:1,patch:'#d98945'},うさぎ:{f:'#f3ecec',m:'#fff',ear:'long'},
 かえる:{f:'#7fa650',m:'#c9d99a',ear:'frog'},しか:{f:'#b97f49',m:'#f1ddbd',ear:'deer',spot:1},ふくろう:{f:'#8c6f58',m:'#efdfc4',ear:'owl'},つる:{f:'#fbfaf5',m:'#fff',ear:'crane'}};
function animal(k){return icon('an'+k,x=>{const a=AN[k],ink=INK;O(x,50,52,47,47,'#24405f',null);x.save();x.beginPath();x.arc(50,52,47,0,7);x.clip();
  x.fillStyle='rgba(255,226,160,.16)';x.beginPath();x.arc(76,22,16,0,7);x.fill();
  /* 耳 */
  const both=f=>{f(1);x.save();x.translate(100,0);x.scale(-1,1);f(-1);x.restore();};
  both(()=>{if(a.ear==='round'){O(x,26,32,11,11,a.f);O(x,26,33,5,5,a.m,null);}if(a.ear==='side'){O(x,17,54,10,12,a.m);}if(a.ear==='tri'){P(x,'M20 48 L22 16 L44 32 Z',a.f);P(x,'M26 38 L27 25 L36 32 Z',a.m,null);}if(a.ear==='small')O(x,25,40,7,7,a.f);
    if(a.ear==='long'){O(x,35,20,8,23,a.f,INK,3,-.12);O(x,35,21,3.5,16,'#e9aeb0',null,0,-.12);}if(a.ear==='deer'){P(x,'M36 30 L30 8 M32 16 L22 10',null,'#5d3c22',5);P(x,'M30 38 L10 32 L24 48 Z',a.f);}if(a.ear==='owl')P(x,'M22 46 L20 20 L42 32 Z',a.f);if(a.ear==='frog')O(x,31,32,12,12,a.f);});
  if(a.ear==='crane'){x.save();x.translate(50,64);x.scale(1.5,1.32);x.translate(-50,-60);P(x,'M40 100 Q36 62 38 46 Q50 26 62 46 Q64 62 60 100 Z','#fff');P(x,'M38 44 Q50 22 62 44 Q50 36 38 44 Z',RED);P(x,'M44 60 L50 86 L56 60 Q50 55 44 60 Z','#d9a441');O(x,42,52,3,3.6,ink,null);O(x,58,52,3,3.6,ink,null);P(x,'M39 100 Q38 84 40 74 L60 74 Q62 84 61 100 Z','#2b2b35',null);x.restore();}
  else{O(x,50,58,a.slim?29:32,a.slim?28:29,a.f);
    if(a.face)P(x,'M27 54 Q28 40 42 44 Q50 48 58 44 Q72 40 73 54 Q74 80 50 82 Q26 80 27 54 Z',a.m);
    if(a.mask){P(x,'M22 60 Q26 46 42 52 Q46 60 38 66 Q28 70 22 60 Z',a.mask,null);P(x,'M78 60 Q74 46 58 52 Q54 60 62 66 Q72 70 78 60 Z',a.mask,null);}
    if(a.patch)P(x,'M55 32 Q78 32 80 54 Q66 56 58 46 Z',a.patch,null);
    if(a.ear==='owl'){O(x,38,55,13,13,a.m,INK,2.6);O(x,62,55,13,13,a.m,INK,2.6);O(x,39,56,6,7,ink,null);O(x,61,56,6,7,ink,null);O(x,41,53,2,2,'#fff',null);O(x,63,53,2,2,'#fff',null);P(x,'M45 64 L50 75 L55 64 Z',GOLD);}
    else if(a.ear==='frog'){O(x,31,32,6,7,'#fff',INK,2);O(x,69,32,6,7,'#fff',INK,2);O(x,32,33,3,4,ink,null);O(x,68,33,3,4,ink,null);P(x,'M28 62 Q50 80 72 62',null,INK,3.4);O(x,26,66,5,3.6,'#e8a08c',null);O(x,74,66,5,3.6,'#e8a08c',null);}
    else{if(!a.face)O(x,50,69,a.slim?14:16,a.slim?13:12,a.m,null);if(a.slim)both(()=>P(x,'M22 62 Q30 60 42 72 Q36 86 28 78 Z',a.m,null));
      const ec=a.mask?'#fff':ink;if(a.mask){O(x,35,58,4.4,4.8,'#fff',null);O(x,65,58,4.4,4.8,'#fff',null);O(x,35.5,58.5,2.6,3.2,ink,null);O(x,64.5,58.5,2.6,3.2,ink,null);}else{/* ほっこりした目 */x.strokeStyle=ink;x.lineWidth=3.6;for(const e of[36,64]){x.beginPath();x.arc(e,60,5.4,3.5,5.95);x.stroke();}}
      if(a.tusk){O(x,50,70,12,9,a.m);O(x,45.5,70,2,3,ink,null);O(x,54.5,70,2,3,ink,null);both(()=>P(x,'M36 76 L32 66 L40 72 Z','#fff',INK,2));}else{O(x,50,65,a.ear==='long'?3.2:5,a.ear==='long'?2.6:3.6,a.ear==='long'?'#d98488':ink,null);P(x,'M42 72 Q46 77 50 72 Q54 77 58 72',null,INK,2.6);}
      O(x,27,69,5,3.4,'rgba(226,110,90,.55)',null);O(x,73,69,5,3.4,'rgba(226,110,90,.55)',null);if(a.whisk)both(()=>P(x,'M30 70 L15 67 M30 74 L16 77',null,INK,1.8));}
    if(a.spot)for(const[p,q]of[[42,42],[50,38],[58,42]])O(x,p,q,2,2,'#fff',null);}
  /* 手ぬぐいと湯 */
  if(k!=='つる')P(x,k==='うさぎ'||k==='しか'||k==='かえる'?'M36 34 L64 34 L66 43 L34 43 Z':'M33 28 L67 28 L70 39 L30 39 Z','#fdfaf2',INK,2.6),P(x,k==='うさぎ'||k==='しか'||k==='かえる'?'M43 34 L43 43 M57 34 L57 43':'M41 28 L40 39 M59 28 L60 39',null,RED,3);
  P(x,'M0 88 Q12 82 25 88 T50 88 T75 88 T100 88 L100 104 L0 104 Z','#9fd0d2','#fff',2.6);x.restore();O(x,50,52,47,47,null,INK,4);});}

/* 知恵札・奉公人の絵 */
const IC={
 yumomi:x=>{x.save();x.translate(50,50);x.rotate(.6);RR(x,-13,-46,26,64,4,'#d8a669');RR(x,-4,16,8,32,3,WOOD);x.fillStyle=RED;x.fillRect(-11,-34,22,6);x.restore();P(x,'M6 82 Q20 72 34 82 T62 82 T94 82',null,'#3f8fb5',5);},
 hana:x=>{for(let i=0;i<5;i++){const a=i*1.2566-1.57;O(x,50+20*Math.cos(a),50+20*Math.sin(a),17,17,['#e9e2d0','#e3a52c','#c8452f','#3f8fb5','#8d8a9c'][i]);}O(x,50,50,11,11,PAPER);},
 suke:x=>{P(x,'M22 26 L50 14 L78 26 L92 54 L75 62 L71 52 L71 88 L29 88 L29 52 L25 62 L8 54 Z','#2f5f8f');P(x,'M42 18 L50 42 L58 18 M50 42 L50 88',null,PAPER,5);O(x,50,66,11,11,RED,PAPER,3);T(x,'助',50,67,14,'#fff');},
 heso:x=>{P(x,'M30 36 Q10 56 18 78 Q24 92 50 92 Q76 92 82 78 Q90 56 70 36 Z','#7b4f8f');P(x,'M28 36 Q50 46 72 36 L78 18 Q64 26 50 18 Q36 26 22 18 Z','#a678b8');P(x,'M27 37 Q50 47 73 37',null,GOLD,6);O(x,50,68,13,13,'#e9ab3c');RR(x,46,64,8,8,1,INK,null);},
 kuchi:x=>{P(x,'M10 20 Q10 10 22 10 L78 10 Q90 10 90 20 L90 56 Q90 66 78 66 L48 66 L28 88 L30 66 L22 66 Q10 66 10 56 Z','#fff');x.strokeStyle=RED;x.lineWidth=5;x.beginPath();for(let a=0;a<12.6;a+=.2){const r=2+a*1.45;x.lineTo(50+r*Math.cos(a),38+r*Math.sin(a));}x.stroke();},
 seki:x=>{x.fillStyle='#3f8fb5';x.fillRect(6,52,88,36);RR(x,10,18,12,74,2,WOOD);RR(x,78,18,12,74,2,WOOD);RR(x,20,34,60,46,2,'#c99258');for(const y of[46,57,68])P(x,`M21 ${y} L79 ${y}`,null,WOODD,2.6);RR(x,6,12,88,12,3,WOODD);P(x,'M50 24 L50 34',null,INK,6);},
 haya:x=>{for(const[y,c]of[[26,'#3f8fb5'],[50,'#5aa9c4'],[74,'#8accd6']]){P(x,`M8 ${y} Q24 ${y-16} 40 ${y} T72 ${y} L70 ${y-9} L92 ${y+3} L70 ${y+13} L71 ${y+7} Q56 ${y+18} 40 ${y+9} T8 ${y+9} Z`,c);}},
 yobi:x=>{RR(x,6,12,88,9,4,WOODD);for(let i=0;i<3;i++)P(x,`M${12+i*26} 21 L${36+i*26} 21 L${35+i*26} 74 Q${24+i*26} 80 ${13+i*26} 74 Z`,'#24507a');T(x,'ゆ',50,48,38,PAPER);},
 oke:x=>{P(x,'M26 46 L32 84 Q50 91 68 84 L74 46 Z','#c08a55');O(x,50,46,24,8,'#3f8fb5');P(x,'M10 34 Q22 12 50 12 Q78 12 90 34 L86 60 Q74 40 50 40 Q26 40 14 60 Z','#3c6e54');for(const[a,b]of[[26,30],[44,22],[62,24],[76,34]])P(x,`M${a-5} ${b} q5 -6 10 0 q-5 6 -10 0`,null,PAPER,2.4);},
 kage:x=>{O(x,34,56,22,24,'#3a3550');P(x,'M52 50 L62 54 L52 60 Z','#3a3550');O(x,40,50,3,4,'#fff',null);for(const[a,b,r]of[[66,38,7],[80,26,10]])O(x,a,b,r,r,'#8a83a8');P(x,'M60 66 Q74 70 84 64 M60 76 Q72 82 80 78',null,'#8a83a8',4);},
 ogori:x=>{P(x,'M40 10 L56 10 L55 34 Q72 42 70 62 L68 88 L28 88 L26 62 Q24 42 41 34 Z','#f7f3ea');P(x,'M27 58 L69 58 L69 76 L28 76 Z','#2f5f8f',null);T(x,'酒',48,68,17,'#fff');P(x,'M72 66 L94 66 Q92 84 83 84 Q74 84 72 66 Z','#f7f3ea');O(x,83,66,11,3.4,'#e8c46a');},
 suzu:x=>{P(x,'M50 6 Q30 14 44 24 M50 6 Q70 14 56 24',null,RED,7);O(x,50,58,33,33,'#e9ab3c');P(x,'M18 60 Q50 70 82 60',null,'#8c5b14',4);O(x,50,72,6,6,INK,null);P(x,'M50 74 L50 91',null,INK,5);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=5;x.beginPath();x.arc(50,58,24,3.5,4.5);x.stroke();}};
const IS={
 yumomi:IC.yumomi,
 nakai:x=>{O(x,50,64,42,12,'#7d2114');P(x,'M8 64 L14 76 Q50 90 86 76 L92 64',WOODD);O(x,50,62,42,12,RED);O(x,32,56,13,9,'#fff');O(x,32,54,9,5,'#8d5a33',null);O(x,66,56,15,8,'#f7f3ea');P(x,'M55 54 Q66 44 77 54 Q66 58 55 54 Z','#e08a5a');steam(x,32,44,2,22,'#fff');},
 kojo:x=>{P(x,'M50 86 L8 40 Q50 0 92 40 Z',PAPER);x.save();x.clip(new Path2D('M50 86 L8 40 Q50 0 92 40 Z'));O(x,50,34,15,15,RED,null);x.restore();for(const a of[8,24,40,60,76,92])P(x,`M50 86 L${a} ${a===8||a===92?40:a===24||a===76?27:21}`,null,INK,2);P(x,'M50 86 L8 40 Q50 0 92 40 Z',null);O(x,50,84,5,5,GOLD);},
 daiku:x=>{x.save();x.translate(50,54);x.rotate(-.6);RR(x,-5,-20,10,62,4,'#c99258');RR(x,-28,-38,56,22,4,'#6f7684');x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-24,-35,48,5);x.restore();},
 kura:x=>{RR(x,20,40,60,48,2,'#f7f3ea');P(x,'M8 42 L50 12 L92 42 L84 48 L50 26 L16 48 Z','#3a4252');RR(x,20,68,60,20,1,'#3a4252');x.strokeStyle='#fff';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(22+i*12,87);x.lineTo(34+i*12,69);x.stroke();}RR(x,40,48,20,28,2,WOODD);},
 kama:x=>{P(x,'M50 6 Q56 24 72 38 Q86 56 74 76 Q64 92 50 92 Q36 92 26 76 Q14 54 34 38 Q36 50 42 50 Q36 26 50 6 Z',RED);P(x,'M50 46 Q66 60 62 76 Q58 88 50 88 Q42 88 38 76 Q36 62 50 46 Z',GOLD,null);},
 yomi:x=>{RR(x,22,20,56,60,2,PAPER);for(let i=0;i<4;i++)P(x,`M${66-i*11} 30 L${66-i*11} ${70-i%2*12}`,null,INK,3);RR(x,14,12,72,12,6,'#24507a');RR(x,14,76,72,12,6,'#24507a');},
 waka:x=>{RR(x,6,24,88,54,5,WOODD);RR(x,13,31,74,40,2,PAPER);P(x,'M13 44 L87 44',null,INK,3);for(let i=0;i<5;i++){const a=22+i*14;P(x,`M${a} 31 L${a} 71`,null,'#8a6a44',2);for(const b of[37,[53,60,66][i%3],[60,53,53][i%3]])O(x,a,b,5.6,3.6,RED,INK,1.8);}}};
const card=k=>icon('ic'+k,IC[k]),staff=k=>icon('is'+k,IS[k]);
const seed=n=>{let s=n;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};

/* 背景: 夜の温泉街。版画のようなぼかしの重ね */
const PAL=[{sky:['#0f1a33','#27406a','#8a6f86','#e0a27c'],hill:['#3d5478','#2b3d5c','#1a2740'],gr:['#dfe6ee','#9fb2c8'],moon:'#fbf0cf'},
 {sky:['#1d1026','#54223c','#b04a37','#f0a052'],hill:['#6b2f38','#43202f','#251624'],gr:['#4a2e33','#2b1b26'],moon:'#ffd9a0'},
 {sky:['#07172b','#113a57','#2f7484','#a9cbb8'],hill:['#1f5266','#143c50','#0b2536'],gr:['#d6cda9','#7f9a94'],moon:'#fdf6d8'}];
function scene(c,w,h,map,o={}){const x=c.getContext('2d'),p=PAL[map],r=seed(77+map*13),hz=h*(o.hz||.62);let g=x.createLinearGradient(0,0,0,hz);p.sky.forEach((k,i)=>g.addColorStop([0,.42,.8,1][i],k));x.fillStyle=g;x.fillRect(0,0,w,h);
  const u=Math.min(w,h*.75)/100;for(let i=0;i<70;i++){x.fillStyle=`rgba(255,255,255,${.15+r()*.55})`;const z=(.12+r()*.28)*u;x.fillRect(r()*w,r()*hz*.6,z,z);}
  const mx=w*(o.mx||.78),my=h*(o.my||.15),mr=9*u;g=x.createRadialGradient(mx,my,mr*.8,mx,my,mr*4);g.addColorStop(0,'rgba(255,240,200,.35)');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=p.moon;x.beginPath();x.arc(mx,my,mr,0,7);x.fill();
  /* たなびく雲 */
  for(let i=0;i<5;i++){const y=h*(.1+r()*.32),a=w*r(),l=u*(26+r()*46),t=u*(1.4+r()*1.8);x.fillStyle=`rgba(255,235,220,${.07+r()*.09})`;x.beginPath();x.roundRect(a-l/2,y,l,t,t/2);x.roundRect(a-l/3+u*4,y+t,l*.7,t*.9,t/2);x.fill();}
  /* 山 */
  for(let k=0;k<3;k++){const b=hz-u*(26-k*9),am=u*(20-k*5);x.beginPath();x.moveTo(0,h);let py=b;const st=w/(7+k*2);x.lineTo(0,b);const pts=[];for(let a=0;a<=w+st;a+=st){py=b-am*(r()*(map===1&&k===0?1.1:.9));x.lineTo(a+st*.5,py);pts.push([a+st*.5,py]);x.lineTo(a+st,b+am*.15*r());}x.lineTo(w,h);x.closePath();g=x.createLinearGradient(0,b-am,0,b+u*22);g.addColorStop(0,p.hill[k]);g.addColorStop(1,k===2?p.hill[2]:p.sky[3-(k?0:0)]);x.fillStyle=g;x.fill();
    if(map===0&&k<2){x.fillStyle='rgba(240,245,252,.8)';for(const[a,y]of pts){x.beginPath();x.moveTo(a,y);x.lineTo(a-st*.17,y+am*.24);x.lineTo(a-st*.05,y+am*.18);x.lineTo(a+st*.04,y+am*.28);x.lineTo(a+st*.15,y+am*.2);x.closePath();x.fill();}}}
  if(map===1){const a=w*.24,y=hz-u*24;g=x.createLinearGradient(0,y-u*34,0,y);g.addColorStop(0,'rgba(255,190,120,0)');g.addColorStop(1,'rgba(255,190,120,.75)');x.fillStyle=g;x.beginPath();x.moveTo(a-u*3,y);x.quadraticCurveTo(a-u*12,y-u*20,a-u*4,y-u*34);x.lineTo(a+u*14,y-u*32);x.quadraticCurveTo(a,y-u*16,a+u*3,y);x.fill();}
  /* 地面 */
  g=x.createLinearGradient(0,hz,0,h);g.addColorStop(0,p.gr[0]);g.addColorStop(1,p.gr[1]);x.fillStyle=g;x.beginPath();x.moveTo(0,hz);x.quadraticCurveTo(w*.3,hz-u*4,w*.55,hz);x.quadraticCurveTo(w*.8,hz+u*3,w,hz-u*1);x.lineTo(w,h);x.lineTo(0,h);x.fill();
  if(map===2){g=x.createLinearGradient(0,hz-u*7,0,hz+u*3);g.addColorStop(0,'#1c5a70');g.addColorStop(1,'#8fc6c4');x.fillStyle=g;x.fillRect(0,hz-u*7,w,u*9);x.fillStyle='rgba(253,246,216,.55)';for(let i=0;i<14;i++)x.fillRect(mx-u*(8*r()+1),hz-u*7+i*u*.65,u*(3+r()*12),u*.22);}
  /* 宿 */
  const inn=(a,b,W,fl,near)=>{const fh=W*.3,roof=near?'#1b1d2c':'#26283a',wall=near?'#3b2a2c':'#34303f';for(let f=0;f<fl;f++){const ww=W*(1-f*.17),y=b-fh*(f+1)*1.25;x.fillStyle=wall;x.fillRect(a-ww/2,y,ww,fh*1.3);const n=Math.max(3,Math.round(ww/(W*.17)));for(let i=0;i<n;i++){const wx=a-ww/2+ww*(i+.5)/n,wg=ww/n*.7;const lit=r()>.2;g=x.createLinearGradient(0,y+fh*.2,0,y+fh);g.addColorStop(0,lit?'#ffd98c':'#4b4557');g.addColorStop(1,lit?'#f09a45':'#3a3548');x.fillStyle=g;x.fillRect(wx-wg/2,y+fh*.25,wg,fh*.72);x.strokeStyle='rgba(45,25,20,.75)';x.lineWidth=Math.max(1,W*.008);x.strokeRect(wx-wg/2,y+fh*.25,wg,fh*.72);x.beginPath();x.moveTo(wx,y+fh*.25);x.lineTo(wx,y+fh*.97);x.moveTo(wx-wg/2,y+fh*.6);x.lineTo(wx+wg/2,y+fh*.6);x.stroke();}
      x.fillStyle=roof;x.beginPath();const e=ww*.62;x.moveTo(a-e,y+fh*.16);x.quadraticCurveTo(a-ww*.42,y,a-ww*.3,y-fh*.36);x.lineTo(a+ww*.3,y-fh*.36);x.quadraticCurveTo(a+ww*.42,y,a+e,y+fh*.16);x.closePath();x.fill();
      if(map===0){x.fillStyle='rgba(238,243,250,.92)';x.beginPath();x.moveTo(a-e*.96,y+fh*.09);x.quadraticCurveTo(a-ww*.4,y-fh*.06,a-ww*.3,y-fh*.42);x.lineTo(a+ww*.3,y-fh*.42);x.quadraticCurveTo(a+ww*.4,y-fh*.06,a+e*.96,y+fh*.09);x.quadraticCurveTo(a,y-fh*.12,a-e*.96,y+fh*.09);x.fill();}}
    for(let i=-1;i<2;i++){const lx=a+i*W*.36,ly=b-fh*.52;g=x.createRadialGradient(lx,ly,0,lx,ly,W*.17);g.addColorStop(0,'rgba(255,190,90,.65)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(lx-W*.2,ly-W*.2,W*.4,W*.4);x.fillStyle='#ef6a3a';x.beginPath();x.ellipse(lx,ly,W*.026,W*.04,0,0,7);x.fill();}};
  const pine=(a,b,s)=>{x.fillStyle=map===1?'#1c121d':map===2?'#0a222c':'#1c2f3f';x.fillRect(a-s*.03,b-s*.2,s*.06,s*.2);for(let i=0;i<4;i++){const y=b-s*(.15+i*.2),q=s*(.3-i*.055);x.fillStyle=map===1?'#1c121d':map===2?'#0a222c':'#1c2f3f';x.beginPath();x.moveTo(a-q,y);x.lineTo(a,y-s*.32);x.lineTo(a+q,y);x.quadraticCurveTo(a,y-s*.06,a-q,y);x.fill();if(map===0){x.fillStyle='rgba(235,242,250,.85)';x.beginPath();x.moveTo(a-q*.95,y-s*.015);x.lineTo(a,y-s*.33);x.lineTo(a+q*.3,y-s*.17);x.quadraticCurveTo(a-q*.1,y-s*.1,a-q*.95,y-s*.015);x.fill();}}};
  const n=Math.max(3,Math.round(w/(u*30)));for(let i=0;i<n;i++)pine(w*(i+r())/n,hz+u*1.5,u*(13+r()*9));
  for(let i=0;i<n;i++)inn(w*(i+.5+(r()-.5)*.3)/n,hz+u*(3+r()*2),u*(17+r()*6),1+Math.floor(r()*2.6),0);
  if(!o.plain){inn(w*.12,hz+u*22,u*44,2,1);inn(w*.93,hz+u*20,u*40,3,1);
    /* 湯の川 */
    g=x.createLinearGradient(0,hz,0,h);g.addColorStop(0,'rgba(190,232,230,.9)');g.addColorStop(1,'#4b93a3');x.fillStyle=g;x.beginPath();x.moveTo(w*.5,hz+u*2);x.bezierCurveTo(w*.56,hz+u*14,w*.38,hz+u*20,w*.3,h);x.lineTo(w*.8,h);x.bezierCurveTo(w*.62,hz+u*22,w*.62,hz+u*12,w*.53,hz+u*2);x.fill();x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=u*.35;for(let i=0;i<16;i++){const y=hz+u*6+(h-hz)*r()*.9,a=w*(.47+r()*.12),l=u*(3+r()*7);x.beginPath();x.moveTo(a,y);x.quadraticCurveTo(a+l/2,y-u,a+l,y);x.stroke();}}
  /* 湯けむり */
  for(let i=0;i<(o.plain?5:9);i++){const a=w*r(),y=hz-u*(r()*14-4),q=u*(10+r()*14);g=x.createRadialGradient(a,y,0,a,y,q);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(a-q,y-q,q*2,q*2);}
  if(o.dark){x.fillStyle=`rgba(12,16,32,${o.dark})`;x.fillRect(0,0,w,h);}}

/* 樋(木の三段の湯だな) 318×330 */
function flume(c,W,H,S){const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.save();x.scale(c.width/W,c.height/H);const r=seed(9);
  const col=['#d9775c','#dba95a','#79b6bd'];for(let z=0;z<3;z++){const y=S.top+z*S.rh,h=S.rh-10;
    /* 支え */x.fillStyle=WOODD;x.fillRect(16,y+h-4,14,16);x.fillRect(W-30,y+h-4,14,16);
    RR(x,3,y,W-6,h,8,'#8a5a34',INK,3);let g=x.createLinearGradient(0,y+8,0,y+h-8);g.addColorStop(0,col[z]);g.addColorStop(1,'#e8f4f0');RR(x,12,y+9,W-24,h-18,5,g,'#4e2f18',3);
    x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;for(let i=0;i<9;i++){const a=20+r()*(W-70),b=y+18+r()*(h-36),l=12+r()*20;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l/2,b-5,a+l,b);x.stroke();}
    x.strokeStyle='rgba(60,32,12,.35)';x.lineWidth=1.5;for(let i=0;i<5;i++){x.beginPath();x.moveTo(8+r()*40,y+4+i%2*(h-8));x.lineTo(90+r()*(W-110),y+4+i%2*(h-8));x.stroke();}
    if(z<2){/* 段から落ちる湯 */x.fillStyle='rgba(225,245,245,.75)';for(let i=0;i<3;i++)RR(x,S.x0+i*S.sw+S.sw/2-13,y+h-9,26,20,4,'rgba(225,245,245,.8)',null);}}
  x.restore();}
/* 木の板・紙の地 */
function wood(){return cache.wood||(cache.wood=(()=>{const c=cv(320,160),x=c.getContext('2d'),r=seed(5);x.fillStyle='#5b3a24';x.fillRect(0,0,320,160);for(let i=0;i<4;i++){x.fillStyle=['#61402a','#573721','#64432b','#55351f'][i];x.fillRect(0,i*40,320,39);for(let k=0;k<9;k++){x.strokeStyle=`rgba(30,14,6,${.08+r()*.16})`;x.lineWidth=.6+r()*1.4;const y=i*40+r()*38;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(90,y+r()*7-3,220,y+r()*7-3,320,y);x.stroke();}}return c.toDataURL();})());}
function paper(){return cache.paper||(cache.paper=(()=>{const c=cv(200,200),x=c.getContext('2d'),r=seed(8);x.fillStyle=PAPER;x.fillRect(0,0,200,200);for(let i=0;i<150;i++){x.strokeStyle=r()>.5?'rgba(150,115,70,.13)':'rgba(255,255,255,.4)';x.lineWidth=.5+r();const a=r()*200,b=r()*200,q=r()*6.3,l=4+r()*13;x.beginPath();x.moveTo(a,b);x.lineTo(a+l*Math.cos(q),b+l*Math.sin(q));x.stroke();}return c.toDataURL();})());}
/* 題字。のれんに染め抜く */
function logo(c,W,H){const x=c.getContext('2d');x.save();x.scale(c.width/W,c.height/H);x.clearRect(0,0,W,H);
  steam(x,W/2,34,0,0);x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=14;x.shadowOffsetY=6;RR(x,6,26,W-12,13,6,'#5a3a22',INK,3);x.shadowColor='transparent';for(const a of[6,W-6])O(x,a,32.5,8,8,GOLD,INK,3);
  const n=5,cw=(W-40)/n;for(let i=0;i<n;i++){const a=20+i*cw,sw=[0,3,-1,3,0][i];const g=x.createLinearGradient(0,38,0,H-14);g.addColorStop(0,'#1f4a78');g.addColorStop(1,'#12294a');P(x,`M${a+1} 39 L${a+cw-1} 39 L${a+cw-3} ${H-18+sw} Q${a+cw/2} ${H-8+sw} ${a+3} ${H-18+sw} Z`,g,INK,2.5);}
  const s='湯けむり';x.save();x.font=`700 ${W*.185}px ${F1}`;const y1=39+(H-60)*.34;[...s].forEach((k,i)=>{const a=20+(W-40)*(i+.5)/4;T(x,k,a,y1+[2,-2,1,-1][i]*2,W*(i?.175:.205),PAPER,F1);});x.restore();
  const y2=39+(H-60)*.8;[...'三番勝負'].forEach((k,i)=>{const a=W*.5+(i-1.5)*W*.178;x.save();x.translate(a,y2);x.rotate([-.05,.03,-.03,.05][i]);RR(x,-W*.077,-W*.077,W*.154,W*.154,7,RED,PAPER,3.4);T(x,k,0,W*.004,W*.122,PAPER,F1);x.restore();});x.restore();}
const CHIP=['#c4452d','#2f6f9f','#4b8a57','#8a5a9c'];
return{icon,tub,want,bath,coin,rep,hand,animal,card,staff,scene,flume,wood,paper,logo,cv,CHIP,INK,PAPER,HEAT,F1,F2,T,RR,O,P,steam,cache};
})();
