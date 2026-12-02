import { createCanvas, money, optionList } from './operations-ui.js';

const catalog = [
  { sku: 'OB-101', name: 'Task lamp', price: 84, stock: 18, color: '#68768d' },
  { sku: 'OB-102', name: 'Desk tray', price: 32, stock: 26, color: '#b76948' },
  { sku: 'OB-103', name: 'Oak riser', price: 72, stock: 7, color: '#b69a70' },
  { sku: 'OB-104', name: 'Grid journal', price: 16, stock: 43, color: '#8d9f9c' }
];
const statuses = ['Processing', 'Packed', 'Shipped'];
const periods = ['Last 7 days', 'Last 30 days', 'Last 90 days'];
const seed = () => ({
  period: periods[1], filter: 'All statuses', stocks: catalog.map(item => item.stock), report: null,
  orders: [0, 0, 1, 2, 3, 5, 6, 8, 9, 12, 15, 17, 21, 24, 28, 30, 42, 49, 65, 82].map((age, i) => ({
    id: 1080 - i, age, product: i % 4, qty: [2, 1, 4, 2, 3][i % 5], status: statuses[i % 3]
  }))
});
const total = order => order.qty * catalog[order.product].price;
const days = state => [7, 30, 90][periods.indexOf(state.period)];
const inPeriod = state => state.orders.filter(order => order.age < days(state));
const sum = (items, select) => items.reduce((acc, item) => acc + select(item), 0);
const dateAt = age => new Date(Date.UTC(2026, 10, 30 - age)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const metrics = state => {
  const rows = inPeriod(state);
  return [
    ['Order value', money(sum(rows, total))], ['Orders', rows.length],
    ['Awaiting dispatch', rows.filter(row => row.status !== 'Shipped').length],
    ['Units on hand', sum(state.stocks, n => n)]
  ];
};
function chart(state) {
  const rows = inPeriod(state), span = days(state);
  const buckets = Array.from({ length: 7 }, (_, i) => {
    const from = Math.floor((6 - i) * span / 7), to = Math.floor((7 - i) * span / 7);
    return { value: sum(rows.filter(order => order.age >= from && order.age < to), total), date: dateAt(from) };
  });
  const max = Math.max(1, ...buckets.map(b => b.value));
  return `<section class="orb-panel"><h3>Order value over time</h3><div class="orb-chart" role="img" aria-label="${buckets.map(b => b.date + ' ' + money(b.value)).join(', ')}">${buckets.map(b => `<div><span>${money(b.value)}</span><i style="--h:${100*b.value/max}%"></i><small>${b.date}</small></div>`).join('')}</div></section>`;
}
function orderList(rows, editable) {
  return rows.length ? `<div class="orb-orders">${rows.map(row => `<div class="orb-row"><div><strong>#${row.id}</strong><small>${dateAt(row.age)} · ${catalog[row.product].name} × ${row.qty}</small></div><b>${money(total(row))}</b>${editable && row.status !== 'Shipped' ? `<label><span class="op-sr">Status for order ${row.id}</span><select data-order="${row.id}" data-focus="o${row.id}">${optionList(statuses.slice(statuses.indexOf(row.status)), row.status)}</select></label>` : `<span class="orb-status">${row.status}</span>`}</div>`).join('')}</div>` : '<p>No orders match this status in the selected period.</p>';
}
function products(state) {
  return `<div class="orb-inventory">${catalog.map((item,i) => `<div class="orb-stock"><i style="--swatch:${item.color}"></i><div><strong>${item.name}</strong><small>${item.sku} · ${money(item.price)}</small></div><span>${state.stocks[i]} available</span><div><button type="button" data-adjust="-1" data-sku="${i}" data-focus="less${i}" aria-label="Remove one ${item.name}" ${!state.stocks[i] ? 'disabled' : ''}>−</button> <button type="button" data-adjust="1" data-sku="${i}" data-focus="more${i}" aria-label="Add one ${item.name}">+</button></div></div>`).join('')}</div>`;
}
function view(state, mode) {
  const rows = inPeriod(state);
  let body;
  if (mode === 'Orders') body = `<div class="orb-panel"><label>Status <select data-filter data-focus="filter">${optionList(['All statuses', ...statuses], state.filter)}</select></label>${orderList(rows.filter(row => state.filter === 'All statuses' || row.status === state.filter), true)}</div>`;
  else if (mode === 'Inventory') body = `<div class="orb-panel"><h3>Stock ledger</h3>${products(state)}</div>`;
  else if (mode === 'Reports') body = `<div class="orb-panel"><h3>Operations statement</h3><p>Capture this period’s order value, open work and stock on hand.</p><button class="op-primary" data-report data-focus="report">Generate report</button>${state.report ? `<div class="orb-report"><small>November 30, 2026 · ${state.report.period}</small><h3>Period statement</h3><dl>${state.report.values.map(([name,value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl></div>` : ''}</div>`;
  else if (mode === 'Analytics') body = chart(state) + `<div class="orb-panel"><h3>Value by product</h3>${catalog.map((p,i) => `<div class="orb-stat"><span>${p.name}</span><strong>${money(sum(rows.filter(r=>r.product===i),total))}</strong></div>`).join('')}</div>`;
  else body = `<div class="orb-metrics">${metrics(state).map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('')}</div>${chart(state)}<div class="orb-panel"><div class="op-line"><h3>Recent orders</h3><button data-go="Orders">View orders →</button></div>${orderList(rows.slice(0,3),false)}</div>`;
  return `<div class="orb-top"><b><i></i> orbit</b><small>Retail operations</small></div><div class="op-body"><div class="op-line orb-heading"><div><small>Workspace / ${mode}</small><h2>${mode === 'Overview' ? 'Store overview' : mode}</h2></div><label class="orb-period">Reporting period<select data-period data-focus="period">${optionList(periods,state.period)}</select></label></div><small class="orb-asof">Sample ledger · Through Nov 30, 2026</small>${body}</div>`;
}
export function mount(root,api) {
  const ui = createCanvas(root,api,{seed,first:'Overview',theme:'orb',view});
  const s = ui.state;
  ui.on('change', e => {
    const field = e.target;
    if (field.matches('[data-period]')) s.period = field.value;
    else if (field.matches('[data-filter]')) s.filter = field.value;
    else if (field.matches('[data-order]')) {
      const row = s.orders.find(r => r.id === Number(field.dataset.order));
      if (!row || !statuses.slice(statuses.indexOf(row.status)).includes(field.value)) return;
      row.status = field.value;
      api.announce('Order ' + row.id + ' is ' + row.status.toLowerCase());
    } else return;
    ui.render();
  });
  ui.on('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-adjust')) {
      const i = Number(button.dataset.sku);
      s.stocks[i] = Math.max(0, s.stocks[i] + Number(button.dataset.adjust));
      api.announce(catalog[i].name + ': ' + s.stocks[i] + ' available');
    } else if (button.hasAttribute('data-report')) {
      s.report = {period:s.period,values:metrics(s)};
      api.announce('Period statement generated');
    } else return;
    ui.render();
  });
  return ui;
}
