export const RAMP = " .:-=+*#%@";
export const COLUMN_GAP = 0.7;
export const ROW_GAP = 1.1;

const WHITE_POINT = 0.78;
const BLACK_POINT = 0.02;
const GAMMA = 0.75;
const DETAIL = 1.6;
const DETAIL_RADIUS = 3;
const VIGNETTE = { centerY: 0.46, inner: 0.62, outer: 1.02 };
const MIN_ALPHA = 0.32;

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smoothstep = (from, to, value) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const percentile = (values, fraction) => [...values].sort((a, b) => a - b)[Math.floor(fraction * (values.length - 1))];

function cellBrightness({ data, width, height }, cols, rows) {
  const sums = new Float64Array(cols * rows);
  const counts = new Uint32Array(cols * rows);
  for (let y = 0; y < height; y++) {
    const row = Math.floor((y * rows) / height) * cols;
    for (let x = 0; x < width; x++) {
      const cell = row + Math.floor((x * cols) / width);
      const i = (y * width + x) * 4;
      sums[cell] += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      counts[cell]++;
    }
  }
  return sums.map((sum, cell) => sum / counts[cell] / 255);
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

function inkDensity(brightness, cols, rows) {
  const white = Math.min(WHITE_POINT, percentile(brightness, 0.85));
  const black = percentile(brightness, 0.02) - BLACK_POINT;
  const ink = brightness.map((value) => clamp01((white - value) / (white - black)) ** GAMMA);
  const soft = blur(ink, cols, rows, DETAIL_RADIUS);
  return ink.map((value, cell) => {
    const col = cell % cols;
    const row = Math.floor(cell / cols);
    const edge = Math.hypot((col + 0.5) / cols - 0.5, ((row + 0.5) / rows - VIGNETTE.centerY) * 0.8) * 2;
    return clamp01(value + DETAIL * (value - soft[cell])) * (1 - smoothstep(VIGNETTE.inner, VIGNETTE.outer, edge));
  });
}

export function samplePortrait(image, { width, height, fontSize }) {
  const cols = Math.floor(width / (fontSize * COLUMN_GAP));
  const rows = Math.floor(height / (fontSize * ROW_GAP));
  const density = inkDensity(cellBrightness(image, cols, rows), cols, rows);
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
