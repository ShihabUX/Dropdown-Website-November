// Shared lifecycle for the three locally simulated workspaces.
export function workspace(root, api, options) {
  const stylesheet = new URL('./studio-console.css', import.meta.url).href;
  if (!document.querySelector(`link[href="${stylesheet}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = stylesheet;
    document.head.append(link);
  }
  const state = api.state;
  if (!state.records) Object.assign(state, options.seed());
  let mode = options.modes[0];
  let active = true;
  const events = new AbortController();
  const timers = new Set();
  const ui = document.createElement('section');
  ui.className = 'studio-console ' + options.theme;
  root.replaceChildren(ui);
  function render() {
    if (!active) return;
    const focused = ui.contains(document.activeElement) ? document.activeElement : null;
    const {action, field, id} = focused?.dataset || {};
    ui.innerHTML = options.view(state, mode);
    if (action || field) {
      const next = [...ui.querySelectorAll('[data-action],[data-field]')].find(el =>
        el.dataset.action === action && el.dataset.field === field && el.dataset.id === id && !el.disabled);
      next?.focus({preventScroll: true});
    }
  }
  function setMode(next) {
    if (!options.modes.includes(next)) return;
    mode = next;
    render();
  }
  const controls = {
    render,
    go(next) { if (api.setMode) api.setMode(next); else setMode(next); },
    announce(message) { api.announce?.(message); },
    later(fn, ms) {
      const id = setTimeout(() => {
        timers.delete(id);
        if (active) fn();
      }, ms);
      timers.add(id);
    }
  };
  ui.addEventListener('click', e => {
    const button = e.target.closest('button[data-action]');
    if (button && !button.disabled) options.action?.(state, button.dataset, controls);
  }, {signal: events.signal});
  ui.addEventListener('change', e => {
    if (e.target.dataset.field) options.change?.(state, e.target, controls);
  }, {signal: events.signal});
  ui.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.reportValidity()) options.submit?.(state, new FormData(e.target), controls);
  }, {signal: events.signal});
  function cancel() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
    options.cancel?.(state);
  }
  render();
  return {
    setMode,
    reset() {
      cancel();
      Object.assign(state, options.seed());
      render();
    },
    destroy() {
      active = false;
      events.abort();
      cancel();
      ui.remove();
    }
  };
}

export function safe(value) {
  return String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}

export function select(label, field, values, current) {
  return `<label class="sc-field"><span>${safe(label)}</span><select data-field="${field}" name="${field}">
    ${values.map(value => `<option ${value === current ? 'selected' : ''}>${safe(value)}</option>`).join('')}
    </select></label>`;
}

export function button(action, label, id = '', style = '') {
  return `<button class="sc-btn ${style}" type="button" data-action="${action}" data-id="${safe(id)}">${safe(label)}</button>`;
}

export function mast(wordmark, descriptor) {
  return `<div class="sc-mast"><b>${wordmark}</b><span>${descriptor}</span></div>`;
}

export function stats(items) {
  return `<dl class="sc-stats">${items.map(([label, value]) =>
    `<div><dt>${safe(label)}</dt><dd>${safe(value)}</dd></div>`).join('')}</dl>`;
}
