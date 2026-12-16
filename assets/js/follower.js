import { FRAMES, GRID, drawFrame, readColors } from "./mascot.js";

const SCALE = 2;
const SIZE = GRID * SCALE;
const EDGE = 10;
const SMOOTH_TIME = 0.32;
const MAX_SPEED = 560;
const WALKING = 24;
const STRIDE = 12;
const TROT_MS = 110;
const SCROLL_HOLD_MS = 180;
const SIT_AFTER_MS = 1400;
const BEAT_MS = 500;
const MAX_STEP = 1 / 20;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// Critically damped spring: eases toward the target with no overshoot and a speed cap.
function smoothDamp(current, target, velocity, dt) {
  const omega = 2 / SMOOTH_TIME;
  const x = omega * dt;
  const decay = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const reach = MAX_SPEED * SMOOTH_TIME;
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

export function initFollower() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.createElement("canvas");
  canvas.className = "follower";
  canvas.width = GRID;
  canvas.height = GRID;
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const context = canvas.getContext("2d");

  const cat = { x: 0, speed: 0, facing: 1, stride: 0, restedAt: 0 };
  const edge = () => Math.max(EDGE, innerWidth - SIZE - EDGE);
  let colors = readColors();
  let target = null;
  let scrollUntil = 0;
  let last = null;
  let frame = 0;
  let beatTimer = 0;
  cat.x = edge();

  const homeX = () => (target === null ? edge() : clamp(target - SIZE / 2, EDGE, edge()));

  function draw(now) {
    const trotting = now < scrollUntil && Math.abs(cat.speed) <= WALKING;
    const walking = Math.abs(cat.speed) > WALKING;
    const beat = Math.floor(now / BEAT_MS) % 2;
    let pose = FRAMES.idle[beat];
    if (walking) pose = FRAMES.walk[Math.floor(cat.stride / STRIDE) % FRAMES.walk.length];
    else if (trotting) pose = FRAMES.walk[Math.floor(now / TROT_MS) % FRAMES.walk.length];
    else if (now - cat.restedAt > SIT_AFTER_MS) pose = FRAMES.sit[beat];
    context.clearRect(0, 0, GRID, GRID);
    drawFrame(context, pose, colors, { flip: cat.facing < 0 });
    canvas.style.transform = `translate3d(${Math.round(cat.x)}px, 0, 0)`;
    return walking || trotting;
  }

  function tick(now) {
    frame = 0;
    const dt = last === null ? 0 : Math.min(MAX_STEP, (now - last) / 1000);
    last = now;
    const before = cat.x;
    const { next, speed } = smoothDamp(cat.x, homeX(), cat.speed, dt);
    cat.x = next;
    cat.speed = speed;
    cat.stride += Math.abs(cat.x - before);
    if (Math.abs(speed) > WALKING) cat.facing = Math.sign(speed);
    const active = draw(now) || Math.abs(speed) > 0.5 || Math.abs(cat.x - homeX()) > 0.5;
    if (active) cat.restedAt = now;
    if (active) wake();
    else rest(now);
  }

  function rest(now) {
    last = null;
    cat.speed = 0;
    draw(now);
    clearInterval(beatTimer);
    beatTimer = setInterval(() => !document.hidden && draw(performance.now()), BEAT_MS);
  }

  function wake() {
    clearInterval(beatTimer);
    if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    target = event.clientX;
    wake();
  }, { passive: true });
  addEventListener("scroll", () => {
    scrollUntil = performance.now() + SCROLL_HOLD_MS;
    wake();
  }, { passive: true });
  addEventListener("resize", () => {
    cat.x = clamp(cat.x, EDGE, edge());
    wake();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(frame), (frame = 0), (last = null);
    else wake();
  });
  new MutationObserver(() => {
    colors = readColors();
    draw(performance.now());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  cat.restedAt = performance.now();
  rest(cat.restedAt);
}
