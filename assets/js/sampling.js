import { inkDensity } from "./tone.js";

const RAMP = " .':=?naX#%B$";
const COLUMN_GAP = 0.62;
const ROW_GAP = 0.8;
const MIN_ALPHA = 0.72;
const MIN_LEVEL = 1;

export const CROP = { x: 110, y: 15, width: 420, height: 525 };

function cellColor({ data, width: stride }, cols, rows) {
  const { x: left, y: top, width, height } = CROP;
  const cells = cols * rows;
  const lum = new Float64Array(cells);
  const warmth = new Float64Array(cells);
  const counts = new Uint32Array(cells);
  for (let y = 0; y < height; y++) {
    const row = Math.floor((y * rows) / height) * cols;
    for (let x = 0; x < width; x++) {
      const cell = row + Math.floor((x * cols) / width);
      const i = ((top + y) * stride + left + x) * 4;
      lum[cell] += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      warmth[cell] += data[i] - data[i + 2];
      counts[cell]++;
    }
  }
  return {
    lum: lum.map((sum, cell) => sum / counts[cell] / 255),
    warmth: warmth.map((sum, cell) => sum / counts[cell] / 255),
  };
}

export function samplePortrait(image, { width, height, fontSize, invert }) {
  const cols = Math.floor(width / (fontSize * COLUMN_GAP));
  const rows = Math.floor(height / (fontSize * ROW_GAP));
  const density = inkDensity(cellColor(image, cols, rows), cols, rows, invert);
  const particles = [];
  density.forEach((value, cell) => {
    const level = Math.round(value * (RAMP.length - 1));
    if (level < MIN_LEVEL) return;
    particles.push({
      x: ((cell % cols) + 0.5) * (width / cols),
      y: (Math.floor(cell / cols) + 0.5) * (height / rows),
      char: RAMP[level],
      alpha: MIN_ALPHA + (1 - MIN_ALPHA) * value,
    });
  });
  return particles;
}
