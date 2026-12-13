const RAMP = " .:-=+*#%@";
const COLUMN_GAP = 0.7;
const ROW_GAP = 1.1;

const CROP = { x: 70, y: 0, width: 500, height: 625 };
const POOL = 3;
const DARK_FROM = 0.45;
const DARK_RANGE = 0.3;
const SKIN_FROM = 0.06;
const SKIN_TO = 0.14;
const SKIN_BASE = 0.1;
const SKIN_SHADE = 0.3;
const SHADE_FROM = 0.74;
const SHADE_RANGE = 0.42;
const FEATURE_RANGE = 0.16;
const FEATURE_RADIUS = 3;
const GAMMA = 0.9;
const VIGNETTE = { centerY: 0.4, inner: 0.6, outer: 1 };
const HAIR_INK = 0.85;
const MIN_ALPHA = 0.42;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smoothstep = (from, to, value) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function cellColor({ data, width: stride }, cols, rows) {
  const { x: left, y: top, width, height } = CROP;
  const cells = cols * rows;
  const light = new Float64Array(cells);
  const warmth = new Float64Array(cells);
  const counts = new Uint32Array(cells);
  for (let y = 0; y < height; y++) {
    const row = Math.floor((y * rows) / height) * cols;
    for (let x = 0; x < width; x++) {
      const cell = row + Math.floor((x * cols) / width);
      const i = ((top + y) * stride + left + x) * 4;
      light[cell] += (1 - (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255) ** POOL;
      warmth[cell] += data[i] - data[i + 2];
      counts[cell]++;
    }
  }
  return { light: light.map((sum, cell) => 1 - (sum / counts[cell]) ** (1 / POOL)), warmth: warmth.map((sum, cell) => sum / counts[cell] / 255) };
}

function blur(values, cols, rows, radius) {
  const out = new Float32Array(values.length);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let sum = 0;
      let count = 0;
      for (let dr = -radius; dr <= radius; dr++) {
        for (let dc = -radius; dc <= radius; dc++) {
          const rr = r + dr;
          const cc = c + dc;
          if (rr < 0 || rr >= rows || cc < 0 || cc >= cols) continue;
          sum += values[rr * cols + cc];
          count++;
        }
      }
      out[r * cols + c] = sum / count;
    }
  }
  return out;
}

function inkDensity({ light, warmth }, cols, rows) {
  const surround = blur(light, cols, rows, FEATURE_RADIUS);
  return light.map((value, cell) => {
    const dark = clamp01((DARK_FROM - value) / DARK_RANGE) * HAIR_INK;
    const skin = smoothstep(SKIN_FROM, SKIN_TO, warmth[cell]);
    const shade = clamp01((SHADE_FROM - value) / SHADE_RANGE);
    const feature = clamp01((surround[cell] - value) / FEATURE_RANGE);
    const edge = Math.hypot(((cell % cols) + 0.5) / cols - 0.5, (Math.floor(cell / cols) + 0.5) / rows - VIGNETTE.centerY) * 2;
    const ink = Math.max(dark, skin * (SKIN_BASE + SKIN_SHADE * shade) + feature);
    return clamp01(ink) ** GAMMA * (1 - smoothstep(VIGNETTE.inner, VIGNETTE.outer, edge));
  });
}

export function samplePortrait(image, { width, height, fontSize }) {
  const cols = Math.floor(width / (fontSize * COLUMN_GAP));
  const rows = Math.floor(height / (fontSize * ROW_GAP));
  const density = inkDensity(cellColor(image, cols, rows), cols, rows);
  const particles = [];
  density.forEach((value, cell) => {
    const level = Math.round(value * (RAMP.length - 1));
    if (level === 0) return;
    particles.push({
      x: ((cell % cols) + 0.5) * (width / cols),
      y: (Math.floor(cell / cols) + 0.5) * (height / rows),
      char: RAMP[level],
      alpha: MIN_ALPHA + (1 - MIN_ALPHA) * value,
    });
  });
  return particles;
}
