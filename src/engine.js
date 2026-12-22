/* 湯けむり三番勝負 ルールとデータ(画面を使わない。Node でも動く) */
const E=(()=>{
const TYPES={a:{n:'あか湯',c:'#c8452f',d:'#7d2114',m:'赤'},n:{n:'にごり湯',c:'#e9e2d0',d:'#8f8768',m:'白'},o:{n:'あお湯',c:'#3f8fb5',d:'#1c4a68',m:'青'},k:{n:'こがね湯',c:'#e3a52c',d:'#87560d',m:'金'},s:{n:'すみ湯',c:'#4b4a58',d:'#1d1c28',m:'黒'}};
const TK=Object.keys(TYPES);
const TEMP={3:{n:'あつい',s:'熱'},2:{n:'適温',s:'適'},1:{n:'ぬるい',s:'温'},0:{n:'どれでも',s:'問'}};
const SLOTS=9,zone=i=>i<3?3:i<6?2:1,PRICE={3:2,2:1,1:0},FLOW=3;
/* 客: a=動物 t=肩書き w=注文[泉質,湯加減(0はどれでも)] c=コイン r=評判 */
const G=[
 {a:'くま',t:'木こり',w:[['a',3]],c:5,r:0},{a:'さる',t:'かごかき',w:[['o',2]],c:4,r:0},
 {a:'たぬき',t:'酒屋',w:[['k',2],['s',0]],c:7,r:1},{a:'いのしし',t:'力持ち',w:[['a',3],['k',0]],c:8,r:1},
 {a:'きつね',t:'両替商',w:[['k',3],['k',0]],c:9,r:1},{a:'かわうそ',t:'船頭',w:[['o',1],['n',0]],c:6,r:1},
 {a:'ねこ',t:'芸者',w:[['n',2],['a',2]],c:7,r:2},{a:'たぬき',t:'大旦那',w:[['k',3],['s',2],['a',0]],c:13,r:2},
 {a:'うさぎ',t:'薬売り',w:[['n',1]],c:1,r:2},{a:'かえる',t:'俳人',w:[['o',1]],c:1,r:2},
 {a:'しか',t:'絵師',w:[['o',2],['a',0]],c:2,r:4},{a:'ふくろう',t:'学者',w:[['s',2],['n',0]],c:2,r:4},
 {a:'つる',t:'舞の師匠',w:[['n',3],['n',0]],c:2,r:5},{a:'きつね',t:'かわら版屋',w:[['s',3],['o',0]],c:2,r:5},
 {a:'うさぎ',t:'若女将',w:[['a',2],['n',1]],c:2,r:4},{a:'つる',t:'殿さま',w:[['k',3],['n',2],['o',0]],c:3,r:8},
 {a:'さる',t:'湯治客',w:[['s',1]],c:3,r:1},{a:'しか',t:'飛脚',w:[['a',0]],c:2,r:1},
 {a:'ねこ',t:'三味線ひき',w:[['s',2],['k',1]],c:4,r:3},{a:'くま',t:'陶芸家',w:[['a',2],['s',1]],c:4,r:3},
 {a:'かえる',t:'傘職人',w:[['o',3],['k',0]],c:5,r:3},{a:'かわうそ',t:'川漁師',w:[['o',2],['s',0]],c:4,r:2},
 {a:'いのしし',t:'相撲取り',w:[['a',3],['o',2],['n',0]],c:8,r:5},{a:'ふくろう',t:'星見',w:[['s',3],['k',2],['o',1]],c:8,r:6}
].map((g,i)=>Object.assign({id:i},g));
/* 奉公人(ずっと続く効果) */
const S={
 yumomi:{n:'湯もみ衆',c:4,x:'桶をくむ値段が1安くなる',tag:'くむ'},
 nakai:{n:'仲居',c:5,x:'もてなすたび、コイン+1',tag:'もてなす'},
 kojo:{n:'口上師',c:7,x:'もてなすたび、評判+1',tag:'もてなす'},
 daiku:{n:'大工',c:4,x:'湯舟の値段が2安くなる',tag:'湯舟'},
 kura:{n:'蔵番',c:3,x:'桶を2つ多く置ける',tag:'置き場'},
 kama:{n:'釜たき',c:3,x:'宿の桶が、ラウンドの終わりにさめない',tag:'湯加減'},
 yomi:{n:'読み書き役',c:4,x:'手番のはじめに引く知恵札が1枚ふえる',tag:'知恵札'},
 waka:{n:'若番頭',c:8,x:'手数が1ふえる',tag:'手数'}};
const SK=Object.keys(S),STAFFMAX=3;
/* 知恵札 n=枚数 to=使う場所 */
const C={
 yumomi:{n:'湯もみ板',k:3,to:'tub',x:'自分の桶1つを、好きな湯加減にする',tag:'湯加減'},
 hana:{n:'湯の花',k:3,to:'tub',x:'自分の桶1つを、好きな泉質にする',tag:'泉質'},
 suke:{n:'助っ人',k:4,to:'me',x:'この手番の手数+1',tag:'手数'},
 heso:{n:'へそくり',k:3,to:'me',x:'コイン+3',tag:'コイン'},
 kuchi:{n:'口コミ',k:3,to:'me',x:'この手番で次にもてなす客の、評判+2',tag:'評判'},
 seki:{n:'せき止め',k:2,to:'flume',x:'コイン+2。この手番の終わりに、樋の湯が流れない',tag:'樋'},
 haya:{n:'早瀬',k:2,to:'flume',x:'樋の湯を、いますぐ1マス流す',tag:'樋',rv:1},
 yobi:{n:'呼び込み',k:2,to:'guests',x:'待っている客を、全員入れかえる',tag:'客',rv:1},
 oke:{n:'桶かくし',k:3,to:'foe',x:'相手1人の桶を1つもらう',tag:'妨害',at:1,rv:1},
 kage:{n:'かげ口',k:3,to:'foe',x:'相手1人の評判を2下げる',tag:'妨害',at:1,rv:1},
 ogori:{n:'おごり酒',k:3,to:'foe',x:'相手1人からコインを3枚もらう',tag:'妨害',at:1,rv:1},
 suzu:{n:'魔よけの鈴',k:4,to:'auto',x:'手札にあれば、妨害を1回だけ自動でふせぐ',tag:'守り'}};
const CK=Object.keys(C);
const MAPS=[
 {n:'雪見の里',x:'基本の温泉街。間欠泉は3ラウンドごと',geyser:3},
 {n:'火の山',x:'間欠泉が2ラウンドごとに噴き、桶が何度もあつくなる',geyser:2},
 {n:'月の浜',x:'偶数ラウンドは満ち潮。樋の下流2マスはくめないが、もてなすとコイン+1',geyser:3,tide:1}];
const PERSONA={bath:'名湯ねらい',rep:'評判ねらい',coin:'長者ねらい'};
const DEFAULTS={map:0,baths:4,rep:30,coins:38,rounds:12,start:4,lvl:1};
const LIMITS={baths:[3,5,1],rep:[10,40,2],coins:[16,60,2],rounds:[6,20,1],start:[0,12,1]};
const BATHCOST=[2,3,5,7,8],BATHTUBS=[2,2,2,2,2],CAP=5,AP=3,TILL=1,HANDMAX=5,HAND0=2,GUESTS=4,STAFFS=3;
const rnd=s=>{s.seed=(s.seed+0x6D2B79F5)|0;let t=Math.imul(s.seed^s.seed>>>15,1|s.seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const ri=(s,n)=>Math.floor(rnd(s)*n);
const shuffle=(s,a)=>{for(let i=a.length-1;i>0;i--){const j=ri(s,i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
const allCards=()=>CK.flatMap(k=>Array(C[k].k).fill(k));
const allStaff=()=>SK.flatMap(k=>[k,k]);
/* 湯は5種類を1組にした袋から出る(かたよりすぎない) */
function water(s){if(!s.bag.length)s.bag=shuffle(s,[...TK,...TK]);return s.bag.pop();}
function pull(s,deck,disc){if(!s[deck].length){if(!disc||!s[disc].length)return null;s[deck]=shuffle(s,s[disc]);s[disc]=[];}return s[deck].pop();}
/* 並んでいない奉公人を山の上から探す */
function pullStaff(s){let k=s.sdeck.length-1;while(k>=0&&s.staff.includes(s.sdeck[k]))k--;return k<0?null:s.sdeck.splice(k,1)[0];}
function newGame(cfg,seats,seed){
  const s={cfg:Object.assign({},DEFAULTS,cfg),seed:seed|0,round:1,idx:0,phase:'play',ver:1,bag:[],flume:[],next:null,popular:null,guests:[],gdeck:[],gdisc:[],staff:[],sdeck:[],hdeck:[],hdisc:[],players:[],ap:AP,card:false,hired:false,fx:{rep:0},stop:-1,ranking:null,win:null,base:null};
  s.gdeck=shuffle(s,G.map(g=>g.id));s.sdeck=shuffle(s,allStaff());s.hdeck=shuffle(s,allCards());
  for(let i=0;i<SLOTS;i++)s.flume.push(water(s));s.next=water(s);s.popular=TK[ri(s,5)];
  for(let i=0;i<GUESTS;i++)s.guests.push(s.gdeck.pop());for(let i=0;i<STAFFS;i++)s.staff.push(pullStaff(s));
  s.players=seats.map((x,i)=>({i,name:x.name,type:x.type,persona:x.persona||null,h:x.h||'',peer:x.peer||'',away:false,coins:s.cfg.start+(i>1?1:0),rep:0,tubs:[],baths:[],staff:[],guests:[],hand:[],n:0}));
  for(const p of s.players)for(let k=0;k<HAND0;k++)p.hand.push(pull(s,'hdeck','hdisc'));
  s.first=ri(s,seats.length);
  /* 先手がやや有利なので、あとの番の人ほど最初のコインが多い */
  s.players.forEach((p,i)=>{p.coins=s.cfg.start+((i-s.first+seats.length)%seats.length);});
  return s;}
const cur=s=>(s.first+s.idx)%s.players.length;
const has=(p,k)=>p.staff.includes(k);
const cap=p=>CAP+(has(p,'kura')?2:0);
const apMax=p=>AP+(has(p,'waka')?1:0);
const tide=s=>!!MAPS[s.cfg.map].tide&&s.round%2===0;
const blocked=(s,i)=>tide(s)&&i>=SLOTS-2;
const price=(s,p,i)=>Math.max(0,PRICE[zone(i)]-(has(p,'yumomi')?1:0));
const bathCost=p=>Math.max(0,BATHCOST[Math.min(p.baths.length,4)]-(has(p,'daiku')?2:0));
const bathTubs=p=>BATHTUBS[Math.min(p.baths.length,4)];
const back=k=>Math.floor(S[k].c/2);
const geyserIn=s=>{const g=MAPS[s.cfg.map].geyser;return(g-s.round%g)%g;};
const fits=(p,tub,w)=>tub.t===w[0]&&(w[1]===0||w[1]===tub.w||p.baths.includes(tub.t));
/* 注文に使う桶を選ぶ。足りないときは null */
function match(p,want){const used=[];const order=want.map((w,i)=>i).sort((a,b)=>(want[a][1]===0)-(want[b][1]===0));
  const go=k=>{if(k===order.length)return true;const w=want[order[k]];const c=p.tubs.map((t,i)=>i).filter(i=>!used.includes(i)&&fits(p,p.tubs[i],w)).sort((a,b)=>(p.tubs[b].w===w[1])-(p.tubs[a].w===w[1])||p.tubs[a].w-p.tubs[b].w);
    for(const i of c){used.push(i);if(go(k+1))return true;used.pop();}return false;};
  return go(0)?used:null;}
function gain(s,p,g){const x=G[g];return{coin:x.c+x.w.filter(w=>w[0]===s.popular).length+(has(p,'nakai')?1:0)+(tide(s)?1:0),rep:x.r+(has(p,'kojo')?1:0)+(s.fx.rep||0)};}
const snap=s=>{const o=Object.assign({},s);o.base=null;o.ver=0;return JSON.stringify(o);};
function flow(s,n,ev){const fell=[],inn=[];for(let k=0;k<n;k++){const f=s.flume.pop();if(f)fell.push(f);s.flume.unshift(s.next);inn.push(s.next);s.next=water(s);}ev.push({e:'flow',n,fell,inn});}
function check(s,i,a){const p=s.players[i];const no=why=>({ok:false,why});
  if(s.phase!=='play')return no('対局は終わっています');if(cur(s)!==i)return no('ほかの人の手番です');
  if(['scoop','serve','build','till'].includes(a.a)&&s.ap<1)return no('手数が残っていません');
  switch(a.a){
  case'scoop':{const t=s.flume[a.i];if(!t)return no('ここに湯はありません');if(blocked(s,a.i))return no('満ち潮で、くめません');if(p.tubs.length>=cap(p))return no('桶の置き場がいっぱいです');if(p.coins<price(s,p,a.i))return no('コインが足りません');return{ok:true};}
  case'serve':{const g=s.guests[a.i];if(g==null)return no('客がいません');if(!match(p,G[g].w))return no('注文の湯がそろっていません');return{ok:true};}
  case'build':{if(!TYPES[a.t])return no('泉質がちがいます');if(p.baths.includes(a.t))return no('この湯舟はもうあります');if(p.tubs.filter(t=>t.t===a.t).length<bathTubs(p))return no(`${TYPES[a.t].n}の桶が${bathTubs(p)}つ必要です`);if(p.coins<bathCost(p))return no('コインが足りません');return{ok:true};}
  case'hire':{const k=s.staff[a.i];if(!k)return no('奉公人がいません');if(s.hired)return no('奉公人を雇えるのは、1手番に1人までです');if(has(p,k))return no('同じ奉公人は1人までです');let c=S[k].c;if(p.staff.length>=STAFFMAX){if(!has(p,a.out))return no('入れ替える奉公人を選んでください');c-=back(a.out);if(a.out==='kura'&&p.tubs.length>CAP)return no('蔵番がいなくなると、桶が置き場に入りきりません');}if(p.coins<c)return no('コインが足りません');return{ok:true};}
  case'till':case'end':return{ok:true};
  case'dump':return p.tubs[a.i]?{ok:true}:no('桶がありません');
  case'undo':return s.base?{ok:true}:no('戻せません');
  case'card':{const k=a.id,c=C[k];if(!c||!p.hand.includes(k))return no('その札は持っていません');if(s.card)return no('知恵札は1手番に1枚までです');if(c.to==='auto')return no('妨害されたときに自動で使われます');
    if(c.to==='tub'){const t=p.tubs[a.i];if(!t)return no('使う桶がありません');if(k==='yumomi'&&![1,2,3].includes(a.v))return no('湯加減を選んでください');if(k==='hana'&&!TYPES[a.v])return no('泉質を選んでください');if(a.v===(k==='hana'?t.t:t.w))return no('いまと同じです');}
    if(c.to==='foe'){const q=s.players[a.to];if(!q||a.to===i)return no('相手を選んでください');if(k==='oke'&&!q.tubs.length)return no('相手の桶がありません');if(k==='oke'&&p.tubs.length>=cap(p))return no('桶の置き場がいっぱいです');if(k==='kage'&&!q.rep)return no('相手の評判は0です');if(k==='ogori'&&!q.coins)return no('相手のコインは0です');}
    return{ok:true};}}
  return no('できない操作です');}
/* 操作を1つ進める。sim=true は CPU の読み用 */
function act(s,i,a,sim){const r=check(s,i,a);if(!r.ok)return r;const p=s.players[i],ev=[];let rv=false;
  switch(a.a){
  case'undo':{const b=JSON.parse(s.base);b.base=s.base;b.players.forEach((q,k)=>{for(const f of['name','type','persona','h','peer','away'])q[f]=s.players[k][f];});for(const k in s)delete s[k];Object.assign(s,b);return{ok:true,ev:[{e:'undo',p:i}]};}
  case'scoop':{const t=s.flume[a.i],c=price(s,p,a.i);p.coins-=c;p.tubs.push({t,w:zone(a.i)});s.flume[a.i]=null;s.ap--;ev.push({e:'scoop',p:i,i:a.i,t,w:zone(a.i),c});break;}
  case'serve':{const g=s.guests[a.i],m=match(p,G[g].w),v=gain(s,p,g),used=m.map(k=>p.tubs[k]);p.tubs=p.tubs.filter((_,k)=>!m.includes(k));p.coins+=v.coin;p.rep+=v.rep;p.guests.push(g);s.guests[a.i]=null;s.fx.rep=0;s.ap--;ev.push({e:'serve',p:i,i:a.i,g,coin:v.coin,rep:v.rep,used});break;}
  case'build':{const c=bathCost(p);let n=bathTubs(p);const used=[];p.coins-=c;const o=p.tubs.map((t,k)=>k).filter(k=>p.tubs[k].t===a.t).sort((x,y)=>p.tubs[x].w-p.tubs[y].w).slice(0,n);o.forEach(k=>used.push(p.tubs[k]));p.tubs=p.tubs.filter((_,k)=>!o.includes(k));p.baths.push(a.t);s.ap--;ev.push({e:'build',p:i,t:a.t,c,used});break;}
  case'hire':{const k=s.staff[a.i],out=p.staff.length>=STAFFMAX?a.out:null,c=S[k].c-(out?back(out):0);p.coins-=c;if(out){p.staff.splice(p.staff.indexOf(out),1);s.sdeck.unshift(out);}p.staff.push(k);/* 空いた所は左へ詰める。右端は手番の終わりに埋まる */s.staff.splice(a.i,1);s.staff.push(null);s.hired=true;if(k==='waka')s.ap++;if(out==='waka')s.ap=Math.max(0,s.ap-1);ev.push({e:'hire',p:i,i:a.i,id:k,c,out});break;}
  case'till':p.coins+=TILL;s.ap--;ev.push({e:'till',p:i,c:TILL});break;
  case'dump':ev.push({e:'dump',p:i,t:p.tubs[a.i].t});p.tubs.splice(a.i,1);break;
  case'card':{const k=a.id,c=C[k];p.hand.splice(p.hand.indexOf(k),1);s.hdisc.push(k);s.card=true;rv=!!c.rv;const x={e:'card',p:i,id:k,to:a.to,v:a.v};ev.push(x);
    if(c.at&&!sim){const q=s.players[a.to];const b=q.hand.indexOf('suzu');if(b>=0){q.hand.splice(b,1);s.hdisc.push('suzu');ev.push({e:'block',p:a.to,id:k,by:i});break;}}
    if(k==='yumomi'){x.t=p.tubs[a.i].t;p.tubs[a.i]={t:p.tubs[a.i].t,w:a.v};}
    if(k==='hana'){x.t=p.tubs[a.i].t;p.tubs[a.i]={t:a.v,w:p.tubs[a.i].w};}
    if(k==='suke')s.ap++;if(k==='heso')p.coins+=3;if(k==='kuchi')s.fx.rep+=2;if(k==='seki'){s.stop=i;p.coins+=2;}
    if(k==='haya')flow(s,1,ev);
    if(k==='yobi'){const old=s.guests.slice();s.gdisc.push(...old.filter(g=>g!=null));s.guests=old.map(()=>sim?null:pull(s,'gdeck','gdisc'));ev.push({e:'guests',old,now:s.guests.slice()});}
    if(k==='oke'){const q=s.players[a.to];const j=a.i>=0&&q.tubs[a.i]?a.i:0,t=q.tubs[j];q.tubs=q.tubs.filter((_,z)=>z!==j);p.tubs.push(t);ev.push({e:'steal',p:i,to:a.to,t:t.t,w:t.w});}
    if(k==='kage'){const q=s.players[a.to],n=Math.min(2,q.rep);q.rep-=n;ev.push({e:'harm',p:i,to:a.to,rep:n});}
    if(k==='ogori'){const q=s.players[a.to],n=Math.min(3,q.coins);q.coins-=n;p.coins+=n;ev.push({e:'harm',p:i,to:a.to,coin:n});}
    break;}
  case'end':endTurn(s,i,ev);return{ok:true,ev};}
  if(rv&&!sim)s.base=snap(s);
  return{ok:true,ev};}
function refill(s,ev){const inn=[];s.guests.forEach((g,k)=>{if(g==null){s.guests[k]=pull(s,'gdeck','gdisc');if(s.guests[k]!=null)inn.push(k);}});const was=s.staff.filter(Boolean);s.staff=was.slice();while(s.staff.length<STAFFS)s.staff.push(pullStaff(s));if(inn.length||was.length<STAFFS)ev.push({e:'arrive',at:inn,st:was.length});}
function startTurn(s,ev){const i=cur(s),p=s.players[i];s.ap=apMax(p);s.card=false;s.hired=false;s.fx={rep:0};if(s.stop===i)s.stop=-1;p.n++;
  const n=1+(has(p,'yomi')?1:0),got=[];for(let k=0;k<n&&p.hand.length<HANDMAX;k++){const c=pull(s,'hdeck','hdisc');if(c){p.hand.push(c);got.push(c);}}
  ev.push({e:'turn',p:i,got:got.length});s.base=snap(s);}
function begin(s){const ev=[{e:'round',r:s.round,pop:s.popular}];startTurn(s,ev);return ev;}
function endTurn(s,i,ev){ev.push({e:'endturn',p:i});refill(s,ev);if(s.stop<0)flow(s,FLOW,ev);else{s.stop=-1;ev.push({e:'stopped'});}
  s.idx++;if(s.idx>=s.players.length){s.idx=0;endRound(s,ev);if(s.phase==='end')return;}
  startTurn(s,ev);}
/* 勝ち方の優先順位: 名湯 → 評判 → 長者 */
const WAYS=[{k:'bath',n:'名湯勝ち',of:p=>p.baths.length,goal:c=>c.baths,u:'湯舟'},{k:'rep',n:'評判勝ち',of:p=>p.rep,goal:c=>c.rep,u:'評判'},{k:'coin',n:'長者勝ち',of:p=>p.coins,goal:c=>c.coins,u:'コイン'}];
const prog=(s,p)=>WAYS.map(w=>Math.min(1,w.of(p)/w.goal(s.cfg)));
const score=(s,p)=>{const q=prog(s,p);return Math.round(100*Math.max(...q));};
function rank(s,first){const ord=p=>(p.i-s.first+s.players.length)%s.players.length;const sum=p=>prog(s,p).reduce((a,b)=>a+b,0);
  return s.players.slice().sort((a,b)=>(b.i===first)-(a.i===first)||score(s,b)-score(s,a)||sum(b)-sum(a)||ord(b)-ord(a)).map(p=>p.i);}
function judge(s){for(const w of WAYS){const g=w.goal(s.cfg);const c=s.players.filter(p=>w.of(p)>=g);if(c.length){const sum=p=>prog(s,p).reduce((a,b)=>a+b,0),ord=p=>(p.i-s.first+s.players.length)%s.players.length;c.sort((a,b)=>w.of(b)-w.of(a)||sum(b)-sum(a)||ord(b)-ord(a));return{p:c[0].i,way:w.k};}}return null;}
function endRound(s,ev){let w=judge(s);ev.push({e:'judge',w});
  if(!w&&s.round>=s.cfg.rounds)w={p:rank(s,-1)[0],way:'limit'};
  if(w){s.phase='end';s.win=w;s.ranking=rank(s,w.p);s.base=null;ev.push({e:'end',w});return;}
  if(geyserIn(s)===0){s.players.forEach(p=>{p.tubs=p.tubs.map(t=>({t:t.t,w:3}));});ev.push({e:'geyser'});}
  else{s.players.forEach(p=>{if(!has(p,'kama'))p.tubs=p.tubs.map(t=>({t:t.t,w:Math.max(1,t.w-1)}));});ev.push({e:'cool'});}
  const old=s.popular;do{s.popular=TK[ri(s,5)];}while(s.popular===old);ev.push({e:'pop',t:s.popular});
  const g=s.guests.shift();s.gdisc.push(g);s.guests.push(pull(s,'gdeck','gdisc'));ev.push({e:'leave',g});
  /* 左端の奉公人が旅立ち、次の人が来る */
  const q=s.staff.shift();s.staff.push(pullStaff(s));if(q)s.sdeck.unshift(q);ev.push({e:'sleave',id:q,now:s.staff.slice()});
  s.round++;ev.push({e:'round',r:s.round,pop:s.popular});}

/* ---------- CPU ---------- */
const LV=[{beam:2,noise:.05,n:'やさしい'},{beam:6,noise:.012,n:'ふつう'},{beam:12,noise:0,n:'つよい'}];
const rollPersona=x=>x<.34?'bath':x<.67?'rep':'coin';
const lite=s=>{const o=Object.assign({},s);o.flume=s.flume.slice();o.guests=s.guests.slice();o.staff=s.staff.slice();o.gdisc=[];o.hdisc=[];o.gdeck=[];o.sdeck=[];o.bag=['a','n','o','k','s'];o.fx={rep:s.fx.rep};o.base=null;
  o.players=s.players.map(p=>Object.assign({},p,{tubs:p.tubs.slice(),baths:p.baths.slice(),staff:p.staff.slice(),hand:p.hand.slice(),guests:p.guests.slice()}));return o;};
function weights(s,p,lvl){const q=prog(s,p),W={bath:.62,rep:.62,coin:.5};if(p.rush){for(const k in W)W[k]=k===p.rush?1.5:.12;return W;}if(p.persona)W[p.persona]=1.3;
  /* つよいCPUは、進みぐあいでねらいを切り替える */
  if(lvl>0){const k=['bath','rep','coin'];const f=k.map((n,j)=>W[n]*(.55+q[j]*(lvl>1?1.3:.9)));k.forEach((n,j)=>W[n]=f[j]*1.2);}
  return W;}
function evalS(s,i,W){const p=s.players[i],c=s.cfg,left=Math.max(0,Math.min(c.rounds-s.round,7-s.round*.25));
  const q=prog(s,p);let v=0;
  const win=(n,g)=>n>=g?3:n/g;
  v+=W.bath*win(p.baths.length,c.baths)*1.05+W.rep*win(p.rep,c.rep)+W.coin*win(p.coins,c.coins)+Math.min(p.coins,8)*.012;
  if(p.baths.length>=c.baths||p.rep>=c.rep||p.coins>=c.coins)v+=5;
  /* 桶の使い道 */
  const cnt={};for(const t of p.tubs)cnt[t.t]=(cnt[t.t]||0)+1;
  let pot=0;for(const k of TK)if(!p.baths.includes(k)&&p.baths.length<c.baths){const nd=bathTubs(p),n=Math.min(nd,cnt[k]||0);pot+=W.bath/c.baths*(n===nd?.72:n===2?.46:n===1?(nd===2?.27:.18):0);}
  const cool=geyserIn(s)===0?t=>3:has(p,'kama')?t=>t:t=>Math.max(1,t-1);let best=0,second=0;
  for(const g of s.guests){if(g==null)continue;const x=G[g];const val=W.rep*x.r/c.rep+W.coin*(x.c+(x.w.some(w=>w[0]===s.popular)?0:0))/c.coins;let ok=0;const used=[];
    for(const w of x.w){let b=0,bj=-1;p.tubs.forEach((t,j)=>{if(used.includes(j)||t.t!==w[0])return;const tw=cool(t.w);const f=w[1]===0||p.baths.includes(t.t)||tw===w[1]?1:tw>w[1]?.75:.1;if(f>b){b=f;bj=j;}});if(bj>=0){used.push(bj);ok+=b;}}
    const f=val*Math.pow(ok/x.w.length,1.4)*.72;if(f>best){second=best;best=f;}else if(f>second)second=f;}
  pot+=best+second*.5;pot+=p.tubs.length*.012;v+=pot;
  const SV={yumomi:.022,nakai:.03*W.coin/.6,kojo:.06*W.rep/.6,daiku:.045*W.bath/.6*(1-q[0]),kura:.012,kama:.014,yomi:.02,waka:.075};
  for(const k of p.staff)v+=SV[k]*left;
  v+=p.hand.length*.02;
  if(s.stop===i)v+=.01;
  return v;}
/* ライバルの近さ */
const threat=(s,q)=>Math.max(...prog(s,q));
function moves(s,i){const p=s.players[i],o=[];
  if(s.ap>0){const seen=new Set();for(let k=SLOTS-1;k>=0;k--){const t=s.flume[k];if(!t||seen.has(t+zone(k)))continue;const a={a:'scoop',i:k};if(check(s,i,a).ok){seen.add(t+zone(k));o.push(a);}}
    for(let k=0;k<s.guests.length;k++)if(s.guests[k]!=null&&check(s,i,{a:'serve',i:k}).ok)o.push({a:'serve',i:k});
    for(const t of TK)if(check(s,i,{a:'build',t}).ok)o.push({a:'build',t});
    o.push({a:'till'});}
  if(!s.hired)for(let k=0;k<s.staff.length;k++)for(const out of p.staff.length>=STAFFMAX?p.staff:[undefined]){const a={a:'hire',i:k,out};if(check(s,i,a).ok)o.push(a);}
  if(!s.card)for(const k of new Set(p.hand)){const c=C[k];if(c.to==='auto')continue;
    if(c.to==='tub')p.tubs.forEach((t,j)=>{for(const v of k==='hana'?TK:[1,2,3])if(check(s,i,{a:'card',id:k,i:j,v}).ok)o.push({a:'card',id:k,i:j,v});});
    else if(c.to==='foe')s.players.forEach((q,j)=>{if(j===i)return;const n=k==='oke'?q.tubs.length:1;for(let z=0;z<n;z++)if(check(s,i,{a:'card',id:k,to:j,i:z}).ok)o.push({a:'card',id:k,to:j,i:z});});
    else if(k==='yobi'){}else if(check(s,i,{a:'card',id:k}).ok)o.push({a:'card',id:k});}
  return o;}
function cpu(s,i){/* 次の一手を返す */
  const p=s.players[i],lvl=s.cfg.lvl==null?1:s.cfg.lvl,L=LV[lvl],W=weights(s,p,lvl);
  const val=o=>{let v=evalS(o,i,W);if(lvl>0)o.players.forEach((q,j)=>{if(j!==i)v-=(lvl>1?.35:.22)*Math.pow(threat(o,q),2);});return v;};
  let beam=[{s:lite(s),path:[],v:val(s)}],best=beam[0];
  for(let d=0;d<s.ap+3;d++){const nx=[];for(const b of beam)for(const m of moves(b.s,i)){const o=lite(b.s);const r=act(o,i,m,true);if(!r.ok)continue;nx.push({s:o,path:b.path.length?b.path:[m],v:val(o)+(L.noise?(Math.random()-.5)*L.noise:0)});}
    if(!nx.length)break;nx.sort((a,b)=>b.v-a.v);beam=nx.slice(0,L.beam);if(beam[0].v>best.v+1e-9)best=beam[0];}
  if(best.path.length)return best.path[0];
  /* いい手がないとき */
  if(!s.card&&p.hand.includes('yobi')&&s.ap>0)return{a:'card',id:'yobi'};
  /* 手札がたまっていて、下流にほしい湯が残っているときは、樋にさわる札も使う */
  if(!s.card&&s.ap<1&&p.hand.length>=3){for(const k of['yobi','haya'])if(p.hand.includes(k)&&check(s,i,{a:'card',id:k}).ok)return{a:'card',id:k};}
  if(s.ap>0)return{a:'till'};
  return{a:'end'};}
/* 見せてよい情報だけにする */
function view(s,seat){const o=Object.assign({},s);o.canUndo=!!s.base&&s.phase==='play'&&s.base!==snap(s);delete o.base;delete o.seed;delete o.bag;o.gdeckN=s.gdeck.length;o.sdeckN=s.sdeck.length;o.hdeckN=s.hdeck.length;delete o.gdeck;delete o.sdeck;delete o.hdeck;
  o.players=s.players.map((p,i)=>Object.assign({},p,{hn:p.hand.length,hand:i===seat?p.hand.slice():null}));return JSON.parse(JSON.stringify(o));}
/* ホスト交代: 見えている情報と、残った人の手札から組み直す */
function rebuild(v,hands,seed){const s=JSON.parse(JSON.stringify(v));for(const k of['canUndo','gdeckN','sdeckN','hdeckN'])delete s[k];s.seed=seed|0;s.bag=[];s.base=null;
  const pool=allCards(),take=c=>{const k=pool.indexOf(c);if(k<0)return false;pool.splice(k,1);return true;};s.hdisc.forEach(take);
  s.players.forEach((p,i)=>{p.hand=(hands[i]||[]).filter(c=>C[c]&&take(c)).slice(0,p.hn);});shuffle(s,pool);s.players.forEach(p=>{while(p.hand.length<p.hn&&pool.length)p.hand.push(pool.pop());delete p.hn;});s.hdeck=pool;
  const gu=new Set([...s.guests,...s.gdisc,...s.players.flatMap(p=>p.guests)]);s.gdeck=shuffle(s,G.map(g=>g.id).filter(g=>!gu.has(g)));
  const st=allStaff();[...s.staff,...s.players.flatMap(p=>p.staff)].forEach(k=>{const j=st.indexOf(k);if(j>=0)st.splice(j,1);});s.sdeck=shuffle(s,st);s.base=s.phase==='play'?snap(s):null;return s;}
return{TYPES,TK,TEMP,SLOTS,zone,PRICE,FLOW,G,S,SK,STAFFMAX,C,CK,MAPS,PERSONA,DEFAULTS,LIMITS,BATHCOST,BATHTUBS,CAP,AP,TILL,HANDMAX,HAND0,GUESTS,STAFFS,LV,WAYS,newGame,begin,act,check,cur,has,cap,apMax,tide,blocked,price,bathCost,bathTubs,back,geyserIn,fits,match,gain,prog,score,judge,cpu,rollPersona,view,rebuild,allCards,allStaff,snap,evalS};
})();
if(typeof module!=='undefined')module.exports=E;
