// "Base camp" globe: a dotted Earth drawn on a canvas that you can drag to
// spin, with a red signal over Kathmandu and three orbits named after what I
// work on. No 3D library: an orthographic projection of ~4,200 land dots.
// The dot data (src/data/land-points.json) is made by scripts/gen-land.mjs.

const KTM = { lat: 27.7, lon: 85.3 };
const ORBITS = [
  { label: 'ISMS', radius: 1.28, tiltX: 1.15, tiltZ: 0.35, speed: 0.00022, phase: 0 },
  { label: 'PRIVACY', radius: 1.46, tiltX: 1.3, tiltZ: -0.55, speed: -0.00016, phase: 2.1 },
  { label: 'APPSEC', radius: 1.16, tiltX: 0.55, tiltZ: 1.1, speed: 0.00028, phase: 4.2 },
];
const RAD = Math.PI / 180;

export async function initGlobe(): Promise<void> {
  const canvas = document.querySelector<HTMLCanvasElement>('.globe-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const raw: number[] = (await import('./data/land-points.json')).default;
  const count = raw.length / 2;
  // Unit vectors for every land dot, computed once.
  const pts = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const lat = (raw[i * 2] / 10) * RAD;
    const lon = (raw[i * 2 + 1] / 10) * RAD;
    pts[i * 3] = Math.cos(lat) * Math.sin(lon);
    pts[i * 3 + 1] = Math.sin(lat);
    pts[i * 3 + 2] = Math.cos(lat) * Math.cos(lon);
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Start with Nepal facing the viewer.
  let spin = -KTM.lon * RAD;
  let tilt = 0.32;
  let velocity = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let size = 0;
  let dpr = 1;

  const resize = (): void => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = r.width;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  // Rotate a unit vector by the globe's spin and tilt.
  const rotate = (x: number, y: number, z: number): [number, number, number] => {
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const x1 = x * cs + z * ss;
    const z1 = -x * ss + z * cs;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    return [x1, y * ct - z1 * st, y * st + z1 * ct];
  };

  // A point on an orbit ring (rings don't spin with the globe).
  const orbitPoint = (o: (typeof ORBITS)[number], a: number): [number, number, number] => {
    let x = Math.cos(a) * o.radius;
    let y = 0;
    let z = Math.sin(a) * o.radius;
    // tilt around X, then around Z
    const cx = Math.cos(o.tiltX), sx = Math.sin(o.tiltX);
    [y, z] = [y * cx - z * sx, y * sx + z * cx];
    const cz = Math.cos(o.tiltZ), sz = Math.sin(o.tiltZ);
    [x, y] = [x * cz - y * sz, x * sz + y * cz];
    return [x, y, z];
  };

  const draw = (t: number): void => {
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) * 0.3;
    ctx.clearRect(0, 0, W, H);

    const ring = (o: (typeof ORBITS)[number], front: boolean): void => {
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 120; i++) {
        const [x, y, z] = orbitPoint(o, (i / 120) * Math.PI * 2);
        if ((z > 0) !== front) { started = false; continue; }
        const px = cx + x * R, py = cy - y * R;
        if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = front ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.14)';
      ctx.lineWidth = (front ? 1.4 : 1) * dpr;
      ctx.stroke();
    };

    const satellite = (o: (typeof ORBITS)[number], front: boolean): void => {
      const a = o.phase + t * o.speed;
      const [x, y, z] = orbitPoint(o, a);
      if ((z > 0) !== front) return;
      const px = cx + x * R, py = cy - y * R;
      const alpha = front ? 1 : 0.3;
      ctx.beginPath();
      ctx.arc(px, py, 5 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px, py, 11 * dpr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.4})`;
      ctx.lineWidth = dpr;
      ctx.stroke();
      ctx.font = `${500} ${11 * dpr}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.fillStyle = `rgba(255,255,255,${alpha * 0.9})`;
      ctx.fillText(o.label, px + 16 * dpr, py + 4 * dpr);
    };

    ORBITS.forEach((o) => { ring(o, false); satellite(o, false); });

    // Atmosphere and body.
    const glow = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.35);
    glow.addColorStop(0, 'rgba(255,255,255,.10)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    const body = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    body.addColorStop(0, '#1c1c1f');
    body.addColorStop(1, '#070708');
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = body;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = dpr;
    ctx.stroke();

    // Land dots: bright on the front, faint ghosts on the back.
    const dot = 1.15 * dpr * (R / (220 * dpr));
    for (let i = 0; i < count; i++) {
      const [x, y, z] = rotate(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]);
      if (z < 0) {
        if (i % 3) continue;
        ctx.fillStyle = 'rgba(255,255,255,.06)';
      } else {
        ctx.fillStyle = `rgba(255,255,255,${0.25 + z * 0.75})`;
      }
      ctx.fillRect(cx + x * R - dot, cy - y * R - dot, dot * 2, dot * 2);
    }

    // Kathmandu signal.
    const kl = KTM.lat * RAD, ko = KTM.lon * RAD;
    const [kx, ky, kz] = rotate(Math.cos(kl) * Math.sin(ko), Math.sin(kl), Math.cos(kl) * Math.cos(ko));
    if (kz > 0) {
      const px = cx + kx * R, py = cy - ky * R;
      const pulse = (t % 2000) / 2000;
      ctx.beginPath();
      ctx.arc(px, py, (6 + pulse * 26) * dpr, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,59,48,${(1 - pulse) * 0.9})`;
      ctx.lineWidth = 1.5 * dpr;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(px, py, 4.5 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = '#ff3b30';
      ctx.fill();
      // Callout line + label.
      const k = Math.min(1, size / 700);
      const lx = px + 70 * dpr * k, ly = py - 56 * dpr * k;
      ctx.beginPath();
      ctx.moveTo(px + 5 * dpr, py - 4 * dpr);
      ctx.lineTo(lx, ly);
      ctx.lineTo(lx + 120 * dpr * k, ly);
      ctx.strokeStyle = `rgba(255,255,255,${0.3 + kz * 0.6})`;
      ctx.lineWidth = dpr;
      ctx.stroke();
      ctx.font = `600 ${11 * dpr}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.fillStyle = `rgba(255,255,255,${0.3 + kz * 0.7})`;
      ctx.fillText('KATHMANDU', lx + 2 * dpr, ly - 8 * dpr);
      ctx.fillStyle = `rgba(255,255,255,${0.2 + kz * 0.4})`;
      ctx.fillText('27.7°N 85.3°E', lx + 2 * dpr, ly + 16 * dpr);
    }

    ORBITS.forEach((o) => { ring(o, true); satellite(o, true); });
  };

  // Drag to spin (mouse, pen and touch).
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velocity = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    const k = 3 / Math.max(size, 1);
    spin += dx * k;
    tilt = Math.min(Math.max(tilt + dy * k, -1.1), 1.1);
    velocity = dx * k;
  });
  const release = (): void => {
    dragging = false;
    canvas.classList.remove('dragging');
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  let visible = false;
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }).observe(canvas);

  let last = performance.now();
  const loop = (now: number): void => {
    const dt = Math.min(now - last, 50);
    last = now;
    if (visible) {
      if (!dragging) {
        velocity *= 0.95;
        spin += velocity + (reduced ? 0 : dt * 0.00012);
      }
      draw(reduced ? 0 : now);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
