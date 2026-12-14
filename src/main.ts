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

// Portrait: show initials until public/photo.jpg exists
const photo = document.querySelector<HTMLImageElement>('.photo');
const markLoaded = (): void => photo?.closest('.photo-circle')?.classList.add('has-photo');
if (photo) {
  if (photo.complete && photo.naturalWidth > 0) markLoaded();
  photo.addEventListener('load', markLoaded);
}

// Highlight the nav link for the section in view
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-links a:not(.btn)'));
const sections = links
  .map((link) => document.querySelector<HTMLElement>(link.hash))
  .filter((section): section is HTMLElement => section !== null);

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
sections.forEach((section) => observer.observe(section));

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
