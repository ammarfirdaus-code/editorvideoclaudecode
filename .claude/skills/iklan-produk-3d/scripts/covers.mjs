import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';import path from 'path';
const root=process.cwd();
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end();}const ext=path.extname(f);r.writeHead(200,{'Content-Type':ext=='.mjs'||ext=='.js'?'text/javascript':ext=='.html'?'text/html':ext=='.png'?'image/png':ext=='.pdf'?'application/pdf':'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8765);
const exe=process.env.LOCALAPPDATA+'/ms-playwright/chromium-1148/chrome-win/chrome.exe';
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});const p=await b.newPage();
await p.goto('http://localhost:8765/covers.html');await p.waitForFunction('window.ready');
for(let i=0;i<11;i++){const n=String(i).padStart(2,'0');
 const [u,np]=await p.evaluate(([n])=>render('/pdf/'+n+'.pdf',1,2),[n]);fs.writeFileSync('covers/'+n+'.png',Buffer.from(u.split(',')[1],'base64'));
 const [u2]=await p.evaluate(([n])=>render('/pdf/'+n+'.pdf',4,2),[n]);fs.writeFileSync('covers/'+n+'_p4.png',Buffer.from(u2.split(',')[1],'base64'));
 console.log(n,np);}
await b.close();srv.close();
