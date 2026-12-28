// New colours on every page load. Hues are free; lightness and strength are
// fixed, so every draw stays dark, clear, and readable.
// Loaded before the page paints, so the buttons never flash another colour.
(() => {
  // OKLCH to sRGB, giving up strength until the colour fits the screen.
  const rgb = (l, c, h) => {
    const a = Math.cos(h * Math.PI / 180), b = Math.sin(h * Math.PI / 180);
    for (; ; c -= 0.005) {
      const L = (l + (0.3963377774 * a + 0.2158037573 * b) * c) ** 3;
      const M = (l - (0.1055613458 * a + 0.0638541728 * b) * c) ** 3;
      const S = (l - (0.0894841775 * a + 1.291485548 * b) * c) ** 3;
      const out = [
        4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
        -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
        -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
      ];
      if (c <= 0 || out.every((v) => v > -0.001 && v < 1.001)) {
        return out.map((v) => {
          v = Math.min(1, Math.max(0, v));
          return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055));
        });
      }
    }
  };
  const turn = (h) => ((h % 360) + 360) % 360;
  const between = (h, a, b) => h > a && h < b;
  // Yellow to cyan can be very light and still strong. Other hues wash out up there.
  const bright = (h) => (between(h, 92, 200) ? rgb(0.92, 0.22, h) : rgb(0.8, 0.2, h));

  // Ground and skin are neighbours; the light edge sits across the wheel.
  const inks = (random = Math.random, last = null) => {
    let ground, skin;
    do {
      ground = random() * 360;
      skin = turn(ground + (random() < 0.5 ? -1 : 1) * (48 + random() * 62));
    } while (between(ground, 60, 140) || between(skin, 38, 140) // dark yellows go brown
      || (last !== null && Math.abs(turn(ground - last + 180) - 180) < 50));
    const edge = turn(skin + 180 + (random() - 0.5) * 100);
    return {
      hue: ground,
      ground: rgb(0.57, 0.23, ground), shade: rgb(0.44, 0.18, ground - 8),
      skin: rgb(0.47, 0.26, skin), deep: rgb(0.26, 0.11, (skin + turn(ground - skin + 180) / 2 - 90)),
      foam: rgb(0.86, 0.13, turn(edge + (random() < 0.5 ? -45 : 45))), edge: bright(edge),
    };
  };
  globalThis.bvlInks = inks;

  if (typeof document === 'undefined') return;
  let last = null;
  try { last = sessionStorage.getItem('hue'); last = last === null ? null : Number(last); } catch { /* storage off */ }
  const drawn = inks(Math.random, last);
  try { sessionStorage.setItem('hue', drawn.hue); } catch { /* storage off */ }
  globalThis.bvlDrawn = drawn;
  document.documentElement.style.setProperty('--accent', `rgb(${drawn.edge})`);
})();
