// The hachiware cat: frame data, colors read from the --neko-* tokens, and the one drawing routine the perch, the boat and the game share.
import { FRAMES, PALETTE_KEYS } from "./data/mascot.js";

export { FRAMES, PALETTE_KEYS };
export const GRID = 24;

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

const HOP_KEYFRAMES = [{ translate: "0 0" }, { translate: "0 -20px", offset: 0.45 }, { translate: "0 0" }];

// One jump arc for any element that holds the cat. Resolves when it lands.
export const hopArc = (element) => element.animate(HOP_KEYFRAMES, { duration: 520, easing: "ease-in-out" }).finished;
