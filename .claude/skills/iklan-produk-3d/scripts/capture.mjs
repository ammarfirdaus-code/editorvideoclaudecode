import {chromium} from 'playwright-core';import fs from 'fs';import http from 'http';import path from 'path';
const root=process.cwd();const types={'.mjs':'text/javascript','.js':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.json':'application/json','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8767);
const [spec,outDir='frames']=process.argv.slice(2);fs.mkdirSync(outDir,{recursive:true});
let list=[];for(const part of spec.split(',')){const [a,b]=part.split('-').map(Number);for(let i=a;i<=(b??a);i++)list.push(i);}
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-angle=d3d11','--enable-gpu-rasterization','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('PAGE',m.type(),m.text())});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8767/film.html'+(process.env.MODE?'?mode='+process.env.MODE:''));await p.waitForFunction('window.READY===true',null,{timeout:120000});
const t0=Date.now();
for(const f of list){await p.evaluate(f=>window.renderFrame(f),f);await p.screenshot({path:`${outDir}/${String(f).padStart(4,'0')}.jpg`,type:'jpeg',quality:94,clip:{x:0,y:0,width:1920,height:1080}});if(f%50===0)console.log('frame',f,((Date.now()-t0)/1000).toFixed(0)+'s');}
console.log('done',list.length,((Date.now()-t0)/1000).toFixed(1)+'s');await b.close();srv.close();
