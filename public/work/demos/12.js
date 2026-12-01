import {workspace, select, button, mast, stats} from './studio-console.js';

const modes=['Pipeline','Inbox','Customer profile','Automation','Analytics'];
const stages=['New','Qualified','Proposal','Won'];
const contacts=[
  ['Mira Vale','Vale Editions','A launch plan for a new collection.',4400],
  ['Ren Park','Park & Field','A single view of our stockists.',7600],
  ['Alex Moss','Moss Materials','A mobile storefront for samples.',5200],
  ['Leo Noor','Studio North','A pricing guide for our partners.',3800],
  ['Ida Bell','Bell Goods','A more useful trade inquiry form.',6100],
  ['Jules Ames','Ames Supply','A workflow for distributor onboarding.',6800]
];
const steps=['Read inquiry','Prepare response','Deliver to demo inbox'];
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const initials=name=>name.split(' ').map(w=>w[0]).join('');
function lead(id,stage) {
  const cycle=Math.floor((id-1)/contacts.length);
  const [person,company,request,value]=contacts[(id-1)%contacts.length];
  return {id,person,company:company+(cycle?' / '+(cycle+1):''),stage,value,
    messages:[{inbound:true,text:request}],runs:[]};
}
const seed=()=>({records:[lead(1,'New'),lead(2,'Qualified'),lead(3,'Proposal'),lead(4,'Won')],selected:1,running:null,detail:0});
function selectLead(state) {
  return `<label class="sc-field"><span>Account</span><select data-field="account">${state.records.map(r=>`<option value="${r.id}" ${state.selected===r.id?'selected':''}>${r.company}</option>`).join('')}</select></label>`;
}
const header=mast('<span class="sc-sync-mark" aria-hidden="true">⤨</span> Sync','Relationship workspace');
function summary(state) {
  const open=state.records.filter(r=>r.stage!=='Won');
  return stats([['Open value',money(open.reduce((n,r)=>n+r.value,0))],['Active leads',open.length],['Won value',money(state.records.filter(r=>r.stage==='Won').reduce((n,r)=>n+r.value,0))]]);
}
function account(r) {
  return `<div class="sc-account"><span class="sc-avatar" data-hue="${r.id%4}">${initials(r.person)}</span><div><b>${r.person}</b><small>${r.company}</small></div></div>`;
}
function followButton(s) {
  return `<button type="button" class="sc-btn" data-action="follow" ${s.running?'disabled':''}>${s.running?'Running follow-up…':'Simulate follow-up'}</button>`;
}
function view(s,mode) {
  const r=s.records.find(row=>row.id===s.selected);
  const nearest = r.runs.at(-1);
  if(mode==='Pipeline') return header+`<div class="sc-body"><div class="sc-title"><h2>Deal pipeline</h2>${button('new','＋ Simulate inquiry')}</div>
    ${summary(s)}<div class="sc-board">${stages.map((name,i)=>{
      const rows=s.records.filter(row=>row.stage===name);
      return `<section><h3><i style="--stage-color:${['#6965ce','#44939d','#dd9f36','#6ca34d'][i]}"></i>${name} <small>${rows.length}</small></h3>
      ${rows.map(row=>`<button type="button" class="sc-deal" data-action="profile" data-id="${row.id}">${account(row)}<p>${money(row.value)} <span>↗</span></p></button>`).join('')||'<p class="sc-note">No leads in this stage.</p>'}</section>`;
    }).join('')}</div></div>`;
  if(mode==='Analytics') return header+`<div class="sc-body"><h2>Pipeline report</h2>${summary(s)}<h3>Value by stage</h3><div class="sc-bars">${stages.map(name=>{
    const total=s.records.filter(row=>row.stage===name).reduce((n,row)=>n+row.value,0);
    return `<div><span>${name}</span><meter value="${total}" max="${s.records.reduce((n,row)=>n+row.value,0)}" aria-label="${name} deal value"></meter><b>${money(total)}</b></div>`;
  }).join('')}</div><h3>Communication</h3>${stats([['Inquiries',s.records.length],['Follow-ups delivered',s.records.reduce((n,row)=>n+row.messages.filter(m=>!m.inbound).length,0)]])}</div>`;
  const intro=`<div class="sc-title"><h2>${mode==='Automation'?'Follow-up flow':mode==='Inbox'?'Team inbox':'Customer profile'}</h2>${selectLead(s)}</div>`;
  if(mode==='Customer profile') return header+`<div class="sc-body">${intro}<article class="sc-profile">${account(r)}<h3>${r.company}</h3><p>${r.messages[0].text}</p>
    ${stats([['Potential value',money(r.value)],['Messages',r.messages.length]])}${select('Pipeline stage','stage',stages,r.stage)}<div class="sc-actions">${button('go','Open conversation','Inbox')}${button('go','Inspect follow-up','Automation','sc-secondary')}</div></article></div>`;
  if(mode==='Inbox') return header+`<div class="sc-body">${intro}<div class="sc-actions">${button('new','＋ Simulate inquiry','','sc-secondary')}</div>
    <article class="sc-chat">${account(r)}<ol>${r.messages.map(m=>`<li class="${m.inbound?'inbound':'outbound'}"><small>${m.inbound?r.person:'Sync studio'}</small><p>${m.text}</p></li>`).join('')}</ol>
    <div class="sc-actions">${followButton(s)}${button('go','View execution','Automation','sc-secondary')}</div></article></div>`;
  const node = Math.min(s.detail,2);
  const inputs=[r.messages[0].text, 'Company · '+r.company, 'Demo inbox · '+r.person];
  const outputs=['Inquiry found for '+r.person,'Follow-up prepared for '+r.company,'New message in the shared inbox'];
  return header+`<div class="sc-body">${intro}<div class="sc-title">${account(r)}${followButton(s)}</div>
    <ol class="sc-flow">${steps.map((step,i)=>{
      const complete=nearest && i<nearest.done;
      const running=nearest?.status==='Running' && i===nearest.done;
      const status=complete?'Success':running?'Running':nearest?.status==='Running'?'Queued':'Idle';
      return `<li><button type="button" aria-pressed="${node===i}" data-state="${status}" data-action="node" data-id="${i}"><small>0${i+1} · ${status}</small><strong>${step}</strong></button></li>`;
    }).join('')}</ol><article class="sc-node"><h3>${steps[node]}</h3><small>Input</small><p>${inputs[node]}</p><small>Output</small><p>${nearest?.done>node?outputs[node]:'Awaiting execution'}</p></article>
    <h3>Execution history</h3><ul class="sc-lines">${[...r.runs].reverse().map(run=>`<li>Run ${run.id}<b>${run.done}/3 · ${run.status}</b></li>`).join('')||'<li>No runs for this account yet.</li>'}</ul></div>`;
}
export function mount(root,api) {
  return workspace(root,api,{theme:'sync',modes,seed,view,
    change(s,el,c) {
      if(el.dataset.field==='account') {s.selected=Number(el.value);s.detail=0;}
      if(el.dataset.field==='stage') {
        const r=s.records.find(row=>row.id===s.selected);
        if(stages.includes(el.value)) r.stage=el.value;
        c.announce(r.company+' moved to '+r.stage+'.');
      }
      c.render();
    },
    action(s,{action,id},c) {
      if(action==='go') return c.go(id);
      if(action==='profile') {s.selected=Number(id);return c.go('Customer profile');}
      if(action==='new') {
        const record=lead(s.records.at(-1).id+1,'New');
        s.records.push(record);s.selected=record.id;
        c.announce('Demo inquiry received from '+record.company+'.');
      }
      if(action==='node') s.detail=Number(id);
      if(action==='follow' && !s.running) {
        const r=s.records.find(row=>row.id===s.selected);
        const run={id:r.runs.length+1,done:0,status:'Running'};
        r.runs.push(run);s.running=r.id;
        function tick() {
          run.done++;
          if(run.done<steps.length) c.later(tick,550);
          else {
            r.messages.push({inbound:false,text:`Thanks for your brief, ${r.person.split(' ')[0]}. We’ll outline a discovery session for ${r.company}.`});
            run.status='Complete';s.running=null;c.announce('Follow-up delivered to the demo inbox.');
          }
          c.render();
        }
        c.later(tick,550);
      }
      c.render();
    },
    cancel(s) {
      if(s.running) s.records.find(r=>r.id===s.running).runs.at(-1).status='Cancelled';
      s.running=null;
    }
  });
}
