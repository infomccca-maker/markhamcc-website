import {handleContact} from '../lib/contact-service.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
// Local only. Mirrors Cloudflare Pages: extensionless pages, .html redirects and the security headers in dist/_headers.
const root=path.resolve('dist'),port=Number(process.env.PORT)||4173;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'};
const headers=Object.fromEntries(fs.readFileSync(path.join(root,'_headers'),'utf8').split('\n').slice(1).map(l=>l.trim()).filter(Boolean).map(l=>[l.slice(0,l.indexOf(':')),l.slice(l.indexOf(':')+1).trim()]));
const isFile=file=>fs.existsSync(file)&&fs.statSync(file).isFile();
http.createServer(async(req,res)=>{
 const send=(status,file)=>{res.writeHead(status,{...headers,'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file))};
 let url;try{url=new URL(req.url,'http://localhost');url.path=decodeURIComponent(url.pathname)}catch{res.writeHead(400).end();return}
 if(url.pathname==='/api/contact'){const response=await handleContact(new Request(`http://127.0.0.1:${port}/api/contact`,{method:req.method}),{});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());return}
 const redirect=to=>res.writeHead(308,{Location:to+url.search}).end();
 const file=path.resolve(root,'.'+url.path);
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 if(url.pathname.endsWith('.html')&&isFile(file)){redirect(url.pathname.replace(/index\.html$/,'').replace(/\.html$/,''));return}
 // A page such as seniors-in-bloom.html takes priority over a folder with the same name.
 if(!url.pathname.endsWith('/')&&isFile(file+'.html')){send(200,file+'.html');return}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory()){if(!url.pathname.endsWith('/')){redirect(url.pathname+'/');return}if(isFile(path.join(file,'index.html'))){send(200,path.join(file,'index.html'));return}}
 if(isFile(file)){send(200,file);return}
 if(isFile(file+'.html')){send(200,file+'.html');return}
 send(404,path.join(root,'404.html'));
}).listen(port,'127.0.0.1',()=>console.log(`Local preview: http://127.0.0.1:${port}`));
