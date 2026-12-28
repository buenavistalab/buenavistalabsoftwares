// The living bitmap: a landscape with a hollow sun, drawn one cell at a time.
// Pure per-cell maths on a small canvas, scaled up with hard edges in CSS.
// Mouse and touch stir it through a small fluid (fluid.js).
import { Fluid, SCALE } from './fluid.js';

const NAVY = [2, 3, 15], BLACK = [0, 0, 0];
// The house colours, used for the share image. Pages draw their own (palette.js).
const HOUSE = { edge: [200, 255, 61], foam: [139, 240, 196], skin: [36, 52, 214], deep: [38, 22, 92], ground: [176, 54, 190], shade: [120, 36, 156] };

const hash = (x, y, z = 0) => {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = step(0, 1, x - xi), v = step(0, 1, y - yi);
  return mix(mix(hash(xi, yi), hash(xi + 1, yi), u), mix(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}

// How deep a point sits in the ground. Below zero is sky.
function land(x, y, aspect, t) {
  const u = x / aspect;
  let g = 0.9 - 0.36 * step(0.3, 0.68, u) + 0.2 * step(0.68, 0.84, u) - 0.2 * step(0.9, 1.02, u)
    + 0.022 * Math.sin(u * 13 + t * 0.21) + 0.012 * Math.sin(u * 29 - t * 0.17);
  let d = (y - g) * 0.86;
  d = -smin(-d, Math.hypot(x - 0.4 * aspect, y - 0.76 - 0.008 * Math.sin(t * 0.4)) - 0.085, 0.16);
  const sun = Math.hypot(x - 0.83 * aspect, (y - 0.675 - 0.006 * Math.sin(t * 0.3)) * 0.92);
  d = -smin(-d, sun - 0.195, 0.07);
  return Math.min(d, sun - 0.094);
}

// Rolling strata with no sky, used inside the big mark.
const strata = (x, y, aspect, t) => 0.3 * noise(x * 2.4 + t * 0.03, y * 3.2 - t * 0.02) - 0.035;

export function paint(data, cols, rows, t, fluid = null, scene = 'land', inks = HOUSE) {
  const { edge: EDGE, foam: FOAM, skin: SKIN, deep: DEEP, ground: GROUND, shade: SHADE } = inks;
  const isLand = scene === 'land', box = isLand ? Math.min(rows, cols * 0.95) : rows, top = rows - box, aspect = cols / box;
  const field = isLand ? land : strata, stirred = fluid && fluid.energy;
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i += 4) {
    let px = c, py = r, mass = 0;
    if (stirred) {
      const gx = c / SCALE + 1, gy = r / SCALE + 1, i0 = gx | 0, j0 = gy | 0, fx = gx - i0, fy = gy - j0;
      const w = fluid.w, q = Math.min(j0, fluid.h - 2) * w + Math.min(i0, w - 2);
      const k0 = (1 - fx) * (1 - fy), k1 = fx * (1 - fy), k2 = (1 - fx) * fy, k3 = fx * fy;
      const { ox, oy, mass: m } = fluid;
      px += SCALE * (ox[q] * k0 + ox[q + 1] * k1 + ox[q + w] * k2 + ox[q + w + 1] * k3);
      py += SCALE * (oy[q] * k0 + oy[q + 1] * k1 + oy[q + w] * k2 + oy[q + w + 1] * k3);
      mass = m[q] * k0 + m[q + 1] * k1 + m[q + w] * k2 + m[q + w + 1] * k3;
    }
    const x = c / box, y = (r - top) / box, seed = hash(c, r);
    const h = hash(c, r, 1 + Math.floor(t * 0.7 + seed * 12));
    const n = noise(x * 9, y * 9 + 4);
    let depth = field(px / box, (py - top) / box, aspect, t);
    if (mass > 0.02) depth = isLand ? -smin(-depth, 0.35 - mass * 0.35, 0.05) : depth + mass * 0.12;
    const d = depth + (seed - 0.5) * 0.02 + (n - 0.5) * 0.02;
    const wall = 0.052 + 0.03 * n;
    let ink;
    if (d < 0) {
      if (!isLand) ink = h > 0.86 ? SKIN : DEEP;
      else if (d > -0.2 && h > 0.9982) ink = EDGE;
      else ink = depth > -0.13 - 0.1 * noise(x * 2.2, 3) ? BLACK : NAVY;
    } else if (d < 0.011) ink = h > 0.45 ? EDGE : h > 0.2 ? FOAM : SKIN;
    else if (d < wall) ink = h < 0.44 ? SKIN : h < 0.64 ? BLACK : h < 0.83 ? FOAM : h < 0.95 ? GROUND : EDGE;
    else if (d < wall + 0.055) ink = h > 0.985 ? FOAM : c % 2 ? (h > 0.75 ? SKIN : DEEP) : (h > 0.8 ? SKIN : SHADE);
    else ink = h > 0.975 ? SKIN : (c + r) % 2 ? GROUND : SHADE;
    data[i] = ink[0]; data[i + 1] = ink[1]; data[i + 2] = ink[2]; data[i + 3] = 255;
  }
}

export function mount(canvas) {
  const ctx = canvas.getContext('2d'), host = canvas.parentElement, scene = canvas.dataset.scene;
  const stage = host.closest('.hero') || host;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let image, fluid, cell = 5, seen = false, last = 0, raf = 0, touched = false;

  const draw = (now) => {
    paint(image.data, image.width, image.height, calm.matches ? 20 : 20 + now / 1000, fluid, scene, globalThis.bvlDrawn);
    ctx.putImageData(image, 0, 0);
  };
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    cell = w < 735 ? 3 : w > 2000 ? 7 : 5;
    const cols = Math.ceil(w / cell), rows = Math.ceil(h / cell);
    if (image && image.width === cols && image.height === rows) return;
    canvas.width = cols; canvas.height = rows;
    canvas.style.width = cols * cell + 'px';
    canvas.style.height = rows * cell + 'px';
    host.style.setProperty('--cell', cell + 'px');
    image = ctx.createImageData(cols, rows);
    fluid = new Fluid(cols, rows);
    draw(last);
  };

  // Idle it redraws 15 times a second; stirred, 30. Reduced motion: only when stirred.
  const alive = () => seen && (!calm.matches || fluid?.energy);
  const loop = (now) => {
    raf = alive() ? requestAnimationFrame(loop) : 0;
    if (now - last < (fluid.energy ? 30 : 66)) return;
    last = now;
    if (fluid.energy) fluid.step();
    draw(now);
  };
  const run = () => { if (!raf && alive()) raf = requestAnimationFrame(loop); };

  // Pointers. Each one remembers where it was, so a stroke has a speed.
  const trail = new Map();
  const place = (x, y) => {
    const b = canvas.getBoundingClientRect(), s = cell * SCALE;
    return [(x - b.left) / s + 1, (y - b.top) / s + 1];
  };
  const stroke = (id, x, y) => {
    const [gx, gy] = place(x, y), was = trail.get(id);
    trail.set(id, [gx, gy]);
    if (!was) return;
    const dx = gx - was[0], dy = gy - was[1], far = Math.hypot(dx, dy);
    if (far < 0.05) return;
    const k = Math.min(1, 1.8 / far), steps = Math.min(24, Math.ceil(far / 1.5));
    const matter = Math.min(1.32, 0.8 + far * 0.35);
    for (let i = 1; i <= steps; i++) fluid.push(was[0] + dx * i / steps, was[1] + dy * i / steps, dx * k, dy * k, 4, matter);
    run();
  };
  const splash = (x, y) => { fluid.splash(...place(x, y)); run(); };

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    touched = true;
    stroke('mouse', e.clientX, e.clientY);
  });
  stage.addEventListener('pointerleave', () => trail.delete('mouse'));
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' && !e.target.closest('a, button')) splash(e.clientX, e.clientY);
  });
  // Touch events keep coming while the page scrolls, pointer events stop.
  const fingers = (fn) => (e) => { touched = true; for (const f of e.changedTouches) fn(f, e); };
  stage.addEventListener('touchstart', fingers((f, e) => {
    trail.delete(f.identifier);
    stroke(f.identifier, f.clientX, f.clientY);
    if (!e.target.closest('a, button')) splash(f.clientX, f.clientY);
  }), { passive: true });
  stage.addEventListener('touchmove', fingers((f) => stroke(f.identifier, f.clientX, f.clientY)), { passive: true });
  for (const end of ['touchend', 'touchcancel']) stage.addEventListener(end, fingers((f) => trail.delete(f.identifier)), { passive: true });

  // One stroke by itself, to show that the picture can be stirred.
  if (scene === 'land') setTimeout(() => {
    if (calm.matches || !seen) return;
    let k = 0;
    const wave = () => {
      if (touched || ++k > 34) { trail.delete('hello'); return; }
      const b = canvas.getBoundingClientRect(), box = Math.min(b.height, b.width * 0.95), q = k / 34;
      stroke('hello', b.left + b.width * (0.5 + 0.2 * q), b.bottom - box * (0.38 + 0.2 * Math.sin(q * Math.PI)));
      requestAnimationFrame(wave);
    };
    wave();
  }, 1400);

  calm.addEventListener('change', run);
  new ResizeObserver(size).observe(host);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(host);
}
