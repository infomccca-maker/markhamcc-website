// Builds the whole site in a temporary folder for each Ramadan Connect 2027 status, so no page can invite
// registration after the event is closed or completed. The project's own data and dist are never touched.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';
const run=promisify(execFile),site='https://rc2027.markhamcc.ca/';
const expected={Open:'Registration Now Open',Closed:'Registration closed',Completed:'Past event','Coming Soon':'Registration opening soon',unverified:'Details to be confirmed'};
const surfaces=['index.html','events.html','ramadan.html','impact.html'];
await Promise.all(Object.entries(expected).map(async([status,label])=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mcc-status-'));
 try{
  for(const item of ['scripts','src','data','lib','functions','README.md','index.html','contact.html','donate.html','ramadan.html','mcc-logo.png'])if(fs.existsSync(item))await fs.promises.cp(item,path.join(tmp,item),{recursive:true});
  const file=path.join(tmp,'data/programs.json'),data=JSON.parse(fs.readFileSync(file,'utf8'));
  data.records.find(r=>r.id==='ramadan-2027').status=status==='unverified'?null:status;fs.writeFileSync(file,JSON.stringify(data));
  await run(process.execPath,['scripts/build.mjs'],{cwd:tmp});
  const dist=path.join(tmp,'dist'),pages=fs.readdirSync(dist,{recursive:true}).filter(f=>f.endsWith('.html'));
  const read=f=>fs.readFileSync(path.join(dist,f),'utf8');
  for(const f of surfaces)assert.ok(read(f).includes(label),`${status}: ${f} should say "${label}"`);
  for(const f of pages){const html=read(f);if(status==='Open')continue;
   assert.ok(!html.includes(`href="${site}"`),`${status}: ${f} still links to registration`);
   assert.ok(!/Registration Now Open|Register Now/.test(html),`${status}: ${f} still invites registration`);}
  if(status==='Open')for(const f of ['index.html','events.html','ramadan.html','ramadan-2027.html','ramadan-connect/2027/index.html'])assert.ok(read(f).includes(`href="${site}"`),f);
  await run(process.execPath,['scripts/check.mjs'],{cwd:tmp});
 }finally{fs.rmSync(tmp,{recursive:true,force:true})}
}));
console.log('PASS: Open, Closed, Completed, Coming Soon and unverified builds agree on every page; permanent and older addresses kept.');
