import { FRAMES, GRID, drawFrame, readColors } from "../mascot.js";

export const SPRITE = GRID;
const FPS = { idle: 3, walk: 10, jump: 1, fall: 1, sit: 2 };

// One small canvas per frame, painted by the shared mascot routine with the current theme's --neko-* colors.
export function bakeSprites() {
  const colors = readColors();
  return Object.fromEntries(Object.entries(FRAMES).map(([name, frames]) => [name, frames.map((rows) => {
    const canvas = document.createElement("canvas");
    canvas.width = SPRITE;
    canvas.height = SPRITE;
    drawFrame(canvas.getContext("2d"), rows, colors);
    return canvas;
  })]));
}

export function pickFrame(sprites, player, sitting, clock) {
  let name = "idle";
  if (player.stair) name = "walk";
  else if (!player.grounded) name = player.vy < 0 ? "jump" : "fall";
  else if (Math.abs(player.vx) > 8) name = "walk";
  else if (sitting) name = "sit";
  const frames = sprites[name];
  return frames[Math.floor(clock * FPS[name]) % frames.length];
}
