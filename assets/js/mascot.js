// The hachiware cat: frame data, colors read from the --neko-* tokens, and the one drawing routine the perch and the game share.
import { FRAMES, PALETTE_KEYS } from "./data/mascot.js";

export { FRAMES, PALETTE_KEYS };
export const GRID = 24;
const BEAT_MS = 500;

export function readColors(element = document.documentElement) {
  const style = getComputedStyle(element);
  return Object.fromEntries(Object.entries(PALETTE_KEYS).map(([key, name]) => [key, style.getPropertyValue(name).trim()]));
}

// Draws one frame with its top-left corner at (x, y). `scale` is canvas pixels per mascot pixel; keep it an integer.
export function drawFrame(context, frame, colors, { x = 0, y = 0, scale = 1, flip = false } = {}) {
  frame.forEach((row, r) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const left = flip ? GRID - run.index - run[0].length : run.index;
      context.fillStyle = colors[run[1]];
      context.fillRect(x + left * scale, y + r * scale, run[0].length * scale, scale);
    }
  });
}

// The cat sits beside the portrait and nods to its headphones, two beats a second, only while visible.
export function initPerch(canvas) {
  const context = canvas.getContext("2d");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let colors = readColors();
  let beat = 0;
  let timer = 0;
  let visible = true;

  const draw = () => {
    context.clearRect(0, 0, GRID, GRID);
    drawFrame(context, FRAMES.sit[beat], colors);
  };
  const run = () => {
    clearInterval(timer);
    if (reduceMotion || !visible || document.hidden) return;
    timer = setInterval(() => {
      beat = 1 - beat;
      draw();
    }, BEAT_MS);
  };

  new MutationObserver(() => {
    colors = readColors();
    draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(canvas);
  document.addEventListener("visibilitychange", run);
  draw();
}
