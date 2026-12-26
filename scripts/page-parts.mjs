// Small building blocks shared by several pages.
export const faq=items=>`<div class="faq">${items.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
export const steps=items=>`<ol class="steps">${items.map(([title,text])=>`<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol>`;
// Community ideas use the existing partnership enquiry. The wording must not promise funding or a program.
export const ideaBody=link=>`<p>A neighbourhood activity, a skill to share or a new way to support others—community ideas deserve a place to grow. MCC welcomes conversations with residents and community leaders about developing practical initiatives through collaboration, planning and volunteer support.</p>${link('Discuss Your Community Idea','/contact?subject=partnership')}`;
export const IDEA_TITLE='Have an idea that could bring people together?';
