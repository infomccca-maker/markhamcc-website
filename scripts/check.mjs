import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('dist');let errors=[],links=0;
const files=fs.readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.html'));
for(const f of files){
 const html=fs.readFileSync(path.join(root,f),'utf8');
 for(const requirement of ['<html lang="en">','name="viewport"','name="description"','<h1>','id="main"','<footer>'])if(!html.includes(requirement))errors.push(`${f}: missing ${requirement}`);
 if((html.match(/<h1>/g)||[]).length!==1)errors.push(`${f}: expected one h1`);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);if(new Set(ids).size!==ids.length)errors.push(`${f}: duplicate IDs`);
 const urls=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]);
 for(const m of html.matchAll(/srcset="([^"]+)"/g))urls.push(...m[1].split(',').map(v=>v.trim().split(' ')[0]));
 for(const raw of urls){
  if(/^(https?:|mailto:|tel:)/.test(raw))continue;
  links++;const url=new URL(raw,'http://local/'+f.replaceAll('\\','/'));
  let target=path.join(root,decodeURIComponent(url.pathname));
  if(fs.existsSync(target+'.html'))target+='.html';
  else if(fs.existsSync(target)&&fs.statSync(target).isDirectory())target=path.join(target,'index.html');
  if(/^[^?#]*\.html(?:[?#]|$)/.test(raw))errors.push(`${f}: internal link should use the public address without .html: ${raw}`);
  if(!fs.existsSync(target)){errors.push(`${f}: missing ${raw}`);continue}
  if(url.hash&&!fs.readFileSync(target,'utf8').includes(`id="${decodeURIComponent(url.hash.slice(1))}"`))errors.push(`${f}: missing anchor ${raw}`);
 }
}
// Every page needs its own title, description and an existing share image.
const seen={title:new Map(),description:new Map()};
for(const f of files){
 if(f==='ramadan-2027.html')continue; // Same page as the permanent RC2027 address.
 const html=fs.readFileSync(path.join(root,f),'utf8');
 for(const [kind,pattern] of [['title',/<title>([^<]+)<\/title>/],['description',/name="description" content="([^"]+)"/]]){const value=html.match(pattern)?.[1];if(!value)errors.push(`${f}: missing ${kind}`);else if(seen[kind].has(value))errors.push(`${f}: same ${kind} as ${seen[kind].get(value)}`);else seen[kind].set(value,f)}
 const image=html.match(/property="og:image" content="https:\/\/markhamcc\.ca\/([^"]+)"/)?.[1];if(!image||!fs.existsSync(path.join(root,image)))errors.push(`${f}: share image missing`);
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else console.log(`PASS: ${files.length} pages; ${links} local links/assets checked; metadata, headings and IDs checked.`);
