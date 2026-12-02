import { dollars, escapeText, productView } from './studio-tools.js';

const months = ['2026-04', '2026-05', '2026-06'];
const categories = ['Operations', 'Supplies', 'Travel', 'Rent'];
const entries = [
  ['04-03','Meridian Press','Income',380000], ['04-05','South Studio','Rent',84000],
  ['04-12','Field Supplies','Supplies',28500], ['04-22','Civic Editions','Income',248000],
  ['05-03','Meridian Press','Income',410000], ['05-05','South Studio','Rent',84000],
  ['05-09','Print Desk','Supplies',46200], ['05-17','Northline Rail','Travel',17500],
  ['05-23','Archive Works','Income',314000], ['05-29','Folio Systems','Operations',22000],
  ['06-03','Meridian Press','Income',445000], ['06-05','South Studio','Rent',84000],
  ['06-08','Folio Systems','Operations',26000], ['06-14','Union Paper','Supplies',43500],
  ['06-18','Northline Rail','Travel',19500], ['06-23','Civic Editions','Income',379000]
];
const monthName = month => new Date(month + '-01T12:00:00Z').toLocaleDateString('en-US',{month:'long', timeZone:'UTC'});
const shortDate = date => new Date(date + 'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const summarize = rows => rows.reduce((s, r) => {
  if (r.category === 'Income') s.income += r.amount;
  else s.expense += r.amount;
  return s;
}, {income:0, expense:0});
function seed() {
  return {range:months[2], category:'All', question:0,
    rows:entries.map(([day, description, category, amount], i) =>
      ({id:i+1,date:'2026-'+day,description,category,amount}))};
}
const questions = ['Where did we spend the most?', 'What is our net cash flow?', 'How many receipts came in?'];
const options = (values, selected) => values.map(v => `<option${v===selected?' selected':''}>${v}</option>`).join('');

export function mount(root, {state, announce}) {
  if (!state.rows) Object.assign(state, seed());
  const view = productView(root, 'ledger-product', './ledger.css');
  let mode = 'Overview';
  function selectRows() {
    return state.rows.filter(r => state.range==='all' || r.date.startsWith(state.range));
  }
  function rowsTable(rows, limit=Infinity) {
    const sorted = [...rows].sort((a,b) => b.date.localeCompare(a.date) || b.id-a.id).slice(0,limit);
    return sorted.length ? `<div class="ld-entries">${sorted.map(r=>`<div class="ld-row">
      <span><strong>${escapeText(r.description)}</strong><small>${r.category} · ${shortDate(r.date)}</small></span>
      <b class="${r.category==='Income'?'ld-positive':''}">${r.category==='Income'?'+':'−'}${dollars(r.amount)}</b>
      </div>`).join('')}</div>` : '<p>No expenses in this category for this period.</p>';
  }
  function chart(rows) {
    const periods = state.range==='all' ? months : ['01–07','08–14','15–21','22–end'];
    const values = periods.map((p,i) => summarize(rows.filter(r => state.range==='all' ?
      r.date.startsWith(p) : Math.min(3, Math.floor((Number(r.date.slice(-2))-1)/7))===i)));
    const max = Math.max(1,...values.flatMap(v=>[v.income,v.expense]));
    return `<figure class="ld-chart"><figcaption>Cash activity <span>● In &nbsp; ◌ Out</span></figcaption>
      <div class="ld-bars">${values.map((v,i)=>`<div class="ld-bin"><div aria-label="In ${dollars(v.income)}, out ${dollars(v.expense)}" title="In ${dollars(v.income)}, out ${dollars(v.expense)}">
        <i style="height:${100*v.income/max}%"></i><i style="height:${100*v.expense/max}%"></i></div>
        <small>${state.range==='all'?monthName(periods[i]).slice(0,3):periods[i]}</small></div>`).join('')}</div></figure>`;
  }
  function render() {
    const rows = selectRows(), totals = summarize(rows), net = totals.income-totals.expense;
    const expenses = categories.map(name=>[name,rows.filter(r=>r.category===name).reduce((s,r)=>s+r.amount,0)]).sort((a,b)=>b[1]-a[1]);
    const totalsView = `<div class="ld-stats"><div><small>Net cash flow</small><b>${dollars(net)}</b></div><div><small>Money in</small><b>${dollars(totals.income)}</b></div><div><small>Money out</small><b>${dollars(totals.expense)}</b></div></div>`;
    let content;
    if (mode==='Overview') content = totalsView+chart(rows)+'<h3>Recent activity</h3>'+rowsTable(rows,4);
    if (mode==='Transactions') content = '<h3>Account activity</h3>'+rowsTable(rows);
    if (mode==='Expenses') {
      const filtered = rows.filter(r=>r.category!=='Income' && (state.category==='All'||r.category===state.category));
      content = `<div class="ld-line"><h3>Expense ledger</h3><label>Category <select data-key="category">${options(['All',...categories],state.category)}</select></label></div>
        ${rowsTable(filtered)}<h3>Record a demo expense</h3><form class="ld-form">
        <label>Description<input required maxlength="60" name="description" placeholder="Paper samples" autocomplete="off"></label>
        <label>Amount (USD)<input required name="amount" type="number" min="0.01" max="999999" step=".01" placeholder="48.00"></label>
        <label>Category<select name="category">${options(categories,state.category)}</select></label>
        <label>Date<input required name="date" type="date" min="2026-04-01" max="2026-06-30" value="${state.range==='all'?'2026-06':state.range}-24"></label>
        <button type="submit" data-key="add">Add expense</button></form>`;
    }
    if (mode==='Reports') content = totalsView+chart(rows)+`<h3>Spending by category</h3>${expenses.map(([name,amount])=>
      `<div class="ld-spend"><span>${name}</span><b>${dollars(amount)}</b><meter min="0" max="${totals.expense||1}" value="${amount}"></meter></div>`).join('')}`;
    if (mode==='AI assistant demo') {
      const receipts = rows.filter(r=>r.category==='Income').length;
      const answers = [
        `${expenses[0][0]} accounts for ${dollars(expenses[0][1])} of the ${dollars(totals.expense)} spent in this period.`,
        `Net cash flow is ${dollars(net)}. That’s ${dollars(totals.income)} received less ${dollars(totals.expense)} paid.`,
        `There ${receipts===1?'was':'were'} ${receipts} incoming payment${receipts===1?'':'s'}, totaling ${dollars(totals.income)}.`
      ];
      content = `<h3>Ask the ledger</h3><div class="ld-questions">${questions.map((q,i)=>
        `<button data-key="ask-${i}" data-question="${i}" aria-pressed="${state.question===i}">${q}</button>`).join('')}</div>
        <blockquote aria-live="polite"><small>Calculated from ${rows.length} demo transactions</small>${answers[state.question]}</blockquote>`;
    }
    view.paint(`<header class="ld-brand"><strong><i aria-hidden="true"></i>Ledger</strong><span>Finance workspace</span></header>
      <div class="ld-body"><div class="ld-line"><h2>${mode==='Overview'?'Financial overview':mode}</h2><label>Period <select data-key="range">
      ${months.map(m=>`<option value="${m}"${m===state.range?' selected':''}>${monthName(m)} 2026</option>`).join('')}<option value="all"${state.range==='all'?' selected':''}>Full quarter</option></select></label></div>
      ${content}</div>`);
  }
  view.on('change', e => {
    const key=e.target.dataset.key;
    if (key==='range' || key==='category') { state[key]=e.target.value; render(); }
  });
  view.on('click', e => {
    const button=e.target.closest('[data-question]');
    if (button) {state.question=Number(button.dataset.question);render();}
  });
  view.on('submit', e => {
    e.preventDefault();
    const form=e.target, fields=new FormData(form), description=fields.get('description').trim();
    if (!description) {form.elements.description.setCustomValidity('Enter an expense description.');form.reportValidity();return;}
    if (!form.reportValidity()) return;
    const date=fields.get('date'), category=fields.get('category');
    state.rows.push({id:Math.max(...state.rows.map(r=>r.id))+1,date,category,description,amount:Math.round(Number(fields.get('amount'))*100)});
    if (state.range!=='all') state.range=date.slice(0,7);
    if (state.category!=='All') state.category=category;
    render();announce('Expense recorded. Financial totals updated.');
  });
  view.on('input', e => {if (e.target.name==='description') e.target.setCustomValidity('');});
  render();
  return {setMode(value){mode=value;render();},reset(){Object.assign(state,seed());render();},destroy:view.destroy};
}
