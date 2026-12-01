import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';import path from 'path';
const root=process.cwd();const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.pdf':'application/pdf','.json':'application/json','.wav':'audio/wav'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8766);
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const p=await b.newPage({viewport:{width:1700,height:1300}});
await p.goto('http://localhost:8766/screens.html');await p.evaluate(()=>window.ready);
for(const id of ['reader','landing','library','phone','tablet'])await p.locator('#'+id).screenshot({path:'screens/'+id+'.png'});
await b.close();srv.close();
