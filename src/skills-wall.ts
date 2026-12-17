// Skills wall: big skill words and logos drop into a box with real physics
// when the Skills section scrolls into view. On a computer you can grab and
// throw them; on a phone a tap kicks the pieces near your finger.
// The physics library only loads when the section gets close.

type Piece = { el: HTMLElement; body: import('matter-js').Body; w: number; h: number };

const WORDS = [
  'ISO 27001', 'ISMS', 'GRC', 'Network security', 'Encryption', 'AppSec',
  'Privacy', 'Python', 'TypeScript', 'JavaScript', 'React', 'Node.js', 'Django', 'Java',
];

export function initSkillsWall(): void {
  const wall = document.querySelector<HTMLElement>('.skills-wall');
  if (!wall) return;

  // Logos come from the existing skill cards, so the wall stays in sync.
  const logos = [...document.querySelectorAll<SVGElement>('#skills .skill-logo:not(.skill-logo-tile) svg')]
    .map((svg) => svg.outerHTML);

  let started = false;
  const start = async (): Promise<void> => {
    if (started) return;
    started = true;
    const Matter = await import('matter-js');
    run(Matter, wall, logos);
  };

  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      void start();
    }
  }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(wall);
}

function run(Matter: typeof import('matter-js'), wall: HTMLElement, logos: string[]): void {
  const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Events, Query } = Matter;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const engine = Engine.create({ gravity: { x: 0, y: 1.1 } });
  const world = engine.world;
  const pieces: Piece[] = [];
  let walls: import('matter-js').Body[] = [];

  const W = (): number => wall.clientWidth;
  const H = (): number => wall.clientHeight;
  const small = W() < 640;

  const buildWalls = (): void => {
    if (walls.length) Composite.remove(world, walls);
    const t = 200;
    walls = [
      Bodies.rectangle(W() / 2, H() + t / 2, W() * 3, t, { isStatic: true }),
      Bodies.rectangle(-t / 2, H() / 2 - 2000, t, H() * 2 + 4000, { isStatic: true }),
      Bodies.rectangle(W() + t / 2, H() / 2 - 2000, t, H() * 2 + 4000, { isStatic: true }),
    ];
    Composite.add(world, walls);
  };
  buildWalls();

  const add = (el: HTMLElement, body: import('matter-js').Body): void => {
    wall.append(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    pieces.push({ el, body, w, h });
    Composite.add(world, body);
  };

  // Big words: measure each, then give it a matching box.
  WORDS.forEach((word, i) => {
    const el = document.createElement('span');
    el.className = `wall-word${i % 4 === 1 ? ' wall-word-light' : ''}`;
    el.textContent = word;
    wall.append(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    el.remove();
    const x = w / 2 + Math.random() * Math.max(1, W() - w);
    const y = -h - i * (small ? 70 : 90) - Math.random() * 60;
    const body = Bodies.rectangle(x, y, w, h, {
      chamfer: { radius: 4 }, restitution: 0.25, friction: 0.4, frictionAir: 0.012, density: 0.002,
      angle: (Math.random() - 0.5) * 0.9,
    });
    add(el, body);
  });

  // Logo tiles.
  const size = small ? 52 : 72;
  logos.forEach((svg, i) => {
    const el = document.createElement('span');
    el.className = 'wall-logo';
    el.style.width = el.style.height = `${size}px`;
    el.innerHTML = svg;
    const x = size + Math.random() * (W() - size * 2);
    const y = -400 - i * 120;
    const body = Bodies.rectangle(x, y, size, size, {
      chamfer: { radius: 12 }, restitution: 0.45, friction: 0.3, frictionAir: 0.01,
      angle: (Math.random() - 0.5) * 1.2,
    });
    add(el, body);
  });

  const draw = (): void => {
    for (const p of pieces) {
      const { x, y } = p.body.position;
      p.el.style.transform = `translate(${x - p.w / 2}px, ${y - p.h / 2}px) rotate(${p.body.angle}rad)`;
    }
  };

  // Grab and throw with a mouse or trackpad.
  if (finePointer) {
    const mouse = Mouse.create(wall);
    // Let the page keep scrolling over the wall.
    const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener };
    m.element.removeEventListener('wheel', m.mousewheel);
    m.element.removeEventListener('mousewheel', m.mousewheel);
    m.element.removeEventListener('DOMMouseScroll', m.mousewheel);
    const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
    Composite.add(world, grab);
    Events.on(grab, 'startdrag', () => wall.classList.add('grabbing'));
    Events.on(grab, 'enddrag', () => wall.classList.remove('grabbing'));
  } else {
    // Phones: a tap kicks whatever is near the finger, without blocking scroll.
    wall.addEventListener('click', (e) => {
      const r = wall.getBoundingClientRect();
      const point = { x: e.clientX - r.left, y: e.clientY - r.top };
      const near = pieces.filter((p) => Math.hypot(p.body.position.x - point.x, p.body.position.y - point.y) < 140);
      const hit = Query.point(pieces.map((p) => p.body), point);
      [...new Set([...hit, ...near.map((p) => p.body)])].forEach((b) => {
        const dx = b.position.x - point.x || (Math.random() - 0.5);
        Body.setVelocity(b, { x: Math.sign(dx) * (4 + Math.random() * 6), y: -14 - Math.random() * 8 });
        Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.4);
      });
    });
  }

  if (reduced) {
    // No falling animation: settle everything instantly and show the result.
    for (let i = 0; i < 900; i++) Engine.update(engine, 1000 / 60);
    draw();
    wall.classList.add('wall-ready');
    if (!finePointer) return;
  }

  wall.classList.add('wall-ready');
  let last = performance.now();
  let visible = true;
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }).observe(wall);
  const loop = (now: number): void => {
    const dt = Math.min(now - last, 1000 / 30);
    last = now;
    if (visible) {
      Engine.update(engine, dt);
      draw();
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      buildWalls();
      pieces.forEach((p) => {
        if (p.body.position.x > W() - 10) Body.setPosition(p.body, { x: W() - p.w / 2 - 10, y: p.body.position.y - 200 });
      });
    }, 150);
  });
}
