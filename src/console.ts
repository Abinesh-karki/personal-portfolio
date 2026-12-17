// Contact console: keycaps with a click sound, letter shortcuts, a status
// LCD that types what you point at, and an oscilloscope that reacts.

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initConsole(): void {
  const root = document.querySelector<HTMLElement>('.console');
  if (!root) return;
  const msg = root.querySelector<HTMLElement>('.console-msg')!;
  const scope = root.querySelector<HTMLElement>('.console-scope')!;
  const canvas = root.querySelector<HTMLCanvasElement>('.scope-trace');
  const badge = root.querySelector<HTMLButtonElement>('.console-badge');
  const keys = [...root.querySelectorAll<HTMLAnchorElement>('.key')];
  const idle = msg.dataset.msgs?.split('|') ?? [msg.textContent ?? ''];

  // ---- LCD: typewriter + idle rotation ----
  let typeTimer = 0;
  let idleTimer = 0;
  let idleIndex = 0;
  let holding = false;
  const type = (text: string): void => {
    window.clearTimeout(typeTimer);
    if (reduced) { msg.textContent = text; return; }
    let n = 0;
    const step = (): void => {
      n += 1;
      msg.innerHTML = '';
      msg.append(text.slice(0, n));
      if (n < text.length) {
        const caret = document.createElement('span');
        caret.className = 'caret';
        msg.append(caret);
        typeTimer = window.setTimeout(step, 22);
      }
    };
    step();
  };
  const rotate = (): void => {
    window.clearInterval(idleTimer);
    if (reduced || idle.length < 2) return;
    idleTimer = window.setInterval(() => {
      if (document.hidden || holding) return;
      idleIndex = (idleIndex + 1) % idle.length;
      type(idle[idleIndex]);
    }, 3400);
  };
  const say = (text: string): void => { holding = true; type(`> ${text}`); };
  const release = (): void => { holding = false; type(idle[idleIndex]); };
  rotate();

  // ---- Sound: a short synthesized key click ----
  let soundOn = localStorage.getItem('console-sound') !== 'off';
  let audio: AudioContext | null = null;
  const syncBadge = (): void => badge?.setAttribute('aria-pressed', String(soundOn));
  syncBadge();
  const click = (): void => {
    if (!soundOn) return;
    try {
      audio ??= new AudioContext();
      const t = audio.currentTime;
      const len = Math.floor(audio.sampleRate * 0.03);
      const buf = audio.createBuffer(1, len, audio.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
      const src = audio.createBufferSource();
      src.buffer = buf;
      const filter = audio.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 2400 + Math.random() * 800;
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.35, t);
      src.connect(filter).connect(gain).connect(audio.destination);
      src.start(t);
    } catch { /* audio not available */ }
  };
  badge?.addEventListener('click', () => {
    soundOn = !soundOn;
    localStorage.setItem('console-sound', soundOn ? 'on' : 'off');
    syncBadge();
    say(soundOn ? 'Click sound on' : 'Click sound off');
    click();
    window.setTimeout(release, 1600);
  });

  // ---- Oscilloscope trace ----
  let energy = 0;
  let freq = 2;
  const kick = (amount: number, f = 2 + Math.random() * 6): void => {
    energy = Math.min(1.4, energy + amount);
    freq = f;
    scope.classList.remove('zap');
    void scope.offsetWidth;
    scope.classList.add('zap');
  };
  if (canvas && !reduced) {
    const ctx = canvas.getContext('2d')!;
    let visible = false;
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);
    let phase = 0;
    const draw = (): void => {
      requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      const dpr = Math.min(window.devicePixelRatio, 2);
      const w = canvas.clientWidth * dpr;
      const h = canvas.clientHeight * dpr;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.clearRect(0, 0, w, h);
      phase += 0.06 + energy * 0.25;
      energy *= 0.94;
      const amp = h * (0.03 + energy * 0.22);
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = `rgba(125,255,160,${0.35 + energy * 0.5})`;
      ctx.shadowColor = 'rgba(125,255,160,.9)';
      ctx.shadowBlur = 8 * dpr;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const u = x / w;
        const y = h * 0.78 + Math.sin(u * Math.PI * 2 * freq + phase) * amp * Math.sin(u * Math.PI)
          + (energy > 0.2 ? (Math.random() - 0.5) * energy * 6 * dpr : 0);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    draw();
  }

  // ---- Keys ----
  let armed: HTMLAnchorElement | null = null;
  const press = (k: HTMLElement): void => {
    k.classList.add('pressed');
    k.classList.remove('ripple');
    void k.offsetWidth;
    k.classList.add('ripple');
    click();
    kick(0.7);
  };
  const lift = (k: HTMLElement): void => k.classList.remove('pressed');
  const disarm = (): void => { armed?.classList.remove('armed'); armed = null; scope.classList.remove('listening'); };

  keys.forEach((k, i) => {
    const text = k.dataset.say ?? '';
    k.addEventListener('pointerenter', () => { say(text); kick(0.15, 2 + i); scope.classList.add('listening'); });
    k.addEventListener('pointerleave', () => { lift(k); if (!armed) { release(); scope.classList.remove('listening'); } });
    k.addEventListener('focus', () => say(text));
    k.addEventListener('blur', () => { lift(k); if (!armed) release(); });
    k.addEventListener('pointerdown', () => press(k));
    k.addEventListener('pointerup', () => lift(k));
    k.addEventListener('click', () => {
      disarm();
      if (k.getAttribute('href') === '#contact-form') {
        window.setTimeout(() => document.querySelector<HTMLInputElement>('#contact-form input[name="name"]')?.focus({ preventScroll: true }), 500);
      }
    });
  });

  // Letter shortcuts while the console is on screen.
  let onScreen = false;
  new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; if (!onScreen) disarm(); }, { threshold: 0.4 }).observe(root);
  const typing = (el: Element | null): boolean =>
    !!el && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el as HTMLElement).isContentEditable);
  window.addEventListener('keydown', (e) => {
    if (!onScreen || e.metaKey || e.ctrlKey || e.altKey || typing(document.activeElement)) return;
    if (e.key === 'Escape' && armed) { disarm(); release(); return; }
    if (e.key === 'Enter' && armed) {
      e.preventDefault();
      const k = armed;
      press(k);
      window.setTimeout(() => { lift(k); k.click(); }, 120);
      return;
    }
    const k = keys.find((x) => x.dataset.key === e.key.toUpperCase());
    if (!k) return;
    e.preventDefault();
    press(k);
    window.setTimeout(() => lift(k), 140);
    disarm();
    armed = k;
    k.classList.add('armed');
    scope.classList.add('listening');
    say(`${k.dataset.say} ↵`);
  });
}
