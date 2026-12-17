// Contact console: cycles the status line on the little LCD and lets the
// keycaps stay visibly pressed while held.
export function initConsole(): void {
  const consoleEl = document.querySelector<HTMLElement>('.console');
  if (!consoleEl) return;
  const msg = consoleEl.querySelector<HTMLElement>('.console-msg');
  const msgs = msg?.dataset.msgs?.split('|') ?? [];
  if (msg && msgs.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let i = 0;
    window.setInterval(() => {
      if (document.hidden) return;
      i = (i + 1) % msgs.length;
      msg.textContent = msgs[i];
    }, 3200);
  }
  const keys = [...consoleEl.querySelectorAll<HTMLElement>('.key')];
  keys.forEach((k) => {
    k.addEventListener('pointerdown', () => k.classList.add('pressed'));
    ['pointerup', 'pointerleave', 'blur'].forEach((e) => k.addEventListener(e, () => k.classList.remove('pressed')));
  });
}
