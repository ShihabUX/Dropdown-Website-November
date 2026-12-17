// Create a portable, offline browser preview without deploying or changing site files.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const root = new URL('../public/', import.meta.url);
const output = resolve(process.argv[2] || '/tmp/dropdown-preview.html');
let html = readFileSync(new URL('index.html', root), 'utf8');
html = html.replace('<script src="/theme.js"></script><link rel="stylesheet" href="/studio.css">', () => {
  const css = readFileSync(new URL('studio.css', root), 'utf8').replace(/url\(\/(assets\/[^)]+\.svg)\)/g,
    (_, file) => `url(data:image/svg+xml;base64,${readFileSync(new URL(file, root)).toString('base64')})`);
  return `<script>${readFileSync(new URL('theme.js', root), 'utf8')}</script><style>${css}</style>`;
});
html = html.replace('<link rel="stylesheet" href="style.css">', () => `<style>${readFileSync(new URL('style.css', root), 'utf8')}</style>`);
html = html.replace('<link rel="stylesheet" href="mobile-nav.css">', () => `<style>${readFileSync(new URL('mobile-nav.css', root), 'utf8')}</style>`);
html = html.replace('<link rel="stylesheet" href="hero.css">', () => {
  let css = readFileSync(new URL('hero.css', root), 'utf8');
  css = css.replace(/url\('assets\/hero-fonts\/([^']+)'\)/g, (_, file) => `url('data:font/woff;base64,${readFileSync(new URL(`assets/hero-fonts/${file}`, root)).toString('base64')}')`);
  return `<style>${css}</style>`;
});
html = html.replace(/<script src="(background|launch-story|motion-scenes|motion|navigation|app|hero|mobile-nav)\.js"(?: defer)?><\/script>/g, (_, name) => `<script>${readFileSync(new URL(`${name}.js`, root), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`);
html = html.replace(/(src|data-animation|data-mobile-animation)="(assets\/[^"#]+)(#[^"]*)?"/g, (_, attribute, file, fragment = '') => {
  const mime = file.endsWith('.svg') ? 'image/svg+xml' : file.endsWith('.gif') ? 'image/gif' : 'image/webp';
  return `${attribute}="data:${mime};base64,${readFileSync(new URL(file, root)).toString('base64')}${fragment}"`;
});
html = html.replace('<script defer src="/events.js"></script>', '')
  .replace(/<link rel="stylesheet" href="\/(editorial|works\/covers).css">/g, (_,name) =>
    `<style>${readFileSync(new URL(name+'.css',root),'utf8')}</style>`)
  .replace(/url\(\/(assets\/hero-fonts\/[^)]+)\)/g, (_,file)=>`url(data:font/woff;base64,${readFileSync(new URL(file,root)).toString('base64')})`)
  .replace(/src="\/(works\/art\/[^"]+)"/g, (_,file)=>`src="data:image/webp;base64,${readFileSync(new URL(file,root)).toString('base64')}"`);
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, html);
console.log(output);
