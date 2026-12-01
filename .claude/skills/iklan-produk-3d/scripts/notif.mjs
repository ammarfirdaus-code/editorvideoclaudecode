import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';import path from 'path';
const root=process.cwd();const types={'.html':'text/html','.png':'image/png'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8768);
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const p=await b.newPage({viewport:{width:800,height:1300},deviceScaleFactor:2});
await p.goto('http://localhost:8768/notif.html');await p.evaluate(()=>window.ready);
for(let i=0;i<6;i++)await p.locator('#n'+i).screenshot({path:'notif/n'+i+'.png',omitBackground:true});
await b.close();srv.close();
