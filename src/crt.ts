// Retro CRT monitor in the Projects section. Each "channel" is one of the
// project cards below it plus the Security work cards (read from the page, so it stays in sync with the
// GitHub-built cards). Switching channel shows a burst of static, then the
// project types itself out. Auto-advances while on screen.

type Channel = { title: string; shot?: string; stack: string; blurb: string; repo?: string; live?: string; isPrivate: boolean };

export function initCrt(): void {
  const crt = document.querySelector<HTMLElement>('.crt');
  if (!crt) return;
  const screen = crt.querySelector<HTMLElement>('.crt-content')!;
  const noise = crt.querySelector<HTMLCanvasElement>('.crt-noise')!;
  const channelLabel = crt.querySelector<HTMLElement>('.crt-channel')!;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const channels: Channel[] = [...document.querySelectorAll<HTMLElement>('#projects .project-card')].map((card) => {
    const links = [...card.querySelectorAll<HTMLAnchorElement>('.project-links a')];
    return {
      shot: card.querySelector<HTMLImageElement>('.project-shot')?.getAttribute('src') ?? undefined,
      title: card.querySelector('h3')?.textContent?.trim() ?? 'Untitled',
      stack: card.querySelector('.mini-lang')?.textContent?.trim() ?? '',
      blurb: card.querySelector('.project-card-body > p:not(.mini-lang)')?.textContent?.trim() ?? '',
      repo: links.find((a) => a.href.includes('github.com'))?.href,
      live: links.find((a) => !a.href.includes('github.com'))?.href,
      isPrivate: !!card.querySelector('.private-repo'),
    };
  });
  // Security work cards (audit, Secure Bank, event log, cipher) are channels too.
  // They live on their own page, so the Projects page carries a copy in a <template>.
  const extra = document.querySelector<HTMLTemplateElement>('#tv-extra');
  for (const card of extra?.content.querySelectorAll<HTMLElement>('.work-card') ?? []) {
    const link = card.querySelector<HTMLAnchorElement>('a.work-link');
    channels.push({
      title: card.querySelector('h3')?.textContent?.trim() ?? 'Untitled',
      stack: card.querySelector('.mini-lang')?.textContent?.trim() ?? '',
      blurb: card.querySelector('p:not(.mini-lang):not(.work-result)')?.textContent?.trim() ?? '',
      repo: link?.href,
      isPrivate: false,
    });
  }
  if (!channels.length) {
    crt.hidden = true;
    return;
  }

  let index = 0;
  let typing = 0;
  let autoTimer = 0;
  let hovering = false;
  let visible = false;

  // Static noise on a tiny canvas, scaled up by CSS.
  const nctx = noise.getContext('2d')!;
  noise.width = 160;
  noise.height = 120;
  const staticBurst = (ms: number): Promise<void> => new Promise((done) => {
    if (reduced) return done();
    crt.classList.add('crt-static');
    const end = performance.now() + ms;
    const frame = (): void => {
      const img = nctx.createImageData(noise.width, noise.height);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      nctx.putImageData(img, 0, 0);
      if (performance.now() < end) requestAnimationFrame(frame);
      else {
        crt.classList.remove('crt-static');
        done();
      }
    };
    frame();
  });

  const pad = (n: number): string => String(n).padStart(2, '0');

  const render = (c: Channel, n: number): void => {
    window.clearTimeout(typing);
    channelLabel.textContent = `CH ${pad(n + 1)}`;
    const actions = [
      c.repo ? `<a href="${c.repo}" target="_blank" rel="noopener noreferrer">[ open repo ]</a>` : '',
      c.live ? `<a href="${c.live}" target="_blank" rel="noopener noreferrer">[ live site ]</a>` : '',
      c.isPrivate ? '<span>[ private repo ]</span>' : '',
    ].join('');
    const shot = c.shot ? `<img class="crt-shot" src="${c.shot}" alt="" aria-hidden="true"><span class="crt-shade"></span>` : '';
    screen.innerHTML = `${shot}
      <p class="crt-meta">CH ${pad(n + 1)} / ${pad(channels.length)} &nbsp;·&nbsp; ${c.stack ? c.stack.toUpperCase() : 'PROJECT'}</p>
      <h3 class="crt-title"></h3>
      <p class="crt-blurb"></p>
      <p class="crt-actions">${actions}</p>`;
    const title = screen.querySelector<HTMLElement>('.crt-title')!;
    const blurb = screen.querySelector<HTMLElement>('.crt-blurb')!;
    if (reduced) {
      title.textContent = c.title;
      blurb.textContent = c.blurb;
      return;
    }
    // Typewriter: title first, then the description.
    const full = [[title, c.title], [blurb, c.blurb]] as const;
    let part = 0;
    let pos = 0;
    const step = (): void => {
      const [el, text] = full[part];
      pos += part === 0 ? 1 : 3;
      el.textContent = text.slice(0, pos);
      el.classList.add('crt-typing');
      if (pos >= text.length) {
        el.classList.remove('crt-typing');
        part += 1;
        pos = 0;
        if (part >= full.length) {
          screen.classList.add('crt-done');
          return;
        }
      }
      typing = window.setTimeout(step, part === 0 ? 45 : 14);
    };
    screen.classList.remove('crt-done');
    step();
  };

  const go = async (n: number): Promise<void> => {
    index = (n + channels.length) % channels.length;
    crt.classList.add('crt-switch');
    await staticBurst(260);
    crt.classList.remove('crt-switch');
    render(channels[index], index);
    schedule();
  };

  const schedule = (): void => {
    window.clearTimeout(autoTimer);
    if (reduced) return;
    autoTimer = window.setTimeout(() => {
      if (visible && !hovering && !document.hidden) void go(index + 1);
      else schedule();
    }, 7000);
  };

  crt.querySelector('.crt-prev')?.addEventListener('click', () => void go(index - 1));
  crt.querySelector('.crt-next')?.addEventListener('click', () => void go(index + 1));
  crt.addEventListener('pointerenter', () => { hovering = true; });
  crt.addEventListener('pointerleave', () => { hovering = false; });
  crt.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') void go(index + 1);
    if (e.key === 'ArrowLeft') void go(index - 1);
  });

  // Power on when the monitor first scrolls into view.
  let powered = false;
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && !powered) {
      powered = true;
      crt.classList.add('crt-on');
      window.setTimeout(() => void go(0), reduced ? 0 : 650);
    }
  }, { threshold: 0.35 }).observe(crt);
}
