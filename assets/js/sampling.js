import { inkDensity } from "./tone.js";

const RAMP = " .':=?naX#%B$";
const MIN_ALPHA = 0.4;
const MIN_LEVEL = 1;
// 4x4 Bayer thresholds centered on zero. Each cell rounds up or down to a neighbouring glyph, so tone steps read as texture, not bands.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((rank) => (rank + 0.5) / 16 - 0.5);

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

// The pitch is a whole number of device pixels. A fractional pitch beats against the pixel grid and shows as vertical stripes.
export function samplePortrait(image, { width, height, cell, dpr, invert }) {
  const pitchX = Math.max(1, Math.round(cell.x * dpr)) / dpr;
  const pitchY = Math.max(1, Math.round(cell.y * dpr)) / dpr;
  const cols = Math.floor(width / pitchX);
  const rows = Math.floor(height / pitchY);
  const left = Math.round(((width - cols * pitchX) / 2) * dpr) / dpr;
  const top = Math.round(((height - rows * pitchY) / 2) * dpr) / dpr;
  const density = inkDensity(cellColor(image, cols, rows), cols, rows, invert);
  const last = RAMP.length - 1;
  const particles = [];
  density.forEach((value, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const level = Math.min(last, Math.round(value * last + BAYER[(row % 4) * 4 + (col % 4)]));
    if (level < MIN_LEVEL) return;
    particles.push({
      x: left + (col + 0.5) * pitchX,
      y: top + (row + 0.5) * pitchY,
      char: RAMP[level],
      size: 1 + Math.round((level / last) * 2),
      alpha: MIN_ALPHA + (1 - MIN_ALPHA) * value,
    });
  });
  return particles;
}
