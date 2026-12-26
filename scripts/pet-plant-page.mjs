import {petLogo,petGallery} from './pet-plant-media.mjs';
import {registrationMarkup,sessionFacts} from './program-management.mjs';
import {ideaBody,IDEA_TITLE} from './page-parts.mjs';
// Khurshid Chishti founded and leads Pet Plant. MCC's team works alongside; never describe it as founded or owned by MCC.
// The growth list holds completed activities only. Ideas for a coming year stay in PP.8 until they take place.
export function petPlantPage({record,intro,section,cards,link}){
 const approved={status:'Approved',decision:'Founder and continuing lead: Khurshid Chishti. Owner-supplied December 2026 wording. Supplied Pet Plant photos approved for public use by MCC; no unverified figures.'};
 const part=(id,title,body)=>section(id,title,body,approved);
 return '<div class="pet-plant-page">'+intro('PET PLANT PROGRAM','Growing Plants. Nurturing Connections.','Founded and led by Khurshid Chishti, with MCC’s team, advisers and volunteers working alongside him.').replace('class="page-intro"','class="page-intro pet-intro"').replace('<p class="eyebrow">','<div><p class="eyebrow">').replace('</section>','</div>'+petLogo(true)+'</section>')+
 part(record.detailSection,'One person’s idea. A growing community effort.',`<p class="lead">Pet Plant began with Khurshid Chishti’s passion for gardening and bringing people together. His commitment gave the initiative its roots.</p><p>Working alongside him, MCC’s team, advisers and volunteers have helped create more opportunities for people to participate, connect and contribute.</p>`)+
 part('PP.2','The person behind Pet Plant',`<div class="pet-leader"><p class="pet-leader-name">Khurshid Chishti</p><p class="pet-role">Founder and program lead</p><p>Khurshid started Pet Plant and continues to lead it. He shares practical gardening knowledge and encourages seniors to stay active, enjoy growing something and make friends along the way.</p></div>`)+
 part('PP.5','How MCC helps it grow',cards([
  ['Coordination','Helping to plan activities, spaces and supplies.'],
  ['Outreach','Letting seniors and families know what is happening.'],
  ['Community connections','Bringing Pet Plant into gatherings, workshops and markets.'],
  ['Practical support','Volunteers who set up, carry plants and welcome people.']]))+
 part('PP.1','How it has grown',`<ol class="journey pet-journey"><li><strong>2024</strong><p>An early Pet Plant gathering in September, bringing people together around plants.</p></li><li><strong>2025</strong><p>Growing at a community garden plot, and a community farmers’ market with Pet Plant at Featherstone Park in August.</p></li><li><strong>Today</strong><p>Khurshid continues to lead Pet Plant, with MCC’s team, advisers and volunteers alongside him.</p></li></ol>`)+
 part('PP.3','What you can enjoy',cards([
 ['Gardening and plant care','Learn how to plant, grow and look after something of your own.'],
 ['Gentle activity','Get outdoors and keep moving at a comfortable pace.'],
 ['Good company','Meet other seniors and share a conversation.'],
 ['Shared knowledge','Swap tips across generations and gardening traditions.']]))+
 part('PP.7','Pet Plant in Action',petGallery())+
 part('PP.8','What could come next',`<p>Khurshid and MCC would like to offer more planting activities in 2027. These are ideas at this stage. Dates and places will be shared here once they are confirmed.</p>`)+
 part(record.registrationSection,'Take part or lend a hand',`<p>Ask about the next activity, or tell MCC if you would like to help with planting, setup or outreach.</p>${sessionFacts(record)}${registrationMarkup(record)}`)+
 part('PP.6',IDEA_TITLE,ideaBody(link))+'</div>';
}
