import {registrationMarkup} from './program-management.mjs';
import {faq,steps} from './page-parts.mjs';
// ISM runs this program. Publish only what ISM or the MCC owner has confirmed. Do not add a schedule, fee, leader,
// Scouts Canada affiliation or screening statement without evidence. Ages below are a dated record, not a current offer.
const ANNOUNCEMENT='https://markhammasjid.ca/event/ism-1st-scout-registration/';
export function scoutsPage({record,intro,section,cards,link}){
 const review={status:'Local review',decision:'Owner confirmed MCC helped establish the program and supported ISM Youth in taking leadership. Current ages, schedule, fees and registration contact await ISM.'};
 const part=(id,title,body)=>section(id,title,body,review);
 return '<div class="refined-page">'+intro('YOUTH &amp; SPORTS · RUN BY ISM','1st ISM Scouts: Muslim Scouting in Markham','Outdoor skills, teamwork and character for young people, with Islamic values at the centre.')+
 part(record.detailSection,'Scouting that feels like home',`<p>1st ISM Scouts is a youth program at the Islamic Society of Markham (ISM). It brings together what families value in Scouting, such as practical skills, small-group teamwork and helping others, with a setting where faith is a natural part of the day.</p><p>ISM introduced the program with three aims: leadership, teamwork and Islamic values.</p>${cards([
  ['Practical skills','At a Discover Scouting Day held at ISM in December 2025, children tried pitching a tent, tying knots and campfire activities.'],
  ['Teamwork and leadership','Young people learn to share a task, listen to one another and take a turn at leading.'],
  ['Faith and character','Islamic values such as responsibility, kindness and service give the activities their purpose.']])}<p>ISM’s leaders plan the activities. Ask them what the group is working on now.</p>`)+
 part('P3.28','Age sections',`<p>When ISM opened the program in April 2026, it announced places for ages 5 to 14 in three sections: Beavers, Cubs and Scouts. Its announcement was for an information session on April 25, 2026. Please ask ISM which sections are running now and whether registration is open.</p><p><a href="${ANNOUNCEMENT}">Read ISM’s April 2026 announcement</a></p>`)+
 part('P3.29','Who does what',`<div class="cards"><article class="card"><h3>Markham Community Connect</h3><p>MCC helped establish the program and supported ISM Youth in taking on its leadership.</p></article><article class="card"><h3>Islamic Society of Markham</h3><p>ISM runs 1st ISM Scouts, including its leaders, sessions, registration and any fees.</p></article></div>`)+
 part(record.registrationSection,'How to ask about joining',steps([
  ['Tell us about your child','Share your child’s age and any questions through the enquiry form.'],
  ['Get pointed the right way','MCC can help direct your question to the team at ISM.'],
  ['Confirm with ISM','ISM confirms the section, meeting times, any fees and whether there is space.']])+registrationMarkup(record))+
 part('P3.30','Help the group grow',`<p>Adults who enjoy the outdoors, working with young people or organizing behind the scenes can ask about helping. ISM decides which roles are needed and what each one requires.</p>${link('Ask About Volunteering','/contact?subject=volunteering')}`)+
 part('P3.31','Questions parents ask',faq([
  ['Is this an MCC program?','No. ISM runs it. MCC helped establish it and supported ISM Youth in taking on its leadership.'],
  ['When and where does the group meet?','MCC does not have a confirmed schedule to share. Ask ISM for the current day, time and meeting place. ISM is at 2900 Denison Street in Markham.'],
  ['What does it cost?','ISM sets any fees. Ask for the current amount and what it covers before you register.'],
  ['Does my child need to be Muslim?','The program has a Muslim identity and Islamic values are part of its activities. ISM decides who can join, so please ask if you are unsure.'],
  ['Does my child need camping experience?','Ask ISM what a new member should know or bring. The December 2025 introduction started with the basics.']])+
  `<p class="related-links"><strong>Related:</strong> <a href="soccer.html">Soccer Academy</a> <a href="nextgen.html">NextGen Creators Club</a> <a href="programs.html#P3-1">All youth and sports programs</a></p>`)+'</div>';
}
