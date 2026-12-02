export const escapeText = value => String(value).replace(/[&<>"']/g, c => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export const dollars = cents => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 2
}).format(cents / 100);

// The product styles are fetched only when one of these exhibits is opened.
export function productView(root, className, cssFile) {
  const href = new URL(cssFile, import.meta.url).href;
  if (![...document.styleSheets].some(sheet => sheet.href === href) &&
      !document.querySelector(`link[href="${CSS.escape(href)}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.append(link);
  }
  const page = document.createElement('div');
  page.className = className;
  root.replaceChildren(page);
  const events = new AbortController();
  return {
    page,
    on(event, listener) { page.addEventListener(event, listener, {signal: events.signal}); },
    paint(markup) {
      const focused = page.contains(document.activeElement) ? document.activeElement : null;
      const key = focused?.getAttribute('data-key');
      page.innerHTML = markup;
      if (key) page.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({preventScroll: true});
    },
    destroy() { events.abort(); page.remove(); }
  };
}
