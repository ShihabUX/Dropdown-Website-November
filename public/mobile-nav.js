/* Full-screen studio navigation overlay for mobile and tablet (< 1024px). */
(() => {
  const header = document.querySelector('header');
  const toggle = header?.querySelector('.nav-toggle');
  const mainNav = header?.querySelector('nav[aria-label="Main"]');
  if (!header || !toggle || !mainNav) return;

  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const OVERLAY_DURATION = 500;
  const STAGGER_MS = 70;
  const desktopQuery = matchMedia('(min-width: 1024px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const arrowSvg = '<svg class="arrow-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M5 5h14v14"/></svg>';

  const homeLink = header.querySelector('.wordmark')?.getAttribute('href') || '#';
  const whiteLogoSrc = document.querySelector('footer .wordmark img')?.getAttribute('src') || '/assets/dropdown-digital-logo-white.svg';
  const desktopLinks = [...mainNav.querySelectorAll('a')].map(link => ({
    label: link.textContent.trim(),
    href: link.getAttribute('href') || '#',
    current: link.getAttribute('aria-current') === 'page'
  }));
  const isWorksPage = location.pathname.startsWith('/works');
  const navItems = [
    { label: 'Home', href: homeLink, current: !isWorksPage && !!document.querySelector('.hero-studio') },
    ...desktopLinks.map(item => ({
      ...item,
      current: item.current || (isWorksPage && item.href === '/works')
    }))
  ];

  const desktopCta = header.querySelector('.nav-cta');
  const ctaHref = desktopCta?.getAttribute('href') || (isWorksPage ? '/#brief' : '#brief');
  const ctaLabel = desktopCta?.firstChild?.textContent?.trim() || "Let's talk";

  const footerEmail = document.querySelector('footer .footer-email');
  const emailHref = footerEmail?.getAttribute('href') || 'mailto:hello.dropdowndigital@gmail.com';
  const emailText = footerEmail?.textContent?.trim() || 'hello.dropdowndigital@gmail.com';
  const socialLinks = [...document.querySelectorAll('footer .footer-socials a')].map(link => ({
    label: link.textContent.trim(),
    href: link.getAttribute('href') || '#',
    ariaLabel: link.getAttribute('aria-label') || link.textContent.trim()
  }));

  const overlay = document.createElement('div');
  overlay.id = 'mobile-nav-overlay';
  overlay.className = 'mobile-nav-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Site navigation');
  overlay.hidden = true;

  overlay.innerHTML = `
    <div class="mobile-nav-atmosphere" aria-hidden="true"></div>
    <div class="mobile-nav-top">
      <a class="mobile-nav-wordmark" href="${homeLink}" aria-label="Dropdown Digital — home">
        <img src="${whiteLogoSrc}" alt="Dropdown Digital" width="416" height="65">
      </a>
    </div>
    <div class="mobile-nav-body">
      <nav aria-label="Mobile navigation">
        <p class="mobile-nav-kicker"><span aria-hidden="true"></span>Menu</p>
        <ol class="mobile-nav-list">
          ${navItems.map((item, index) => `
            <li class="mobile-nav-item">
              <span class="mobile-nav-divider" aria-hidden="true"></span>
              <a class="mobile-nav-link" href="${item.href}"${item.current ? ' aria-current="page"' : ''}>
                <span class="mobile-nav-mask">
                  <span class="mobile-nav-inner">
                    <span class="mobile-nav-num" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                    <span class="mobile-nav-label">${item.label}</span>
                  </span>
                </span>
                <span class="mobile-nav-arrow" aria-hidden="true">${arrowSvg}</span>
              </a>
            </li>
          `).join('')}
        </ol>
      </nav>
      <div class="mobile-nav-footer">
        <a class="mobile-nav-cta" href="${ctaHref}">
          <span>${ctaLabel}</span>
          <span class="mobile-nav-cta-arrow" aria-hidden="true">${arrowSvg}</span>
        </a>
        <div class="mobile-nav-meta">
          <a href="${emailHref}">${emailText}</a>
          ${socialLinks.length ? `<div class="mobile-nav-socials">${socialLinks.map(s => `<a href="${s.href}" target="_blank" rel="noopener noreferrer" aria-label="${s.ariaLabel}">${s.label}</a>`).join('')}</div>` : ''}
        </div>
      </div>
    </div>
  `;
  document.body.append(overlay);

  const topBar = overlay.querySelector('.mobile-nav-top');
  const bodyEl = overlay.querySelector('.mobile-nav-body');
  const kicker = overlay.querySelector('.mobile-nav-kicker');
  const items = [...overlay.querySelectorAll('.mobile-nav-item')];
  const footerBlock = overlay.querySelector('.mobile-nav-footer');

  let isOpen = false;
  let transitionVersion = 0;
  let activeAnimations = [];
  let savedScroll = null;
  let returnFocusTo = null;
  let inertRecords = [];

  function clearAnimations() {
    for (const anim of activeAnimations) {
      try { anim.cancel(); } catch {}
    }
    activeAnimations = [];
  }

  function runAnimation(el, keyframes, options) {
    if (!el || typeof el.animate !== 'function' || reducedMotion.matches) return null;
    try {
      const anim = el.animate(keyframes, { easing: EASE, fill: 'both', ...options });
      activeAnimations.push(anim);
      return anim;
    } catch {
      return null;
    }
  }

  function setBackgroundInert(inert) {
    if (inert) {
      const targets = [
        ...document.querySelectorAll('body > main, body > footer, body > .skip, body > .progress, body > .site-atmosphere, .work-shell > main, .work-shell > footer, .work-shell > .skip')
      ];
      inertRecords = targets.map(el => ({ el, prev: el.inert }));
      inertRecords.forEach(({ el }) => { el.inert = true; });
    } else {
      inertRecords.forEach(({ el, prev }) => { el.inert = prev; });
      inertRecords = [];
    }
  }

  function lockScroll() {
    if (savedScroll) return;
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    savedScroll = {
      x: window.scrollX,
      y: window.scrollY,
      rootOverflow: root.style.overflow,
      bodyOverflow: document.body.style.overflow,
      rootPaddingRight: root.style.paddingRight
    };
    if (gap > 0 && getComputedStyle(root).scrollbarGutter === 'auto') {
      root.style.paddingRight = (parseFloat(getComputedStyle(root).paddingRight) || 0) + gap + 'px';
    }
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  function unlockScroll(restorePosition = true) {
    if (!savedScroll) return;
    const root = document.documentElement;
    const pos = savedScroll;
    savedScroll = null;
    root.style.overflow = pos.rootOverflow;
    document.body.style.overflow = pos.bodyOverflow;
    root.style.paddingRight = pos.rootPaddingRight;
    if (restorePosition) {
      window.scrollTo({ left: pos.x, top: pos.y, behavior: 'instant' });
    }
  }

  function setToggleState(expanded) {
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', expanded ? 'Close navigation menu' : 'Open navigation menu');
  }

  function finalizeClose({ restoreFocus = true, restoreScroll = true } = {}) {
    clearAnimations();
    isOpen = false;
    overlay.hidden = true;
    document.documentElement.classList.remove('mobile-nav-open');
    setToggleState(false);
    setBackgroundInert(false);
    unlockScroll(restoreScroll);
    if (restoreFocus && returnFocusTo && !desktopQuery.matches) {
      returnFocusTo.focus({ preventScroll: true });
    }
    returnFocusTo = null;
  }

  function open() {
    if (desktopQuery.matches || isOpen) return;
    const version = ++transitionVersion;
    clearAnimations();
    returnFocusTo = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
      ? document.activeElement
      : toggle;
    const links = [...overlay.querySelectorAll('.mobile-nav-link')];
    const section = links.slice(1).find(link => {
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return false;
      const bounds = target.getBoundingClientRect();
      return bounds.top <= innerHeight * .4 && bounds.bottom > innerHeight * .4;
    });
    links.forEach((link, index) => {
      if (section ? link === section : navItems[index].current)
        link.setAttribute('aria-current', section ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    });
    lockScroll();
    isOpen = true;
    overlay.hidden = false;
    overlay.scrollTop = 0;
    document.documentElement.classList.add('mobile-nav-open');
    setToggleState(true);
    setBackgroundInert(true);

    const firstLink = overlay.querySelector('.mobile-nav-link');
    firstLink?.focus({ preventScroll: true });

    if (reducedMotion.matches || typeof overlay.animate !== 'function') return;

    const tracked = [];
    const curtain = runAnimation(
      overlay,
      [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }],
      { duration: OVERLAY_DURATION }
    );
    if (curtain) tracked.push(curtain.finished);

    const topAnim = runAnimation(
      topBar,
      [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay: 60 }
    );
    if (topAnim) tracked.push(topAnim.finished);

    const kickerAnim = runAnimation(
      kicker,
      [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 360, delay: 90 }
    );
    if (kickerAnim) tracked.push(kickerAnim.finished);

    items.forEach((item, index) => {
      const inner = item.querySelector('.mobile-nav-inner');
      const arrow = item.querySelector('.mobile-nav-arrow');
      const divider = item.querySelector('.mobile-nav-divider');
      const delay = 110 + index * STAGGER_MS;
      const a1 = runAnimation(
        inner,
        [{ opacity: 0.15, transform: 'translateY(115%)' }, { opacity: 1, transform: 'none' }],
        { duration: OVERLAY_DURATION, delay }
      );
      const a2 = runAnimation(
        arrow,
        [{ opacity: 0, transform: 'scale(0.84)' }, { opacity: 1, transform: 'none' }],
        { duration: 380, delay: delay + 60 }
      );
      const a3 = runAnimation(
        divider,
        [{ transform: 'scaleX(0)', opacity: 0.3 }, { transform: 'scaleX(1)', opacity: 1 }],
        { duration: 460, delay: 80 + index * STAGGER_MS }
      );
      if (a1) tracked.push(a1.finished);
      if (a2) tracked.push(a2.finished);
      if (a3) tracked.push(a3.finished);
    });

    const footerAnim = runAnimation(
      footerBlock,
      [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }],
      { duration: 460, delay: 110 + items.length * 55 }
    );
    if (footerAnim) tracked.push(footerAnim.finished);

    Promise.allSettled(tracked).then(() => {
      if (version === transitionVersion && isOpen) clearAnimations();
    });
  }

  function close({ restoreFocus = true, restoreScroll = true, instant = false } = {}) {
    if (!isOpen && overlay.hidden) return Promise.resolve();
    const version = ++transitionVersion;
    clearAnimations();
    isOpen = false;
    setToggleState(false);

    if (instant || reducedMotion.matches || typeof overlay.animate !== 'function') {
      finalizeClose({ restoreFocus, restoreScroll });
      return Promise.resolve();
    }

    const bodyAnim = runAnimation(
      bodyEl,
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }],
      { duration: 240 }
    );
    const curtainAnim = runAnimation(
      overlay,
      [{ clipPath: 'inset(0 0 0% 0)' }, { clipPath: 'inset(0 0 100% 0)' }],
      { duration: OVERLAY_DURATION }
    );
    const topAnim = runAnimation(
      topBar,
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 220 }
    );

    const waiters = [bodyAnim, curtainAnim, topAnim].filter(Boolean).map(a => a.finished);
    return Promise.allSettled(waiters).then(() => {
      if (version === transitionVersion && !isOpen) {
        finalizeClose({ restoreFocus, restoreScroll });
      }
    });
  }

  function handleLinkNavigation(rawHref) {
    if (window.SiteNavigation?.navigateTo(rawHref)) return;
    location.assign(rawHref);
  }

  toggle.addEventListener('click', () => {
    if (isOpen) close({ restoreFocus: true, restoreScroll: true });
    else open();
  });

  overlay.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') {
      return;
    }

    const rawHref = link.getAttribute('href');
    if (!rawHref) return;

    let url;
    try {
      url = new URL(rawHref, location.href);
    } catch {
      return;
    }

    const sameOrigin = url.origin === location.origin;
    const norm = p => (p === '/index.html' ? '/' : p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p || '/');
    const samePath = norm(url.pathname) === norm(location.pathname);

    if (sameOrigin && samePath) {
      event.preventDefault();
      close({ restoreFocus: false, restoreScroll: true }).then(() => {
        handleLinkNavigation(rawHref);
      });
    } else if (sameOrigin && norm(url.pathname) === '/' && url.hash && url.hash !== '#' && url.hash !== '#top') {
      event.preventDefault();
      finalizeClose({ restoreFocus: false, restoreScroll: false });
      handleLinkNavigation(rawHref);
    } else {
      finalizeClose({ restoreFocus: false, restoreScroll: false });
    }
  });

  document.addEventListener('keydown', event => {
    if (!isOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close({ restoreFocus: true, restoreScroll: true });
      return;
    }

    if (event.key === 'Tab') {
      const overlayFocusables = [...overlay.querySelectorAll('a[href], button:not(:disabled)')]
        .filter(el => el.getClientRects().length > 0);
      const focusables = [header.querySelector('.theme-switch'), toggle, ...overlayFocusables];
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !focusables.includes(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
      return;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const navFocusables = [...overlay.querySelectorAll('.mobile-nav-link, .mobile-nav-cta')];
      const idx = navFocusables.indexOf(document.activeElement);
      if (idx === -1) return;
      event.preventDefault();
      const next = (idx + (event.key === 'ArrowDown' ? 1 : -1) + navFocusables.length) % navFocusables.length;
      navFocusables[next].focus();
    }
  });

  desktopQuery.addEventListener('change', event => {
    if (event.matches && (isOpen || !overlay.hidden)) {
      finalizeClose({ restoreFocus: false, restoreScroll: true });
    }
  });

  reducedMotion.addEventListener('change', event => {
    if (event.matches && activeAnimations.length) {
      clearAnimations();
    }
  });

  addEventListener('pagehide', () => {
    if (isOpen || !overlay.hidden) finalizeClose({ restoreFocus: false, restoreScroll: false });
  });
})();
