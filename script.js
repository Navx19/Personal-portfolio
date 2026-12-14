document.documentElement.classList.add('js');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Mobile menu */
const menuButton = document.querySelector('.menu-toggle');
const siteNav = document.querySelector('#site-nav');
if (menuButton && siteNav) {
  const setOpen = (open) => {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    siteNav.classList.toggle('is-open', open);
  };
  menuButton.addEventListener('click', () => setOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
  siteNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
}

/* Footer year */
const year = document.querySelector('#current-year');
if (year) year.textContent = new Date().getFullYear();

/* Header softens in once you scroll */
const header = document.querySelector('.site-header');
const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 10);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Mark the section in view */
const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => {
        const on = a.getAttribute('href') === `#${entry.target.id}`;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => spy.observe(s));
}

/* Dreamy reveal as things scroll into view */
if ('IntersectionObserver' in window && !reduceMotion) {
  const revealer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealer.unobserve(entry.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

  [
    '.hero-inner > *', '.interests-inner', '.head', '.project', '.more', '.thesis', '.paper',
    '.step', '.award', '.activities', '.about-photo', '.about-text > *', '.skill', '.contact-card > *:not(.contact-glow)',
  ].forEach((sel) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.setProperty('--delay', `${Math.min(i, 6) * 90}ms`);
      revealer.observe(el);
    });
  });
}

/* Count up the thesis figure when it appears */
const counter = document.querySelector('.big-num[data-count]');
if (counter && !reduceMotion && 'IntersectionObserver' in window) {
  const target = Number(counter.dataset.count);
  const fmt = new Intl.NumberFormat('en-US');
  const run = () => {
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / 1600, 1);
      const eased = 1 - (1 - t) ** 3;
      counter.textContent = fmt.format(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const watcher = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) { run(); watcher.disconnect(); }
  }, { threshold: 0.6 });
  watcher.observe(counter);
}

/* Copy email */
const copyButton = document.querySelector('.copy-email');
if (copyButton) {
  const state = copyButton.querySelector('.copy-state');
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.email);
      copyButton.classList.add('is-copied');
      state.textContent = 'Copied ✓';
      setTimeout(() => { copyButton.classList.remove('is-copied'); state.textContent = 'Copy'; }, 2000);
    } catch {
      window.location.href = `mailto:${copyButton.dataset.email}`;
    }
  });
}
