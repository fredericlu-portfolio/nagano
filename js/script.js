// Mobile nav toggle
const navToggle = document.getElementById('nav-toggle');
const nav = document.getElementById('primary-nav');

const closeNav = () => {
  nav.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
};

navToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', isOpen);
  navToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
  // stop the page scrolling behind the open panel
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeNav);
});

// Escape closes the panel, and so does growing past the mobile breakpoint
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
});
window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => {
  if (e.matches) closeNav();
});

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach(el => el.classList.add('is-visible'));
} else {
  // Trigger on the element's edge entering the viewport, never on a % of its
  // height: menu categories run several thousand px tall, and a percentage
  // threshold can exceed the screen height (so the section would never appear).
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => observer.observe(el));
}

// Highlight the active category in the floating menu sub-nav
const subnav = document.querySelector('.menu-subnav-inner');
const subnavLinks = document.querySelectorAll('.menu-subnav a');
const categories = document.querySelectorAll('.category[id]');

if (subnav && subnavLinks.length && categories.length) {
  let currentId = null;

  // the sub-nav scrolls sideways on phones — keep the active pill in view
  const revealPill = (link) => {
    const barWidth = subnav.clientWidth;
    const target = link.offsetLeft - (barWidth - link.offsetWidth) / 2;
    const max = subnav.scrollWidth - barWidth;
    subnav.scrollTo({
      left: Math.max(0, Math.min(target, max)),
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  };

  const setActive = (id) => {
    if (id === currentId) return;
    currentId = id;
    subnavLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) revealPill(link);
    });
  };

  const categoryObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { rootMargin: '-150px 0px -60% 0px', threshold: 0 });

  categories.forEach(cat => categoryObserver.observe(cat));
}
