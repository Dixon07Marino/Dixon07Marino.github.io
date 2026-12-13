const HAIR = { from: 0.3, to: 0.2, radius: 3, base: 0.82, floor: 0.08, ceiling: 0.3 };
const SKIN = { from: 0.05, to: 0.11, base: 0.07, span: 0.9, shade: 0.28 };
const TONE = { lit: 0.92, range: 0.4, gamma: 1.15 };
const SUBJECT = { from: 0.52, to: 0.4 };
const SHADE = { from: 0.76, range: 0.4 };
const GLOW = { base: 0.16, span: 0.84, gamma: 1.1, hair: 0.16, evenness: 0.9, bright: { from: 0.05, to: 1 }, even: { from: 0.2, to: 1.15 } };
const LIGHT_RADIUS = 9;
const SHARPEN = [{ radius: 2, gain: 1.7 }];
const FADE = { centerY: 0.42, inner: 0.7, outer: 1.02 };

const clamp01 = (value) => Math.min(1, Math.max(0, value));
export const smoothstep = (from, to, value) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function boxPass(values, cols, rows, radius, horizontal) {
  const out = new Float32Array(values.length);
  const lines = horizontal ? rows : cols;
  const length = horizontal ? cols : rows;
  const at = (line, i) => (horizontal ? line * cols + i : i * cols + line);
  for (let line = 0; line < lines; line++) {
    let sum = 0;
    for (let i = -radius; i <= radius; i++) sum += values[at(line, Math.min(length - 1, Math.max(0, i)))];
    for (let i = 0; i < length; i++) {
      out[at(line, i)] = sum / (2 * radius + 1);
      sum += values[at(line, Math.min(length - 1, i + radius + 1))] - values[at(line, Math.max(0, i - radius))];
    }
  }
  return out;
}

export function blur(values, cols, rows, radius) {
  let out = values;
  for (let pass = 0; pass < 2; pass++) {
    out = boxPass(boxPass(out, cols, rows, radius, true), cols, rows, radius, false);
  }
  return out;
}

function sharpen(lum, cols, rows) {
  const base = blur(lum, cols, rows, 1);
  const out = Float32Array.from(base);
  for (const { radius, gain } of SHARPEN) {
    const wide = blur(lum, cols, rows, radius);
    for (let i = 0; i < out.length; i++) out[i] += gain * (base[i] - wide[i]) / SHARPEN.length;
  }
  return { base, out };
}

function skinLight(crisp, skin, cols, rows) {
  const weighted = blur(crisp.map((value, cell) => value * skin[cell]), cols, rows, LIGHT_RADIUS);
  const weights = blur(skin, cols, rows, LIGHT_RADIUS);
  return weighted.map((sum, cell) => sum / Math.max(weights[cell], 1e-3));
}

function glowInk(crisp, light) {
  const bright = smoothstep(GLOW.bright.from, GLOW.bright.to, crisp);
  const even = smoothstep(GLOW.even.from, GLOW.even.to, crisp / light);
  return GLOW.base + GLOW.span * (bright * (1 - GLOW.evenness) + even * GLOW.evenness) ** GLOW.gamma;
}

export function inkDensity({ lum, warmth }, cols, rows, invert = false) {
  const { base, out: crisp } = sharpen(lum, cols, rows);
  const heat = blur(warmth, cols, rows, 1);
  const mass = blur(lum, cols, rows, HAIR.radius);
  const skins = heat.map((value, cell) => smoothstep(SKIN.from, SKIN.to, value) * (1 - smoothstep(HAIR.from, HAIR.to, mass[cell])));
  const light = skinLight(crisp, skins, cols, rows);
  return base.map((value, cell) => {
    const hair = smoothstep(HAIR.from, HAIR.to, mass[cell]);
    const subject = Math.max(smoothstep(SKIN.from, SKIN.to, heat[cell]), smoothstep(SUBJECT.from, SUBJECT.to, lum[cell]));
    const tone = clamp01((TONE.lit - crisp[cell] / light[cell]) / TONE.range) ** TONE.gamma;
    const shade = clamp01((SHADE.from - crisp[cell]) / SHADE.range);
    const skinInk = SKIN.base + SKIN.span * tone * (1 - SKIN.shade) + SKIN.span * SKIN.shade * shade;
    const hairInk = HAIR.base + (1 - HAIR.base) * clamp01((HAIR.ceiling - crisp[cell]) / (HAIR.ceiling - HAIR.floor));
    const ink = invert
      ? Math.max(glowInk(crisp[cell], light[cell]) * subject * (1 - hair), GLOW.hair * hair)
      : Math.max(skinInk * subject, hairInk * hair);
    const x = ((cell % cols) + 0.5) / cols - 0.5;
    const y = (Math.floor(cell / cols) + 0.5) / rows - FADE.centerY;
    return clamp01(ink) * (1 - smoothstep(FADE.inner, FADE.outer, Math.hypot(x, y) * 2));
  });
}
