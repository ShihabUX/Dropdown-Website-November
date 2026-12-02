import { demo, options, photo } from './editorial-kit.js';

const properties = [
  {id:'olive', title:'Olive Court', type:'Villa', area:'East Grove', price:845000, beds:3, size:'184 m²', image:'habitat-villa', description:'A garden-facing living room, shaded terrace and three bedrooms around a private court.'},
  {id:'atelier', title:'Atelier Loft', type:'Apartment', area:'Foundry Quarter', price:395000, beds:1, size:'76 m²', image:'habitat-loft', description:'A double-height city home with an open mezzanine, linen drapes and a sunny reading nook.'},
  {id:'fern', title:'Fern Row', type:'Townhouse', area:'North Gardens', price:625000, beds:2, size:'128 m²', image:'habitat-fern', description:'A brick townhouse arranged around a leafy courtyard with two generous bedrooms upstairs.'}
];
const money = value => '$' + value.toLocaleString('en-US');
// These dates form a fixed sample schedule, independent of the visitor's clock.
const dates = ['Mon 7 Jun','Tue 8 Jun','Wed 9 Jun','Thu 10 Jun','Fri 11 Jun'];
const slots = ['09:30','11:00','14:30','16:00'];
const prospects = ['Studio visitor','Sample buyer','Relocation guest'];
const selected = state => properties.find(row => row.id === state.selected);
const seed = () => ({selected:'olive',type:'All homes',budget:900000,date:dates[0],slot:'11:00',guest:prospects[0],bookings:[
  {id:'H-101',home:'atelier',date:dates[0],slot:'09:30',guest:'Sample buyer',stage:'Confirmed'}
]});
const free = state => slots.filter(slot => !state.bookings.some(row => row.home === state.selected && row.date === state.date && row.slot === slot));
const nav = (mode,label) => `<button type="button" data-act="go" value="${mode}">${label}</button>`;

function view(state, mode) {
  const home = selected(state);
  const mast = `<div class="ed-mast"><b class="habitat-word">Habitat</b><div>${nav('Properties','Properties')}${nav('CRM','Viewing desk')}</div></div>`;
  if (mode === 'CRM') {
    return mast + `<div class="ed-body"><div class="ed-kicker">HABITAT / VIEWING DESK</div><h2>Viewing inquiries</h2><p>${state.bookings.length} request${state.bookings.length === 1 ? '' : 's'} · ${state.bookings.filter(row => row.stage === 'Confirmed').length} confirmed</p><div class="ed-records">${state.bookings.slice().reverse().map(row => `<article><div class="ed-kicker">${row.id} · ${row.stage}</div><h3>${properties.find(home => home.id===row.home).title}</h3><p>${row.guest} · ${row.date}, ${row.slot}</p>${row.stage === 'Requested' ? `<button data-act="confirm" value="${row.id}">Confirm viewing</button>` : ''}</article>`).join('')}</div></div>`;
  }
  if (mode === 'Booking') {
    const available = free(state);
    return mast + `<div class="ed-body"><div class="ed-kicker">SAMPLE VIEWING WEEK / JUNE 2027</div><h2>Arrange a viewing.</h2><form data-act="book" class="ed-book"><label>Property<select data-act="home" data-focus="home">${properties.map(row => `<option value="${row.id}"${row.id===home.id?' selected':''}>${row.title}</option>`).join('')}</select></label><div class="ed-fields"><label>Date<select data-act="date" data-focus="date">${options(dates,state.date)}</select></label><label>Time<select data-act="slot" data-focus="slot" ${available.length?'':'disabled'}>${available.length?options(available,state.slot):'<option>No slots left</option>'}</select></label></div><label>Demo visitor<select data-act="guest" data-focus="guest">${options(prospects,state.guest)}</select></label><button class="ed-primary" ${available.length?'':'disabled'}>Request viewing</button></form></div>`;
  }
  if (mode === 'Property detail') {
    return mast + `<div class="ed-split">${photo(home.image,home.title + ' in ' + home.area)}<div class="ed-copy"><div class="ed-kicker">${home.type} / ${home.area}</div><h2>${home.title}</h2><strong>${money(home.price)}</strong><p>${home.description}</p><dl class="ed-facts"><div><dt>Bedrooms</dt><dd>${home.beds}</dd></div><div><dt>Floor area</dt><dd>${home.size}</dd></div></dl>${nav('Booking','Arrange a viewing ↗')}</div></div>`;
  }
  const matches = properties.filter(row => (state.type==='All homes'||row.type===state.type) && row.price <= state.budget);
  return mast + `<div class="habitat-hero">${photo('habitat-villa','Sunlit living room opening into a garden')}<div><div class="ed-kicker">RESIDENTIAL COLLECTION</div><h2>Rooms to live in.</h2></div></div><div class="ed-body"><div class="ed-fields"><label>Property type<select data-act="type" data-focus="type">${options(['All homes','Villa','Apartment','Townhouse'],state.type)}</select></label><label>Maximum budget<select data-act="budget" data-focus="budget">${[400000,650000,900000].map(value => `<option value="${value}" ${value===state.budget?'selected':''}>${money(value)}</option>`).join('')}</select></label></div><div class="ed-section"><h3>Available homes</h3><span>${matches.length} of ${properties.length}</span></div>${matches.length ? `<div class="ed-grid">${matches.map(row => `<button class="ed-card" data-act="open" value="${row.id}">${photo(row.image,row.title)}<strong>${row.title}</strong><span>${money(row.price)} · ${row.beds} bed</span></button>`).join('')}</div>` : '<p>No homes match this budget and property type.</p><button type="button" data-act="clear">Clear filters</button>'}</div>`;
}

export function mount(root, api) {
  function chooseSlot(state) {
    const available = free(state);
    if (!available.includes(state.slot)) state.slot = available[0] || '';
  }
  return demo(root,api,'habitat-demo',seed,'Properties',view,{
    type({state,control,render}) { state.type = control.value; render(); },
    budget({state,control,render}) { state.budget = Number(control.value); render(); },
    clear({state,render}) { Object.assign(state,{type:'All homes',budget:900000}); render(); },
    open({state,control,navigate}) { state.selected = control.value; chooseSlot(state); navigate('Property detail'); },
    home({state,control,render}) { state.selected = control.value; chooseSlot(state); render(); },
    date({state,control,render}) { state.date = control.value; chooseSlot(state); render(); },
    slot({state,control}) { state.slot = control.value; },
    guest({state,control}) { state.guest = control.value; },
    book({state,navigate,message}) {
      if (!free(state).includes(state.slot)) return message('Choose an available viewing time.');
      state.bookings.push({id:'H-' + (101 + state.bookings.length),home:state.selected,date:state.date,slot:state.slot,guest:state.guest,stage:'Requested'});
      chooseSlot(state);
      navigate('CRM');
      message('Viewing request added to the desk.');
    },
    confirm({state,control,message}) {
      state.bookings.find(row => row.id === control.value).stage = 'Confirmed';
      message('Demo viewing confirmed.');
    }
  });
}
