import {workspace, safe, select, button, mast, stats} from './studio-console.js';

const modes = ['Shipments', 'Tracking', 'Operations', 'Analytics'];
const stages = ['Manifested', 'In transit', 'Out for delivery', 'Delivered'];
const filters = ['All shipments', ...stages, 'Exception'];
const lanes = [
  ['DS-401', 'Caster Print', 'Printer proofs', 'North Quay', 1],
  ['DS-402', 'Wold Studio', 'Textile rolls', 'Market Yard', 2],
  ['DS-403', 'Sable Press', 'Bound editions', 'West Gate', 1],
  ['DS-404', 'Civic Works', 'Fitting samples', 'East Bank', 0],
  ['DS-405', 'Index Supply', 'Paper stock', 'North Quay', 3]
];
const locations = {
  'North Quay': [[80,154],[140,144],[172,118],[274,108],[300,59],[351,46]],
  'Market Yard': [[80,154],[140,144],[172,118],[274,108],[288,139],[380,133]],
  'West Gate': [[80,154],[66,105],[104,76],[92,47],[53,56]],
  'East Bank': [[80,154],[140,144],[174,174],[322,155],[361,182],[418,174]]
};
const clock = n => `${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;
function seed() {
  return {
    records: lanes.map(([id, customer, cargo, depot, stage], i) => ({
      id, customer, cargo, depot, stage, held: i === 2,
      events: stages.slice(0, stage + 1).map((name,j)=>({name,at:clock(420+i*7+j*18)}))
        .concat(i === 2 ? [{name:'Hold · gate access required',at:'08:10'}] : [])
    })),
    selected:'DS-401', filter:'All shipments', running:null, minute:540
  };
}
function map(record) {
  const route = locations[record.depot];
  const [lastX,lastY] = route.at(-1);
  const [x,y] = route[Math.round(record.stage*(route.length-1)/3)];
  const blocks = Array.from({length:77},(_,i)=>{
    const row = Math.floor(i/11), col = i%11;
    return `<rect x="${col*47-28}" y="${row*32-8}" width="${31+i%6}" height="${18+i%5}"/>`;
  }).join('');
  return `<figure class="sc-map"><svg viewBox="0 0 465 215" role="img" aria-label="Route from Central depot to ${record.depot}. Current status ${record.held?'on hold':stages[record.stage]}">
    <rect width="465" height="215" fill="#21393b"/><g transform="rotate(-9 230 110)" fill="#2e4747">${blocks}</g>
    <path d="M215 -30 Q220 24 246 57 T262 111 Q272 157 342 250" fill="none" stroke="#162f37" stroke-width="26"/>
    <path d="M-15 159 L150 136 L186 107 L286 95 L490 65 M52 -20 L92 78 L139 149 L186 242" stroke="#68817b" fill="none" stroke-width="3"/>
    <g fill="#c5d4c9" font-size="7.7" font-family="monospace" letter-spacing="1.2"><text x="23" y="33">WEST GATE</text><text x="320" y="27">NORTH QUAY</text><text x="353" y="156">EAST BANK</text><text x="32" y="176">CENTRAL DEPOT</text></g>
    <polyline points="${route.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#e6fa83" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="80" cy="154" r="4" fill="#e6fa83"/><circle cx="${lastX}" cy="${lastY}" r="4" fill="#233d3d" stroke="#e6fa83" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="11" fill="#e6fa83" opacity=".18"/><circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#b6cf60" stroke-width="2"/>
    </svg><figcaption><span>${record.id}</span> Central → ${record.depot}</figcaption></figure>`;
}
const status = record => record.held ? 'Exception' : stages[record.stage];
function selection(state) {
  return `<label class="sc-field"><span>Consignment</span><select data-field="shipment">${state.records.map(r=>
    `<option value="${r.id}" ${state.selected===r.id?'selected':''}>${r.id} · ${r.customer}</option>`).join('')}</select></label>`;
}
function timeline(r) {
  return `<ol class="sc-timeline">${r.events.map(e=>`<li><time>${e.at}</time><span>${safe(e.name)}</span></li>`).join('')}</ol>`;
}
function view(state,mode) {
  const r = state.records.find(row=> row.id===state.selected);
  const top = mast('⌁ Dispatch','Metropolitan freight / Control room');
  const summary = stats([['In network',state.records.filter(row=>row.stage<3).length],['On hold',state.records.filter(row=>row.held).length],['Delivered',state.records.filter(row=>row.stage===3).length]]);
  if (mode==='Shipments') {
    const filtered = state.records.filter(row=>state.filter==='All shipments'||status(row)===state.filter);
    return top + `<div class="sc-body"><h2>Network overview</h2>${map(r)}${summary}
      <div class="sc-title"><h3>Shipment register</h3>${select('Status','filter',filters,state.filter)}</div>
      <div class="sc-list">${filtered.map(row=>`<button type="button" class="sc-shipment" data-action="inspect" data-id="${row.id}"><strong>${row.id}</strong><span>${row.customer}<small>${row.depot}</small></span><em>${status(row)}</em><span aria-hidden="true">↗</span></button>`).join('')||'<p>No shipments match this status.</p>'}</div></div>`;
  }
  if(mode==='Analytics') return top+`<div class="sc-body"><h2>Network performance</h2>${summary}<h3>Shipments by status</h3><div class="sc-bars">${filters.slice(1).map(name=>{
    const n=state.records.filter(row=>status(row)===name).length;
    return `<div><span>${name}</span><meter value="${n}" max="${state.records.length}" aria-label="${name}"></meter><b>${n}</b></div>`;
  }).join('')}</div><h3>Destination load</h3><ul class="sc-lines">${Object.keys(locations).map(loc=>`<li>${loc}<b>${state.records.filter(row=>row.depot===loc && row.stage<3).length} open</b></li>`).join('')}</ul></div>`;
  const progress = r.stage<3 && !r.held && !state.running;
  const hold = r.held ? `<aside class="sc-hold"><strong>Access exception</strong><p>The receiver requires a gate pass. Confirm access to release this consignment.</p>${button('release','Confirm gate access',r.id)}</aside>` : '';
  const actionPanel = r.stage===3 ? '<p class="sc-note">Delivery confirmed. The shipment record is complete.</p>' :
    `<div class="sc-actions"><button type="button" class="sc-btn" data-action="advance" ${progress?'':'disabled'}>Mark ${stages[r.stage+1].toLowerCase()}</button>
    <button type="button" class="sc-btn sc-secondary" data-action="simulate" ${progress?'':'disabled'}>${state.running===r.id?'Progressing…':'Simulate delivery'}</button></div>`;
  return top+`<div class="sc-body"><div class="sc-title"><h2>${mode==='Operations'?'Operations desk':'Track freight'}</h2>${selection(state)}</div>
    ${mode==='Operations'?`<h3>Open exceptions</h3><div class="sc-actions">${state.records.filter(row=>row.held).map(row=>button('choose','Inspect '+row.id,row.id)).join('')||'<p>All exceptions cleared.</p>'}</div>`:''}
    ${map(r)}<div class="sc-title"><div><small>${r.id} · ${r.cargo}</small><h3>${r.customer}</h3></div><em>${status(r)}</em></div>${hold}${actionPanel}<h3>Scan history</h3>${timeline(r)}</div>`;
}
function advance(state,r,controls) {
  if(r.stage>=3 || r.held) return;
  r.stage++;
  state.minute+=5;
  r.events.push({name:stages[r.stage],at:clock(state.minute)});
  controls.announce(r.id+' · '+stages[r.stage]);
}
export function mount(root,api) {
  return workspace(root,api,{theme:'dispatch',modes,seed,view,
    change(s,el,c) {
      if(el.dataset.field==='filter') s.filter=el.value;
      if(el.dataset.field==='shipment') s.selected=el.value;
      c.render();
    },
    action(s,{action,id},c) {
      if(action==='inspect'||action==='choose') {
        s.selected=id;
        if(action==='inspect') c.go('Tracking'); else c.render();
        return;
      }
      const r=s.records.find(row=>row.id===s.selected);
      if(action==='release' && r.held) {
        r.held=false;
        r.events.push({name:'Gate access confirmed',at:clock(++s.minute)});
        c.announce('Gate access confirmed.');
      }
      if(action==='advance' && !s.running) advance(s,r,c);
      if(action==='simulate' && !s.running && !r.held && r.stage<3) {
        s.running=r.id;
        function tick() {
          advance(s,r,c);
          if(r.stage<3) c.later(tick,650); else s.running=null;
          c.render();
        }
        c.later(tick,650);
      }
      c.render();
    },
    cancel(s) { s.running=null; }
  });
}
