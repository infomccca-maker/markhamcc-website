import fs from 'node:fs';
import assert from 'node:assert/strict';
import {loadRecords,registrationState,GENERAL_DONATION_URL} from './program-management.mjs';
import {onRequest} from '../functions/api/contact.js';
import {LEGAL_IDENTITY,NO_TAX_RECEIPTS} from './legal-identity.mjs';
import {NHSP_ACKNOWLEDGEMENT} from './funding-acknowledgement.mjs';
const files=fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'));
const credit='Website developed by Lemonzest Services with support from MCC Volunteers';
let contacts=0,donations=0,canonicals=0;
for(const file of files){
 const html=fs.readFileSync('dist/'+file,'utf8');
 assert.equal(html.split(`<p class="footer-credit">${credit}</p>`).length-1,1,file);
 assert.ok(html.indexOf('class="footer-credit"')>html.indexOf('class="footer-bottom"'),file);
 assert.ok(!/Website by Lemonzest Services/.test(html),file);
 for(const href of ['"/privacy"','"/terms"','"/accessibility"','mailto:info@markhamcc.ca','tel:+14379071700'])assert.ok(html.includes(href),file);
 const canonical=[...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
 assert.equal(canonical.length,file==='404.html'?0:1,file);
 if(canonical.length){assert.ok(canonical[0][1].startsWith('https://markhamcc.ca/'),file);assert.ok(!canonical[0][1].endsWith('.html'),file+' redirecting canonical');assert.ok(html.includes(`property="og:url" content="${canonical[0][1]}"`),file+' mismatched share URL');canonicals++;}
 // Only the owner-opened Ramadan Connect 2027 registration may show an active Register Now button.
  for(const a of html.matchAll(/<a class="button register" href="([^"]+)"/g))assert.equal(a[1],'https://rc2027.markhamcc.ca/',file+' unexpected active registration');
 assert.ok(html.includes(LEGAL_IDENTITY),file+' legal identity');assert.ok(!html.includes('section-label'),file+' editor references');
 const data=html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
 if(file==='404.html')assert.equal(data,undefined);else{const graph=JSON.parse(data)['@graph'];const org=graph.find(n=>n['@type']==='Organization');assert.equal(org['@id'],'https://markhamcc.ca/#organization');assert.equal(org.legalName,'16345051 Canada Association');assert.ok(!('address' in org));assert.ok(!/LocalBusiness|charit/i.test(data),file);assert.equal(graph.some(n=>n['@type']==='BreadcrumbList'),file!=='index.html',file);}
 contacts+=(html.match(/class="button registration-contact"/g)||[]).length;
 for(const a of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g))if(a[1]===GENERAL_DONATION_URL){donations++;assert.match(a[0],/target="_blank"/);assert.match(a[0],/rel="noopener noreferrer"/);}
}
assert.equal(files.length,30);assert.equal(contacts,23); // Eleven program cards, eleven program pages and Aaniin.
// Zeffy opens only from the Donate page, after MCC's status and tax-receipt information.
assert.equal(donations,1);const donate=fs.readFileSync('dist/donate.html','utf8');assert.ok(donate.indexOf(NO_TAX_RECEIPTS)>0&&donate.indexOf(NO_TAX_RECEIPTS)<donate.indexOf(GENERAL_DONATION_URL));assert.equal(canonicals,29);
const records=loadRecords(),rc=records.find(r=>r.id==='ramadan-2027');assert.equal(rc.status,'Open');assert.equal(registrationState(rc).active,true);assert.equal(rc.registrationUrl,'https://rc2027.markhamcc.ca/');
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8'),urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);assert.equal(urls.length,28);assert.equal(new Set(urls).size,28);assert.ok(!sitemap.includes('/404.html'));assert.ok(!sitemap.includes('/ramadan-2027.html'));
assert.ok(urls.every(url=>!url.endsWith('.html')));
assert.ok(urls.includes('https://markhamcc.ca/contact'));
assert.ok(urls.includes('https://markhamcc.ca/ramadan-connect/2027/'));
for(const file of ['index.html','about.html','impact.html','seniors-in-bloom.html'])assert.ok(fs.readFileSync('dist/'+file,'utf8').replaceAll('&#39;',"'").includes(NHSP_ACKNOWLEDGEMENT),file+' funding scope');
assert.ok(fs.readFileSync('dist/about.html','utf8').includes('about-earliest-community'), 'Approved About photo retained in both build modes');
const read=name=>fs.readFileSync('dist/'+name,'utf8');
// One Ramadan item in the main menu, leading to MCC's own page; the archive stays reachable.
for(const f of files){const menu=read(f).match(/<nav id="navigation"[\s\S]*?<\/nav>/)[0];assert.deepEqual([...menu.matchAll(/href="([^"]*ramadan[^"]*)"/g)].map(m=>m[1]),['/ramadan-connect/2027/'],f);assert.ok(!menu.includes('rc2027.markhamcc.ca'),f);}
for(const year of ['','-2024','-2025','-2026'])assert.ok(read('ramadan-connect/2027/index.html').includes(`href="/ramadan${year}"`));
// Roles and facts that must stay accurate.
const scouts=read('1st-ism-scouts.html');assert.ok(scouts.includes('ISM runs 1st ISM Scouts')&&scouts.includes('MCC helped establish'));assert.ok(!/Scouts Canada|police check|screened|certified leader/i.test(scouts));
assert.ok(read('soccer.html').includes('Saturdays, except long weekends'));assert.ok(!files.some(f=>/Fall 2026 season has finished|April 1, 2026|March 31, 2027/.test(read(f))));
const pet=read('pet-plant.html');assert.ok(pet.includes('Founder and program lead'));for(const f of ['pet-plant.html','impact.html','get-involved.html'])assert.match(read(f),/href="\/contact\?subject=partnership">Discuss Your Community Idea/);
assert.ok(!files.some(f=>/project number|grant amount|\[INSERT/i.test(read(f))),'No private funding details or placeholders');for(const f of ['seniors-in-bloom.html','impact.html'])assert.ok(read(f).includes('March 31, 2026')&&read(f).includes('March 30, 2027'),f+' project dates');
// Expired sessions and past activities must not read as current.
assert.ok(!files.some(f=>/current partnership|awaiting confirmation|Contact Us to Register/i.test(read(f))));
for(const f of ['nextgen.html','aaniin.html'])assert.ok(read(f).includes('Ask about future sessions')&&read(f).includes('past session'),f);
assert.ok(!/class="registration-status"/.test(read('events.html')));
const contact=fs.readFileSync('dist/contact.html','utf8');assert.ok(contact.includes('Use the form below'));assert.ok(!contact.includes('Online messaging will open after delivery testing'));
const privacy=fs.readFileSync('dist/privacy.html','utf8');for(const provider of ['Cloudflare','Turnstile','Resend','Microsoft 365'])assert.ok(privacy.includes(provider),'Contact processing: '+provider);
assert.deepEqual(JSON.parse(fs.readFileSync('dist/_routes.json')),{version:1,include:['/api/contact'],exclude:[]});
const headers=fs.readFileSync('dist/_headers','utf8'),robots=fs.readFileSync('dist/robots.txt','utf8');
for(const name of ['Content-Security-Policy','X-Content-Type-Options','X-Frame-Options','Referrer-Policy','Permissions-Policy'])assert.ok(headers.includes(name));
const publicMode=process.env.SITE_MODE==='public';assert.equal(headers.includes('X-Robots-Tag: noindex'),!publicMode);assert.equal(robots.includes('Disallow: /'),!publicMode);if(publicMode)assert.ok(robots.includes('Allow: /')&&robots.includes('Sitemap: https://markhamcc.ca/sitemap.xml'));
const response=await onRequest({request:new Request('https://preview.invalid/api/contact'),env:{}});assert.equal(response.status,200);assert.deepEqual(await response.json(),{enabled:false,siteKey:null});
for(const f of ['functions','lib','data','.env','.dev.vars'])assert.equal(fs.existsSync('dist/'+f),false);
console.log(`PASS final launch: ${files.length} footer credits, ${canonicals} canonical tags, ${urls.length} sitemap URLs, ${contacts} enquiries, ${donations} donation links, RC2027 registration open, ${publicMode?'public':'preview'} indexing/security and disabled Function entry.`);
