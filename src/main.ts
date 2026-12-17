import './styles.css';
import { initGlobe } from './globe';
import { initCrt } from './crt';
import { initConsole } from './console';

void initGlobe();
initCrt();
initConsole();

// Solid header once the page scrolls past the top
const header = document.querySelector<HTMLElement>('.site-header');
if (header) {
  const onScroll = (): void => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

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

// Highlight the nav link of the section in view
const navLinks = [...document.querySelectorAll<HTMLAnchorElement>('#main-nav a[href^="#"]')];
const sections = navLinks
  .map((link) => document.getElementById(link.hash.slice(1)))
  .filter((section): section is HTMLElement => section !== null);

if ('IntersectionObserver' in window && sections.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  sections.forEach((section) => observer.observe(section));
}

// Kagajapatra consent demo in the Working on card
const vault = document.querySelector<HTMLElement>('.build-card .vault-window');
if (vault) {
  const result = vault.querySelector<HTMLElement>('.access-result');
  const kycState = vault.querySelector<HTMLElement>('.kyc-state');
  const messages: Record<string, [string, string]> = {
    allowed: ['Shared with Sample Bank Ltd. until tomorrow. Logged in access history.', 'Shared · expires in 24 h'],
    declined: ['Request declined. Nothing was shared.', 'Consent required'],
  };
  const initial = result?.textContent ?? '';

  vault.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach((button) => {
    button.addEventListener('click', () => {
      const choice = button.dataset.choice ?? '';
      vault.dataset.state = choice;
      if (result) result.textContent = messages[choice][0];
      if (kycState) kycState.textContent = messages[choice][1];
      vault.querySelector<HTMLButtonElement>('.access-reset')?.focus();
    });
  });
  vault.querySelector('.access-reset')?.addEventListener('click', () => {
    delete vault.dataset.state;
    if (result) result.textContent = initial;
    if (kycState) kycState.textContent = 'Consent required';
    vault.querySelector<HTMLButtonElement>('[data-choice="allowed"]')?.focus();
  });
}

// Fill progress bars when they scroll into view
const bars = document.querySelectorAll<HTMLElement>('.progress');
if ('IntersectionObserver' in window) {
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  bars.forEach((bar) => barObserver.observe(bar));
} else {
  bars.forEach((bar) => bar.classList.add('in-view'));
}

// Contact form. Messages are sent from the page through Web3Forms (this access
// key is public by design and only delivers to Abinesh's inbox). If sending fails
// or takes too long, a pre-filled Gmail draft is offered instead, because mailto:
// links often don't open Gmail on a PC.
const WEB3FORMS_KEY = '8cee1bcf-f067-414b-8eec-c0b58cbcce7a';
const OWNER_EMAIL = 'abineshkarki5@gmail.com';
const form = document.querySelector<HTMLFormElement>('.contact-form');

if (form) {
  const status = form.querySelector<HTMLElement>('.form-status');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  const gmailLink = (data: FormData): string => {
    const body = `${data.get('message') ?? ''}\n\n${data.get('name') ?? ''}\n${data.get('email') ?? ''}`;
    const params = new URLSearchParams({ view: 'cm', fs: '1', to: OWNER_EMAIL, su: 'Hello from your website', body });
    return `https://mail.google.com/mail/?${params.toString()}`;
  };

  const showFallback = (data: FormData, intro: string): void => {
    if (!status) return;
    status.textContent = intro;
    const link = document.createElement('a');
    link.href = gmailLink(data);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open it in Gmail';
    const mail = document.createElement('a');
    mail.href = `mailto:${OWNER_EMAIL}`;
    mail.textContent = OWNER_EMAIL;
    status.append(link, ' or email ', mail, '.');
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get('botcheck')) return;

    if (button) button.disabled = true;
    if (status) status.textContent = 'Sending…';
    const timeout = new AbortController();
    const timer = window.setTimeout(() => timeout.abort(), 15000);
    try {
      data.delete('botcheck');
      data.append('access_key', WEB3FORMS_KEY);
      data.append('subject', 'New message from abineshkarki.com.np');
      data.append('from_name', 'abineshkarki.com.np');
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: timeout.signal,
      });
      const result = (await response.json().catch(() => ({}))) as { success?: boolean };
      if (!response.ok || result.success !== true) throw new Error('send failed');
      form.reset();
      if (status) status.textContent = 'Thanks! Your message was sent. I’ll reply by email soon.';
    } catch {
      showFallback(data, 'The message couldn’t be sent from here. ');
    } finally {
      window.clearTimeout(timer);
      if (button) button.disabled = false;
    }
  });
}

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());
