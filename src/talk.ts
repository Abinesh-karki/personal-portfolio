// "Let's talk": as you scroll, the photo between the two words grows until
// it fills the screen and the words slide apart. Progress goes 0 to 1 over
// the section's extra height and is written to --p for the CSS.
export function initTalk(): void {
  const section = document.querySelector<HTMLElement>('.talk');
  if (!section) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    section.style.setProperty('--p', '1');
    return;
  }
  let ticking = false;
  const update = (): void => {
    ticking = false;
    const r = section.getBoundingClientRect();
    const range = section.offsetHeight - window.innerHeight;
    const p = Math.min(Math.max(-r.top / range, 0), 1);
    section.style.setProperty('--p', p.toFixed(4));
  };
  const onScroll = (): void => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
