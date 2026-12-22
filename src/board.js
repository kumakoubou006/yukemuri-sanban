/* 盤面の表示・演出・操作 */
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const img=(u,c)=>`<img src="${u}" alt=""${c?` class="${c}"`:''}>`;
const V=(k,n)=>`<span class="val">${img(k==='c'?Art.coin():Art.rep())}${n}</span>`;
const HEATN={3:'あつい',2:'適温',1:'ぬるい'};
const U={v:null,seat:0,q:[],busy:false,sel:null,aim:null,log:[],chat:[],unread:0,cam:null,tutoring:false,hooks:{},wide:false,out:false};
const Opt={bgm:60,se:80,mute:false,fast:false,lite:false};
const spd=()=>(window.TURBO||1)*(Opt.fast?.42:1);
const wait=ms=>new Promise(f=>setTimeout(f,ms*spd()));
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n);}catch(e){}};
const myTurn=()=>!!U.v&&U.v.phase==='play'&&E.cur(U.v)===U.seat&&!U.busy&&!U.out;
const me=()=>U.v.players[U.seat];
const nameTag=p=>`<span class="nmt"><em style="background:${Art.CHIP[p.i]}"></em>${esc(p.name)}</span>`;

/* ---- 配置 ---- */
const PORT={W:620,H:898,foe:[[4,0],[209,0],[414,0]],flume:[4,174],guest:[[316,184],[467,184],[316,366],[467,366]],staff:[[4,540],[121,540],[238,540]],sh:120,pop:[355,540,88,120],pil:[448,544],own:[0,670,620,228]};
const LAND={W:1120,H:592,foe:[[4,0],[4,176],[4,352]],flume:[216,2],guest:[[530,10],[678,10],[826,10],[974,10]],staff:[[530,202],[650,202],[770,202]],sh:120,pop:[888,202,92,120],pil:[986,206],own:[216,362,902,228]};
const lay=()=>U.wide?LAND:PORT;
const box=(x,y,w,h)=>`left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
function foes(){const v=U.v,n=v.players.length;return[...Array(n-1)].map((_,k)=>v.players[(U.seat+1+k)%n]);}
function render(){const v=U.v;if(!v)return;const L=lay(),p=me(),mine=E.cur(v)===U.seat&&v.phase==='play',act=myTurn()&&v.ap>0;let h='';const bgw=`background-image:url(${Art.wood()});`,bgp=`background-image:url(${Art.paper()});`;const on=i=>v.phase==='play'&&E.cur(v)===i?' on':'';
  /* 相手の宿 */
  const F=foes(),off=!U.wide?(L.W-F.length*205)/2:0;F.forEach((q,k)=>{const[x,y]=L.foe[k];h+=`<div class="foe bx${on(q.i)}" data-s="foe:${q.i}" data-drop="foe" style="${box(U.wide?x:off+k*205+1,y,203,166)}${bgw}"><div style="display:flex;height:28px;padding-right:${q.away?40:0}px">${nameTag(q)}</div>${q.away?'<span class="aw">CPU</span>':''}
   <div class="r"><span data-s="coin:${q.i}">${V('c',q.coins)}</span><span data-s="rep:${q.i}">${V('r',q.rep)}</span><span class="hn" data-s="hand:${q.i}"><span class="bk"></span>${q.hn}</span></div>
   <div class="tb" data-s="tubs:${q.i}">${q.tubs.map(t=>img(Art.tub(t.t,t.w))).join('')}</div>
   <div class="bt" data-s="baths:${q.i}" style="margin-top:3px">${E.TK.map(t=>img(Art.bath(t,q.baths.includes(t)?1:0))).join('')}</div>
   ${q.staff.length?`<div style="position:absolute;right:3px;top:${q.away?31:2}px;display:flex">${q.staff.map(s=>`<span style="width:25px;height:25px;border-radius:5px;background:#fffaf0;margin-left:1px;border:1.5px solid var(--ink)">${img(Art.staff(s),'fl')}</span>`).join('')}</div>`:''}</div>`;});
  /* 樋 */
  const[fx,fy]=L.flume;h+=`<div data-s="flumebox" data-drop="flume" style="${box(fx,fy,304,356)}"><canvas id="flc" width="608" height="712" style="width:304px;height:356px;position:absolute"></canvas>
   <div class="src">${img(Art.tub(v.next,3))}<span>つぎの湯</span><b>間欠泉 ${E.geyserIn(v)?`あと<strong>${E.geyserIn(v)}</strong>`:'<strong>今回</strong>'}</b></div>`;
  for(let i=0;i<9;i++){const t=v.flume[i],z=E.zone(i),x=8+(i%3)*96,y=50+Math.floor(i/3)*102,bl=E.blocked(v,i),c=E.price(v,p,i);h+=`<div class="slot${bl?' no':''}${U.sel==='flume:'+i?' sel':''}" data-s="flume:${i}" style="left:${x}px;top:${y}px">${t?img(Art.tub(t,z))+(bl?'':`<span class="pr">${img(Art.coin())}${c}</span>`):''}</div>`;}
  for(let z=0;z<3;z++)h+=`<span class="zn" style="top:${43+z*102}px;background:${Art.HEAT[3-z]}">${HEATN[3-z]}</span>`;
  if(E.tide(v))h+=`<div class="tidew" style="${box(106,275,188,78)}">満ち潮</div>`;
  if(v.stop>=0)h+=`<div class="tidew" style="${box(60,150,184,40)}background:var(--wood);border:2px solid var(--ink)">せき止め中</div>`;h+='</div>';
  /* 客 */
  v.guests.forEach((g,k)=>{const[x,y]=L.guest[k];if(g==null){h+=`<div class="gst bx emp" data-s="guest:${k}" data-drop="guests" style="${box(x,y,146,172)}"></div>`;return;}const G=E.G[g],m=E.match(p,G.w),can=act&&m;h+=`<div class="gst bx${can?' can':''}" data-s="guest:${k}" data-drop="guests" style="${box(x,y,146,172)}${bgp}">${k===0?'<span class="old">次に帰る</span>':''}${img(Art.animal(G.a),'fc')}<div class="g">${V('c',G.c+G.w.filter(w=>w[0]===v.popular).length)}${V('r',G.r)}</div><div class="t">${G.t}</div><div class="w">${G.w.map(w=>`<span class="${p.tubs.some(t=>E.fits(p,t,w))?'ok':''}">${img(Art.want(w[0],w[1]))}</span>`).join('')}</div></div>`;});
  /* 奉公人 */
  v.staff.forEach((s,k)=>{const[x,y]=L.staff[k];h+=s?`<div class="stf bx${myTurn()&&!v.hired&&!E.has(p,s)&&p.staff.length<E.STAFFMAX&&p.coins>=E.S[s].c?' can':''}" data-s="staff:${k}" style="${box(x,y,112,L.sh)}${bgp}">${k===0?'<span class="old">次に去る</span>':''}${img(Art.staff(s))}<b>${E.S[s].n}</b>${V('c',E.S[s].c)}</div>`:`<div class="stf bx emp" data-s="staff:${k}" style="${box(x,y,112,L.sh)}"></div>`;});
  h+=`<div class="pop bx" data-s="pop" style="${box(...L.pop)}">今日の人気${img(Art.icon('blob'+v.popular,x=>{const c=E.TYPES[v.popular];Art.O(x,50,50,42,42,c.c,Art.INK,5);Art.T(x,c.m,50,53,50,'nk'.includes(v.popular)?Art.INK:'#fff');}))}<small>1桶 ${img(Art.coin())}+1</small></div>`;
  const[px,py]=L.pil,pw=U.wide?46:57;h+=`<div class="pil${U.wide?' sm':''}" data-s="pile:h" style="${box(px,py,pw,110)}"><div>${v.hdeckN}</div>知恵札<br>の山</div><div class="pil${U.wide?' sm':''}" data-s="pile:d" style="${box(px+pw,py,pw,110)}"><div class="d">${v.hdisc.length?img(Art.card(v.hdisc[v.hdisc.length-1])):''}</div>捨て札</div><div class="pil${U.wide?' sm':''}" data-s="pile:g" style="${box(px+pw*2,py,pw,110)}"><div class="g">${v.gdeckN}</div>客の<br>山</div>`;
  /* 自分の宿 */
  const cap=Math.max(E.cap(p),p.tubs.length),bc=E.bathCost(p);h+=`<div class="own bx${on(U.seat)}" data-s="own" data-drop="me" style="${box(...L.own)}${bgw}"><div class="a">${nameTag(p)}<span data-s="coin:${U.seat}">${V('c',p.coins)}</span><span data-s="rep:${U.seat}">${V('r',p.rep)}</span><div class="sts" data-s="staffs:${U.seat}">${[0,1,2].map(k=>`<div class="${p.staff[k]?'f':''}" data-s="mystaff:${k}">${p.staff[k]?img(Art.staff(p.staff[k])):''}</div>`).join('')}</div></div>
   <div class="b"><div class="tubs" data-s="tubs:${U.seat}">${[...Array(cap)].map((_,k)=>{const t=p.tubs[k];return`<div class="${t?'':'e'}" ${t?`data-s="tub:${k}" data-drop="tub"`:''}>${t?img(Art.tub(t.t,t.w)):''}</div>`;}).join('')}</div><div class="till${U.sel==='till'?' sel':''}" data-s="till">帳場<br>${V('c','+'+E.TILL)}<br><small>手数1</small></div></div>
   <div class="c" data-s="baths:${U.seat}">${E.TK.map(t=>{const d=p.baths.includes(t),n=p.tubs.filter(q=>q.t===t).length,can=act&&E.check(v,U.seat,{a:'build',t}).ok;return`<div class="bth${d?' done':''}${can?' can':''}" data-s="bath:${t}">${img(Art.bath(t,d?1:0))}${d?'':`<div class="q">桶 ${Math.min(n,E.bathTubs(p))}/${E.bathTubs(p)}<br>${V('c',bc)}</div>`}</div>`;}).join('')}</div></div>`;
  const W=$('#world');W.style.width=L.W+'px';W.style.height=L.H+'px';W.innerHTML=h;Art.flume($('#flc'),304,356,{top:50,rh:102,x0:8,sw:96});
  hud();panel();handR();if(U.aim)markTargets(U.aim);}
const SVG={home:'<svg viewBox="0 0 24 24" fill="none" stroke="#231d26" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',all:'<svg viewBox="0 0 24 24" fill="none" stroke="#231d26" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>',log:'<svg viewBox="0 0 24 24" fill="none" stroke="#231d26" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"/></svg>',chat:'<svg viewBox="0 0 24 24" fill="none" stroke="#231d26" stroke-width="2.4" stroke-linejoin="round"><path d="M4 5h16v11h-9l-5 4v-4H4z"/></svg>'};
function hud(){const v=U.v,p=me(),c=v.cfg,gi=E.geyserIn(v);const m=(k,cl,ic,n,x,g)=>`<div class="mt ${cl}" aria-label="${n} ${x}/${g}"><i style="width:${Math.min(100,100*x/g)}%"></i>${img(ic)}<small>${n}</small><b>${x}/${g}</b></div>`;
  $('#hud').innerHTML=`<div class="h1"><span class="tag">ラウンド <b>${v.round}/${c.rounds}</b></span><span class="tag${gi===0?' hot':''}">間欠泉 <b>${gi?'あと'+gi:'今回'}</b></span><span class="sp"></span>${U.online?`<button class="ib" id="gChat" aria-label="チャット">${SVG.chat}${U.unread?`<i>${U.unread}</i>`:''}</button>`:''}<button class="ib" id="gLog" aria-label="記録">${SVG.log}</button><button class="ib" id="gAll" aria-label="全体を表示">${SVG.all}</button><button class="ib" id="gMenu" aria-label="メニュー">${SVG.home}</button></div>
  <div class="h2">${m('b','',Art.bath('a',1),'湯舟',p.baths.length,c.baths)}${m('r','r',Art.rep(),'評判',p.rep,c.rep)}${m('c','c',Art.coin(),'コイン',p.coins,c.coins)}</div>`;
  $('#gLog').onclick=()=>U.hooks.log();$('#gAll').onclick=()=>{camera('all',true);};$('#gMenu').onclick=()=>U.hooks.menu();if($('#gChat'))$('#gChat').onclick=()=>U.hooks.chat();}
function panel(msg){const v=U.v,P=$('#panel');if(!v)return;const i=E.cur(v),p=v.players[i],mine=myTurn(),mx=Math.max(E.apMax(p),v.ap);let m=msg||'',b='';
  if(!m){if(v.phase!=='play')m='対局が終わりました';else if(U.aim)m=U.aim.msg;else if(U.busy&&i===U.seat)m='';else if(i!==U.seat||U.out)m=p.type==='cpu'||p.away?`${esc(p.name)}が検討中…`:`${esc(p.name)}が操作中…${U.peek?`<br><small>${esc(U.peek)}</small>`:''}`;
    else if(U.sel)m=selText();else if(v.ap>0)m=v.canUndo?`手数<br>残り${v.ap}`:`あなたの手番<br>湯をくむ、客をもてなす`;else m='手数を使いきりました';}
  if(mine){if(U.aim)b=`<button class="btn" id="pCan">やめる</button>`;else b=`${v.canUndo?'<button class="btn" id="pUndo">選び直す</button>':''}<button class="btn main${v.ap<1?' pulse':''}" id="pEnd">手番を終える</button>`;}
  P.innerHTML=`<div class="ap" aria-label="残りの手数 ${v.ap}">${v.phase==='play'?[...Array(mx)].map((_,k)=>img(Art.hand(),k<v.ap?'':'u')).join(''):''}</div><div class="m">${m}</div>${b}`;
  const e=$('#pEnd'),u=$('#pUndo'),c=$('#pCan');if(e)e.onclick=endTurn;if(u)u.onclick=()=>{U.sel=null;Snd.play('tap');send({a:'undo'});};if(c)c.onclick=()=>{U.aim=null;render();};$('#game').classList.toggle('watch',!mine);}
function selText(){const v=U.v,[k,n]=U.sel.split(':');if(k==='flume'){const t=v.flume[+n],r=E.check(v,U.seat,{a:'scoop',i:+n});return`${E.TYPES[t].n}・${HEATN[E.zone(+n)]} <span class="val" style="font-size:17px">${img(Art.coin())}${E.price(v,me(),+n)}</span><br>${r.ok?'もう一度タップでくむ':esc(r.why)}`;}return'もう一度タップで、手数1を使ってコイン+'+E.TILL;}
/* ---- 手札 ---- */
const cardHTML=(k,ex)=>{const c=E.C[k];return`<div class="hc${c.at?' at':''}${c.to==='auto'?' df':''}${ex||''}" data-c="${k}"><div class="n">${c.n}</div>${img(Art.card(k))}<p>${c.x}</p></div>`;};
function handR(){const p=me(),H=$('#hand');if(!p.hand)return;if(!p.hand.length){H.innerHTML='<div class="none">知恵札はありません</div>';return;}const w=H.clientWidth||375,cw=w>999&&innerHeight>599?104:88,n=p.hand.length,st=Math.min(cw+6,(w-cw-12)/Math.max(1,n-1)),x0=(w-(st*(n-1)+cw))/2,dis=!myTurn()||U.v.card;
  H.innerHTML=p.hand.map((k,i)=>cardHTML(k,dis?' dis':'').replace('data-c',`data-i="${i}" style="left:${x0+i*st}px" data-c`)).join('');}
/* ---- カメラ ---- */
function area(k){const L=lay();if(k==='mine')return U.wide?[212,-4,L.W-208,L.H+6]:[0,170,L.W,L.H-168];return[-4,-6,L.W+8,L.H+12];}
function camera(k,anim){const S=$('#stage');const w=S.clientWidth,h=S.clientHeight;if(!w)return;const r=w/h;const wd=r>1.15;if(wd!==U.wide){U.wide=wd;if(U.v)render();}
  let a=area(k),s=Math.min(w/a[2],h/a[3],1.75);U.fit=Math.min(w/area('all')[2],h/area('all')[3],1.75);if(k==='mine'&&s<U.fit*1.06){a=area('all');s=U.fit;}
  U.cam={s,x:(w-a[2]*s)/2-a[0]*s,y:(h-a[3]*s)/2-a[1]*s,k};applyCam(anim);}
function applyCam(anim){const W=$('#world'),c=U.cam;W.classList.toggle('mv',!!anim&&!Opt.lite);W.style.transform=`translate(${c.x}px,${c.y}px) scale(${c.s})`;}
function clampCam(){const c=U.cam,S=$('#stage'),L=lay(),w=S.clientWidth,h=S.clientHeight,f=(p,size,v)=>{const z=size*c.s;return z<=v?Math.max(0,Math.min(v-z,p)):Math.max(v-z-30,Math.min(30,p));};c.x=f(c.x,L.W,w);c.y=f(c.y,L.H,h);}
function zoomAt(cx,cy,k){const c=U.cam,n=Math.max(U.fit*.95,Math.min(2.6,c.s*k)),q=n/c.s;c.x=cx-(cx-c.x)*q;c.y=cy-(cy-c.y)*q;c.s=n;c.k='free';clampCam();}
/* ---- 触る操作 ---- */
function bindStage(){const S=$('#stage'),pt=new Map();let st=null,lp=0,moved=false,pin=0,lastT=0,lastP=null;const rel=e=>{const r=S.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
  S.addEventListener('pointerdown',e=>{if(e.button)return;pt.set(e.pointerId,rel(e));moved=pt.size>1;st={p:rel(e),t:e.target.closest('[data-s]'),x:U.cam&&U.cam.x,y:U.cam&&U.cam.y,el:e.target};clearTimeout(lp);try{S.setPointerCapture(e.pointerId);}catch(_){}
    if(pt.size===2){const[a,b]=[...pt.values()];pin=Math.hypot(a[0]-b[0],a[1]-b[1]);}else lp=setTimeout(()=>{if(!moved&&st){const k=deep(st.el);if(k&&peekInfo(k)){st=null;buzz(12);}}},430);});
  S.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId)||!U.cam)return;const p=rel(e);pt.set(e.pointerId,p);if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pin);pin=d;moved=true;applyCam();return;}
    if(st&&(moved||Math.hypot(p[0]-st.p[0],p[1]-st.p[1])>9)){if(!moved){moved=true;clearTimeout(lp);}if(U.cam.s>U.fit*1.02){U.cam.x=st.x+p[0]-st.p[0];U.cam.y=st.y+p[1]-st.p[1];U.cam.k='free';clampCam();applyCam();}}});
  const up=e=>{if(!pt.has(e.pointerId))return;pt.delete(e.pointerId);clearTimeout(lp);pin=0;hideBig();if(e.type==='pointercancel'){st=null;return;}if(st&&!moved&&!pt.size){const now=Date.now(),k=deep(st.el);
      if(!k||!tapObj(k)){if(lastP&&now-lastT<330&&Math.hypot(lastP[0]-st.p[0],lastP[1]-st.p[1])<30){if(U.cam.s>U.fit*1.3)camera('all',true);else{zoomAt(st.p[0],st.p[1],1.8);applyCam(true);}lastT=0;}else{lastT=now;lastP=st.p;if(U.sel){U.sel=null;render();}}}}st=null;};
  S.addEventListener('pointerup',up);S.addEventListener('pointercancel',up);
  S.addEventListener('wheel',e=>{e.preventDefault();if(!U.cam)return;const[x,y]=rel(e);zoomAt(x,y,e.deltaY<0?1.12:1/1.12);applyCam();},{passive:false});
  /* 手札: 長押しで大きく、上に引くとつかむ */
  const H=$('#hand');let g=null;
  /* つかんだ札は、どんな終わり方でも必ず片づける */
  const drop=()=>{if(g)clearTimeout(g.lp);g=null;$$('.hc.drag').forEach(x=>x.remove());$$('.hc.gone').forEach(x=>x.classList.remove('gone'));if(!U.aim)clearTargets();hideBig();};U.dropHand=drop;
  H.addEventListener('pointerdown',e=>{const c=e.target.closest('.hc');if(!c||e.button)return;if(g){if(g.d&&e.pointerId!==g.id&&e.pointerType==='touch'&&!e.isPrimary)return;drop();}try{H.setPointerCapture(e.pointerId);}catch(_){}g={id:e.pointerId,c,k:c.dataset.c,x:e.clientX,y:e.clientY,lp:setTimeout(()=>{if(g&&!g.d){g.big=true;showBig(g.k);buzz(12);}},380)};});
  addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;if(e.pointerType==='mouse'&&!(e.buttons&1)){drop();return;}if(g.d&&!g.d.isConnected){drop();return;}const dy=g.y-e.clientY,dx=e.clientX-g.x;if(!g.d&&dy>22&&dy>Math.abs(dx)*.6){clearTimeout(g.lp);hideBig();if(!myTurn()){toast('いまは、あなたの手番ではありません');g=null;return;}const c=E.C[g.k];if(c.to==='auto'){toast('魔よけの鈴は、妨害されたときに自動で使われます');g=null;return;}if(U.v.card){toast('知恵札は1手番に1枚までです');g=null;return;}
      g.d=document.createElement('div');g.d.innerHTML=cardHTML(g.k,' drag');g.d=g.d.firstChild;document.body.append(g.d);g.c.classList.add('gone');buzz(15);Snd.play('pick');markTargets({k:g.k});}
    if(g&&g.d){g.d.style.left=e.clientX+'px';g.d.style.top=e.clientY+'px';const o=over(e.clientX,e.clientY,g.k);$$('.ov').forEach(x=>x.classList.remove('ov'));if(o)o.classList.add('ov');}
    else if(g&&Math.abs(dx)>14&&!g.big)clearTimeout(g.lp);});
  const hu=e=>{if(!g||e.pointerId!==g.id)return;clearTimeout(g.lp);const w=g;g=null;if(w.d){const o=e.type==='pointerup'&&over(e.clientX,e.clientY,w.k);drop();if(o&&myTurn())dropCard(w.k,o.dataset.s);return;}
    if(w.big){hideBig();return;}if(e.type==='pointerup'&&Math.hypot(e.clientX-w.x,e.clientY-w.y)<12)cardSheet(w.k);};addEventListener('pointerup',hu);addEventListener('pointercancel',hu);addEventListener('blur',drop);addEventListener('pagehide',drop);document.addEventListener('visibilitychange',()=>{if(document.hidden)drop();});
  for(const k of['contextmenu','dragstart','selectstart'])document.addEventListener(k,e=>{if(!/INPUT|TEXTAREA/.test(e.target.tagName)&&!(e.target.closest&&e.target.closest('.chat')))e.preventDefault();});document.addEventListener('gesturestart',e=>e.preventDefault());}
const deep=el=>{const n=el.closest('[data-s]');return n?n.dataset.s:null;};
const okDrop=(k,el)=>{const d=E.C[k].to;return el.dataset.drop===d;};
function over(x,y,k){for(const el of document.elementsFromPoint(x,y)){const n=el.closest&&el.closest('[data-drop]');if(n&&okDrop(k,n))return n;const o=el.closest&&el.closest('[data-s]');if(E.C[k].to==='tub'&&o&&o.dataset.s==='own')return null;}return null;}
function markTargets(a){clearTargets();$$('[data-drop]').forEach(n=>{if(okDrop(a.k,n)&&(E.C[a.k].to!=='foe'||E.check(U.v,U.seat,{a:'card',id:a.k,to:+n.dataset.s.split(':')[1],i:0}).ok))n.classList.add('tgt');});}
const clearTargets=()=>$$('.tgt').forEach(n=>n.classList.remove('tgt','ov'));
const send=a=>{if(U.waiting)return;U.hooks.act(a);};
function endTurn(){if(!myTurn())return;if(U.v.ap>0){sheet('手番を終えますか?',`<p>手数が${U.v.ap}つ残っています。残した手数は、次の手番に持ちこせません。</p>`,[{t:'戻る'},{t:'手番を終える',c:'main',f:()=>send({a:'end'})}]);return;}Snd.play('tap');send({a:'end'});}
/* 盤上の物をタップ。処理したら true */
function tapObj(s){if(!U.v)return false;const v=U.v,[k,n]=s.split(':'),mine=myTurn();
  if(U.aim){if(!mine){U.aim=null;return true;}const c=E.C[U.aim.k];if((c.to==='tub'&&k==='tub')||(c.to==='foe'&&k==='foe')){const q=U.aim.k;U.aim=null;clearTargets();dropCard(q,s);panel();}return true;}
  if(k==='flume'){const t=v.flume[+n];if(!t)return false;if(!mine){peekInfo(s);$('#big').classList.add('tap');return true;}if(U.sel===s){const r=E.check(v,U.seat,{a:'scoop',i:+n});U.sel=null;if(!r.ok){bad(r.why);render();return true;}buzz(18);send({a:'scoop',i:+n});return true;}U.sel=s;Snd.play('pick');buzz(8);tell(`${E.TYPES[t].n}(${HEATN[E.zone(+n)]})を見ています`);render();return true;}
  if(k==='till'){if(!mine)return false;if(U.sel===s){U.sel=null;const r=E.check(v,U.seat,{a:'till'});if(!r.ok){bad(r.why);render();return true;}send({a:'till'});return true;}U.sel=s;Snd.play('pick');render();return true;}
  if(['guest','staff','bath','tub'].includes(k)){U.sel=null;Snd.play('tap');objSheet(k,n);return true;}
  if(['foe','pop','pile','mystaff'].includes(k)){return peekInfo(s)&&($('#big').classList.add('tap'),true);}
  return false;}
const bad=w=>{Snd.play('ng');buzz([20,40,20]);toast(w);};
const tell=t=>{if(U.hooks.tell)U.hooks.tell(t);};
function acts(a,label){const r=E.check(U.v,U.seat,a),mine=myTurn();return{why:mine?r.ok?'':r.why:'あなたの手番ではありません',btn:{t:label,c:'main',dis:!mine||!r.ok,f:()=>send(a)}};}
const wants=w=>`<div class="ws" style="display:flex">${w.map(x=>`<span style="text-align:center;font-size:12px;width:62px">${img(Art.want(x[0],x[1])).replace('<img','<img style="width:46px;height:52px;margin:auto"')}${E.TYPES[x[0]].n}</span>`).join('')}</div>`;
/* 奉公人を雇う。3人いるときは、だれと入れ替えるかを選ぶ */
function staffSheet(n,s,out){const v=U.v,p=me(),S=E.S[s],full=p.staff.length>=E.STAFFMAX;if(full&&!out)out=p.staff.slice().sort((a,b)=>E.S[a].c-E.S[b].c)[0];const rf=full?E.back(out):0,pay=S.c-rf,a=acts({a:'hire',i:n,out:full?out:undefined},full?'入れ替えて雇う':'雇う');tell(`奉公人「${S.n}」を見ています`);
  sheet(S.n+'を雇う',`<div class="row">${img(Art.staff(s),'l')}<div class="eff" style="flex:1">${S.x}<br><span class="note">効果はずっと続きます</span></div></div>${full?`<p style="margin-top:6px">だれと入れ替えますか?(値段の半分が戻ります)</p><div class="cols">${p.staff.map(q=>`<button data-o="${q}" aria-pressed="${q===out}" class="${q===out?'on':''}">${img(Art.staff(q))}${E.S[q].n}<br>${V('c','+'+E.back(q))}</button>`).join('')}</div>`:''}<div class="eff">${V('c',(pay<0?'+':'−')+Math.abs(pay))}雇うと残り ${V('c',Math.max(0,p.coins-pay))}<br><span class="note">手数は使いません。1手番に1人まで。${full?'':`${E.STAFFMAX}人まで置けます(いま${p.staff.length}人)。`}手番を終えると戻せません。</span></div>${n===0?'<p class="note">この奉公人は、ラウンドの終わりに去ります。</p>':''}${a.why?`<p class="warn">${a.why}</p>`:''}`,[{t:'戻る'},a.btn]);
  $$('#sheet [data-o]').forEach(b=>b.onclick=()=>{Snd.play('tap');staffSheet(n,s,b.dataset.o);});}
function objSheet(k,n){const v=U.v,p=me();
  if(k==='guest'){const g=v.guests[+n];if(g==null)return;const G=E.G[g],q=E.gain(v,p,g),a=acts({a:'serve',i:+n},'もてなす');tell(`客「${G.t}」を見ています`);sheet(`${G.t}の${G.a}`,`<div class="row">${img(Art.animal(G.a),'l')}<div>${wants(G.w)}</div></div><div class="eff">もらえるもの ${V('c','+'+q.coin)}${V('r','+'+q.rep)}<br><span class="note">注文の桶${G.w.length}つと手数1を使います${G.w.some(w=>w[0]===v.popular)?'。今日の人気の湯を含みます':''}</span></div>${+n===0?'<p class="note">この客は、ラウンドの終わりに帰ります。</p>':''}${a.why?`<p class="warn">${a.why}</p>`:''}`,[{t:'戻る'},a.btn]);}
  if(k==='staff'){const s=v.staff[+n];if(!s)return;staffSheet(+n,s);return;}
  if(k==='bath'){const T=E.TYPES[n],d=p.baths.includes(n),c=E.bathCost(p);if(d){sheet(T.n+'の湯舟',`<div class="row">${img(Art.bath(n,1),'l')}<div class="eff">できあがっています。${T.n}の桶は、どの湯加減の注文にも使えます。</div></div>`,[{t:'閉じる'}]);return;}const a=acts({a:'build',t:n},'湯舟をつくる');sheet(T.n+'の湯舟をつくる',`<div class="row">${img(Art.bath(n,1),'l')}<div class="eff" style="flex:1">つくると、${T.n}の桶を<b>どの湯加減の注文にも</b>使えます。<br>${v.cfg.baths}種類つくると名湯勝ちです(いま${p.baths.length})。</div></div><div class="eff">${T.n}の桶 −${E.bathTubs(p)}(いま${p.tubs.filter(t=>t.t===n).length}) ${V('c','−'+c)}<br>残り ${V('c',Math.max(0,p.coins-c))}<br><span class="note">手数1を使います。手番を終えると、桶とコインは戻せません。</span></div>${a.why?`<p class="warn">${a.why}</p>`:''}`,[{t:'戻る'},a.btn]);}
  if(k==='tub'){const t=p.tubs[+n];if(!t)return;const a=acts({a:'dump',i:+n},'湯を流す');sheet(`${E.TYPES[t.t].n}の桶(${HEATN[t.w]})`,`<div class="row">${img(Art.tub(t.t,t.w),'l')}<div class="eff" style="flex:1">${E.has(p,'kama')?'釜たきがいるので、さめません。':'ラウンドの終わりに、湯加減が1段さめます。'}間欠泉が噴くと、あつい湯に戻ります。</div></div><p class="note">置き場をあけたいときは、湯を流して桶をからにできます(手数は使いません。何ももらえません)。</p>`,[{t:'閉じる'},Object.assign(a.btn,{c:''})]);}}
/* 長押し・観戦中のタップで見る説明 */
function bigCard(im,t,x,cl,who){return`<div class="bc ${cl||''}">${who?`<div class="who">${who}</div>`:''}<div class="n">${t}</div>${img(im)}<p>${x}</p></div>`;}
function showBig(k,who){const c=E.C[k];const B=$('#big');B.className='';B.innerHTML=bigCard(Art.card(k),c.n,c.x,c.at?'at':c.to==='auto'?'df':'',who);}
const hideBig=()=>{const B=$('#big');if(B.classList.contains('tap')||U.hold)return;B.className='hide';};
function peekInfo(s){const v=U.v,[k,n]=s.split(':');let r=null;
  if(k==='flume'&&v.flume[+n]){const t=v.flume[+n],z=E.zone(+n);r=[Art.tub(t,z),E.TYPES[t].n,`湯加減は「${HEATN[z]}」。くむ値段は ${V('c',E.price(v,me(),+n))}<br>手番ごとに1段下へ流れ、安くぬるくなります。`];}
  if(k==='guest'&&v.guests[+n]!=null){const G=E.G[v.guests[+n]];r=[Art.animal(G.a),G.t,`注文 ${G.w.map(w=>E.TYPES[w[0]].n+'('+(w[1]?HEATN[w[1]]:'どれでも')+')').join('、')}<br>${V('c',G.c)}${V('r',G.r)}`];}
  if(k==='staff'&&v.staff[+n])r=[Art.staff(v.staff[+n]),E.S[v.staff[+n]].n,E.S[v.staff[+n]].x];
  if(k==='mystaff'&&me().staff[+n])r=[Art.staff(me().staff[+n]),E.S[me().staff[+n]].n,E.S[me().staff[+n]].x];
  if(k==='bath')r=[Art.bath(n,1),E.TYPES[n].n+'の湯舟',`桶${E.bathTubs(me())}つとコインでつくる。できると、この泉質の桶をどの湯加減の注文にも使える。`];
  if(k==='tub'&&me().tubs[+n]){const t=me().tubs[+n];r=[Art.tub(t.t,t.w),E.TYPES[t.t].n,`湯加減は「${HEATN[t.w]}」`];}
  if(k==='pop')r=[Art.want(v.popular,0),'今日の人気',`${E.TYPES[v.popular].n}を注文した客をもてなすと、${E.TYPES[v.popular].n}1桶につきコイン+1。ラウンドごとに変わります。`];
  if(k==='pile')r=n==='g'?[Art.animal('うさぎ'),'客の山',`残り${v.gdeckN}枚。空いた場所に、手番の終わりに次の客が来ます。`]:[Art.card('yobi'),n==='h'?'知恵札の山':'捨て札',n==='h'?`残り${v.hdeckN}枚。手番のはじめに1枚引きます。`:`使った知恵札が${v.hdisc.length}枚あります。山がなくなると混ぜて山に戻します。`];
  if(k==='foe'){const q=v.players[+n];r=[q.staff[0]?Art.staff(q.staff[0]):Art.bath(q.baths[0]||'a',q.baths.length?1:0),esc(q.name),`${V('c',q.coins)}${V('r',q.rep)} 手札${q.hn}枚<br>湯舟 ${q.baths.length?q.baths.map(t=>E.TYPES[t].n).join('、'):'なし'}<br>桶 ${q.tubs.length?q.tubs.map(t=>E.TYPES[t.t].n+'('+E.TEMP[t.w].s+')').join('、'):'なし'}<br>奉公人 ${q.staff.length?q.staff.map(t=>E.S[t].n).join('、'):'なし'}<br>もてなした客 ${q.guests.length}組`];}
  if(!r)return false;const B=$('#big');B.className='';B.innerHTML=bigCard(...r);return true;}
/* ---- 知恵札を使う ---- */
function cardSheet(k){const c=E.C[k];Snd.play('tap');const mine=myTurn();let why=mine?U.v.card?'知恵札は1手番に1枚までです':'':'あなたの手番ではありません';if(c.to==='auto')why='持っているだけで、妨害されたときに自動で使われます';if(!why&&c.to!=='foe'&&c.to!=='tub'){const r=E.check(U.v,U.seat,{a:'card',id:k});if(!r.ok)why=r.why;}if(!why&&c.to==='tub'&&!me().tubs.length)why='使う桶がありません';if(!why&&c.to==='foe'){const f=foes().map(q=>E.check(U.v,U.seat,{a:'card',id:k,to:q.i,i:0}));if(!f.some(r=>r.ok))why=f[0].why;}
  sheet(c.n,`<div class="row">${img(Art.card(k),'l')}<div class="eff" style="flex:1">${c.x}</div></div>${c.rv?'<p class="note">使うと、選び直せません。</p>':''}${why?`<p class="warn">${why}</p>`:''}`,[{t:'戻る'},...(c.to==='auto'?[]:[{t:c.to==='tub'?'桶を選ぶ':c.to==='foe'?'相手を選ぶ':'使う',c:'main',dis:!!why,f:()=>{if(c.to==='tub'||c.to==='foe'){U.aim={k,msg:c.to==='tub'?'使う桶をタップ':'相手の宿をタップ'};camera('all',true);render();}else send({a:'card',id:k});}}])]);}
function dropCard(k,s){const c=E.C[k],n=+s.split(':')[1],v=U.v;
  if(c.to==='tub'){const t=me().tubs[n];const o=k==='yumomi'?[3,2,1].map(w=>[w,Art.tub(t.t,w),HEATN[w],w===t.w]):E.TK.map(q=>[q,Art.tub(q,t.w),E.TYPES[q].n,q===t.t]);sheet(c.n,`<p>${E.TYPES[t.t].n}(${HEATN[t.w]})を、どれに変えますか?</p><div class="cols">${o.map(([z,u,l,d],i)=>`<button data-o="${i}" ${d?'disabled':''}>${img(u)}${l}</button>`).join('')}</div>`,[{t:'やめる'}]);$$('#sheet [data-o]').forEach(b=>b.onclick=()=>{closeSheet();send({a:'card',id:k,i:n,v:o[+b.dataset.o][0]});});return;}
  if(c.to==='foe'){const q=v.players[n];const r=E.check(v,U.seat,{a:'card',id:k,to:n,i:0});if(!r.ok){bad(r.why);render();return;}
    if(k==='oke'){sheet(c.n,`<p>${esc(q.name)}の桶を1つもらいます。どれにしますか?</p><div class="cols">${q.tubs.map((t,i)=>`<button data-o="${i}">${img(Art.tub(t.t,t.w))}${E.TYPES[t.t].n}</button>`).join('')}</div><p class="note">相手が「魔よけの鈴」を持っていると、ふせがれます。使うと選び直せません。</p>`,[{t:'やめる'}]);$$('#sheet [data-o]').forEach(b=>b.onclick=()=>{closeSheet();send({a:'card',id:k,to:n,i:+b.dataset.o});});return;}
    sheet(c.n,`<div class="row">${img(Art.card(k),'l')}<div class="eff">${esc(q.name)}に使います。${c.x}</div></div><p class="note">相手が「魔よけの鈴」を持っていると、ふせがれます。使うと選び直せません。</p>`,[{t:'やめる'},{t:'使う',c:'main',f:()=>send({a:'card',id:k,to:n})}]);return;}
  const r=E.check(v,U.seat,{a:'card',id:k});if(!r.ok){bad(r.why);return;}if(c.rv)cardSheet(k);else send({a:'card',id:k});}
/* ---- 演出 ---- */
const rc=s=>{const e=$(`[data-s="${s}"]`);return e?e.getBoundingClientRect():null;};
async function fly(from,to,u,o={}){if(Opt.lite||!from||!to){return;}const z=o.size||54,i=document.createElement('img');i.src=u;i.style.cssText=`position:absolute;left:0;top:0;width:${z}px;height:${z}px`;$('#fly').append(i);const a=[from.left+from.width/2-z/2,from.top+from.height/2-z/2],b=[to.left+to.width/2-z/2,to.top+to.height/2-z/2],m=[(a[0]+b[0])/2,Math.min(a[1],b[1])-34];
  const an=i.animate([{transform:`translate(${a[0]}px,${a[1]}px) scale(1)`},{transform:`translate(${m[0]}px,${m[1]}px) scale(1.25)`,offset:.5},{transform:`translate(${b[0]}px,${b[1]}px) scale(.8)`}],{duration:Math.max(1,(o.ms||430)*spd()),easing:'ease-in-out'});await Promise.race([an.finished.catch(()=>{}),new Promise(f=>setTimeout(f,(o.ms||430)*spd()+200))]);i.remove();}
function pop(at,ic,txt){const r=rc(at);if(!r||Opt.lite)return;const d=document.createElement('div');d.className='pl';d.innerHTML=(ic?`<span class="val" style="font-size:27px">${img(ic)}${txt}</span>`:txt);d.style.left=r.left+r.width/2-24+'px';d.style.top=r.top+'px';$('#fly').append(d);const a=d.animate([{transform:'translateY(6px) scale(.6)',opacity:0},{transform:'translateY(-14px) scale(1.15)',opacity:1,offset:.25},{transform:'translateY(-40px)',opacity:0}],{duration:1100*Math.max(.4,spd())});a.onfinish=()=>d.remove();setTimeout(()=>d.remove(),1400);}
async function band(t,s,cl,ms=1050){const c=$('#cut');c.className='';c.innerHTML=`<div class="band ${cl||''}">${t}${s?`<small>${s}</small>`:''}</div>`;await wait(ms);c.className='hide';}
let RP=null;async function rpLine(h,ms=620){if(!RP){const c=$('#cut');c.className='';c.innerHTML=`<div class="rp"><h3>ラウンド${U.v.round}の終わり</h3></div>`;RP=c.firstChild;}const d=document.createElement('div');d.innerHTML=h;RP.append(d);Snd.play('tap');await wait(ms);}
const nm=i=>U.v.players[i]?U.v.players[i].name:'';
function addLog(i,t){U.log.push({i,t});if(U.log.length>400)U.log.shift();}
/* 出来事を1つずつ見せて、表示中の状態に反映する */
async function playEv(e,F){const v=U.v,p=v.players[e.p],who=e.p!=null?nm(e.p):'',mine=e.p===U.seat;
  switch(e.e){
  case'scoop':{Snd.play('scoop');addLog(e.p,`${who}が${E.TYPES[e.t].n}(${HEATN[e.w]})をくんだ(コイン−${e.c})`);const a=rc('flume:'+e.i),b=mine?(($$('.tubs .e')[0]||{getBoundingClientRect:()=>rc('tubs:'+e.p)}).getBoundingClientRect()):rc('tubs:'+e.p);v.flume[e.i]=null;v.ap--;render();await fly(a,b,Art.tub(e.t,e.w),{size:mine?62:48,ms:mine?330:520});p.coins-=e.c;p.tubs.push({t:e.t,w:e.w});render();if(e.c)pop('coin:'+e.p,Art.coin(),'−'+e.c);if(!mine)await wait(220);break;}
  case'serve':{const G=E.G[e.g];addLog(e.p,`${who}が${G.t}をもてなした(コイン+${e.coin}、評判+${e.rep})`);if(!mine)await focusObj('guest:'+e.i);Snd.play('pour');const a=rc('tubs:'+e.p),b=rc('guest:'+e.i);await Promise.all(e.used.map((t,k)=>wait(k*90).then(()=>fly(a,b,Art.tub(t.t,t.w),{size:48}))));Snd.play('coin');v.guests[e.i]=null;v.ap--;e.used.forEach(t=>{const k=p.tubs.findIndex(q=>q.t===t.t&&q.w===t.w);if(k>=0)p.tubs.splice(k,1);});p.guests.push(e.g);
    render();fly(b,rc('coin:'+e.p),Art.coin(),{size:34});if(e.rep){fly(b,rc('rep:'+e.p),Art.rep(),{size:34,ms:560});}await fly(b,mine?rc('own'):rc('foe:'+e.p),Art.animal(G.a),{size:70,ms:520});p.coins+=e.coin;p.rep+=e.rep;render();pop('coin:'+e.p,Art.coin(),'+'+e.coin);if(e.rep){Snd.play('rep');pop('rep:'+e.p,Art.rep(),'+'+e.rep);}buzz(mine?20:0);await wait(mine?260:480);break;}
  case'build':{addLog(e.p,`${who}が${E.TYPES[e.t].n}の湯舟をつくった(コイン−${e.c})`);Snd.play('build');v.ap--;p.coins-=e.c;e.used.forEach(t=>{const k=p.tubs.findIndex(q=>q.t===t.t&&q.w===t.w);if(k>=0)p.tubs.splice(k,1);});p.baths.push(e.t);render();burst(rc(mine?'bath:'+e.t:'baths:'+e.p),'#fff',26);buzz(mine?[15,60,15,60,25]:0);const d=p.baths.length,g=v.cfg.baths;await band(`${E.TYPES[e.t].n}の湯舟が完成`,`${esc(who)} 湯舟 ${d}/${g}`,d>=g-1?'red':'',1150);break;}
  case'hire':{const S=E.S[e.id];addLog(e.p,`${who}が${S.n}を雇った(コイン${e.c<0?'+':'−'}${Math.abs(e.c)}${e.out?'、'+E.S[e.out].n+'と入れ替え':''})`);Snd.play('hire');const a=rc('staff:'+e.i);if(!mine){U.hold=true;$('#big').className='';$('#big').innerHTML=bigCard(Art.staff(e.id),S.n,S.x,'',`${esc(who)}が${e.out?E.S[e.out].n+'と入れ替え':'雇いました'}`);await wait(1050);U.hold=false;$('#big').className='hide';}v.staff.splice(e.i,1);v.staff.push(null);v.hired=true;if(e.id==='waka')v.ap++;if(e.out==='waka')v.ap=Math.max(0,v.ap-1);if(e.out)p.staff.splice(p.staff.indexOf(e.out),1);p.coins-=e.c;render();slideStaff(e.i);await fly(a,rc(mine?'staffs:'+e.p:'foe:'+e.p),Art.staff(e.id),{size:56});p.staff.push(e.id);render();await wait(120);break;}
  case'till':addLog(e.p,`${who}が帳場に立った(コイン+${e.c})`);Snd.play('coin');v.ap--;p.coins+=e.c;render();pop('coin:'+e.p,Art.coin(),'+'+e.c);await wait(mine?120:330);break;
  case'dump':addLog(e.p,`${who}が${E.TYPES[e.t].n}の桶をからにした`);Snd.play('pour');break;
  case'undo':Snd.play('tap');addLog(e.p,`${who}が選び直した`);break;
  case'card':{const c=E.C[e.id];const to=e.to!=null?nm(e.to):'';addLog(e.p,`${who}が知恵札「${c.n}」を使った${to?`(相手 ${to})`:''}`);Snd.play('card');if(p.hand){const k=p.hand.indexOf(e.id);if(k>=0)p.hand.splice(k,1);}p.hn--;v.hdisc.push(e.id);v.card=true;render();U.hold=true;showBig(e.id,esc(who)+(to?` → ${esc(to)}`:''));await wait(mine?620:1350);U.hold=false;$('#big').className='hide';if(e.id==='suke'){v.ap++;}if(e.id==='heso'||e.id==='seki'){const g=e.id==='heso'?3:2;if(e.id==='seki')v.stop=e.p;p.coins+=g;pop('coin:'+e.p,Art.coin(),'+'+g);Snd.play('coin');}render();break;}
  case'block':{const q=v.players[e.p];addLog(e.p,`${who}が魔よけの鈴でふせいだ`);Snd.play('bell');if(q.hand){const k=q.hand.indexOf('suzu');if(k>=0)q.hand.splice(k,1);}q.hn--;v.hdisc.push('suzu');render();buzz(30);await band('魔よけの鈴','「'+E.C[e.id].n+'」をふせいだ','',1200);break;}
  case'steal':{Snd.play('hit');const q=v.players[e.to],a=rc('tubs:'+e.to),b=rc('tubs:'+e.p);const k=q.tubs.findIndex(t=>t.t===e.t&&t.w===e.w);if(k>=0)q.tubs.splice(k,1);render();await fly(a,b,Art.tub(e.t,e.w),{size:58,ms:640});p.tubs.push({t:e.t,w:e.w});render();addLog(e.p,`${nm(e.to)}の${E.TYPES[e.t].n}の桶が${who}に移った`);if(e.to===U.seat)buzz([40,40,40]);break;}
  case'harm':{Snd.play('hit');const q=v.players[e.to];if(e.rep){q.rep-=e.rep;pop('rep:'+e.to,Art.rep(),'−'+e.rep);}if(e.coin){q.coins-=e.coin;const a=rc('coin:'+e.to),b=rc('coin:'+e.p);fly(a,b,Art.coin(),{size:40});p.coins+=e.coin;pop('coin:'+e.to,Art.coin(),'−'+e.coin);}render();if(e.to===U.seat)buzz([40,40,40]);await wait(700);break;}
  case'guests':v.guests=e.now.slice();render();Snd.play('turn');await wait(420);break;
  case'arrive':{for(const k of e.at)v.guests[k]=F.at&&F.at[k]!=null?F.at[k]:v.guests[k];v.staff=F.staff||v.staff;render();if(e.st<E.STAFFS)slideStaff(e.st);break;}
  case'flow':{Snd.play('flow');for(let k=0;k<e.n;k++){v.flume.pop();v.flume.unshift(e.inn[k]);}v.next=e.next||v.next;render();if(!Opt.lite)$$('.slot img:first-child').forEach((m,i)=>m.animate([{transform:e.n>2?'translateY(-102px)':'translateX(-96px)'},{transform:'none'}],{duration:Math.max(1,520*spd()),easing:'cubic-bezier(.4,0,.3,1)'}));await wait(e.n>2?560:480);break;}
  case'stopped':v.stop=-1;addLog(null,'せき止めで、樋の湯は流れなかった');await wait(200);break;
  case'judge':if(e.w)break;await rpLine('勝利の判定 — まだ、だれも届いていません',700);break;
  case'geyser':{RP=null;$('#cut').className='hide';addLog(null,'間欠泉が噴いた。宿の桶がぜんぶ「あつい」に戻った');Snd.play('geyser');buzz([30,40,60,40,200]);geyserFx();await wait(500);v.players.forEach(q=>q.tubs.forEach(t=>t.w=3));render();if(!Opt.lite)$('#stage').animate([0,1,2,3,4,5,6,7].map(i=>({transform:`translate(${i%2?7:-7}px,${i%3?4:-4}px)`})).concat({transform:'none'}),{duration:Math.max(1,900*spd())});await band('間欠泉が噴いた!','宿の桶が、ぜんぶ「あつい」に戻ります','red',1700);break;}
  case'cool':addLog(null,'宿の桶が1段さめた');Snd.play('cool');v.players.forEach(q=>{if(!E.has(q,'kama'))q.tubs.forEach(t=>t.w=Math.max(1,t.w-1));});render();await rpLine(`${img(Art.tub('o',1))}宿の桶が、1段さめました`);break;
  case'pop':addLog(null,`今日の人気が${E.TYPES[e.t].n}に変わった`);v.popular=e.t;render();await rpLine(`${img(Art.want(e.t,0))}今日の人気が「${E.TYPES[e.t].n}」に変わりました`);break;
  case'leave':{const g=E.G[e.g];addLog(null,`${g.t}が帰り、新しい客が来た`);await rpLine(`${img(Art.animal(g.a))}${g.t}が帰り、新しい客が来ました`,850);v.guests=F.guests||v.guests;break;}
  case'sleave':{if(e.id){addLog(null,`奉公人の${E.S[e.id].n}が去り、新しい人が来た`);await rpLine(`${img(Art.staff(e.id))}${E.S[e.id].n}が去り、新しい奉公人が来ました`,850);}v.staff=e.now.slice();render();slideStaff(0);break;}
  case'round':{RP=null;$('#cut').className='hide';v.round=e.r;v.popular=e.pop;U.log.push({r:e.r});render();Snd.play('round');const last=v.cfg.rounds-e.r;await band(`第${e.r}ラウンド`,(E.tide(v)?'満ち潮。樋の下流2マスはくめません':E.geyserIn(v)===0?'このラウンドの終わりに、間欠泉が噴きます':last===0?'最後のラウンドです':`今日の人気は${E.TYPES[e.pop].n}`),'',1250);U.hooks.music&&U.hooks.music();break;}
  case'turn':{v.idx=(e.p-v.first+v.players.length)%v.players.length;v.ap=E.apMax(p);v.card=false;v.hired=false;if(v.stop===e.p)v.stop=-1;U.peek='';U.sel=null;U.aim=null;const c=mine?'mine':'all';if(!U.cam||U.cam.k!==c)camera(c,true);render();if(mine){Snd.play('turn');buzz(35);if(e.got)fly(rc('pile:h'),$('#hand').getBoundingClientRect(),Art.card('yobi'),{size:44});await band('あなたの手番',`手数${v.ap}`,'',750);}else await wait(260);break;}
  case'end':break;}}
/* k番目から右の奉公人が、右どなりから滑ってくる */
function slideStaff(k){if(Opt.lite)return;for(let i=k;i<E.STAFFS;i++){const n=$(`.stf[data-s="staff:${i}"]:not(.emp)`);if(n)n.animate([{transform:'translateX(118px)',opacity:i===E.STAFFS-1?0:1},{transform:'none',opacity:1}],{duration:Math.max(1,380*spd()),easing:'cubic-bezier(.3,.8,.3,1)'});}}
async function focusObj(){}
async function pump(){if(U.busy)return;U.busy=true;while(U.q.length){const m=U.q.shift();const quick=U.q.length>7;
    if(m.v&&U.v&&m.ev&&m.ev.length&&!quick){const F={at:null,staff:null,guests:m.v.guests};const lv=m.ev.find(e=>e.e==='leave');/* 客の入れかえが先にある手番の終わりでは、帰る前の並びに戻して見せる */
      F.at=lv?[lv.g,...m.v.guests.slice(0,-1)]:m.v.guests;const sl=m.ev.find(e=>e.e==='sleave');F.staff=sl?[sl.id,...sl.now.slice(0,-1)]:m.v.staff.slice();const fl=m.ev.filter(e=>e.e==='flow');if(fl.length)fl[fl.length-1].next=m.v.next;
      panel();for(const e of m.ev){if(U.out)break;try{await playEv(e,F);}catch(x){console.error(x);}}}
    if(U.out)break;U.v=m.v;if(m.log)U.log=m.log;$('#cut').className='hide';RP=null;}
  U.busy=false;U.waiting=false;if(U.out||!U.v)return;render();U.hooks.idle&&U.hooks.idle();}
function receive(v,ev){U.q.push({v,ev});pump();}
/* ---- 湯けむりと雪 ---- */
const Fx=(()=>{let c,x,w,h,P=[],raf=0,last=0,map=0,mode='home';const N=()=>innerWidth<700?26:44;
  function size(){c=$('#fx');const d=Math.min(1.5,devicePixelRatio||1);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);}
  function amb(){const s=mode==='home'||mode==='setup'||mode==='result';if(P.filter(p=>p.a).length<N()){if(map===0&&s)P.push({a:1,t:0,k:'snow',x:Math.random()*w,y:-8,vx:-6+Math.random()*12,vy:22+Math.random()*28,r:1+Math.random()*2.2,l:22});else P.push({a:1,t:0,k:'st',x:s?Math.random()*w:steamX(),y:s?h*(.55+Math.random()*.4):steamY(),vx:-5+Math.random()*10,vy:-14-Math.random()*16,r:12+Math.random()*18,l:4+Math.random()*3});}}
  let fr=null,ft=0;const flr=()=>{if(performance.now()-ft>700){ft=performance.now();fr=rc('flumebox');}return fr||{left:0,top:0,width:w,height:h};};const steamX=()=>flr().left+Math.random()*flr().width,steamY=()=>flr().top+flr().height*(.15+Math.random()*.45);
  function tick(t){raf=requestAnimationFrame(tick);if(t-last<30)return;const dt=Math.min(.06,(t-last)/1000);last=t;if(document.hidden||Opt.lite){if(P.length){P=[];x.clearRect(0,0,w,h);}return;}amb();x.clearRect(0,0,w,h);
    P=P.filter(p=>{p.t+=dt;if(p.t>p.l||p.y>h+30)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.g)p.vy+=p.g*dt;const q=p.t/p.l;if(p.k==='snow'){x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(p.x+Math.sin(p.t*1.4+p.r)*7,p.y,p.r,0,7);x.fill();}else if(p.k==='st'){const r=p.r*(1+q*1.4),g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,r),o=(mode==='game'?.11:.16)*Math.sin(Math.PI*q)*(p.o||1);g.addColorStop(0,`rgba(255,255,255,${o})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(p.x-r,p.y-r,r*2,r*2);}else{x.globalAlpha=1-q;x.fillStyle=p.c;x.beginPath();if(p.k==='conf')x.fillRect(p.x,p.y,p.r*1.6,p.r);else{x.arc(p.x,p.y,p.r,0,7);x.fill();}x.globalAlpha=1;}return true;});}
  return{start(){size();addEventListener('resize',size);raf=requestAnimationFrame(tick);},set(m,k){map=k;if(m!==mode){mode=m;P=P.filter(p=>!p.a);}},add:p=>{if(!Opt.lite&&P.length<420)P.push(p);},get w(){return w;},get h(){return h;}};})();
function burst(r,c,n){if(!r)return;for(let i=0;i<n;i++){const a=Math.random()*6.3,s=40+Math.random()*130;Fx.add({t:0,k:'dot',c,x:r.left+r.width/2,y:r.top+r.height/2,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,g:260,r:2+Math.random()*3,l:.6+Math.random()*.4});}}
function geyserFx(){const r=rc('flumebox');if(!r)return;const X=r.left+r.width/2,Y=r.top+20;for(let i=0;i<150;i++)setTimeout(()=>{Fx.add({t:0,k:'dot',c:['#e9fbff','#a9dde6','#fff'][i%3],x:X+Math.random()*26-13,y:Y,vx:(Math.random()-.5)*230,vy:-330-Math.random()*330,g:640,r:2+Math.random()*4.5,l:1.5});if(i%3===0)Fx.add({t:0,k:'st',o:4,x:X+Math.random()*90-45,y:Y-Math.random()*170,vx:(Math.random()-.5)*60,vy:-50,r:36,l:2.2});},i*8*spd());}
function confetti(){for(let i=0;i<110;i++)Fx.add({t:0,k:'conf',c:['#c4452d','#eeb045','#f4e9d2','#3f8fb5','#4b8a57'][i%5],x:Math.random()*Fx.w,y:-20-Math.random()*Fx.h*.6,vx:-20+Math.random()*40,vy:90+Math.random()*90,g:20,r:4+Math.random()*4,l:6});}
