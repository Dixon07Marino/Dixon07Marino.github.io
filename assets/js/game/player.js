// Sprite pixels and seconds. Jump: 44 px high, 0.36 s to the top. gravity = 2h / t², jump = 2h / t.
export const PHYSICS = {
  run: 84,
  accel: 900,
  decel: 1400,
  airAccel: 520,
  airDecel: 240,
  gravity: 680,
  jump: 245,
  fallScale: 1.6,
  cutScale: 3,
  maxFall: 320,
  coyote: 0.1,
  buffer: 0.12,
  stairSpeed: 96,
  drop: 0.2,
};
const SIZE = { w: 14, h: 14 };

export function createPlayer(spawn) {
  const x = spawn.x - SIZE.w / 2;
  const y = spawn.y - SIZE.h;
  return { ...SIZE, x, y, prevX: x, prevY: y, vx: 0, vy: 0, face: 1, grounded: true, coyote: 0, buffer: 0, drop: 0, idle: 0, stair: null };
}

export const centerX = (player) => player.x + player.w / 2;
const approach = (value, target, step) => (value < target ? Math.min(value + step, target) : Math.max(value - step, target));
const overlapsX = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x;
export const overlaps = (a, b) => overlapsX(a, b) && a.y < b.y + b.h && a.y + a.h > b.y;
const onLedge = (player, ledges) => ledges.some((ledge) => overlapsX(player, ledge) && Math.abs(player.y + player.h - ledge.y) < 0.5);

function startStair(player, stair, down) {
  const [from, to] = down ? [stair.top, stair.bottom] : [stair.bottom, stair.top];
  player.stair = { from, to, t: 0, length: Math.hypot(to.x - from.x, to.y - from.y) };
  player.vx = 0;
  player.vy = 0;
  player.face = Math.sign(to.x - from.x);
}

function climb(player, dt) {
  const { from, to, length } = player.stair;
  const t = Math.min(1, player.stair.t + (PHYSICS.stairSpeed * dt) / length);
  player.stair.t = t;
  player.x = from.x + (to.x - from.x) * t - player.w / 2;
  player.y = from.y + (to.y - from.y) * t - player.h;
  if (t < 1) return;
  player.stair = null;
  player.grounded = true;
}

function moveX(player, solids, dx) {
  player.x += dx;
  for (const solid of solids) {
    if (!overlaps(player, solid)) continue;
    player.x = dx > 0 ? solid.x - player.w : solid.x + solid.w;
    player.vx = 0;
  }
}

// Ledges are one-way: they only catch a cat that was above them at the start of the step.
function moveY(player, world, dy) {
  const bottom = player.y + player.h;
  player.y += dy;
  player.grounded = false;
  for (const solid of world.solids) {
    if (!overlaps(player, solid)) continue;
    player.y = dy > 0 ? solid.y - player.h : solid.y + solid.h;
    player.grounded = dy > 0;
    player.vy = 0;
  }
  if (dy < 0 || player.drop > 0) return;
  for (const ledge of world.ledges) {
    if (!overlapsX(player, ledge) || bottom > ledge.y || player.y + player.h < ledge.y) continue;
    player.y = ledge.y - player.h;
    player.grounded = true;
    player.vy = 0;
  }
}

// intent: { dir: -1 | 0 | 1, jump, jumpHeld, up, down } with jump, up and down as one-tick presses.
export function stepPlayer(player, world, intent, zone, dt) {
  player.prevX = player.x;
  player.prevY = player.y;
  if (player.stair) return climb(player, dt);
  if (intent.down && zone?.kind === "down") return startStair(player, zone.stair, true);
  if (intent.up && zone?.kind === "up") return startStair(player, zone.stair, false);
  if (intent.down && player.grounded && onLedge(player, world.ledges)) player.drop = PHYSICS.drop;

  const rate = player.grounded ? (intent.dir ? PHYSICS.accel : PHYSICS.decel) : intent.dir ? PHYSICS.airAccel : PHYSICS.airDecel;
  player.vx = approach(player.vx, intent.dir * PHYSICS.run, rate * dt);
  if (intent.dir) player.face = intent.dir;
  player.idle = intent.dir || !player.grounded ? 0 : player.idle + dt;

  player.coyote = player.grounded ? PHYSICS.coyote : player.coyote - dt;
  player.buffer = intent.jump || (intent.up && zone?.kind !== "up") ? PHYSICS.buffer : player.buffer - dt;
  if (player.buffer > 0 && player.coyote > 0) {
    player.vy = -PHYSICS.jump;
    player.buffer = 0;
    player.coyote = 0;
  }
  const scale = player.vy < 0 ? (intent.jumpHeld ? 1 : PHYSICS.cutScale) : PHYSICS.fallScale;
  player.vy = Math.min(PHYSICS.maxFall, player.vy + PHYSICS.gravity * scale * dt);
  player.drop = Math.max(0, player.drop - dt);
  moveX(player, world.solids, player.vx * dt);
  moveY(player, world, player.vy * dt);
}
