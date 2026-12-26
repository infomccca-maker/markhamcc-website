import {publicPageUrl} from './launch-files.mjs';
import {LEGAL_NAME} from './legal-identity.mjs';
import {escapeHtml,eventRegistration} from './program-management.mjs';
const SITE='https://markhamcc.ca/',ORG_ID=SITE+'#organization';
// Public, confirmed facts only. MCC has no public office, so there is no street address and no LocalBusiness type.
const organization={
 '@type':'Organization','@id':ORG_ID,name:'Markham Community Connect',alternateName:'MCC',legalName:LEGAL_NAME,url:SITE,
 logo:SITE+'assets/images/mcc-official-logo.png',foundingDate:'2024',description:'A Markham-based nonprofit organization bringing people together through community programs and events.',
 email:'info@markhamcc.ca',telephone:'+1-437-907-1700',areaServed:{'@type':'City',name:'Markham',containedInPlace:{'@type':'AdministrativeArea',name:'Ontario, Canada'}},
 sameAs:['https://www.facebook.com/MarkhamCC','https://www.instagram.com/markhamcc/','https://www.youtube.com/@markham_CC']
};
const trail=(file,meta)=>[['Home','index.html'],...(meta.parent?[meta.parent]:[]),[meta.name,file]];
// Events appear only on the Ramadan Connect 2027 page, only while registration is open and only when every detail is confirmed.
const events=(record,image)=>eventRegistration(record).open?record.eventDetails.schedule.filter(s=>s.approved&&s.searchEvent).map(({searchEvent:v,note})=>({'@type':'Event',name:`${v.name} — ${record.name}`,description:note,startDate:v.start,endDate:v.end,eventStatus:'https://schema.org/EventScheduled',eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode',image:[image],location:{'@type':'Place',name:v.place,address:{'@type':'PostalAddress',streetAddress:v.street,addressLocality:'Markham',addressRegion:'ON',addressCountry:'CA'}},offers:{'@type':'Offer',price:v.price,priceCurrency:'CAD',url:record.registrationUrl},organizer:{'@id':ORG_ID}})):[];
// JSON-LD is inert data, not executable script, so the existing Content-Security-Policy is unchanged.
export function structuredData(file,meta,records=[]){
 if(file==='404.html')return '';
 const graph=[organization,{'@type':'WebSite','@id':SITE+'#website',url:SITE,name:'Markham Community Connect',inLanguage:'en-CA',publisher:{'@id':ORG_ID}}];
 const own=file==='ramadan-2027.html'?'ramadan-connect/2027/index.html':file;
 if(file!=='index.html')graph.push({'@type':'BreadcrumbList',itemListElement:trail(own,meta).map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:publicPageUrl(url)}))});
 if(own==='ramadan-connect/2027/index.html')graph.push(...events(records.find(r=>r.id==='ramadan-2027'),meta.image.url));
 return `<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>`;
}
// Visible trail for pages below a parent section.
export function breadcrumb(file,meta){
 if(!meta.parent)return '';
 const items=trail(file,meta);
 return `<nav class="breadcrumb" aria-label="Breadcrumb"><ol>${items.map(([name,url],i)=>`<li>${i===items.length-1?`<span aria-current="page">${escapeHtml(name)}</span>`:`<a href="${url}">${escapeHtml(name)}</a>`}</li>`).join('')}</ol></nav>`;
}
