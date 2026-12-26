import fs from 'node:fs';

export const GENERAL_DONATION_URL='https://www.zeffy.com/en-CA/donation-form/support-mcc-empowering-youth-and-building-community';
export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Presentation of records whose registration status is unverified (null). Status always takes precedence.
export const OFFERINGS=['year-round','past-session','past-activity','seasonal','theme'];
const isPast=record=>['past-session','past-activity'].includes(record.offering);
export const formatDate=value=>new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
export function validRegistrationUrl(record){
 try {
  const url=new URL(record.registrationUrl);
  if(url.protocol!=='https:'||url.username||url.password||url.port)return false;
  // All Zeffy donation campaigns are excluded, including query/fragment variants.
  if(record.registrationProvider==='Zeffy')return ['zeffy.com','www.zeffy.com'].includes(url.hostname)&&/^\/(?:en-CA|fr-CA|en-US)\/ticketing\/[^/]+\/?$/.test(url.pathname);
  // MCC's own Ramadan Connect 2027 registration site.
  if(record.registrationProvider==='MCC')return url.href==='https://rc2027.markhamcc.ca/';
  if(record.registrationProvider==='Microsoft Forms'){
   if(url.hostname==='forms.office.com'||url.hostname==='forms.cloud.microsoft')return /^\/r\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)||(/^\/Pages\/ResponsePage\.aspx$/i.test(url.pathname)&&!!url.searchParams.get('id'));
  }
  return false;
 }catch{return false;}
}
export function validateRecords(records){
 if(!Array.isArray(records))throw Error('programs.json must contain a records array.');
 const ids=new Set(),sections=new Set();
 for(const r of records){
  const fail=message=>{throw Error(`${r.id||'Record'}: ${message}`)};
  if(!/^[a-z0-9-]+$/.test(r.id)||ids.has(r.id))fail('id must be unique lowercase letters/numbers/hyphens');ids.add(r.id);
  for(const key of ['name','category','description','detailPageUrl'])if(typeof r[key]!=='string'||!r[key].trim())fail(`${key} is required`);
  if(!['program','event','hub'].includes(r.kind))fail('kind must be program, event or hub');
  if(!['Youth & Sports','Seniors & Wellness','Skills & Discovery','Ramadan Connect','Aaniin Community Hub','Community Events'].includes(r.category))fail('category must match an existing MCC category');
  if(![null,'Open','Coming Soon','Closed','Completed'].includes(r.status))fail('status must be Open, Coming Soon, Closed, Completed or null (unverified)');
  if(r.offering!==undefined){
   if(!OFFERINGS.includes(r.offering))fail('offering must be '+OFFERINGS.join(', ')+' or omitted');
   if(r.status!==null)fail('remove offering when setting a status, so old wording cannot remain');
   if(r.offering==='past-session'&&!r.seasonLabel)fail('past-session needs a seasonLabel such as Fall 2026');
   if(r.offering==='theme'&&r.category!=='Community Events')fail('theme is only for Community Events');
  }
  if(r.operator!==undefined&&(typeof r.operator!=='string'||!r.operator.trim()))fail('operator must name the organization that runs the program, or be omitted');
  if(![null,'Microsoft Forms','Zeffy','MCC'].includes(r.registrationProvider))fail('registrationProvider must be Microsoft Forms, Zeffy, MCC or null');
  if(typeof r.registrationUrl!=='string')fail('registrationUrl must be a string (empty when unknown)');
  if(r.registrationUrl&&!validRegistrationUrl(r))fail('registration URL must be an HTTPS Forms response link or Zeffy ticketing link matching its provider; donation URLs are forbidden');
  if(!/^(?:[a-z0-9-]+\.html|\/(?:[a-z0-9-]+\/)+)(?:#[A-Za-z0-9-]+)?$/.test(r.detailPageUrl))fail('detailPageUrl must be a local HTML page or permanent directory URL, optionally with an anchor');
  if(r.kind==='program'){for(const key of ['detailSection','registrationSection']){if(!/^P3\.\d+$/.test(r[key])||sections.has(r[key]))fail(`${key} must be a unique stable P3 section reference`);sections.add(r[key]);}if(r.detailPageUrl.includes('#'))fail('program detailPageUrl must be a page without an anchor');}
  if(r.category==='Community Events'&&!['P4.2','P4.3'].includes(r.listingSection))fail('community events need listingSection P4.2 or P4.3');
  for(const key of ['startDate','endDate'])if(r[key]!==null){const date=r[key];if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)fail(`${key} must be a real YYYY-MM-DD date or null`)}
  if(r.startDate&&r.endDate&&r.endDate<r.startDate)fail('endDate cannot precede startDate');
  for(const key of ['ageEligibility','registrationFee'])if(r[key]!==null&&(typeof r[key]!=='string'||!r[key].trim()))fail(`${key} must be verified text or null`);
  if(r.approvedPhotograph!==null){if(typeof r.approvedPhotograph!=='object'||!/^[a-z0-9-]+$/.test(r.approvedPhotograph.asset)||typeof r.approvedPhotograph.alt!=='string'||!r.approvedPhotograph.alt)fail('approvedPhotograph requires a prepared asset name and meaningful alt text');if(!fs.existsSync('src/images.json')||!JSON.parse(fs.readFileSync('src/images.json','utf8'))[r.approvedPhotograph.asset])fail('approvedPhotograph asset is not prepared')}
 }
 return records;
}
export function loadRecords(file='data/programs.json'){return validateRecords(JSON.parse(fs.readFileSync(file,'utf8')).records)}
const CONFIRMATION_NOTE='MCC will confirm availability, eligibility and any fees before registration.';
// Programs run by another organization must not suggest that MCC controls places or fees.
const confirmation=record=>record.operator?`${record.operator} runs this program and confirms places, eligibility and any fees.`:CONFIRMATION_NOTE;
export function registrationState(record){
 if(record.status==='Open'&&record.registrationApproved!==false&&validRegistrationUrl(record))return {active:true,message:record.registrationProvider==='MCC'?'Registration Now Open':'Registration open'};
 return {active:false,message:record.status==='Coming Soon'?'Coming soon — registration is not open.':record.status==='Closed'?'Registration closed.':record.status==='Completed'?'Completed — registration has ended.':record.status==='Open'?'Registration information will be available once confirmed.':record.offering==='year-round'?'Runs year-round.':record.offering==='past-session'?`The ${record.seasonLabel} session dates have passed.`:record.offering==='past-activity'?'Past MCC activity, not currently offered.':record.offering==='seasonal'?'Seasonal activity. No dates are confirmed right now.':confirmation(record)};
}
// One source of truth for every Ramadan Connect 2027 announcement and registration link on the site.
export function eventRegistration(record){
 const open=registrationState(record).active,completed=record.status==='Completed',closed=record.status==='Closed';
 return {open,closed,completed,url:open?record.registrationUrl:null,label:completed?'Past event':closed?'Registration closed':open?'Registration Now Open':record.status==='Coming Soon'?'Registration opening soon':'Details to be confirmed'};
}
export const enquiryLabel=record=>isPast(record)?'Ask about future sessions':'Ask about availability';
export function registrationMarkup(record){
 // Celebration themes are descriptions, not something to register for.
 if(record.offering==='theme')return '';
 const state=registrationState(record);
 const contact=contactRegistration(record);
 return `<div class="registration-status" data-program-id="${escapeHtml(record.id)}" data-status="${escapeHtml(record.status||'Unverified')}"><p class="status-message">${escapeHtml(state.message)}</p>${state.active?`<a class="button register" href="${escapeHtml(record.registrationUrl)}" target="_blank" rel="noopener noreferrer">Register Now<span class="sr-only"> for ${escapeHtml(record.name)} (opens in a new tab)</span></a>`:contact?`<a class="button registration-contact" href="/contact?subject=registration&amp;program=${encodeURIComponent(record.id)}">${enquiryLabel(record)}<span class="sr-only"> — ${escapeHtml(record.name)}</span></a>${state.message===confirmation(record)?'':`<p class="registration-note">${escapeHtml(confirmation(record))}</p>`}`:''}</div>`;
}
export function contactRegistration(record){
 // Archive/general event themes are not evidence of a current offering.
 return !registrationState(record).active && !['Closed','Completed'].includes(record.status)
  && record.category!=='Ramadan Connect'
  && (['program','hub'].includes(record.kind)||['Open','Coming Soon'].includes(record.status));
}
export function sessionFacts(record){
 const facts=[['Start date',record.startDate&&formatDate(record.startDate)],['End date',record.endDate&&formatDate(record.endDate)],['Age eligibility',record.ageEligibility],['Registration fee',record.registrationFee]].filter(([,value])=>value!==null);
 return facts.length?`<dl class="session-facts">${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>`:'';
}
export function managementReview(records){return '\n## Central program and event registration\n\nEdit data/programs.json; null means unverified, not Coming Soon. Open requires a valid provider response/ticketing URL. Project dates do not determine enrollment.\n\n| Record | Status | Registration |\n|---|---|---|\n'+records.map(r=>`| ${r.name} | ${r.status||'Needs verification'} | ${registrationState(r).active?'Active Register Now':contactRegistration(r)?enquiryLabel(r)+' — MCC must confirm availability':registrationState(r).message} |`).join('\n')+'\n';}
// Dated facts that a person should re-check. Used by the build log; it never changes a page by itself.
export function expiryReview(records,today=new Date().toISOString().slice(0,10)){
 const due=[];
 for(const r of records){
  if(r.endDate&&r.endDate<today&&!isPast(r)&&!['Closed','Completed'].includes(r.status))due.push(`${r.name}: end date ${r.endDate} has passed but the record still reads as current.`);
  const dates=(r.eventDetails?.schedule||[]).filter(s=>s.approved).map(s=>s.date).sort();
  if(dates.length&&dates.at(-1)<today&&!['Closed','Completed'].includes(r.status))due.push(`${r.name}: the last scheduled date ${dates.at(-1)} has passed; set the status to Completed.`);
 }
 return due;
}
