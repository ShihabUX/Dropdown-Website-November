import {startGalleryPlayback} from './playback.js';
import {projects} from './registry.js';
import {openProject, bindProjectHistory} from './overlay.js';

const grid = document.querySelector('.work-grid');
const entries = [...grid.querySelectorAll('[data-entry]')];
const filters = [...document.querySelectorAll('[data-category]')];
const layouts = [...document.querySelectorAll('[data-layout]')];
const count = document.querySelector('#work-count');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let visible = projects;
function transition(change) {
  const previous = new Map(entries.filter(el=>!el.hidden).map(el=>[el,el.getBoundingClientRect()]));
  change();
  if (!motion.matches) return;
  for (const el of entries.filter(el=>!el.hidden)) {
    const before = previous.get(el);
    const after = el.getBoundingClientRect();
    if (after.top > innerHeight || after.bottom < 0) continue;
    const start = before ? {transform:'translate('+ (before.left-after.left)+'px,'+(before.top-after.top)+'px)'} : {opacity:0, transform:'translateY(14px)'};
    el.animate?.([start,{opacity:1,transform:'none'}],{duration:350,easing:'cubic-bezier(.22,1,.36,1)'});
  }
}
const classification = document.querySelector('#classification');
classification.addEventListener('change', () => filter(filters.find(b=>b.getAttribute('aria-pressed')==='true').dataset.category));
function filter(category) {
  window.studioEvent?.('portfolio_filter',{filter:category,type:classification.value});
  const group=projects.filter(p=>!classification.value || p.status===classification.value);
  const matches=(p,value)=>value==='All works'||p.categories.includes(value);
  visible=group.filter(p=>matches(p,category));
  filters.forEach(button=>{
    button.querySelector('sup').textContent=group.filter(p=>matches(p,button.dataset.category)).length;
  });
  transition(()=>{
    entries.forEach(el=>{el.hidden=!visible.some(p=>p.id===el.dataset.entry);});
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
    count.textContent=visible.length+' '+(visible.length===1?'project':'projects');
    document.querySelector('#work-empty').hidden=visible.length>0;
  });
}
function layout(value) {
  grid.classList.toggle('is-compact',value==='compact');
  layouts.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===value)));
}
try {layout(localStorage.getItem('work-layout')==='compact'?'compact':'exhibition');} catch {}
layouts.forEach(b=>b.addEventListener('click',()=>{
  transition(()=>layout(b.dataset.layout));
  try {localStorage.setItem('work-layout',b.dataset.layout);} catch {}
}));
filters.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.category)));
document.querySelector('#work-empty button').addEventListener('click',()=>{classification.value='';filter('All works')});
const trigger = project=>grid.querySelector('[data-project="'+project.id+'"]');
bindProjectHistory(projects,trigger);
grid.addEventListener('click',event=>{
  const link=event.target.closest('[data-project]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openProject(projects.find(p=>p.id===link.dataset.project),visible,link);
});
const header = document.querySelector('.work-shell > header');
new ResizeObserver(()=>document.documentElement.style.setProperty('--site-header-height',header.offsetHeight+'px')).observe(header);
const reveal = new IntersectionObserver(records=>{
  for (const {target,isIntersecting} of records) {
    if (!isIntersecting) continue;
    reveal.unobserve(target);
    if (motion.matches) target.animate?.([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.16,1,.3,1)'});
  }
},{threshold:0.1});
entries.forEach(el=>reveal.observe(el));

startGalleryPlayback();
