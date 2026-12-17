/* Programmatic smooth scrolling for internal links and top actions without URL hash fragments. */
(() => {
  const STORAGE_KEY = 'dropdown-scroll-target';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pendingTarget = (() => {
    try {
      const value = sessionStorage.getItem(STORAGE_KEY);
      if (value) sessionStorage.removeItem(STORAGE_KEY);
      return value || '';
    } catch {
      return '';
    }
  })();

  if (pendingTarget) window.__navScrollPending = true;

  const scrollBehavior = () => (reducedMotion.matches ? 'auto' : 'smooth');

  function normalizePath(pathname) {
    if (pathname === '/index.html') return '/';
    if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1);
    return pathname || '/';
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, left: 0, behavior: scrollBehavior() });
  }

  function focusElement(element) {
    if (!element) return;
    if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
    element.focus({ preventScroll: true });
  }

  function scrollToTarget(id, { focus = false } = {}) {
    if (!id) return false;
    if (id === 'top') {
      scrollToTop();
      return true;
    }
    const target = document.getElementById(id);
    if (!target) return false;

    if (target.classList.contains('service') && window.SiteServices?.openService) {
      window.SiteServices.openService(id, { behavior: scrollBehavior() });
      return true;
    }

    if (id.startsWith('lb-note-') && window.SiteQuestionRoom?.selectNote) {
      window.SiteQuestionRoom.selectNote(id);
    }

    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    if (focus || id.startsWith('lb-note-')) focusElement(target);
    return true;
  }

  function navigateTo(rawHref, { focus = false } = {}) {
    if (!rawHref) return false;
    let url;
    try {
      url = new URL(rawHref, location.href);
    } catch {
      return false;
    }
    if (url.origin !== location.origin || url.search) return false;

    const currentPath = normalizePath(location.pathname);
    const targetPath = normalizePath(url.pathname);

    if (targetPath === currentPath) {
      if (!url.hash || url.hash === '#' || url.hash === '#top') {
        scrollToTop();
        return true;
      }
      return scrollToTarget(url.hash.slice(1), { focus });
    }

    if (targetPath === '/' && url.hash && url.hash !== '#' && url.hash !== '#top') {
      try {
        sessionStorage.setItem(STORAGE_KEY, url.hash.slice(1));
      } catch {}
      location.assign('/');
      return true;
    }

    return false;
  }

  document.addEventListener('click', event => {
    const backTop = event.target.closest('button.back-top');
    if (backTop) {
      event.preventDefault();
      scrollToTop();
      return;
    }

    const link = event.target.closest('a[href]');
    if (!link) return;
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target === '_blank' ||
      link.hasAttribute('download')
    ) {
      return;
    }
    if (link.closest('#mobile-nav-overlay') || link.closest('.work-grid')) return;

    const href = link.getAttribute('href');
    if (!href) return;
    if (navigateTo(href, { focus: link.classList.contains('skip') })) {
      event.preventDefault();
    }
  });

  if (pendingTarget) {
    const runPending = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToTarget(pendingTarget);
          delete window.__navScrollPending;
        });
      });
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', runPending, { once: true });
    } else {
      runPending();
    }
  }

  window.SiteNavigation = { navigateTo, scrollToTarget, scrollToTop };
})();
