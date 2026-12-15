import './styles.css';

// Mobile menu
const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle');
const nav = document.querySelector<HTMLElement>('#main-nav');

if (toggle && nav) {
  const setOpen = (open: boolean): void => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

// Old one-page links like /#experience now live on their own pages
const movedSections = ['about', 'experience', 'skills', 'portfolio', 'contact'];
const legacyHash = window.location.hash.slice(1);
if (window.location.pathname === '/' && movedSections.includes(legacyHash)) {
  window.location.replace(`/${legacyHash}/`);
}

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
