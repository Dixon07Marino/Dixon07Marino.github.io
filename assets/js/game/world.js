import { CUP, LAYOUT, PLACES, PROPS } from "../data/world.js";
import { overlaps } from "./player.js";

const { width, storey, slab, sky, ground, edge, perFloor, stairRun, reach } = LAYOUT;
const STAIR_REACH = 12;
const ARRIVE = 5;
const CUP_GRAVITY = 600;

const rect = (x, y, w, h) => ({ x, y, w, h });
export const surfaceY = (floor) => sky + floor * storey;
export const floorOf = (world, bottom) => Math.min(world.floors - 1, Math.max(0, Math.ceil((bottom - sky - 0.5) / storey)));

function bounds(rects, x, y) {
  const left = Math.min(...rects.map(([dx]) => dx));
  const top = Math.min(...rects.map(([, dy]) => dy));
  const right = Math.max(...rects.map(([dx, , w]) => dx + w));
  return rect(x + left, y + top, right - left, -top);
}

// Rooms zigzag: left to right on even floors, right to left on odd ones, so the walk never backtracks.
function makePlace(entry, index) {
  const floor = Math.floor(index / perFloor);
  const slot = index % perFloor;
  const column = floor % 2 === 0 ? slot : perFloor - 1 - slot;
  const x = edge + (column + 0.5) * ((width - 2 * edge) / perFloor);
  const y = surfaceY(floor);
  const prop = PROPS[PLACES[entry.id]] ?? PROPS.sign;
  const ledges = prop.ledges.map(([dx, dy, w]) => rect(x + dx, y + dy, w, 0));
  return { ...entry, index, floor, x, y, prop, ledges, bounds: bounds(prop.rects, x, y) };
}

function makeStair(floor) {
  const right = floor % 2 === 0;
  const topX = right ? width - 24 : 24;
  const bottomX = right ? topX - stairRun : topX + stairRun;
  return { floor, top: { x: topX, y: surfaceY(floor) }, bottom: { x: bottomX, y: surfaceY(floor + 1) } };
}

export function buildWorld(entries) {
  const places = entries.map(makePlace);
  const floors = Math.ceil(places.length / perFloor);
  const last = floors - 1;
  const height = surfaceY(last) + ground;
  const slabs = Array.from({ length: floors }, (_, floor) => rect(-16, surfaceY(floor), width + 32, floor === last ? ground : slab));
  const walls = [rect(-16, -999, 16, height + 999), rect(width, -999, 16, height + 999)];
  const home = places.find((place) => place.id === CUP.place);
  const cup = home && { x: home.x + CUP.x, y: home.y + CUP.y, w: 4, h: 4, vy: 0, state: "resting" };
  return {
    width,
    height,
    floors,
    places,
    cup,
    stairs: Array.from({ length: last }, (_, floor) => makeStair(floor)),
    solids: [...slabs, ...walls],
    ledges: places.flatMap((place) => place.ledges),
    spawn: { x: 36, y: surfaceY(0) },
  };
}

export function zoneAt(world, x, floor) {
  const down = world.stairs[floor];
  if (down && Math.abs(x - down.top.x) <= STAIR_REACH) return { kind: "down", stair: down };
  const up = world.stairs[floor - 1];
  if (up && Math.abs(x - up.bottom.x) <= STAIR_REACH) return { kind: "up", stair: up };
  const place = world.places.find((item) => item.floor === floor && Math.abs(x - item.x) <= reach);
  return place ? { kind: "place", place } : null;
}

const inside = (box, x, y, pad) => x >= box.x - pad && x <= box.x + box.w + pad && y >= box.y - pad && y <= box.y + box.h + pad;

// Turns a tap into a goal: walk to a room and open it, or walk to a stair end and take it.
export function goalAt(world, x, y, floor) {
  const place = world.places.find((item) => inside(item.bounds, x, y, 6));
  if (place) return { floor: place.floor, x: place.x, then: "act" };
  const stair = world.stairs.find((item) => {
    const box = rect(Math.min(item.top.x, item.bottom.x) - 8, item.top.y - 12, stairRun + 16, storey + 12);
    return inside(box, x, y, 0);
  });
  if (!stair) return null;
  return floor <= stair.floor
    ? { floor: stair.floor, x: stair.top.x, then: "down" }
    : { floor: stair.floor + 1, x: stair.bottom.x, then: "up" };
}

// One autopilot step toward the goal. Another floor means the nearest stair end first.
export function steer(world, x, floor, goal) {
  let target = { x: goal.x, then: goal.then };
  if (goal.floor > floor) target = { x: world.stairs[floor].top.x, then: "down" };
  if (goal.floor < floor) target = { x: world.stairs[floor - 1].bottom.x, then: "up" };
  const gap = target.x - x;
  if (Math.abs(gap) > ARRIVE) return { dir: Math.sign(gap), then: null, done: false };
  return { dir: 0, then: target.then, done: goal.floor === floor };
}

// The secret cup falls once the cat touches it. Returns true on the tick it lands.
export function stepCup(world, player, dt) {
  const { cup } = world;
  if (!cup || cup.state === "down" || (cup.state === "resting" && !overlaps(player, cup))) return false;
  cup.state = "falling";
  cup.vy += CUP_GRAVITY * dt;
  cup.y += cup.vy * dt;
  const floorY = world.solids.find((solid) => solid.y >= cup.y + cup.h - 1)?.y;
  if (floorY === undefined || cup.y + cup.h < floorY) return false;
  cup.y = floorY - cup.h;
  cup.state = "down";
  return true;
}
