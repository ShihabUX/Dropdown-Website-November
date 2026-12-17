import { offerings } from './offerings.mjs';
// Optional content maintenance tool; deployment remains buildless.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../public/', import.meta.url);
const services = JSON.parse(readFileSync(new URL('services.json', root), 'utf8'));
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sketches = {
  launch: 'M18 5H82V39H18ZM18 13H82M24 20H48V33H24ZM54 20H76M54 26H69M54 32H62',
  grow: 'M12 36H88M19 31V23H29V31M39 31V17H49V31M59 31V10H69V31M13 18L38 10L49 12L75 3',
  systems: 'M6 15H23V31H6ZM23 23H37V10H50M37 23V34H50M50 3H66V17H50ZM50 27H66V41H50ZM66 10H79V34H66M79 22H94'
};
const rows = services.map((s, i) => {
  const category = [0,1,5].includes(i) ? 'launch' : [2,3,4].includes(i) ? 'grow' : 'systems';
  const page = offerings.find(o => o.package === i) || offerings[7];
  const body = `<summary><span class="num">0${i+1}</span><h3>${escapeHTML(s.name)}</h3><svg class="blueprint" viewBox="0 0 100 44" aria-hidden="true"><path pathLength="1" d="${sketches[category]}"/></svg><span class="price">${i===0?'Launch offer':'From'} ${s.price}</span><span class="plus" aria-hidden="true">+</span></summary><div class="service-body"><div><span class="eyebrow">${i>5?'CUSTOM SOLUTION':'THE OPPORTUNITY'}</span><h4>${escapeHTML(s.desc)}</h4><p>${escapeHTML(s.example||'Monthly content planning and creative direction for a consistent brand presence.')}</p><h4>${i===0?'Launch offer':'Starting at'} ${s.price}</h4>${s.note ? '<p><strong>Scope notes</strong><br>'+escapeHTML(s.note)+'</p>' : ''}${s.timeline?'<p><strong>Timeline</strong><br>'+escapeHTML(s.timeline)+'</p>':''}<a class="line-link" href="/services/${page.slug}">Explore ${page.name} ↗</a><br><a class="button choose" data-index="${i}" href="#brief">Plan this project <span class="arrow-wrap" aria-hidden="true"><svg class="arrow-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M5 5h14v14"/></svg></span></a></div><div><span class="eyebrow">${i>5?'POSSIBLE MODULES · AGREED TO SCOPE':'WHAT’S INCLUDED'}</span><ul>${s.items.map(x=>'<li>'+escapeHTML(x)+'</li>').join('')}</ul><p><strong>What we need from you</strong><br>${escapeHTML(s.need)}</p></div></div>`;
  return `<details class="service" id="service-${i}" data-category="${category}">${body}</details>`;
}).join('');
const options = services.map(s => `<option>${escapeHTML(s.name)}</option>`).join('');
const file = new URL('index.html', root);
let html = readFileSync(file, 'utf8');
html = html.replace(/<!-- services:start -->[\s\S]*?<!-- services:end -->/, `<!-- services:start -->${rows}<!-- services:end -->`);
html = html.replace(/<!-- options:start -->[\s\S]*?<!-- options:end -->/, `<!-- options:start -->${options}<!-- options:end -->`);
writeFileSync(file, html);
