import {chromium} from 'playwright-core';import fs from 'fs';
const svg=fs.readFileSync('wordmark_raw.svg','utf8');
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const p=await b.newPage();
await p.setContent(svg);const bb=await p.evaluate(()=>{const g=document.querySelector('svg').firstElementChild.getBBox?null:null;const r=[...document.querySelector('svg').children].map(e=>e.getBBox());let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const e of document.querySelector('svg').children){const m=e.getCTM();const bx=e.getBBox();const pts=[[bx.x,bx.y],[bx.x+bx.width,bx.y+bx.height]].map(([x,y])=>{const pt=new DOMPoint(x,y).matrixTransform(m);return[pt.x,pt.y]});for(const[x,y]of pts){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}return[x0,y0,x1,y1]});
console.log(bb);const [x0,y0,x1,y1]=bb.map(v=>Math.round(v));const pad=4;
const out=svg.replace('viewBox="0 0 3379 1000" width="3379" height="1000"',`viewBox="${x0-pad} ${y0-pad} ${x1-x0+2*pad} ${y1-y0+2*pad}" width="${x1-x0+2*pad}" height="${y1-y0+2*pad}"`);
fs.writeFileSync('wordmark.svg',out);await b.close();
