// A small fluid on a coarse grid. It carries two things: how far the picture
// has been pulled (ox, oy) and the matter added by the pointer (mass).
export const SCALE = 4; // drawn cells per fluid cell

export class Fluid {
  constructor(cols, rows) {
    this.w = Math.ceil(cols / SCALE) + 2;
    this.h = Math.ceil(rows / SCALE) + 2;
    for (const k of ['u', 'v', 'ox', 'oy', 'mass', 'p', 'div', 'a', 'b', 'c', 'd', 'e']) this[k] = new Float32Array(this.w * this.h);
    this.energy = 0;
  }

  // Push at (x, y) with speed (dx, dy), all in fluid cells.
  push(x, y, dx, dy, radius, matter) {
    const { w, h } = this, reach = Math.ceil(radius * 2.2);
    for (let j = Math.max(1, Math.floor(y) - reach); j <= Math.min(h - 2, y + reach); j++) {
      for (let i = Math.max(1, Math.floor(x) - reach); i <= Math.min(w - 2, x + reach); i++) {
        const f = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (radius * radius)), n = j * w + i;
        this.u[n] += (dx - this.u[n]) * f * 0.6;
        this.v[n] += (dy - this.v[n]) * f * 0.6;
        this.mass[n] = Math.max(this.mass[n], matter * f);
      }
    }
    this.energy = 1;
  }

  // Drops thrown out in a ring.
  splash(x, y) {
    this.push(x, y, 0, 0, 4.5, 1.4);
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2 + x, s = 1.6 + (k * 7 % 5) * 0.3;
      this.push(x + Math.cos(a) * 5, y + Math.sin(a) * 5, Math.cos(a) * s, Math.sin(a) * s - 0.5, 2.6, 1.35);
    }
  }

  step() {
    const { w, h, u, v, ox, oy, mass, p, div, a, b, c, d, e } = this;
    // Carry everything along the flow.
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const n = j * w + i;
      const x = Math.min(w - 1.01, Math.max(0, i - u[n])), y = Math.min(h - 1.01, Math.max(0, j - v[n]));
      const i0 = x | 0, j0 = y | 0, fx = x - i0, fy = y - j0, q = j0 * w + i0;
      const k0 = (1 - fx) * (1 - fy), k1 = fx * (1 - fy), k2 = (1 - fx) * fy, k3 = fx * fy;
      const at = (s) => s[q] * k0 + s[q + 1] * k1 + s[q + w] * k2 + s[q + w + 1] * k3;
      a[n] = at(u) * 0.955;
      b[n] = at(v) * 0.955 + mass[n] * 0.012;
      c[n] = (at(ox) - u[n]) * 0.972;
      d[n] = (at(oy) - v[n]) * 0.972;
      e[n] = at(mass) * 0.988;
    }
    u.set(a); v.set(b); ox.set(c); oy.set(d); mass.set(e);
    // Keep the volume, so pushes curl instead of spreading.
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const n = j * w + i;
      div[n] = (u[n + 1] - u[n - 1] + v[n + w] - v[n - w]) / 2;
    }
    p.fill(0);
    for (let k = 0; k < 10; k++) for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const n = j * w + i;
      p[n] = (p[n - 1] + p[n + 1] + p[n - w] + p[n + w] - div[n]) / 4;
    }
    let peak = 0;
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const n = j * w + i;
      u[n] -= (p[n + 1] - p[n - 1]) / 2;
      v[n] -= (p[n + w] - p[n - w]) / 2;
      peak = Math.max(peak, Math.abs(ox[n]), Math.abs(oy[n]), mass[n]);
    }
    this.energy = peak < 0.04 ? 0 : 1;
    if (!this.energy) for (const s of [u, v, ox, oy, mass]) s.fill(0);
  }
}
