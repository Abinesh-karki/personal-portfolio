// "Lights off" intro: the page opens dark with a pair of glowing eyes that
// follow the cursor (or finger) and blink. Click, tap, press a key or scroll
// to switch the lights on. Shown once per browser session, never for people
// who prefer reduced motion, and the page underneath is always fully rendered
// so search engines and screen readers see the real content.

const SEEN_KEY = 'intro-seen';
const AUTO_REVEAL_MS = 9000;

function alreadySeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* private mode: just show it again next time */
  }
}

export function initIntro(): void {
  const params = new URLSearchParams(location.search);
  const forced = params.has('lights-off');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Deep links (e.g. /#contact) go straight to the content.
  if (!forced && (reduced || alreadySeen() || location.hash)) return;

  const eye = (side: string): string => `
    <div class="intro-eye intro-eye-${side}">
      <div class="intro-pupil"><span class="intro-glint"></span></div>
      <span class="intro-lid intro-lid-top"></span>
      <span class="intro-lid intro-lid-bottom"></span>
    </div>`;

  const overlay = document.createElement('div');
  overlay.className = 'intro';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Intro animation. Press any key to skip.');
  overlay.innerHTML = `
    <div class="intro-beams" aria-hidden="true"></div>
    <div class="intro-eyes" aria-hidden="true">${eye('left')}${eye('right')}</div>
    <button class="intro-switch" type="button">
      <span class="intro-switch-toggle" aria-hidden="true"></span>
      <span class="intro-switch-label">Turn on the lights</span>
    </button>`;

  document.body.append(overlay);
  document.documentElement.classList.add('intro-active');

  const eyesWrap = overlay.querySelector<HTMLElement>('.intro-eyes')!;
  const eyes = [...overlay.querySelectorAll<HTMLElement>('.intro-eye')];
  const pupils = eyes.map((e) => e.querySelector<HTMLElement>('.intro-pupil')!);

  // Eyes slowly fade in out of the dark.
  requestAnimationFrame(() => overlay.classList.add('intro-awake'));

  // --- Pupils follow the pointer -----------------------------------------
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let idle = true;
  const current = pupils.map(() => ({ x: 0, y: 0 }));
  let frame = 0;

  const onMove = (x: number, y: number): void => {
    targetX = x;
    targetY = y;
    idle = false;
    overlay.style.setProperty('--mx', `${(x / window.innerWidth) * 100}%`);
    overlay.style.setProperty('--my', `${(y / window.innerHeight) * 100}%`);
  };
  const pointerMove = (e: PointerEvent): void => onMove(e.clientX, e.clientY);
  overlay.addEventListener('pointermove', pointerMove);
  overlay.addEventListener('pointerdown', pointerMove);

  const tick = (t: number): void => {
    if (idle) {
      // Nobody is moving: let the eyes look around on their own.
      targetX = window.innerWidth / 2 + Math.sin(t / 1400) * window.innerWidth * 0.3;
      targetY = window.innerHeight / 2 + Math.cos(t / 1900) * window.innerHeight * 0.15;
    }
    eyes.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = targetX - cx;
      const dy = targetY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxX = r.width * 0.28;
      const maxY = r.height * 0.18;
      const pull = Math.min(dist / 260, 1);
      const goalX = (dx / dist) * maxX * pull;
      const goalY = (dy / dist) * maxY * pull;
      current[i].x += (goalX - current[i].x) * 0.18;
      current[i].y += (goalY - current[i].y) * 0.18;
      pupils[i].style.transform = `translate(${current[i].x}px, ${current[i].y}px)`;
    });
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  // --- Random blinking ---------------------------------------------------
  let blinkTimer = 0;
  const blink = (): void => {
    eyesWrap.classList.add('intro-blink');
    window.setTimeout(() => eyesWrap.classList.remove('intro-blink'), 160);
    blinkTimer = window.setTimeout(blink, 1800 + Math.random() * 2800);
  };
  blinkTimer = window.setTimeout(blink, 1400);

  // --- Lights on -----------------------------------------------------------
  let done = false;
  const reveal = (): void => {
    if (done) return;
    done = true;
    markSeen();
    window.clearTimeout(blinkTimer);
    window.clearTimeout(autoTimer);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('wheel', reveal);
    overlay.classList.add('intro-surprised');
    // Eyes widen, squeeze shut, then the light flickers on.
    window.setTimeout(() => eyesWrap.classList.add('intro-closed'), 260);
    // Then the light flickers on and the site grows out of a curved
    // "screen" in the middle of the dark room until it fills the window.
    window.setTimeout(() => {
      overlay.classList.add('intro-on');
      document.documentElement.classList.add('intro-reveal');
    }, 520);
    window.setTimeout(() => {
      cancelAnimationFrame(frame);
      overlay.remove();
      document.documentElement.classList.remove('intro-active', 'intro-reveal');
    }, 2100);
  };

  const onKey = (e: KeyboardEvent): void => {
    if (e.key === 'Tab' || e.key === 'Shift') return;
    reveal();
  };

  overlay.addEventListener('click', reveal);
  window.addEventListener('keydown', onKey);
  window.addEventListener('wheel', reveal, { passive: true });
  let touchStartY = 0;
  overlay.addEventListener('touchstart', (e) => (touchStartY = e.touches[0].clientY), { passive: true });
  overlay.addEventListener('touchmove', (e) => {
    const t = e.touches[0];
    onMove(t.clientX, t.clientY);
    if (Math.abs(t.clientY - touchStartY) > 60) reveal();
  }, { passive: true });

  const autoTimer = window.setTimeout(reveal, AUTO_REVEAL_MS);
}
