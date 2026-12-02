import {createCanvas, money, escapeText} from './operations-ui.js';

const services=[
  {name:'Restorative bodywork',duration:60,price:85,desc:'Slow, grounding pressure for shoulders, back and hips.'},
  {name:'Breath session',duration:30,price:45,desc:'A seated, guided practice for finding a steadier rhythm.'},
  {name:'Movement & release',duration:90,price:110,desc:'A longer session of guided mobility and assisted stretching.'}
];
const days=['Mon, Feb 8','Tue, Feb 9','Wed, Feb 10','Thu, Feb 11','Fri, Feb 12'];
const times=[540,570,600,630,660,690,780,810,840,870,900,930];
const seed=()=>({service:0,day:0,time:null,guest:'',last:null,bookings:[
  {day:0,time:540,duration:60},{day:1,time:810,duration:90},{day:2,time:600,duration:60}
]});
const clock=t=>`${Math.floor(t/60)%12||12}:${String(t%60).padStart(2,'0')} ${t<720?'am':'pm'}`;
function available(s,t) {
  const duration=services[s.service].duration;
  return (t+duration<=720 || t>=780 && t+duration<=960) &&
    !s.bookings.some(b=>b.day===s.day && t<b.time+b.duration && t+duration>b.time);
}
function serviceList(s) {
  return `<div class="sol-services">${services.map((item,i)=>`<div><span class="sol-num">0${i+1}</span><div><h3>${item.name}</h3><p>${item.desc}</p><small>${item.duration} minutes &nbsp; / &nbsp; ${money(item.price)}</small></div><button data-service="${i}" aria-label="Book ${item.name}">Book ↗</button></div>`).join('')}</div>`;
}
function calendar(s) {
  const service=services[s.service];
  return `<div class="sol-book"><label>Session<select data-session data-focus="service">${services.map((item,i)=>`<option value="${i}" ${s.service===i?'selected':''}>${item.name} · ${item.duration} min</option>`).join('')}</select></label><fieldset><legend>Choose a day · February 2027</legend><div class="sol-days">${days.map((day,i)=>`<button type="button" data-day="${i}" data-focus="day${i}" aria-pressed="${i===s.day}"><small>${day.slice(0,3)}</small><b>${day.split(' ').at(-1)}</b></button>`).join('')}</div></fieldset><fieldset><legend>Studio time · ${days[s.day]}</legend><div class="sol-times">${times.filter(t=>available(s,t)||t===s.time).map(t=>`<button type="button" data-time="${t}" data-focus="time${t}" aria-pressed="${t===s.time}">${clock(t)}</button>`).join('')||'<p>This day is fully booked. Choose another day.</p>'}</div></fieldset><form data-book><label>Fictional guest name<input data-guest name="guest" placeholder="e.g. Rowan Vale" maxlength="40" minlength="2" autocomplete="off" required value="${escapeText(s.guest)}"></label><p class="sol-notice" role="status"></p><button class="op-primary" type="submit">Confirm demo booking · ${money(service.price)}</button></form></div>`;
}
function view(s,mode) {
  let body;
  if(mode==='Website') body=`<div class="sol-hero"><div><span>WELLNESS ATELIER</span><h2>Space to<br><em>unwind.</em></h2><p>Bodywork, breath and quiet movement, one session at a time.</p><button class="op-primary" data-go="Services">Find a session ↗</button></div><div class="sol-image"><img src="/works/art/collection-3.webp" alt="A ceramic bowl in soft natural light" width="512" height="512"></div></div><div class="sol-section"><small>AT THE STUDIO</small><h3 class="sol-title">Three ways to rest</h3>${serviceList(s)}</div>`;
  else if(mode==='Services') body=`<div class="sol-section"><small>THE TREATMENT MENU</small><h2>Studio sessions</h2>${serviceList(s)}</div>`;
  else if(mode==='Calendar') body=`<div class="sol-section"><small>APPOINTMENTS</small><h2>Find your time</h2>${calendar(s)}</div>`;
  else if(s.last) {
    const b=s.last;
    body=`<div class="sol-section"><small>DEMO RESERVATION · ${b.ref}</small><h2>You’re booked.</h2><div class="sol-confirm"><h3>${services[b.service].name}</h3><dl><dt>Guest</dt><dd>${escapeText(b.guest)}</dd><dt>When</dt><dd>${days[b.day]}, 2027 · ${clock(b.time)}</dd><dt>Session</dt><dd>${b.duration} minutes · ${money(services[b.service].price)}</dd></dl><p>Your time is reserved on the demo studio calendar.</p><button data-go="Calendar">See remaining times ↗</button></div></div>`;
  } else body=`<div class="sol-section"><small>YOUR RESERVATION</small><h2>A time for you.</h2><p>Choose a treatment and an available studio time to see your demo reservation here.</p><button class="op-primary" data-go="Calendar">Explore the calendar ↗</button></div>`;
  return `<div class="sol-top"><b>Solace<span>.</span></b><small>Wellness studio</small></div>${body}`;
}
export function mount(root,api) {
  const ui=createCanvas(root,api,{seed,first:'Website',theme:'sol',view}),s=ui.state;
  function selectService(index){s.service=index;s.time=null;}
  ui.on('click',e=>{
    const el=e.target.closest('button'); if(!el)return;
    if(el.hasAttribute('data-service')){selectService(Number(el.dataset.service));ui.go('Calendar');return;}
    if(el.hasAttribute('data-day')){s.day=Number(el.dataset.day);s.time=null;}
    else if(el.hasAttribute('data-time')){const t=Number(el.dataset.time);if(available(s,t))s.time=t;}
    else return;
    ui.render();
  });
  ui.on('change',e=>{if(e.target.matches('[data-session]')){selectService(Number(e.target.value));ui.render();}});
  ui.on('input',e=>{if(e.target.matches('[data-guest]')){s.guest=e.target.value;e.target.setCustomValidity('');}});
  ui.on('submit',e=>{
    if(!e.target.matches('[data-book]'))return;
    e.preventDefault();
    const field=e.target.elements.guest;
    if(field.value.trim().length<2){field.setCustomValidity('Use a fictional name with at least two characters.');field.reportValidity();return;}
    if(s.time===null || !available(s,s.time)){e.target.querySelector('.sol-notice').textContent='Select an available time to confirm.';root.querySelector('[data-time]')?.focus();return;}
    const booking={ref:'SC-'+(301+s.bookings.length-3),service:s.service,day:s.day,time:s.time,duration:services[s.service].duration,guest:field.value.trim()};
    s.bookings.push(booking);s.last=booking;s.time=null;s.guest='';
    ui.go('Booking confirmation');api.announce('Demo appointment confirmed. Calendar availability updated.');
  });
  return ui;
}
