import { samplePortrait } from "./sampling.js";
import { INTRO_END, advance, pose, spawn } from "./motion.js";

const SOURCE = "assets/img/me.webp";
const FONT_FAMILY = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim();
const FONT = (size) => `500 ${size}px ${FONT_FAMILY}`;
const GLYPH = 7;
const CELL = { x: 5, y: 6 };
const DOT_FADE = 0.85;
const PUSH_RADIUS = 0.2;
const POINTER_FOLLOW = 16;
const IDLE_AFTER = 1.2;
const MAX_STEP = 1 / 30;
const clamp01 = (value) => Math.min(1, Math.max(0, value));

async function loadPixels() {
  const image = new Image();
  image.src = SOURCE;
  await image.decode();
  const scratch = document.createElement("canvas");
  scratch.width = image.naturalWidth;
  scratch.height = image.naturalHeight;
  const context = scratch.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, scratch.width, scratch.height);
}

export async function initPortrait(canvas) {
  const root = document.documentElement;
  const context = canvas.getContext("2d");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fontReady = Promise.race([document.fonts.load(FONT(9)), new Promise((resolve) => setTimeout(resolve, 1500))]);
  const pixels = await loadPixels();
  await fontReady.catch(() => {});

  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0, inside: false, movedAt: -Infinity };
  const spot = { x: 0, y: 0, alpha: 0 };
  let particles = [];
  let size = { width: 0, height: 0 };
  let ink = "";
  let clock = reduceMotion ? INTRO_END : 0;
  let excite = 0;
  let frame = 0;
  let last = null;
  let inView = true;

  const readInk = () => {
    ink = getComputedStyle(root).getPropertyValue("--portrait-ink").trim();
  };

  function build() {
    const { width, height } = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = { width, height };
    particles = spawn(samplePortrait(pixels, { width, height, cell: CELL, dpr, invert: root.dataset.theme === "dark" }), width);
  }

  function draw() {
    context.clearRect(0, 0, size.width, size.height);
    context.font = FONT(GLYPH);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = ink;
    for (const particle of particles) {
      pose(particle, clock, excite, spot);
      context.globalAlpha = spot.alpha * (1 - DOT_FADE * excite);
      context.fillRect(spot.x - particle.size / 2, spot.y - particle.size / 2, particle.size, particle.size);
      if (excite < 0.02) continue;
      context.globalAlpha = spot.alpha * excite;
      context.fillText(particle.char, spot.x, spot.y);
    }
    context.globalAlpha = 1;
  }

  function step(dt) {
    const pushing = pointer.inside && clock - pointer.movedAt < IDLE_AFTER;
    excite = clamp01(excite + (pushing ? 6 : -1.5) * dt);
    const follow = 1 - Math.exp(-POINTER_FOLLOW * dt);
    pointer.smoothX += (pointer.x - pointer.smoothX) * follow;
    pointer.smoothY += (pointer.y - pointer.smoothY) * follow;
    const push = pushing ? { x: pointer.smoothX, y: pointer.smoothY, radius: size.width * PUSH_RADIUS } : null;
    const moving = advance(particles, dt, push);
    return moving || pushing || excite > 0.01 || clock < INTRO_END;
  }

  function tick(now) {
    frame = 0;
    const dt = last === null ? 0 : Math.min(MAX_STEP, (now - last) / 1000);
    last = now;
    clock += dt;
    const active = step(dt);
    if (!active) excite = 0;
    draw();
    if (active) wake();
    else last = null;
  }

  function wake() {
    if (!frame && inView && !document.hidden && !reduceMotion) frame = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
  }

  function place(event) {
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    pointer.movedAt = clock;
    wake();
  }

  readInk();
  new ResizeObserver(() => {
    build();
    draw();
    wake();
  }).observe(canvas);
  new MutationObserver(() => {
    readInk();
    build();
    draw();
    wake();
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) wake();
    else pause();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : wake()));

  if (reduceMotion) return;
  canvas.addEventListener("pointerenter", (event) => {
    place(event);
    pointer.smoothX = pointer.x;
    pointer.smoothY = pointer.y;
    pointer.inside = true;
  });
  canvas.addEventListener("pointermove", place);
  canvas.addEventListener("pointerleave", () => {
    pointer.inside = false;
    wake();
  });
}
