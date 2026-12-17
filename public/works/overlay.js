import {createFactPresentation} from './fact-presentation.js';
import {mountExperience} from './experience.js';
import {createChoreography} from './choreography.js';
import {presentationModes} from './motion-config.js';
const galleryTitle = document.title;
const projectStates = new Map();
const devices = ['Desktop', 'Tablet', 'Mobile'];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const narrowScreen = matchMedia('(max-width: 800px)');
const easing = 'cubic-bezier(.22,1,.36,1)';
const paths = {
  close: 'M6 6l12 12M18 6L6 18',
  previous: 'M14.5 5.5L8 12l6.5 6.5',
  next: 'M9.5 5.5L16 12l-6.5 6.5',
  desktop: 'M3 4h18v13H3zM8 21h8M12 17v4',
  tablet: 'M5 3h14v18H5zM11 18h2',
  mobile: 'M7.5 2.5h9v19h-9zM11 18.5h2',
  arrow: 'M5 19L19 5M6 5h13v13',
  reset: 'M4 10a8 8 0 1 1 0 5M4 4v6h6',
  details: 'M4 5h16v14H4zM14 5v14',
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}

let catalog = [];
let findTrigger = () => null;
let current = null;
let collection = [];
let returnFocus = null;
let scrollPosition;
let dialog;
let ui;
let controller;
let choreography;
let presentation = "Preview";
let device = 'Desktop';
let activeMode;
let version = 0;
let dismissing = false;
let popListenerInstalled = false;

function makeShell() {
  dialog = document.createElement('dialog');
  dialog.className = 'wx-dialog';
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'wx-title');
  dialog.innerHTML = `
    <div class="wx-bar">
      <span class="wx-brand" aria-hidden="true"><i></i>Works, unpacked</span>
      <span class="wx-bar-title"></span>
      <div class="wx-navigation" role="group" aria-label="Navigate projects">
        <button type="button" class="wx-icon" data-step="-1" aria-label="Previous project">${icon('previous')}</button>
        <span class="wx-position"></span>
        <button type="button" class="wx-icon" data-step="1" aria-label="Next project">${icon('next')}</button>
      </div>
      <button type="button" autofocus class="wx-close wx-icon" aria-label="Close project">${icon('close')}</button>
    </div>
    <div class="wx-content">
      <div class="wx-stage">
        <div class="wx-canvas-tools">
          <span class="wx-live">Interactive demo</span>
          <div class="wx-devices" role="group" aria-label="Preview size"></div>
        </div>
        <div class="wx-viewport"><div class="wx-frame"><div class="demo wx-demo"></div></div></div>
      </div>
      <aside class="wx-side" aria-label="Project controls">
        <div class="wx-side-body">
          <div class="wx-meta"><span class="wx-index"></span><span class="wx-category"></span></div>
          <h2 id="wx-title"></h2><p class="wx-description"></p>
          <div class="wx-panel-heading">
            <h3>Explore</h3><button class="wx-expand" type="button" aria-controls="wx-more" aria-expanded="false">${icon('details')} Details</button>
          </div>
          <div class="wx-presentations" role="group" aria-label="Presentation modes"></div><div class="wx-playback"><button type="button" data-play>Pause</button><button type="button" data-replay>Replay</button></div><div class="wx-insight" hidden></div><p class="wx-secondary-label">Interactive views</p><div class="wx-modes" role="group" aria-label="Experience modes"></div>
          <div class="wx-more" id="wx-more">
            <dl class="wx-facts"><dt>Capabilities</dt><dd class="wx-caps"></dd><dt>Built with</dt><dd class="wx-tech"></dd></dl>
            <button type="button" class="wx-reset">${icon('reset')} Reset experience</button>
            <a class="wx-cta" href="/#brief"><span></span>${icon('arrow')}</a>
          </div>
        </div>
      </aside>
    </div>
    <div class="wx-sr" role="status" aria-live="polite" aria-atomic="true"></div>`;
  document.body.append(dialog);
  const get = name => dialog.querySelector('.wx-' + name);
  ui = {
    name: dialog.querySelector('#wx-title'), close: get('close'), barTitle: get('bar-title'),
    modes: get('modes'), frame: get('frame'), demo: get('demo'), position: get('position'),
    index: get('index'), category: get('category'), description: get('description'),
    caps: get('caps'), tech: get('tech'), ctaLabel: get('cta').querySelector('span'),
    devices: get('devices'), expand: get('expand'), side: get('side'), stage: get('stage'),
    live: get('sr'), reset: get('reset'),
  };
  for (const label of devices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'wx-device wx-icon';
    button.setAttribute('aria-label', label + ' preview');
    button.title = label + ' preview';
    button.dataset.device = label;
    button.innerHTML = icon(label.toLowerCase());
    ui.devices.append(button);
  }
  ui.close.addEventListener('click', requestClose);
  dialog.querySelector('.wx-presentations').addEventListener('click', event => {
    const button=event.target.closest('[data-presentation]');
    if(button) selectPresentation(button.dataset.presentation);
  });
  dialog.querySelector('[data-play]').addEventListener('click',()=>{if(choreography?.playing)choreography.pause();else choreography?.play();});
  dialog.querySelector('[data-replay]').addEventListener('click',()=>choreography?.replay());
  ui.reset.addEventListener('click', () => {
    if (!controller) return;
    selectPresentation('Explore');
    controller.reset();
    setDevice('Desktop');
    setMode(current.experience_modes[0]);
    ui.demo.scrollTop = 0;
    announce(current.title + ' restored to its initial demo data.');
  });
  ui.expand.addEventListener('click', () => {
    const expanded = ui.expand.getAttribute('aria-expanded') !== 'true';
    ui.expand.setAttribute('aria-expanded', String(expanded));
    ui.side.classList.toggle('wx-expanded', expanded);
  });
  ui.devices.addEventListener('click', event => {
    const target = event.target.closest('[data-device]');
    if (target) {choreography?.pause();setDevice(target.dataset.device);}
  });
  ui.modes.addEventListener('click', event => {
    const target = event.target.closest('[data-mode]');
    if (target) { choreography?.destroy(); choreography=null; selectPresentation('Explore'); setMode(target.dataset.mode); }
  });
  dialog.querySelector('.wx-navigation').addEventListener('click', event => {
    const target = event.target.closest('[data-step]');
    if (target) move(Number(target.dataset.step));
  });
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    requestClose();
  });
  let backdropDown = false;
  const outside = event => {
    const rect = dialog.getBoundingClientRect();
    return event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom);
  };
  dialog.addEventListener('pointerdown', event => { backdropDown = outside(event); });
  dialog.addEventListener('click', event => {
    if (backdropDown && outside(event)) requestClose();
    backdropDown = false;
  });
  dialog.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || !current) return;
    if (event.key === 'Tab') {
      const focusable = [...dialog.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex="0"]')]
        .filter(el => el.tabIndex >= 0 && el.getClientRects().length && !el.closest('[inert]'));
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      return;
    }
    if (event.target.closest('input, textarea, select, [contenteditable], [role=slider], [role=tablist], [role=grid]')) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
}

function announce(message) { ui.live.textContent = message; }

function setDevice(label) {
  device = label;
  ui.frame.dataset.device = label.toLowerCase();
  for (const button of ui.devices.children) {
    button.setAttribute('aria-pressed', String(button.dataset.device === label));
  }
}

function setMode(mode) {
  if (!current?.experience_modes.includes(mode)) return;
  if (mode === 'Mobile') setDevice('Mobile');
  else if (activeMode === 'Mobile' && device === 'Mobile') setDevice('Desktop');
  activeMode = mode;
  for (const button of ui.modes.children) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
  controller?.setMode(mode);
  ui.demo.scrollTop = 0;
}


function selectPresentation(label) {
  presentation=label;
  choreography?.destroy();choreography=null;
  for(const button of dialog.querySelectorAll('[data-presentation]'))button.setAttribute('aria-pressed',String(button.dataset.presentation===label));
  const insight=dialog.querySelector('.wx-insight');
  insight.hidden=!['Performance','SEO'].includes(label);
  ui.frame.classList.toggle('wx-laptop',label==='Laptop');
  setDevice(label==='Mobile'?'Mobile':'Desktop');
  const automatic=['Preview','Laptop','Mobile'].includes(label);
  const factMode=['Performance','SEO'].includes(label);
  dialog.querySelector('.wx-playback').hidden=!(automatic||factMode);
  if(!controller)return;
  setMode(current.experience_modes.includes(label)?label:current.experience_modes[0]);
  if(label==='Mobile')setDevice('Mobile');
  if(factMode)choreography=createFactPresentation(insight,label,playing=>{dialog.querySelector('[data-play]').textContent=playing?'Pause':'Play';});
  if(automatic) choreography=createChoreography({root:ui.demo,project:current,duration:label==='Laptop'?16:label==='Mobile'?15:undefined,scrollOnly:label==='Laptop'||label==='Mobile',setMode:mode=>{
    setMode(label==='Mobile'&&current.experience_modes.includes('Mobile')?'Mobile':mode);
    if(label==='Mobile')setDevice('Mobile');
  },reset:()=>{},onState:playing=>{dialog.querySelector('[data-play]').textContent=playing?'Pause':'Play';}});
}

function lockScroll() {
  const root = document.documentElement;
  const gap = window.innerWidth - root.clientWidth;
  scrollPosition = {x: scrollX, y: scrollY, overflow: root.style.overflow, paddingRight: root.style.paddingRight};
  if (gap && getComputedStyle(root).scrollbarGutter === 'auto') {
    root.style.paddingRight = (parseFloat(getComputedStyle(root).paddingRight) + gap) + 'px';
  }
  root.style.overflow = 'hidden';
}

function unlockScroll() {
  if (!scrollPosition) return;
  const root = document.documentElement;
  root.style.overflow = scrollPosition.overflow;
  root.style.paddingRight = scrollPosition.paddingRight;
  window.scrollTo({left: scrollPosition.x, top: scrollPosition.y, behavior: 'instant'});
  scrollPosition = null;
}

function transition(opening, trigger) {
  if (!dialog.animate) return;
  let from = {opacity: 0, transform: 'translateY(14px) scale(.98)'};
  const bounds = trigger?.getBoundingClientRect();
  if (!reducedMotion.matches && !narrowScreen.matches && bounds?.width && bounds.bottom > 0 && bounds.top < innerHeight) {
    const end = dialog.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2 - end.left - end.width / 2;
    const y = bounds.top + bounds.height / 2 - end.top - end.height / 2;
    from = {opacity: .12, transform: `translate(${x}px,${y}px) scale(${bounds.width/end.width},${bounds.height/end.height})`};
  }
  if (reducedMotion.matches) from = {opacity: 0};
  const to = {opacity: 1, transform: 'none'};
  return dialog.animate(opening ? [from, to] : [to, from], {
    duration: reducedMotion.matches ? 70 : opening ? 440 : 220, easing,
  });
}

function updateUrl(project, method) {
  const url = new URL(location.href);
  if (project) url.searchParams.set('project', project.slug || project.title.toLowerCase());
  else url.searchParams.delete('project');
  const state = {...history.state};
  if (project && (method === 'pushState' || state.workExplorer)) state.workExplorer = collection.map(item => item.id);
  else delete state.workExplorer;
  history[method](state, '', url);
}

function populate(project) {
  const position = collection.findIndex(item => item.id === project.id) + 1;
  ui.position.textContent = `${String(position).padStart(2, '0')} / ${String(collection.length).padStart(2, '0')}`;
  for (const button of dialog.querySelectorAll('[data-step]')) button.disabled = collection.length < 2;
  ui.barTitle.textContent = project.title;
  ui.name.textContent = project.title;
  ui.index.textContent = 'Project ' + project.id;
  ui.category.textContent = project.industry;
  ui.description.textContent = project.description || project.business_problem;
  ui.ctaLabel.textContent = project.cta;
  ui.ctaLabel.parentElement.href = '/?example='+project.slug+'#brief';
  dialog.dataset.projectSlug = project.slug;
  document.title = project.title+' — '+project.industry+' | Dropdown Digital Works';
  window.studioEvent?.('view_project',{project:project.slug});
  ui.caps.textContent = (project.capabilities || project.categories).join(' · ');
  ui.tech.textContent = project.technology || 'HTML, CSS and JavaScript';
  ui.modes.replaceChildren(...project.experience_modes.map(label => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.mode = label;
    button.textContent = label;
    return button;
  }));
  dialog.querySelector('.wx-presentations').innerHTML=presentationModes(project).map((label,i)=>`<button type="button" data-presentation="${label}" aria-pressed="false">${icon(['desktop','tablet','mobile','arrow','reset','details'][i])}<span>${label}</span></button>`).join('');
  ui.side.scrollTop = 0;
  ui.side.classList.remove('wx-expanded');
  ui.expand.setAttribute('aria-expanded', 'false');
}

async function show(project, direction = 0) {
  const id = ++version;
  choreography?.destroy(); choreography=null;
  controller?.destroy();
  controller = null;
  current = project;
  ui.demo.replaceChildren();
  ui.demo.textContent = 'Opening ' + project.title + '…';
  ui.demo.setAttribute('aria-busy', 'true');
  ui.reset.disabled = true;
  activeMode = null;
  setDevice('Desktop');
  populate(project);
  setMode(project.experience_modes[0]);
  if (direction && !reducedMotion.matches) {
    ui.stage.animate?.([{opacity: .4, transform: `translateX(${direction * 12}px)`}, {opacity: 1, transform: 'none'}], {duration: 320, easing});
  }
  try {
    await import('./demos/' + project.id + '.js');
    const mount = mountExperience;
    if (id !== version || dismissing) return;
    if (!projectStates.has(project.id)) projectStates.set(project.id, {});
    ui.demo.replaceChildren();
    const mounted = await mount(ui.demo, {project, state: projectStates.get(project.id), announce, setMode});
    if(id !== version || dismissing){mounted.destroy();return;}
    controller=mounted;
    setMode(activeMode);
    selectPresentation('Preview');
    ui.reset.disabled = false;
    announce(project.title + ', ' + activeMode + '.');
  } catch (error) {
    if (id !== version || dismissing) return;
    console.error('Could not open exhibition project', project.id, error);
    ui.demo.textContent = 'The demo could not load. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', () => show(project));
    ui.demo.append(retry);
  } finally {
    if (id === version) ui.demo.removeAttribute('aria-busy');
  }
}

function move(direction) {
  if (dismissing || collection.length < 2) return;
  const index = collection.indexOf(current);
  const next = collection[(index + direction + collection.length) % collection.length];
  updateUrl(next, 'replaceState');
  show(next, direction);
}

function requestClose() {
  if (dismissing || !dialog?.open) return;
  if (history.state?.workExplorer) history.back();
  else {
    updateUrl(null, 'replaceState');
    close();
  }
}

async function close() {
  if (!dialog?.open || dismissing) return;
  dismissing = true;
  const id = ++version;
  choreography?.destroy(); choreography=null;
  controller?.destroy();
  controller = null;
  const animation = transition(false, returnFocus);
  await animation?.finished.catch(() => {});
  if (id !== version) return;
  document.title = galleryTitle;
  dialog.close();
  unlockScroll();
  returnFocus?.focus({preventScroll: true});
  ui.demo.replaceChildren();
  current = null;
  returnFocus = null;
  dismissing = false;
}

function open(project, projects, trigger, writeHistory) {
  if (!dialog) makeShell();
  dismissing = false;
  collection = projects;
  if (!dialog.open) {
    returnFocus = trigger || findTrigger(project);
    lockScroll();
    dialog.showModal();
    ui.close.focus({preventScroll: true});
    transition(true, returnFocus);
  }
  if (writeHistory) updateUrl(project, 'pushState');
  show(project);
}

export function openProject(project, projects, trigger) {
  open(project, projects, trigger, true);
}

function syncFromUrl() {
  const slug = new URL(location.href).searchParams.get('project');
  const target = catalog.find(project => slug === (project.slug || project.title.toLowerCase()) || slug === project.id);
  if (!target) { close(); return; }
  const selected = history.state?.workExplorer;
  const projects = Array.isArray(selected) ? catalog.filter(project => selected.includes(project.id)) : catalog;
  open(target, projects.includes(target) ? projects : catalog, findTrigger(target), false);
}

export function bindProjectHistory(projects, getTrigger) {
  catalog = projects;
  findTrigger = getTrigger || findTrigger;
  if (popListenerInstalled) return;
  popListenerInstalled = true;
  addEventListener('popstate', syncFromUrl);
  syncFromUrl();
}
