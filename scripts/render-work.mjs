// Refresh the indexable exhibition after editing the registry, covers, or site navigation.
import { readFile, writeFile } from 'node:fs/promises';
import { categories, projects } from '../public/works/registry.js';
import { cover } from '../public/works/covers.js';

let manifest={};try{manifest=JSON.parse(await readFile(new URL('../public/works/previews/manifest.json',import.meta.url),'utf8'));}catch{}
const home = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
function siteChrome(tag) {
  const fragment = home.match(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?</${tag}>`))[0];
  return fragment.replaceAll('src="assets/', 'src="/assets/')
    .replaceAll('href="#', 'href="/#')
    .replaceAll('href="/works"', 'href="/works" aria-current="page"');
}

function renderCard(project) {
  const label = project.status === 'internal_project' ? 'Internal project' : 'Studio concept';
  const media=manifest[project.id];
  const preview=media ? `<video class="preview-video" muted loop playsinline preload="none" poster="${media.poster}" aria-hidden="true"><source data-src="${media.webm.src}" type="video/webm"><source data-src="${media.mp4.src}" type="video/mp4"></video>` : '';
  return `<article class="exhibit" data-entry="${project.id}">
    <a href="/works?project=${project.slug}" data-project="${project.id}" aria-label="Explore ${escape(project.title)}, ${label}, ${escape(project.industry)}">
      <div class="exhibit-art" data-preview aria-hidden="true">${cover(project.id)}${preview}</div>
      <div class="exhibit-caption"><div class="exhibit-name"><span class="exhibit-no" aria-hidden="true">${project.id} /</span><h2>${escape(project.title)}</h2></div>
        <span class="exhibit-meta">${project.categories.join(' · ')}<small>${label}</small></span>
        <span class="exhibit-open" aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></span></div>
    </a></article>`;
}
function layoutIcon(columns) {
  const size = columns === 2 ? 8 : 3.5;
  return `<svg width="20" height="16" viewBox="0 0 20 16" aria-hidden="true">${Array.from({length:columns}, (_, i) =>
    `<rect x="${i*20/columns+0.5}" y="1" width="${size}" height="14" rx="1" fill="currentColor"/>`).join('')}</svg>`;
}
const title = 'Works — Websites, Software &amp; Automation | Dropdown Digital';
const description = 'Explore interactive websites, e-commerce experiences, business software and intelligent automation built and demonstrated by Dropdown Digital.';
const output = `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title><meta name="description" content="${description}">
  <link rel="canonical" href="https://www.dropdowndigital.com/works">
  <meta property="og:type" content="website"><meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}"><meta property="og:url" content="https://www.dropdowndigital.com/works">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/works/gallery.css"><link rel="stylesheet" href="/works/covers.css"><link rel="stylesheet" href="/works/overlay.css"><link rel="stylesheet" href="/works/experience.css"><link rel="stylesheet" href="/works/previews.css"><link rel="stylesheet" href="/mobile-nav.css">
<script src="/theme.js"></script><link rel="stylesheet" href="/studio.css"></head><body id="top"><div class="work-shell">
  <a class="skip" href="#work-gallery">Skip to projects</a>${siteChrome('header')}
  <main class="work-main">
    <section class="work-intro" aria-labelledby="work-title">
      <p class="work-eyebrow"><span aria-hidden="true"></span>Selected works <b>/</b> Interactive experiences</p>
      <div class="intro-columns"><h1 id="work-title"><span><i>See what we build.</i></span> <span><i>Experience what it does.</i></span></h1>
      <div class="intro-note"><span class="work-symbol" aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5l14 14M5 19h14V5"/></svg></span><p>Websites, software and systems. <br>Built to be explored.</p></div></div>
    </section>
    <noscript><p>Enable JavaScript to filter the exhibition and use the interactive demos.</p></noscript>
    <div class="work-toolbar">
      <div class="work-filters" role="group" aria-label="Project categories">
        ${categories.map((category,index)=>`<button type="button" data-category="${category}" aria-pressed="${!index}">${category}<sup>${index ? projects.filter(p=>p.categories.includes(category)).length : projects.length}</sup></button>`).join('\n')}
      </div>
      <div class="work-settings"><button type="button" id="preview-pause" aria-pressed="false">Pause previews</button><span id="work-count" aria-live="polite">12 projects</span>
        <div class="view-options" role="group" aria-label="Gallery layout">
          ${['exhibition','compact'].map((layout,i)=>`<button type="button" data-layout="${layout}" aria-label="${layout === 'exhibition' ? 'Exhibition' : 'Compact'} layout" aria-pressed="${!i}" title="${layout === 'exhibition' ? 'Exhibition' : 'Compact'} layout">${layoutIcon(i ? 4 : 2)}</button>`).join('')}
        </div></div>
    </div>
    <section id="work-gallery" class="work-grid" aria-label="Project exhibition" tabindex="-1">
      ${projects.map(renderCard).join('\n')}
    </section>
    <div id="work-empty" hidden>No projects in this selection. <button type="button">Show all works</button></div>
    <section class="work-end"><div><h2>Your business could be next.</h2><p>Tell us what needs to work better. We’ll build around it.</p></div><a href="/#brief">Let’s talk <span aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></span></a></section>
  </main>${siteChrome('footer')}
</div><script src="/navigation.js" defer></script><script src="/mobile-nav.js" defer></script><script type="module" src="/works/gallery.js"></script></body></html>
`;
await writeFile(new URL('../public/works/index.html', import.meta.url), output);

// Vercel serves this document for missing paths, including nested URLs.
const missing = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Page not found — Dropdown Digital</title>
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/works/gallery.css"><link rel="stylesheet" href="/mobile-nav.css">
<script src="/theme.js"></script><link rel="stylesheet" href="/studio.css">
</head><body id="top"><div class="work-shell">
${siteChrome('header').replace(' aria-current="page"', '')}
<main class="work-main">
  <section class="work-intro">
    <p class="work-eyebrow"><span aria-hidden="true"></span>404 / Page not found</p>
    <h1>We can’t find that page.</h1>
    <div class="work-end"><a href="/">Back to home ↗</a><a href="/works">Explore our work ↗</a></div>
  </section>
</main>${siteChrome('footer')}
</div><script src="/navigation.js" defer></script><script src="/mobile-nav.js" defer></script>
</body></html>`;
await writeFile(new URL('../public/404.html', import.meta.url), missing);
