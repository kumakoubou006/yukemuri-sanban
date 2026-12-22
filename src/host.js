/* ゲームの進行役。ひとり用でもオンラインのホストでも同じものを使う */
class Host{
  constructor(o){this.emit=o.emit;this.online=!!o.online;this.speed=o.speed||(()=>1);this.dead=false;this.timers=new Set();this.key='';this.ver=(o.st&&o.st.ver)||1;
    if(o.st)this.st=o.st;else{this.st=E.newGame(o.cfg,o.seats,crypto.getRandomValues(new Int32Array(1))[0]);this.first=E.begin(this.st);}}
  after(ms,f){const t=setTimeout(()=>{this.timers.delete(t);if(!this.dead)f();},ms);this.timers.add(t);return t;}
  stop(){this.dead=true;for(const t of this.timers)clearTimeout(t);}
  push(ev){this.st.ver=++this.ver;this.emit({k:'up',ev},this.st);}
  start(){this.push(this.first||[]);}
  sync(){this.st.ver=++this.ver;this.emit({k:'sync'},this.st);}
  /* 画面の演出が終わったら呼ばれる。CPUの番なら1手進める */
  ready(){const s=this.st;if(this.dead||s.phase!=='play')return;const key=s.ver+'';if(this.key===key)return;this.key=key;const i=E.cur(s),p=s.players[i];
    if(p.type==='cpu'||p.away)this.after((420+Math.random()*350)*this.speed(),()=>{if(this.key===key&&(p.type==='cpu'||p.away))this.auto();});
    else if(this.online){const t=s.ver;this.after(90000,()=>{if(s.ver===t)this.auto(true);});}}
  auto(all){const s=this.st,i=E.cur(s);let a;try{a=E.cpu(s,i);}catch(e){console.error(e);a={a:'end'};}this.input(i,all?{a:'end'}:a);}
  input(i,a){if(this.dead||!a||typeof a!=='object')return{ok:false,why:'できない操作です'};let r;try{r=E.act(this.st,i,a);}catch(e){console.error(e);return{ok:false,why:'できない操作です'};}if(r.ok)this.push(r.ev);return r;}
  away(i,v){const p=this.st.players[i];if(!p||p.away===v)return;p.away=v;if(v&&!p.persona)p.persona=E.rollPersona(Math.random());this.key='';this.sync();}
}
