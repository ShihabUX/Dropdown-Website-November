const currency = n=>'$'+n.toLocaleString('en-US');
const states = {
 '04': [
  {label:'Last 7 days',value:828,rows:[['Order #1080','Packed',168],['Order #1079','Shipped',32]],bars:[168,32,288,144,48,64,84]},
  {label:'Last 30 days',value:2012,rows:[['Order #1080','Shipped',168],['Order #1078','Packed',288]],bars:[336,224,288,360,288,180,336]}
 ],
 '07': [
  {label:'June · Net cash flow',value:6510,rows:[['Studio fees','Income',8240],['Operating costs','Expenses',1730]],bars:[600,1200,900,1450,820,1040,500]},
  {label:'Quarter · Net cash flow',value:15960,rows:[['Studio fees','Income',22440],['Operating costs','Expenses',6480]],bars:[1800,2200,1960,3200,2400,2800,1600]}
 ]
};
export function liveMarkup(project) {
  const id=project.id;
  const head='<div class="lp-head"><b>'+project.title+'</b><span>DEMO WORKSPACE</span></div>';
  if(states[id])return head+'<div class="lp-body"><small data-label></small><strong class="lp-value" data-value></strong><div class="lp-bars">'+Array.from({length:7},()=>'<i></i>').join('')+'</div><div class="lp-rows"></div></div>';
  if(id==='05')return head+'<div class="lp-body"><small>ORDER ORCHESTRATION</small><h3>One order. Every system.</h3><div class="lp-flow">'+['Order received','Validate stock','Update inventory','Invoice ready','Confirmation','Dashboard synced'].map((s,i)=>'<span data-node="'+i+'"><i></i>'+s+'</span>').join('')+'</div><div class="lp-log">Ready for order RL-0002</div></div>';
  if(id==='08')return head+'<div class="lp-body"><small>DINING ROOM / SERVICE</small><div class="lp-service"><div class="lp-tables">'+[1,2,3,4].map(n=>'<i data-table="'+n+'">'+n+'</i>').join('')+'</div><div class="lp-ticket"><small>TABLE 01</small><h3>Kitchen ticket</h3><p>2 × Ricotta ravioli</p><p>Subtotal $48.00</p><p>Tax $2.40</p><strong>Total $50.40</strong><span data-status>Order received</span></div></div></div>';
  if(id==='10')return head+'<div class="lp-body"><small>DS-401 / NORTH QUAY</small><svg class="lp-map" viewBox="0 0 400 150"><path class="lp-streets" d="M0 30H400M0 75H400M0 120H400M60 0V150M150 0V150M250 0V150M340 0V150"/><path class="lp-route" d="M30 120H150V75H250V30H365"/><circle class="lp-marker" r="7" cx="30" cy="120"/></svg><div class="lp-delivery"><strong data-status>At central depot</strong><span data-progress>0 / 3 scans</span></div></div>';
  return head+'<div class="lp-body"><small>RELATIONSHIP WORKSPACE</small><h3>A conversation becomes a project.</h3><div class="lp-pipeline"><span>New <b data-count>1</b></span><span>Qualified <b data-count>0</b></span><span>Proposal <b data-count>0</b></span><article class="lp-lead"><i>MV</i><strong>Mira Vale</strong><small>Vale Editions</small><b>$4,400</b></article></div><div class="lp-log">New inquiry received</div></div>';
}
export function createLivePreview(root, project) {
  root.innerHTML=liveMarkup(project);
  root.className='live-preview live-'+project.slug;
  let phase=-1;
  let previousValue=0;
  function render(time) {
    const next=Math.floor(time/1600)%6;
    const fraction=(time%1600)/1600;
    if(states[project.id]) {
      const data=states[project.id][next%2];
      if(next!==phase){
        previousValue=phase<0?data.value:states[project.id][phase%2].value;
        root.querySelector('[data-label]').textContent=data.label;
        root.querySelector('.lp-rows').innerHTML=data.rows.map(([name,status,value])=>'<div><span>'+name+'</span><span>'+status+'</span><b>'+currency(value)+'</b></div>').join('');
        root.querySelectorAll('.lp-bars i').forEach((bar,i)=>bar.style.setProperty('--bar',data.bars[i]/Math.max(...data.bars)));
      }
      const t=Math.min(1,fraction*3);
      root.querySelector('[data-value]').textContent=currency(Math.round(previousValue+(data.value-previousValue)*(1-(1-t)**3)));
    } else if(project.id==='10'){
      const path=root.querySelector('.lp-route'),length=path.getTotalLength(),progress=(time%9600)/9600;
      const point=path.getPointAtLength(length*progress);
      root.querySelector('.lp-marker').setAttribute('cx',point.x);root.querySelector('.lp-marker').setAttribute('cy',point.y);
      const stage=Math.min(3,Math.floor(progress*4));
      root.querySelector('[data-status]').textContent=['At central depot','In transit','Out for delivery','Delivered'][stage];
      root.querySelector('[data-progress]').textContent=stage+' / 3 scans';
    } else if(next!==phase) {
      if(project.id==='05'){
        root.querySelectorAll('[data-node]').forEach((el,i)=>el.dataset.state=i<next?'done':i===next?'active':'queued');
        root.querySelector('.lp-log').textContent=['RL-0002 · 2 desk lights','$96 order validated','Stock 6 → 4 units','Invoice RL-0002 · $96','Demo confirmation queued','Complete · $96 posted'][next];
      } else if(project.id==='08'){
        root.querySelector('[data-table="1"]').dataset.active=String(next<5);
        root.querySelector('[data-status]').textContent=['Order received','Sent to kitchen','Preparing','Ready to serve','Check closed','Sales +$50.40'][next];
      } else {
        const stage=Math.min(2,Math.floor(next/2));
        root.querySelector('.lp-lead').style.setProperty('--column',stage);
        root.querySelectorAll('[data-count]').forEach((el,i)=>el.textContent=i===stage?'1':'0');
        root.querySelector('.lp-log').textContent=['New inquiry received','Customer record created','Discovery complete','Follow-up prepared','Proposal sent','Demo follow-up delivered'][next];
      }
    }
    phase=next;
    root.dataset.phase=String(next);
  }
  render(0);
  return {render};
}
