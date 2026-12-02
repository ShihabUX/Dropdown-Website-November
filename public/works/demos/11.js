import {workspace, safe, select, button, mast, stats} from './studio-console.js';

const modes=['Website','Services','Inquiry','Mobile','Lead management'];
const industries={
  'Manufacturing':'Build a plan that accounts for capacity, procurement and the people on the floor.',
  'Consumer goods':'Connect the economics of a new product with the channels that can carry it.',
  'Professional services':'Align specialist teams, commercial priorities and client delivery.'
};
const services={
  'Growth strategy':{heading:'Choose where to grow.',detail:'Compare adjacent markets, model a focused investment case and sequence the first ninety days.',output:'Market assessment and investment roadmap'},
  'Operating model':{heading:'Make change workable.',detail:'Trace decisions across functions, clarify ownership and design an operating rhythm your teams can sustain.',output:'Decision rights and operating blueprint'},
  'Transformation':{heading:'Put the plan in motion.',detail:'Translate a leadership mandate into a practical portfolio with milestones, dependencies and clear measures.',output:'Delivery portfolio and milestone review'}
};
function seed() {
  return {
    industry:'Manufacturing',service:'Growth strategy', selected:1, last:null,
    alias:'Juniper Works',note:'We are assessing a new regional market.',
    records:[{id:1,alias:'Aster Foundry',industry:'Manufacturing',service:'Operating model',note:'Coordinate planning between the workshop and the distribution desk.',status:'In review'}]
  };
}
const header=mast('Meridian<span aria-hidden="true">.</span>','Independent advisory');
function choices(state) {
  return `<div class="sc-service-list">${Object.entries(services).map(([name,service],i)=>
    `<button type="button" data-action="service" data-id="${name}" aria-pressed="${state.service===name}"><small>0${i+1}</small><b>${name}</b><span aria-hidden="true">↗</span></button>`).join('')}</div>`;
}
function view(state,mode) {
  const photo='<img class="sc-arch" src="/works/demos/meridian-architecture.webp" width="990" height="660" alt="Afternoon light across an architectural colonnade">';
  if(mode==='Website'||mode==='Mobile') return `<div class="${mode==='Mobile'?'sc-meridian-phone':''}">${header}
    <div class="sc-meridian-cover"><div><small>Strategy &amp; operations</small><h2>Clarity at the<br><i>turning point.</i></h2><p>Independent counsel for leaders making consequential decisions.</p>${button('go','Explore our services','Services')}</div>${photo}</div>
    <div class="sc-body"><h3>Our practice</h3>${choices(state)}</div></div>`;
  if(mode==='Services') return header+`<div class="sc-body"><small>Capabilities</small><h2>Our advisory practice</h2>${choices(state)}
    <div class="sc-practice"><div><small>${state.service}</small><h3>${services[state.service].heading}</h3><p>${services[state.service].detail}</p></div>
    <div>${select('Your industry','industry',Object.keys(industries),state.industry)}<p>${industries[state.industry]}</p><strong>Engagement deliverable</strong><p>${services[state.service].output}</p></div></div>
    ${button('go','Discuss this engagement','Inquiry')}</div>`;
  if(mode==='Inquiry') {
    if(state.last) return header+`<div class="sc-body"><small>Inquiry M-${state.last}</small><h2>Brief received.</h2><p>This sample inquiry is in the advisory team’s demo workspace.</p><div class="sc-actions">${button('go','View generated lead','Lead management')}${button('another','Prepare another inquiry','','sc-secondary')}</div></div>`;
    return header+`<div class="sc-body"><small>Engagement inquiry</small><h2>Start a conversation.</h2>
      <p>Try the form with a fictional company and brief.</p><form class="sc-form">
      <label class="sc-field">Company alias<input name="alias" data-field="alias" maxlength="64" required value="${safe(state.alias)}"></label>
      ${select('Industry','industry',Object.keys(industries),state.industry)}
      ${select('Advisory service','service',Object.keys(services),state.service)}
      <label class="sc-field">Engagement brief<textarea name="note" data-field="note" maxlength="350" required rows="3">${safe(state.note)}</textarea></label>
      <button class="sc-btn" type="submit">Submit demo inquiry</button></form></div>`;
  }
  const chosen=state.records.find(r=>r.id===state.selected);
  return header+`<div class="sc-body"><small>Advisory desk</small><h2>Client inquiries</h2>
    ${stats([['Total inquiries',state.records.length],['Awaiting review',state.records.filter(r=>r.status==='New').length]])}
    <div class="sc-leads">${[...state.records].reverse().map(r=>
      `<button type="button" data-action="inspect" data-id="${r.id}" aria-pressed="${r.id===chosen.id}"><b>${safe(r.alias)}</b><span>${r.service}</span><small>${r.status}</small></button>`).join('')}</div>
    <article class="sc-brief"><small>Brief M-${chosen.id} / ${chosen.industry}</small><h3>${safe(chosen.alias)}</h3><p>${safe(chosen.note)}</p>
    ${chosen.status==='New'?button('review','Mark in review',chosen.id):'<b>In review</b>'}</article></div>`;
}
export function mount(root,api) {
  return workspace(root,api,{theme:'meridian',modes,seed,view,
    change(s,el,c) {
      const field=el.dataset.field;
      if(['industry','service','alias','note'].includes(field)) s[field]=el.value;
      if(field==='industry'&&!el.closest('form')) c.render();
    },
    action(s,{action,id},c) {
      if(action==='go') return c.go(id);
      if(action==='service') {
        s.service=id;
        return c.go('Services');
      }
      if(action==='another') s.last=null;
      if(action==='inspect') s.selected=Number(id);
      if(action==='review') {
        s.records.find(r=>r.id===Number(id)).status='In review';
        c.announce('Demo inquiry moved to review.');
      }
      c.render();
    },
    submit(s,form,c) {
      const alias=form.get('alias').trim(), note=form.get('note').trim();
      if (!alias || !note) {
        const invalid=root.querySelector(`[name="${alias?'note':'alias'}"]`);
        invalid.setCustomValidity('Enter a fictional company or brief.');
        invalid.reportValidity();
        invalid.addEventListener('input',()=>invalid.setCustomValidity(''),{once:true});
        return;
      }
      const id=s.records.at(-1).id+1;
      s.records.push({id,alias,note,industry:form.get('industry'),service:form.get('service'),status:'New'});
      s.last=id; s.selected=id;
      c.announce('Demo inquiry received. The new lead is available in Lead management.');
      c.render();
    }
  });
}
