import { LAYOUT } from "../data/world.js";
import { surfaceY } from "./world.js";

const { width, storey, slab, ground } = LAYOUT;
const SKYLINE = [[-150, 34, 62], [-110, 22, 40], [-84, 40, 84], [-30, 26, 54], [470, 30, 70], [506, 44, 50], [556, 24, 90], [586, 36, 58]];
const STEPS = 8;
const LANTERN = { roof: 70, drop: 62 };

function disc(box, cx, cy, r, color) {
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.round(Math.sqrt(r * r - dy * dy));
    box(cx - half, cy + dy, half * 2, 1, color);
  }
}

// Neighbor buildings and the sun or moon. shift is how far they lag behind the camera.
export function drawSky(box, shift, last) {
  const roof = surfaceY(0);
  disc(box, width - 60 + shift, roof - 76, 9, "accent");
  for (const [x, w, h] of SKYLINE) box(x + shift, roof - h + 30, w, surfaceY(last) - roof + h - 30, "fill");
}

export function drawBuilding(box, world) {
  const last = world.floors - 1;
  box(-400, surfaceY(last), width + 800, ground, "fill");
  box(-400, surfaceY(last), width + 800, 1, "ink");
  for (let floor = 1; floor < world.floors; floor++) {
    const top = surfaceY(floor - 1) + slab;
    box(0, top, width, storey - slab, "wall");
    box(width / 2 - 14, top + 14, 28, 22, "soft");
    box(width / 2 - 14, top + 24, 28, 2, "line");
    box(width / 2 - 1, top + 14, 2, 22, "line");
  }
  for (let floor = 0; floor < last; floor++) box(-6, surfaceY(floor), width + 12, slab, "ink");
  box(-6, surfaceY(0) - 12, 6, surfaceY(last) - surfaceY(0) + 12, "ink");
  box(width, surfaceY(0) - 12, 6, surfaceY(last) - surfaceY(0) + 12, "ink");
  box(0, surfaceY(0) - 12, width, 1, "line");
}

export function drawStairs(box, world) {
  for (const { top, bottom } of world.stairs) {
    const dir = Math.sign(top.x - bottom.x);
    box(top.x - 10, top.y, 20, slab, "fill");
    for (let i = 1; i <= STEPS; i++) {
      const t = i / STEPS;
      const x = bottom.x + (top.x - bottom.x) * t;
      const y = Math.round(bottom.y + (top.y - bottom.y) * t);
      box(Math.round(x - (dir > 0 ? 8 : 0)), y, 8, 2, "ink");
      box(Math.round(x - (dir > 0 ? 8 : 0)), y + 2, 8, bottom.y - y - 2, "line");
    }
  }
}

// One paper lantern over each room. It lights up once the room is visited.
export function drawPlaces(box, world, visited) {
  box(0, surfaceY(0) - LANTERN.roof, width, 1, "line");
  for (const place of world.places) {
    for (const [dx, dy, w, h, color] of place.prop.rects) box(place.x + dx, place.y + dy, w, h, color);
    const lit = visited.has(place.id);
    const cord = place.floor === 0 ? place.y - LANTERN.roof : place.y - storey + slab;
    const top = place.y - LANTERN.drop;
    box(place.x, cord, 1, top - cord, "line");
    box(place.x - 3, top, 7, 9, lit ? "accent" : "fill");
    box(place.x - 3, top, 7, 1, "ink");
    box(place.x - 3, top + 8, 7, 1, "ink");
  }
}

// A small chevron over whatever the cat can use right now.
export function drawMarker(box, zone, bob) {
  if (!zone) return;
  const x = zone.kind === "place" ? zone.place.x : zone.kind === "down" ? zone.stair.top.x : zone.stair.bottom.x;
  const y = zone.kind === "place" ? zone.place.bounds.y - 10 : (zone.kind === "down" ? zone.stair.top.y : zone.stair.bottom.y) - 34;
  box(x - 3, y + bob, 6, 2, "accent");
  box(x - 1, y + 2 + bob, 2, 2, "accent");
}

export function drawCup(box, cup) {
  if (!cup) return;
  box(cup.x, cup.y, cup.w, cup.h, "wall");
  box(cup.x, cup.y, cup.w, 1, "ink");
  box(cup.x + cup.w, cup.y + 1, 1, 2, "ink");
}
