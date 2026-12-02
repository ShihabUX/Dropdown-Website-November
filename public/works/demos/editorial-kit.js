const styleURL = new URL('./editorial.css', import.meta.url).href;

export const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

export function photo(name, description, className = '') {
  return `<img src="/works/media/${name}.webp" class="${className}" alt="${escape(description)}" width="512" height="512" decoding="async">`;
}

export function options(values, selected) {
  return values.map(value => `<option${String(value) === String(selected) ? ' selected' : ''}>${escape(value)}</option>`).join('');
}

export function demo(root, api, identity, seed, firstMode, draw, actions) {
  if (!document.querySelector('link[href="' + styleURL + '"]')) {
    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = styleURL;
    document.head.append(stylesheet);
  }
  const state = api.state;
  if (!Object.keys(state).length) Object.assign(state, seed());
  const frame = document.createElement('div');
  frame.className = 'editorial-demo ' + identity;
  root.replaceChildren(frame);
  const events = new AbortController();
  let mode = firstMode;
  let status = '';

  function render() {
    const active = frame.contains(document.activeElement) ? document.activeElement.dataset.focus : null;
    frame.innerHTML = draw(state, mode) + '<div role="status" class="ed-status">' + escape(status) + '</div>';
    if (active) frame.querySelector('[data-focus="' + CSS.escape(active) + '"]')?.focus({preventScroll: true});
  }
  function setMode(nextMode) {
    mode = nextMode;
    status = '';
    render();
  }
  function navigate(nextMode) {
    setMode(nextMode);
    api.setMode?.(nextMode);
  }
  function message(text) {
    status = text;
    render();
  }
  function handle(event) {
    const target = event.target;
    const control = event.type === 'click' ? target.closest('button[data-act]') : target;
    if (!control || !frame.contains(control)) return;
    const action = control.dataset.act;
    if (event.type === 'submit') event.preventDefault();
    if (action === 'go') navigate(control.value);
    else if (action && Object.hasOwn(actions, action)) {
      actions[action]({control, state, mode, render, navigate, message});
    }
  }
  for (const type of ['click', 'change', 'submit']) frame.addEventListener(type, handle, {signal: events.signal});
  render();
  return {
    setMode,
    reset() {
      for (const key of Object.keys(state)) delete state[key];
      Object.assign(state, seed());
      setMode(firstMode);
    },
    destroy() { events.abort(); frame.remove(); }
  };
}
