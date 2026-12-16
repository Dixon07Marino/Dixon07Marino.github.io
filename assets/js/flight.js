import { SHIP } from "./data/ship.js";

export const BOAT = { width: SHIP.width * SHIP.scale, height: SHIP.height * SHIP.scale };
const EDGE = 12;
const TOP = 76;
const SMOOTH_TIME = 0.45;
const CRUISE_SPEED = 380;
const CROSS_SPEED = 900;
const CROSS_DISTANCE = 300;
const SIDE_MARGIN = 80;
const SETTLED = 0.5;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Critically damped spring: eases toward the target with no overshoot and a speed cap.
function smoothDamp(current, target, velocity, dt, maxSpeed) {
  const omega = 2 / SMOOTH_TIME;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const reach = maxSpeed * SMOOTH_TIME;
  const change = clamp(current - target, -reach, reach);
  const carry = (velocity + omega * change) * dt;
  let next = current - change + (change + carry) * decay;
  let speed = (velocity - omega * carry) * decay;
  if (target > current === next > target) {
    next = target;
    speed = 0;
  }
  return { next, speed };
}

// A long sideways trip means crossing the content column, so it goes fast.
export const isCrossing = (body, goal) => Math.abs(goal.x - body.x) > CROSS_DISTANCE;

// Moves the body toward the goal. Returns true while it still has somewhere to go.
export function follow(body, goal, dt) {
  const maxSpeed = isCrossing(body, goal) ? CROSS_SPEED : CRUISE_SPEED;
  const x = smoothDamp(body.x, goal.x, body.vx, dt, maxSpeed);
  const y = smoothDamp(body.y, goal.y, body.vy, dt, maxSpeed);
  Object.assign(body, { x: x.next, y: y.next, vx: x.speed, vy: y.speed });
  return Math.hypot(goal.x - body.x, goal.y - body.y) > SETTLED || Math.hypot(body.vx, body.vy) > SETTLED;
}

// The empty bands left and right of the content column. The boat only ever flies inside one of them.
export function measureGutters() {
  const column = document.querySelector("main .container");
  const box = column.getBoundingClientRect();
  const style = getComputedStyle(column);
  return {
    left: box.left + parseFloat(style.paddingLeft),
    right: innerWidth - (box.right - parseFloat(style.paddingRight)),
  };
}

export const fits = (gutters) => Math.min(gutters.left, gutters.right) >= BOAT.width + 2 * EDGE;

export function chooseSide(side, pointerX) {
  if (pointerX === null) return side;
  const middle = innerWidth / 2;
  if (side === "right" && pointerX < middle - SIDE_MARGIN) return "left";
  if (side === "left" && pointerX > middle + SIDE_MARGIN) return "right";
  return side;
}

export function cruiseGoal(gutters, side, pointerY, homeY) {
  const x = side === "left" ? gutters.left / 2 - BOAT.width / 2 : innerWidth - gutters.right / 2 - BOAT.width / 2;
  const y = clamp((pointerY ?? homeY) - BOAT.height / 2, TOP, innerHeight - BOAT.height - EDGE);
  return { x, y };
}

export function dockGoal(box) {
  return { x: box.left + box.width / 2 - BOAT.width / 2, y: box.top + box.height / 2 - BOAT.height / 2 };
}
