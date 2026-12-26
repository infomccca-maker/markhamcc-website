import {registrationMarkup,sessionFacts} from './program-management.mjs';
import {NHSP_ACKNOWLEDGEMENT,PROJECT_PERIOD} from './funding-acknowledgement.mjs';

// Approved purpose, audience and format only. Dates, ages and fees belong in data/programs.json once confirmed.
const details={
 volleyball:{
  lead:'A past MCC youth sports activity.',heading:'About volleyball at MCC',
  about:['Volleyball has been part of MCC’s youth and sports programming, giving young people a way to stay active, learn to play as a team and make friends.','MCC is not running volleyball sessions at the moment. This page stays here as a record of the activity and as a place to ask about its return.'],
  cards:[['Who it was for','Young people interested in a team sport.'],['What it offered','Active play, teamwork and time with friends.'],['Would you like it back?','Tell MCC who would like to take part and which days would suit you.']],
  related:[['Soccer Academy','soccer.html'],['All youth and sports programs','programs.html#P3-1']]},
 badminton:{
  lead:'A past MCC sports activity.',heading:'About badminton at MCC',
  about:['Badminton has been part of MCC’s sports programming, offering a friendly way to get moving and spend time with others.','MCC is not running badminton sessions at the moment. If you would like to see it return, MCC is glad to hear from you.'],
  cards:[['Who it was for','Community members looking for a friendly, active pastime.'],['What it offered','Movement, practice and social play.'],['Would you like it back?','Tell MCC who would like to take part and which days would suit you.']],
  related:[['Soccer Academy','soccer.html'],['All youth and sports programs','programs.html#P3-1']]},
 camps:{
  lead:'Seasonal sports, learning and recreation for children.',heading:'What MCC camps are about',
  about:['MCC’s camps bring children together for sports, hands-on learning and recreation. They are seasonal: a camp may run in summer or winter, not all year round.','No camp dates are confirmed right now. Ages, location, hours and fees are set for each camp and will be shared before registration opens.'],
  cards:[['Sports and play','Active games that encourage teamwork and confidence.'],['Learning by doing','Creative and practical activities to try together.'],['Friendship','Time to meet other children and feel part of a group.']],
  related:[['Soccer Academy','soccer.html'],['STEM Activities','stem.html'],['All youth and sports programs','programs.html#P3-1']]},
 'pakora-parties':{
  lead:'Good company, conversation and a favourite snack.',heading:'What a Pakora Party is',
  about:['Pakora Parties are relaxed seasonal get-togethers for seniors, named after the well-loved South Asian snack. The food is a good excuse; the company is the reason to come.','They are occasional gatherings, not a weekly program. MCC will share the date and place once the next one is confirmed.'],
  cards:[['Who it is for','Seniors who enjoy meeting others in a friendly setting.'],['What to expect','Conversation, shared food and an unhurried pace.'],['Looking for something regular?','Ask MCC about its other seniors activities, including the Aaniin Community Hub.']],
  related:[['Seniors in Bloom','seniors-in-bloom.html'],['Aaniin Community Hub','aaniin.html']]},
 'entrepreneur-expo':{
  lead:'A first taste of running something of your own.',heading:'What the Expo is about',
  about:['The Kids Entrepreneur Expo introduces children to entrepreneurship through creativity, stalls and presentations. Children explore an idea, present it to others and learn along the way.','No upcoming Expo is confirmed right now. The date, ages and stall arrangements will be announced together once they are set.'],
  cards:[['Have an idea','Explore something to make, offer or explain.'],['Set up a stall','Practise planning, presenting and talking to visitors.'],['Learn from it','Build confidence, creativity and communication skills.']],
  related:[['NextGen Creators Club','nextgen.html'],['All skills and discovery programs','programs.html#P3-3']]},
 stem:{
  lead:'Build it, test it, find out why.',heading:'Hands-on science and technology',photo:'Children building a STEM project',
  about:['MCC’s STEM activities give children a chance to explore science, technology, engineering and math by making and testing things together.','They are seasonal. STEM is also part of the NextGen Creators Club, so an activity may take place there and not as a separate class.'],
  cards:[['Who it is for','Children who like to build, question and experiment.'],['How it works','Small shared projects with practical materials.'],['What it encourages','Curiosity, problem-solving and working as a team.']],
  related:[['NextGen Creators Club','nextgen.html'],['All skills and discovery programs','programs.html#P3-3']]},
 'seniors-in-bloom':{
  lead:'Gardening, workshops, social connection and wellness.',heading:'From Isolation to Connection',photo:'Group gardening',
  about:['<strong>Seniors in Bloom: From Isolation to Connection</strong>',`${NHSP_ACKNOWLEDGEMENT} Project period: <strong>${PROJECT_PERIOD}</strong>.`,'The project includes gardening, workshops, social connection and wellness.'],
  enquiry:'<p>Contact MCC for individual session dates.</p>',
  related:[['Aaniin Community Hub','aaniin.html'],['Pet Plant Program','pet-plant.html']]}
};
export function programDetailPage({record,intro,section,cards,photo,link,category,name}){
 const d=details[record.id];if(!d)throw Error(`${record.id}: add approved page content to scripts/program-details.mjs`);
 const image=d.photo?photo(d.photo):'';
 const copy=d.about.map(p=>`<p>${p}</p>`).join('');
 return `<div class="refined-page">`+intro(category,name,d.lead)+
  section(record.detailSection,d.heading,(image?`<div class="editorial-split"><div>${copy}</div>${image}</div>`:copy)+(d.cards?cards(d.cards):''),{decision:'Content from approved program records; dates and fees intentionally absent until confirmed'})+
  section(record.registrationSection,'Dates and enquiries',`${d.enquiry||''}${sessionFacts(record)}${registrationMarkup(record)}<p class="related-links"><strong>Related:</strong> ${d.related.map(([label,url])=>`<a href="${url}">${label}</a>`).join(' ')}</p>`,{decision:'Status and registration controlled by data/programs.json'})+`</div>`;
}
