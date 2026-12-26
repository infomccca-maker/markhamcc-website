import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadRecords,GENERAL_DONATION_URL} from './program-management.mjs';
import {renderRC,validateRC} from './rc2027.mjs';
const source=loadRecords().find(r=>r.id==='ramadan-2027');
assert.equal(source.eventDetails.activities.length,0);
assert.ok(!renderRC(source).includes('class="button register"'));
const example={id:'local-test',name:'Local validation fixture',description:'Not website content',kind:'event',category:'Ramadan Connect',detailPageUrl:'/ramadan-connect/2027/',section:'RC27.3',status:'Open',startDate:null,endDate:null,ageEligibility:null,registrationFee:null,registrationUrl:'',registrationProvider:null,approvedPhotograph:null,capacity:null,approved:false,registrationApproved:false};
let sample=structuredClone(source);sample.eventDetails.activities.push(example);assert.ok(!renderRC(sample).includes('Local validation fixture'));
sample.eventDetails.activities[0].approved=true;assert.ok(!renderRC(sample).includes('class="button register"'));
sample.eventDetails.activities[0].registrationUrl=GENERAL_DONATION_URL;sample.eventDetails.activities[0].registrationProvider='Zeffy';assert.throws(()=>validateRC(sample));
sample=structuredClone(source);sample.status='Completed';const past=renderRC(sample);assert.ok(past.includes('Past Event'));assert.ok(past.includes('Registration Closed'));assert.ok(!past.includes('class="button register"'));
assert.equal(sample.detailPageUrl,source.detailPageUrl);
sample=structuredClone(source);sample.eventDetails.activities=[{...example,approved:true,registrationUrl:'https://www.zeffy.com/en-CA/ticketing/mcc-family-and-community-picnic-registration-and-payment',registrationProvider:'Zeffy'}];
assert.ok(!renderRC(sample).includes('class="button register"'));
sample.eventDetails.activities[0].registrationApproved=true;
assert.ok(renderRC(sample).includes('class="button register"'));
sample.status='Completed';assert.ok(!renderRC(sample).includes('class="button register"'));assert.ok(!renderRC(sample).includes('Registration Opening Soon'));
sample.status='Closed';assert.ok(!renderRC(sample).includes('class="button register"'));
// Only an open event may link to the registration site from this page.
const site='https://rc2027.markhamcc.ca/';
assert.ok(renderRC(source).includes(`href="${site}"`));
for(const status of ['Closed','Completed','Coming Soon',null]){const html=renderRC({...structuredClone(source),status});assert.ok(!html.includes(`href="${site}"`),String(status));assert.ok(!/Registration Now Open|Register Now/.test(html),String(status));}
// Approved public facts, matched to rc2027.markhamcc.ca on December 26, 2026.
const lunch=source.eventDetails.schedule.find(s=>/Seniors Eid Lunch/.test(s.title));assert.equal(lunch.title,'Seniors Eid Lunch');assert.match(lunch.time,/2:00 to 3:00/);assert.match(lunch.note,/55[\s\S]*\$10[\s\S]*main event hall/);
fs.writeFileSync('review/rc2027-data-tests.json',JSON.stringify({draftActivitiesHidden:true,missingUrlInactive:true,donationRejected:true,completedEventInactive:true,permanentUrlUnchanged:true},null,2));
console.log('PASS: RC draft approval gating, missing registration URL, donation rejection and permanent archive status.');
