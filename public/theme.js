// Run before first paint, including direct project links.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'dropdown-theme';
  let choice, button;
  try { choice = localStorage.getItem(key); } catch {}
  function render() {
    const dark = choice ? choice === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    button?.setAttribute('aria-pressed', String(dark));
  }
  render();
  system.addEventListener('change', render);
  addEventListener('pageshow', () => {
    try { choice = localStorage.getItem(key); } catch {}
    render();
  });
  addEventListener('storage', event => {
    if (event.key === key || !event.key) {
      choice = event.newValue;
      render();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme-switch');
    render();
    let transition, timer;
    button.addEventListener('click', () => {
      if (transition) return;
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, choice); } catch {}
      if (reduced.matches) return render();
      if (!document.startViewTransition) {
        root.classList.add('switching');
        clearTimeout(timer);
        timer = setTimeout(() => root.classList.remove('switching'), 700);
        return render();
      }
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width/2, y = rect.top + rect.height/2;
      const radius = Math.hypot(Math.max(x,innerWidth-x), Math.max(y,innerHeight-y));
      root.style.setProperty('--origin', `${x}px ${y}px`);
      root.style.setProperty('--radius', radius+'px');
      root.classList.add('revealing');
      transition = document.startViewTransition(render);
      transition.finished.finally(() => {
        root.classList.remove('revealing');
        transition = null;
      });
    });

    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    document.querySelectorAll('.hs-button-primary,.brief .button,.exhibit > a,.work-end a').forEach(link => {
      const arrow = link.querySelector('.exhibit-open');
      const target = arrow || link;
      const art = link.querySelector('.exhibit-art');
      function reset() {
        target.style.translate = '';
        art?.style.removeProperty('--cursor');
      }
      link.addEventListener('pointermove', e => {
        if (!fine.matches || reduced.matches || e.pointerType === 'touch') return;
        const box = link.getBoundingClientRect();
        const x = e.clientX - box.left, y = e.clientY - box.top;
        target.style.translate = `${(x/box.width-.5)*14}px ${(y/box.height-.5)*10}px`;
        art?.style.setProperty('--cursor', `${x}px ${y}px`);
      });
      link.addEventListener('pointerleave', reset);
      reduced.addEventListener('change', reset);
    });
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!reduced.matches) entry.target.classList.add('unfold');
      }
    }, {threshold:.08});
    document.querySelectorAll('.hs-panels,.exhibit-art,.site-footer .wordmark,.footer-email').forEach(el => observer.observe(el));
  });
})();
