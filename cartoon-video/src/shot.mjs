// node src/shot.mjs still out.jpg t1 t2 ...      -> contact sheet stills
// node src/shot.mjs frames <dir> <from> <to> [step] -> frame range
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');const root=path.resolve(import.meta.dirname,'..');
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404).end();return}r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:540,height:960}});
p.on('console',m=>{if(['error'].includes(m.type()))console.log('!',m.text())});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.waitForFunction('window.ready',null,{timeout:90000});
const grab=async(t,f,q)=>{const d=await p.evaluate(([t,q])=>{renderAt(t);return document.getElementById('out').toDataURL('image/jpeg',q)},[t,q]);fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'))};
const [mode,dir,...a]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});const t0=Date.now();let n=0;
if(mode==='still')for(const t of a){await grab(+t,`${dir}/s_${(+t).toFixed(2).padStart(5,'0')}.jpg`,.9);n++}
else for(let i=+a[0];i<+a[1];i+=+(a[2]||1)){const f=`${dir}/${String(i).padStart(5,'0')}.jpg`;if(!fs.existsSync(f))await grab(i/30,f,.94);n++}
console.log(n,'frames',((Date.now()-t0)/n).toFixed(0),'ms each');await b.close();srv.close();
