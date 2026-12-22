/* CPUどうしの自動対戦: node tools/sim.js 回数 人数 マップ '{"rep":20}' */
const E=require('../src/engine.js');const N=+process.argv[2]||400,P=+process.argv[3]||4,M=+process.argv[4]||0,O=JSON.parse(process.argv[5]||'{}');
const way={},per={bath:[0,0],rep:[0,0],coin:[0,0]},seat=Array(P).fill(0),rounds=[],use={},staff={},guests=Array(24).fill(0),lead=[],by={};let stuck=0,pay={},block=0;
for(let g=0;g<N;g++){const K=['bath','rep','coin'];const seats=[...Array(P)].map((_,i)=>({name:'C'+i,type:'cpu',persona:K[Math.floor(Math.random()*3)]}));
 const s=E.newGame(Object.assign({map:M},O),seats,(Math.random()*2**31)|0);E.begin(s);let k=0;
 while(s.phase==='play'){if(++k>4000){stuck++;break;}const i=E.cur(s),a=E.cpu(s,i),r=E.act(s,i,a);if(!r.ok){console.log('NG',a,r.why);process.exit(1);}for(const e of r.ev){if(e.e==='card')use[e.id]=(use[e.id]||0)+1;if(e.e==='block'){use.suzu=(use.suzu||0)+1;}if(e.e==='hire')staff[e.id]=(staff[e.id]||0)+1;if(e.e==='serve')guests[e.g]++;pay[e.e]=(pay[e.e]||0)+1;}}
 if(s.phase!=='end')continue;way[s.win.way]=(way[s.win.way]||0)+1;s.players.forEach(p=>{per[p.persona][1]++;});per[s.players[s.win.p].persona][0]++;seat[(s.win.p-s.first+P)%P]++;rounds.push(s.round);const sc=s.ranking.map(i=>E.score(s,s.players[i]));lead.push(sc[0]-sc[1]);}
const pc=(a,b)=>(100*a/b).toFixed(0)+'%',avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
console.log(`${N}戦 ${P}人 ${E.MAPS[M].n}`,'勝ち方',Object.fromEntries(Object.entries(way).map(([k,v])=>[k,pc(v,N)])),'性格別勝率',Object.fromEntries(Object.entries(per).map(([k,v])=>[k,pc(v[0],v[1])])),'番手',seat.map(x=>pc(x,N)).join(' '));
console.log('ラウンド 平均',avg(rounds),'最短',Math.min(...rounds),'最長',Math.max(...rounds),'1位と2位の差',avg(lead),'停止',stuck);
if(process.argv[6]){console.log('札/戦',Object.fromEntries(Object.entries(use).map(([k,v])=>[k,+(v/N).toFixed(2)])));console.log('奉公人/戦',Object.fromEntries(Object.entries(staff).map(([k,v])=>[k,+(v/N).toFixed(2)])));console.log('客/戦',guests.map((x,i)=>i+':'+(x/N).toFixed(2)).join(' '));console.log('操作/戦',Object.fromEntries(Object.entries(pay).map(([k,v])=>[k,+(v/N).toFixed(1)])));}
