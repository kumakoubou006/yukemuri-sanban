/* 共有画像 ogp.png (1200×630) を作る */
const L=require('../test/lib.js'),fs=require('fs'),path=require('path');(async()=>{const s=L.serve(8131),b=await L.pw.chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});await p.goto('http://127.0.0.1:8131/');await p.waitForFunction(()=>document.body.dataset.ready==='1');
const u=await p.evaluate(async()=>{const c=Art.cv(1200,630),x=c.getContext('2d');Art.scene(c,1200,630,0,{hz:.6,mx:.9,my:.16});const im=u=>new Promise(f=>{const i=new Image();i.onload=()=>f(i);i.src=u;});const l=Art.cv(1240,808);Art.logo(l,430,280);x.drawImage(l,290,8,620,404);
 let k=0;for(const a of['くま','きつね','うさぎ','かえる','つる'])x.drawImage(await im(Art.animal(a)),94+k++*212,418,164,164);k=0;for(const t of E.TK)x.drawImage(await im(Art.tub(t,3)),190+k++*212,500,104,104);
 x.font='400 33px YDisp';x.textAlign='center';x.lineJoin='round';x.strokeStyle='#14182c';x.lineWidth=9;x.strokeText('湯は流れるほど、安く、ぬるくなる。',600,404);x.fillStyle='#fff';x.fillText('湯は流れるほど、安く、ぬるくなる。',600,404);return c.toDataURL('image/png');});
fs.writeFileSync(path.join(__dirname,'../ogp.png'),Buffer.from(u.split(',')[1],'base64'));await b.close();s.close();})();
