import { dollars, productView } from './studio-tools.js';

const menu = [
  {id:'ravioli',name:'Ricotta ravioli',detail:'Brown butter, garden sage',price:1850,recipe:{pasta:1,sage:1}},
  {id:'salad',name:'Garden leaves',detail:'Lemon, radish, herbs',price:950,recipe:{greens:1,lemons:1}},
  {id:'bread',name:'House focaccia',detail:'Rosemary, flaked salt',price:650,recipe:{focaccia:1}},
  {id:'spritz',name:'Citrus spritz',detail:'Soda, bitter orange',price:750,recipe:{orange:1}}
];
const pantry = {
  pasta:['Fresh pasta',12],sage:['Sage butter',12],greens:['Garden greens',10],
  lemons:['Lemon dressing',10],focaccia:['Focaccia',8],orange:['Blood orange cordial',14]
};
const stages = ['Queued','Preparing','Ready','Closed'];
const pictures = [
 '<path d="m11 21 12-13 12 12-12 13z m13 9 12-13 12 12-12 13z"/><path d="m19 20 4-5 5 5-5 6z m13 8 4-5 5 5-5 6z"/>',
 '<path d="M7 25q3 16 21 16 16 0 21-16zM11 23q0-10 8-8-2-9 6-10 7 2 7 11 11-10 15-1 0 6-7 8M17 18l8 8m7-13-3 12"/>',
 '<path d="M8 27Q8 16 24 12l10-1q15 2 16 15l-5 7-22 7Q10 40 8 27z M9 27q8 5 17 2l22-7M18 19l3 3m5-7 4 3m5-4 4 3"/>',
 '<path d="M14 12h26L28 30v9m-8 2h16M18 18h18M33 12q3-9 10-7l-3 8"/><circle cx="26" cy="21" r="2"/>'
];
const quantity = basket => Object.values(basket).reduce((a,b)=>a+b,0);
function bill(basket) {
  const subtotal = menu.reduce((v,m)=>v+(basket[m.id]||0)*m.price,0);
  const tax = Math.round(subtotal*.05);
  return {subtotal,tax,total:subtotal+tax};
}
const number = t => String(t).padStart(2,'0');
function seed(){
  return {table:1, drafts:{}, nextId:105, orders:[
    {id:101,table:2,items:{ravioli:2,spritz:2},stage:3},
    {id:102,table:3,items:{salad:1,bread:1},stage:3},
    {id:103,table:4,items:{ravioli:1,bread:1},stage:1},
    {id:104,table:5,items:{salad:2,spritz:2},stage:0}
  ]};
}
function remaining(orders){
  const stock = Object.fromEntries(Object.entries(pantry).map(([id,p])=>[id,p[1]]));
  for (const order of orders) for(const dish of menu) {
    for (const [id,qty] of Object.entries(dish.recipe)) stock[id]-=(order.items[dish.id]||0)*qty;
  }
  return stock;
}
const available = (stock,dish) => Math.min(...Object.entries(dish.recipe).map(([id,n])=>Math.floor(stock[id]/n)));
const describe = items => menu.filter(d=>items[d.id]).map(d=>`${items[d.id]} × ${d.name}`).join(' · ');

export function mount(root,{state,announce}){
  if(!state.orders)Object.assign(state,seed());
  const view=productView(root,'th-product','./tablehouse.css');
  let mode='POS';
  const openTable = table => state.orders.find(o=>o.table===table && o.stage<3);
  function orderCard(o) {
    const actions=['Start preparing','Mark ready','Close bill'];
    return `<article class="th-ticket"><div><strong>Table ${number(o.table)}</strong><small>Ticket #${o.id}</small></div>
      <p>${describe(o.items)}</p><div><b>${dollars(bill(o.items).total)}</b><span class="th-status">${stages[o.stage]}</span></div>
      ${o.stage<3?`<button type="button" data-key="advance-${o.id}" data-advance="${o.id}">${actions[o.stage]}</button>`:''}</article>`;
  }
  function pos(){
    const basket=state.drafts[state.table]||{}, current=openTable(state.table), totals=bill(basket);
    const stock=remaining([...state.orders,{items:basket}]);
    return `<label class="th-select">Table <select data-key="table">${Array.from({length:6},(_,i)=>`<option value="${i+1}"${state.table===i+1?' selected':''}>Table ${number(i+1)}</option>`).join('')}</select></label>
      ${current?orderCard(current):`<div class="th-pos"><div class="th-menu">${menu.map((d,i)=>`<button class="th-food" data-add="${d.id}" data-key="menu-${d.id}" ${available(stock,d)<1?'disabled':''}>
        <svg aria-hidden="true" viewBox="0 0 56 48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">${pictures[i]}</svg>
        <strong>${d.name}</strong><small>${d.detail}</small><span>${dollars(d.price)} <i>${available(stock,d)<1?'Sold out':'+'}</i></span></button>`).join('')}</div>
      <div class="th-check"><h3>Table ${number(state.table)}</h3><small>Open check</small>
        ${quantity(basket)?menu.filter(d=>basket[d.id]).map(d=>`<div class="th-item"><span>${d.name}<br><small>${basket[d.id]} × ${dollars(d.price)}</small></span><button data-cut="${d.id}" data-key="cut-${d.id}" aria-label="Remove one ${d.name}">−</button></div>`).join(''):'<p>Choose a dish to start this check.</p>'}
        <div class="th-bill"><span>Subtotal<b>${dollars(totals.subtotal)}</b></span><span>Tax · 5%<b>${dollars(totals.tax)}</b></span><span>Total<b>${dollars(totals.total)}</b></span></div>
        <button class="th-submit" data-key="send" data-send ${quantity(basket)?'':'disabled'}>Send to kitchen</button></div></div>`}`;
  }
  function render(){
    let body;
    if(mode==='POS')body=pos();
    if(mode==='Tables')body=`<div class="th-floor">${Array.from({length:6},(_,i)=>{
      const t=i+1,o=openTable(t),draft=state.drafts[t];
      return `<div class="th-table"><strong>${number(t)}</strong><small>${o?stages[o.stage]:quantity(draft||{})?'Draft check':'Available'}</small>
        ${o?orderCard(o):`<p>${draft&&quantity(draft)?describe(draft):'Ready for an order'}</p>`}</div>`;}).join('')}</div>`;
    if(mode==='Kitchen'){
      const open=state.orders.filter(o=>o.stage<3);
      body=`<div class="th-kitchen">${open.map(orderCard).join('')||'<p>All tickets are closed. Start a table order in POS.</p>'}</div>`;
    }
    if(mode==='Inventory'){
      const stock=remaining(state.orders);
      body=`<p class="th-caption">Portions available after tickets sent to the kitchen.</p><div class="th-list">${Object.entries(pantry).map(([id,[name,total]])=>
        `<div><span>${name}</span><meter value="${stock[id]}" min="0" max="${total}"></meter><b>${stock[id]} / ${total}</b></div>`).join('')}</div>`;
    }
    if(mode==='Sales'){
      const sold=state.orders.filter(o=>o.stage===3), gross=sold.reduce((v,o)=>v+bill(o.items).total,0);
      body=`<div class="th-sales"><div><small>Closed checks</small><b>${sold.length}</b></div><div><small>Sales incl. tax</small><b>${dollars(gross)}</b></div></div>
        <div class="th-kitchen">${[...sold].reverse().map(orderCard).join('')}</div>`;
    }
    const titles={POS:'À la carte',Tables:'The dining room',Kitchen:'Kitchen rail',Inventory:'Pantry stock',Sales:'Service takings'};
    view.paint(`<header class="th-head"><strong>Tablehouse</strong><span>Dining room operations</span></header>
      <div class="th-body"><h2>${titles[mode]}</h2>${body}</div>`);
  }
  view.on('change',e=>{if(e.target.dataset.key==='table'){state.table=Number(e.target.value);render();}});
  view.on('click',e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled)return;
    const {add,cut,advance}=button.dataset;
    if(advance){
      const order=state.orders.find(o=>o.id===Number(advance));if(!order||order.stage>=3)return;
      order.stage++;announce(`Ticket ${order.id}: ${stages[order.stage]}.`);
    }else{
      if(openTable(state.table))return;
      const basket=state.drafts[state.table]||={};
      if(add){
        const d=menu.find(m=>m.id===add);
        if(!d||available(remaining([...state.orders,{items:basket}]),d)<1)return;
        basket[add]=(basket[add]||0)+1;announce(`${d.name} added. Total ${dollars(bill(basket).total)}.`);
      }else if(cut&&basket[cut]){basket[cut]--;if(!basket[cut])delete basket[cut];announce('One item removed.');}
      else if(button.hasAttribute('data-send')&&quantity(basket)){
        if(Object.values(remaining([...state.orders,{items:basket}])).some(n=>n<0)){
          announce('A dish on this check is sold out. Remove it before sending.');return;
        }
        state.orders.push({id:state.nextId++,table:state.table,items:{...basket},stage:0});
        delete state.drafts[state.table];announce('Ticket sent to kitchen. Inventory updated.');
      }else return;
    }
    render();
  });
  render();
  return {setMode(value){mode=value;render();},reset(){Object.assign(state,seed());render();},destroy:view.destroy};
}
