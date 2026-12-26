// Browser check of the built site. Needs Edge, playwright and axe-core (set NODE_PATH if they live elsewhere).
// Start node scripts/preview.mjs first. Read-only: it never submits the form or opens Zeffy.
const {chromium}=require('playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const axe=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const base=process.env.BASE_URL||'http://127.0.0.1:4173',out='review/site-check';fs.mkdirSync(out,{recursive:true});
const pages=fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html')).map(f=>'/'+f.replaceAll('\\','/').replace(/index\.html$/,'').replace(/\.html$/,''));
const shots=['/','/programs','/events','/aaniin','/nextgen','/soccer','/camps','/volleyball','/1st-ism-scouts','/seniors-in-bloom','/pet-plant','/get-involved','/pakora-parties','/donate','/about','/impact','/contact','/ramadan','/ramadan-connect/2027/'];
const problems=[];const note=(where,what)=>problems.push(`${where}: ${what}`);
async function sweep(browser,width){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const page=await context.newPage();let at='';
 page.on('pageerror',e=>note(at,'script error '+e.message));
 page.on('console',m=>{if(m.type()==='error'&&!/\/favicon\.ico$|\/404$/.test(m.location().url))note(at,'console '+m.text().slice(0,200)+' '+m.location().url)});
 for(const p of pages){at=`${p} @${width}`;
  await page.goto(base+p,{waitUntil:'load'});
  await page.evaluate(()=>Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode().catch(()=>{})})));
  const s=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),
   levels:[...document.querySelectorAll('main h1,main h2,main h3,main h4')].map(h=>+h.tagName[1]),
   small:[...document.querySelectorAll('a.button,button,nav a,summary,.program-direct-links a,.social-links a')].filter(e=>e.offsetParent&&!e.closest('.breadcrumb')&&e.getBoundingClientRect().height<43.5).map(e=>e.textContent.trim().slice(0,30)+' '+Math.round(e.getBoundingClientRect().height)),
   touching:[...document.querySelectorAll('main a.button')].filter(a=>{const n=a.nextElementSibling;if(!n||!n.matches('a.button'))return false;const x=a.getBoundingClientRect(),y=n.getBoundingClientRect();return y.left-x.right<8&&y.top-x.bottom<8}).map(a=>a.textContent.trim())}));
  if(s.overflow>0)note(at,`scrolls sideways by ${s.overflow}px`);
  if(s.broken.length)note(at,'broken images '+s.broken);
  s.levels.forEach((l,i)=>{if(i&&l-s.levels[i-1]>1)note(at,`heading jumps from h${s.levels[i-1]} to h${l}`)});
  if(width<=390&&s.small.length)note(at,'small touch targets '+[...new Set(s.small)].join(', '));
  if(s.touching.length)note(at,'buttons touching '+s.touching);
  if([390,1440].includes(width)){
   await page.evaluate(axe);
   const r=await page.evaluate(()=>window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}));
   for(const v of r.violations)note(at,`axe ${v.id} (${v.impact}): ${v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.data?.contrastRatio||'')).join(' | ')}`);
  }
  if(shots.includes(p)){await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=800){scrollTo(0,y);await new Promise(requestAnimationFrame)}scrollTo(0,0)});await page.waitForTimeout(150);await page.screenshot({path:path.join(out,`${p.replace(/\W+/g,'-').replace(/^-|-$/g,'')||'home'}-${width}.png`),fullPage:true});}
 }
 await context.close();
}
async function flows(browser){
 const context=await browser.newContext({viewport:{width:390,height:844}});const page=await context.newPage();const value=s=>page.locator(s).inputValue();
 // Old addresses still work and keep the enquiry context.
 await page.goto(base+'/contact.html?subject=registration&program=soccer');assert.ok(page.url().endsWith('/contact?subject=registration&program=soccer'));
 assert.equal(await value('#contact-program'),'soccer');assert.match(await value('#contact-message'),/availability for Soccer Academy/);
 for(const [from,id,label,text] of [['/nextgen','nextgen','Ask about future sessions',/future NextGen Creators Club sessions/],['/aaniin','aaniin','Ask about future sessions',/future Aaniin Community Hub sessions/],['/volleyball','volleyball','Ask about future sessions',/future Volleyball sessions/],['/camps','camps','Ask about availability',/availability for Summer & Winter Camps/],['/1st-ism-scouts','ism-scouts','Ask about availability',/availability for 1st ISM Scouts/]]){
  await page.goto(base+from);await page.locator('.registration-contact',{hasText:label}).click();await page.waitForURL('**/contact?*');
  assert.equal(await value('#contact-subject'),'Program Registration');assert.equal(await value('#contact-program'),id);assert.match(await value('#contact-message'),text);
  await page.locator('#contact-message').fill('Edited');assert.equal(await value('#contact-message'),'Edited');
 }
 for(const [subject,expected] of Object.entries({volunteering:'Volunteering',partnership:'Partnerships',sponsorship:'Sponsorship & Donations',events:'Events & Activities'})){await page.goto(`${base}/contact?subject=${subject}`);assert.equal(await value('#contact-subject'),expected);assert.equal(await page.locator('#contact-program-field').isVisible(),false);assert.equal(await page.locator('button[type=submit]').isDisabled(),true);}
 await page.goto(base+'/contact?subject=registration&program=ramadan-2027');assert.equal(await value('#contact-program'),'');
 // Community ideas open the existing partnership enquiry.
 for(const from of ['/pet-plant','/impact','/get-involved']){await page.goto(base+from);await page.getByRole('link',{name:'Discuss Your Community Idea'}).click();await page.waitForURL('**/contact?subject=partnership');assert.equal(await value('#contact-subject'),'Partnerships');}
 // The program page and its report share an address prefix; both must open, and the menu must stay on MCC's own site.
 for(const p of ['/seniors-in-bloom','/ramadan','/ramadan-2024','/ramadan-2025','/ramadan-2026'])assert.equal((await page.goto(base+p)).status(),200,p);
 await page.goto(base+'/');await page.locator('.menu-toggle').click();assert.equal(await page.locator('#navigation a',{hasText:'Ramadan'}).count(),1);await page.locator('#navigation a',{hasText:'Ramadan Connect 2027'}).click();await page.waitForURL('**/ramadan-connect/2027/');assert.equal(await page.locator('#navigation a[aria-current=page]').textContent(),'Ramadan Connect 2027');
 await page.goto(base+'/1st-ism-scouts');const question=page.locator('.faq summary').first();await question.focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.faq details').first().getAttribute('open'),'');
 // Mobile menu by keyboard, then skip link and FAQ.
 await page.goto(base+'/');const toggle=page.locator('.menu-toggle');await toggle.focus();await page.keyboard.press('Enter');assert.equal(await toggle.getAttribute('aria-expanded'),'true');assert.equal(await page.locator('#navigation').isVisible(),true);await page.keyboard.press('Escape');assert.equal(await page.locator('#navigation').isVisible(),false);assert.equal(await toggle.evaluate(e=>e===document.activeElement),true);
 await page.goto(base+'/');await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.className),'skip');
 await page.goto(base+'/ramadan-connect/2027/');const faq=page.locator('.rc-faq summary').first();await faq.focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.rc-faq details').first().getAttribute('open'),'');
 for(const a of await page.locator('.rc-nav a').all())assert.equal(await page.locator(await a.getAttribute('href')).count(),1);assert.equal(await page.locator('.rc-nav').isVisible(),true);
 await page.goto(base+'/soccer');assert.equal(await page.locator('.breadcrumb').isVisible(),true);
 // Homepage category buttons reach the matching category.
 for(const [name,id] of [['Explore Youth Programs','P3-1'],['Explore Seniors Programs','P3-2'],['Explore Learning Programs','P3-3']]){await page.goto(base+'/');await page.getByRole('link',{name}).click();await page.waitForURL('**/programs#'+id);assert.ok(await page.locator('#'+id).evaluate(e=>Math.abs(e.getBoundingClientRect().top)<200));}
 // Donate buttons show MCC's status before Zeffy.
 await page.goto(base+'/');await page.locator('header .donate').click();await page.waitForURL('**/donate');assert.equal(await page.locator('.donate-notice').isVisible(),true);assert.equal(await page.locator('main a[href^="https://www.zeffy.com/"]').count(),1);
 // Compatibility and missing pages, including nested ones.
 assert.equal((await page.goto(base+'/ramadan-2027.html')).status(),200);assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://markhamcc.ca/ramadan-connect/2027/');
 for(const missing of ['/nothing-here','/a/b/nothing']){assert.equal((await page.goto(base+missing)).status(),404);assert.ok(await page.locator('header .official-logo').evaluate(i=>i.naturalWidth>0));}
 await context.close();
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{const r=await Promise.allSettled([...[320,390,768,1440].map(w=>sweep(browser,w)),flows(browser)]);for(const x of r)if(x.status==='rejected')note('run',x.reason.stack.split('\n').slice(0,4).join(' '))}
 finally{await browser.close()}
 fs.writeFileSync(out+'/problems.txt',problems.join('\n'));
 if(problems.length){console.error(problems.join('\n'));process.exitCode=1}else console.log(`PASS: ${pages.length} pages at 320, 390, 768 and 1440px; images, headings, overflow, touch targets, automated WCAG A/AA rules, script and policy errors; menu, FAQ, prefill, donation, category, redirect and 404 flows.`);
})();
