const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
let pw;try{pw=require('playwright');}catch(e){pw=require('/opt/npm-tools/node_modules/playwright');}exports.pw=pw;
exports.serve=port=>http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html;charset=utf-8':f.endsWith('.js')?'text/javascript;charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(port,'127.0.0.1');
/* 待ち時間を縮める */
exports.turbo=k=>`(()=>{const s=window.setTimeout;window.setTimeout=(f,m,...a)=>s(f,(m||0)<25000?(m||0)/${k}:m,...a);})()`;
