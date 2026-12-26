import fs from 'node:fs';
import {eventRegistration} from './program-management.mjs';
// One entry per page: browser title, search description, share image and optional parent for breadcrumbs.
// Titles describe the page in plain words. Do not add dates or offers that are not confirmed on the page itself.
const SITE='https://markhamcc.ca';
const manifest=JSON.parse(fs.readFileSync('src/images.json','utf8'));
const logo={url:`${SITE}/assets/images/mcc-official-logo.png`,width:1530,height:959,alt:'Markham Community Connect logo'};
const photo=(asset,alt)=>{const m=manifest[asset],width=m.widths.includes(1200)?1200:m.widths.at(-1);return {url:`${SITE}/assets/images/${asset}-${width}.webp`,width,height:Math.round(m.height*width/m.width),alt}};
const civic=photo('hero-rc2025-civic-centre','MCC community gathering at Markham Civic Centre during Ramadan Connect 2025');
const soccer=photo('youth-soccer-celebration','MCC soccer participants celebrating together');
const gardening=photo('seniors-group-gardening','MCC seniors taking part in a group gardening activity');
const stem=photo('skills-stem-building','Children working together on a STEM building project');
const aaniin=photo('aaniin-group-session','Participants gathered around tables at Aaniin Community Hub');
const awards=photo('ramadan-rc2026-awards','Participants at the Ramadan Connect 2026 competition awards');
const bazaar=photo('ramadan-rc2026-bazaar','Community members at the Ramadan Connect 2026 bazaar');
const picnic=photo('events-family-picnic','Families enjoying an MCC community picnic');
const early=photo('about-earliest-community','An early MCC community gathering in 2024');
const petPlant={url:`${SITE}/assets/images/pet-plant-gathering-1200.webp`,alt:'People gathered around tables of potted plants'};
const programs=['Programs','programs.html'],ramadan=['Ramadan Connect','ramadan.html'];
const pages={
 'index.html':{title:'Youth, Seniors & Community Programs in Markham | MCC',description:'Soccer, youth learning, seniors activities, volunteering and community celebrations in South Markham and across Markham. All faiths and backgrounds welcome.',image:civic},
 'about.html':{name:'About MCC',title:'About Markham Community Connect | Our Story & Mission',description:'How Markham Community Connect began in 2024, what it stands for, who operates it and the partners who help bring youth, seniors and families together.',image:early},
 'programs.html':{name:'Programs',title:'Community Programs in Markham for All Ages | MCC',description:'Programs in Markham for every age: year-round kids’ soccer, Muslim Scouts, seasonal camps, seniors gardening and wellness, STEM and creative learning.',image:soccer},
 'events.html':{name:'Events',title:'Community Events in Markham | MCC',description:'Ramadan Connect, family picnics, Canada Day and cultural celebrations with Markham Community Connect, plus seasonal programs and past event highlights.',image:picnic},
 'ramadan.html':{name:'Ramadan Connect',title:'Ramadan Connect: Markham’s Community Celebration | MCC',description:'The story of Ramadan Connect since 2024: youth competitions, iftars, awards and a community bazaar organized by Markham Community Connect.',image:bazaar},
 'ramadan-2024.html':{name:'Ramadan Connect 2024',title:'Ramadan Connect 2024 Archive | MCC',description:'How Ramadan Connect began in 2024 with a Ramadan and Eid Home Decoration Competition at the Islamic Society of Markham.',image:logo,parent:ramadan},
 'ramadan-2025.html':{name:'Ramadan Connect 2025',title:'Ramadan Connect 2025 Archive | MCC',description:'Ramadan Connect 2025 brought community members together at Markham Civic Centre. View the event archive.',image:civic,parent:ramadan},
 'ramadan-2026.html':{name:'Ramadan Connect 2026',title:'Ramadan Connect 2026 Archive | MCC',description:'The youth and family challenges, community iftars and Eid Grand Finale advertised for Ramadan Connect 2026.',image:awards,parent:ramadan},
 'aaniin.html':{name:'Aaniin Community Hub',title:'Seniors Activities at Aaniin, Markham | MCC',description:'Seniors activities at Aaniin Community Centre in Markham: what a visit feels like, how to take part and how a caregiver can ask about the next sessions.',image:aaniin},
 'impact.html':{name:'Our Impact',title:'Our Community Impact in Markham Since 2024 | MCC',description:'What MCC and its partners have done in Markham since 2024: Ramadan Connect 2026 figures, youth programs, Pet Plant and seniors activities.',image:picnic},
 'get-involved.html':{name:'Get Involved',title:'Volunteer, Partner or Sponsor in Markham | MCC',description:'Volunteer in Markham, share a community idea, offer a space, sponsor a program or start a partnership with Markham Community Connect.',image:civic},
 'contact.html':{name:'Contact',title:'Contact Markham Community Connect | MCC',description:'Ask MCC about a program, event, volunteering or partnership. Send a message, email info@markhamcc.ca or call 437-907-1700.',image:logo},
 'donate.html':{name:'Donate',title:'Donate to Community Programs in Markham | MCC',description:'Support youth, seniors and community programs in Markham. MCC is a nonprofit, not a registered charity, and cannot issue charitable donation tax receipts.',image:logo},
 'soccer.html':{name:'Soccer Academy',title:'Kids’ Soccer in Markham, Year-Round Saturdays | MCC & ISM',description:'Year-round Saturday soccer development for ages 5 to 13 at ISM Gym in South Markham. See age groups and times, then ask MCC about spaces and fees.',image:soccer,parent:programs},
 '1st-ism-scouts.html':{name:'1st ISM Scouts',title:'1st ISM Scouts: Muslim Scouts in Markham | ISM & MCC',description:'Muslim Scouting for young people at the Islamic Society of Markham: what children learn, age sections, who runs it and how parents can ask about joining.',image:logo,parent:programs},
 'volleyball.html':{name:'Volleyball',title:'Volleyball at MCC, Markham | Past Activity',description:'Volleyball is a past MCC youth sports activity in Markham and is not currently offered. Read about it or ask MCC about future sessions.',image:logo,parent:programs},
 'badminton.html':{name:'Badminton',title:'Badminton at MCC, Markham | Past Activity',description:'Badminton is a past MCC sports activity in Markham and is not currently offered. Read about it or ask MCC about future sessions.',image:logo,parent:programs},
 'camps.html':{name:'Summer & Winter Camps',title:'Kids’ Summer & Winter Camps in Markham | MCC',description:'MCC’s seasonal camps bring children in Markham together for sports, hands-on learning and recreation. Ask about upcoming camp dates.',image:logo,parent:programs},
 'seniors-in-bloom.html':{name:'Seniors in Bloom',title:'Seniors in Bloom | Markham Community Connect',description:'Gardening, workshops, social connection and wellness.',image:gardening,parent:programs},
 'pet-plant.html':{name:'Pet Plant Program',title:'Pet Plant Program | Seniors Gardening & Wellness in Markham',description:'Founded and led by Khurshid Chishti, Pet Plant connects seniors in Markham through gardening. See how one idea became a community effort.',image:petPlant,parent:programs},
 'pakora-parties.html':{name:'Pakora Parties',title:'Pakora Parties for Seniors in Markham | MCC',description:'Relaxed seasonal get-togethers where seniors in Markham share food, conversation and company. Ask MCC about the next gathering.',image:logo,parent:programs},
 'nextgen.html':{name:'NextGen Creators Club',title:'NextGen Creators Club: Kids’ STEM in Markham | MCC & ISM',description:'A creative learning club for ages 12 and under in Markham, exploring coding, AI, STEM, reading and teamwork. Ask about future sessions.',image:stem,parent:programs},
 'entrepreneur-expo.html':{name:'Kids Entrepreneur Expo',title:'Kids Entrepreneur Expo in Markham | MCC',description:'The Kids Entrepreneur Expo introduces children in Markham to entrepreneurship through ideas, stalls and presentations. Ask about future dates.',image:logo,parent:programs},
 'stem.html':{name:'STEM Activities',title:'Hands-On STEM Activities for Kids in Markham | MCC',description:'Seasonal science, technology, engineering and math activities where children in Markham build, test and learn together with MCC.',image:stem,parent:programs},
 'privacy.html':{name:'Privacy Policy',title:'Privacy Policy | Markham Community Connect',description:'How Markham Community Connect collects, uses and protects personal information. Effective October 12, 2026.',image:logo},
 'terms.html':{name:'Terms & Conditions',title:'Terms & Conditions | Markham Community Connect',description:'Terms and conditions for MCC programs, events, donations and this website. Effective October 12, 2026.',image:logo},
 'accessibility.html':{name:'Accessibility Statement',title:'Accessibility Statement | Markham Community Connect',description:'Markham Community Connect’s commitment to accessible programs and web content, and how to ask for help. Effective October 12, 2026.',image:logo},
 '404.html':{name:'Page not found',title:'Page not found | Markham Community Connect',description:'Find your way back to Markham Community Connect.',image:logo}
};
export function pageMetadata(file,records){
 if(file==='ramadan-2027.html'||file==='ramadan-connect/2027/index.html'){
  const rc=eventRegistration(records.find(r=>r.id==='ramadan-2027'));
  return {name:'Ramadan Connect 2027',title:'Ramadan Connect 2027 in Markham | MCC',description:`Ramadan Connect 2027: ${rc.label}. Islamic competitions, youth Iftars, the Grand Finale and Eid Bazaar, and a Seniors Eid Lunch in Markham.`,image:civic,parent:ramadan};
 }
 const meta=pages[file];if(!meta)throw Error(`${file}: add a title, description and share image to scripts/page-metadata.mjs`);
 return meta;
}
