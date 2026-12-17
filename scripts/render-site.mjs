import {diagram} from './diagrams.mjs';
// Regenerate the static marketing routes and shared fragments without a runtime framework.
import {origin,phone,email,head,esc} from './seo.mjs';
import './render-services.mjs';
import './render-clients.mjs';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { offerings } from './offerings.mjs';
import { projects } from '../public/works/registry.js';
import { cover } from '../public/works/covers.js';

const root = new URL('../public/', import.meta.url);
const read = path => readFileSync(new URL(path,root),'utf8');
const arrow = '<svg class="direction" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
const save = (path,value) => writeFileSync(new URL(path,root),value.replaceAll('↗',arrow));
const prices = JSON.parse(read('services.json'));
const agency = 'agency-partnership';
const route = o => o.slug===agency ? '/'+agency : '/services/'+o.slug;
const chat = (offer) => {
  const topic = !offer ? 'a project for my business' : offer.slug===agency ? 'a potential development partnership with your team' : offer.name.toLowerCase()+' for my business';
  return `<a class="chat" href="https://wa.me/${phone}?text=${encodeURIComponent("Hello Dropdown Digital, I'd like to discuss "+topic+".")}">WhatsApp ↗</a>`;
};
const tools = `<div class="technologies"><h3>Tools for the job</h3>
<p><b>Websites &amp; stores</b>Next.js, React and Tailwind CSS for custom interfaces. WordPress, Shopify and Framer for teams that edit and sell.</p>
<p><b>Operations</b>Supabase and workflow automation to connect orders, records and follow-ups.</p>
<p><b>Creative &amp; acquisition</b>AI-assisted design and development for prototypes, Meta Ads for testing creative with buyers.</p></div>`;
const directory = `<nav class="directory" aria-label="Services">${offerings.slice(0,8).map(o=>`<a href="${route(o)}">${o.name}</a>`).join('')}${chat()}</nav>`;
const project = p => `<a class="plate" href="/works?project=${p.slug}"><div aria-hidden="true">${cover(p.id).replace('loading="eager"','loading="lazy"')}</div><strong>${p.title} <i aria-hidden="true">↗</i></strong><small>${p.industry} · ${p.status==='internal_project'?'Internal project':'Studio concept'}</small><p>${esc(p.description)}</p></a>`;
const picks = `<div class="wrap picks">${projects.slice(0,3).map(project).join('')}<a class="line-link" href="/works">Explore all work ↗</a></div>`;
const routes = ['/','/works',...offerings.map(route)];
function fragment(html,key,value) {
  const start='<!-- '+key+':start -->', end='<!-- '+key+':end -->';
  if(!html.includes(start)) throw Error('Missing '+key);
  return html.slice(0,html.indexOf(start))+start+value+html.slice(html.indexOf(end));
}
let home=read('index.html').replaceAll(/mailto:[^"]+/g,'mailto:'+email).replaceAll(/hello<wbr>@[^<]+/g,email.replace('@','<wbr>@'));
home=fragment(home,'meta',head('/','Dropdown Digital | Web Development, Marketing & AI Automation','Dropdown Digital is a Bangladesh-based studio building websites, Shopify stores, marketing campaigns and business automation for growing businesses.')+'<link rel="preload" as="font" href="/assets/hero-fonts/manrope-700.woff" type="font/woff" crossorigin><link rel="stylesheet" href="/works/covers.css">');
for(const [key,value] of Object.entries({tools,picks,directory,chat:chat()})) home=fragment(home,key,value);
const projectServices={mono:1,relay:7,forma:5,orbit:6,aether:3,habitat:5,tablehouse:5,solace:5,dispatch:6,meridian:5,ledger:6,sync:7};
const choices = Object.fromEntries(offerings.map(o=>[o.slug,prices[o.package]?.name||o.name]));
const examples = Object.fromEntries(projects.map(p=>[p.slug,[p.title,prices[projectServices[p.slug]].name]]));
home=home.replace(/<script id="brief-data".*?<\/script>/,'').replace('<script src="app.js">',`<script id="brief-data" type="application/json">${JSON.stringify({choices,examples})}</script><script src="app.js">`);
save('index.html',home);
await import('./render-work.mjs');

const chrome = tag => home.match(new RegExp('<'+tag+'[\\s\\S]*?</'+tag+'>'))[0].replaceAll('src="assets/','src="/assets/').replaceAll('href="#','href="/#');
for(const [index,o] of offerings.entries()){
  const path=route(o), partner=o.slug===agency, pkg=prices[o.package];
  const link='/?service='+o.slug+'#brief';
  const cta=`<a class="action" href="${link}">${partner?'Discuss a partnership':'Share your brief'} ↗</a>`;
  const pricing=pkg?(o.package===0?'Launch offer ':'From ')+pkg.price:'Custom quote';
  const related=partner?[0,1,5]:[[4,5],[2,7],[1,3],[2,4],[0,7],[6,0],[5,2],[1,4]][index];
  const items=pkg?.items||o.items||['AI-assisted catalogue imagery','Fashion lookbooks','Product-led advertising creative','Visual review against your references'];
  const example=projects.find(p=>p.slug===o.project);
  const content=`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="/assets/favicon.svg"><script src="/theme.js"></script>
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/mobile-nav.css"><link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/works/covers.css">
${head(path,o.name+' | Dropdown Digital',o.problem,o)}</head>
<body class="landing" id="top"><a class="skip" href="#main">Skip to content</a>${chrome('header').replace('/#brief',link)}
<main id="main"><section class="wrap lead">
<div><span class="eyebrow">${partner?'For agencies':'Service 0'+(index+1)} / ${o.name}</span>
<h1>${o.title}</h1><p>${o.problem}</p>${cta} ${chat(o)}</div>
<figure>${project(example)}<figcaption>${o.proof}</figcaption></figure></section>
<section class="method"><div class="wrap duo"><div><span class="eyebrow">HOW IT WORKS · ILLUSTRATION</span><h2>${o.example}</h2>${diagram(o.slug)}</div>
<div class="sequence">${o.steps.map(([label,text],i)=>`<details name="sequence" ${i?'':'open'}><summary><span>0${i+1}</span>${label}</summary><p>${text}</p></details>`).join('')}</div></div></section>
<section class="wrap duo"><div><span class="eyebrow">SCOPE / ${pkg?esc(pkg.name):o.name}</span><h2>${pricing}</h2><p>${pkg?.note?esc(pkg.note):'We agree on scope, exclusions and fees in writing before starting.'}</p>${cta}</div>
<ul class="scope">${items.map(item=>'<li>'+esc(item)+'</li>').join('')}</ul></section>
<section class="wrap duo answers"><div><h2>Before we start</h2>${partner?tools:''}</div>
<div><details open><summary>${o.faq[0]}</summary><p>${o.faq[1]}</p></details>
<details><summary>${partner?'Can we start with one project?':'What should I send?'}</summary><p>${partner?'Yes. Share a brief, your preferred stack and review dates. For UK, US, Australian, Canadian and European teams, we agree on working hours and written updates for each handoff.':esc(pkg?.need||'Original photos, a product list and examples of your preferred styling.')}</p></details>
<h3>Related services</h3>${related.map(n=>`<a class="line-link" href="${route(offerings[n])}">${offerings[n].name} ↗</a>`).join(' ')}</div></section></main>
${chrome('footer').replace(chat(),chat(o))}<script src="/navigation.js"></script><script src="/mobile-nav.js"></script></body></html>`;
  mkdirSync(new URL(path.slice(1)+'/',root),{recursive:true});
  save(path.slice(1)+'/index.html',content);
}
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+routes.map(path=>'  <url><loc>'+origin+path+'</loc></url>').join('\n')+'\n</urlset>\n');
save('robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n');
