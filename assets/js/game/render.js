import { COLORS } from "../data/world.js";
import { floorOf, surfaceY } from "./world.js";
import { SPRITE, bakeSprites, pickFrame } from "./sprites.js";
import { drawBuilding, drawCup, drawMarker, drawPlaces, drawSky, drawStairs } from "./scene.js";

// The view always shows at least this many sprite pixels. Zoom is a whole number of device pixels.
const VIEW = { minW: 200, minH: 180 };
const CAMERA = { band: 0.12, calmBand: 0.24, follow: 6, calmFollow: 3, floorLine: 0.66, pad: 24 };
const PARALLAX = 0.5;

const lerp = (from, to, t) => from + (to - from) * t;
const clamp = (value, min, max) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value)));

export function createRenderer(canvas) {
  const context = canvas.getContext("2d");
  const camera = { x: 0, y: 0, ready: false };
  let zoom = 1;
  let view = { w: 0, h: 0 };
  let colors = {};
  let sprites = {};

  const box = (x, y, w, h, color) => {
    context.fillStyle = colors[color];
    context.fillRect(x, y, w, h);
  };

  function follow(world, x, floor, dt, calm) {
    const band = view.w * (calm ? CAMERA.calmBand : CAMERA.band);
    const center = camera.x + view.w / 2;
    let targetX = camera.x;
    if (x > center + band) targetX = x - view.w / 2 - band;
    if (x < center - band) targetX = x - view.w / 2 + band;
    if (!camera.ready) targetX = x - view.w / 2;
    targetX = clamp(targetX, -CAMERA.pad, world.width + CAMERA.pad - view.w);
    const targetY = clamp(surfaceY(floor) - view.h * CAMERA.floorLine, 0, world.height - view.h);
    const t = camera.ready ? 1 - Math.exp(-(calm ? CAMERA.calmFollow : CAMERA.follow) * dt) : 1;
    camera.x = lerp(camera.x, targetX, t);
    camera.y = lerp(camera.y, targetY, t);
    camera.ready = true;
  }

  function drawCat(player, alpha, sitting, clock) {
    const x = lerp(player.prevX, player.x, alpha) + player.w / 2 - SPRITE / 2;
    const y = lerp(player.prevY, player.y, alpha) + player.h - SPRITE;
    const snap = (value) => Math.round(value * zoom) / zoom;
    const frame = pickFrame(sprites, player, sitting, clock);
    context.save();
    context.translate(snap(x) + (player.face < 0 ? SPRITE : 0), snap(y));
    context.scale(player.face < 0 ? -1 : 1, 1);
    context.drawImage(frame, 0, 0);
    context.restore();
  }

  return {
    theme() {
      const style = getComputedStyle(document.documentElement);
      const read = (name) => style.getPropertyValue(name).trim() || style.getPropertyValue("--text").trim();
      colors = Object.fromEntries(Object.entries(COLORS).map(([key, name]) => [key, read(name)]));
      sprites = bakeSprites();
    },
    // Sizes the backing store in device pixels, so each sprite pixel covers a whole number of them.
    observe() {
      const resizer = new ResizeObserver(([entry]) => {
        const size = entry.devicePixelContentBoxSize?.[0];
        const ratio = devicePixelRatio || 1;
        canvas.width = size?.inlineSize ?? Math.round(entry.contentRect.width * ratio);
        canvas.height = size?.blockSize ?? Math.round(entry.contentRect.height * ratio);
        zoom = Math.max(1, Math.floor(Math.min(canvas.width / VIEW.minW, canvas.height / VIEW.minH)));
        view = { w: canvas.width / zoom, h: canvas.height / zoom };
        camera.ready = false;
      });
      resizer.observe(canvas);
      return () => resizer.disconnect();
    },
    toWorld(clientX, clientY) {
      const box = canvas.getBoundingClientRect();
      const x = ((clientX - box.left) * canvas.width) / box.width / zoom + camera.x;
      const y = ((clientY - box.top) * canvas.height) / box.height / zoom + camera.y;
      return { x, y };
    },
    draw({ world, player, alpha, dt, calm, visited, zone, sitting, clock }) {
      if (!view.w) return;
      const bottom = lerp(player.prevY, player.y, alpha) + player.h;
      follow(world, lerp(player.prevX, player.x, alpha) + player.w / 2, floorOf(world, bottom), dt, calm);
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.imageSmoothingEnabled = false;
      box(0, 0, canvas.width, canvas.height, "bg");
      context.setTransform(zoom, 0, 0, zoom, Math.round(-camera.x * zoom), Math.round(-camera.y * zoom));
      drawSky(box, calm ? 0 : Math.round(camera.x * PARALLAX), world.floors - 1);
      drawBuilding(box, world);
      drawStairs(box, world);
      drawPlaces(box, world, visited);
      drawCup(box, world.cup);
      drawMarker(box, zone, calm ? 0 : Math.round(Math.sin(clock * 4) * 1.5));
      drawCat(player, alpha, sitting, calm && player.grounded && Math.abs(player.vx) <= 8 ? 0 : clock);
    },
  };
}
