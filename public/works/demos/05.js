import {createCanvas, money} from './operations-ui.js';

const steps = [
  ['Order received', 'Trigger', 550, 'Storefront event', 'Order envelope'],
  ['Validate order', 'Condition', 450, 'Order envelope + available units', 'Validated quantity'],
  ['Update inventory', 'Inventory', 650, 'Validated quantity', 'Reserved units'],
  ['Generate invoice', 'Billing', 750, 'Item price × quantity', 'Draft receipt'],
  ['Customer confirmation', 'Message', 600, 'Draft receipt', 'Local confirmation'],
  ['Synchronize dashboard', 'Sync', 500, 'Completed order', 'Posted transaction']
];
const seed = () => ({
  stock: 6, qty: 2, attempt: 1, selected: 0, active: -1, status: 'idle', outputs: [], logs: [],
  transactions: [{ id: 1, qty: 2, value: 96 }]
});
const runId = n => `RL-${String(n).padStart(4,'0')}`;
function nodes(s) {
  return `<div class="rel-nodes">${steps.map(([title,type],i) => {
    const stage = s.outputs[i] ? 'success' : i === s.active ? (s.status === 'error' ? 'error' : 'running') : s.status === 'running' ? 'queued' : 'idle';
    return `<button data-node="${i}" data-focus="n${i}" aria-pressed="${s.selected===i}" data-stage="${stage}"><span class="rel-index">${String(i+1).padStart(2,'0')}</span><span><small>${type}</small><b>${title}</b></span><i aria-label="${stage}"></i></button>`;
  }).join('')}</div>`;
}
function inspector(s) {
  const i=s.selected;
  return `<div class="rel-inspect"><small>NODE ${String(i+1).padStart(2,'0')} / INSPECTOR</small><h3>${steps[i][0]}</h3><dl><dt>Input</dt><dd>${steps[i][3]}</dd><dt>Output</dt><dd>${s.outputs[i] || (s.status === 'error' && s.active === i ? 'Rejected · insufficient stock' : steps[i][4] + ' · awaits execution')}</dd></dl></div>`;
}
function trigger(s) {
  return `<form data-run class="rel-run"><label>Desk light · ${money(48)} each<select name="qty" data-qty data-focus="qty" ${s.status==='running'?'disabled':''}>${[1,2,3,4,6,8].map(q=>`<option value="${q}" ${q===s.qty?'selected':''}>${q} ${q===1?'unit':'units'}</option>`).join('')}</select></label><button type="submit" class="op-primary" data-focus="run" ${s.status==='running'?'disabled':''}>${s.status==='running'?'Running…':'▶ Run order'}</button></form>`;
}
function view(s, mode) {
  const latest = s.transactions.at(-1);
  let body;
  if (mode === 'Invoice') body = `<div class="rel-sheet"><small>DEMO INVOICE</small><h3>${runId(latest.id)}</h3><p>Northline Supply · Studio desk light</p><dl><dt>Quantity</dt><dd>${latest.qty}</dd><dt>Unit price</dt><dd>${money(48)}</dd><dt>Total</dt><dd>${money(latest.value)}</dd></dl><small>Confirmation simulated locally</small></div>`;
  else if (mode === 'Connected systems') body = `<div class="rel-systems">${[['Inventory',s.stock + ' units','Desk lights available'],['Order dashboard',s.transactions.length,'Completed orders'],['Billing',money(s.transactions.reduce((t,x)=>t+x.value,0)),'Invoiced value'],['Messaging',s.transactions.length,'Local confirmations']].map(([label,value,desc])=>`<div><small>${label}</small><strong>${value}</strong><span>${desc}</span></div>`).join('')}</div>`;
  else if (mode === 'Execution logs') body = `<div class="rel-inspect"><small>EVENT STREAM</small><h3>${s.logs.length ? runId(s.attempt) : 'Last posted transaction'}</h3><ol class="rel-log">${(s.logs.length?s.logs:[runId(latest.id)+' · '+latest.qty+' units posted', 'Inventory and dashboard synchronized.', 'Local confirmation recorded.']).map(log=>`<li>${log}</li>`).join('')}</ol></div>`;
  else body = `${nodes(s)}${inspector(s)}`;
  return `<div class="rel-top"><b><i>⇄</i> Relay</b><small>Automation studio</small></div><div class="op-body"><span class="rel-path">WORKFLOWS / ORDER OPERATIONS</span><h2>${['Workflow','Run simulation'].includes(mode)?'Order orchestration':mode}</h2><div class="rel-caption"><span class="rel-dot"></span>${s.status==='running' ? 'Executing '+runId(s.attempt) : s.status==='error' ? 'Order rejected · insufficient stock' : s.status==='success'?'Completed '+runId(s.attempt):'Ready to simulate'} <span>· ${s.stock} in stock</span></div>${trigger(s)}${body}</div>`;
}
export function mount(root,api) {
  const ui=createCanvas(root,api,{seed,first:'Workflow',theme:'rel',view});
  let timer;
  const s=ui.state;
  function step(i) {
    s.active=i; s.selected=i; s.logs.push(`${String(i+1).padStart(2,'0')} · ${steps[i][0]}`);
    ui.render();
    timer=setTimeout(()=>{
      if (i===1 && s.qty>s.stock) {
        s.status='error'; s.logs.push(`Rejected: ${s.qty} requested, ${s.stock} available. No transaction posted.`);
        ui.render(); api.announce('Order rejected. Choose a smaller quantity or reset the demo.'); return;
      }
      const id=runId(s.attempt), value=s.qty*48;
      const outputs=[`${id} · ${s.qty} units`,`${s.qty} units validated`,`${s.qty} units reserved for posting`,`${id} · ${money(value)}`,`Local confirmation prepared for ${id}`,`Posted ${money(value)} to the dashboard`];
      s.outputs[i]=outputs[i]; s.logs.push(outputs[i]);
      if(i+1<steps.length) return step(i+1);
      s.stock-=s.qty; s.transactions.push({id:s.attempt,qty:s.qty,value});
      s.active=-1; s.status='success'; ui.render(); api.announce(`${id} completed. Invoice and stock updated.`);
    },steps[i][2]);
  }
  ui.on('change',e=>{ if(e.target.matches('[data-qty]') && s.status!=='running') s.qty=Number(e.target.value); });
  ui.on('click',e=>{
    const button=e.target.closest('[data-node]');
    if(button){s.selected=Number(button.dataset.node);ui.render();}
  });
  ui.on('submit',e=>{
    if(!e.target.matches('[data-run]')) return;
    e.preventDefault();
    if(s.status==='running') return;
    s.attempt++; s.active=-1; s.outputs=[]; s.logs=[]; s.status='running';
    step(0);
  });
  return { setMode:ui.setMode,
    reset(){clearTimeout(timer);ui.reset();},
    destroy(){
      clearTimeout(timer);
      if(s.status==='running') {
        s.active=-1;s.status='idle';s.outputs=[];
        s.logs.push('Run cancelled on exit. Staged changes discarded.');
      }
      ui.destroy();
    }
  };
}
