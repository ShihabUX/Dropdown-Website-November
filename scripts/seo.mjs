import { projects } from '../public/works/registry.js';
export const origin = 'https://www.dropdowndigital.com';
export const email = 'hello@dropdowndigital.com';
export const phone = '8801679121214';
export const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
export function head(path,title,description,o) {
  const url=origin+path;
  const image=origin+(path==='/works'?'/works/previews/mono.webp':'/assets/brand.webp');
  const organization={'@type':'Organization','@id':origin+'/#studio',name:'Dropdown Digital',url:origin+'/',email,telephone:'+'+phone,foundingDate:'2025',address:{'@type':'PostalAddress',addressLocality:'Narayanganj',addressCountry:'BD'}};
  const graph=[organization];
  if(path==='/') graph.push({'@type':'WebSite',name:'Dropdown Digital',url});
  else graph.push({'@type':'BreadcrumbList',itemListElement:['Home',o?.name||'Works'].map((name,i)=>({'@type':'ListItem',name,position:i+1,item:i?url:origin+'/'}))});
  if(o) graph.push({'@type':'Service',name:o.name,description,url,provider:{'@id':organization['@id']}});
  if(path==='/works') graph.push({'@type':'ItemList',itemListElement:projects.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title,url:url+'?project='+p.slug}))});
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${image}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>
<link rel="stylesheet" href="/editorial.css"><script defer src="/events.js"></script>`;
}
