import { demo, escape, photo } from './editorial-kit.js';

const records = [
  {id:'court', title:'The Long Court', image:'forma-court', location:'Courtyard gallery', area:'1,840 m²', material:'Cast concrete', text:'A lifted gallery makes a sheltered public passage between the street and the sculpture court.'},
  {id:'archive', title:'Archive House', image:'forma-archive', location:'Civic archive', area:'960 m²', material:'Limestone', text:'A deep opening cuts through a quiet facade. Inside, filtered daylight reaches the reading rooms.'},
  {id:'atrium', title:'Lightwell Hall', image:'forma-atrium', location:'Community interior', area:'680 m²', material:'Ash timber', text:'Slatted screens wrap an open staircase, letting daylight move through the building throughout the day.'}
];
const services = [
  ['Architecture','From early site studies to planning drawings and construction documentation.'],
  ['Interiors','Spatial planning, joinery, fittings and finish schedules developed together.'],
  ['Adaptive reuse','A measured survey and reuse strategy that starts with the existing structure.']
];
const seed = () => ({projects:structuredClone(records),selected:'court'});
const link = (mode, label) => `<button type="button" data-act="go" value="${mode}">${label}</button>`;

function view(state, mode) {
  const entry = state.projects.find(row => row.id === state.selected);
  const cover = state.projects[0];
  const mast = `<div class="ed-mast"><b class="forma-word">Forma<span>.</span></b><div>${link('Website','Index')}${link('Projects','Projects')}${link('Services','Services')}</div></div>`;
  if (mode === 'CMS') {
    return mast + `<div class="ed-body"><div class="ed-kicker">FORMA / EDITORIAL DESK</div><h2>Project editor</h2><label>Choose project<select data-act="select" data-focus="record">${state.projects.map(row => `<option value="${row.id}"${row.id === entry.id ? ' selected' : ''}>${escape(row.title)}</option>`).join('')}</select></label><form data-act="save" class="ed-edit"><label>Project headline<input name="headline" maxlength="80" required value="${escape(entry.title)}"></label><button class="ed-primary">Publish headline</button></form><p>Published titles appear in the project index and mobile edition.</p></div>`;
  }
  if (mode === 'Services') {
    return mast + `<div class="ed-body"><div class="ed-kicker">PRACTICE / SERVICES</div><h2>How we work.</h2>${services.map(([name,detail]) => `<details class="ed-disclosure"><summary>${name}</summary><p>${detail}</p></details>`).join('')}</div>`;
  }
  if (mode === 'Projects') {
    return mast + `<div class="ed-body"><div class="ed-kicker">SELECTED ARCHITECTURE</div><div class="ed-section"><h2>${escape(entry.title)}</h2><span>${entry.location}</span></div>${photo(entry.image,entry.location,'forma-wide')}<p>${entry.text}</p><dl class="ed-facts"><div><dt>Area</dt><dd>${entry.area}</dd></div><div><dt>Material</dt><dd>${entry.material}</dd></div></dl><div class="forma-index">${state.projects.map((row,i) => `<button data-act="select" value="${row.id}" aria-pressed="${entry.id===row.id}" data-focus="${row.id}"><small>0${i+1}</small><b>${escape(row.title)}</b><span>↗</span></button>`).join('')}</div></div>`;
  }
  return mast + `<div class="ed-body"><div class="ed-section"><h2 class="forma-lead">Selected<br><i>works.</i></h2><span>Architecture<br>and interiors</span></div><button class="forma-feature" data-act="open" value="${cover.id}">${photo(cover.image,cover.location)}<span><strong>${escape(cover.title)}</strong><em>View project ↗</em></span></button><div class="ed-grid ${mode === 'Mobile' ? 'ed-compact' : ''}">${state.projects.slice(1).map(row => `<button class="ed-card" data-act="open" value="${row.id}">${photo(row.image,row.location)}<strong>${escape(row.title)}</strong><span>${row.location}</span></button>`).join('')}</div></div>`;
}

export function mount(root, api) {
  return demo(root,api,'forma-demo',seed,'Website',view,{
    open({state,control,navigate}) { state.selected = control.value; navigate('Projects'); },
    select({state,control,render}) { state.selected = control.value; render(); },
    save({state,control,message}) {
      const title = control.elements.headline.value.trim();
      if (!title) return message('Enter a headline before publishing.');
      state.projects.find(row => row.id === state.selected).title = title;
      message('Headline published to the website and mobile edition.');
    }
  });
}
