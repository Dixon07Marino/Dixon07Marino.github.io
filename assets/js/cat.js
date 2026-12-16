import { FRAMES, GRID, drawFrame, hopArc, readColors } from "./mascot.js";
import { createBoat, drawShip } from "./ship.js";
import { chooseSide, cruiseGoal, dockGoal, fits, follow, isCrossing, measureGutters } from "./flight.js";
import { t } from "./lang.js";

const BEAT_MS = 500;
const FLAME_MS = 140;
const HOP_COOLDOWN_MS = 4000;
const HOP_EVERY_MS = [6000, 11000];
const FAST = 120;
const MAX_STEP = 1 / 20;

// The cat lives on a perch in the hero. Click it and it climbs into a boat that follows the mouse
// inside the empty side margins. Click the boat, or the perch, and it flies home.
// Modes: perched, boarding, flying, landing.
export function initCat(button) {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canFly = !reduceMotion && matchMedia("(hover: hover) and (pointer: fine)").matches;
  const perch = button.querySelector("canvas");
  const perchContext = perch.getContext("2d");
  const boat = createBoat();
  const boatContext = boat.getContext("2d");

  const body = { x: 0, y: 0, vx: 0, vy: 0 };
  const pointer = { x: null, y: null };
  let mode = "perched";
  let colors = readColors();
  let side = "right";
  let facing = 1;
  let frame = 0;
  let last = null;
  let flameTimer = 0;
  let lastHop = -Infinity;
  let visible = true;

  const sit = () => FRAMES.sit[Math.floor(performance.now() / BEAT_MS) % 2];

  function drawPerch(pose) {
    perchContext.clearRect(0, 0, GRID, GRID);
    drawFrame(perchContext, pose, colors);
  }

  function drawBoat(now) {
    const pose = body.vy < -FAST ? FRAMES.jump[0] : body.vy > FAST ? FRAMES.fall[0] : FRAMES.sit[Math.floor(now / BEAT_MS) % 2];
    drawShip(boatContext, colors, pose, Math.floor(now / FLAME_MS) % 2);
    boat.style.transform = `translate3d(${Math.round(body.x)}px, ${Math.round(body.y)}px, 0) scaleX(${facing})`;
  }

  function setMode(next) {
    mode = next;
    const key = mode === "flying" ? "cat.land" : "cat.board";
    button.dataset.i18nAttr = `aria-label:${key}`;
    button.setAttribute("aria-label", t(key));
  }

  function hop() {
    const now = performance.now();
    if (reduceMotion || mode !== "perched" || now - lastHop < HOP_COOLDOWN_MS) return;
    lastHop = now;
    drawPerch(FRAMES.jump[0]);
    hopArc(perch).then(() => mode === "perched" && drawPerch(sit()));
  }

  async function board() {
    setMode("boarding");
    drawPerch(FRAMES.jump[0]);
    await hopArc(perch);
    perchContext.clearRect(0, 0, GRID, GRID);
    Object.assign(body, dockGoal(perch.getBoundingClientRect()), { vx: 0, vy: 0 });
    facing = 1;
    boat.hidden = false;
    setMode("flying");
    wake();
  }

  function land() {
    if (mode !== "flying") return;
    setMode("landing");
    const { top, bottom } = perch.getBoundingClientRect();
    if (bottom < 0 || top > innerHeight) button.scrollIntoView({ behavior: "smooth", block: "center" });
    wake();
  }

  function dock() {
    clearInterval(flameTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    last = null;
    boat.hidden = true;
    setMode("perched");
    drawPerch(sit());
    lastHop = -Infinity;
    hop();
  }

  function tick(now) {
    frame = 0;
    const dt = last === null ? 0 : Math.min(MAX_STEP, (now - last) / 1000);
    last = now;
    const gutters = measureGutters();
    if (!fits(gutters)) return dock();
    const box = perch.getBoundingClientRect();
    side = chooseSide(side, pointer.x);
    const goal = mode === "landing" ? dockGoal(box) : cruiseGoal(gutters, side, pointer.y, box.top + box.height / 2);
    boat.toggleAttribute("data-crossing", isCrossing(body, goal));
    const moving = follow(body, goal, dt);
    if (Math.abs(body.vx) > FAST / 2) facing = Math.sign(body.vx);
    drawBoat(now);
    if (moving) return wake();
    if (mode === "landing") return dock();
    last = null;
    flameTimer = setInterval(() => !document.hidden && drawBoat(performance.now()), FLAME_MS);
  }

  function wake() {
    clearInterval(flameTimer);
    if (!frame && !document.hidden && (mode === "flying" || mode === "landing")) frame = requestAnimationFrame(tick);
  }

  button.addEventListener("click", () => {
    if (mode === "perched") canFly && fits(measureGutters()) ? board() : hop();
    else land();
  });
  boat.addEventListener("click", land);
  button.addEventListener("pointerenter", () => canFly && hop());
  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    wake();
  }, { passive: true });
  addEventListener("resize", wake);
  document.addEventListener("visibilitychange", () => (document.hidden ? cancelAnimationFrame(frame) : wake()));
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(perch);
  new MutationObserver(() => {
    colors = readColors();
    if (mode === "perched") drawPerch(sit());
    else drawBoat(performance.now());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  drawPerch(FRAMES.sit[0]);
  if (reduceMotion) return;
  setInterval(() => mode === "perched" && visible && !document.hidden && drawPerch(sit()), BEAT_MS);
  const scheduleHop = () => setTimeout(() => {
    visible && !document.hidden && hop();
    scheduleHop();
  }, HOP_EVERY_MS[0] + Math.random() * (HOP_EVERY_MS[1] - HOP_EVERY_MS[0]));
  scheduleHop();
}
