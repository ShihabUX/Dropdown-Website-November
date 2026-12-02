export const money = amount => new Intl.NumberFormat('en-US', {
  currency: 'USD', style: 'currency', maximumFractionDigits: 0
}).format(amount);

export const escapeText = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

// Focus stays on the same action after a state update, including inside the canvas.
export function createCanvas(root, api, options) {
  if (!document.getElementById('operations-demo-styles')) {
    const css = document.createElement('link');
    Object.assign(css, { id: 'operations-demo-styles', rel: 'stylesheet', href: '/works/demos/operations.css' });
    document.head.append(css);
  }
  const state = api.state;
  const clear = () => {
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, options.seed());
  };
  if (!Object.keys(state).length) clear();
  let mode = options.first;
  const render = () => {
    const focusKey = root.contains(document.activeElement) && document.activeElement.dataset.focus;
    root.innerHTML = '<div class="op-canvas ' + options.theme + '">' + options.view(state, mode) + '</div>';
    if (focusKey) root.querySelector('[data-focus="' + CSS.escape(focusKey) + '"]')?.focus({ preventScroll: true });
  };
  const setMode = next => { mode = next; render(); };
  const go = next => {
    if (api.setMode) api.setMode(next);
    else setMode(next);
  };
  const events = new AbortController();
  const on = (type, handle) => root.addEventListener(type, handle, { signal: events.signal });
  on('click', event => {
    const action = event.target.closest('[data-go]');
    if (action) go(action.dataset.go);
  });
  render();
  return {
    state, render, go, on, setMode,
    reset() { clear(); render(); },
    destroy() { events.abort(); }
  };
}

export function optionList(items, selected) {
  return items.map(item => '<option' + (item === selected ? ' selected' : '') + '>' + escapeText(item) + '</option>').join('');
}
